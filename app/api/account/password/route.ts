import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession, verifyPassword, hashPassword, validatePasswordPolicy } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { dataStore } from "@/lib/dataStore";
import { rateLimit } from "@/lib/rateLimit";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
  confirmPassword: z.string().min(8),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = request.headers.get("x-forwarded-for") || "anonymous";
  const limiter = rateLimit(`password-change:${session.userId}:${ip}`, {
    limit: 5,
    windowMs: 15 * 60 * 1000,
  });

  if (!limiter.success) {
    return NextResponse.json(
      { error: "Too many password change attempts. Please wait 15 minutes." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const result = changePasswordSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid input." },
        { status: 400 }
      );
    }

    const { currentPassword, newPassword } = result.data;

    // Validate strength policy
    const policy = validatePasswordPolicy(newPassword);
    if (!policy.isValid) {
      return NextResponse.json({ error: policy.message }, { status: 400 });
    }

    // Retrieve user passwordHash
    let user = dataStore.getUserById(session.userId);
    if (!user) {
      try {
        user = await prisma.user.findUnique({ where: { id: session.userId } }) as any;
      } catch {
        // Fallback
      }
    }

    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    // Verify current password
    const isCurrentValid = await verifyPassword(currentPassword, user.passwordHash);
    if (!isCurrentValid) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    }

    // Hash and save new password
    const newHash = await hashPassword(newPassword);
    dataStore.updateUser(session.userId, { passwordHash: newHash });

    try {
      await prisma.user.update({
        where: { id: session.userId },
        data: { passwordHash: newHash },
      });
    } catch {
      // Prisma fallback
    }

    dataStore.logAudit({
      userId: session.userId,
      userName: session.name,
      action: "PASSWORD_CHANGED",
      entity: "User",
      entityId: session.userId,
      details: "Patron successfully changed account password",
    });

    return NextResponse.json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (err) {
    console.error("Change password error:", err);
    return NextResponse.json({ error: "Failed to change password." }, { status: 500 });
  }
}

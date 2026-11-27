import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { dataStore } from "@/lib/dataStore";

const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  phone: z.string().trim().min(11, "Phone number must be at least 11 digits").max(15).optional().or(z.literal("")),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let user: any = null;
  try {
    user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });
  } catch {
    user = dataStore.getUserById(session.userId);
  }

  return NextResponse.json({ user });
}

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const result = updateProfileSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid input." },
        { status: 400 }
      );
    }

    const { name, phone } = result.data;

    // Update dataStore
    dataStore.updateUser(session.userId, { name, phone: phone || undefined });

    // Try Prisma
    try {
      await prisma.user.update({
        where: { id: session.userId },
        data: { name, phone: phone || null },
      });
    } catch {
      // Prisma fallback
    }

    return NextResponse.json({
      success: true,
      user: { id: session.userId, name, phone, email: session.email },
    });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}

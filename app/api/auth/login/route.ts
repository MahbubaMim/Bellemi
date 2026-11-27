import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { verifyPassword, setSessionCookie } from "@/lib/auth";
import { rateLimit } from "@/lib/rateLimit";

const loginSchema = z.object({
  email: z.string().trim().email("Please provide a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "anonymous";
    const limiter = rateLimit(`login:${ip}`, { limit: 10, windowMs: 60 * 1000 });

    if (!limiter.success) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid credentials." },
        { status: 400 }
      );
    }

    const { email, password } = result.data;

    let user: any = null;
    try {
      user = await prisma.user.findUnique({
        where: { email },
      });
    } catch {
      const { dataStore } = await import("@/lib/dataStore");
      user = dataStore.getUserByEmail(email);
    }

    const genericErrorMsg = "Invalid email or password.";

    if (!user) {
      // Dummy compare to mitigate timing attacks
      await verifyPassword(
        password,
        "$2a$12$e8YxYQz65d.Lsqn1GqGfNuF0i30r7oM8z6i6gR6E9f3vYlT6p5z.a"
      );
      return NextResponse.json({ error: genericErrorMsg }, { status: 401 });
    }

    // Check account lockout status
    const now = new Date();
    if (user.lockedUntil && user.lockedUntil > now) {
      const remainingMinutes = Math.ceil(
        (user.lockedUntil.getTime() - now.getTime()) / (60 * 1000)
      );
      return NextResponse.json(
        {
          error: `Account is temporarily locked due to multiple failed login attempts. Please try again in ${remainingMinutes} minute(s).`,
        },
        { status: 403 }
      );
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password, user.passwordHash);

    if (!isPasswordValid) {
      const newFailedCount = (user.failedLoginAttempts || 0) + 1;
      const isNowLocked = newFailedCount >= MAX_FAILED_ATTEMPTS;
      const lockedUntil = isNowLocked ? new Date(now.getTime() + LOCKOUT_DURATION_MS) : null;

      try {
        await prisma.user.update({
          where: { id: user.id },
          data: {
            failedLoginAttempts: newFailedCount,
            lockedUntil,
          },
        });
      } catch {
        const { dataStore } = await import("@/lib/dataStore");
        dataStore.updateUser(user.id, { failedLoginAttempts: newFailedCount, lockedUntil });
      }

      if (isNowLocked) {
        return NextResponse.json(
          {
            error:
              "Account locked due to 5 consecutive failed attempts. Please try again in 15 minutes.",
          },
          { status: 403 }
        );
      }

      return NextResponse.json({ error: genericErrorMsg }, { status: 401 });
    }

    // Login successful: reset failed attempts
    if (user.failedLoginAttempts > 0 || user.lockedUntil) {
      try {
        await prisma.user.update({
          where: { id: user.id },
          data: {
            failedLoginAttempts: 0,
            lockedUntil: null,
          },
        });
      } catch {
        const { dataStore } = await import("@/lib/dataStore");
        dataStore.updateUser(user.id, { failedLoginAttempts: 0, lockedUntil: null });
      }
    }

    // Set secure HttpOnly session cookie
    await setSessionCookie({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred during sign in. Please try again." },
      { status: 500 }
    );
  }
}

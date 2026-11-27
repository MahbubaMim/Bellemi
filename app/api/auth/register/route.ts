import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { hashPassword, validatePasswordPolicy, setSessionCookie } from "@/lib/auth";
import { rateLimit } from "@/lib/rateLimit";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().email("Please provide a valid email address").toLowerCase(),
  phone: z.string().trim().min(11, "Phone number must be at least 11 digits").max(15).optional().or(z.literal("")),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "anonymous";
    const limiter = rateLimit(`register:${ip}`, { limit: 5, windowMs: 15 * 60 * 1000 });

    if (!limiter.success) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again in a few minutes." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const result = registerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid input data." },
        { status: 400 }
      );
    }

    const { name, email, phone, password } = result.data;

    // Check password policy
    const policy = validatePasswordPolicy(password);
    if (!policy.isValid) {
      return NextResponse.json({ error: policy.message }, { status: 400 });
    }

    // Check if user already exists
    let existingUser: any = null;
    try {
      existingUser = await prisma.user.findUnique({
        where: { email },
      });
    } catch {
      const { dataStore } = await import("@/lib/dataStore");
      existingUser = dataStore.getUserByEmail(email);
    }

    if (existingUser) {
      // Return generic error or safe conflict response
      return NextResponse.json(
        { error: "An account with this email address already exists. Please sign in." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    let newUser: any = null;
    try {
      newUser = await prisma.user.create({
        data: {
          name,
          email,
          phone: phone || null,
          passwordHash,
          role: "CUSTOMER",
        },
      });
    } catch {
      const { dataStore } = await import("@/lib/dataStore");
      newUser = dataStore.createUser({
        name,
        email,
        phone: phone || undefined,
        passwordHash,
        role: "CUSTOMER",
        emailVerified: true,
        failedLoginAttempts: 0,
      });
    }

    // Establish secure session cookie
    await setSessionCookie({
      userId: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
    });

    return NextResponse.json(
      {
        success: true,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json(
      { error: "An error occurred while creating your account. Please try again." },
      { status: 500 }
    );
  }
}

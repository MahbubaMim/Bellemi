import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ user: null });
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
        emailVerified: true,
        createdAt: true,
      },
    });
  } catch {
    const { dataStore } = await import("@/lib/dataStore");
    const dsUser = dataStore.getUserById(session.userId);
    user = dsUser
      ? {
          id: dsUser.id,
          name: dsUser.name,
          email: dsUser.email,
          phone: dsUser.phone,
          role: dsUser.role,
          emailVerified: dsUser.emailVerified,
          createdAt: dsUser.createdAt,
        }
      : {
          id: session.userId,
          name: session.name,
          email: session.email,
          role: session.role,
        };
  }

  return NextResponse.json({ user });
}

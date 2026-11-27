import { NextResponse } from "next/server";
import { getSession, SessionPayload } from "@/lib/auth";

export async function verifyAdminSession(): Promise<{
  session: SessionPayload | null;
  errorResponse: NextResponse | null;
}> {
  const session = await getSession();

  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Unauthorized: Sign in required" },
        { status: 401 }
      ),
    };
  }

  if (session.role !== "ADMIN") {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Forbidden: Admin privileges required" },
        { status: 403 }
      ),
    };
  }

  return { session, errorResponse: null };
}

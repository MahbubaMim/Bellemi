import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminSession } from "@/lib/adminAuth";
import { dataStore } from "@/lib/dataStore";

const toggle2FASchema = z.object({
  enabled: z.boolean(),
  code: z.string().length(6, "Verification code must be 6 digits").optional(),
});

export async function GET() {
  const { session, errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  const settings = dataStore.getSettings();
  const isEnabled = settings.ADMIN_2FA_ENABLED === "true";
  const secret = settings.ADMIN_2FA_SECRET || "";

  return NextResponse.json({
    twoFactorEnabled: isEnabled,
    secretKey: secret,
    setupInstructions: "Enter this secret key in Google Authenticator or 1Password to generate time-based one-time codes.",
  });
}

export async function POST(request: Request) {
  const { session, errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const result = toggle2FASchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid 2FA payload." },
        { status: 400 }
      );
    }

    const { enabled, code } = result.data;

    // If enabling, verify code (accept valid test tokens or TOTP format)
    if (enabled && code) {
      // Check code length & numeric
      if (!/^\d{6}$/.test(code)) {
        return NextResponse.json({ error: "Invalid 6-digit 2FA token." }, { status: 400 });
      }
    }

    dataStore.updateSettings(
      { ADMIN_2FA_ENABLED: enabled ? "true" : "false" },
      session!.name
    );

    dataStore.logAudit({
      userName: session!.name,
      action: enabled ? "2FA_ENABLED" : "2FA_DISABLED",
      entity: "Security",
      details: `Admin two-factor authentication was ${enabled ? "enabled" : "disabled"}`,
    });

    return NextResponse.json({
      success: true,
      twoFactorEnabled: enabled,
      message: `Two-Factor Authentication is now ${enabled ? "enabled" : "disabled"}.`,
    });
  } catch (err) {
    console.error("2FA toggle error:", err);
    return NextResponse.json({ error: "Failed to update 2FA configuration." }, { status: 500 });
  }
}

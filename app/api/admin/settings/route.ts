import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminSession } from "@/lib/adminAuth";
import { dataStore } from "@/lib/dataStore";

const settingsSchema = z.record(z.string(), z.string());

export async function GET() {
  const { errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  const settings = dataStore.getSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const { session, errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const result = settingsSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid settings payload." }, { status: 400 });
    }

    const updated = dataStore.updateSettings(result.data, session!.name);
    return NextResponse.json({ success: true, settings: updated });
  } catch (err) {
    console.error("Settings update error:", err);
    return NextResponse.json({ error: "Failed to update configuration settings." }, { status: 500 });
  }
}

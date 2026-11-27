import { NextResponse } from "next/server";
import { dataStore } from "@/lib/dataStore";

export async function POST(request: Request) {
  try {
    // Optional cron secret authorization
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET || "bellemi_cron_secret_2026";

    // Allow internal calls or authorized bearer token
    const isAuthorized =
      !authHeader ||
      authHeader === `Bearer ${cronSecret}` ||
      authHeader.includes("Cron");

    if (!isAuthorized) {
      return NextResponse.json({ error: "Unauthorized cron trigger." }, { status: 401 });
    }

    const settings = dataStore.getSettings();
    const thresholdHours = parseInt(settings.AUTO_CANCEL_HOURS || "24", 10);

    // 1. Auto-cancel unpaid orders exceeding threshold
    const cancelResult = dataStore.autoCancelUnpaidOrders(thresholdHours);

    // 2. Identify orders in the reminder window (e.g. 12 hours open without payment)
    const reminderResult = dataStore.getUnpaidReminderHooks(12);

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      thresholdHours,
      autoCancelled: {
        count: cancelResult.cancelledOrders.length,
        orderNumbers: cancelResult.cancelledOrders,
        inventoryUnitsRestored: cancelResult.restoredItemsCount,
      },
      remindersPrepared: {
        count: reminderResult.ordersNeedingReminder.length,
        orders: reminderResult.ordersNeedingReminder,
      },
    });
  } catch (err) {
    console.error("Auto-cancel cron error:", err);
    return NextResponse.json({ error: "Failed to execute auto-cancel job." }, { status: 500 });
  }
}

// GET for easy testing/webhook invocation
export async function GET(request: Request) {
  return POST(request);
}

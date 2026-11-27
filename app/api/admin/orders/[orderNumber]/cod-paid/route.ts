import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/adminAuth";
import { dataStore } from "@/lib/dataStore";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  const { session, errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  const { orderNumber } = await params;
  try {
    let note: string | undefined;
    try {
      const body = await request.json();
      note = body.note;
    } catch {
      // note is optional
    }

    const res = dataStore.markCODPaid(orderNumber, session!.name, note);
    if (!res.success) {
      return NextResponse.json({ error: res.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: "Cash on delivery payment collected and recorded as Paid.",
      order: res.order,
    });
  } catch (err) {
    console.error("COD payment collection error:", err);
    return NextResponse.json({ error: "Failed to record COD payment." }, { status: 500 });
  }
}

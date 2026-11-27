import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminSession } from "@/lib/adminAuth";
import { dataStore } from "@/lib/dataStore";

const rejectPaymentSchema = z.object({
  requiredNote: z
    .string()
    .trim()
    .min(3, "A detailed rejection reason is required (e.g. TrxID not found in statement)"),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  const { session, errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  const { orderNumber } = await params;
  try {
    const body = await request.json();
    const result = rejectPaymentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "A rejection note is strictly required." },
        { status: 400 }
      );
    }

    const { requiredNote } = result.data;
    const res = dataStore.rejectPayment(orderNumber, {
      adminUser: session!.name,
      requiredNote,
    });

    if (!res.success) {
      return NextResponse.json({ error: res.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: "Payment rejected. Customer may now resubmit valid details.",
      order: res.order,
    });
  } catch (err) {
    console.error("Payment rejection error:", err);
    return NextResponse.json({ error: "Failed to reject payment." }, { status: 500 });
  }
}

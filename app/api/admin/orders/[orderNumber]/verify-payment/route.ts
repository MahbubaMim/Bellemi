import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminSession } from "@/lib/adminAuth";
import { dataStore } from "@/lib/dataStore";

const verifyPaymentSchema = z.object({
  amountReceived: z.number().min(0, "Amount received must be non-negative"),
  note: z.string().optional(),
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
    const result = verifyPaymentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid payment verification data." },
        { status: 400 }
      );
    }

    const { amountReceived, note } = result.data;
    const res = dataStore.verifyPayment(orderNumber, {
      amountReceived,
      adminUser: session!.name,
      note,
    });

    if (!res.success) {
      return NextResponse.json({ error: res.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: "Payment successfully verified.",
      order: res.order,
    });
  } catch (err) {
    console.error("Payment verification error:", err);
    return NextResponse.json({ error: "Failed to verify payment." }, { status: 500 });
  }
}

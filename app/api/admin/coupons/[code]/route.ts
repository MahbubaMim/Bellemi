import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/adminAuth";
import { dataStore } from "@/lib/dataStore";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  const { code } = await params;
  const success = dataStore.deleteCoupon(code);
  if (!success) {
    return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
  }

  return NextResponse.json({ success: true, message: "Coupon removed." });
}

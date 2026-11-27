import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminSession } from "@/lib/adminAuth";
import { dataStore } from "@/lib/dataStore";

const couponSchema = z.object({
  code: z.string().trim().min(3).max(20).toUpperCase(),
  discountType: z.enum(["PERCENTAGE", "FIXED_AMOUNT"]),
  discountValue: z.number().min(1),
  minOrderValue: z.number().min(0).default(0),
  maxDiscount: z.number().optional(),
  expiresAt: z.string().optional(),
  isActive: z.boolean().default(true),
});

export async function GET() {
  const { errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  const coupons = dataStore.getCoupons();
  return NextResponse.json({ coupons });
}

export async function POST(request: Request) {
  const { errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const result = couponSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid coupon details." },
        { status: 400 }
      );
    }

    const newCoupon = dataStore.createCoupon(result.data);
    return NextResponse.json({ success: true, coupon: newCoupon }, { status: 201 });
  } catch (err) {
    console.error("Create coupon error:", err);
    return NextResponse.json({ error: "Failed to create coupon." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminSession } from "@/lib/adminAuth";
import { dataStore } from "@/lib/dataStore";

const statusSchema = z.object({
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "PACKED",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
    "RETURNED",
  ]),
});

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  const { session, errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  const { orderNumber } = await params;
  try {
    const body = await request.json();
    const result = statusSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid order status value." }, { status: 400 });
    }

    const updateRes = dataStore.updateOrderStatus(
      orderNumber,
      result.data.status,
      session!.name
    );

    if (!updateRes.success) {
      return NextResponse.json({ error: updateRes.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, order: updateRes.order });
  } catch (err) {
    console.error("Order status update error:", err);
    return NextResponse.json({ error: "Failed to update order status." }, { status: 500 });
  }
}

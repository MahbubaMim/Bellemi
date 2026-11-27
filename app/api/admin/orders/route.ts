import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/adminAuth";
import { dataStore } from "@/lib/dataStore";

export async function GET(request: Request) {
  const { errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const orderStatus = searchParams.get("orderStatus") || undefined;
  const paymentStatus = searchParams.get("paymentStatus") || undefined;
  const method = searchParams.get("method") || undefined;
  const query = searchParams.get("query") || undefined;

  const orders = dataStore.getOrders({
    orderStatus,
    paymentStatus,
    method,
    query,
  });

  return NextResponse.json({ orders, total: orders.length });
}

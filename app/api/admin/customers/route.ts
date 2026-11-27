import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/adminAuth";
import { dataStore } from "@/lib/dataStore";

export async function GET() {
  const { errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  const customers = dataStore.getAllCustomers();
  const orders = dataStore.getOrders();

  const customerStats = customers.map((c) => {
    const userOrders = orders.filter((o) => o.userId === c.id || o.guestEmail === c.email);
    const totalSpent = userOrders
      .filter((o) => o.paymentStatus === "PAID")
      .reduce((sum, o) => sum + o.total, 0);

    return {
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone || "N/A",
      orderCount: userOrders.length,
      totalSpent,
      createdAt: c.createdAt,
    };
  });

  return NextResponse.json({ customers: customerStats });
}

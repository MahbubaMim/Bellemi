import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { dataStore } from "@/lib/dataStore";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let orders: any[] = [];
  try {
    orders = await prisma.order.findMany({
      where: { userId: session.userId },
      include: {
        items: true,
        payments: true,
      },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    // Database offline fallback to dataStore
    orders = dataStore.getOrders({ userId: session.userId });
  }

  // If user has orders in dataStore (like our seeded patron), ensure they are merged/returned
  if (orders.length === 0) {
    orders = dataStore.getOrders({ userId: session.userId });
  }

  return NextResponse.json({ orders });
}

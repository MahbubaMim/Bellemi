import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/adminAuth";
import { dataStore } from "@/lib/dataStore";

export async function GET() {
  const { errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  const orders = dataStore.getOrders();
  const now = Date.now();
  const oneDayMs = 86400000;
  const oneWeekMs = 7 * oneDayMs;
  const oneMonthMs = 30 * oneDayMs;

  const calculateWindow = (ms: number) => {
    const cutoff = now - ms;
    const windowOrders = orders.filter((o) => new Date(o.createdAt).getTime() >= cutoff);
    let moneyReceived = 0;
    let pendingAmount = 0;
    let codToCollect = 0;

    for (const o of windowOrders) {
      if (o.paymentStatus === "PAID") {
        moneyReceived += o.payment.amountReceived || o.total;
      } else if (o.paymentStatus === "PAYMENT_SUBMITTED" || o.paymentStatus === "UNPAID") {
        pendingAmount += o.total;
      } else if (o.paymentStatus === "COD_PENDING") {
        codToCollect += o.total;
      }
    }

    return {
      orderCount: windowOrders.length,
      moneyReceived,
      pendingAmount,
      codToCollect,
    };
  };

  // Payment method breakdown
  const methodMap: Record<string, { count: number; total: number }> = {
    BKASH: { count: 0, total: 0 },
    NAGAD: { count: 0, total: 0 },
    ROCKET: { count: 0, total: 0 },
    BANK_TRANSFER: { count: 0, total: 0 },
    CASH_ON_DELIVERY: { count: 0, total: 0 },
  };

  for (const o of orders) {
    const m = o.payment.method;
    if (methodMap[m]) {
      methodMap[m].count++;
      methodMap[m].total += o.total;
    }
  }

  return NextResponse.json({
    daily: calculateWindow(oneDayMs),
    weekly: calculateWindow(oneWeekMs),
    monthly: calculateWindow(oneMonthMs),
    allTime: {
      orderCount: orders.length,
      moneyReceived: orders
        .filter((o) => o.paymentStatus === "PAID")
        .reduce((sum, o) => sum + (o.payment.amountReceived || o.total), 0),
      pendingAmount: orders
        .filter((o) => o.paymentStatus === "PAYMENT_SUBMITTED" || o.paymentStatus === "UNPAID")
        .reduce((sum, o) => sum + o.total, 0),
      codToCollect: orders
        .filter((o) => o.paymentStatus === "COD_PENDING")
        .reduce((sum, o) => sum + o.total, 0),
    },
    methodBreakdown: methodMap,
  });
}

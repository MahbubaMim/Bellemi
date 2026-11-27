import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/adminAuth";
import { dataStore } from "@/lib/dataStore";

export async function GET() {
  const { errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  const orders = dataStore.getOrders();
  const products = dataStore.getAllProducts();
  const customers = dataStore.getAllCustomers();

  // Metrics calculation
  let totalRevenue = 0;
  let grossBookingValue = 0;
  let totalPendingPayments = 0;
  let totalCodPendingAmount = 0;
  let ordersToday = 0;
  let pendingDispatchCount = 0;
  let completedDeliveriesCount = 0;

  const todayStr = new Date().toISOString().slice(0, 10);

  for (const o of orders) {
    if (o.orderStatus !== "CANCELLED" && o.orderStatus !== "RETURNED") {
      grossBookingValue += o.total;
    }
    if (o.paymentStatus === "PAID") {
      totalRevenue += o.total;
    }
    if (o.paymentStatus === "PAYMENT_SUBMITTED") {
      totalPendingPayments++;
    }
    if (o.paymentStatus === "COD_PENDING") {
      totalCodPendingAmount += o.total;
    }
    if (o.createdAt.slice(0, 10) === todayStr) {
      ordersToday++;
    }
    if (o.orderStatus === "PENDING" || o.orderStatus === "CONFIRMED" || o.orderStatus === "PACKED") {
      pendingDispatchCount++;
    }
    if (o.orderStatus === "DELIVERED") {
      completedDeliveriesCount++;
    }
  }

  const activeProductsCount = products.filter((p) => (p.status || "ACTIVE") === "ACTIVE").length;
  const soldOutProductsCount = products.filter((p) => p.status === "SOLD_OUT" || (p.stock ?? 1) <= 0).length;
  const reservedProductsCount = products.filter((p) => p.status === "RESERVED").length;
  const draftProductsCount = products.filter((p) => p.status === "DRAFT").length;

  // Low stock unique pieces (stock <= 15) sorted by lowest stock first
  const lowStockProducts = [...products]
    .filter((p) => (p.stock ?? 5) <= 15 && p.status !== "DRAFT")
    .sort((a, b) => (a.stock ?? 5) - (b.stock ?? 5));

  return NextResponse.json({
    metrics: {
      totalRevenue,
      grossBookingValue,
      totalOrders: orders.length,
      ordersToday,
      pendingDispatchCount,
      completedDeliveriesCount,
      activeProductsCount,
      soldOutProductsCount,
      reservedProductsCount,
      draftProductsCount,
      totalProductsCount: products.length,
      pendingVerificationCount: totalPendingPayments,
      codToCollect: totalCodPendingAmount,
      lowStockCount: lowStockProducts.length,
      totalCustomers: customers.length,
    },
    recentOrders: orders.slice(0, 8),
    lowStockItems: lowStockProducts.slice(0, 12),
  });
}

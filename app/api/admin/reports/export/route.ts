import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/adminAuth";
import { dataStore } from "@/lib/dataStore";

export async function GET() {
  const { errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  const orders = dataStore.getOrders();

  const headers = [
    "Order Number",
    "Date",
    "Customer Name",
    "Phone",
    "Delivery Address",
    "City",
    "Payment Method",
    "Payment Status",
    "Order Status",
    "Subtotal (BDT)",
    "Delivery Fee (BDT)",
    "Discount (BDT)",
    "Total (BDT)",
    "Amount Received (BDT)",
    "Transaction ID",
    "Verified By",
  ];

  const rows = orders.map((o) => [
    `"${o.orderNumber}"`,
    `"${o.createdAt.slice(0, 10)}"`,
    `"${o.shippingName.replace(/"/g, '""')}"`,
    `"${o.shippingPhone}"`,
    `"${o.shippingAddress.replace(/"/g, '""')}"`,
    `"${o.shippingCity}"`,
    `"${o.payment.method}"`,
    `"${o.paymentStatus}"`,
    `"${o.orderStatus}"`,
    o.subtotal,
    o.deliveryFee,
    o.discount,
    o.total,
    o.payment.amountReceived || 0,
    `"${o.payment.trxId || ""}"`,
    `"${o.payment.verifiedBy || ""}"`,
  ]);

  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");

  dataStore.logAudit({
    action: "REPORT_CSV_EXPORTED",
    entity: "Reports",
    details: `Exported ${orders.length} orders to CSV report`,
  });

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bellemi_orders_report_${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

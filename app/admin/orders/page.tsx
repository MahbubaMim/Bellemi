"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ShoppingBag,
  Eye,
  Filter,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRight,
  ExternalLink,
  PackageCheck
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { formatPrice, formatDate } from "@/lib/utils";

function OrdersContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("query") || "";

  const { showToast } = useToast();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [orderStatusFilter, setOrderStatusFilter] = useState("ALL");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  // Modal / Selection
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [newStatusSelect, setNewStatusSelect] = useState("");
  const [statusError, setStatusError] = useState<string | null>(null);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (orderStatusFilter !== "ALL") params.set("orderStatus", orderStatusFilter);
      if (paymentStatusFilter !== "ALL") params.set("paymentStatus", paymentStatusFilter);
      if (searchQuery.trim()) params.set("query", searchQuery.trim());

      const res = await fetch(`/api/admin/orders?${params.toString()}`);
      const data = await res.json();
      if (data.orders) {
        setOrders(data.orders);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [orderStatusFilter, paymentStatusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadOrders();
  };

  const handleUpdateStatus = async (orderNumber: string, status: string) => {
    setStatusError(null);
    setIsUpdatingStatus(true);

    try {
      const res = await fetch(`/api/admin/orders/${orderNumber}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatusError(data.error || "Failed to update order status.");
        showToast({
          type: "error",
          title: "Status Update Blocked",
          message: data.error || "Could not change status.",
        });
        return;
      }

      showToast({
        type: "success",
        title: "Order Updated",
        message: `Order #${orderNumber} transitioned to ${status}.`,
      });
      setSelectedOrder(data.order);
      loadOrders();
    } catch {
      setStatusError("Network communication error.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div className="p-6 md:p-10 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-brand-rose/20 gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-brand-champagne font-bold block mb-1">
            Fulfillment &amp; Logistics Workflow
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-brand-plum">
            Orders Pipeline
          </h1>
          <p className="text-xs text-brand-mauve mt-1">
            Manage reservations, inspect atelier packing lists, and transition shipments safely.
          </p>
        </div>

        <Link href="/api/admin/reports/export" target="_blank">
          <Button variant="outline" size="sm" className="text-xs">
            <span>Export Orders (CSV)</span>
          </Button>
        </Link>
      </div>

      {/* Filter Toolbar */}
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Order Status Filters */}
          <div className="flex flex-wrap gap-2 text-xs">
            {[
              { id: "ALL", label: "All Orders" },
              { id: "PENDING", label: "Pending" },
              { id: "CONFIRMED", label: "Confirmed" },
              { id: "PACKED", label: "Packed" },
              { id: "SHIPPED", label: "Shipped" },
              { id: "DELIVERED", label: "Delivered" },
              { id: "CANCELLED", label: "Cancelled" },
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setOrderStatusFilter(st.id)}
                className={`px-3 py-1.5 rounded-xl font-medium transition-colors ${
                  orderStatusFilter === st.id
                    ? "bg-brand-plum text-white shadow-soft font-semibold"
                    : "bg-brand-blush/40 text-brand-plum hover:bg-brand-blush"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Search order #, customer, phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="rounded-xl border border-brand-rose/30 bg-white p-2 text-xs text-brand-plum focus:border-brand-champagne focus:outline-none w-52 sm:w-64"
            />
            <Button type="submit" variant="primary" size="sm" className="text-xs px-3">
              <Search className="h-3.5 w-3.5" />
            </Button>
          </form>
        </div>
      </Card>

      {/* Orders Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-brand-blush/40 text-brand-plum uppercase text-[10px] tracking-wider border-b border-brand-rose/20">
              <tr>
                <th className="py-3 px-4">Order Reference</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Customer &amp; Destination</th>
                <th className="py-3 px-4">Items Reserved</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Order Status</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-rose/15">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-brand-mauve font-serif">
                    Loading orders pipeline...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-brand-mauve font-serif">
                    No orders match your query.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.orderNumber} className="hover:bg-brand-blush/10 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-plum">
                      {o.orderNumber}
                    </td>

                    <td className="py-3.5 px-4 text-brand-mauve text-[11px]">
                      {formatDate(o.createdAt)}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-medium text-brand-plum block">{o.shippingName}</span>
                      <span className="text-[10px] text-brand-mauve font-mono">{o.shippingPhone}</span>
                      <span className="text-[10px] text-brand-mauve block truncate max-w-xs">
                        {o.shippingCity}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-semibold block">{o.items?.length || 0} pieces</span>
                      <span className="text-[10px] text-brand-mauve block truncate max-w-xs">
                        {o.items?.[0]?.productName}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          o.paymentStatus === "PAID"
                            ? "success"
                            : o.paymentStatus === "PAYMENT_SUBMITTED"
                            ? "warning"
                            : o.paymentStatus === "COD_PENDING"
                            ? "champagne"
                            : "rose"
                        }
                        className="text-[10px]"
                      >
                        {o.paymentStatus}
                      </Badge>
                      <span className="text-[10px] text-brand-mauve block mt-0.5">
                        via {o.payment?.method}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-serif font-bold text-brand-plum">
                      {formatPrice(o.total)}
                    </td>

                    <td className="py-3.5 px-4">
                      <Badge variant="plum" className="text-[10px]">
                        {o.orderStatus}
                      </Badge>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <Button
                        onClick={() => {
                          setSelectedOrder(o);
                          setNewStatusSelect(o.orderStatus);
                          setStatusError(null);
                        }}
                        variant="outline"
                        size="sm"
                        className="text-xs px-2.5 py-1"
                      >
                        <Eye className="h-3.5 w-3.5 mr-1" />
                        <span>Inspect</span>
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal: View Order Details & Transition Status */}
      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={`Order Details #${selectedOrder?.orderNumber}`}
        size="lg"
      >
        {selectedOrder && (
          <div className="space-y-6 text-xs text-brand-plum">
            {/* Status Change Bar with Security Enforcer */}
            <div className="p-4 rounded-2xl bg-brand-blush/30 border border-brand-rose/25 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-brand-mauve font-semibold block">
                    Current Fulfillment State
                  </span>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="plum" className="text-xs">{selectedOrder.orderStatus}</Badge>
                    <Badge variant="gold" className="text-xs">{selectedOrder.paymentStatus}</Badge>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={newStatusSelect}
                    onChange={(e) => setNewStatusSelect(e.target.value)}
                    className="rounded-xl border border-brand-rose/40 bg-white p-2 text-xs font-semibold text-brand-plum focus:border-brand-champagne focus:outline-none"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="PACKED">PACKED</option>
                    <option value="SHIPPED">SHIPPED</option>
                    <option value="DELIVERED">DELIVERED</option>
                    <option value="CANCELLED">CANCELLED</option>
                    <option value="RETURNED">RETURNED</option>
                  </select>

                  <Button
                    onClick={() => handleUpdateStatus(selectedOrder.orderNumber, newStatusSelect)}
                    variant="primary"
                    size="sm"
                    isLoading={isUpdatingStatus}
                    className="text-xs font-semibold"
                  >
                    Update State
                  </Button>
                </div>
              </div>

              {statusError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-semibold">Transition Blocked:</strong>
                    <span>{statusError}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Reserved Items */}
            <div>
              <span className="font-semibold block uppercase tracking-wider text-brand-champagne mb-2">
                Reserved Pieces ({selectedOrder.items?.length})
              </span>
              <div className="space-y-2">
                {selectedOrder.items?.map((it: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-brand-rose/20">
                    <div>
                      <span className="font-medium text-brand-plum block">{it.productName}</span>
                      <span className="text-[11px] text-brand-mauve">{it.variantTitle || "Standard"} × {it.quantity}</span>
                    </div>
                    <span className="font-serif font-semibold text-brand-plum">{formatPrice(it.total)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping & Financial Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-brand-blush">
              <div>
                <span className="font-semibold block uppercase tracking-wider text-brand-champagne mb-1">
                  Recipient &amp; Delivery Destination
                </span>
                <p className="text-brand-mauve leading-relaxed">
                  Name: <strong className="text-brand-plum">{selectedOrder.shippingName}</strong><br />
                  Phone: {selectedOrder.shippingPhone}<br />
                  Address: {selectedOrder.shippingAddress}, {selectedOrder.shippingCity}
                </p>
                {selectedOrder.customerNotes && (
                  <p className="text-xs text-brand-mauve italic mt-2 p-2 rounded-lg bg-brand-ivory border border-brand-rose/15">
                    Customer note: &ldquo;{selectedOrder.customerNotes}&rdquo;
                  </p>
                )}
              </div>

              <div>
                <span className="font-semibold block uppercase tracking-wider text-brand-champagne mb-1">
                  Pricing &amp; Payment Ledger
                </span>
                <div className="space-y-1 text-brand-mauve">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>{formatPrice(selectedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery Fee:</span>
                    <span>{formatPrice(selectedOrder.deliveryFee)}</span>
                  </div>
                  {selectedOrder.discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Promotional Discount:</span>
                      <span>-{formatPrice(selectedOrder.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-serif font-bold text-brand-plum text-sm pt-2 border-t border-brand-blush">
                    <span>Grand Total:</span>
                    <span>{formatPrice(selectedOrder.total)}</span>
                  </div>
                </div>

                <div className="mt-3 p-2.5 rounded-xl bg-brand-blush/30 border border-brand-rose/15">
                  <span className="text-[11px] text-brand-mauve block">Payment Details:</span>
                  <span className="font-mono text-xs font-bold text-brand-plum">
                    {selectedOrder.payment?.method}
                    {selectedOrder.payment?.trxId && ` — TrxID: ${selectedOrder.payment.trxId}`}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-between items-center">
              <Link href={`/admin/payments?filter=${selectedOrder.paymentStatus}`}>
                <Button variant="outline" size="sm" className="text-xs">
                  <span>View in Payment Ledger</span>
                </Button>
              </Link>

              <Link href={`/orders/track?order=${selectedOrder.orderNumber}`} target="_blank">
                <Button variant="primary" size="sm" className="text-xs">
                  <span>Public Tracking Page</span>
                  <ExternalLink className="h-3 w-3 ml-1" />
                </Button>
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-xs text-brand-mauve font-serif">Loading orders pipeline...</div>}>
      <OrdersContent />
    </Suspense>
  );
}

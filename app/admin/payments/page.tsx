"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  Search,
  Filter,
  Eye,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  DollarSign
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { formatPrice, formatDate } from "@/lib/utils";

function PaymentsContent() {
  const searchParams = useSearchParams();
  const initialFilter = searchParams.get("filter") || "ALL";

  const { showToast } = useToast();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState(initialFilter);
  const [methodFilter, setMethodFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals state
  const [verifyModalOrder, setVerifyModalOrder] = useState<any | null>(null);
  const [receivedAmountInput, setReceivedAmountInput] = useState<number>(0);
  const [verifyNoteInput, setVerifyNoteInput] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const [rejectModalOrder, setRejectModalOrder] = useState<any | null>(null);
  const [rejectNoteInput, setRejectNoteInput] = useState("");
  const [rejectError, setRejectError] = useState<string | null>(null);
  const [isRejecting, setIsRejecting] = useState(false);

  const [selectedScreenshot, setSelectedScreenshot] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const loadPayments = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("paymentStatus", statusFilter);
      if (methodFilter !== "ALL") params.set("method", methodFilter);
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
    loadPayments();
  }, [statusFilter, methodFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadPayments();
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(id);
    showToast({
      type: "success",
      title: "Copied",
      message: `${text} copied to clipboard.`,
      duration: 2000,
    });
    setTimeout(() => setCopiedField(null), 2000);
  };

  // One-click "Mark as Paid"
  const handleConfirmPaid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyModalOrder) return;
    setIsVerifying(true);

    try {
      const res = await fetch(
        `/api/admin/orders/${verifyModalOrder.orderNumber}/verify-payment`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amountReceived: Number(receivedAmountInput),
            note: verifyNoteInput || undefined,
          }),
        }
      );
      const data = await res.json();

      if (!res.ok) {
        showToast({
          type: "error",
          title: "Verification Error",
          message: data.error || "Failed to mark payment as paid.",
        });
        return;
      }

      showToast({
        type: "success",
        title: "Payment Verified",
        message: `Order #${verifyModalOrder.orderNumber} marked as PAID (৳${receivedAmountInput}).`,
      });
      setVerifyModalOrder(null);
      loadPayments();
    } catch {
      showToast({
        type: "error",
        title: "Network Error",
        message: "Failed to communicate with server.",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  // One-click "Reject Payment" with required note
  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectModalOrder) return;
    setRejectError(null);

    if (!rejectNoteInput.trim() || rejectNoteInput.trim().length < 3) {
      setRejectError("A rejection note is strictly required.");
      return;
    }

    setIsRejecting(true);
    try {
      const res = await fetch(
        `/api/admin/orders/${rejectModalOrder.orderNumber}/reject-payment`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ requiredNote: rejectNoteInput.trim() }),
        }
      );
      const data = await res.json();

      if (!res.ok) {
        setRejectError(data.error || "Failed to reject payment.");
        return;
      }

      showToast({
        type: "info",
        title: "Payment Rejected",
        message: `Order #${rejectModalOrder.orderNumber} rejected. Reason logged in audit trail.`,
      });
      setRejectModalOrder(null);
      setRejectNoteInput("");
      loadPayments();
    } catch {
      setRejectError("A network error occurred.");
    } finally {
      setIsRejecting(false);
    }
  };

  // COD Collected
  const handleMarkCODCollected = async (orderNumber: string) => {
    if (!confirm(`Mark COD payment of order #${orderNumber} as collected/paid?`)) return;

    try {
      const res = await fetch(`/api/admin/orders/${orderNumber}/cod-paid`, {
        method: "POST",
      });
      if (res.ok) {
        showToast({
          type: "success",
          title: "COD Payment Recorded",
          message: `Order #${orderNumber} marked as PAID.`,
        });
        loadPayments();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 md:p-10 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-brand-rose/20 gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-brand-champagne font-bold block mb-1">
            Financial Ledger &amp; Manual Verification
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-brand-plum">
            Payments Dashboard
          </h1>
          <p className="text-xs text-brand-mauve mt-1">
            Audit submitted Transaction IDs (bKash, Nagad, Rocket, Bank), compare receipts, and release orders for fulfillment.
          </p>
        </div>

        <Link href="/api/admin/reports/export" target="_blank">
          <Button variant="outline" size="sm" className="text-xs">
            <span>Export Financial Ledger (CSV)</span>
          </Button>
        </Link>
      </div>

      {/* Filter Toolbar */}
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Status Pills */}
          <div className="flex flex-wrap gap-2 text-xs">
            {[
              { id: "ALL", label: "All Records" },
              { id: "PAYMENT_SUBMITTED", label: "Awaiting Verification", alert: true },
              { id: "PAID", label: "Paid" },
              { id: "COD_PENDING", label: "COD Pending" },
              { id: "UNPAID", label: "Unpaid" },
              { id: "REJECTED", label: "Rejected" },
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setStatusFilter(st.id)}
                className={`px-3 py-1.5 rounded-xl font-medium transition-colors ${
                  statusFilter === st.id
                    ? "bg-brand-plum text-white shadow-soft font-semibold"
                    : st.alert
                    ? "bg-amber-100 text-amber-900 hover:bg-amber-200"
                    : "bg-brand-blush/40 text-brand-plum hover:bg-brand-blush"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {/* Method and Search */}
          <div className="flex items-center gap-3">
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="rounded-xl border border-brand-rose/30 bg-white p-2 text-xs text-brand-plum focus:border-brand-champagne focus:outline-none"
            >
              <option value="ALL">All Payment Methods</option>
              <option value="BKASH">bKash</option>
              <option value="NAGAD">Nagad</option>
              <option value="ROCKET">Rocket</option>
              <option value="BANK_TRANSFER">Bank Transfer</option>
              <option value="CASH_ON_DELIVERY">Cash on Delivery</option>
            </select>

            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Search TrxID, order #, phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-xl border border-brand-rose/30 bg-white p-2 text-xs text-brand-plum focus:border-brand-champagne focus:outline-none w-48 sm:w-60"
              />
              <Button type="submit" variant="primary" size="sm" className="text-xs px-3">
                <Search className="h-3.5 w-3.5" />
              </Button>
            </form>
          </div>
        </div>
      </Card>

      {/* Payments Ledger Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-brand-blush/40 text-brand-plum uppercase text-[10px] tracking-wider border-b border-brand-rose/20">
              <tr>
                <th className="py-3 px-4">Order / Placed</th>
                <th className="py-3 px-4">Customer / Sender</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">TrxID / Receipt</th>
                <th className="py-3 px-4">Due (BDT)</th>
                <th className="py-3 px-4">Received (BDT)</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-rose/15">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-brand-mauve font-serif">
                    Loading payments ledger...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-brand-mauve font-serif">
                    No transactions match the selected filter.
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const pay = order.payment;
                  const isAwaitingReview = order.paymentStatus === "PAYMENT_SUBMITTED";
                  const isPaid = order.paymentStatus === "PAID";
                  const isCOD = pay.method === "CASH_ON_DELIVERY";
                  const isPartial =
                    pay.amountReceived !== undefined &&
                    pay.amountReceived < order.total &&
                    pay.amountReceived > 0;

                  return (
                    <tr
                      key={order.orderNumber}
                      className={`hover:bg-brand-blush/10 transition-colors ${
                        isAwaitingReview ? "bg-amber-50/30" : ""
                      }`}
                    >
                      {/* Order Ref & Placed */}
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold text-brand-plum block">
                          {order.orderNumber}
                        </span>
                        <span className="text-[10px] text-brand-mauve">
                          {formatDate(order.createdAt)}
                        </span>
                      </td>

                      {/* Customer & Sender Phone */}
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-brand-plum block">
                          {order.shippingName}
                        </span>
                        <span className="font-mono text-[11px] text-brand-mauve">
                          {pay.senderNumber || order.shippingPhone}
                        </span>
                      </td>

                      {/* Payment Method */}
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-brand-plum block">
                          {pay.method}
                        </span>
                        {pay.submittedAt && (
                          <span className="text-[10px] text-brand-mauve">
                            Sub: {formatDate(pay.submittedAt)}
                          </span>
                        )}
                      </td>

                      {/* TrxID / Note */}
                      <td className="py-3.5 px-4">
                        {pay.trxId ? (
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-xs text-brand-plum bg-white px-2 py-0.5 rounded-lg border border-brand-rose/25">
                              {pay.trxId}
                            </span>
                            <button
                              onClick={() => copyToClipboard(pay.trxId, order.orderNumber)}
                              className="text-brand-mauve hover:text-brand-plum transition-colors p-1"
                              title="Copy TrxID"
                            >
                              {copiedField === order.orderNumber ? (
                                <Check className="h-3 w-3 text-emerald-600" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-brand-mauve italic">
                            {isCOD ? "COD - Pay at doorstep" : "Pending customer input"}
                          </span>
                        )}

                        {pay.note && (
                          <p className="text-[10px] text-brand-mauve italic mt-1 max-w-xs truncate" title={pay.note}>
                            &ldquo;{pay.note}&rdquo;
                          </p>
                        )}
                      </td>

                      {/* Amount Due */}
                      <td className="py-3.5 px-4 font-serif font-bold text-brand-plum">
                        {formatPrice(order.total)}
                      </td>

                      {/* Amount Received */}
                      <td className="py-3.5 px-4 font-serif">
                        {pay.amountReceived !== undefined ? (
                          <div>
                            <span
                              className={`font-bold block ${
                                isPartial ? "text-amber-800" : "text-emerald-700"
                              }`}
                            >
                              {formatPrice(pay.amountReceived)}
                            </span>
                            {isPartial && (
                              <span className="text-[9px] font-bold uppercase tracking-wider text-amber-700 bg-amber-100 px-1 py-0.2 rounded">
                                Partial (-{formatPrice(order.total - pay.amountReceived)})
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-brand-mauve text-xs">৳0</span>
                        )}
                      </td>

                      {/* Payment Status */}
                      <td className="py-3.5 px-4">
                        <Badge
                          variant={
                            order.paymentStatus === "PAID"
                              ? "success"
                              : order.paymentStatus === "PAYMENT_SUBMITTED"
                              ? "warning"
                              : order.paymentStatus === "COD_PENDING"
                              ? "champagne"
                              : "rose"
                          }
                          className="text-[10px]"
                        >
                          {order.paymentStatus.replace("_", " ")}
                        </Badge>

                        {pay.verifiedBy && (
                          <span className="text-[9px] text-brand-mauve block mt-0.5">
                            By {pay.verifiedBy}
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {/* Verify / Mark as Paid */}
                          {!isPaid && !isCOD && (
                            <Button
                              onClick={() => {
                                setVerifyModalOrder(order);
                                setReceivedAmountInput(order.total);
                                setVerifyNoteInput("");
                              }}
                              variant="gold"
                              size="sm"
                              className="text-[11px] px-2 py-1 h-7"
                              title="Verify TrxID on statement and mark paid"
                            >
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              <span>Mark Paid</span>
                            </Button>
                          )}

                          {/* COD Collected Button */}
                          {isCOD && order.paymentStatus === "COD_PENDING" && (
                            <Button
                              onClick={() => handleMarkCODCollected(order.orderNumber)}
                              variant="primary"
                              size="sm"
                              className="text-[11px] px-2 py-1 h-7"
                            >
                              <span>COD Collected</span>
                            </Button>
                          )}

                          {/* Reject Payment Button */}
                          {order.paymentStatus === "PAYMENT_SUBMITTED" && (
                            <Button
                              onClick={() => {
                                setRejectModalOrder(order);
                                setRejectNoteInput("");
                                setRejectError(null);
                              }}
                              variant="outline"
                              size="sm"
                              className="text-[11px] px-2 py-1 h-7 text-rose-700 hover:bg-rose-50 border-rose-200"
                              title="Reject invalid TrxID with note"
                            >
                              <XCircle className="h-3 w-3 mr-1" />
                              <span>Reject</span>
                            </Button>
                          )}

                          {/* Order Details link */}
                          <Link href={`/admin/orders?query=${order.orderNumber}`}>
                            <button
                              className="p-1.5 rounded-lg border border-brand-rose/25 text-brand-plum hover:bg-brand-blush/40 transition-colors"
                              title="View full order details"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal: Mark as Paid & Record Amount Received */}
      <Modal
        isOpen={!!verifyModalOrder}
        onClose={() => setVerifyModalOrder(null)}
        title={`Verify Payment for Order #${verifyModalOrder?.orderNumber}`}
      >
        {verifyModalOrder && (
          <form onSubmit={handleConfirmPaid} className="space-y-4 text-xs">
            <div className="p-3 rounded-2xl bg-brand-blush/30 border border-brand-rose/20 space-y-1">
              <div className="flex justify-between font-semibold text-brand-plum">
                <span>Customer: {verifyModalOrder.shippingName}</span>
                <span className="font-serif text-sm">{formatPrice(verifyModalOrder.total)}</span>
              </div>
              <p className="font-mono text-brand-plum">
                Method: <strong>{verifyModalOrder.payment?.method}</strong> | TrxID:{" "}
                <strong className="text-brand-champagne">{verifyModalOrder.payment?.trxId || "N/A"}</strong>
              </p>
              <p className="text-brand-mauve text-[11px]">
                Sender Number: {verifyModalOrder.payment?.senderNumber || verifyModalOrder.shippingPhone}
              </p>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-brand-plum mb-1">
                Actual Amount Received (BDT) *
              </label>
              <Input
                type="number"
                required
                min={1}
                value={receivedAmountInput}
                onChange={(e) => setReceivedAmountInput(Number(e.target.value))}
                helperText={
                  receivedAmountInput < verifyModalOrder.total
                    ? "Warning: Less than total due. Will record as PARTIALLY PAID."
                    : "Matches or exceeds total due. Order will be confirmed and marked PAID."
                }
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-medium text-brand-plum mb-1">
                Internal Verification Note (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Verified against bKash merchant statement #1029"
                value={verifyNoteInput}
                onChange={(e) => setVerifyNoteInput(e.target.value)}
                className="w-full rounded-xl border border-brand-rose/40 bg-white p-2.5 text-xs text-brand-plum focus:border-brand-champagne focus:outline-none"
              />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isVerifying}
                className="w-full text-xs font-semibold uppercase tracking-wider"
              >
                <span>Confirm Payment Verification</span>
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal: Reject Payment with REQUIRED Note */}
      <Modal
        isOpen={!!rejectModalOrder}
        onClose={() => setRejectModalOrder(null)}
        title={`Reject Payment for Order #${rejectModalOrder?.orderNumber}`}
      >
        {rejectModalOrder && (
          <form onSubmit={handleConfirmReject} className="space-y-4 text-xs">
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-950">
              <p className="font-semibold text-xs mb-1">
                Rejecting TrxID: {rejectModalOrder.payment?.trxId}
              </p>
              <p className="text-[11px] leading-relaxed">
                A note explaining why this transaction is rejected is strictly required. The patron will be notified and given the opportunity to resubmit their valid transaction receipt.
              </p>
            </div>

            {rejectError && (
              <div className="p-2.5 rounded-xl bg-rose-100 text-rose-800 text-xs">
                {rejectError}
              </div>
            )}

            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-brand-plum mb-1">
                Rejection Reason (Required) *
              </label>
              <textarea
                required
                rows={3}
                placeholder="e.g. Transaction ID was not found on our bKash statement. Please recheck the digits or contact support."
                value={rejectNoteInput}
                onChange={(e) => setRejectNoteInput(e.target.value)}
                className="w-full rounded-xl border border-brand-rose/40 bg-white p-2.5 text-xs text-brand-plum focus:border-rose-400 focus:outline-none"
              />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="outline"
                size="md"
                isLoading={isRejecting}
                className="w-full text-xs font-semibold text-rose-700 border-rose-300 hover:bg-rose-50 uppercase tracking-wider"
              >
                <span>Confirm Payment Rejection</span>
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

export default function AdminPaymentsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-xs text-brand-mauve font-serif">Loading payments ledger...</div>}>
      <PaymentsContent />
    </Suspense>
  );
}

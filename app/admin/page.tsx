"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  DollarSign,
  ShoppingBag,
  Package,
  CheckCircle2,
  AlertTriangle,
  CreditCard,
  Clock,
  ArrowRight,
  Download,
  Plus,
  Minus,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatPrice } from "@/lib/utils";
import { useToast } from "@/components/ui/Toast";

interface DashboardMetrics {
  totalRevenue: number;
  grossBookingValue: number;
  totalOrders: number;
  ordersToday: number;
  pendingDispatchCount: number;
  completedDeliveriesCount: number;
  activeProductsCount: number;
  soldOutProductsCount: number;
  reservedProductsCount: number;
  draftProductsCount: number;
  totalProductsCount: number;
  pendingVerificationCount: number;
  codToCollect: number;
  lowStockCount: number;
  totalCustomers: number;
}

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [lowStockItems, setLowStockItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isTriggeringCron, setIsTriggeringCron] = useState(false);

  const loadData = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      const data = await res.json();
      if (data.metrics) {
        setMetrics(data.metrics);
        setRecentOrders(data.recentOrders || []);
        setLowStockItems(data.lowStockItems || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleQuickAdjustStock = async (product: any, delta: number) => {
    const currentStock = product.stock ?? 1;
    const nextStock = Math.max(0, currentStock + delta);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stock: nextStock,
          status: nextStock <= 0 ? "SOLD_OUT" : "ACTIVE",
        }),
      });
      if (res.ok) {
        showToast({
          type: "success",
          title: "Stock Adjusted",
          message: `${product.name}: ${nextStock} left (${nextStock <= 0 ? "SOLD OUT" : "ACTIVE"})`,
        });
        loadData();
      }
    } catch {
      showToast({
        type: "error",
        title: "Error",
        message: "Failed to adjust stock.",
      });
    }
  };

  const handleTriggerAutoCancel = async () => {
    setIsTriggeringCron(true);
    try {
      const res = await fetch("/api/cron/auto-cancel-unpaid", { method: "POST" });
      const data = await res.json();
      showToast({
        type: "success",
        title: "Auto-Cancel Job Executed",
        message: `Cancelled ${data.autoCancelled?.count || 0} overdue orders and restored inventory.`,
      });
      loadData();
    } catch {
      showToast({
        type: "error",
        title: "Execution Error",
        message: "Failed to trigger auto-cancel job.",
      });
    } finally {
      setIsTriggeringCron(false);
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center text-sm text-neutral-400 animate-pulse font-serif">
        Loading executive dashboard overview...
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
      {/* Executive Header matching Screenshot Reference */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.22em] text-neutral-400 font-semibold block mb-1.5">
            EXECUTIVE SUMMARY
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-neutral-900 font-normal">
            Dashboard Overview
          </h1>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Link
            href="/admin/products?action=add"
            className="inline-flex items-center justify-center gap-1.5 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors shadow-2xs"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add New Product</span>
          </Link>

          <Link
            href="/admin/orders"
            className="inline-flex items-center justify-center bg-white hover:bg-neutral-50 text-neutral-800 border border-neutral-200 text-xs font-medium px-4 py-2.5 rounded-lg transition-colors"
          >
            <span>Manage Orders</span>
          </Link>
        </div>
      </div>

      {/* 4 KPI Summary Cards matching Screenshot Reference */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* 1. TOTAL REVENUE */}
        <div className="bg-white rounded-xl border border-neutral-200/80 p-6 flex flex-col justify-between shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-[0.14em] text-neutral-500 font-semibold">
              TOTAL REVENUE
            </span>
            <DollarSign className="h-5 w-5 text-neutral-300" />
          </div>
          <div className="mt-5">
            <span className="font-serif text-3xl font-bold text-neutral-900 block">
              {formatPrice(metrics?.totalRevenue || 0)}
            </span>
            <span className="text-xs text-neutral-400 mt-2 block">
              Gross booking value ({formatPrice(metrics?.grossBookingValue || 0)})
            </span>
          </div>
        </div>

        {/* 2. TOTAL ORDERS */}
        <div className="bg-white rounded-xl border border-neutral-200/80 p-6 flex flex-col justify-between shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-[0.14em] text-neutral-500 font-semibold">
              TOTAL ORDERS
            </span>
            <ShoppingBag className="h-5 w-5 text-neutral-300" />
          </div>
          <div className="mt-5">
            <span className="font-serif text-3xl font-bold text-neutral-900 block">
              {metrics?.totalOrders || 0}
            </span>
            <span className="text-xs text-neutral-400 mt-2 block">
              {metrics?.pendingDispatchCount || 0} pending dispatch
            </span>
          </div>
        </div>

        {/* 3. ACTIVE PRODUCTS */}
        <div className="bg-white rounded-xl border border-neutral-200/80 p-6 flex flex-col justify-between shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-[0.14em] text-neutral-500 font-semibold">
              ACTIVE PRODUCTS
            </span>
            <Package className="h-5 w-5 text-neutral-300" />
          </div>
          <div className="mt-5">
            <span className="font-serif text-3xl font-bold text-neutral-900 block">
              {metrics?.activeProductsCount || 0}
            </span>
            <span className="text-xs text-neutral-400 mt-2 block">
              Catalog unique pieces ({metrics?.soldOutProductsCount || 0} sold out)
            </span>
          </div>
        </div>

        {/* 4. COMPLETED DELIVERIES */}
        <div className="bg-white rounded-xl border border-neutral-200/80 p-6 flex flex-col justify-between shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-[0.14em] text-neutral-500 font-semibold leading-snug">
              COMPLETED
              <br />
              DELIVERIES
            </span>
            <CheckCircle2 className="h-5 w-5 text-neutral-300 shrink-0" />
          </div>
          <div className="mt-4">
            <span className="font-serif text-3xl font-bold text-emerald-700 block">
              {metrics?.completedDeliveriesCount || 0}
            </span>
            <span className="text-xs text-neutral-400 mt-2 block">
              Successfully arrived
            </span>
          </div>
        </div>
      </div>

      {/* LOW STOCK UNIQUE INVENTORY ALERTS BOX matching Screenshot Reference */}
      <div className="rounded-xl bg-[#FEFCE8] border border-[#FEF08A] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#A16207]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <h2 className="text-xs uppercase tracking-[0.12em] font-bold">
              LOW STOCK UNIQUE INVENTORY ALERTS ({lowStockItems.length})
            </h2>
          </div>
          <Link
            href="/admin/products"
            className="text-xs font-semibold text-[#A16207] hover:underline inline-flex items-center gap-1"
          >
            <span>Manage All Stock &amp; Status</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {lowStockItems.length === 0 ? (
          <p className="text-xs text-neutral-600">
            All products have healthy stock levels.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {lowStockItems.map((item) => {
              const stockLeft = item.stock ?? 1;
              const variantText =
                item.sizes && item.sizes.length > 0
                  ? `${item.sizes.join("/")} VARIANT`
                  : "UNIQUE PIECE";
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-lg border border-[#FDE047]/60 px-4 py-3.5 flex items-center justify-between gap-3 shadow-2xs"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/admin/products?edit=${item.id}`}
                      className="text-xs font-semibold text-neutral-900 hover:underline truncate block"
                      title={item.name}
                    >
                      {item.name}
                    </Link>
                    <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-medium block mt-0.5 truncate">
                      {variantText} • {item.status || "ACTIVE"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-xs font-bold font-mono ${
                        stockLeft <= 0
                          ? "text-rose-600"
                          : stockLeft <= 3
                          ? "text-[#C2410C]"
                          : "text-[#B45309]"
                      }`}
                    >
                      {stockLeft} left
                    </span>
                    <div className="flex items-center border border-neutral-200 rounded-md overflow-hidden bg-neutral-50">
                      <button
                        type="button"
                        onClick={() => handleQuickAdjustStock(item, -1)}
                        className="p-1 text-neutral-600 hover:bg-neutral-200 transition-colors"
                        title="Decrease stock by 1"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickAdjustStock(item, 1)}
                        className="p-1 text-neutral-600 hover:bg-neutral-200 transition-colors border-l border-neutral-200"
                        title="Increase stock by 1"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Product Status Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link
          href="/admin/products?status=ACTIVE"
          className="bg-white p-4 rounded-xl border border-neutral-200/80 hover:border-neutral-400 transition-colors flex items-center justify-between"
        >
          <div>
            <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-bold block">
              ACTIVE STATUS
            </span>
            <span className="font-serif text-2xl font-bold text-emerald-700 mt-0.5 block">
              {metrics?.activeProductsCount || 0}
            </span>
          </div>
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
        </Link>

        <Link
          href="/admin/products?status=RESERVED"
          className="bg-white p-4 rounded-xl border border-neutral-200/80 hover:border-neutral-400 transition-colors flex items-center justify-between"
        >
          <div>
            <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-bold block">
              RESERVED / ON HOLD
            </span>
            <span className="font-serif text-2xl font-bold text-amber-700 mt-0.5 block">
              {metrics?.reservedProductsCount || 0}
            </span>
          </div>
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
        </Link>

        <Link
          href="/admin/products?status=SOLD_OUT"
          className="bg-white p-4 rounded-xl border border-neutral-200/80 hover:border-neutral-400 transition-colors flex items-center justify-between"
        >
          <div>
            <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-bold block">
              SOLD OUT PIECES
            </span>
            <span className="font-serif text-2xl font-bold text-rose-700 mt-0.5 block">
              {metrics?.soldOutProductsCount || 0}
            </span>
          </div>
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
        </Link>

        <Link
          href="/admin/products?status=DRAFT"
          className="bg-white p-4 rounded-xl border border-neutral-200/80 hover:border-neutral-400 transition-colors flex items-center justify-between"
        >
          <div>
            <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-bold block">
              HIDDEN / DRAFTS
            </span>
            <span className="font-serif text-2xl font-bold text-neutral-600 mt-0.5 block">
              {metrics?.draftProductsCount || 0}
            </span>
          </div>
          <span className="h-2.5 w-2.5 rounded-full bg-neutral-400" />
        </Link>
      </div>

      {/* Main Grid: Recent Orders & Urgent Payment Verification */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-2">
        {/* Left Column (2 cols): Recent Orders Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl font-semibold text-neutral-900">
              Recent Orders &amp; Invoices
            </h3>
            <div className="flex items-center gap-3">
              <button
                onClick={handleTriggerAutoCancel}
                disabled={isTriggeringCron}
                className="text-[11px] font-medium text-neutral-500 hover:text-black inline-flex items-center gap-1"
                title="Scan for unpaid orders older than threshold"
              >
                <Clock className="h-3.5 w-3.5" />
                <span>{isTriggeringCron ? "Scanning..." : "Auto-Cancel Overdue"}</span>
              </button>
              <Link
                href="/admin/orders"
                className="text-xs font-semibold text-neutral-900 hover:underline inline-flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-neutral-200/80 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-neutral-50 text-neutral-500 uppercase text-[10px] tracking-wider border-b border-neutral-200">
                  <tr>
                    <th className="py-3 px-4">Order Ref</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Method / TrxID</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Payment</th>
                    <th className="py-3 px-4">Order Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {recentOrders.map((o) => (
                    <tr key={o.orderNumber} className="hover:bg-neutral-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-neutral-900">
                        <Link href={`/admin/orders?query=${o.orderNumber}`} className="hover:underline">
                          {o.orderNumber}
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-neutral-900 block">{o.shippingName}</span>
                        <span className="text-[10px] text-neutral-400">{o.shippingCity}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-neutral-800 block">{o.payment?.method}</span>
                        {o.payment?.trxId ? (
                          <span className="font-mono text-[10px] text-amber-700 font-bold">
                            {o.payment.trxId}
                          </span>
                        ) : (
                          <span className="text-[10px] text-neutral-400 italic">No TrxID</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-serif font-semibold text-neutral-900">
                        {formatPrice(o.total)}
                      </td>
                      <td className="py-3 px-4">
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
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="plum" className="text-[10px]">
                          {o.orderStatus}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Urgent Payment Verification Hub */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-xl font-semibold text-neutral-900">
                Payment Verification
              </h3>
              <p className="text-xs text-neutral-400">
                {metrics?.pendingVerificationCount || 0} awaiting TrxID statement check
              </p>
            </div>
            <Link href="/api/admin/reports/export" target="_blank">
              <Button variant="outline" size="sm" className="text-xs">
                <Download className="h-3.5 w-3.5 mr-1" />
                <span>CSV</span>
              </Button>
            </Link>
          </div>

          <div className="space-y-3">
            {recentOrders
              .filter((o) => o.paymentStatus === "PAYMENT_SUBMITTED")
              .slice(0, 4)
              .map((o) => (
                <div
                  key={o.orderNumber}
                  className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-amber-950">
                      {o.orderNumber}
                    </span>
                    <span className="font-serif font-bold text-xs text-neutral-900">
                      {formatPrice(o.total)}
                    </span>
                  </div>

                  <div className="text-xs space-y-1">
                    <p className="text-neutral-600">
                      Customer: <strong className="text-neutral-900">{o.shippingName}</strong> ({o.shippingPhone})
                    </p>
                    <p className="font-mono text-amber-900 font-semibold">
                      TrxID: {o.payment?.trxId} ({o.payment?.method})
                    </p>
                  </div>

                  <div className="pt-1">
                    <Link
                      href={`/admin/payments?filter=PAYMENT_SUBMITTED`}
                      className="w-full inline-flex items-center justify-center gap-1.5 bg-black text-white text-xs font-semibold py-2 px-3 rounded-lg hover:bg-neutral-800 transition-colors"
                    >
                      <CreditCard className="h-3.5 w-3.5" />
                      <span>Verify in Payment Ledger</span>
                    </Link>
                  </div>
                </div>
              ))}

            {recentOrders.filter((o) => o.paymentStatus === "PAYMENT_SUBMITTED").length === 0 && (
              <div className="p-8 rounded-xl text-center space-y-2 bg-white border border-neutral-200/80">
                <CheckCircle2 className="h-7 w-7 text-emerald-600 mx-auto" />
                <h4 className="font-serif text-base font-medium text-neutral-900">All Clear</h4>
                <p className="text-xs text-neutral-400">
                  No orders currently waiting for TrxID confirmation.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

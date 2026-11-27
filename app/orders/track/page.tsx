"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertCircle,
  CreditCard,
  MapPin,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { formatPrice, formatDate } from "@/lib/utils";

interface TrackedOrder {
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  shippingName: string;
  shippingAddress: string;
  shippingCity: string;
  items: {
    productName: string;
    variantTitle: string;
    price: number;
    quantity: number;
  }[];
}

function OrderTrackingContent() {
  const searchParams = useSearchParams();
  const initialOrder = searchParams.get("order") || "";

  const [orderNumberInput, setOrderNumberInput] = useState(initialOrder);
  const [phoneOrEmailInput, setPhoneOrEmailInput] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  useEffect(() => {
    if (initialOrder) {
      setOrderNumberInput(initialOrder);
    }
  }, [initialOrder]);

  const handleTrackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!orderNumberInput.trim() || !phoneOrEmailInput.trim()) {
      setErrorMessage("Please enter both your Order Reference and your phone number or email.");
      return;
    }

    setIsSearching(true);

    try {
      const cleanOrder = orderNumberInput.trim().toUpperCase();
      const cleanVerify = encodeURIComponent(phoneOrEmailInput.trim());
      const res = await fetch(`/api/orders/${cleanOrder}?verify=${cleanVerify}`);
      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || "Order not found. Please verify your reference and contact details.");
        setOrder(null);
        return;
      }

      setOrder(data.order);
    } catch {
      setErrorMessage("Network error while looking up order. Please try again.");
      setOrder(null);
    } finally {
      setIsSearching(false);
    }
  };

  const steps = [
    { title: "Order Placed", desc: "Reservation created", active: true },
    {
      title: "Payment Received",
      desc: order?.paymentStatus === "PAID" ? "Verified" : "Verifying TrxID",
      active: order?.paymentStatus === "PAID" || order?.paymentStatus === "PAYMENT_SUBMITTED",
    },
    {
      title: "Atelier Packing",
      desc: "Carefully wrapped in dust bag",
      active: order?.orderStatus === "CONFIRMED" || order?.orderStatus === "PACKED",
    },
    {
      title: "In Transit",
      desc: "With courier executive",
      active: order?.orderStatus === "SHIPPED",
    },
    {
      title: "Delivered",
      desc: "Delivered to your hands",
      active: order?.orderStatus === "DELIVERED",
    },
  ];

  return (
    <>
      {/* Tracking Form */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-brand-rose/25 shadow-soft mb-10 max-w-2xl mx-auto">
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleTrackSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Order Number"
              required
              placeholder="e.g. BM-2026-89412"
              value={orderNumberInput}
              onChange={(e) => setOrderNumberInput(e.target.value)}
            />
            <Input
              label="Phone or Email"
              required
              placeholder="e.g. 01711000000"
              value={phoneOrEmailInput}
              onChange={(e) => setPhoneOrEmailInput(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSearching}
            className="w-full text-xs font-semibold uppercase tracking-wider"
          >
            <Search className="h-4 w-4 mr-2" />
            <span>Track Parcel</span>
          </Button>
        </form>
      </div>

      {/* Tracked Order Result */}
      {order && (
        <div className="bg-white p-6 sm:p-10 rounded-3xl border border-brand-rose/25 shadow-luxury space-y-8 animate-in fade-in">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-brand-blush">
            <div>
              <span className="text-xs text-brand-mauve block">Order Reference</span>
              <h3 className="font-serif text-2xl font-semibold text-brand-plum">
                {order.orderNumber}
              </h3>
              <span className="text-[11px] text-brand-mauve">
                Placed on {formatDate(order.createdAt)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="plum">{order.orderStatus}</Badge>
              <Badge
                variant={
                  order.paymentStatus === "PAID"
                    ? "success"
                    : order.paymentStatus === "PAYMENT_SUBMITTED"
                    ? "warning"
                    : "rose"
                }
              >
                {order.paymentStatus}
              </Badge>
            </div>
          </div>

          {/* Timeline */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-semibold text-brand-plum mb-6">
              Shipment Status Timeline
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 relative">
              {steps.map((st, i) => (
                <div key={i} className="flex flex-col items-center text-center space-y-2">
                  <div
                    className={`h-9 w-9 rounded-full flex items-center justify-center transition-colors ${
                      st.active
                        ? "bg-brand-plum text-brand-ivory shadow-xs"
                        : "bg-brand-blush text-brand-mauve"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-semibold text-brand-plum leading-tight">
                    {st.title}
                  </span>
                  <span className="text-[10px] text-brand-mauve">{st.desc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Order Items & Shipping Address */}
          <div className="pt-6 border-t border-brand-blush grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-brand-plum">
            <div>
              <span className="font-semibold block uppercase tracking-wider text-brand-champagne mb-2">
                Reserved Items
              </span>
              <div className="space-y-2">
                {order.items.map((it, idx) => (
                  <div key={idx} className="flex items-center justify-between py-1 border-b border-brand-blush/60">
                    <div>
                      <span className="font-medium block">{it.productName}</span>
                      <span className="text-[10px] text-brand-mauve">{it.variantTitle}</span>
                    </div>
                    <span className="font-serif font-semibold">{formatPrice(it.price * it.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <span className="font-semibold block uppercase tracking-wider text-brand-champagne mb-2">
                Delivery Destination
              </span>
              <p className="text-brand-mauve leading-relaxed">
                Recipient: <strong className="text-brand-plum">{order.shippingName}</strong>
                <br />
                Address: {order.shippingAddress}, {order.shippingCity}
              </p>

              <div className="mt-4 pt-3 border-t border-brand-blush/60 flex items-baseline justify-between font-serif text-base font-semibold text-brand-plum">
                <span>Grand Total:</span>
                <span className="text-lg">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function OrderTrackingPage() {
  return (
    <div className="py-10 md:py-16 bg-brand-ivory min-h-screen">
      <div className="container mx-auto px-6 lg:px-12 max-w-4xl">
        <Breadcrumbs items={[{ label: "Track Your Order" }]} className="mb-6" />

        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-xs uppercase tracking-widest text-brand-champagne font-semibold block mb-1">
            Real-Time Customer Support Tracking
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-brand-plum">
            Track Your Delivery
          </h1>
          <p className="text-xs text-brand-mauve mt-1">
            To protect your privacy (prevent IDOR), please enter both your Order Number and the phone or email used at checkout.
          </p>
        </div>

        <Suspense fallback={<div className="text-center text-xs text-brand-mauve py-12">Loading tracking system...</div>}>
          <OrderTrackingContent />
        </Suspense>
      </div>
    </div>
  );
}

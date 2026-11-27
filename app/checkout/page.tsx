"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  Truck,
  ArrowRight,
  AlertCircle,
  Tag,
  Lock,
  CheckCircle2,
  Phone,
  MapPin,
  User,
  CreditCard
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { useCart } from "@/lib/cartContext";
import { formatPrice } from "@/lib/utils";
import { useToast } from "@/components/ui/Toast";

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    subtotal,
    deliveryFee,
    discountAmount,
    total,
    deliveryArea,
    setDeliveryArea,
    appliedCoupon,
    clearCart,
  } = useCart();
  const { showToast } = useToast();

  const [shippingName, setShippingName] = useState("");
  const [shippingPhone, setShippingPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingCity, setShippingCity] = useState("Dhaka");
  const [shippingDistrict, setShippingDistrict] = useState("Dhaka");
  const [customerNotes, setCustomerNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "BKASH" | "NAGAD" | "ROCKET" | "BANK_TRANSFER" | "CASH_ON_DELIVERY"
  >("BKASH");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Auto-fill logged-in user details if available
  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setShippingName(data.user.name || "");
          setGuestEmail(data.user.email || "");
          if (data.user.phone) setShippingPhone(data.user.phone);
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (items.length === 0) {
      setErrorMessage("Your shopping bag is empty.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        shippingName,
        shippingPhone,
        shippingAddress,
        shippingCity,
        shippingDistrict,
        deliveryArea,
        paymentMethod,
        customerNotes,
        couponCode: appliedCoupon || undefined,
        guestEmail: guestEmail || undefined,
        items: items.map((i) => ({
          productId: i.productId,
          size: i.size,
          color: i.color,
          quantity: i.quantity,
        })),
      };

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || "Failed to place order.");
        showToast({
          type: "error",
          title: "Order Failed",
          message: data.error || "Please verify your details.",
        });
        setIsSubmitting(false);
        return;
      }

      showToast({
        type: "success",
        title: "Order Placed!",
        message: `Order #${data.orderNumber} created successfully.`,
      });

      // Clear the local cart
      clearCart();

      // Navigate to Order Confirmation / Payment Details page
      router.push(`/orders/${data.orderNumber}`);
    } catch {
      setErrorMessage("A network error occurred. Please try again.");
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="py-20 text-center bg-brand-ivory min-h-[60vh]">
        <h2 className="font-serif text-2xl text-brand-plum">Your bag is empty</h2>
        <p className="text-xs text-brand-mauve mt-2">
          Add pieces from our collection before proceeding to checkout.
        </p>
        <Link href="/category/bags" className="inline-block mt-4">
          <Button variant="primary" size="md">
            Explore Handcrafted Bags
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="py-10 md:py-16 bg-brand-ivory min-h-screen">
      <div className="container mx-auto px-6 lg:px-12 max-w-6xl">
        <Breadcrumbs
          items={[{ label: "Cart", href: "/cart" }, { label: "Checkout" }]}
          className="mb-6"
        />

        <div className="mb-8">
          <span className="text-xs uppercase tracking-widest text-brand-champagne font-semibold block mb-1">
            Secure Order Placement
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-brand-plum">
            Checkout & Delivery Details
          </h1>
          <p className="text-xs text-brand-mauve mt-1">
            Complete your recipient details below. We never request debit/credit card PINs or OTPs.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium flex items-center gap-2"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmitOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Delivery Form & Payment Selection (Takes 8 cols) */}
            <div className="lg:col-span-8 space-y-8">
              {/* Recipient Information Card */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-brand-rose/25 space-y-4 shadow-soft">
                <div className="flex items-center gap-2 border-b border-brand-blush pb-3">
                  <User className="h-5 w-5 text-brand-champagne" />
                  <h3 className="font-serif text-lg font-semibold text-brand-plum">
                    1. Recipient Details
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    required
                    placeholder="e.g. Farhana Ahmed"
                    value={shippingName}
                    onChange={(e) => setShippingName(e.target.value)}
                  />

                  <Input
                    label="Mobile Number (Active for Delivery Call)"
                    type="tel"
                    required
                    placeholder="e.g. 01711000000"
                    value={shippingPhone}
                    onChange={(e) => setShippingPhone(e.target.value)}
                  />

                  <div className="sm:col-span-2">
                    <Input
                      label="Email Address (For Order Receipts & Tracking)"
                      type="email"
                      placeholder="e.g. farhana@example.com"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Delivery Address Card */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-brand-rose/25 space-y-4 shadow-soft">
                <div className="flex items-center gap-2 border-b border-brand-blush pb-3">
                  <MapPin className="h-5 w-5 text-brand-champagne" />
                  <h3 className="font-serif text-lg font-semibold text-brand-plum">
                    2. Delivery Location
                  </h3>
                </div>

                {/* Destination Area Picker */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
                  <label
                    className={`flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                      deliveryArea === "inside_dhaka"
                        ? "border-brand-plum bg-brand-blush/30"
                        : "border-brand-rose/30 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-medium text-brand-plum">
                      <input
                        type="radio"
                        name="checkoutArea"
                        checked={deliveryArea === "inside_dhaka"}
                        onChange={() => setDeliveryArea("inside_dhaka")}
                      />
                      <span>Inside Dhaka (24 - 48h)</span>
                    </div>
                    <span className="text-xs font-bold text-brand-plum">
                      {subtotal >= 3000 ? "FREE" : "৳70"}
                    </span>
                  </label>

                  <label
                    className={`flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                      deliveryArea === "outside_dhaka"
                        ? "border-brand-plum bg-brand-blush/30"
                        : "border-brand-rose/30 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-medium text-brand-plum">
                      <input
                        type="radio"
                        name="checkoutArea"
                        checked={deliveryArea === "outside_dhaka"}
                        onChange={() => setDeliveryArea("outside_dhaka")}
                      />
                      <span>Outside Dhaka (2 - 4 days)</span>
                    </div>
                    <span className="text-xs font-bold text-brand-plum">
                      {subtotal >= 3000 ? "FREE" : "৳130"}
                    </span>
                  </label>
                </div>

                <div className="space-y-4">
                  <Input
                    label="Street Address / House, Road & Apartment Details"
                    required
                    placeholder="e.g. House 14, Road 7, Block C, Banani"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="City / Thana"
                      required
                      placeholder="e.g. Dhaka"
                      value={shippingCity}
                      onChange={(e) => setShippingCity(e.target.value)}
                    />
                    <Input
                      label="District"
                      required
                      placeholder="e.g. Dhaka"
                      value={shippingDistrict}
                      onChange={(e) => setShippingDistrict(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider font-medium text-brand-plum/80 mb-1.5">
                      Special Courier Instructions (Optional)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Please call before arriving or leave with building customer support."
                      value={customerNotes}
                      onChange={(e) => setCustomerNotes(e.target.value)}
                      className="w-full rounded-xl border border-brand-rose/40 bg-white p-3 text-xs text-brand-plum placeholder:text-brand-mauve focus:border-brand-champagne focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method Selector Card */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-brand-rose/25 space-y-4 shadow-soft">
                <div className="flex items-center gap-2 border-b border-brand-blush pb-3">
                  <CreditCard className="h-5 w-5 text-brand-champagne" />
                  <h3 className="font-serif text-lg font-semibold text-brand-plum">
                    3. Select Payment Option (Manual / COD)
                  </h3>
                </div>

                <p className="text-xs text-brand-mauve">
                  We process payments manually for your security. Choose your preferred method:
                </p>

                <div className="space-y-3">
                  {/* bKash */}
                  <label
                    className={`flex items-start gap-3 p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                      paymentMethod === "BKASH"
                        ? "border-[#E2136E] bg-pink-50/50"
                        : "border-brand-rose/30 bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentOption"
                      checked={paymentMethod === "BKASH"}
                      onChange={() => setPaymentMethod("BKASH")}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-[#E2136E]">
                          bKash (Send Money / Make Payment)
                        </span>
                        <span className="text-[11px] bg-pink-100 text-[#E2136E] px-2 py-0.5 rounded-full font-semibold">
                          Recommended
                        </span>
                      </div>
                      <p className="text-xs text-brand-mauve mt-1">
                        Send to our verified merchant account <strong>01700000000</strong>. You will enter your Transaction ID (TrxID) on the next page.
                      </p>
                    </div>
                  </label>

                  {/* Nagad */}
                  <label
                    className={`flex items-start gap-3 p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                      paymentMethod === "NAGAD"
                        ? "border-[#F7941D] bg-orange-50/50"
                        : "border-brand-rose/30 bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentOption"
                      checked={paymentMethod === "NAGAD"}
                      onChange={() => setPaymentMethod("NAGAD")}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <span className="font-bold text-sm text-[#F7941D]">
                        Nagad (Merchant Payment)
                      </span>
                      <p className="text-xs text-brand-mauve mt-1">
                        Transfer to Nagad number <strong>01800000000</strong> and provide the transaction reference.
                      </p>
                    </div>
                  </label>

                  {/* Rocket */}
                  <label
                    className={`flex items-start gap-3 p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                      paymentMethod === "ROCKET"
                        ? "border-[#8C3494] bg-purple-50/50"
                        : "border-brand-rose/30 bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentOption"
                      checked={paymentMethod === "ROCKET"}
                      onChange={() => setPaymentMethod("ROCKET")}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <span className="font-bold text-sm text-[#8C3494]">
                        Rocket (Dutch-Bangla Bank Mobile)
                      </span>
                      <p className="text-xs text-brand-mauve mt-1">
                        Send to Rocket wallet <strong>01900000000</strong>.
                      </p>
                    </div>
                  </label>

                  {/* Bank Transfer */}
                  <label
                    className={`flex items-start gap-3 p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                      paymentMethod === "BANK_TRANSFER"
                        ? "border-brand-champagne bg-amber-50/40"
                        : "border-brand-rose/30 bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentOption"
                      checked={paymentMethod === "BANK_TRANSFER"}
                      onChange={() => setPaymentMethod("BANK_TRANSFER")}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <span className="font-bold text-sm text-brand-plum">
                        Direct Bank Transfer (City Bank PLC / Eastern Bank)
                      </span>
                      <p className="text-xs text-brand-mauve mt-1">
                        Transfer to <strong>Belle&apos;Mi Store</strong> A/C: <strong>1234567890123</strong>.
                      </p>
                    </div>
                  </label>

                  {/* Cash on Delivery */}
                  <label
                    className={`flex items-start gap-3 p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                      paymentMethod === "CASH_ON_DELIVERY"
                        ? "border-brand-plum bg-brand-blush/30"
                        : "border-brand-rose/30 bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentOption"
                      checked={paymentMethod === "CASH_ON_DELIVERY"}
                      onChange={() => setPaymentMethod("CASH_ON_DELIVERY")}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <span className="font-bold text-sm text-brand-plum">
                        Cash on Delivery (COD)
                      </span>
                      <p className="text-xs text-brand-mauve mt-1">
                        Pay cash directly to our courier executive upon inspecting your package.
                      </p>
                    </div>
                  </label>
                </div>

                {/* Security Advisory */}
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
                  <ShieldCheck className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-semibold">Strict Customer Safety Rule:</strong>
                    <span>
                      Belle&apos;Mi will NEVER ask for your bKash/Nagad PIN, password, or OTP. Only submit the public Transaction ID after manual payment.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Order Summary (Takes 4 cols) */}
            <div className="lg:col-span-4 sticky top-28 space-y-4">
              <div className="bg-white p-6 rounded-3xl border border-brand-rose/25 shadow-soft space-y-4">
                <h3 className="font-serif text-lg text-brand-plum font-semibold">
                  Bag Items ({items.length})
                </h3>

                <div className="divide-y divide-brand-blush max-h-60 overflow-y-auto pr-1">
                  {items.map((item, idx) => {
                    const product = item.product;
                    if (!product) return null;
                    const price = product.discountPrice || product.price;

                    return (
                      <div key={idx} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                        <div className="relative h-12 w-10 rounded-lg overflow-hidden bg-brand-blush/20 shrink-0">
                          <Image src={product.image} alt={product.name} fill className="object-cover" sizes="40px" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h5 className="font-medium text-brand-plum truncate">{product.name}</h5>
                          <span className="text-[10px] text-brand-mauve">
                            Qty: {item.quantity} {item.size && `• Size: ${item.size}`}
                          </span>
                        </div>
                        <span className="font-serif font-semibold text-brand-plum">
                          {formatPrice(price * item.quantity)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Subtotal & Delivery Fee */}
                <div className="pt-3 border-t border-brand-blush space-y-2 text-xs text-brand-plum/85">
                  <div className="flex items-center justify-between">
                    <span>Subtotal</span>
                    <span className="font-semibold">{formatPrice(subtotal)}</span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex items-center justify-between text-rose-700 font-medium">
                      <span>Privilege Discount ({appliedCoupon})</span>
                      <span>-{formatPrice(discountAmount)}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span>Delivery Charge ({deliveryArea === "inside_dhaka" ? "Inside Dhaka" : "Outside Dhaka"})</span>
                    <span className="font-semibold">
                      {deliveryFee === 0 ? "FREE" : formatPrice(deliveryFee)}
                    </span>
                  </div>
                </div>

                {/* Grand Total */}
                <div className="pt-3 border-t border-brand-rose/20 flex items-baseline justify-between font-serif text-xl font-semibold text-brand-plum">
                  <span>Grand Total</span>
                  <span className="text-2xl">{formatPrice(total)}</span>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isSubmitting}
                  className="w-full text-xs font-semibold uppercase tracking-wider py-3.5 mt-2"
                >
                  <Lock className="h-4 w-4 mr-2" />
                  <span>Place Order ({formatPrice(total)})</span>
                </Button>

                <p className="text-[11px] text-brand-mauve text-center">
                  By clicking Place Order, your luxury parcel will be reserved.
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

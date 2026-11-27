"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight, ShieldCheck, Tag, Truck, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { useCart } from "@/lib/cartContext";
import { formatPrice } from "@/lib/utils";
import { useToast } from "@/components/ui/Toast";

export default function CartPage() {
  const {
    items,
    itemCount,
    subtotal,
    deliveryFee,
    freeDeliveryThreshold,
    deliveryArea,
    setDeliveryArea,
    appliedCoupon,
    discountAmount,
    total,
    removeItem,
    updateQuantity,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const { showToast } = useToast();
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);

  const amountNeededForFree = Math.max(0, freeDeliveryThreshold - subtotal);
  const progressPercent = Math.min(100, (subtotal / freeDeliveryThreshold) * 100);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    if (!couponInput.trim()) return;

    const res = applyCoupon(couponInput.trim());
    if (res.success) {
      showToast({
        type: "success",
        title: "Coupon Applied",
        message: res.message,
      });
      setCouponInput("");
    } else {
      setCouponError(res.message);
      showToast({
        type: "error",
        title: "Invalid Coupon",
        message: res.message,
      });
    }
  };

  return (
    <div className="py-10 md:py-16 bg-brand-ivory min-h-[80vh]">
      <div className="container mx-auto px-6 lg:px-12 max-w-6xl">
        <Breadcrumbs items={[{ label: "Shopping Bag" }]} className="mb-6" />

        <div className="mb-8">
          <span className="text-xs uppercase tracking-widest text-brand-champagne font-semibold block mb-1">
            Review Your Selections
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-brand-plum">
            Your Shopping Bag ({itemCount})
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-24 bg-white/70 rounded-3xl border border-brand-rose/20 p-8 space-y-4 shadow-soft">
            <div className="h-20 w-20 rounded-full bg-brand-blush flex items-center justify-center mx-auto text-brand-plum">
              <ShoppingBag className="h-10 w-10 text-brand-rose" />
            </div>
            <h2 className="font-serif text-2xl font-normal text-brand-plum">
              Your bag is currently empty
            </h2>
            <p className="text-xs text-brand-mauve max-w-sm mx-auto">
              Indulge in our signature pure leather bags, winter cashmere knits, and artisanal celebratory sarees.
            </p>
            <div className="pt-3">
              <Link href="/category/pure-leather-bags">
                <Button variant="primary" size="lg" className="text-xs uppercase tracking-wider">
                  <span>Explore Pure Leather Collection</span>
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Items List & Delivery Progress (Takes 8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              {/* Free Shipping Progress Card */}
              <div className="p-4 rounded-2xl bg-white border border-brand-rose/25 shadow-2xs">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="flex items-center gap-2 font-medium text-brand-plum">
                    <Truck className="h-4 w-4 text-brand-rose" />
                    {amountNeededForFree > 0 ? (
                      <span>
                        Add <strong className="text-brand-plum font-semibold">{formatPrice(amountNeededForFree)}</strong> more to receive FREE delivery across Bangladesh
                      </span>
                    ) : (
                      <span className="text-emerald-700 font-semibold">
                        Complimentary shipping unlocked for this order!
                      </span>
                    )}
                  </span>
                  <span className="font-bold text-brand-rose text-xs">
                    {Math.round(progressPercent)}%
                  </span>
                </div>
                <div className="h-2 w-full bg-brand-blush rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-rose transition-all duration-500 rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Items Card List */}
              <div className="bg-white rounded-3xl border border-brand-rose/25 divide-y divide-brand-blush overflow-hidden shadow-soft">
                {items.map((item, idx) => {
                  const product = item.product;
                  if (!product) return null;
                  const price = product.discountPrice || product.price;

                  return (
                    <div
                      key={`${item.productId}-${item.size}-${item.color}-${idx}`}
                      className="p-5 sm:p-6 flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className="relative h-24 w-20 rounded-2xl overflow-hidden bg-brand-blush/20 shrink-0 border border-brand-rose/20">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            className="object-cover"
                            sizes="80px"
                          />
                        </div>

                        <div>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-champagne">
                            {product.categoryName}
                          </span>
                          <Link
                            href={`/product/${product.slug}`}
                            className="block font-serif text-base sm:text-lg font-medium text-brand-plum hover:text-brand-rose transition-colors"
                          >
                            {product.name}
                          </Link>
                          <div className="flex items-center gap-2 text-xs text-brand-mauve mt-1">
                            {item.size && <span>Size: {item.size}</span>}
                            {item.size && item.color && <span>•</span>}
                            {item.color && <span>Color: {item.color}</span>}
                          </div>
                          {product.isGenuineLeather && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 mt-1.5">
                              <ShieldCheck className="h-3 w-3" />
                              <span>100% Genuine Leather</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Quantity & Item Subtotal */}
                      <div className="flex items-center justify-between w-full sm:w-auto sm:gap-6 pt-3 sm:pt-0 border-t sm:border-0 border-brand-blush">
                        <div className="flex items-center border border-brand-rose/40 rounded-full bg-brand-ivory px-2.5 py-1">
                          <button
                            onClick={() => updateQuantity(item, item.quantity - 1)}
                            className="px-2 text-brand-plum hover:text-brand-rose font-bold text-xs"
                          >
                            -
                          </button>
                          <span className="px-2 text-xs font-semibold text-brand-plum min-w-[20px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item, item.quantity + 1)}
                            className="px-2 text-brand-plum hover:text-brand-rose font-bold text-xs"
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="block font-serif text-lg font-semibold text-brand-plum">
                            {formatPrice(price * item.quantity)}
                          </span>
                          <span className="text-[10px] text-brand-mauve">
                            {formatPrice(price)} each
                          </span>
                        </div>

                        <button
                          onClick={() => removeItem(item)}
                          aria-label={`Remove ${product.name}`}
                          className="text-brand-mauve hover:text-rose-600 transition-colors p-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Order Summary & Checkout (Takes 4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              {/* Delivery Zone Selector */}
              <div className="bg-white p-5 rounded-3xl border border-brand-rose/25 space-y-3 shadow-soft">
                <span className="font-serif text-sm font-semibold text-brand-plum block">
                  Delivery Destination
                </span>
                <div className="space-y-2">
                  <label className="flex items-center justify-between p-3 rounded-xl border border-brand-rose/30 cursor-pointer hover:bg-brand-blush/20">
                    <span className="flex items-center gap-2 text-xs font-medium text-brand-plum">
                      <input
                        type="radio"
                        name="deliveryArea"
                        checked={deliveryArea === "inside_dhaka"}
                        onChange={() => setDeliveryArea("inside_dhaka")}
                        className="text-brand-plum"
                      />
                      <span>Inside Dhaka (24 - 48h)</span>
                    </span>
                    <span className="text-xs font-semibold text-brand-plum">
                      {subtotal >= freeDeliveryThreshold ? "FREE" : "৳70"}
                    </span>
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-xl border border-brand-rose/30 cursor-pointer hover:bg-brand-blush/20">
                    <span className="flex items-center gap-2 text-xs font-medium text-brand-plum">
                      <input
                        type="radio"
                        name="deliveryArea"
                        checked={deliveryArea === "outside_dhaka"}
                        onChange={() => setDeliveryArea("outside_dhaka")}
                        className="text-brand-plum"
                      />
                      <span>Outside Dhaka (2 - 4 days)</span>
                    </span>
                    <span className="text-xs font-semibold text-brand-plum">
                      {subtotal >= freeDeliveryThreshold ? "FREE" : "৳130"}
                    </span>
                  </label>
                </div>
              </div>

              {/* Coupon Code Card */}
              <div className="bg-white p-5 rounded-3xl border border-brand-rose/25 space-y-3 shadow-soft">
                <span className="font-serif text-sm font-semibold text-brand-plum flex items-center gap-2">
                  <Tag className="h-4 w-4 text-brand-champagne" />
                  <span>Promotional Privilege</span>
                </span>

                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600" />
                      <span>
                        Code <strong>{appliedCoupon}</strong> active (-{formatPrice(discountAmount)})
                      </span>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-rose-600 hover:underline font-semibold text-[11px]"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="e.g. BELLEMI10"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        className="flex-1 px-3.5 py-2 rounded-xl border border-brand-rose/30 text-xs text-brand-plum uppercase placeholder:normal-case focus:border-brand-champagne focus:outline-none"
                      />
                      <Button variant="outline" size="sm" type="submit" className="text-xs shrink-0">
                        Apply
                      </Button>
                    </div>
                    {couponError && (
                      <p className="text-[11px] text-rose-600 font-medium">{couponError}</p>
                    )}
                  </form>
                )}
              </div>

              {/* Order Total Breakdown Card */}
              <div className="bg-white p-6 rounded-3xl border border-brand-rose/25 space-y-4 shadow-soft">
                <h3 className="font-serif text-lg text-brand-plum font-semibold">
                  Order Summary
                </h3>

                <div className="space-y-2 text-xs text-brand-plum/85 pb-4 border-b border-brand-blush">
                  <div className="flex items-center justify-between">
                    <span>Subtotal</span>
                    <span className="font-semibold text-brand-plum">{formatPrice(subtotal)}</span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex items-center justify-between text-rose-700 font-medium">
                      <span>Privilege Discount</span>
                      <span>-{formatPrice(discountAmount)}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span>Estimated Shipping</span>
                    <span className="font-semibold text-brand-plum">
                      {deliveryFee === 0 ? "FREE" : formatPrice(deliveryFee)}
                    </span>
                  </div>
                </div>

                <div className="flex items-baseline justify-between font-serif text-xl font-semibold text-brand-plum pt-1">
                  <span>Grand Total</span>
                  <span className="text-2xl text-brand-plum">{formatPrice(total)}</span>
                </div>

                <Link href="/checkout" className="block pt-2">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full text-xs font-semibold uppercase tracking-wider py-3.5"
                  >
                    <span>Proceed to Secure Checkout</span>
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>

                <div className="flex items-center justify-center gap-1.5 text-[10px] text-brand-mauve text-center pt-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-brand-champagne" />
                  <span>Verified manual payment (bKash / Nagad / Rocket / COD)</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

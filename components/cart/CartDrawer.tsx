"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight, ShieldCheck, Truck } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/lib/cartContext";
import { formatPrice } from "@/lib/utils";

export const CartDrawer: React.FC = () => {
  const {
    items,
    itemCount,
    subtotal,
    deliveryFee,
    freeDeliveryThreshold,
    total,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    removeItem,
    updateQuantity,
  } = useCart();

  const amountNeededForFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);
  const freeDeliveryProgress = Math.min(100, (subtotal / freeDeliveryThreshold) * 100);

  return (
    <Drawer
      isOpen={isCartDrawerOpen}
      onClose={() => setIsCartDrawerOpen(false)}
      title={`Your Shopping Bag (${itemCount})`}
      side="right"
    >
      <div className="flex flex-col h-full -mx-6 -my-6">
        {/* Free Shipping Progress Meter */}
        <div className="bg-brand-blush/40 px-6 py-3 border-b border-brand-rose/20 text-xs">
          <div className="flex items-center justify-between mb-1 text-brand-plum">
            <span className="flex items-center gap-1.5 font-medium">
              <Truck className="h-3.5 w-3.5 text-brand-rose" />
              {amountNeededForFreeDelivery > 0 ? (
                <span>
                  Add <strong className="text-brand-plum font-semibold">{formatPrice(amountNeededForFreeDelivery)}</strong> more for FREE delivery
                </span>
              ) : (
                <span className="text-emerald-700 font-semibold">
                  You unlocked complimentary nationwide shipping!
                </span>
              )}
            </span>
            <span className="font-bold text-brand-rose text-[11px]">
              {Math.round(freeDeliveryProgress)}%
            </span>
          </div>
          <div className="h-1.5 w-full bg-brand-rose/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-rose transition-all duration-500 rounded-full"
              style={{ width: `${freeDeliveryProgress}%` }}
            />
          </div>
        </div>

        {/* Item List */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <div className="h-16 w-16 rounded-full bg-brand-blush flex items-center justify-center mx-auto text-brand-plum">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <h3 className="font-serif text-xl font-normal text-brand-plum">
                Your bag is empty
              </h3>
              <p className="text-xs text-brand-mauve max-w-xs mx-auto">
                Explore our handcrafted pure leather handbags and winter knitwear to begin.
              </p>
              <div className="pt-2">
                <Link
                  href="/category/pure-leather-bags"
                  onClick={() => setIsCartDrawerOpen(false)}
                >
                  <Button variant="primary" size="sm" className="text-xs">
                    <span>Shop Pure Leather</span>
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            items.map((item, idx) => {
              const product = item.product;
              if (!product) return null;
              const price = product.discountPrice || product.price;

              return (
                <div
                  key={`${item.productId}-${item.size}-${item.color}-${idx}`}
                  className="flex gap-4 p-3 rounded-2xl bg-white border border-brand-rose/20 shadow-2xs"
                >
                  <div className="relative h-20 w-16 rounded-xl overflow-hidden bg-brand-blush/20 shrink-0">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between text-left">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${product.slug}`}
                          onClick={() => setIsCartDrawerOpen(false)}
                          className="font-serif text-sm font-medium text-brand-plum hover:text-brand-rose line-clamp-1"
                        >
                          {product.name}
                        </Link>
                        <button
                          onClick={() => removeItem(item)}
                          aria-label={`Remove ${product.name} from bag`}
                          className="text-brand-mauve hover:text-rose-600 transition-colors p-0.5"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-brand-mauve mt-0.5">
                        {item.size && <span>Size: {item.size}</span>}
                        {item.size && item.color && <span>•</span>}
                        {item.color && <span>Color: {item.color}</span>}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center border border-brand-rose/30 rounded-full bg-brand-ivory text-xs">
                        <button
                          onClick={() => updateQuantity(item, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="h-6 w-6 flex items-center justify-center text-brand-plum hover:bg-brand-blush rounded-full"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2 font-medium text-brand-plum min-w-[20px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="h-6 w-6 flex items-center justify-center text-brand-plum hover:bg-brand-blush rounded-full"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="font-serif text-sm font-semibold text-brand-plum">
                        {formatPrice(price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Checkout Summary */}
        {items.length > 0 && (
          <div className="border-t border-brand-rose/20 bg-white/95 p-6 space-y-4">
            <div className="space-y-1.5 text-xs text-brand-plum/80">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span className="font-medium text-brand-plum">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Estimated Delivery</span>
                <span className="font-medium text-brand-plum">
                  {deliveryFee === 0 ? "FREE" : formatPrice(deliveryFee)}
                </span>
              </div>
              <div className="pt-2 border-t border-brand-blush flex items-center justify-between font-serif text-base font-semibold text-brand-plum">
                <span>Estimated Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <Link
                href="/checkout"
                onClick={() => setIsCartDrawerOpen(false)}
                className="w-full"
              >
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full text-xs font-semibold uppercase tracking-wider"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              </Link>

              <Link
                href="/cart"
                onClick={() => setIsCartDrawerOpen(false)}
                className="w-full"
              >
                <Button
                  variant="outline"
                  size="md"
                  className="w-full text-xs font-medium"
                >
                  <span>View Full Bag</span>
                </Button>
              </Link>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[10px] text-brand-mauve text-center">
              <ShieldCheck className="h-3.5 w-3.5 text-brand-champagne" />
              <span>Manual payment via bKash, Nagad, Bank, or COD</span>
            </div>
          </div>
        )}
      </div>
    </Drawer>
  );
};

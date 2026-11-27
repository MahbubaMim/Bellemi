"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Star, ShieldCheck, Eye, Check } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/lib/cartContext";
import { useToast } from "@/components/ui/Toast";
import { SampleProduct } from "@/lib/sampleProducts";
import { QuickViewModal } from "@/components/product/QuickViewModal";

export const ProductCard: React.FC<{
  product: SampleProduct;
  onQuickView?: (product: SampleProduct) => void;
}> = ({ product, onQuickView }) => {
  const { addItem, toggleWishlist, isInWishlist } = useCart();
  const { showToast } = useToast();

  const [isAdding, setIsAdding] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [internalQuickViewOpen, setInternalQuickViewOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState(
    product.colors && product.colors.length > 0 ? product.colors[0].name : null
  );

  const isWishlisted = isInWishlist(product.id);

  const discountPercent =
    product.discountPrice && product.price > product.discountPrice
      ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
      : null;

  const currentPrice = product.discountPrice || product.price;
  const currentStock = product.stock ?? 1;
  const currentStatus = product.status || (currentStock <= 0 ? "SOLD_OUT" : "ACTIVE");
  const isUnavailable = currentStatus === "SOLD_OUT" || currentStatus === "RESERVED" || currentStock <= 0;

  // Primary image and optional second hover image
  const primaryImage = product.images?.[0] || product.image;
  const secondaryImage = product.images?.[1] || primaryImage;

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const nextState = toggleWishlist(product.id);
    showToast({
      type: "info",
      title: nextState ? "Added to Wishlist" : "Removed from Wishlist",
      message: `${product.name} ${nextState ? "saved to your wishlist" : "removed"}`,
      duration: 3000,
    });
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsAdding(true);
    addItem({
      productId: product.id,
      size: product.sizes?.[0] || "One Size",
      color: selectedColor || undefined,
    });
    setTimeout(() => {
      setIsAdding(false);
      showToast({
        type: "success",
        title: "Added to Bag",
        message: `${product.name} added to your shopping bag.`,
        duration: 3500,
      });
    }, 400);
  };

  const handleOpenQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) {
      onQuickView(product);
    } else {
      setInternalQuickViewOpen(true);
    }
  };

  return (
    <>
      <div
        className="group relative flex flex-col rounded-2xl bg-white border border-brand-rose/20 p-3 shadow-soft hover:shadow-hover transition-all duration-300"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Image Container with Second Image on Hover */}
        <div className="relative aspect-4/5 w-full overflow-hidden rounded-xl bg-brand-blush/20">
          <Link href={`/product/${product.slug}`} className="block h-full w-full relative">
            {/* Primary Image */}
            <Image
              src={primaryImage}
              alt={product.name}
              fill
              className={`object-cover object-center transition-all duration-700 ease-out ${secondaryImage && secondaryImage !== primaryImage && isHovered
                ? "opacity-0 scale-105"
                : "opacity-100 group-hover:scale-105"
                }`}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />

            {/* Secondary Image on Hover */}
            {secondaryImage && secondaryImage !== primaryImage && (
              <Image
                src={secondaryImage}
                alt={`${product.name} alternate view`}
                fill
                className={`object-cover object-center transition-all duration-700 ease-out ${isHovered ? "opacity-100 scale-105" : "opacity-0"
                  }`}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              />
            )}
          </Link>

          {/* Badges Overlay */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10 pointer-events-none">
            {currentStatus === "SOLD_OUT" || currentStock <= 0 ? (
              <span className="rounded-full bg-rose-700 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
                Sold Out
              </span>
            ) : currentStatus === "RESERVED" ? (
              <span className="rounded-full bg-amber-700 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
                Reserved Piece
              </span>
            ) : currentStock === 1 ? (
              <span className="rounded-full bg-black/85 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200 shadow-xs backdrop-blur-xs">
                1-of-1 Unique Piece
              </span>
            ) : currentStock <= 3 ? (
              <span className="rounded-full bg-amber-900/90 px-2.5 py-0.5 text-[10px] font-semibold text-amber-100 shadow-xs">
                Only {currentStock} Left
              </span>
            ) : null}
            {product.isGenuineLeather && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-950/90 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200 shadow-xs border border-amber-800/40 backdrop-blur-xs">
                <ShieldCheck className="h-3 w-3" />
                <span>Genuine Leather</span>
              </span>
            )}
            {discountPercent && (
              <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                -{discountPercent}%
              </span>
            )}
            {product.isNew && !isUnavailable && (
              <span className="rounded-full bg-brand-plum px-2 py-0.5 text-[10px] font-medium text-brand-ivory shadow-xs">
                New
              </span>
            )}
          </div>

          {/* Wishlist Button */}
          <button
            onClick={handleWishlistToggle}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className={`absolute top-2.5 right-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 backdrop-blur-xs shadow-soft transition-all duration-200 hover:scale-110 ${isWishlisted ? "text-rose-600 bg-rose-50" : "text-brand-plum hover:text-rose-600"
              }`}
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
          </button>

          {/* Quick Actions Overlay (Quick Add & Quick View) */}
          <div className="absolute bottom-2.5 inset-x-2.5 z-10 flex items-center gap-2 opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
            <button
              onClick={handleQuickAdd}
              disabled={isAdding || isUnavailable}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-brand-plum/95 text-white py-2 text-xs font-semibold uppercase tracking-wider backdrop-blur-xs shadow-md hover:bg-brand-plum active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isUnavailable ? (
                <span>{currentStatus === "RESERVED" ? "Reserved" : "Sold Out"}</span>
              ) : isAdding ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Added!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>Quick Add</span>
                </>
              )}
            </button>

            <button
              onClick={handleOpenQuickView}
              aria-label={`Quick view ${product.name}`}
              className="h-8 w-8 flex items-center justify-center rounded-xl bg-white/95 text-brand-plum hover:bg-brand-blush backdrop-blur-xs shadow-md transition-all shrink-0"
            >
              <Eye className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Details Section */}
        <div className="pt-3 pb-1 flex flex-col flex-1 justify-between text-left">
          <div>
            <div className="flex items-center justify-between text-[11px] text-brand-mauve mb-1">
              <span className="uppercase tracking-wider font-medium">{product.categoryName}</span>
            </div>

            <Link href={`/product/${product.slug}`} className="block">
              <h3 className="font-serif text-base sm:text-lg font-medium text-brand-plum hover:text-brand-rose line-clamp-1 transition-colors">
                {product.name}
              </h3>
            </Link>

            {product.material && (
              <p className="text-[11px] text-brand-mauve/80 line-clamp-1 mt-0.5">
                {product.material}
              </p>
            )}
          </div>

          {/* Color Swatches & Price */}
          <div className="mt-3 pt-2.5 border-t border-brand-rose/15 flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-lg font-semibold text-brand-plum">
                {formatPrice(currentPrice)}
              </span>
              {product.discountPrice && (
                <span className="text-xs text-brand-mauve line-through font-normal">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>

            {/* Color preview dots */}
            {product.colors && product.colors.length > 0 && (
              <div className="flex items-center -space-x-1" aria-label="Available colors">
                {product.colors.slice(0, 4).map((c) => (
                  <span
                    key={c.name}
                    title={c.name}
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedColor(c.name);
                    }}
                    className={`h-3.5 w-3.5 rounded-full border border-white ring-1 transition-transform cursor-pointer ${selectedColor === c.name ? "scale-125 ring-brand-champagne z-10" : "ring-black/10"
                      }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
                {product.colors.length > 4 && (
                  <span className="text-[9px] text-brand-mauve pl-1.5 font-medium">
                    +{product.colors.length - 4}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Internal Quick View Modal */}
      <QuickViewModal
        product={product}
        isOpen={internalQuickViewOpen}
        onClose={() => setInternalQuickViewOpen(false)}
      />
    </>
  );
};

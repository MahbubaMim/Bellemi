"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Star, ShieldCheck, ArrowRight, Check } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { SampleProduct } from "@/lib/sampleProducts";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/lib/cartContext";
import { useToast } from "@/components/ui/Toast";

interface QuickViewModalProps {
  product: SampleProduct | null;
  isOpen: boolean;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  isOpen,
  onClose,
}) => {
  const { addItem, toggleWishlist, isInWishlist } = useCart();
  const { showToast } = useToast();

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  // Sync initial variant state when product changes
  React.useEffect(() => {
    if (product) {
      setSelectedImage(product.images[0] || product.image);
      setSelectedSize(product.sizes[0] || "One Size");
      setSelectedColor(product.colors[0]?.name || "");
      setQuantity(1);
    }
  }, [product]);

  if (!product) return null;

  const currentPrice = product.discountPrice || product.price;
  const isWishlisted = isInWishlist(product.id);
  const images = product.images.length > 0 ? product.images : [product.image];

  const handleAddToCart = () => {
    setIsAdding(true);
    addItem(
      {
        productId: product.id,
        size: selectedSize,
        color: selectedColor,
      },
      quantity
    );
    setTimeout(() => {
      setIsAdding(false);
      showToast({
        type: "success",
        title: "Added to Bag",
        message: `${quantity} × ${product.name} added to your bag.`,
      });
      onClose();
    }, 400);
  };

  const handleWishlistClick = () => {
    const state = toggleWishlist(product.id);
    showToast({
      type: "info",
      title: state ? "Saved to Wishlist" : "Removed from Wishlist",
      message: `${product.name} ${state ? "added to" : "removed from"} your wishlist.`,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="xl" className="p-6 md:p-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Left: Gallery */}
        <div className="space-y-3">
          <div className="relative aspect-4/5 w-full rounded-2xl overflow-hidden bg-brand-blush/20 border border-brand-rose/20">
            <Image
              src={selectedImage || product.image}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 400px"
            />
            {product.isGenuineLeather && (
              <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-amber-950/90 px-2.5 py-1 text-[10px] font-semibold text-amber-200 border border-amber-800/40 backdrop-blur-xs">
                <ShieldCheck className="h-3 w-3" />
                <span>100% Genuine Leather</span>
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(img)}
                  className={`relative h-16 w-14 rounded-lg overflow-hidden border-2 transition-all ${
                    (selectedImage || product.image) === img
                      ? "border-brand-champagne scale-105"
                      : "border-brand-rose/30 opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image src={img} alt={`Thumb ${i}`} fill className="object-cover" sizes="56px" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Details & Controls */}
        <div className="flex flex-col justify-between space-y-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-brand-champagne">
              {product.categoryName}
            </span>
            <h2 className="font-serif text-2xl text-brand-plum mt-1">
              {product.name}
            </h2>

            {/* Pricing */}
            <div className="flex items-baseline gap-3 mt-3">
              <span className="font-serif text-2xl font-semibold text-brand-plum">
                {formatPrice(currentPrice)}
              </span>
              {product.discountPrice && (
                <span className="text-sm text-brand-mauve line-through">
                  {formatPrice(product.price)}
                </span>
              )}
              {product.discountPrice && (
                <span className="text-xs bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full font-bold">
                  Save {formatPrice(product.price - product.discountPrice)}
                </span>
              )}
            </div>

            <p className="text-xs text-brand-plum/80 leading-relaxed mt-3 line-clamp-3">
              {product.description}
            </p>
          </div>

          {/* Color Selector */}
          {product.colors && product.colors.length > 0 && (
            <div>
              <span className="text-xs uppercase tracking-wider font-semibold text-brand-plum block mb-2">
                Color: <span className="font-normal text-brand-mauve">{selectedColor}</span>
              </span>
              <div className="flex items-center gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => setSelectedColor(c.name)}
                    title={c.name}
                    className={`h-7 w-7 rounded-full border-2 transition-transform ${
                      selectedColor === c.name
                        ? "border-brand-plum scale-110 shadow-xs"
                        : "border-white hover:scale-105"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {product.sizes && product.sizes.length > 0 && (
            <div>
              <span className="text-xs uppercase tracking-wider font-semibold text-brand-plum block mb-2">
                Size: <span className="font-normal text-brand-mauve">{selectedSize}</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                      selectedSize === s
                        ? "bg-brand-plum text-brand-ivory shadow-xs"
                        : "bg-white border border-brand-rose/40 text-brand-plum hover:bg-brand-blush/40"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Actions: Quantity, Add to Bag, Wishlist */}
          <div className="pt-2 border-t border-brand-rose/20 space-y-3">
            <div className="flex items-center gap-3">
              {/* Quantity */}
              <div className="flex items-center border border-brand-rose/40 rounded-full bg-white px-2 py-1">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-2 text-brand-plum hover:text-brand-rose font-bold"
                >
                  -
                </button>
                <span className="px-2 text-xs font-semibold text-brand-plum min-w-[20px] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-2 text-brand-plum hover:text-brand-rose font-bold"
                >
                  +
                </button>
              </div>

              {/* Add to Bag */}
              <Button
                onClick={handleAddToCart}
                variant="primary"
                size="md"
                isLoading={isAdding}
                className="flex-1 text-xs font-semibold uppercase tracking-wider"
              >
                <ShoppingBag className="h-4 w-4 mr-1.5" />
                <span>Add to Bag</span>
              </Button>

              {/* Wishlist */}
              <button
                onClick={handleWishlistClick}
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                className={`p-2.5 rounded-full border border-brand-rose/30 transition-all ${
                  isWishlisted ? "bg-rose-50 text-rose-600" : "bg-white text-brand-plum hover:bg-brand-blush"
                }`}
              >
                <Heart className={`h-5 w-5 ${isWishlisted ? "fill-current" : ""}`} />
              </button>
            </div>

            <div className="text-center pt-1">
              <Link
                href={`/product/${product.slug}`}
                onClick={onClose}
                className="inline-flex items-center gap-1 text-xs text-brand-mauve hover:text-brand-plum hover:underline"
              >
                <span>View full product details & leather care</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

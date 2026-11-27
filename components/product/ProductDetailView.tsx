"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Star,
  ShieldCheck,
  Heart,
  ShoppingBag,
  Truck,
  RotateCcw,
  Sparkles,
  ChevronRight,
  Info,
  Check,
  Droplet,
  Sun,
  Wind,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductCard } from "@/components/home/ProductCard";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/lib/cartContext";
import { useToast } from "@/components/ui/Toast";
import { SampleProduct } from "@/lib/sampleProducts";

interface ProductDetailViewProps {
  product: SampleProduct;
  relatedProducts: SampleProduct[];
}

export function ProductDetailView({ product, relatedProducts }: ProductDetailViewProps) {
  const { addItem, toggleWishlist, isInWishlist, catalogProducts } = useCart();
  const { showToast } = useToast();

  const [activeImage, setActiveImage] = useState<string>(product.images[0] || product.image);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || "One Size");
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0]?.name || "");
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<"details" | "care" | "shipping">("details");
  const [recentlyViewed, setRecentlyViewed] = useState<SampleProduct[]>([]);

  useEffect(() => {
    setActiveImage(product.images[0] || product.image);
    setSelectedSize(product.sizes[0] || "One Size");
    setSelectedColor(product.colors[0]?.name || "");
    setQuantity(1);

    // Track recently viewed in localStorage
    try {
      const stored = localStorage.getItem("bellemi_recent_v1");
      const recentIds: string[] = stored ? JSON.parse(stored) : [];
      const nextIds = [product.id, ...recentIds.filter((id) => id !== product.id)].slice(0, 4);
      localStorage.setItem("bellemi_recent_v1", JSON.stringify(nextIds));

      const loadedRecent = nextIds
        .filter((id) => id !== product.id)
        .map((id) => catalogProducts.find((p) => p.id === id))
        .filter(Boolean) as SampleProduct[];
      setRecentlyViewed(loadedRecent);
    } catch {
      // ignore
    }
  }, [product, catalogProducts]);

  const currentPrice = product.discountPrice || product.price;
  const currentStock = product.stock ?? 1;
  const currentStatus = product.status || (currentStock <= 0 ? "SOLD_OUT" : "ACTIVE");
  const isUnavailable = currentStatus === "SOLD_OUT" || currentStatus === "RESERVED" || currentStock <= 0;
  const isWishlisted = isInWishlist(product.id);
  const images = product.images.length > 0 ? product.images : [product.image];

  const discountPercent =
    product.discountPrice && product.price > product.discountPrice
      ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
      : null;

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
        message: `${quantity} × ${product.name} has been added.`,
      });
    }, 400);
  };

  const handleWishlistClick = () => {
    const next = toggleWishlist(product.id);
    showToast({
      type: "info",
      title: next ? "Added to Wishlist" : "Removed from Wishlist",
      message: `${product.name} ${next ? "saved" : "removed"}.`,
    });
  };

  return (
    <div className="py-8 md:py-14 bg-brand-ivory">
      <div className="container mx-auto px-6 lg:px-12">
        {/* Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: "Shop", href: "/category/bags" },
            { label: product.categoryName, href: `/category/${product.categorySlug}` },
            { label: product.name },
          ]}
          className="mb-8"
        />

        {/* Product Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14">
          {/* Left Column: Gallery (Takes 7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Main Featured Image with Zoom View */}
            <div className="relative aspect-4/5 w-full rounded-3xl overflow-hidden bg-brand-blush/20 border border-brand-rose/25 shadow-soft group">
              <Image
                src={activeImage || product.image}
                alt={product.name}
                fill
                priority
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-110"
                sizes="(max-width: 1024px) 100vw, 60vw"
              />

              {/* Badges Overlay */}
              <div className="absolute top-4 left-4 flex flex-col gap-2 z-10 pointer-events-none">
                {product.isGenuineLeather && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-950/90 px-3 py-1 text-xs font-semibold text-amber-200 border border-amber-800/40 backdrop-blur-xs shadow-xs">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>100% Genuine Leather</span>
                  </span>
                )}
                {discountPercent && (
                  <span className="rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white shadow-xs">
                    -{discountPercent}% OFF
                  </span>
                )}
              </div>
            </div>

            {/* Thumbnail Row */}
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(img)}
                    className={`relative h-24 w-20 rounded-2xl overflow-hidden border-2 transition-all shrink-0 ${
                      activeImage === img
                        ? "border-brand-champagne scale-105 shadow-soft"
                        : "border-brand-rose/30 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} preview ${i + 1}`}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Information & Purchasing Controls (Takes 5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {/* Category Tag & Rating */}
              <div className="flex items-center justify-between text-xs">
                <Link
                  href={`/category/${product.categorySlug}`}
                  className="uppercase tracking-widest font-semibold text-brand-champagne hover:underline"
                >
                  {product.categoryName}
                </Link>
              </div>

              {/* Title */}
              <h1 className="font-serif text-3xl sm:text-4xl text-brand-plum leading-tight">
                {product.name}
              </h1>

              {/* Material subtitle */}
              <p className="text-xs text-brand-mauve font-medium">
                Crafted in: {product.material}
              </p>

              {/* Pricing in BDT */}
              <div className="flex items-baseline gap-4 py-2 border-y border-brand-rose/20">
                <span className="font-serif text-3xl font-semibold text-brand-plum">
                  {formatPrice(currentPrice)}
                </span>
                {product.discountPrice && (
                  <span className="text-lg text-brand-mauve line-through font-normal">
                    {formatPrice(product.price)}
                  </span>
                )}
                {discountPercent && (
                  <Badge variant="rose" size="md">
                    Save {formatPrice(product.price - (product.discountPrice ?? 0))}
                  </Badge>
                )}
              </div>

              {/* Short Description */}
              <p className="text-xs sm:text-sm text-brand-plum/85 leading-relaxed">
                {product.description}
              </p>

              {/* Color Selector */}
              {product.colors && product.colors.length > 0 && (
                <div className="pt-2">
                  <div className="flex items-center justify-between text-xs mb-2.5">
                    <span className="font-semibold uppercase tracking-wider text-brand-plum">
                      Select Color:
                    </span>
                    <span className="text-brand-mauve font-medium">{selectedColor}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    {product.colors.map((c) => (
                      <button
                        key={c.name}
                        onClick={() => setSelectedColor(c.name)}
                        title={c.name}
                        className={`h-8 w-8 rounded-full border-2 transition-transform relative ${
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
                <div className="pt-2">
                  <div className="flex items-center justify-between text-xs mb-2.5">
                    <span className="font-semibold uppercase tracking-wider text-brand-plum">
                      Select Size:
                    </span>
                    <span className="text-brand-mauve font-medium">{selectedSize}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((s) => (
                      <button
                        key={s}
                        onClick={() => setSelectedSize(s)}
                        className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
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

              {/* Stock status indicator */}
              {currentStatus === "SOLD_OUT" || currentStock <= 0 ? (
                <div className="flex items-center gap-2 text-xs text-rose-800 bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200 w-fit font-semibold">
                  <span>Sold Out — Archive Piece</span>
                </div>
              ) : currentStatus === "RESERVED" ? (
                <div className="flex items-center gap-2 text-xs text-amber-900 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200 w-fit font-semibold">
                  <span>Reserved for Private Client Inspection</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 w-fit">
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>
                    {currentStock === 1
                      ? "1-of-1 Unique Piece — Only 1 Available in Atelier"
                      : `In Stock (${currentStock} pieces available) & Ready for Immediate Dispatch`}
                  </span>
                </div>
              )}
            </div>

            {/* Purchasing Action Bar */}
            <div className="pt-4 border-t border-brand-rose/20 space-y-4">
              <div className="flex items-center gap-3">
                {/* Quantity Controls */}
                <div className="flex items-center border border-brand-rose/40 rounded-full bg-white px-3 py-2">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={isUnavailable}
                    className="px-2 text-brand-plum hover:text-brand-rose font-bold text-sm disabled:opacity-40"
                  >
                    -
                  </button>
                  <span className="px-3 text-xs font-semibold text-brand-plum min-w-[24px] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(Math.max(1, currentStock), quantity + 1))}
                    disabled={isUnavailable || quantity >= currentStock}
                    className="px-2 text-brand-plum hover:text-brand-rose font-bold text-sm disabled:opacity-40"
                  >
                    +
                  </button>
                </div>

                {/* Add to Bag CTA */}
                <Button
                  onClick={handleAddToCart}
                  variant="primary"
                  size="lg"
                  disabled={isUnavailable}
                  isLoading={isAdding}
                  className="flex-1 text-xs font-semibold uppercase tracking-wider shadow-md"
                >
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  <span>
                    {currentStatus === "SOLD_OUT" || currentStock <= 0
                      ? "Piece Sold Out"
                      : currentStatus === "RESERVED"
                      ? "Currently Reserved"
                      : "Add to Shopping Bag"}
                  </span>
                </Button>

                {/* Wishlist Button */}
                <button
                  onClick={handleWishlistClick}
                  aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  className={`p-3.5 rounded-full border border-brand-rose/30 transition-all ${
                    isWishlisted
                      ? "bg-rose-50 text-rose-600 border-rose-200"
                      : "bg-white text-brand-plum hover:bg-brand-blush"
                  }`}
                >
                  <Heart className={`h-5 w-5 ${isWishlisted ? "fill-current" : ""}`} />
                </button>
              </div>

              {/* Guarantee bullets */}
              <div className="grid grid-cols-2 gap-3 pt-2 text-[11px] text-brand-mauve">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-brand-champagne shrink-0" />
                  <span>Free delivery over ৳3,000</span>
                </div>
                <div className="flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 text-brand-champagne shrink-0" />
                  <span>7-Day Return / Exchange</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated Genuine Leather Care Section */}
        {product.isGenuineLeather && (
          <div className="mt-16 rounded-3xl bg-amber-950 text-amber-100 p-8 sm:p-12 shadow-luxury border border-amber-900/60">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-900/80 text-amber-200 text-xs font-semibold uppercase tracking-widest border border-amber-700/50 mb-4">
                <ShieldCheck className="h-4 w-4" />
                <span>100% Genuine Full-Grain Leather Assurance</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl text-white">
                The Anatomy of Handcrafted Belle&apos;Mi Leather
              </h3>
              <p className="text-xs sm:text-sm text-amber-200/80 mt-2 leading-relaxed">
                Every genuine leather bag in our atelier is crafted from choice cowhide, preserved with natural oils, and detailed with hand-burnished edges. Because we use full-grain hides, natural grain variations and slight textural differences certify its unadulterated pedigree.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8 pt-6 border-t border-amber-900">
                <div className="flex items-start gap-3">
                  <Droplet className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-xs font-semibold text-white">Moisture & Conditioning</h5>
                    <p className="text-[11px] text-amber-200/70 mt-1">
                      Apply natural beeswax or leather cream every 4-6 months to nourish the hide and maintain supple softness.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Sun className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-xs font-semibold text-white">Sunlight Protection</h5>
                    <p className="text-[11px] text-amber-200/70 mt-1">
                      Avoid prolonged direct sunlight exposure to prevent drying and maintain deep, lustrous dye richness.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Wind className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-xs font-semibold text-white">Breathable Storage</h5>
                    <p className="text-[11px] text-amber-200/70 mt-1">
                      Always store in the provided Belle&apos;Mi cotton dust bag in a cool, well-ventilated dry wardrobe.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tabbed Product Details */}
        <div className="mt-16 bg-white rounded-3xl p-6 sm:p-10 border border-brand-rose/25 shadow-soft">
          <div className="flex border-b border-brand-rose/20 gap-8 overflow-x-auto">
            <button
              onClick={() => setActiveTab("details")}
              className={`pb-4 text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap border-b-2 ${
                activeTab === "details"
                  ? "border-brand-plum text-brand-plum"
                  : "border-transparent text-brand-mauve hover:text-brand-plum"
              }`}
            >
              Description & Specifications
            </button>
            <button
              onClick={() => setActiveTab("care")}
              className={`pb-4 text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap border-b-2 ${
                activeTab === "care"
                  ? "border-brand-plum text-brand-plum"
                  : "border-transparent text-brand-mauve hover:text-brand-plum"
              }`}
            >
              Material & Care Guide
            </button>
            <button
              onClick={() => setActiveTab("shipping")}
              className={`pb-4 text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap border-b-2 ${
                activeTab === "shipping"
                  ? "border-brand-plum text-brand-plum"
                  : "border-transparent text-brand-mauve hover:text-brand-plum"
              }`}
            >
              Delivery & Returns
            </button>
          </div>

          <div className="pt-6 text-xs sm:text-sm text-brand-plum/85 leading-relaxed">
            {activeTab === "details" && (
              <div className="space-y-4">
                <p>{product.description}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-brand-rose/15 text-xs">
                  <div>
                    <span className="font-semibold text-brand-plum block">Primary Material:</span>
                    <span className="text-brand-mauve">{product.material}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-brand-plum block">Collection:</span>
                    <span className="text-brand-mauve">{product.categoryName}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-brand-plum block">Authenticity:</span>
                    <span className="text-brand-mauve">
                      {product.isGenuineLeather ? "Certified Genuine Cowhide" : "Handcrafted Artisan Quality"}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-brand-plum block">Stock Keeping Unit (SKU):</span>
                    <span className="text-brand-mauve">{product.sku || `BLM-${product.id.toUpperCase()}`}</span>
                  </div>
                  {product.customSpecs &&
                    product.customSpecs.map((spec, sIdx) => (
                      <div key={sIdx}>
                        <span className="font-semibold text-brand-plum block">{spec.label}:</span>
                        <span className="text-brand-mauve">{spec.value}</span>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {activeTab === "care" && (
              <div className="space-y-3">
                <p>
                  To ensure lasting luxury and preserve the delicate fibers of your Belle&apos;Mi garment or accessory:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-brand-mauve">
                  {product.isGenuineLeather ? (
                    <>
                      <li>Wipe with a soft, clean, dry micro-fiber cloth after daily use.</li>
                      <li>Use specialized leather balm sparingly; never apply chemical solvents or alcohol.</li>
                      <li>Keep away from heavy downpours; if wet, allow to dry naturally away from artificial heat.</li>
                    </>
                  ) : (
                    <>
                      <li>Gentle hand wash or delicate dry clean recommended for luxury fabrics.</li>
                      <li>Dry flat in shade; avoid tumble drying to preserve embroidery and seams.</li>
                      <li>Iron at low temperature using a press cloth.</li>
                    </>
                  )}
                </ul>
              </div>
            )}

            {activeTab === "shipping" && (
              <div className="space-y-3">
                <p>
                  <strong>Delivery across Bangladesh:</strong>
                </p>
                <ul className="list-disc pl-5 space-y-1 text-brand-mauve">
                  <li>Inside Dhaka: 24 to 48 hours (৳70)</li>
                  <li>Outside Dhaka: 2 to 4 business days (৳130)</li>
                  <li>Complimentary shipping for orders over ৳3,000</li>
                  <li>Payment options: Cash on Delivery (COD), bKash, Nagad, Rocket, Bank Transfer.</li>
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* You May Also Like Section */}
        {relatedProducts.length > 0 && (
          <div className="mt-20">
            <div className="text-center mb-10">
              <span className="text-xs uppercase tracking-widest text-brand-champagne font-semibold block mb-1">
                Curated Suggestions
              </span>
              <h3 className="font-serif text-3xl text-brand-plum">
                You May Also Admire
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <div className="mt-20 border-t border-brand-rose/20 pt-16">
            <h4 className="font-serif text-2xl text-brand-plum mb-8">
              Recently Viewed Pieces
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {recentlyViewed.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

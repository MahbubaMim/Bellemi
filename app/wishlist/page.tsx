"use client";

import React from "react";
import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/home/ProductCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/lib/cartContext";

export default function WishlistPage() {
  const { wishlistIds, catalogProducts } = useCart();

  const wishlistedProducts = catalogProducts.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="py-10 md:py-16 bg-brand-ivory min-h-[80vh]">
      <div className="container mx-auto px-6 lg:px-12 max-w-6xl">
        <Breadcrumbs items={[{ label: "Wishlist" }]} className="mb-6" />

        <div className="mb-8">
          <span className="text-xs uppercase tracking-widest text-brand-champagne font-semibold block mb-1">
            Your Private Archive
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-brand-plum">
            Cherished Wishlist ({wishlistedProducts.length})
          </h1>
          <p className="text-xs text-brand-mauve mt-1">
            Curated pieces saved for your upcoming celebrations and seasonal wardrobe updates.
          </p>
        </div>

        {wishlistedProducts.length === 0 ? (
          <div className="text-center py-24 bg-white/70 rounded-3xl border border-brand-rose/20 p-8 space-y-4 shadow-soft">
            <div className="h-20 w-20 rounded-full bg-brand-blush flex items-center justify-center mx-auto text-brand-plum">
              <Heart className="h-10 w-10 text-brand-rose" />
            </div>
            <h2 className="font-serif text-2xl font-normal text-brand-plum">
              Your wishlist is currently empty
            </h2>
            <p className="text-xs text-brand-mauve max-w-sm mx-auto">
              Tap the heart icon on any genuine leather satchel or festive Banarasi saree to save it here.
            </p>
            <div className="pt-3">
              <Link href="/category/pure-leather-bags">
                <Button variant="primary" size="lg" className="text-xs uppercase tracking-wider">
                  <span>Explore Handcrafted Leather</span>
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlistedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

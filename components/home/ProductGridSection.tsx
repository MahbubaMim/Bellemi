"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { ProductCard } from "./ProductCard";
import { SampleProduct } from "@/lib/sampleProducts";
import { cn } from "@/lib/utils";

interface ProductGridSectionProps {
  title: string;
  subtitle?: string;
  badgeText?: string;
  products: SampleProduct[];
  viewAllLink: string;
  filterCategories?: string[];
}

export const ProductGridSection: React.FC<ProductGridSectionProps> = ({
  title,
  subtitle,
  badgeText = "Curated Selection",
  products,
  viewAllLink,
  filterCategories,
}) => {
  const [selectedFilter, setSelectedFilter] = useState("all");

  const filteredProducts =
    selectedFilter === "all"
      ? products
      : products.filter(
          (p) =>
            p.categorySlug === selectedFilter ||
            (selectedFilter === "pure-leather" && p.isGenuineLeather)
        );

  return (
    <section className="py-16 md:py-20 bg-brand-ivory/60" aria-labelledby={`section-${title.toLowerCase().replace(/\s+/g, "-")}`}>
      <div className="container mx-auto px-6 lg:px-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-brand-champagne mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{badgeText}</span>
            </div>
            <h2
              id={`section-${title.toLowerCase().replace(/\s+/g, "-")}`}
              className="font-serif text-3xl sm:text-4xl text-brand-plum"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-brand-mauve mt-1 max-w-xl">
                {subtitle}
              </p>
            )}
          </div>

          <div className="mt-4 md:mt-0 flex items-center gap-4">
            {/* Filter pills if available */}
            {filterCategories && (
              <div className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-white/80 border border-brand-rose/20 text-xs">
                <button
                  onClick={() => setSelectedFilter("all")}
                  className={cn(
                    "px-3 py-1 rounded-full transition-all",
                    selectedFilter === "all"
                      ? "bg-brand-plum text-brand-ivory font-medium shadow-xs"
                      : "text-brand-plum hover:text-brand-rose"
                  )}
                >
                  All
                </button>
                <button
                  onClick={() => setSelectedFilter("pure-leather")}
                  className={cn(
                    "px-3 py-1 rounded-full transition-all",
                    selectedFilter === "pure-leather"
                      ? "bg-brand-plum text-brand-ivory font-medium shadow-xs"
                      : "text-brand-plum hover:text-brand-rose"
                  )}
                >
                  Pure Leather
                </button>
                <button
                  onClick={() => setSelectedFilter("winter-collection")}
                  className={cn(
                    "px-3 py-1 rounded-full transition-all",
                    selectedFilter === "winter-collection"
                      ? "bg-brand-plum text-brand-ivory font-medium shadow-xs"
                      : "text-brand-plum hover:text-brand-rose"
                  )}
                >
                  Winter
                </button>
                <button
                  onClick={() => setSelectedFilter("dresses-ethnic-wear")}
                  className={cn(
                    "px-3 py-1 rounded-full transition-all",
                    selectedFilter === "dresses-ethnic-wear"
                      ? "bg-brand-plum text-brand-ivory font-medium shadow-xs"
                      : "text-brand-plum hover:text-brand-rose"
                  )}
                >
                  Ethnic
                </button>
              </div>
            )}

            <Link
              href={viewAllLink}
              className="text-xs uppercase tracking-wider font-semibold text-brand-plum hover:text-brand-champagne inline-flex items-center gap-1 transition-colors"
            >
              <span>View All</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Product Grid: 2 columns mobile, 4 columns desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
          {filteredProducts.length > 0 ? (
            filteredProducts.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-col rounded-2xl bg-white border border-brand-rose/20 p-3 shadow-soft space-y-3"
              >
                <div className="relative aspect-4/5 w-full rounded-xl bg-gradient-to-br from-brand-blush/60 via-brand-ivory to-brand-rose/20 flex items-center justify-center">
                  <span className="text-xs font-serif text-brand-mauve italic">Curated Piece</span>
                </div>
                <div className="space-y-1.5">
                  <div className="h-3 w-16 bg-brand-blush/40 rounded-full" />
                  <div className="h-4 w-3/4 bg-brand-blush/60 rounded-full" />
                  <div className="h-4 w-1/3 bg-brand-champagne/40 rounded-full" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

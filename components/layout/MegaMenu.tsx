"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, Sparkles, ArrowRight } from "lucide-react";
import { CATEGORIES_DATA, CategoryItem } from "@/lib/categories";
import { cn } from "@/lib/utils";

export const MegaMenu: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<CategoryItem | null>(null);

  return (
    <nav
      aria-label="Main Navigation"
      className="hidden lg:block border-t border-b border-brand-rose/20 bg-white/70 backdrop-blur-md relative z-40"
      onMouseLeave={() => setActiveCategory(null)}
    >
      <div className="container mx-auto px-4">
        <ul className="flex items-center justify-center space-x-1 xl:space-x-4 py-1 text-sm font-medium">
          {CATEGORIES_DATA.map((category) => {
            const hasSub = category.subcategories && category.subcategories.length > 0;
            const isSale = category.slug === "sale";
            const isNew = category.slug === "new-arrivals";
            const isHovered = activeCategory?.slug === category.slug;

            return (
              <li
                key={category.id}
                className="relative"
                onMouseEnter={() => setActiveCategory(hasSub ? category : null)}
              >
                <Link
                  href={`/category/${category.slug}`}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-3 rounded-lg text-xs uppercase tracking-wider transition-all duration-200",
                    isSale
                      ? "text-rose-600 font-semibold hover:text-rose-700"
                      : isNew
                      ? "text-brand-plum font-semibold hover:text-brand-champagne"
                      : "text-brand-plum/90 hover:text-brand-plum hover:bg-brand-blush/40",
                    isHovered && "bg-brand-blush/50 text-brand-plum"
                  )}
                >
                  {isNew && <Sparkles className="h-3.5 w-3.5 text-brand-champagne" />}
                  <span>{category.name}</span>
                  {hasSub && (
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform duration-200 text-brand-mauve",
                        isHovered && "rotate-180 text-brand-plum"
                      )}
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Flyout Mega Menu Dropdown */}
      {activeCategory && activeCategory.subcategories && (
        <div
          role="region"
          aria-label={`${activeCategory.name} subcategories`}
          className="absolute left-0 right-0 top-full bg-white/95 backdrop-blur-md border-b border-brand-rose/30 shadow-luxury transition-all duration-300 animate-in fade-in slide-in-from-top-2"
          onMouseEnter={() => setActiveCategory(activeCategory)}
          onMouseLeave={() => setActiveCategory(null)}
        >
          <div className="container mx-auto px-8 py-8">
            <div className="grid grid-cols-12 gap-8">
              {/* Category Info & Highlights */}
              <div className="col-span-4 border-r border-brand-blush/80 pr-6">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-brand-champagne">
                  Curated Collection
                </span>
                <h3 className="font-serif text-3xl text-brand-plum mt-1">
                  {activeCategory.name}
                </h3>
                <p className="text-xs text-brand-mauve mt-2 leading-relaxed">
                  {activeCategory.description}
                </p>

                <div className="mt-6 pt-4 border-t border-brand-blush/60">
                  <Link
                    href={`/category/${activeCategory.slug}`}
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-plum hover:text-brand-champagne transition-colors"
                  >
                    <span>View all {activeCategory.name}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Subcategories Column */}
              <div className="col-span-5 grid grid-cols-2 gap-x-6 gap-y-3">
                {activeCategory.subcategories.map((sub) => (
                  <Link
                    key={sub.slug}
                    href={`/category/${activeCategory.slug}?sub=${sub.slug}`}
                    className="group flex flex-col p-2.5 rounded-xl hover:bg-brand-blush/30 transition-all duration-200"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-brand-plum group-hover:text-brand-rose transition-colors">
                        {sub.name}
                      </span>
                      {sub.badge && (
                        <span className="text-[10px] font-semibold bg-brand-champagne/20 text-brand-plum px-2 py-0.5 rounded-full border border-brand-champagne/40">
                          {sub.badge}
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>

              {/* Editorial Promo Card */}
              <div className="col-span-3">
                <div className="relative rounded-2xl overflow-hidden shadow-soft group border border-brand-rose/20 h-52">
                  {activeCategory.image && (
                    <Image
                      src={activeCategory.image}
                      alt={activeCategory.name}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="(max-width: 1200px) 25vw, 300px"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-plum/80 via-brand-plum/20 to-transparent p-5 flex flex-col justify-end text-white">
                    <span className="text-[10px] uppercase tracking-widest text-brand-champagne font-semibold">
                      New Season Edit
                    </span>
                    <h4 className="font-serif text-lg font-normal">
                      The Luxe {activeCategory.name} Capsule
                    </h4>
                    <Link
                      href={`/category/${activeCategory.slug}`}
                      className="mt-2 text-xs text-brand-blush hover:underline inline-flex items-center gap-1"
                    >
                      <span>Explore now</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

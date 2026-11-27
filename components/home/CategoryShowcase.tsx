"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Sparkles, ShieldCheck } from "lucide-react";
import { CATEGORIES_DATA } from "@/lib/categories";

export const CategoryShowcase: React.FC = () => {
  return (
    <section className="py-16 md:py-24 bg-brand-ivory" aria-labelledby="category-showcase-title">
      <div className="container mx-auto px-6 lg:px-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-brand-champagne mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Curated Departments</span>
            </div>
            <h2 id="category-showcase-title" className="font-serif text-3xl sm:text-4xl text-brand-plum">
              Explore Our Signature Capsules
            </h2>
          </div>
          <Link
            href="/category/bags"
            className="mt-4 md:mt-0 text-xs uppercase tracking-wider font-semibold text-brand-plum hover:text-brand-champagne inline-flex items-center gap-1 transition-colors"
          >
            <span>View All Categories</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Category Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Main Hero Card: Pure Leather Bags (Takes 7 cols) */}
          <div className="md:col-span-7 group relative rounded-3xl overflow-hidden shadow-soft h-[380px] sm:h-[440px] border border-brand-rose/20">
            <Image
              src="/images/products/cognac-python-satchel-1.jpg"
              alt="Pure Leather Bags"
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 60vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-plum/90 via-brand-plum/30 to-transparent p-6 sm:p-10 flex flex-col justify-end text-white">
              <div className="inline-flex items-center gap-1.5 w-fit px-3 py-1 rounded-full bg-amber-950/80 text-amber-200 text-[10px] font-semibold uppercase tracking-wider border border-amber-800/40 mb-3 backdrop-blur-xs">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>100% Genuine Leather</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-4xl font-normal leading-tight">
                Pure Leather Handbags & Purses
              </h3>
              <p className="text-xs sm:text-sm text-brand-blush/80 mt-2 max-w-md line-clamp-2">
                Handcrafted full-grain leather bags with high-relief python scales and pebble cowhide durability.
              </p>
              <div className="mt-5">
                <Link
                  href="/category/pure-leather-bags"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-brand-plum text-xs font-semibold uppercase tracking-wider hover:bg-brand-blush transition-colors"
                >
                  <span>Explore Leather Shop</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Winter Collection (Takes 5 cols) */}
          <div className="md:col-span-5 group relative rounded-3xl overflow-hidden shadow-soft h-[380px] sm:h-[440px] border border-brand-rose/20">
            <Image
              src="/images/products/scarlet-cardigan-photocard-full.jpg"
              alt="Winter Collection"
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 40vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-plum/90 via-brand-plum/30 to-transparent p-6 sm:p-8 flex flex-col justify-end text-white">
              <span className="text-[10px] uppercase tracking-widest text-brand-champagne font-semibold mb-1">
                Atelier Signature
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-normal">
                Scarlet Cardigans & Winter Knits
              </h3>
              <p className="text-xs text-brand-blush/80 mt-1 line-clamp-2">
                V-neck crimson knitwear with five sculpted molten-gold buttons and plush checkered mohair cardigans.
              </p>
              <div className="mt-4">
                <Link
                  href="/category/winter-collection"
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-blush hover:text-white transition-colors"
                >
                  <span>Shop Winter Knits</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Secondary 3-column Row */}
          {/* Dresses & Pointelle Knits */}
          <div className="md:col-span-4 group relative rounded-3xl overflow-hidden shadow-soft h-[280px] border border-brand-rose/20">
            <Image
              src="/images/products/happy-apricot-knit-dress-1.jpg"
              alt="Dresses & Knitwear"
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-plum/90 via-brand-plum/20 to-transparent p-6 flex flex-col justify-end text-white">
              <h3 className="font-serif text-xl sm:text-2xl font-normal">
                Happy Apricot Knit Dresses
              </h3>
              <Link
                href="/category/dresses-ethnic-wear"
                className="mt-2 text-xs text-brand-blush hover:underline inline-flex items-center gap-1"
              >
                <span>View Dresses & Ensembles</span>
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Bohemian Tops & Vests */}
          <div className="md:col-span-4 group relative rounded-3xl overflow-hidden shadow-soft h-[280px] border border-brand-rose/20">
            <Image
              src="/images/products/charcoal-fringe-knit-vest-1.jpg"
              alt="Bohemian Tops & Vests"
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-plum/90 via-brand-plum/20 to-transparent p-6 flex flex-col justify-end text-white">
              <h3 className="font-serif text-xl sm:text-2xl font-normal">
                Artisan Fringe Tops & Vests
              </h3>
              <Link
                href="/category/tops-bottoms"
                className="mt-2 text-xs text-brand-blush hover:underline inline-flex items-center gap-1"
              >
                <span>Shop Tops & Vests</span>
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Genuine Leather Clutches */}
          <div className="md:col-span-4 group relative rounded-3xl overflow-hidden shadow-soft h-[280px] border border-brand-rose/20">
            <Image
              src="/images/products/scarlet-leather-clutch-1.jpg"
              alt="Leather Clutches & Crossbody"
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-plum/90 via-brand-plum/20 to-transparent p-6 flex flex-col justify-end text-white">
              <h3 className="font-serif text-xl sm:text-2xl font-normal">
                Pebble Leather Clutches
              </h3>
              <Link
                href="/category/pure-leather-bags"
                className="mt-2 text-xs text-brand-blush hover:underline inline-flex items-center gap-1"
              >
                <span>Shop Clutches & Purses</span>
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

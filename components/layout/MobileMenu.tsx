"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, X, Sparkles, User, Heart, ShoppingBag, ArrowRight } from "lucide-react";
import { CATEGORIES_DATA } from "@/lib/categories";
import { cn } from "@/lib/utils";

export interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  cartCount?: number;
  wishlistCount?: number;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({
  isOpen,
  onClose,
  cartCount = 0,
  wishlistCount = 0,
}) => {
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});

  const toggleCategory = (id: string) => {
    setOpenCategories((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Navigation Menu"
      className="fixed inset-0 z-50 lg:hidden overflow-hidden"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-brand-plum/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 left-0 max-w-full flex">
        <div className="w-screen max-w-xs sm:max-w-sm bg-brand-ivory shadow-luxury flex flex-col border-r border-brand-rose/20">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-brand-rose/20 px-6 py-4 bg-white/80">
            <Link
              href="/"
              onClick={onClose}
              className="flex items-center gap-2.5 font-serif text-2xl tracking-tight text-brand-plum font-normal"
            >
              <div className="relative h-8 w-8 rounded-full overflow-hidden border border-brand-rose/40 shrink-0 shadow-2xs">
                <Image src="/logo.png" alt="Belle'Mi logo" fill className="object-cover" />
              </div>
              <span>Belle&apos;Mi</span>
            </Link>
            <button
              onClick={onClose}
              aria-label="Close mobile menu"
              className="rounded-full p-2 text-brand-mauve hover:bg-brand-blush hover:text-brand-plum transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Quick User Actions */}
          <div className="grid grid-cols-3 border-b border-brand-rose/20 bg-brand-blush/30 py-3 text-center text-xs text-brand-plum">
            <Link
              href="/account"
              onClick={onClose}
              className="flex flex-col items-center gap-1 hover:text-brand-rose"
            >
              <User className="h-4 w-4" />
              <span>Account</span>
            </Link>
            <Link
              href="/wishlist"
              onClick={onClose}
              className="flex flex-col items-center gap-1 hover:text-brand-rose relative"
            >
              <Heart className="h-4 w-4" />
              <span>Wishlist ({wishlistCount})</span>
            </Link>
            <Link
              href="/cart"
              onClick={onClose}
              className="flex flex-col items-center gap-1 hover:text-brand-rose relative"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Cart ({cartCount})</span>
            </Link>
          </div>

          {/* Accordion Categories */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-brand-mauve px-3 block mb-2">
              Explore Collections
            </span>

            {CATEGORIES_DATA.map((cat) => {
              const hasSub = cat.subcategories && cat.subcategories.length > 0;
              const isExpanded = openCategories[cat.id];
              const isSale = cat.slug === "sale";
              const isNew = cat.slug === "new-arrivals";

              return (
                <div key={cat.id} className="rounded-xl overflow-hidden">
                  <div
                    className={cn(
                      "flex items-center justify-between px-3 py-2.5 text-sm font-medium transition-colors rounded-xl",
                      isSale
                        ? "text-rose-600 font-semibold"
                        : "text-brand-plum hover:bg-brand-blush/40"
                    )}
                  >
                    <Link
                      href={`/category/${cat.slug}`}
                      onClick={onClose}
                      className="flex-1 flex items-center gap-2"
                    >
                      {isNew && <Sparkles className="h-3.5 w-3.5 text-brand-champagne" />}
                      <span>{cat.name}</span>
                    </Link>

                    {hasSub && (
                      <button
                        onClick={() => toggleCategory(cat.id)}
                        aria-label={`Toggle ${cat.name} subcategories`}
                        className="p-1 rounded-md text-brand-mauve hover:text-brand-plum"
                      >
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 transition-transform duration-200",
                            isExpanded && "rotate-180 text-brand-plum"
                          )}
                        />
                      </button>
                    )}
                  </div>

                  {hasSub && isExpanded && (
                    <div className="ml-4 pl-3 border-l-2 border-brand-rose/30 py-1 space-y-1 my-1">
                      {cat.subcategories!.map((sub) => (
                        <Link
                          key={sub.slug}
                          href={`/category/${cat.slug}?sub=${sub.slug}`}
                          onClick={onClose}
                          className="flex items-center justify-between py-1.5 px-2 text-xs text-brand-plum/80 hover:text-brand-plum hover:bg-brand-blush/30 rounded-lg"
                        >
                          <span>{sub.name}</span>
                          {sub.badge && (
                            <span className="text-[9px] bg-brand-champagne/20 text-brand-plum px-1.5 py-0.5 rounded-full border border-brand-champagne/30">
                              {sub.badge}
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer Assistance */}
          <div className="p-4 border-t border-brand-rose/20 bg-white/60 text-xs text-brand-plum/80 space-y-2">
            <p className="font-serif italic text-brand-mauve text-center text-sm">
              &quot;Grace in every thread, luxury in every detail.&quot;
            </p>
            <div className="text-center pt-2">
              <Link
                href="/contact"
                onClick={onClose}
                className="inline-flex items-center gap-1 font-semibold text-brand-plum hover:text-brand-champagne"
              >
                <span>Customer Care & Support</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

"use client";

import React, { useState } from "react";
import { Sparkles, X, ShieldCheck, Truck } from "lucide-react";

export const AnnouncementBar: React.FC = () => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <aside
      aria-label="Announcements"
      className="relative bg-brand-plum text-brand-ivory text-xs py-2 px-4 border-b border-brand-rose/20 transition-all duration-300"
    >
      <div className="container mx-auto flex items-center justify-between">
        <div className="hidden md:flex items-center gap-2 text-brand-rose/90 font-medium tracking-wide">
          <ShieldCheck className="h-3.5 w-3.5 text-brand-champagne" />
          <span>100% Original Genuine Leather Guaranteed</span>
        </div>

        <div className="flex-1 flex items-center justify-center gap-2 text-center font-normal">
          <Truck className="h-3.5 w-3.5 text-brand-rose hidden sm:inline" />
          <span>
            Complimentary shipping on orders over{" "}
            <strong className="text-brand-champagne font-semibold">৳3,000</strong> across Bangladesh
          </span>
          <span className="hidden lg:inline text-brand-rose/60">•</span>
          <span className="hidden lg:inline text-brand-rose/90">
            Cash on Delivery & bKash / Nagad Accepted
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-brand-champagne">
            <Sparkles className="h-3 w-3" />
            <span>Autumn & Winter 2026</span>
          </span>
          <button
            onClick={() => setIsVisible(false)}
            aria-label="Close announcement bar"
            className="text-brand-ivory/70 hover:text-white p-0.5 rounded transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};

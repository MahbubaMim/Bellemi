"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Sparkles, Copy, Check, ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export const SeasonalOfferBanner: React.FC = () => {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const couponCode = "BELLEMI10";

  const handleCopy = () => {
    navigator.clipboard.writeText(couponCode);
    setCopied(true);
    showToast({
      type: "success",
      title: "Voucher Code Copied!",
      message: `Use code ${couponCode} at checkout for 10% off your order.`,
      duration: 3500,
    });
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <section className="py-12 bg-brand-ivory" aria-label="Seasonal Offer">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="relative rounded-3xl overflow-hidden bg-brand-plum text-brand-ivory shadow-luxury border border-brand-rose/30">
          {/* Background image & gradient overlay */}
          <div className="absolute inset-0">
            <Image
              src="/images/products/scarlet-cardigan-photocard-full.jpg"
              alt="Seasonal Offer Background"
              fill
              className="object-cover opacity-25 mix-blend-luminosity"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-brand-plum via-brand-plum/95 to-brand-plum/80" />
          </div>

          {/* Banner Content */}
          <div className="relative z-10 px-8 py-12 md:py-16 md:px-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light text-white leading-tight">
                Welcome to <span className="font-semibold text-brand-champagne">Belle&apos;Mi</span>.
                <br />
                Enjoy 10% Off Your Curated First Order.
              </h2>

              <div className="mt-4 flex items-center gap-4 text-xs text-brand-champagne">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  <span>100% Genuine Leather Guarantee</span>
                </span>
                <span className="text-brand-rose/60">•</span>
                <span>Cash on Delivery Available</span>
              </div>
            </div>

            {/* Voucher Box & CTA */}
            <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-4 shrink-0">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 flex items-center justify-between gap-4 w-full sm:w-auto">
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-brand-rose/80">
                    Use Promo Code
                  </span>
                  <span className="font-mono text-lg font-bold tracking-widest text-brand-champagne">
                    {couponCode}
                  </span>
                </div>
                <button
                  onClick={handleCopy}
                  aria-label="Copy coupon code"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-medium transition-all"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <Link href="/category/new-arrivals" className="w-full sm:w-auto">
                <Button variant="gold" size="lg" className="w-full text-xs font-semibold uppercase tracking-wider">
                  <span>Shop The Edit</span>
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

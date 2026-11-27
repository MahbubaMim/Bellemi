"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShieldCheck, Heart, Sparkles, Phone, Mail, MessageCircle, Code2 } from "lucide-react";

export const Footer: React.FC = () => {
  const [shopSettings, setShopSettings] = useState({
    SHOP_PHONE: "01748950109",
    SHOP_WHATSAPP: "01748950109",
    SHOP_EMAIL: "support@bellemi.com",
    SHOP_ADDRESS: "Dhaka, Bangladesh",
  });

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.settings) {
          setShopSettings((prev) => ({
            ...prev,
            ...data.settings,
          }));
        }
      })
      .catch(() => { });
  }, []);

  const rawDigits = shopSettings.SHOP_WHATSAPP.replace(/[^0-9]/g, "");
  const whatsappClean = rawDigits.startsWith("01") ? `88${rawDigits}` : rawDigits;
  const whatsappUrl = whatsappClean.length > 5 ? `https://wa.me/${whatsappClean}` : "#";

  return (
    <footer className="bg-brand-plum text-brand-ivory border-t border-brand-rose/20 pt-16 pb-8">
      <div className="container mx-auto px-6 lg:px-12">
        {/* Top Feature Badges */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b border-brand-rose/20 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
            <div className="p-3 rounded-full bg-brand-champagne/20 text-brand-champagne">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h4 className="text-lg font-semibold text-white">Genuine Leather Pledge</h4>
              <p className="text-xs text-brand-rose/80">
                100% authentic leather curated for enduring craftsmanship.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center md:justify-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
            <div className="p-3 rounded-full bg-brand-rose/20 text-brand-rose">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h4 className="text-lg font-semibold text-white">Curated Exclusives</h4>
              <p className="text-xs text-brand-rose/80">
                Small-batch runs tailored for distinctive grace and charm.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center md:justify-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
            <div className="p-3 rounded-full bg-brand-blush/20 text-brand-blush">
              <Heart className="h-6 w-6" />
            </div>
            <div>
              <h4 className="text-lg font-semibold text-white">Customer Support</h4>
              <p className="text-xs text-brand-rose/80">
                Direct phone and WhatsApp assistance for orders &amp; sizing.
              </p>
            </div>
          </div>
        </div>

        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 py-12 border-b border-brand-rose/20">
          {/* Brand & Story Column (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="relative h-11 w-11 rounded-full overflow-hidden shadow-soft border border-brand-rose/40 shrink-0">
                <Image
                  src="/logo.png"
                  alt="Belle'Mi logo"
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <span className="text-3xl font-light tracking-tight text-white block">
                  Belle&apos;Mi
                </span>
                <span className="block text-[10px] uppercase tracking-[0.25em] text-brand-champagne mt-0.5 font-medium">
                  poise in every piece
                </span>
              </div>
            </Link>

            <p className="text-xs text-brand-rose/80 leading-relaxed max-w-md">
              Belle&apos;Mi celebrates modern femininity with soft aesthetics, graceful silhouettes, and heirloom-quality genuine leather. Thoughtfully curated in Bangladesh for women with discerning taste.
            </p>

            {/* Lead Engineer Spotlight Card (Requested at Footer) */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2 max-w-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-brand-plum text-brand-champagne border border-white/10">
                    <Code2 className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-brand-champagne block">
                      Digital Architecture &amp; Engineering
                    </span>
                    <span className="text-xs font-semibold text-white">
                      Developed by Mahbuba Islam Mim
                    </span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-brand-rose/20 text-[9px] font-semibold text-brand-rose">
                  Lead Engineer
                </span>
              </div>
              <p className="text-[11px] text-brand-rose/70 leading-relaxed">
                Conceived, designed, and engineered from the ground up by <strong>Mahbuba Islam Mim</strong>, blending modern web technologies with high-fashion aesthetics.
              </p>
            </div>
          </div>

          {/* Quick Collections (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h5 className="text-sm text-white font-semibold uppercase tracking-wider">Collections</h5>
            <ul className="space-y-2 text-xs text-brand-rose/80">
              <li>
                <Link href="/category/pure-leather-bags" className="hover:text-brand-champagne transition-colors">
                  Pure Leather Bags
                </Link>
              </li>
              <li>
                <Link href="/category/winter-collection" className="hover:text-brand-champagne transition-colors">
                  Winter Knits &amp; Shawls
                </Link>
              </li>
              <li>
                <Link href="/category/dresses-ethnic-wear" className="hover:text-brand-champagne transition-colors">
                  Festive Sarees &amp; Dresses
                </Link>
              </li>
              <li>
                <Link href="/category/tops-bottoms" className="hover:text-brand-champagne transition-colors">
                  Tops &amp; Bottoms
                </Link>
              </li>
              <li>
                <Link href="/category/new-arrivals" className="hover:text-brand-champagne transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/category/sale" className="text-rose-300 hover:text-white transition-colors font-medium">
                  Seasonal Sale
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h5 className="text-sm text-white font-semibold uppercase tracking-wider">Customer Care</h5>
            <ul className="space-y-2 text-xs text-brand-rose/80">
              <li>
                <Link href="/about" className="hover:text-brand-champagne transition-colors">
                  About Belle&apos;Mi
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-brand-champagne transition-colors">
                  Contact &amp; Support
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-brand-champagne transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/shipping-returns" className="hover:text-brand-champagne transition-colors">
                  Shipping &amp; Delivery
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-brand-champagne transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-brand-champagne transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Shop Contact (Directed from Admin Panel - Point 12) (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <h5 className="text-sm text-white font-semibold uppercase tracking-wider">Contact Our Shop</h5>
            <p className="text-xs text-brand-rose/80 leading-relaxed">
              Reach our support team directly for order verification, sizing assistance, and personal inquiries.
            </p>

            <div className="space-y-2.5 pt-2 text-xs">
              <a
                href={`tel:${shopSettings.SHOP_PHONE.replace(/\s+/g, "")}`}
                className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white transition-colors border border-white/10"
              >
                <Phone className="h-4 w-4 text-brand-champagne shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] text-brand-rose/70 uppercase tracking-wider block">Customer Phone</span>
                  <span className="font-semibold text-white truncate block">{shopSettings.SHOP_PHONE}</span>
                </div>
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 p-2.5 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/50 text-white transition-colors border border-emerald-700/30"
              >
                <MessageCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] text-emerald-300/70 uppercase tracking-wider block">WhatsApp Chat</span>
                  <span className="font-semibold text-emerald-200 truncate block">{shopSettings.SHOP_WHATSAPP}</span>
                </div>
              </a>

              <a
                href={`mailto:${shopSettings.SHOP_EMAIL}`}
                className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white transition-colors border border-white/10"
              >
                <Mail className="h-4 w-4 text-brand-champagne shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] text-brand-rose/70 uppercase tracking-wider block">Email Support</span>
                  <span className="font-semibold text-white truncate block">{shopSettings.SHOP_EMAIL}</span>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* Payment Methods & Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-brand-rose/70">
          <p>
            © 2026 Belle&apos;Mi. All rights reserved. Crafted with grace &amp; Developed by{" "}
            <span className="text-brand-champagne font-medium">Mahbuba Islam Mim</span>.
          </p>

          {/* Payment Method Badges */}
          <div className="flex items-center flex-wrap gap-2">
            <span className="text-[11px] text-brand-rose/60 mr-1">Accepted Payment:</span>
            <span className="px-2 py-1 rounded-md bg-white/10 font-bold text-[11px] text-[#E2136E] border border-white/10">
              bKash
            </span>
            <span className="px-2 py-1 rounded-md bg-white/10 font-bold text-[11px] text-[#F7941D] border border-white/10">
              Nagad
            </span>
            <span className="px-2 py-1 rounded-md bg-white/10 font-bold text-[11px] text-[#8C3494] border border-white/10">
              Rocket
            </span>
            <span className="px-2 py-1 rounded-md bg-white/10 font-medium text-[11px] text-brand-champagne border border-white/10">
              Bank Transfer
            </span>
            <span className="px-2 py-1 rounded-md bg-white/10 font-medium text-[11px] text-white border border-white/10">
              Cash on Delivery (COD)
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

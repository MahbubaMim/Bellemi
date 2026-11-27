import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  ShieldCheck,
  Feather,
  Code2,
  ArrowRight,
  MapPin,
  Clock,
  Phone,
  MessageCircle,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface AboutBrandSectionProps {
  settings?: Record<string, string>;
}

export function AboutBrandSection({ settings = {} }: AboutBrandSectionProps) {
  const title =
    settings.ABOUT_TITLE || "Designed for the Woman of Gracious Distinction";
  const subtitle =
    settings.ABOUT_SUBTITLE ||
    "Where Heritage Craftsmanship Meets Soft Femininity";
  const storyPrimary =
    settings.ABOUT_STORY_PRIMARY ||
    "Founded with a devotion to quiet luxury, Belle'Mi is a high-fashion atelier born in Dhaka. We curate handcrafted 100% genuine full-grain leather bags, sumptuous winter knits, festive ethnic silks, and delicate accessories tailored for modern women.";
  const storySecondary =
    settings.ABOUT_STORY_SECONDARY ||
    "We believe true sophistication does not shout — it whispers through supple hides that grow richer with age, clean architectural silhouettes, and transparent customer care.";
  const storeAddress =
    settings.STORE_ADDRESS ||
    "Road 11, House 42, Block D, Banani, Dhaka 1213, Bangladesh";
  const storeHoursWeekday =
    settings.STORE_HOURS_WEEKDAY || "Saturday – Thursday: 10:00 AM – 9:00 PM (BST)";
  const storeHoursWeekend =
    settings.STORE_HOURS_WEEKEND || "Friday: 2:00 PM – 9:00 PM (BST)";
  const whatsappNumber =
    settings.SHOP_WHATSAPP || settings.WHATSAPP_NUMBER || settings.SHOP_PHONE || "01748950109";
  const rawWaDigits = whatsappNumber.replace(/[^0-9]/g, "");
  const cleanWaDigits = rawWaDigits.startsWith("01") ? `88${rawWaDigits}` : rawWaDigits;
  const whatsappLink =
    settings.WHATSAPP_LINK || `https://wa.me/${cleanWaDigits || "8801748950109"}`;
  const instagramUrl =
    settings.INSTAGRAM_URL || "https://instagram.com/bellemi.atelier";
  const facebookUrl =
    settings.FACEBOOK_URL || "https://facebook.com/bellemi.atelier";

  return (
    <section className="py-16 sm:py-24 bg-brand-blush/20 border-y border-brand-rose/25 relative overflow-hidden">
      {/* Background Decorative Accents */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-brand-rose/15 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-brand-champagne/15 blur-3xl pointer-events-none" />

      <div className="container mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Visual Imagery & Salon Location Card */}
          <div className="lg:col-span-6 space-y-5">
            <div className="relative aspect-4/3 sm:aspect-16/11 rounded-3xl overflow-hidden shadow-luxury border border-brand-rose/30 bg-gradient-to-br from-brand-blush/60 via-brand-ivory to-brand-rose/20 group">
              <Image
                src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1200&q=80"
                alt="Belle'Mi Handcrafted Atelier & Studio"
                fill
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-plum/75 via-brand-plum/20 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 p-5 rounded-2xl bg-white/95 backdrop-blur-md border border-brand-rose/30 shadow-soft">
                <div className="flex items-center gap-2 text-brand-champagne text-[11px] font-semibold uppercase tracking-widest mb-1">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>The Belle&apos;Mi Philosophy</span>
                </div>
                <h4 className="font-serif text-lg text-brand-plum font-normal">
                  {subtitle}
                </h4>
                <p className="text-xs text-brand-mauve mt-1 leading-relaxed">
                  Every pure leather satchel and cashmere weave is shaped with patience, dignity, and enduring care.
                </p>
              </div>
            </div>

            {/* Store Location, Business Hours & Social/WhatsApp Bar */}
            <div className="p-5 rounded-3xl bg-white/95 border border-brand-rose/30 shadow-soft space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-brand-blush/60 text-brand-champagne shrink-0">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-brand-plum block">
                      Atelier &amp; Showroom
                    </span>
                    <span className="text-[11px] text-brand-mauve leading-relaxed block mt-0.5">
                      {storeAddress}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-brand-blush/60 text-brand-champagne shrink-0">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-brand-plum block">
                      Customer Hours
                    </span>
                    <span className="text-[11px] text-brand-mauve leading-relaxed block mt-0.5">
                      {storeHoursWeekday}
                      <br />
                      {storeHoursWeekend}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-brand-rose/20 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <Phone className="h-3.5 w-3.5 text-brand-champagne" />
                  <span className="text-brand-mauve">Customer Support:</span>
                  <a
                    href={`tel:${whatsappNumber.replace(/\s+/g, "")}`}
                    className="font-semibold text-brand-plum hover:text-brand-rose transition-colors"
                  >
                    {whatsappNumber}
                  </a>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-700 transition-colors shadow-2xs"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp Us</span>
                  </a>
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                    title="Instagram"
                    className="h-7 w-7 rounded-full bg-brand-blush/60 text-brand-plum hover:bg-brand-plum hover:text-white transition-colors inline-flex items-center justify-center text-[10px] font-bold"
                  >
                    IG
                  </a>
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Facebook"
                    title="Facebook"
                    className="h-7 w-7 rounded-full bg-brand-blush/60 text-brand-plum hover:bg-brand-plum hover:text-white transition-colors inline-flex items-center justify-center text-[10px] font-bold"
                  >
                    FB
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Story & Developer Spotlight */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-champagne block">
                About Us &amp; The Atelier
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-brand-plum leading-tight">
                {title}
              </h2>
              <p className="text-xs sm:text-sm text-brand-plum/85 leading-relaxed">
                {storyPrimary}
              </p>
              <p className="text-xs sm:text-sm text-brand-mauve leading-relaxed">
                {storySecondary}
              </p>
            </div>

            {/* Atelier Pillars Mini-Grid */}
            <div className="grid grid-cols-2 gap-3.5 pt-2">
              <div className="p-4 rounded-2xl bg-white border border-brand-rose/25 shadow-2xs">
                <div className="flex items-center gap-2 text-brand-champagne mb-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  <span className="text-xs font-semibold text-brand-plum">
                    100% Genuine Leather
                  </span>
                </div>
                <p className="text-[11px] text-brand-mauve leading-relaxed">
                  Authentic full-grain hides tanned with natural oils, never synthetic PU.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-brand-rose/25 shadow-2xs">
                <div className="flex items-center gap-2 text-brand-rose mb-1.5">
                  <Feather className="h-4 w-4" />
                  <span className="text-xs font-semibold text-brand-plum">
                    Artisan Craftsmanship
                  </span>
                </div>
                <p className="text-[11px] text-brand-mauve leading-relaxed">
                  Limited artisanal releases crafted ethically with fair-wage Dhaka tailors.
                </p>
              </div>
            </div>

            {/* Developer Tribute Card */}
            <div className="p-5 rounded-2xl bg-white/90 border border-brand-rose/30 shadow-soft space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-brand-plum text-brand-champagne">
                    <Code2 className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-brand-champagne block">
                      Digital Atelier &amp; Engineering
                    </span>
                    <span className="text-xs font-semibold text-brand-plum">
                      Developed by Mahbuba Islam Mim
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-brand-blush text-[10px] font-semibold text-brand-plum">
                  Lead Engineer
                </span>
              </div>
              <p className="text-[11px] text-brand-mauve leading-relaxed pt-1">
                Conceived, designed, and engineered from the ground up by{" "}
                <strong>Mahbuba Islam Mim</strong>, blending cutting-edge Next.js architecture, robust OWASP Top 10 security hardening, and haute couture store aesthetics.
              </p>
            </div>

            {/* Action Links */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link href="/about">
                <Button
                  variant="primary"
                  size="md"
                  className="text-xs uppercase tracking-wider font-semibold"
                >
                  <span>Read Full Brand Story</span>
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button
                  variant="secondary"
                  size="md"
                  className="text-xs uppercase tracking-wider font-semibold"
                >
                  <span>Contact Atelier</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

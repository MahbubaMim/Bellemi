import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Metadata } from "next";
import {
  ShieldCheck,
  Sparkles,
  Feather,
  Award,
  ArrowRight,
  Code2,
  MapPin,
  Clock,
  Phone,
  Mail,
  MessageCircle,
  Share2,
} from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { dataStore } from "@/lib/dataStore";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Our Atelier | Belle'Mi Luxury Fashion",
  description:
    "Learn about the heritage, artisanal leather craftsmanship, store location, business hours, and artisan craftsmanship of Belle'Mi in Dhaka, Bangladesh.",
  openGraph: {
    title: "About Belle'Mi Atelier",
    description:
      "Graceful, soft, and modern women's fashion celebrating bespoke craftsmanship.",
    images: [
      {
        url: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80",
        alt: "Belle'Mi Atelier",
      },
    ],
  },
};

export default function AboutPage() {
  const settings = dataStore.getSettings();

  const title =
    settings.ABOUT_TITLE || "Crafting Grace, Reverence & Modern Femininity";
  const subtitle =
    settings.ABOUT_SUBTITLE ||
    "Where Heritage Craftsmanship Meets Soft Femininity";
  const storyPrimary =
    settings.ABOUT_STORY_PRIMARY ||
    "Founded in Dhaka, Belle'Mi was born from a singular vision: to weave the timeless elegance of soft feminine couture with the unyielding integrity of artisanal, full-grain leather craftsmanship.";
  const storySecondary =
    settings.ABOUT_STORY_SECONDARY ||
    "In an age of ephemeral trends, Belle'Mi remains steadfastly committed to heirloom longevity. Every handbag, tote, and bespoke garment is produced in strictly limited batches, allowing our master artisans to bestow careful attention upon every edge, fold, and brass embellishment.";

  return (
    <div className="py-10 sm:py-16 bg-brand-ivory min-h-screen">
      <div className="container mx-auto px-6 lg:px-12 max-w-6xl">
        <Breadcrumbs items={[{ label: "About Us & Atelier" }]} className="mb-8" />

        {/* Hero Section */}
        <section className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-champagne block">
            Our Heritage &amp; Philosophy
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl text-brand-plum leading-tight">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-brand-mauve leading-relaxed">
            {storyPrimary}
          </p>
        </section>

        {/* Image & Narrative Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-20">
          <div className="lg:col-span-6 relative aspect-4/3 rounded-3xl overflow-hidden shadow-luxury border border-brand-rose/30">
            <Image
              src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80"
              alt="Belle'Mi Leather Craftsmanship"
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-plum/40 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-white/90 backdrop-blur-xs border border-brand-rose/25 text-xs text-brand-plum">
              <span className="font-semibold block">The Dhaka Atelier</span>
              <span className="text-brand-mauve text-[11px]">{subtitle}</span>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <h2 className="font-serif text-3xl text-brand-plum">
              Timeless Craftsmanship for the Discerning Patron
            </h2>
            <p className="text-xs sm:text-sm text-brand-plum/85 leading-relaxed">
              {storySecondary}
            </p>
            <p className="text-xs sm:text-sm text-brand-plum/85 leading-relaxed">
              Our genuine leather articles are tanned with natural organic extracts, creating deep, supple tones that mature gracefully over time. We reject synthetic shortcuts in favor of enduring quality that respects the natural world.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-white border border-brand-rose/25">
                <span className="font-serif text-2xl text-brand-plum font-semibold block">
                  100%
                </span>
                <span className="text-[11px] text-brand-mauve uppercase tracking-wider font-semibold">
                  Certified Leather
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-brand-rose/25">
                <span className="font-serif text-2xl text-brand-plum font-semibold block">
                  0%
                </span>
                <span className="text-[11px] text-brand-mauve uppercase tracking-wider font-semibold">
                  Mass Production
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Core Values */}
        <section className="mb-20">
          <div className="text-center mb-12">
            <span className="text-xs uppercase tracking-widest text-brand-champagne font-semibold block mb-2">
              The Belle&apos;Mi Standard
            </span>
            <h2 className="font-serif text-3xl text-brand-plum">
              Our Atelier Pillars
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-8 rounded-3xl bg-white border border-brand-rose/25 shadow-soft space-y-4">
              <div className="p-3 rounded-2xl bg-brand-blush/60 text-brand-champagne w-fit">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-xl text-brand-plum">
                Authentic Leather Pedigree
              </h3>
              <p className="text-xs text-brand-mauve leading-relaxed">
                We select full-grain cowhides and supple leathers that exhibit authentic texture. Each leather piece carries a lifetime assurance of authenticity.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-white border border-brand-rose/25 shadow-soft space-y-4">
              <div className="p-3 rounded-2xl bg-brand-blush/60 text-brand-champagne w-fit">
                <Feather className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-xl text-brand-plum">
                Feminine Softness &amp; Grace
              </h3>
              <p className="text-xs text-brand-mauve leading-relaxed">
                Our palette of blush rose, warm ivory, dusty mauve, and deep plum was intentionally curated to offer an uplifting sanctuary for modern women.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-white border border-brand-rose/25 shadow-soft space-y-4">
              <div className="p-3 rounded-2xl bg-brand-blush/60 text-brand-champagne w-fit">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-xl text-brand-plum">
                Bespoke Patron Care
              </h3>
              <p className="text-xs text-brand-mauve leading-relaxed">
                From transparent manual payments over bKash and Nagad to rapid courier fulfillment across all 64 districts, your experience is entirely tailored.
              </p>
            </div>
          </div>
        </section>

        {/* Digital Atelier & Engineering Spotlight */}

        {/* Digital Atelier & Engineering Spotlight */}
        <section className="mb-20 p-8 sm:p-12 rounded-3xl bg-linear-to-br from-brand-blush/30 via-white to-brand-ivory border border-brand-rose/30 shadow-soft">
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-8">
            <div className="p-5 rounded-2xl bg-brand-plum text-brand-champagne shadow-md shrink-0">
              <Code2 className="h-10 w-10 sm:h-12 sm:w-12" />
            </div>
            <div className="space-y-3 text-center md:text-left flex-1">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                <span className="text-xs uppercase tracking-widest text-brand-champagne font-semibold">
                  Digital Architecture &amp; Engineering
                </span>
                <span className="px-3 py-0.5 rounded-full bg-brand-rose/20 text-brand-plum text-[11px] font-semibold">
                  Lead Developer
                </span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl text-brand-plum font-normal">
                Crafted with Precision by Mahbuba Islam Mim
              </h2>
              <p className="text-xs sm:text-sm text-brand-mauve leading-relaxed">
                The digital presence and e-commerce experience of{" "}
                <strong className="text-brand-plum">Belle&apos;Mi</strong>{" "}
                was architected, styled, and{" "}
                <strong>developed by Mahbuba Islam Mim</strong>. Designed to harmonize high-fashion aesthetics with uncompromising performance, the platform implements enterprise Next.js App Router architecture, bank-grade OWASP Top 10 security standards, seamless manual payment reconciliation (bKash, Nagad, Rocket, COD), and responsive luxury UI design.
              </p>
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="rounded-3xl bg-brand-plum text-brand-ivory p-8 sm:p-12 text-center shadow-luxury">
          <div className="max-w-xl mx-auto space-y-4">
            <span className="text-xs uppercase tracking-widest text-brand-champagne font-semibold block">
              Experience Belle&apos;Mi
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl">
              Discover the Seasonal Runway
            </h2>
            <p className="text-xs sm:text-sm text-brand-blush/80 leading-relaxed">
              Step into our curated collection of genuine leather satchels, cozy cashmere winterwear, and evening silk sarees.
            </p>
            <div className="pt-2">
              <Link href="/shop">
                <Button
                  variant="secondary"
                  size="lg"
                  className="text-xs uppercase tracking-wider font-semibold"
                >
                  <span>Explore The Archive</span>
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

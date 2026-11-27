"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface Slide {
  id: number;
  tag: string;
  title: string;
  subtitle: string;
  description: string;
  ctaText: string;
  ctaLink: string;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
  image: string;
  badge?: string;
}

const SLIDES: Slide[] = [
  {
    id: 1,
    tag: "Original Atelier Piece",
    title: "Scarlet Sculpted-Gold Cardigan",
    subtitle: "V-Neck Fine Knit with 5 Molten-Gold Buttons",
    description:
      "Vibrant crimson fine-knit cardigan tailored with a deep V-neckline, relaxed drop shoulders, ribbed cuffs, and five distinctive sculpted molten-gold buttons. Authentic original creation.",
    ctaText: "Shop Scarlet Cardigan — ৳1,100",
    ctaLink: "/product/scarlet-gold-button-fine-knit-cardigan",
    secondaryCtaText: "Winter Collection",
    secondaryCtaLink: "/category/winter-collection",
    image: "/images/products/scarlet-cardigan-model-editorial.jpg",
    badge: "Official Dhaka Atelier",
  },
  {
    id: 2,
    tag: "100% Genuine Leather",
    title: "The Sovereign Python Satchel",
    subtitle: "Artisanal Full-Grain Embossed Leather",
    description:
      "Sculpted from rich drum-dyed leather with high-relief python scale embossing, dual rolled handles, detachable shoulder strap, and lustrous champagne gold hardware.",
    ctaText: "Shop Python Satchel",
    ctaLink: "/product/sovereign-python-embossed-leather-satchel",
    secondaryCtaText: "Pure Leather Bags",
    secondaryCtaLink: "/category/pure-leather-bags",
    image: "/images/products/cognac-python-satchel-1.jpg",
    badge: "Pure Genuine Leather",
  },
  {
    id: 3,
    tag: "Artisanal Pointelle Knit",
    title: "Happy Apricot Knit Dress",
    subtitle: "Pastel Multi-Tone Openwork Pointelle",
    description:
      "Soft breathable cotton-acrylic knit dress intricately spun with delicate peach, apricot, and cream pointelle openwork and a flattering ribbed V-neckline.",
    ctaText: "Shop Apricot Dress — ৳1,100",
    ctaLink: "/product/happy-apricot-pastel-pointelle-knit-dress",
    secondaryCtaText: "Dresses & Ensembles",
    secondaryCtaLink: "/category/dresses-ethnic-wear",
    image: "/images/products/happy-apricot-knit-dress-1.jpg",
    badge: "Signature Knitwear",
  },
  {
    id: 4,
    tag: "Genuine Pebble Leather",
    title: "Wild Cat Dual-Zip Crossbody",
    subtitle: "Dual Compartments with Polished Brass Zippers",
    description:
      "Compact utility meets bespoke luxury. Features double zip-top main compartments, a quick-access front envelope pocket with gold lettering, and contrast cross-stitching.",
    ctaText: "Shop Wild Cat Bag",
    ctaLink: "/product/wild-cat-dual-zip-pebble-leather-crossbody",
    secondaryCtaText: "All Handbags",
    secondaryCtaLink: "/category/bags",
    image: "/images/products/wildcat-leather-crossbody-1.jpg",
    badge: "Genuine Cowhide Leather",
  },
];

export const HeroSlider: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  };

  return (
    <section
      aria-label="Hero Carousel"
      className="relative overflow-hidden bg-brand-ivory min-h-[550px] md:min-h-[640px] flex items-center"
    >
      {SLIDES.map((slide, index) => {
        const isActive = index === currentSlide;
        return (
          <div
            key={slide.id}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isActive ? "opacity-100 pointer-events-auto z-10" : "opacity-0 pointer-events-none z-0"
            }`}
          >
            {/* Background Image with warm luxury gradient overlay */}
            <div className="absolute inset-0">
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                priority={index === 0}
                className="object-cover object-center"
                sizes="100vw"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-brand-ivory/95 via-brand-ivory/80 to-transparent sm:w-2/3 lg:w-1/2" />
              <div className="absolute inset-0 bg-brand-plum/10 mix-blend-multiply" />
            </div>

            {/* Slide Content */}
            <div className="container mx-auto px-6 lg:px-12 h-full flex items-center relative z-20">
              <div className="max-w-xl py-12">
                {/* Badge / Tag */}
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-blush/90 border border-brand-rose/40 text-brand-plum text-xs font-medium uppercase tracking-widest mb-4 backdrop-blur-xs">
                  <Sparkles className="h-3.5 w-3.5 text-brand-champagne" />
                  <span>{slide.tag}</span>
                  {slide.badge && (
                    <>
                      <span className="text-brand-rose">•</span>
                      <span className="text-brand-plum font-semibold">{slide.badge}</span>
                    </>
                  )}
                </div>

                {/* Subtitle */}
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-brand-mauve mb-1">
                  {slide.subtitle}
                </p>

                {/* Main Heading */}
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-brand-plum leading-[1.1] mb-4">
                  {slide.title}
                </h1>

                {/* Description */}
                <p className="text-sm sm:text-base text-brand-plum/80 leading-relaxed mb-8 max-w-lg">
                  {slide.description}
                </p>

                {/* CTA buttons */}
                <div className="flex flex-wrap items-center gap-3">
                  <Link href={slide.ctaLink}>
                    <Button variant="primary" size="lg" className="group">
                      <span>{slide.ctaText}</span>
                      <ArrowRight className="h-4 w-4 ml-2 transition-transform duration-200 group-hover:translate-x-1" />
                    </Button>
                  </Link>
                  {slide.secondaryCtaText && slide.secondaryCtaLink && (
                    <Link href={slide.secondaryCtaLink}>
                      <Button variant="outline" size="lg">
                        <span>{slide.secondaryCtaText}</span>
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-brand-plum shadow-soft backdrop-blur-xs transition-all hover:bg-white hover:scale-105"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <button
        onClick={nextSlide}
        aria-label="Next slide"
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-brand-plum shadow-soft backdrop-blur-xs transition-all hover:bg-white hover:scale-105"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center space-x-2">
        {SLIDES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentSlide(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-2.5 transition-all duration-300 rounded-full ${
              idx === currentSlide
                ? "w-8 bg-brand-plum"
                : "w-2.5 bg-brand-rose/60 hover:bg-brand-rose"
            }`}
          />
        ))}
      </div>
    </section>
  );
};

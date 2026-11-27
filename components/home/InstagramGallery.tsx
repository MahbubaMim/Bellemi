"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";

interface GalleryItem {
  id: number;
  image: string;
  likes: number;
  tag: string;
  link: string;
}

const INSTAGRAM_SHOTS: GalleryItem[] = [
  {
    id: 1,
    image: "/images/products/scarlet-cardigan-model-editorial.jpg",
    likes: 724,
    tag: "Scarlet Gold-Button Cardigan",
    link: "/product/scarlet-gold-button-fine-knit-cardigan",
  },
  {
    id: 2,
    image: "/images/products/happy-apricot-knit-dress-1.jpg",
    likes: 612,
    tag: "Happy Apricot Knit Dress",
    link: "/product/happy-apricot-pastel-pointelle-knit-dress",
  },
  {
    id: 3,
    image: "/images/products/scarlet-leather-clutch-1.jpg",
    likes: 543,
    tag: "Scarlet Pebble Clutch",
    link: "/product/scarlet-pebble-leather-foldover-clutch",
  },
  {
    id: 4,
    image: "/images/products/blush-checkered-cardigan-1.jpg",
    likes: 679,
    tag: "Blush Checkered Cardigan",
    link: "/product/blush-checkered-knit-cardigan-crystal-buttons",
  },
  {
    id: 5,
    image: "/images/products/wildcat-leather-crossbody-1.jpg",
    likes: 432,
    tag: "Wild Cat Leather Crossbody",
    link: "/product/wild-cat-dual-zip-pebble-leather-crossbody",
  },
  {
    id: 6,
    image: "/images/products/charcoal-fringe-knit-vest-1.jpg",
    likes: 388,
    tag: "Boho Fringe Knit Top",
    link: "/product/bohemian-fringe-hem-knit-sleeveless-top",
  },
];

export const InstagramGallery: React.FC = () => {
  return (
    <section className="py-16 md:py-20 bg-brand-ivory" aria-labelledby="gallery-heading">
      <div className="container mx-auto px-6 lg:px-12">
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs tracking-widest text-brand-champagne font-semibold mb-2">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
            <span className="text-xs font-semibold tracking-wider">@Belle&apos;Mi</span>
          </div>
          <h2 id="gallery-heading" className="font-serif text-3xl sm:text-4xl text-brand-plum">
            Styled by You, Cherished by Us
          </h2>
          <p className="text-xs sm:text-sm text-brand-mauve mt-2">
            Tag @Belle&apos;Mi on Instagram for a chance to be featured in our seasonal fashion lookbook.
          </p>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {INSTAGRAM_SHOTS.map((item) => (
            <Link
              key={item.id}
              href={item.link}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-brand-blush/30 shadow-2xs border border-brand-rose/20"
            >
              <Image
                src={item.image}
                alt={item.tag}
                fill
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
              />

              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-brand-plum/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center p-3 text-center text-white">
                <svg
                  className="h-5 w-5 text-brand-rose mb-1.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                <span className="text-[11px] font-medium leading-tight line-clamp-2">
                  {item.tag}
                </span>
                <span className="flex items-center gap-1 text-[10px] text-brand-blush mt-2">
                  <Heart className="h-3 w-3 fill-current text-brand-rose" />
                  <span>{item.likes}</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

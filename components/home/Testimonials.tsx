"use client";

import React from "react";
import { Star, Quote, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";

interface Testimonial {
  id: number;
  name: string;
  location: string;
  role: string;
  comment: string;
  rating: number;
  productName: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: 1,
    name: "Tahmina Rahman",
    location: "Gulshan, Dhaka",
    role: "Verified Client",
    comment:
      "The Heritage Full-Grain Satchel is genuinely unmatched. You can smell the authentic leather the moment you open the keepsake box. It has weathered rain and daily meetings, only looking richer with age.",
    rating: 5,
    productName: "Heritage Full-Grain Satchel in Vintage Cognac",
  },
  {
    id: 2,
    name: "Farhana Chowdhury",
    location: "Nasirabad, Chittagong",
    role: "Verified Client",
    comment:
      "I ordered the Banarasi Organza saree for my sister's wedding reception. The drape, subtle rose-gold shimmer, and fast courier service to Chittagong exceeded my expectations. Belle'Mi is now my go-to curated collection.",
    rating: 5,
    productName: "Rose Gold Banarasi Organza Saree",
  },
  {
    id: 3,
    name: "Dr. Nusrat Jahan",
    location: "Uttara, Dhaka",
    role: "Verified Client",
    comment:
      "The manual bKash payment was confirmed in under 15 minutes by their customer support. And the genuine leather pointed mules are so comfortable for full-day clinical rounds. Pure elegance and quality craftsmanship.",
    rating: 5,
    productName: "Handcrafted Leather Pointed Mules",
  },
];

export const Testimonials: React.FC = () => {
  return (
    <section className="py-20 bg-brand-blush/30 border-t border-b border-brand-rose/20" aria-labelledby="testimonials-heading">
      <div className="container mx-auto px-6 lg:px-12">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs uppercase tracking-[0.2em] text-brand-champagne font-semibold block mb-2">
            The Patrons of Poise
          </span>
          <h2 id="testimonials-heading" className="font-serif text-3xl sm:text-4xl text-brand-plum">
            Words from Our Discerning Circle
          </h2>
          <p className="text-xs sm:text-sm text-brand-mauve mt-2">
            Read real reflections from women across Bangladesh who cherish our handcrafted leather and apparel.
          </p>
        </div>

        {/* Testimonials Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item) => (
            <Card
              key={item.id}
              hoverEffect
              className="flex flex-col justify-between bg-white/95 border-brand-rose/30 p-7 relative"
            >
              <div>
                <Quote className="h-8 w-8 text-brand-rose/40 mb-3" />
                <div className="flex items-center gap-1 mb-4" aria-label={`${item.rating} out of 5 stars`}>
                  {[...Array(item.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-brand-plum/90 leading-relaxed italic mb-6">
                  &ldquo;{item.comment}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-brand-blush/80">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-serif text-base font-semibold text-brand-plum">
                      {item.name}
                    </h4>
                    <span className="text-[11px] text-brand-mauve block">
                      {item.location}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                    <span>{item.role}</span>
                  </div>
                </div>
                <span className="text-[10px] text-brand-mauve/80 block mt-2 font-medium truncate">
                  Purchased: {item.productName}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

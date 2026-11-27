"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, HelpCircle, ShieldCheck, Truck, RotateCcw, CreditCard, Sparkles } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";

interface FAQItem {
  question: string;
  answer: string;
  category: "payments" | "leather" | "shipping" | "returns";
}

const FAQ_ITEMS: FAQItem[] = [
  {
    category: "payments",
    question: "How do manual payments work with bKash, Nagad, and Rocket?",
    answer:
      "When checking out, select your preferred mobile wallet (bKash, Nagad, or Rocket). You will see our official Merchant / Personal numbers. Using your mobile financial app, choose 'Send Money' or 'Make Payment' for the exact order total. After completing the transaction, submit your 8-10 character Transaction ID (TrxID) and sender phone number either immediately on checkout or through your Account Dashboard under 'Submit Payment Details'. Our accounts team verifies it within 1-2 hours.",
  },
  {
    category: "payments",
    question: "Where do I locate my Transaction ID (TrxID)?",
    answer:
      "Your TrxID is provided in the SMS confirmation from bKash, Nagad, or Rocket immediately following a transfer. You can also view it in your mobile banking app's 'Transaction History' or 'Statement' tab. Example: 'BLM7890XYZ' or 'BK9812A45C'.",
  },
  {
    category: "payments",
    question: "Do you offer Cash on Delivery (COD)?",
    answer:
      "Yes, Cash on Delivery is gladly supported nationwide across all 64 districts in Bangladesh. You may inspect the parcel exterior and pay the courier agent upon arrival.",
  },
  {
    category: "leather",
    question: "Are your leather bags genuine and authentic?",
    answer:
      "Every product labeled '100% Genuine Leather' in our store is handcrafted exclusively from certified, full-grain cowhide leather. We never utilize bonded leather or synthetic PU imitations. Each bag is accompanied by an authenticity seal and care guide.",
  },
  {
    category: "leather",
    question: "How should I care for my genuine leather bag in rainy weather?",
    answer:
      "Genuine leather has natural pores. If exposed to raindrops, gently dab (do not rub) with a dry cotton microfiber cloth and allow it to dry naturally in an airy room. Never place near heaters or hair dryers. Treat with natural beeswax conditioner every 4 to 6 months.",
  },
  {
    category: "shipping",
    question: "What are your shipping rates and delivery schedules?",
    answer:
      "Inside Dhaka: Standard delivery is 24 to 48 hours for a flat fee of ৳70. Outside Dhaka: Delivery takes 2 to 4 business days for a flat fee of ৳130. Orders exceeding ৳3,000 enjoy complimentary zero-cost delivery nationwide.",
  },
  {
    category: "shipping",
    question: "How do I track my parcel once dispatched?",
    answer:
      "Once our atelier packs and hands your order to our courier partner (Steadfast or Pathao Courier), you will receive an SMS and email containing your live tracking consignment number.",
  },
  {
    category: "returns",
    question: "What is your return and exchange policy?",
    answer:
      "We provide a 7-day hassle-free return and size exchange window from the date of delivery. Items must remain in unworn, original original condition with all tags and dust bags intact.",
  },
  {
    category: "returns",
    question: "Can I exchange an apparel item for a different size?",
    answer:
      "Certainly. Contact our customer support via WhatsApp (01748950109) or our Contact page with your Order Number and desired replacement size. We will arrange a door-to-door courier swap.",
  },
];

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState<"all" | "payments" | "leather" | "shipping" | "returns">("all");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const filteredItems = activeCategory === "all"
    ? FAQ_ITEMS
    : FAQ_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <div className="py-10 sm:py-16 bg-brand-ivory min-h-screen">
      <div className="container mx-auto px-6 lg:px-12 max-w-4xl">
        <Breadcrumbs items={[{ label: "Frequently Asked Questions" }]} className="mb-8" />

        {/* Header */}
        <div className="text-center space-y-3 mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-champagne block">
            Questions &amp; Assistance
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl text-brand-plum">
            Frequently Asked Questions
          </h1>
          <p className="text-xs sm:text-sm text-brand-mauve max-w-xl mx-auto leading-relaxed">
            Find immediate answers concerning manual payment verification, genuine leather care, and domestic courier delivery.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          <button
            onClick={() => setActiveCategory("all")}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${activeCategory === "all"
              ? "bg-brand-plum text-brand-ivory shadow-xs"
              : "bg-white text-brand-plum border border-brand-rose/30 hover:bg-brand-blush/40"
              }`}
          >
            All Questions
          </button>
          <button
            onClick={() => setActiveCategory("payments")}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${activeCategory === "payments"
              ? "bg-brand-plum text-brand-ivory shadow-xs"
              : "bg-white text-brand-plum border border-brand-rose/30 hover:bg-brand-blush/40"
              }`}
          >
            bKash, Nagad &amp; Payments
          </button>
          <button
            onClick={() => setActiveCategory("leather")}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${activeCategory === "leather"
              ? "bg-brand-plum text-brand-ivory shadow-xs"
              : "bg-white text-brand-plum border border-brand-rose/30 hover:bg-brand-blush/40"
              }`}
          >
            Genuine Leather &amp; Care
          </button>
          <button
            onClick={() => setActiveCategory("shipping")}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${activeCategory === "shipping"
              ? "bg-brand-plum text-brand-ivory shadow-xs"
              : "bg-white text-brand-plum border border-brand-rose/30 hover:bg-brand-blush/40"
              }`}
          >
            Shipping &amp; Delivery
          </button>
          <button
            onClick={() => setActiveCategory("returns")}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${activeCategory === "returns"
              ? "bg-brand-plum text-brand-ivory shadow-xs"
              : "bg-white text-brand-plum border border-brand-rose/30 hover:bg-brand-blush/40"
              }`}
          >
            Returns &amp; Exchanges
          </button>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-4">
          {filteredItems.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-3xl border border-brand-rose/25 overflow-hidden shadow-soft transition-all"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-6 sm:px-8 py-5 text-left flex items-center justify-between gap-4 hover:bg-brand-blush/20 transition-colors"
                >
                  <span className="font-serif text-lg sm:text-xl text-brand-plum font-normal">
                    {item.question}
                  </span>
                  <div
                    className={`h-7 w-7 rounded-full bg-brand-blush/60 flex items-center justify-center shrink-0 text-brand-plum transition-transform duration-300 ${isOpen ? "rotate-180 bg-brand-plum text-brand-ivory" : ""
                      }`}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-6 sm:px-8 pb-6 pt-1 text-xs sm:text-sm text-brand-mauve leading-relaxed border-t border-brand-rose/15 animate-in fade-in duration-300">
                    <p>{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Still Have Questions Customer Support Card */}
        <div className="mt-14 p-8 rounded-3xl bg-brand-blush/30 border border-brand-rose/30 text-center space-y-3">
          <HelpCircle className="h-8 w-8 text-brand-champagne mx-auto" />
          <h3 className="font-serif text-2xl text-brand-plum">
            Have a question not listed here?
          </h3>
          <p className="text-xs text-brand-mauve max-w-md mx-auto">
            Our personal customer support is on hand to answer inquiries concerning order sizing, leather origins, or custom requests.
          </p>
          <div className="pt-2">
            <Link href="/contact">
              <Button variant="primary" size="sm" className="text-xs uppercase tracking-wider font-semibold">
                Contact & Support
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

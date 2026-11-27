import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { FileText, AlertCircle, CheckCircle, Scale, Shield } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Terms & Conditions of Sale | Belle'Mi",
  description: "Review the terms governing manual payment verification, order placement, genuine leather authenticity, and domestic shipping at Belle'Mi.",
};

export default function TermsPage() {
  return (
    <div className="py-10 sm:py-16 bg-brand-ivory min-h-screen">
      <div className="container mx-auto px-6 lg:px-12 max-w-4xl">
        <Breadcrumbs items={[{ label: "Terms & Conditions" }]} className="mb-8" />

        <div className="space-y-4 mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-champagne block">
            Customer Agreement
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl text-brand-plum">
            Terms &amp; Conditions of Sale
          </h1>
          <p className="text-xs sm:text-sm text-brand-mauve">
            Please review these terms governing your patronage of Belle&apos;Mi.
          </p>
        </div>

        <div className="space-y-10 text-xs sm:text-sm text-brand-plum/85 leading-relaxed bg-white rounded-3xl p-8 sm:p-12 border border-brand-rose/25 shadow-soft">
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-brand-plum flex items-center gap-2">
              <Scale className="h-5 w-5 text-brand-champagne" />
              <span>1. Agreement &amp; Account Responsibility</span>
            </h2>
            <p>
              By accessing or making a purchase through <strong>Belle&apos;Mi</strong>, you agree to comply with these terms. Patrons must provide accurate billing and delivery contact details. You are responsible for safeguarding your login credentials.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-brand-plum flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-brand-champagne" />
              <span>2. Manual Payment Verification Policy</span>
            </h2>
            <p>
              To maintain the highest security and avoid payment gateway transaction fees:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-brand-mauve">
              <li><strong>Payment Submission:</strong> When paying via bKash, Nagad, Rocket, or Bank Wire, you must submit a valid Transaction ID (TrxID) and sender phone number.</li>
              <li><strong>Anti-Fraud Verification:</strong> Duplicate Transaction IDs used across different orders are automatically blocked and flagged for manual audit.</li>
              <li><strong>24-Hour Hold Window:</strong> Unpaid orders without a valid TrxID submitted within 24 hours are automatically released back into inventory to ensure fair access for other patrons.</li>
              <li><strong>Cash on Delivery (COD):</strong> Requires verified telephone confirmation prior to courier dispatch.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-brand-plum flex items-center gap-2">
              <Shield className="h-5 w-5 text-brand-champagne" />
              <span>3. Genuine Leather Characteristics</span>
            </h2>
            <p>
              Our genuine leather goods are handcrafted from natural cowhides. Slight textural nuances, subtle grain variance, and natural tone depth are genuine hallmarks of authentic leather rather than defects. We guarantee 100% full-grain authenticity on all designated leather pieces.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-brand-plum flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-brand-champagne" />
              <span>4. Price Integrity &amp; Order Acceptance</span>
            </h2>
            <p>
              All prices are displayed in Bangladeshi Taka (৳). We utilize server-side price calculation at the time of checkout. Any attempt to modify client-side checkout prices or manipulate payloads will result in immediate rejection by our server security monitors.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-brand-plum flex items-center gap-2">
              <FileText className="h-5 w-5 text-brand-champagne" />
              <span>5. Governing Law</span>
            </h2>
            <p>
              These terms are construed in accordance with the laws of Bangladesh. Any dispute arising under these terms shall be subject to the exclusive jurisdiction of the courts located in Dhaka, Bangladesh.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

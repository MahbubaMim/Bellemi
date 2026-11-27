import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { Truck, RotateCcw, Clock, ShieldCheck, CheckCircle2, ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Shipping & Returns Policy | Belle'Mi",
  description: "Comprehensive guide to domestic delivery across Bangladesh, express courier timelines, and our 7-day hassle-free return and exchange policy.",
};

export default function ShippingReturnsPage() {
  return (
    <div className="py-10 sm:py-16 bg-brand-ivory min-h-screen">
      <div className="container mx-auto px-6 lg:px-12 max-w-4xl">
        <Breadcrumbs items={[{ label: "Shipping & Returns" }]} className="mb-8" />

        <div className="space-y-4 mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-champagne block">
            Delivery &amp; Exchange Assurance
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl text-brand-plum">
            Shipping &amp; Returns Charter
          </h1>
          <p className="text-xs sm:text-sm text-brand-mauve">
            Careful, insured packaging and white-glove doorstep delivery throughout Bangladesh.
          </p>
        </div>

        {/* Highlight Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="p-8 rounded-3xl bg-white border border-brand-rose/25 shadow-soft space-y-4">
            <div className="p-3 rounded-2xl bg-brand-blush/60 text-brand-champagne w-fit">
              <Truck className="h-6 w-6" />
            </div>
            <h2 className="font-serif text-2xl text-brand-plum">Domestic Delivery</h2>
            <div className="space-y-2 text-xs text-brand-mauve">
              <p><strong>Inside Dhaka:</strong> 24 – 48 Hours (৳70)</p>
              <p><strong>Outside Dhaka:</strong> 2 – 4 Business Days (৳130)</p>
              <p className="text-brand-plum font-semibold pt-1">
                Complimentary delivery on all orders over ৳3,000.
              </p>
            </div>
          </div>

          <div className="p-8 rounded-3xl bg-white border border-brand-rose/25 shadow-soft space-y-4">
            <div className="p-3 rounded-2xl bg-brand-blush/60 text-brand-champagne w-fit">
              <RotateCcw className="h-6 w-6" />
            </div>
            <h2 className="font-serif text-2xl text-brand-plum">7-Day Return &amp; Exchange</h2>
            <p className="text-xs text-brand-mauve leading-relaxed">
              We gladly accept returns and size exchanges within 7 calendar days of receipt. Unworn apparel and accessories in original condition with tags and cotton dust bag are eligible.
            </p>
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="space-y-10 text-xs sm:text-sm text-brand-plum/85 leading-relaxed bg-white rounded-3xl p-8 sm:p-12 border border-brand-rose/25 shadow-soft">
          <section className="space-y-3">
            <h3 className="font-serif text-2xl text-brand-plum">
              Courier Partners &amp; Tracking
            </h3>
            <p>
              To ensure parcels arrive safely and discreetly, we partner exclusively with verified domestic logistics carriers:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-brand-mauve">
              <li><strong>Steadfast Courier &amp; Pathao Courier:</strong> Real-time doorstep tracking with SMS notification prior to delivery attempt.</li>
              <li><strong>Secure Packaging:</strong> All genuine leather bags are wrapped in bespoke cotton dust bags and boxed in durable custom packaging.</li>
              <li><strong>Cash on Delivery (COD) Inspection:</strong> You may verify the condition of the exterior shipping box before remitting payment to the courier executive.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h3 className="font-serif text-2xl text-brand-plum">
              How to Initiate a Size Exchange or Return
            </h3>
            <ol className="list-decimal pl-5 space-y-2 text-brand-mauve">
              <li>
                <strong>Notify Customer Support:</strong> Contact us via WhatsApp at <a href="https://wa.me/8801748950109" target="_blank" rel="noreferrer" className="text-brand-plum font-semibold">01748950109</a> or submit a message through our <Link href="/contact" className="text-brand-plum underline">Contact Page</Link> within 7 days of delivery.
              </li>
              <li>
                <strong>Provide Order Details:</strong> State your Order Number (e.g. BLM-2026-XXXX) and your desired replacement size or reason for return.
              </li>
              <li>
                <strong>Doorstep Pickup / Swap:</strong> In metropolitan Dhaka, our courier will deliver the replacement size and collect the original item in a single seamless exchange.
              </li>
              <li>
                <strong>Refund Processing:</strong> For approved refunds, funds are returned directly to your original bKash/Nagad account or bank account within 3 to 5 business days of inspection.
              </li>
            </ol>
          </section>

          <section className="space-y-3">
            <h3 className="font-serif text-2xl text-brand-plum">
              Conditions for Return Eligibility
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-brand-mauve">
              <li>Product must be unworn, unwashed, unaltered, and without fragrance or blemishes.</li>
              <li>All original brand tags, labels, and protective plastic wrappers must remain intact.</li>
              <li>Bags and leather goods must be returned in their original protective dust bag.</li>
            </ul>
          </section>
        </div>

        {/* Footer Support Banner */}
        <div className="mt-12 rounded-3xl bg-brand-blush/30 border border-brand-rose/25 p-8 text-center space-y-3">
          <h4 className="font-serif text-2xl text-brand-plum">
            Need Assistance With an Active Shipment?
          </h4>
          <p className="text-xs text-brand-mauve max-w-md mx-auto">
            Our Dhaka support team is available Saturday through Thursday to assist with parcel tracking and courier coordination.
          </p>
          <div className="pt-2">
            <Link href="/contact">
              <Button variant="primary" size="sm" className="text-xs uppercase tracking-wider font-semibold">
                Speak with Customer Support
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

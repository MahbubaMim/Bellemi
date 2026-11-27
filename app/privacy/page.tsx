import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { ShieldCheck, Lock, Cookie, Eye, UserCheck, HelpCircle } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Privacy & Cookie Policy | Belle'Mi",
  description: "Read the Belle'Mi privacy charter: zero card storage, encrypted sessions, strict data minimization, and transparent patron privacy.",
};

export default function PrivacyPage() {
  return (
    <div className="py-10 sm:py-16 bg-brand-ivory min-h-screen">
      <div className="container mx-auto px-6 lg:px-12 max-w-4xl">
        <Breadcrumbs items={[{ label: "Privacy Policy" }]} className="mb-8" />

        <div className="space-y-4 mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-champagne block">
            Patron Trust &amp; Discretion
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl text-brand-plum">
            Privacy &amp; Cookie Charter
          </h1>
          <p className="text-xs sm:text-sm text-brand-mauve">
            Effective Date: October 2026 | Last Updated: October 2026
          </p>
        </div>

        {/* Security Highlight Box */}
        <div className="p-6 sm:p-8 rounded-3xl bg-brand-plum text-brand-ivory mb-12 shadow-luxury space-y-3">
          <div className="flex items-center gap-2 text-brand-champagne text-xs font-semibold uppercase tracking-wider">
            <ShieldCheck className="h-5 w-5" />
            <span>Our Uncompromising Pledge: Zero Financial Data Stored</span>
          </div>
          <p className="text-xs sm:text-sm text-brand-blush/85 leading-relaxed">
            <strong className="text-white">Belle&apos;Mi</strong> processes orders exclusively through transparent manual transfers (bKash, Nagad, Rocket, Bank Wire) and Cash on Delivery. <strong>We do not capture, intercept, or store credit card numbers, CVV security codes, ATM PINs, or mobile financial OTPs.</strong> Your financial credentials never touch our servers.
          </p>
        </div>

        {/* Privacy Sections */}
        <div className="space-y-10 text-xs sm:text-sm text-brand-plum/85 leading-relaxed bg-white rounded-3xl p-8 sm:p-12 border border-brand-rose/25 shadow-soft">
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-brand-plum flex items-center gap-2">
              <Eye className="h-5 w-5 text-brand-champagne" />
              <span>1. Information We Collect</span>
            </h2>
            <p>
              To fulfill your purchases and provide exemplary customer care, we collect only strictly essential information:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-brand-mauve">
              <li><strong>Contact Information:</strong> Your full name, delivery address, email address, and mobile phone number.</li>
              <li><strong>Order Records:</strong> Items purchased, sizes, colors, and snapshot purchase prices.</li>
              <li><strong>Manual Payment References:</strong> Mobile banking Transaction IDs (TrxID) and sender numbers provided voluntarily by you for order verification.</li>
              <li><strong>Account Credentials:</strong> Salted and hashed passwords encrypted via industry-standard PBKDF2/bcrypt algorithms. We never store plain text passwords.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-brand-plum flex items-center gap-2">
              <Lock className="h-5 w-5 text-brand-champagne" />
              <span>2. How We Guard Your Data</span>
            </h2>
            <p>
              We implement comprehensive defense-in-depth security measures aligned with OWASP Top 10 standards:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-brand-mauve">
              <li><strong>256-bit Session Encryption:</strong> Patron sessions are secured with cryptographically signed tokens stored in <code>HttpOnly</code>, <code>SameSite=Lax</code> cookies.</li>
              <li><strong>Strict Access Control:</strong> Administrative access is restricted to verified personnel and protected by server-side authorization checkpoints and audit logging.</li>
              <li><strong>Automated Rate Limiting:</strong> Sensitive endpoints (login, registration, password changes, contact forms) are guarded against brute-force and credential-stuffing attacks.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-brand-plum flex items-center gap-2">
              <Cookie className="h-5 w-5 text-brand-champagne" />
              <span>3. Cookie Usage Policy</span>
            </h2>
            <p>
              We honor your digital sanctuary and use cookies sparingly:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-brand-mauve">
              <li><strong>Essential Session Cookies:</strong> Required for keeping you authenticated and preventing Cross-Site Request Forgery (CSRF).</li>
              <li><strong>Shopping Bag Cookies:</strong> Used to temporarily remember items added to your bag across page navigations.</li>
              <li><strong>Cookie Consent Preferences:</strong> Preserves your choice regarding non-essential cookie toggles.</li>
            </ul>
            <p className="text-brand-mauve text-xs pt-1">
              We never sell, rent, or trade your personal data or browsing behavior to third-party ad networks or data brokers.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-brand-plum flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-brand-champagne" />
              <span>4. Third-Party Disclosures</span>
            </h2>
            <p>
              Your personal information is disclosed only to trusted logistics partners (e.g. Steadfast Courier, Pathao Courier) solely for physical order delivery across Bangladesh. We provide strictly your name, delivery address, and recipient contact number.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-brand-plum flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-brand-champagne" />
              <span>5. Your Rights as a Patron</span>
            </h2>
            <p>
              You maintain sovereign control over your information:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-brand-mauve">
              <li>Review and update saved delivery addresses anytime in your <Link href="/account" className="text-brand-plum underline hover:text-brand-champagne">Patron Hub</Link>.</li>
              <li>Request an export or permanent deletion of your customer record by writing to <a href="mailto:privacy@bellemi.com" className="text-brand-plum underline">privacy@bellemi.com</a>.</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

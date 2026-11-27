"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Cookie, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem("bellemi_cookie_consent_v1");
      if (!consent) {
        // Small delay to prevent layout jump on load
        const timer = setTimeout(() => setIsVisible(true), 1200);
        return () => clearTimeout(timer);
      }
    } catch {
      // LocalStorage access restricted
    }
  }, []);

  const handleAcceptAll = () => {
    try {
      localStorage.setItem("bellemi_cookie_consent_v1", JSON.stringify({ choice: "all", date: new Date().toISOString() }));
    } catch {}
    setIsVisible(false);
  };

  const handleEssentialOnly = () => {
    try {
      localStorage.setItem("bellemi_cookie_consent_v1", JSON.stringify({ choice: "essential", date: new Date().toISOString() }));
    } catch {}
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <aside
      aria-label="Cookie consent banner"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 animate-in fade-in slide-in-from-bottom-5 duration-500"
    >
      <div className="rounded-3xl bg-white/95 backdrop-blur-md p-6 shadow-2xl border border-brand-rose/40 text-brand-plum">
        <div className="flex items-start gap-3.5 mb-3">
          <div className="p-2.5 rounded-2xl bg-brand-blush/60 text-brand-plum shrink-0">
            <Cookie className="h-5 w-5 text-brand-champagne" />
          </div>
          <div className="flex-1">
            <h3 className="font-serif text-lg font-normal text-brand-plum">
              Your Privacy at Belle&apos;Mi
            </h3>
            <p className="text-xs text-brand-mauve mt-1 leading-relaxed">
              We use strictly essential cookies for secure authentication, shopping bag persistence, and fraud prevention. We honor your personal discretion.
            </p>
          </div>
          <button
            onClick={handleEssentialOnly}
            aria-label="Close cookie banner"
            className="text-brand-mauve hover:text-brand-plum p-1 -mr-1 -mt-1 rounded-full transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <Button
            onClick={handleAcceptAll}
            variant="primary"
            size="sm"
            className="flex-1 text-[11px] font-semibold uppercase tracking-wider py-2"
          >
            <span>Accept All</span>
          </Button>
          <Button
            onClick={handleEssentialOnly}
            variant="secondary"
            size="sm"
            className="flex-1 text-[11px] font-semibold uppercase tracking-wider py-2"
          >
            <span>Essential Only</span>
          </Button>
        </div>

        <div className="mt-3 text-center">
          <Link
            href="/privacy"
            className="text-[11px] text-brand-mauve hover:text-brand-plum hover:underline inline-flex items-center gap-1"
          >
            <ShieldCheck className="h-3 w-3 text-brand-champagne" />
            <span>Read our Privacy &amp; Cookie Policy</span>
          </Link>
        </div>
      </div>
    </aside>
  );
}

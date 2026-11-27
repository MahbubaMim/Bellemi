"use client";

import React, { useState } from "react";
import { Mail, CheckCircle2, ShieldCheck, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export const NewsletterSection: React.FC = () => {
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setSubmitted(true);
      showToast({
        type: "success",
        title: "Welcome to Belle'Mi Privileges",
        message: "You have been enrolled in our seasonal newsletter.",
        duration: 4000,
      });
      setEmail("");
    }, 600);
  };

  return (
    <section className="py-20 bg-brand-ivory border-t border-brand-rose/20" aria-labelledby="newsletter-heading">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="max-w-3xl mx-auto rounded-3xl bg-gradient-to-br from-brand-blush/60 via-brand-ivory to-brand-blush/30 border border-brand-rose/30 p-8 sm:p-14 text-center shadow-soft">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-brand-rose/20 text-brand-plum mb-4">
            <Mail className="h-6 w-6" />
          </div>

          <h2 id="newsletter-heading" className="font-serif text-3xl sm:text-4xl text-brand-plum">
            Join the Belle&apos;Mi Fashion Club
          </h2>

          <p className="text-xs sm:text-sm text-brand-mauve mt-3 max-w-lg mx-auto leading-relaxed">
            Be the first to view limited small-batch genuine leather bag releases, seasonal pashmina arrivals, and private client archive sales.
          </p>

          {submitted ? (
            <div className="mt-8 flex items-center justify-center gap-2 p-4 rounded-2xl bg-white/90 border border-brand-champagne/40 text-brand-plum max-w-md mx-auto">
              <CheckCircle2 className="h-5 w-5 text-brand-champagne shrink-0" />
              <span className="text-xs font-medium">
                Thank you. Your email has been added to our private register.
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 max-w-md mx-auto">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 rounded-full border border-brand-rose/40 bg-white px-5 py-3 text-xs text-brand-plum placeholder:text-brand-mauve/70 focus:border-brand-champagne focus:outline-none focus:ring-2 focus:ring-brand-champagne/20 shadow-2xs"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={isLoading}
                  className="rounded-full text-xs uppercase tracking-wider shrink-0"
                >
                  <span>Subscribe</span>
                  <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              </div>
            </form>
          )}

          <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-brand-mauve">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-champagne" />
            <span>We honor your privacy. Unsubscribe at any time with a single click.</span>
          </div>
        </div>
      </div>
    </section>
  );
};

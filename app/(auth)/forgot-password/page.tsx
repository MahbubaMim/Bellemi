"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;

    setIsLoading(true);
    // Mimic secure server request that returns generic success
    setTimeout(() => {
      setIsLoading(false);
      setSubmitted(true);
    }, 800);
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-brand-ivory">
      <div className="w-full max-w-md space-y-6 bg-white/90 p-8 sm:p-10 rounded-3xl shadow-luxury border border-brand-rose/25">
        <div className="text-center">
          <Link href="/" className="inline-block group mb-3">
            <span className="font-serif text-3xl font-light text-brand-plum">
              Belle&apos;Mi
            </span>
          </Link>
          <h1 className="font-serif text-2xl font-normal text-brand-plum">
            Password Recovery
          </h1>
          <p className="mt-1 text-xs text-brand-mauve">
            Enter your email and we will dispatch a secure, expiring password reset link.
          </p>
        </div>

        {submitted ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-brand-blush/40 border border-brand-rose/30 text-center">
              <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-brand-plum">
                Check Your Inbox
              </h3>
              <p className="mt-1 text-xs text-brand-plum/80 leading-relaxed">
                If an account exists for <strong className="text-brand-plum">{email}</strong>, you will receive password reset instructions shortly.
              </p>
            </div>
            <Link href="/login" className="block">
              <Button variant="outline" size="md" className="w-full text-xs">
                <ArrowLeft className="h-3.5 w-3.5 mr-1" />
                <span>Return to Sign In</span>
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Account Email"
              type="email"
              required
              placeholder="e.g. grace@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="h-4 w-4" />}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full text-xs font-semibold uppercase tracking-wider"
            >
              <span>Send Recovery Link</span>
              <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>

            <div className="pt-3 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1 text-xs text-brand-mauve hover:text-brand-plum"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Sign In</span>
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

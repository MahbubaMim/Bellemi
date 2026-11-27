"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { User, Mail, Phone, Lock, Eye, EyeOff, Check, X, ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { sanitizeCallbackUrl } from "@/lib/security";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = sanitizeCallbackUrl(searchParams.get("callbackUrl"));
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Live Password Strength Requirements
  const hasMinLength = password.length >= 8;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[@$!%*?&#^_\-+=]/.test(password);

  const isPasswordValid = hasMinLength && hasLower && hasUpper && hasNumber && hasSpecial;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!agreeTerms) {
      setErrorMessage("Please accept the terms & conditions to proceed.");
      return;
    }

    if (!isPasswordValid) {
      setErrorMessage("Please ensure your password meets all strength criteria below.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || "Failed to create account.");
        showToast({
          type: "error",
          title: "Registration Failed",
          message: data.error || "Please verify your information.",
        });
        return;
      }

      showToast({
        type: "success",
        title: "Account Created!",
        message: `Welcome to Belle'Mi, ${data.user.name}.`,
      });

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setErrorMessage("A network error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg space-y-6 bg-white/90 p-8 sm:p-10 rounded-3xl shadow-luxury border border-brand-rose/25">
      <div className="text-center">
        <Link href="/" className="inline-block group mb-3">
          <span className="font-serif text-3xl font-light text-brand-plum">
            Belle&apos;Mi
          </span>
        </Link>
        <h1 className="font-serif text-2xl font-normal text-brand-plum">
          Join the Belle&apos;Mi Circle
        </h1>
        <p className="mt-1 text-xs text-brand-mauve">
          Create your account to unlock private releases and expedited checkout.
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium"
        >
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Full Name"
          type="text"
          required
          placeholder="e.g. Nusrat Jahan"
          value={name}
          onChange={(e) => setName(e.target.value)}
          leftIcon={<User className="h-4 w-4" />}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Email Address"
            type="email"
            required
            placeholder="e.g. nusrat@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="h-4 w-4" />}
          />

          <Input
            label="Phone Number"
            type="tel"
            placeholder="e.g. 01711000000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            leftIcon={<Phone className="h-4 w-4" />}
          />
        </div>

        <Input
          label="Password"
          type={showPassword ? "text" : "password"}
          required
          placeholder="Create a strong password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          leftIcon={<Lock className="h-4 w-4" />}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="hover:text-brand-plum p-1"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />

        {/* Real-time Password Strength Criteria */}
        {password.length > 0 && (
          <div className="p-3.5 rounded-xl bg-brand-blush/30 border border-brand-rose/20 text-[11px] space-y-1.5 text-brand-plum/90">
            <span className="font-semibold block text-brand-plum text-xs mb-1">
              Password Security Requirements:
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <span className={`flex items-center gap-1 ${hasMinLength ? "text-emerald-700 font-medium" : "text-brand-mauve"}`}>
                {hasMinLength ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                <span>8+ characters</span>
              </span>
              <span className={`flex items-center gap-1 ${hasUpper ? "text-emerald-700 font-medium" : "text-brand-mauve"}`}>
                {hasUpper ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                <span>Uppercase letter</span>
              </span>
              <span className={`flex items-center gap-1 ${hasLower ? "text-emerald-700 font-medium" : "text-brand-mauve"}`}>
                {hasLower ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                <span>Lowercase letter</span>
              </span>
              <span className={`flex items-center gap-1 ${hasNumber ? "text-emerald-700 font-medium" : "text-brand-mauve"}`}>
                {hasNumber ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                <span>Number (0-9)</span>
              </span>
              <span className={`flex items-center gap-1 col-span-2 ${hasSpecial ? "text-emerald-700 font-medium" : "text-brand-mauve"}`}>
                {hasSpecial ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                <span>Special symbol (@$!%*?&#^_-+=)</span>
              </span>
            </div>
          </div>
        )}

        {/* Terms Agreement */}
        <div className="flex items-start gap-2.5 pt-1">
          <input
            type="checkbox"
            id="terms"
            required
            checked={agreeTerms}
            onChange={(e) => setAgreeTerms(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-brand-rose/40 text-brand-plum focus:ring-brand-champagne cursor-pointer"
          />
          <label htmlFor="terms" className="text-xs text-brand-mauve leading-relaxed cursor-pointer">
            I agree to the{" "}
            <Link href="/terms" className="text-brand-plum underline hover:text-brand-champagne">
              Terms of Service
            </Link>{" "}
            and acknowledge the{" "}
            <Link href="/privacy-policy" className="text-brand-plum underline hover:text-brand-champagne">
              Privacy Policy
            </Link>
            .
          </label>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isLoading}
          disabled={!agreeTerms}
          className="w-full text-xs font-semibold uppercase tracking-wider mt-2"
        >
          <span>Create Account</span>
          <ArrowRight className="h-4 w-4 ml-1.5" />
        </Button>
      </form>

      <div className="pt-4 border-t border-brand-rose/20 text-center text-xs text-brand-mauve">
        Already a patron of Belle&apos;Mi?{" "}
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="font-semibold text-brand-plum hover:text-brand-champagne hover:underline"
        >
          Sign In Here
        </Link>
      </div>

      <div className="flex items-center justify-center gap-1.5 text-[11px] text-brand-mauve">
        <ShieldCheck className="h-3.5 w-3.5 text-brand-champagne" />
        <span>Your privacy is revered. We never share customer data.</span>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-brand-ivory">
      <Suspense fallback={<div className="text-center text-xs text-brand-mauve">Loading registration form...</div>}>
        <RegisterForm />
      </Suspense>
    </div>
  );
}

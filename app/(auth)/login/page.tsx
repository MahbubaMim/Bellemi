"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { sanitizeCallbackUrl } from "@/lib/security";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = sanitizeCallbackUrl(searchParams.get("callbackUrl"));
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || "Invalid email or password.");
        showToast({
          type: "error",
          title: "Sign In Failed",
          message: data.error || "Please verify your credentials.",
        });
        return;
      }

      showToast({
        type: "success",
        title: "Welcome Back",
        message: `Signed in successfully.`,
      });

      const rawCallback = searchParams.get("callbackUrl");
      if (data.user?.role === "ADMIN" && (!rawCallback || rawCallback === "/account")) {
        router.push("/admin");
      } else {
        router.push(callbackUrl);
      }
      router.refresh();
    } catch {
      setErrorMessage("A network error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-8 bg-white/90 p-8 sm:p-10 rounded-3xl shadow-luxury border border-brand-rose/25">
      <div className="text-center">
        <Link href="/" className="inline-block group mb-3">
          <span className="font-serif text-3xl font-light text-brand-plum">
            Belle&apos;Mi
          </span>
        </Link>
        <h1 className="font-serif text-2xl font-normal text-brand-plum">
          Welcome to Belle&apos;Mi
        </h1>
        <p className="mt-1 text-xs text-brand-mauve">
          Enter your credentials to access your account, orders, and wishlist.
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium animate-in fade-in"
        >
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          required
          autoComplete="email"
          placeholder="e.g. grace@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leftIcon={<Mail className="h-4 w-4" />}
        />

        <div className="space-y-1">
          <Input
            label="Password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="••••••••"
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
          <div className="flex justify-end pt-1">
            <Link
              href="/forgot-password"
              className="text-xs text-brand-mauve hover:text-brand-plum hover:underline"
            >
              Forgot your password?
            </Link>
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isLoading}
          className="w-full text-xs font-semibold uppercase tracking-wider mt-2"
        >
          <span>Sign In</span>
          <ArrowRight className="h-4 w-4 ml-1.5" />
        </Button>
      </form>

      <div className="pt-4 border-t border-brand-rose/20 text-center text-xs text-brand-mauve">
        Don&apos;t have an account yet?{" "}
        <Link
          href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="font-semibold text-brand-plum hover:text-brand-champagne hover:underline"
        >
          Create an Account
        </Link>
      </div>

      <div className="flex items-center justify-center gap-1.5 text-[11px] text-brand-mauve">
        <ShieldCheck className="h-3.5 w-3.5 text-brand-champagne" />
        <span>Protected with 256-bit secure session encryption</span>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-brand-ivory">
      <Suspense fallback={<div className="text-center text-xs text-brand-mauve">Loading account access...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}

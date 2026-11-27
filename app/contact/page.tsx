"use client";

import React, { useState, useEffect } from "react";
import { Metadata } from "next";
import { Mail, Phone, MapPin, MessageSquare, Send, CheckCircle2, ShieldCheck, MessageCircle } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";

export default function ContactPage() {
  const { showToast } = useToast();

  const [shopSettings, setShopSettings] = useState({
    SHOP_PHONE: "01748950109",
    SHOP_WHATSAPP: "01748950109",
    SHOP_EMAIL: "support@bellemi.com",
    SHOP_ADDRESS: "Dhaka, Bangladesh",
  });

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.settings) {
          setShopSettings((prev) => ({
            ...prev,
            ...data.settings,
          }));
        }
      })
      .catch(() => {});
  }, []);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  // Honeypot field for bot deterrence
  const [honeypot, setHoneypot] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          subject,
          message,
          website: honeypot, // bots auto-fill this
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || "Failed to deliver inquiry.");
        showToast({
          type: "error",
          title: "Inquiry Failed",
          message: data.error || "Please check your inputs.",
        });
        return;
      }

      setIsSubmitted(true);
      showToast({
        type: "success",
        title: "Message Delivered",
        message: "Our support team will respond within 24 hours.",
      });
    } catch {
      setErrorMessage("Network error. Please try calling or emailing us directly.");
    } finally {
      setIsLoading(false);
    }
  };

  const rawDigits = shopSettings.SHOP_WHATSAPP.replace(/[^0-9]/g, "");
  const whatsappClean = rawDigits.startsWith("01") ? `88${rawDigits}` : rawDigits;
  const whatsappUrl = whatsappClean.length > 5 ? `https://wa.me/${whatsappClean}` : "#";

  return (
    <div className="py-10 sm:py-16 bg-brand-ivory min-h-screen">
      <div className="container mx-auto px-6 lg:px-12 max-w-6xl">
        <Breadcrumbs items={[{ label: "Contact Us" }]} className="mb-8" />

        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-champagne block">
            Customer Support
          </span>
          <h1 className="text-3xl sm:text-5xl text-brand-plum">
            We Revere Your Inquiry
          </h1>
          <p className="text-xs sm:text-sm text-brand-mauve leading-relaxed">
            Whether you seek assistance with size selection, order inquiries, or payment verification, our support team is dedicated to serving you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Direct Contact Details (Dynamically managed from Admin Panel) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-8 border border-brand-rose/25 shadow-soft space-y-6">
              <h2 className="text-2xl text-brand-plum font-semibold">
                Belle&apos;Mi Support
              </h2>

              <div className="space-y-5 text-xs sm:text-sm">
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-2xl bg-brand-blush/60 text-brand-plum shrink-0">
                    <Phone className="h-5 w-5 text-brand-champagne" />
                  </div>
                  <div>
                    <strong className="block text-brand-plum font-semibold">Support Phone Line:</strong>
                    <a
                      href={`tel:${shopSettings.SHOP_PHONE.replace(/\s+/g, "")}`}
                      className="text-brand-mauve hover:text-brand-plum font-medium block mt-0.5"
                    >
                      {shopSettings.SHOP_PHONE}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-2xl bg-emerald-50 text-emerald-600 shrink-0">
                    <MessageCircle className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <strong className="block text-brand-plum font-semibold">WhatsApp Chat:</strong>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-emerald-700 hover:text-emerald-800 font-medium block mt-0.5"
                    >
                      {shopSettings.SHOP_WHATSAPP}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-2xl bg-brand-blush/60 text-brand-plum shrink-0">
                    <Mail className="h-5 w-5 text-brand-champagne" />
                  </div>
                  <div>
                    <strong className="block text-brand-plum font-semibold">Customer Support Email:</strong>
                    <a
                      href={`mailto:${shopSettings.SHOP_EMAIL}`}
                      className="text-brand-mauve hover:text-brand-plum font-medium block mt-0.5"
                    >
                      {shopSettings.SHOP_EMAIL}
                    </a>
                  </div>
                </div>

                {shopSettings.SHOP_ADDRESS && (
                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-2xl bg-brand-blush/60 text-brand-plum shrink-0">
                      <MapPin className="h-5 w-5 text-brand-champagne" />
                    </div>
                    <div>
                      <strong className="block text-brand-plum font-semibold">Store Location:</strong>
                      <span className="text-brand-mauve leading-relaxed block mt-0.5">
                        {shopSettings.SHOP_ADDRESS}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Quick manual payment note */}
            <div className="bg-brand-plum text-brand-ivory rounded-3xl p-6 shadow-soft space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-champagne">
                <ShieldCheck className="h-4 w-4" />
                <span>Payment Assistance</span>
              </div>
              <p className="text-xs text-brand-blush/80 leading-relaxed">
                Have questions regarding bKash, Nagad, or Bank Transfer Transaction IDs? Include your Order Number in the message for immediate priority review.
              </p>
            </div>
          </div>

          {/* Right Column: Protected Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl p-8 sm:p-10 border border-brand-rose/25 shadow-soft">
              {isSubmitted ? (
                <div className="py-12 text-center space-y-4">
                  <div className="h-16 w-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="text-2xl text-brand-plum font-semibold">
                    Inquiry Received
                  </h3>
                  <p className="text-xs sm:text-sm text-brand-mauve max-w-md mx-auto leading-relaxed">
                    Thank you, {name}. Your inquiry has reached our customer support team. A specialist will contact you at {email} within 24 hours.
                  </p>
                  <Button
                    onClick={() => {
                      setIsSubmitted(false);
                      setSubject("");
                      setMessage("");
                    }}
                    variant="outline"
                    size="sm"
                    className="text-xs uppercase tracking-wider mt-4"
                  >
                    Send Another Note
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-brand-rose/20">
                    <h2 className="font-serif text-2xl text-brand-plum">
                      Send a Personal Message
                    </h2>
                    <span className="text-[11px] text-brand-mauve">
                      * Required fields
                    </span>
                  </div>

                  {errorMessage && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium"
                    >
                      {errorMessage}
                    </div>
                  )}

                  {/* Honeypot field (hidden from legitimate humans) */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="website-field">Leave blank</label>
                    <input
                      id="website-field"
                      type="text"
                      name="website"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Your Name *"
                      type="text"
                      required
                      placeholder="e.g. Sabina Yasmin"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                    <Input
                      label="Email Address *"
                      type="email"
                      required
                      placeholder="e.g. sabina@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Phone Number (Optional)"
                      type="tel"
                      placeholder="e.g. 01711000000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                    <Input
                      label="Subject *"
                      type="text"
                      required
                      placeholder="e.g. Leather Bag Care or Order #BLM-1002"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-brand-plum mb-1.5">
                      Your Message *
                    </label>
                    <textarea
                      required
                      rows={5}
                      placeholder="Describe your question, request, or feedback in detail..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full rounded-2xl border border-brand-rose/40 bg-brand-ivory/50 px-4 py-3 text-xs sm:text-sm text-brand-plum placeholder:text-brand-mauve/50 focus:border-brand-champagne focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-brand-champagne transition-all"
                    />
                    <span className="text-[10px] text-brand-mauve mt-1 block">
                      Protected against spam and rate-limited for your security.
                    </span>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    isLoading={isLoading}
                    className="w-full text-xs font-semibold uppercase tracking-wider mt-4"
                  >
                    <span>Dispatch Inquiry</span>
                    <Send className="h-4 w-4 ml-2" />
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

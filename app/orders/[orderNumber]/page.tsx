"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Clock,
  Truck,
  CreditCard,
  FileText
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { formatPrice } from "@/lib/utils";
import { useToast } from "@/components/ui/Toast";

export default function OrderConfirmationPage() {
  const params = useParams();
  const orderNumber = params?.orderNumber as string;
  const { showToast } = useToast();

  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Manual payment submission state
  const [trxId, setTrxId] = useState("");
  const [senderNumber, setSenderNumber] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"BKASH" | "NAGAD" | "ROCKET" | "BANK_TRANSFER">("BKASH");
  const [paymentNote, setPaymentNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentSubmitted, setPaymentSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    showToast({
      type: "success",
      title: "Copied!",
      message: `${text} copied to clipboard.`,
      duration: 2500,
    });
    setTimeout(() => setCopiedField(null), 2500);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/orders/${orderNumber}/payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trxId: trxId.trim().toUpperCase(),
          senderNumber: senderNumber.trim(),
          method: paymentMethod,
          note: paymentNote || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || "Failed to submit transaction ID.");
        showToast({
          type: "error",
          title: "Submission Error",
          message: data.error || "Please verify your TrxID.",
        });
        setIsSubmitting(false);
        return;
      }

      setPaymentSubmitted(true);
      showToast({
        type: "success",
        title: "Payment Recorded",
        message: "Your Transaction ID has been submitted for customer support verification.",
        duration: 5000,
      });
    } catch {
      setErrorMessage("A network error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-12 md:py-20 bg-brand-ivory min-h-screen">
      <div className="container mx-auto px-6 lg:px-12 max-w-4xl">
        {/* Success Header */}
        <div className="text-center space-y-3 mb-10">
          <div className="h-16 w-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-soft">
            <CheckCircle2 className="h-9 w-9 text-emerald-600" />
          </div>

          <span className="text-xs uppercase tracking-widest text-brand-champagne font-semibold block">
            Order Reservation Confirmed
          </span>

          <h1 className="font-serif text-3xl sm:text-4xl text-brand-plum">
            Thank You for Your Order
          </h1>

          <p className="text-xs sm:text-sm text-brand-mauve max-w-md mx-auto leading-relaxed">
            Your order has been received and reserved under reference:
          </p>

          <div className="inline-flex items-center gap-2 p-3 rounded-2xl bg-white border border-brand-rose/30 shadow-2xs mt-2">
            <span className="font-mono text-lg font-bold text-brand-plum tracking-wider">
              {orderNumber}
            </span>
            <button
              onClick={() => copyToClipboard(orderNumber, "order")}
              aria-label="Copy order number"
              className="p-1 rounded-lg hover:bg-brand-blush text-brand-mauve transition-colors"
            >
              {copiedField === "order" ? (
                <Check className="h-4 w-4 text-emerald-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Security Alert: Never Ask for PIN/OTP */}
        <div className="mb-10 rounded-2xl bg-rose-50 border-2 border-rose-300 p-5 text-rose-950 flex items-start gap-3.5 shadow-soft">
          <AlertTriangle className="h-6 w-6 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <strong className="block text-sm font-semibold text-rose-900 mb-0.5">
              Strict Security Notice from Belle&apos;Mi
            </strong>
            <span>
              Belle&apos;Mi will <strong>NEVER</strong> ask for your bKash/Nagad/Rocket account PIN, password, or OTP. If anyone contacts you requesting these, they are impersonators. Only provide your public Transaction ID (TrxID) in the form below.
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Left Column: Manual Payment Instructions */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-brand-rose/25 space-y-5 shadow-soft">
            <div className="flex items-center gap-2 pb-3 border-b border-brand-blush">
              <CreditCard className="h-5 w-5 text-brand-champagne" />
              <h3 className="font-serif text-lg font-semibold text-brand-plum">
                Manual Transfer Accounts
              </h3>
            </div>

            <p className="text-xs text-brand-mauve leading-relaxed">
              Please transfer your order amount to any of our official accounts using the reference <strong>{orderNumber}</strong>:
            </p>

            <div className="space-y-3 text-xs">
              {/* bKash */}
              <div className="p-3.5 rounded-2xl bg-pink-50/70 border border-pink-200 flex items-center justify-between">
                <div>
                  <span className="block font-bold text-[#E2136E]">bKash Merchant Account</span>
                  <span className="font-mono text-sm font-semibold text-brand-plum">01700000000</span>
                </div>
                <button
                  onClick={() => copyToClipboard("01700000000", "bkash")}
                  className="px-2.5 py-1 rounded-lg bg-white border border-pink-200 text-[11px] font-medium text-[#E2136E] hover:bg-pink-100"
                >
                  {copiedField === "bkash" ? "Copied" : "Copy"}
                </button>
              </div>

              {/* Nagad */}
              <div className="p-3.5 rounded-2xl bg-orange-50/70 border border-orange-200 flex items-center justify-between">
                <div>
                  <span className="block font-bold text-[#F7941D]">Nagad Merchant Account</span>
                  <span className="font-mono text-sm font-semibold text-brand-plum">01800000000</span>
                </div>
                <button
                  onClick={() => copyToClipboard("01800000000", "nagad")}
                  className="px-2.5 py-1 rounded-lg bg-white border border-orange-200 text-[11px] font-medium text-[#F7941D] hover:bg-orange-100"
                >
                  {copiedField === "nagad" ? "Copied" : "Copy"}
                </button>
              </div>

              {/* Rocket */}
              <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-200 flex items-center justify-between">
                <div>
                  <span className="block font-bold text-[#8C3494]">Rocket Wallet</span>
                  <span className="font-mono text-sm font-semibold text-brand-plum">01900000000</span>
                </div>
                <button
                  onClick={() => copyToClipboard("01900000000", "rocket")}
                  className="px-2.5 py-1 rounded-lg bg-white border border-purple-200 text-[11px] font-medium text-[#8C3494] hover:bg-purple-100"
                >
                  {copiedField === "rocket" ? "Copied" : "Copy"}
                </button>
              </div>

              {/* Bank Details */}
              <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-1">
                <span className="block font-bold text-brand-plum">City Bank PLC Transfer</span>
                <p className="text-[11px] text-brand-mauve">
                  Beneficiary: <strong>Belle&apos;Mi Store</strong>
                  <br />
                  Account No: <strong>1234567890123</strong>
                  <br />
                  Branch: Gulshan 2, Dhaka
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Submit TrxID Form */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-brand-rose/25 space-y-5 shadow-soft">
            <div className="flex items-center gap-2 pb-3 border-b border-brand-blush">
              <FileText className="h-5 w-5 text-brand-champagne" />
              <h3 className="font-serif text-lg font-semibold text-brand-plum">
                Submit Payment Reference
              </h3>
            </div>

            {paymentSubmitted ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3 animate-in fade-in">
                <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
                <h4 className="font-serif text-xl font-medium text-emerald-950">
                  Payment Submitted for Verification
                </h4>
                <p className="text-xs text-emerald-800 leading-relaxed">
                  Thank you! We recorded Transaction ID <strong className="font-mono">{trxId}</strong>. Our support team will review and confirm receipt shortly.
                </p>
                <div className="pt-2">
                  <Link href={`/orders/track?order=${orderNumber}`}>
                    <Button variant="outline" size="sm" className="text-xs">
                      <span>View Live Order Timeline</span>
                      <ArrowRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handlePaymentSubmit} className="space-y-4">
                <p className="text-xs text-brand-mauve">
                  After completing the transfer, enter your receipt details below:
                </p>

                {errorMessage && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    {errorMessage}
                  </div>
                )}

                <div>
                  <label className="block text-xs uppercase tracking-wider font-medium text-brand-plum/80 mb-1.5">
                    Payment Method Used
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full rounded-xl border border-brand-rose/40 bg-white p-2.5 text-xs text-brand-plum focus:border-brand-champagne focus:outline-none"
                  >
                    <option value="BKASH">bKash</option>
                    <option value="NAGAD">Nagad</option>
                    <option value="ROCKET">Rocket</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                  </select>
                </div>

                <Input
                  label="Transaction ID (TrxID / Reference)"
                  required
                  placeholder="e.g. 9B8A7C6D5E"
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  helperText="Required unique transaction code generated by bKash/Nagad."
                />

                <Input
                  label="Sender Mobile / Account Number"
                  type="tel"
                  required
                  placeholder="e.g. 01711XXXXXX"
                  value={senderNumber}
                  onChange={(e) => setSenderNumber(e.target.value)}
                  helperText="The phone number you transferred from."
                />

                <div>
                  <label className="block text-xs uppercase tracking-wider font-medium text-brand-plum/80 mb-1.5">
                    Notes / Bank Branch (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Paid via bKash personal send money"
                    value={paymentNote}
                    onChange={(e) => setPaymentNote(e.target.value)}
                    className="w-full rounded-xl border border-brand-rose/40 bg-white p-2.5 text-xs text-brand-plum focus:border-brand-champagne focus:outline-none"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isSubmitting}
                  className="w-full text-xs font-semibold uppercase tracking-wider mt-2"
                >
                  <span>Submit Payment Verification</span>
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>

                <p className="text-[11px] text-brand-mauve text-center">
                  Cash on Delivery customer? No action required — our courier will collect cash upon arrival.
                </p>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="mt-12 text-center flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href={`/orders/track?order=${orderNumber}`}>
            <Button variant="outline" size="md" className="text-xs">
              <Truck className="h-4 w-4 mr-1.5" />
              <span>Track Order #{orderNumber}</span>
            </Button>
          </Link>
          <Link href="/">
            <Button variant="primary" size="md" className="text-xs">
              <span>Continue Shopping</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

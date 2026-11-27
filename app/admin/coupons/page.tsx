"use client";

import React, { useEffect, useState } from "react";
import { Tag, Plus, Trash2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { formatPrice } from "@/lib/utils";

export default function AdminCouponsPage() {
  const { showToast } = useToast();
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Add Coupon Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENTAGE" | "FIXED_AMOUNT">("PERCENTAGE");
  const [discountValue, setDiscountValue] = useState<number>(10);
  const [minOrderValue, setMinOrderValue] = useState<number>(3000);
  const [maxDiscount, setMaxDiscount] = useState<number | "">("");
  const [isSaving, setIsSaving] = useState(false);

  const loadCoupons = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/coupons");
      const data = await res.json();
      if (data.coupons) setCoupons(data.coupons);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          discountType,
          discountValue: Number(discountValue),
          minOrderValue: Number(minOrderValue),
          maxDiscount: maxDiscount ? Number(maxDiscount) : undefined,
          isActive: true,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        showToast({
          type: "error",
          title: "Failed",
          message: data.error || "Could not create coupon.",
        });
        return;
      }

      showToast({
        type: "success",
        title: "Coupon Created",
        message: `Promo code ${code} is now active.`,
      });
      setIsModalOpen(false);
      setCode("");
      loadCoupons();
    } catch {
      showToast({
        type: "error",
        title: "Network Error",
        message: "Failed to communicate with server.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCoupon = async (couponCode: string) => {
    if (!confirm(`Delete coupon code "${couponCode}"?`)) return;

    try {
      const res = await fetch(`/api/admin/coupons/${couponCode}`, { method: "DELETE" });
      if (res.ok) {
        showToast({
          type: "info",
          title: "Coupon Removed",
          message: `Code ${couponCode} deleted.`,
        });
        loadCoupons();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 md:p-10 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-brand-rose/20 gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-brand-champagne font-bold block mb-1">
            Promotional Campaigns
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-brand-plum">
            Discount Coupons
          </h1>
          <p className="text-xs text-brand-mauve mt-1">
            Configure percentage and fixed price incentives for VIP patrons.
          </p>
        </div>

        <Button onClick={() => setIsModalOpen(true)} variant="primary" size="sm" className="text-xs">
          <Plus className="h-3.5 w-3.5 mr-1" />
          <span>Create Coupon</span>
        </Button>
      </div>

      {/* Coupons Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-brand-blush/40 text-brand-plum uppercase text-[10px] tracking-wider border-b border-brand-rose/20">
              <tr>
                <th className="py-3 px-4">Coupon Code</th>
                <th className="py-3 px-4">Discount</th>
                <th className="py-3 px-4">Min Order Value</th>
                <th className="py-3 px-4">Max Cap</th>
                <th className="py-3 px-4">Times Used</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-rose/15">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-brand-mauve font-serif">
                    Loading coupons...
                  </td>
                </tr>
              ) : coupons.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-brand-mauve font-serif">
                    No active discount coupons found.
                  </td>
                </tr>
              ) : (
                coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-brand-blush/10 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-plum">
                      {c.code}
                    </td>

                    <td className="py-3.5 px-4 font-semibold text-emerald-800">
                      {c.discountType === "PERCENTAGE"
                        ? `${c.discountValue}% OFF`
                        : `${formatPrice(c.discountValue)} FLAT`}
                    </td>

                    <td className="py-3.5 px-4 text-brand-mauve">
                      {c.minOrderValue > 0 ? formatPrice(c.minOrderValue) : "No minimum"}
                    </td>

                    <td className="py-3.5 px-4 text-brand-mauve">
                      {c.maxDiscount ? formatPrice(c.maxDiscount) : "No cap"}
                    </td>

                    <td className="py-3.5 px-4 font-mono text-brand-plum">
                      {c.usedCount}
                    </td>

                    <td className="py-3.5 px-4">
                      <Badge variant="success" className="text-[10px]">
                        Active
                      </Badge>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDeleteCoupon(c.code)}
                        className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete coupon"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal: Create Coupon */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Promotional Coupon"
      >
        <form onSubmit={handleCreateCoupon} className="space-y-4 text-xs">
          <Input
            label="Promo Code"
            required
            placeholder="e.g. SUMMERLUXE20"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-brand-plum mb-1">
                Discount Type
              </label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as any)}
                className="w-full rounded-xl border border-brand-rose/40 bg-white p-2.5 text-xs text-brand-plum focus:border-brand-champagne focus:outline-none"
              >
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED_AMOUNT">Fixed Amount (৳ BDT)</option>
              </select>
            </div>

            <Input
              label={discountType === "PERCENTAGE" ? "Percentage (%)" : "Amount (৳ BDT)"}
              type="number"
              required
              min={1}
              value={discountValue}
              onChange={(e) => setDiscountValue(Number(e.target.value))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Minimum Order Subtotal (BDT)"
              type="number"
              min={0}
              value={minOrderValue}
              onChange={(e) => setMinOrderValue(Number(e.target.value))}
            />

            <Input
              label="Max Discount Cap (Optional)"
              type="number"
              placeholder="e.g. 2000"
              value={maxDiscount}
              onChange={(e) => setMaxDiscount(e.target.value ? Number(e.target.value) : "")}
            />
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSaving}
              className="w-full text-xs font-semibold uppercase tracking-wider"
            >
              <span>Publish Coupon</span>
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

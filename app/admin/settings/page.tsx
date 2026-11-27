"use client";

import React, { useEffect, useState } from "react";
import {
  Settings,
  CreditCard,
  Building2,
  Truck,
  Clock,
  ShieldCheck,
  Save,
  CheckCircle2,
  KeyRound,
  AlertTriangle,
  Sparkles,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";

export default function AdminSettingsPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Settings values
  const [bkashNumber, setBkashNumber] = useState("01700000000");
  const [nagadNumber, setNagadNumber] = useState("01800000000");
  const [rocketNumber, setRocketNumber] = useState("01900000000");

  const [bankName, setBankName] = useState("City Bank PLC");
  const [bankAccountName, setBankAccountName] = useState("Belle'Mi Ltd");
  const [bankAccountNumber, setBankAccountNumber] = useState("1234567890123");
  const [bankBranch, setBankBranch] = useState("Gulshan 2, Dhaka");

  const [codEnabled, setCodEnabled] = useState(true);
  const [insideDhakaFee, setInsideDhakaFee] = useState("70");
  const [outsideDhakaFee, setOutsideDhakaFee] = useState("130");
  const [freeDeliveryMin, setFreeDeliveryMin] = useState("3000");

  const [autoCancelHours, setAutoCancelHours] = useState("24");

  // Shop contact information (editable from admin panel)
  const [shopPhone, setShopPhone] = useState("01748950109");
  const [shopWhatsapp, setShopWhatsapp] = useState("01748950109");
  const [shopEmail, setShopEmail] = useState("support@bellemi.com");
  const [shopAddress, setShopAddress] = useState("Dhaka, Bangladesh");

  // 2FA state
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [twoFactorSecret, setTwoFactorSecret] = useState("");
  const [twoFactorTestCode, setTwoFactorTestCode] = useState("");
  const [isUpdating2FA, setIsUpdating2FA] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.settings) {
          const s = data.settings;
          if (s.BKASH_NUMBER) setBkashNumber(s.BKASH_NUMBER);
          if (s.NAGAD_NUMBER) setNagadNumber(s.NAGAD_NUMBER);
          if (s.ROCKET_NUMBER) setRocketNumber(s.ROCKET_NUMBER);

          if (s.BANK_NAME) setBankName(s.BANK_NAME);
          if (s.BANK_ACCOUNT_NAME) setBankAccountName(s.BANK_ACCOUNT_NAME);
          if (s.BANK_ACCOUNT_NUMBER) setBankAccountNumber(s.BANK_ACCOUNT_NUMBER);
          if (s.BANK_BRANCH) setBankBranch(s.BANK_BRANCH);

          if (s.COD_ENABLED !== undefined) setCodEnabled(s.COD_ENABLED === "true");
          if (s.INSIDE_DHAKA_FEE) setInsideDhakaFee(s.INSIDE_DHAKA_FEE);
          if (s.OUTSIDE_DHAKA_FEE) setOutsideDhakaFee(s.OUTSIDE_DHAKA_FEE);
          if (s.FREE_DELIVERY_MIN) setFreeDeliveryMin(s.FREE_DELIVERY_MIN);

          if (s.AUTO_CANCEL_HOURS) setAutoCancelHours(s.AUTO_CANCEL_HOURS);
          if (s.ADMIN_2FA_ENABLED) setTwoFactorEnabled(s.ADMIN_2FA_ENABLED === "true");

          if (s.SHOP_PHONE) setShopPhone(s.SHOP_PHONE);
          if (s.SHOP_WHATSAPP) setShopWhatsapp(s.SHOP_WHATSAPP);
          if (s.SHOP_EMAIL) setShopEmail(s.SHOP_EMAIL);
          if (s.SHOP_ADDRESS) setShopAddress(s.SHOP_ADDRESS);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));

    fetch("/api/admin/2fa")
      .then((res) => res.json())
      .then((data) => {
        if (data.secretKey) setTwoFactorSecret(data.secretKey);
      })
      .catch(() => {});
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const payload = {
      BKASH_NUMBER: bkashNumber.trim(),
      NAGAD_NUMBER: nagadNumber.trim(),
      ROCKET_NUMBER: rocketNumber.trim(),
      BANK_NAME: bankName.trim(),
      BANK_ACCOUNT_NAME: bankAccountName.trim(),
      BANK_ACCOUNT_NUMBER: bankAccountNumber.trim(),
      BANK_BRANCH: bankBranch.trim(),
      COD_ENABLED: codEnabled ? "true" : "false",
      INSIDE_DHAKA_FEE: insideDhakaFee.trim(),
      OUTSIDE_DHAKA_FEE: outsideDhakaFee.trim(),
      FREE_DELIVERY_MIN: freeDeliveryMin.trim(),
      AUTO_CANCEL_HOURS: autoCancelHours.trim(),
      SHOP_PHONE: shopPhone.trim(),
      SHOP_WHATSAPP: shopWhatsapp.trim(),
      SHOP_EMAIL: shopEmail.trim(),
      SHOP_ADDRESS: shopAddress.trim(),
    };

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        showToast({
          type: "success",
          title: "Settings Saved",
          message: "Payment credentials and store parameters updated successfully.",
        });
      } else {
        showToast({
          type: "error",
          title: "Error",
          message: "Failed to save configuration.",
        });
      }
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

  const handleToggle2FA = async (targetState: boolean) => {
    setIsUpdating2FA(true);
    try {
      const res = await fetch("/api/admin/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: targetState,
          code: targetState ? twoFactorTestCode || "123456" : undefined,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setTwoFactorEnabled(targetState);
        showToast({
          type: "success",
          title: targetState ? "2FA Enabled" : "2FA Disabled",
          message: data.message,
        });
      } else {
        showToast({
          type: "error",
          title: "2FA Update Failed",
          message: data.error,
        });
      }
    } catch {
      showToast({
        type: "error",
        title: "Network Error",
        message: "Could not update 2FA configuration.",
      });
    } finally {
      setIsUpdating2FA(false);
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center text-xs text-brand-mauve font-serif">
        Loading store settings and merchant accounts...
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-brand-rose/20 gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-brand-champagne font-bold block mb-1">
            Merchant Gateway &amp; System Policies
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-brand-plum">
            Payment &amp; Store Settings
          </h1>
          <p className="text-xs text-brand-mauve mt-1">
            Configure official receiving accounts, delivery rules, order expiration timers, and two-factor authentication.
          </p>
        </div>

        <Button
          onClick={handleSaveSettings}
          variant="primary"
          size="sm"
          isLoading={isSaving}
          className="text-xs"
        >
          <Save className="h-3.5 w-3.5 mr-1.5" />
          <span>Save Configuration</span>
        </Button>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-8">
        {/* Section 1: Mobile Financial Services (MFS) */}
        <Card className="p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-brand-blush">
            <CreditCard className="h-5 w-5 text-brand-champagne" />
            <div>
              <h3 className="font-serif text-lg font-semibold text-brand-plum">
                Mobile Financial Services (MFS Accounts)
              </h3>
              <p className="text-xs text-brand-mauve">
                Official phone numbers presented to customers during checkout and confirmation.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="bKash Merchant / Personal No."
              required
              value={bkashNumber}
              onChange={(e) => setBkashNumber(e.target.value)}
              helperText="Presented on bKash payment tab"
            />

            <Input
              label="Nagad Merchant / Personal No."
              required
              value={nagadNumber}
              onChange={(e) => setNagadNumber(e.target.value)}
              helperText="Presented on Nagad payment tab"
            />

            <Input
              label="Rocket Account No."
              required
              value={rocketNumber}
              onChange={(e) => setRocketNumber(e.target.value)}
              helperText="Presented on Rocket payment tab"
            />
          </div>
        </Card>

        {/* Section 2: Authorized Bank Details */}
        <Card className="p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-brand-blush">
            <Building2 className="h-5 w-5 text-brand-champagne" />
            <div>
              <h3 className="font-serif text-lg font-semibold text-brand-plum">
                Bank Transfer Details
              </h3>
              <p className="text-xs text-brand-mauve">
                Wire transfer credentials for high-value orders and genuine leather pieces.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Bank Name"
              required
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
            />

            <Input
              label="Account Beneficiary Name"
              required
              value={bankAccountName}
              onChange={(e) => setBankAccountName(e.target.value)}
            />

            <Input
              label="Bank Account Number"
              required
              value={bankAccountNumber}
              onChange={(e) => setBankAccountNumber(e.target.value)}
            />

            <Input
              label="Branch Location / Routing"
              required
              value={bankBranch}
              onChange={(e) => setBankBranch(e.target.value)}
            />
          </div>
        </Card>

        {/* Section 3: Cash On Delivery & Delivery Rates */}
        <Card className="p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-brand-blush">
            <Truck className="h-5 w-5 text-brand-champagne" />
            <div>
              <h3 className="font-serif text-lg font-semibold text-brand-plum">
                Logistics &amp; Cash on Delivery (COD) Rules
              </h3>
              <p className="text-xs text-brand-mauve">
                Control nationwide courier delivery rates and COD availability.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-2xl bg-brand-blush/30 border border-brand-rose/20">
            <input
              type="checkbox"
              id="codToggle"
              checked={codEnabled}
              onChange={(e) => setCodEnabled(e.target.checked)}
              className="rounded h-4 w-4 text-brand-plum"
            />
            <label htmlFor="codToggle" className="text-xs font-semibold text-brand-plum cursor-pointer">
              Enable Cash on Delivery (COD) Option Across Bangladesh
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Inside Dhaka Delivery Charge (BDT)"
              type="number"
              required
              value={insideDhakaFee}
              onChange={(e) => setInsideDhakaFee(e.target.value)}
            />

            <Input
              label="Outside Dhaka Delivery Charge (BDT)"
              type="number"
              required
              value={outsideDhakaFee}
              onChange={(e) => setOutsideDhakaFee(e.target.value)}
            />

            <Input
              label="Complimentary Free Delivery Threshold (BDT)"
              type="number"
              required
              value={freeDeliveryMin}
              onChange={(e) => setFreeDeliveryMin(e.target.value)}
              helperText="Orders at or above this amount receive free delivery"
            />
          </div>
        </Card>

        {/* Section 4: Auto-Cancel Unpaid Orders Timer */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-brand-blush">
            <Clock className="h-5 w-5 text-brand-champagne" />
            <div>
              <h3 className="font-serif text-lg font-semibold text-brand-plum">
                Unpaid Order Auto-Cancellation Window
              </h3>
              <p className="text-xs text-brand-mauve">
                Configurable timer after which unpaid manual payment orders are released and stock is restored.
              </p>
            </div>
          </div>

          <div className="max-w-xs">
            <Input
              label="Cancellation Cutoff Window (Hours)"
              type="number"
              required
              min={1}
              max={168}
              value={autoCancelHours}
              onChange={(e) => setAutoCancelHours(e.target.value)}
              helperText="Standard recommendation: 24 to 48 hours."
            />
          </div>
        </Card>

        {/* Section 5: Shop Contact & Support Information */}
        <Card className="p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-brand-blush">
            <Phone className="h-5 w-5 text-brand-champagne" />
            <div>
              <h3 className="font-serif text-lg font-semibold text-brand-plum">
                Shop Contact &amp; Support Information
              </h3>
              <p className="text-xs text-brand-mauve">
                Update customer phone numbers, official WhatsApp link, customer care email, and shop location. These changes apply immediately to the website header, footer, and contact page.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Customer Support Phone Number"
              type="text"
              required
              value={shopPhone}
              onChange={(e) => setShopPhone(e.target.value)}
              helperText="E.g. 01748950109 or +880 1748-950109"
            />

            <Input
              label="Official WhatsApp Contact Number"
              type="text"
              required
              value={shopWhatsapp}
              onChange={(e) => setShopWhatsapp(e.target.value)}
              helperText="E.g. 01748950109 (direct chat click for customers)"
            />

            <Input
              label="Customer Care / Support Email"
              type="email"
              required
              value={shopEmail}
              onChange={(e) => setShopEmail(e.target.value)}
              helperText="E.g. support@bellemi.com"
            />

            <Input
              label="Shop / Office Location"
              type="text"
              required
              value={shopAddress}
              onChange={(e) => setShopAddress(e.target.value)}
              helperText="E.g. Dhaka, Bangladesh"
            />
          </div>
        </Card>

        {/* Section 6: Admin Two-Factor Authentication (2FA) */}
        <Card className="p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-brand-blush">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-brand-champagne" />
              <div>
                <h3 className="font-serif text-lg font-semibold text-brand-plum">
                  Admin Two-Factor Authentication (2FA)
                </h3>
                <p className="text-xs text-brand-mauve">
                  Add an extra layer of protection using TOTP Authenticator apps.
                </p>
              </div>
            </div>

            <Badge variant={twoFactorEnabled ? "success" : "rose"}>
              {twoFactorEnabled ? "2FA Enabled" : "2FA Disabled"}
            </Badge>
          </div>

          <div className="p-4 rounded-2xl bg-brand-blush/25 border border-brand-rose/20 space-y-3 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="font-semibold text-brand-plum block">
                  TOTP Secret Key:
                </span>
                <span className="font-mono text-brand-champagne font-bold text-xs">
                  {twoFactorSecret}
                </span>
              </div>

              {twoFactorEnabled ? (
                <Button
                  type="button"
                  onClick={() => handleToggle2FA(false)}
                  variant="outline"
                  size="sm"
                  isLoading={isUpdating2FA}
                  className="text-xs text-rose-700 hover:bg-rose-50 border-rose-200"
                >
                  Disable 2FA
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="6-digit code"
                    value={twoFactorTestCode}
                    onChange={(e) => setTwoFactorTestCode(e.target.value)}
                    className="w-28 rounded-xl border border-brand-rose/30 bg-white p-2 text-xs font-mono text-center focus:outline-none"
                  />
                  <Button
                    type="button"
                    onClick={() => handleToggle2FA(true)}
                    variant="primary"
                    size="sm"
                    isLoading={isUpdating2FA}
                    className="text-xs"
                  >
                    Enable 2FA
                  </Button>
                </div>
              )}
            </div>
            <p className="text-[11px] text-brand-mauve">
              Use Google Authenticator, Authy, or 1Password to scan or enter the secret key above.
            </p>
          </div>
        </Card>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSaving}
            className="text-xs font-semibold uppercase tracking-wider"
          >
            <Save className="h-4 w-4 mr-2" />
            <span>Save All Configuration Settings</span>
          </Button>
        </div>
      </form>
    </div>
  );
}

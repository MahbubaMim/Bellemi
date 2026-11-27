"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Package,
  MapPin,
  Heart,
  LogOut,
  KeyRound,
  ShieldCheck,
  Plus,
  Trash2,
  Edit2,
  ExternalLink,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Eye,
  ChevronRight,
  Send
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { formatPrice, formatDate } from "@/lib/utils";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: string;
}

interface AddressItem {
  id: string;
  name: string;
  phone: string;
  addressLine: string;
  city: string;
  district: string;
  postalCode?: string;
  isDefault: boolean;
}

interface OrderItem {
  id: string;
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  createdAt: string;
  items: {
    productName: string;
    variantTitle?: string;
    price: number;
    quantity: number;
    total: number;
    image?: string;
  }[];
  payment: {
    method: string;
    trxId?: string;
    senderNumber?: string;
    status: string;
    note?: string;
  };
}

export default function AccountPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<"orders" | "addresses" | "profile" | "password">("orders");
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Addresses State
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [isAddAddressOpen, setIsAddAddressOpen] = useState(false);
  const [newAddrName, setNewAddrName] = useState("");
  const [newAddrPhone, setNewAddrPhone] = useState("");
  const [newAddrLine, setNewAddrLine] = useState("");
  const [newAddrCity, setNewAddrCity] = useState("Dhaka");
  const [newAddrDistrict, setNewAddrDistrict] = useState("Dhaka");
  const [newAddrPostal, setNewAddrPostal] = useState("");
  const [newAddrDefault, setNewAddrDefault] = useState(false);

  // Password State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Profile Edit State
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Orders State
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);

  // Payment Submission Modal State
  const [paymentModalOrder, setPaymentModalOrder] = useState<OrderItem | null>(null);
  const [paymentTrxId, setPaymentTrxId] = useState("");
  const [paymentSenderPhone, setPaymentSenderPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"BKASH" | "NAGAD" | "ROCKET" | "BANK_TRANSFER">("BKASH");
  const [paymentNote, setPaymentNote] = useState("");
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setUser(data.user);
          setEditName(data.user.name);
          setEditPhone(data.user.phone || "");
        } else {
          router.push("/login?callbackUrl=/account");
        }
      })
      .catch(() => router.push("/login?callbackUrl=/account"))
      .finally(() => setLoading(false));
  }, [router]);

  // Load addresses & orders when user is authenticated
  useEffect(() => {
    if (user) {
      loadAddresses();
      loadOrders();
    }
  }, [user]);

  const loadAddresses = async () => {
    try {
      const res = await fetch("/api/account/addresses");
      const data = await res.json();
      if (data.addresses) setAddresses(data.addresses);
    } catch (err) {
      console.error(err);
    }
  };

  const loadOrders = async () => {
    try {
      const res = await fetch("/api/account/orders");
      const data = await res.json();
      if (data.orders) setOrders(data.orders);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    showToast({
      type: "info",
      title: "Signed Out",
      message: "You have been logged out of your account.",
    });
    router.push("/");
    router.refresh();
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName, phone: editPhone }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser((prev) => (prev ? { ...prev, name: editName, phone: editPhone } : null));
        setIsEditingProfile(false);
        showToast({
          type: "success",
          title: "Profile Updated",
          message: "Your patron details have been updated successfully.",
        });
      } else {
        showToast({
          type: "error",
          title: "Update Failed",
          message: data.error || "Could not update profile.",
        });
      }
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const data = await res.json();

      if (!res.ok) {
        setPasswordError(data.error || "Failed to update password.");
        return;
      }

      setPasswordSuccess("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast({
        type: "success",
        title: "Security Updated",
        message: "Your password has been changed securely.",
      });
    } catch {
      setPasswordError("An unexpected network error occurred.");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/account/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newAddrName,
          phone: newAddrPhone,
          addressLine: newAddrLine,
          city: newAddrCity,
          district: newAddrDistrict,
          postalCode: newAddrPostal || undefined,
          isDefault: newAddrDefault,
        }),
      });
      if (res.ok) {
        setIsAddAddressOpen(false);
        setNewAddrName("");
        setNewAddrPhone("");
        setNewAddrLine("");
        loadAddresses();
        showToast({
          type: "success",
          title: "Address Saved",
          message: "New delivery destination added.",
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (!confirm("Are you sure you want to remove this delivery address?")) return;
    try {
      await fetch(`/api/account/addresses/${id}`, { method: "DELETE" });
      loadAddresses();
      showToast({
        type: "info",
        title: "Address Removed",
        message: "Delivery destination deleted.",
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDirectPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModalOrder) return;
    setPaymentError(null);
    setIsSubmittingPayment(true);

    try {
      const res = await fetch(`/api/orders/${paymentModalOrder.orderNumber}/payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trxId: paymentTrxId.trim().toUpperCase(),
          senderNumber: paymentSenderPhone.trim(),
          method: paymentMethod,
          note: paymentNote || undefined,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setPaymentError(data.error || "Could not record payment details.");
        return;
      }

      showToast({
        type: "success",
        title: "Payment Recorded",
        message: "Transaction details submitted for customer support verification.",
      });
      setPaymentModalOrder(null);
      setPaymentTrxId("");
      setPaymentSenderPhone("");
      setPaymentNote("");
      loadOrders();
    } catch {
      setPaymentError("A network error occurred.");
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-24 text-center">
        <p className="text-sm text-brand-mauve animate-pulse font-serif">
          Loading your Belle&apos;Mi account...
        </p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="py-12 md:py-16 bg-brand-ivory min-h-screen">
      <div className="container mx-auto px-6 lg:px-12 max-w-6xl">
        {/* Account Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-8 mb-8 border-b border-brand-rose/25 gap-4">
          <div>
            <span className="text-xs uppercase tracking-widest text-brand-champagne font-semibold block mb-1">
              Customer Account Dashboard
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl text-brand-plum">
              Welcome,{" "}
              {!user.name || user.name.toLowerCase().includes("executive")
                ? "Valuable Customer"
                : user.name}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {user.role === "ADMIN" && (
              <Link href="/admin">
                <Button variant="gold" size="sm" className="text-xs">
                  <ShieldCheck className="h-3.5 w-3.5 mr-1" />
                  <span>Open Admin Panel</span>
                  <ExternalLink className="h-3.5 w-3.5 ml-1" />
                </Button>
              </Link>
            )}
            <Button
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="text-xs text-rose-700 hover:bg-rose-50 border-rose-200"
            >
              <LogOut className="h-3.5 w-3.5 mr-1" />
              <span>Sign Out</span>
            </Button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-brand-rose/25 gap-2 sm:gap-6 mb-8 overflow-x-auto pb-1 text-xs sm:text-sm">
          <button
            onClick={() => setActiveTab("orders")}
            className={`pb-3 px-1 border-b-2 font-medium transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === "orders"
              ? "border-brand-plum text-brand-plum font-semibold"
              : "border-transparent text-brand-mauve hover:text-brand-plum"
              }`}
          >
            <Package className="h-4 w-4" />
            <span>Order History ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("addresses")}
            className={`pb-3 px-1 border-b-2 font-medium transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === "addresses"
              ? "border-brand-plum text-brand-plum font-semibold"
              : "border-transparent text-brand-mauve hover:text-brand-plum"
              }`}
          >
            <MapPin className="h-4 w-4" />
            <span>Saved Addresses ({addresses.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("profile")}
            className={`pb-3 px-1 border-b-2 font-medium transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === "profile"
              ? "border-brand-plum text-brand-plum font-semibold"
              : "border-transparent text-brand-mauve hover:text-brand-plum"
              }`}
          >
            <User className="h-4 w-4" />
            <span>Profile Details</span>
          </button>

          <button
            onClick={() => setActiveTab("password")}
            className={`pb-3 px-1 border-b-2 font-medium transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === "password"
              ? "border-brand-plum text-brand-plum font-semibold"
              : "border-transparent text-brand-mauve hover:text-brand-plum"
              }`}
          >
            <KeyRound className="h-4 w-4" />
            <span>Change Password</span>
          </button>

          <Link
            href="/wishlist"
            className="pb-3 px-1 border-b-2 border-transparent text-brand-mauve hover:text-brand-plum font-medium transition-colors whitespace-nowrap flex items-center gap-2 ml-auto"
          >
            <Heart className="h-4 w-4 text-brand-rose" />
            <span>Cherished Wishlist</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Tab 1: Orders History */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl font-medium text-brand-plum">
                  Your Orders
                </h3>
                <p className="text-xs text-brand-mauve">
                  Track deliveries, view receipts, and submit manual payment references.
                </p>
              </div>
            </div>

            {orders.length === 0 ? (
              <Card className="p-10 text-center space-y-4">
                <Package className="h-10 w-10 text-brand-mauve mx-auto" />
                <h4 className="font-serif text-lg text-brand-plum">No orders yet</h4>
                <p className="text-xs text-brand-mauve max-w-sm mx-auto">
                  When you reserve our genuine leather pieces or winter knits, they will appear here.
                </p>
                <Link href="/shop">
                  <Button variant="primary" size="sm" className="text-xs">
                    Explore New Arrivals
                  </Button>
                </Link>
              </Card>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const isUnpaidOrRejected =
                    order.paymentStatus === "UNPAID" || order.paymentStatus === "REJECTED";

                  return (
                    <Card key={order.orderNumber} hoverEffect className="p-5 sm:p-6 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-brand-rose/20">
                        <div>
                          <span className="font-mono text-sm font-bold text-brand-plum">
                            #{order.orderNumber}
                          </span>
                          <span className="text-xs text-brand-mauve block mt-0.5">
                            Placed on {formatDate(order.createdAt)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="plum">{order.orderStatus}</Badge>
                          <Badge
                            variant={
                              order.paymentStatus === "PAID"
                                ? "success"
                                : order.paymentStatus === "PAYMENT_SUBMITTED"
                                  ? "warning"
                                  : order.paymentStatus === "COD_PENDING"
                                    ? "champagne"
                                    : "rose"
                            }
                          >
                            {order.paymentStatus.replace("_", " ")}
                          </Badge>
                        </div>
                      </div>

                      {/* Items Preview */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {order.items.map((it, idx) => (
                          <div key={idx} className="flex items-center gap-3 p-2 rounded-xl bg-white/70 border border-brand-rose/15 text-xs">
                            <div className="h-12 w-12 rounded-lg bg-brand-blush/60 flex items-center justify-center shrink-0 overflow-hidden">
                              {it.image ? (
                                <img src={it.image} alt={it.productName} className="h-full w-full object-cover" />
                              ) : (
                                <Package className="h-5 w-5 text-brand-mauve" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-brand-plum truncate">{it.productName}</p>
                              <p className="text-[11px] text-brand-mauve truncate">{it.variantTitle || "Standard"}</p>
                              <p className="font-serif font-semibold text-brand-plum mt-0.5">
                                {formatPrice(it.price)} × {it.quantity}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Footer Actions */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-brand-rose/20 text-xs">
                        <div>
                          <span className="text-brand-mauve">Payment Method: </span>
                          <strong className="text-brand-plum">{order.payment?.method || "bKash"}</strong>
                          {order.payment?.trxId && (
                            <span className="ml-2 font-mono text-[11px] text-brand-mauve">
                              (TrxID: {order.payment.trxId})
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-serif text-base font-semibold text-brand-plum">
                            Total: {formatPrice(order.total)}
                          </span>

                          {isUnpaidOrRejected && (
                            <Button
                              onClick={() => {
                                setPaymentModalOrder(order);
                                setPaymentSenderPhone(order.shippingPhone || "");
                              }}
                              variant="gold"
                              size="sm"
                              className="text-xs animate-pulse"
                            >
                              <CreditCard className="h-3.5 w-3.5 mr-1" />
                              <span>Submit Payment</span>
                            </Button>
                          )}

                          <Button
                            onClick={() => setSelectedOrder(order)}
                            variant="outline"
                            size="sm"
                            className="text-xs"
                          >
                            <Eye className="h-3.5 w-3.5 mr-1" />
                            <span>Details</span>
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Saved Delivery Addresses */}
        {activeTab === "addresses" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl font-medium text-brand-plum">
                  Saved Delivery Addresses
                </h3>
                <p className="text-xs text-brand-mauve">
                  Pre-saved destinations for swift luxury checkout.
                </p>
              </div>

              <Button
                onClick={() => setIsAddAddressOpen(true)}
                variant="primary"
                size="sm"
                className="text-xs"
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                <span>Add New Address</span>
              </Button>
            </div>

            {addresses.length === 0 ? (
              <Card className="p-10 text-center space-y-3">
                <MapPin className="h-10 w-10 text-brand-mauve mx-auto" />
                <h4 className="font-serif text-lg text-brand-plum">No addresses saved yet</h4>
                <p className="text-xs text-brand-mauve max-w-sm mx-auto">
                  Save your home, studio, or corporate addresses in Dhaka and nationwide.
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <Card key={addr.id} className="p-5 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b border-brand-blush">
                        <span className="font-medium text-sm text-brand-plum flex items-center gap-2">
                          {addr.name}
                          {addr.isDefault && (
                            <Badge variant="champagne" className="text-[10px]">Default</Badge>
                          )}
                        </span>
                        <button
                          onClick={() => handleDeleteAddress(addr.id)}
                          className="p-1 text-brand-mauve hover:text-rose-600 transition-colors"
                          title="Delete address"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="text-xs text-brand-mauve space-y-1 mt-3">
                        <p>{addr.addressLine}</p>
                        <p>{addr.city}, {addr.district} {addr.postalCode && `(${addr.postalCode})`}</p>
                        <p className="font-mono text-brand-plum mt-2">Mobile: {addr.phone}</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Profile Details */}
        {activeTab === "profile" && (
          <div className="max-w-xl">
            <Card className="p-6 sm:p-8 space-y-6">
              <div className="pb-4 border-b border-brand-rose/20">
                <h3 className="font-serif text-xl font-medium text-brand-plum">
                  Patron Profile Information
                </h3>
                <p className="text-xs text-brand-mauve">
                  Your identity details on file with the Belle&apos;Mi customer support.
                </p>
              </div>

              {isEditingProfile ? (
                <form onSubmit={handleProfileSave} className="space-y-4">
                  <Input
                    label="Full Name"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />

                  <Input
                    label="Mobile Number"
                    type="tel"
                    placeholder="e.g. 01711XXXXXX"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                  />

                  <div>
                    <label className="block text-xs uppercase tracking-wider font-medium text-brand-plum/80 mb-1.5">
                      Email Address (Locked)
                    </label>
                    <input
                      type="email"
                      disabled
                      value={user.email}
                      className="w-full rounded-xl border border-brand-rose/25 bg-brand-blush/20 p-2.5 text-xs text-brand-mauve cursor-not-allowed"
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      isLoading={isSavingProfile}
                      className="text-xs"
                    >
                      Save Changes
                    </Button>
                    <Button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4 text-xs">
                  <div>
                    <span className="text-brand-mauve block uppercase text-[10px] tracking-wider">Full Name</span>
                    <span className="font-medium text-brand-plum text-sm">
                      {!user.name || user.name.toLowerCase().includes("executive")
                        ? "Valuable Customer"
                        : user.name}
                    </span>
                  </div>

                  {user.email !== "admin@bellemi.com" && (
                    <div>
                      <span className="text-brand-mauve block uppercase text-[10px] tracking-wider">Email Address</span>
                      <span className="font-mono text-brand-plum">{user.email}</span>
                    </div>
                  )}

                  <div>
                    <span className="text-brand-mauve block uppercase text-[10px] tracking-wider">Contact Phone</span>
                    <span className="font-mono text-brand-plum">{user.phone || "Not provided"}</span>
                  </div>

                  <div>
                    <span className="text-brand-mauve block uppercase text-[10px] tracking-wider">Membership Status</span>
                    <Badge variant="plum" className="mt-1">
                      VALUABLE CUSTOMER
                    </Badge>
                  </div>

                  <div className="pt-4">
                    <Button
                      onClick={() => setIsEditingProfile(true)}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      <Edit2 className="h-3.5 w-3.5 mr-1" />
                      <span>Edit Patron Details</span>
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Tab 4: Change Password */}
        {activeTab === "password" && (
          <div className="max-w-xl">
            <Card className="p-6 sm:p-8 space-y-6">
              <div className="pb-4 border-b border-brand-rose/20">
                <h3 className="font-serif text-xl font-medium text-brand-plum">
                  Update Account Password
                </h3>
                <p className="text-xs text-brand-mauve">
                  Protect your orders and saved payment addresses with strong cryptography.
                </p>
              </div>

              {passwordError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                  {passwordSuccess}
                </div>
              )}

              <form onSubmit={handlePasswordChange} className="space-y-4">
                <Input
                  label="Current Password"
                  type="password"
                  required
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />

                <Input
                  label="New Password"
                  type="password"
                  required
                  placeholder="At least 8 characters (upper, lower, number, special)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  helperText="Minimum 8 characters with at least 1 uppercase, 1 lowercase, 1 digit, and 1 special symbol."
                />

                <Input
                  label="Confirm New Password"
                  type="password"
                  required
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    isLoading={isUpdatingPassword}
                    className="text-xs uppercase tracking-wider font-semibold"
                  >
                    <span>Update Password</span>
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        {/* Modal: View Full Order Details */}
        <Modal
          isOpen={!!selectedOrder}
          onClose={() => setSelectedOrder(null)}
          title={`Order #${selectedOrder?.orderNumber}`}
          size="lg"
        >
          {selectedOrder && (
            <div className="space-y-6 text-xs text-brand-plum">
              <div className="flex items-center justify-between pb-3 border-b border-brand-blush">
                <div>
                  <span className="text-[11px] text-brand-mauve block">Placed Date</span>
                  <span className="font-medium">{formatDate(selectedOrder.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="plum">{selectedOrder.orderStatus}</Badge>
                  <Badge variant="gold">{selectedOrder.paymentStatus.replace("_", " ")}</Badge>
                </div>
              </div>

              {/* Items */}
              <div>
                <span className="font-semibold block uppercase tracking-wider text-brand-champagne mb-2">
                  Reserved Pieces
                </span>
                <div className="space-y-2">
                  {selectedOrder.items.map((it, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded-xl bg-brand-ivory/60 border border-brand-rose/15">
                      <div>
                        <span className="font-medium block">{it.productName}</span>
                        <span className="text-[11px] text-brand-mauve">{it.variantTitle || "Standard"} × {it.quantity}</span>
                      </div>
                      <span className="font-serif font-semibold">{formatPrice(it.total)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery and Payment Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-brand-blush">
                <div>
                  <span className="font-semibold block uppercase tracking-wider text-brand-champagne mb-1">
                    Shipping Details
                  </span>
                  <p className="text-brand-mauve leading-relaxed">
                    Recipient: <strong className="text-brand-plum">{selectedOrder.shippingName}</strong><br />
                    Phone: {selectedOrder.shippingPhone}<br />
                    Address: {selectedOrder.shippingAddress}, {selectedOrder.shippingCity}
                  </p>
                </div>

                <div>
                  <span className="font-semibold block uppercase tracking-wider text-brand-champagne mb-1">
                    Payment Breakdown
                  </span>
                  <div className="space-y-1 text-brand-mauve">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>{formatPrice(selectedOrder.subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery Fee:</span>
                      <span>{formatPrice(selectedOrder.deliveryFee)}</span>
                    </div>
                    {selectedOrder.discount > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>Discount:</span>
                        <span>-{formatPrice(selectedOrder.discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-serif font-semibold text-brand-plum text-sm pt-2 border-t border-brand-blush">
                      <span>Grand Total:</span>
                      <span>{formatPrice(selectedOrder.total)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {selectedOrder.payment?.trxId && (
                <div className="p-3 rounded-xl bg-brand-blush/40 border border-brand-rose/25">
                  <span className="text-brand-mauve text-[11px] block">Recorded Transaction Reference:</span>
                  <span className="font-mono font-bold text-brand-plum">{selectedOrder.payment.trxId}</span>
                  <span className="text-[11px] text-brand-mauve ml-2">via {selectedOrder.payment.method}</span>
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <Link href={`/orders/track?order=${selectedOrder.orderNumber}`}>
                  <Button variant="outline" size="sm" className="text-xs">
                    <span>Open Live Parcel Tracker</span>
                    <ExternalLink className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </Modal>

        {/* Modal: Direct Submit Payment Reference */}
        <Modal
          isOpen={!!paymentModalOrder}
          onClose={() => setPaymentModalOrder(null)}
          title={`Submit Payment for Order #${paymentModalOrder?.orderNumber}`}
        >
          {paymentModalOrder && (
            <form onSubmit={handleDirectPaymentSubmit} className="space-y-4 text-xs">
              <div className="p-3 rounded-2xl bg-brand-blush/30 border border-brand-rose/20">
                <div className="flex justify-between font-medium text-brand-plum mb-1">
                  <span>Order Total:</span>
                  <span className="font-serif text-sm font-bold">{formatPrice(paymentModalOrder.total)}</span>
                </div>
                <p className="text-[11px] text-brand-mauve">
                  Please transfer to our merchant accounts (bKash/Nagad/Rocket: 01700000000) and enter your receipt details below:
                </p>
              </div>

              {paymentError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700">
                  {paymentError}
                </div>
              )}

              <div>
                <label className="block text-xs uppercase tracking-wider font-medium text-brand-plum/80 mb-1">
                  Payment Method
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
                label="Transaction ID (TrxID)"
                required
                placeholder="e.g. 9B8A7C6D5E"
                value={paymentTrxId}
                onChange={(e) => setPaymentTrxId(e.target.value)}
              />

              <Input
                label="Sender Phone Number"
                type="tel"
                required
                placeholder="e.g. 01711XXXXXX"
                value={paymentSenderPhone}
                onChange={(e) => setPaymentSenderPhone(e.target.value)}
              />

              <div>
                <label className="block text-xs uppercase tracking-wider font-medium text-brand-plum/80 mb-1">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Paid via bKash personal send money"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  className="w-full rounded-xl border border-brand-rose/40 bg-white p-2.5 text-xs text-brand-plum focus:border-brand-champagne focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={isSubmittingPayment}
                  className="w-full text-xs font-semibold uppercase tracking-wider"
                >
                  <Send className="h-3.5 w-3.5 mr-1.5" />
                  <span>Verify My Payment</span>
                </Button>
              </div>
            </form>
          )}
        </Modal>

        {/* Modal: Add Address */}
        <Modal
          isOpen={isAddAddressOpen}
          onClose={() => setIsAddAddressOpen(false)}
          title="Add New Delivery Destination"
        >
          <form onSubmit={handleAddAddress} className="space-y-4 text-xs">
            <Input
              label="Recipient Name"
              required
              placeholder="e.g. Ayesha Khan"
              value={newAddrName}
              onChange={(e) => setNewAddrName(e.target.value)}
            />

            <Input
              label="Recipient Phone Number"
              type="tel"
              required
              placeholder="e.g. 01711XXXXXX"
              value={newAddrPhone}
              onChange={(e) => setNewAddrPhone(e.target.value)}
            />

            <Input
              label="Street Address / House / Road"
              required
              placeholder="e.g. House 42, Road 11, Banani"
              value={newAddrLine}
              onChange={(e) => setNewAddrLine(e.target.value)}
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="City"
                required
                value={newAddrCity}
                onChange={(e) => setNewAddrCity(e.target.value)}
              />
              <Input
                label="District"
                required
                value={newAddrDistrict}
                onChange={(e) => setNewAddrDistrict(e.target.value)}
              />
            </div>

            <Input
              label="Postal Code (Optional)"
              placeholder="e.g. 1213"
              value={newAddrPostal}
              onChange={(e) => setNewAddrPostal(e.target.value)}
            />

            <label className="flex items-center gap-2 text-xs text-brand-plum cursor-pointer">
              <input
                type="checkbox"
                checked={newAddrDefault}
                onChange={(e) => setNewAddrDefault(e.target.checked)}
                className="rounded border-brand-rose/40 text-brand-plum"
              />
              <span>Set as default delivery address</span>
            </label>

            <div className="pt-2">
              <Button type="submit" variant="primary" size="md" className="w-full text-xs">
                Save Address
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
}

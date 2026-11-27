"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CreditCard,
  ShoppingBag,
  Package,
  Layers,
  BarChart3,
  Users,
  MessageSquare,
  Tag,
  Settings,
  ShieldCheck,
  Clock,
} from "lucide-react";

export default function AdminNav() {
  const pathname = usePathname();
  const [pendingPaymentsCount, setPendingPaymentsCount] = useState<number>(0);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((res) => res.json())
      .then((data) => {
        if (data.metrics?.pendingVerificationCount) {
          setPendingPaymentsCount(data.metrics.pendingVerificationCount);
        }
      })
      .catch(() => {});
  }, [pathname]);

  const navItems = [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/products", label: "Products & Decants", icon: Package },
    { href: "/admin/orders", label: "Orders & Invoices", icon: ShoppingBag },
    { href: "/admin/categories", label: "Categories", icon: Layers },
    { href: "/admin/customers", label: "Customers", icon: Users },
    {
      href: "/admin/payments",
      label: "Payments Ledger",
      icon: CreditCard,
      badge: pendingPaymentsCount > 0 ? `${pendingPaymentsCount} Review` : undefined,
      badgeVariant: "urgent",
    },
    { href: "/admin/coupons", label: "Discount Coupons", icon: Tag },
    { href: "/admin/settings", label: "Payment & Settings", icon: Settings },
    { href: "/admin/reports", label: "Reports & Analytics", icon: BarChart3 },
    { href: "/admin/audit-logs", label: "Security & Audit Logs", icon: ShieldCheck },
  ];

  return (
    <nav className="space-y-1.5">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[13px] transition-all ${
              isActive
                ? "bg-black text-white font-semibold shadow-xs"
                : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 font-medium"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-white" : "text-neutral-500"}`} />
              <span className="truncate">{item.label}</span>
            </div>

            {item.badge && (
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isActive
                    ? "bg-amber-400 text-black"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

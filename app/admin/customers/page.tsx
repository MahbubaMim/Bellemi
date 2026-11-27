"use client";

import React, { useEffect, useState } from "react";
import { Users, Search, ShoppingBag, Mail, Phone, Calendar } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { formatPrice, formatDate } from "@/lib/utils";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetch("/api/admin/customers")
      .then((res) => res.json())
      .then((data) => {
        if (data.customers) setCustomers(data.customers);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = customers.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.includes(q)
    );
  });

  return (
    <div className="p-6 md:p-10 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="pb-6 border-b border-brand-rose/20">
        <span className="text-xs uppercase tracking-widest text-brand-champagne font-bold block mb-1">
          Patron Directory &amp; Loyalty
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl text-brand-plum">
          Customer Accounts
        </h1>
        <p className="text-xs text-brand-mauve mt-1">
          View registered customer profiles, purchase history, and lifetime spending.
        </p>
      </div>

      {/* Search */}
      <Card className="p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <Search className="h-4 w-4 text-brand-mauve" />
          <input
            type="text"
            placeholder="Search patron by name, email, or mobile..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs text-brand-plum focus:outline-none bg-transparent"
          />
        </div>
        <span className="text-xs text-brand-mauve">
          {filtered.length} Patrons Registered
        </span>
      </Card>

      {/* Customers Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-brand-blush/40 text-brand-plum uppercase text-[10px] tracking-wider border-b border-brand-rose/20">
              <tr>
                <th className="py-3 px-4">Patron Name</th>
                <th className="py-3 px-4">Contact Info</th>
                <th className="py-3 px-4">Orders Placed</th>
                <th className="py-3 px-4">Total Spend</th>
                <th className="py-3 px-4">Member Since</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-rose/15">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-brand-mauve font-serif">
                    Loading customer directory...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-brand-mauve font-serif">
                    No patrons found.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-brand-blush/10 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-brand-plum">
                      {c.name}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="space-y-0.5">
                        <span className="text-brand-plum font-mono flex items-center gap-1">
                          <Mail className="h-3 w-3 text-brand-mauve" />
                          {c.email}
                        </span>
                        {c.phone !== "N/A" && (
                          <span className="text-[11px] text-brand-mauve font-mono flex items-center gap-1">
                            <Phone className="h-3 w-3 text-brand-mauve" />
                            {c.phone}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-plum">
                      {c.orderCount} orders
                    </td>
                    <td className="py-3.5 px-4 font-serif font-bold text-emerald-800">
                      {formatPrice(c.totalSpent)}
                    </td>
                    <td className="py-3.5 px-4 text-brand-mauve text-[11px]">
                      {formatDate(c.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import {
  BarChart3,
  Download,
  Calendar,
  DollarSign,
  CreditCard,
  Truck,
  TrendingUp,
  Clock,
  ArrowUpRight
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatPrice } from "@/lib/utils";

export default function AdminReportsPage() {
  const [reportData, setReportData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/reports")
      .then((res) => res.json())
      .then((data) => setReportData(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-10 text-center text-xs text-brand-mauve font-serif">
        Compiling financial statements and ledger reports...
      </div>
    );
  }

  const daily = reportData?.daily || {};
  const weekly = reportData?.weekly || {};
  const monthly = reportData?.monthly || {};
  const allTime = reportData?.allTime || {};
  const methodMap = reportData?.methodBreakdown || {};

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-brand-rose/20 gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-brand-champagne font-bold block mb-1">
            Financial Intelligence &amp; Auditing
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-brand-plum">
            Reports &amp; Analytics
          </h1>
          <p className="text-xs text-brand-mauve mt-1">
            Daily, weekly, and monthly totals: orders, cash collections, and merchant channel breakdown.
          </p>
        </div>

        <a href="/api/admin/reports/export" download className="inline-block">
          <Button variant="primary" size="sm" className="text-xs">
            <Download className="h-3.5 w-3.5 mr-1.5" />
            <span>Download Orders CSV</span>
          </Button>
        </a>
      </div>

      {/* Time Window Comparative Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Past 24 Hours */}
        <Card hoverEffect className="p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-brand-blush">
            <span className="text-xs uppercase font-bold tracking-wider text-brand-plum flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-brand-champagne" />
              <span>Past 24 Hours</span>
            </span>
            <Badge variant="plum">{daily.orderCount || 0} Orders</Badge>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-baseline">
              <span className="text-brand-mauve">Money Received:</span>
              <span className="font-serif font-bold text-base text-emerald-700">
                {formatPrice(daily.moneyReceived || 0)}
              </span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-brand-mauve">Pending Verification:</span>
              <span className="font-serif font-semibold text-amber-800">
                {formatPrice(daily.pendingAmount || 0)}
              </span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-brand-mauve">COD to Collect:</span>
              <span className="font-serif font-semibold text-brand-plum">
                {formatPrice(daily.codToCollect || 0)}
              </span>
            </div>
          </div>
        </Card>

        {/* Past 7 Days */}
        <Card hoverEffect className="p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-brand-blush">
            <span className="text-xs uppercase font-bold tracking-wider text-brand-plum flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-brand-champagne" />
              <span>Past 7 Days (Weekly)</span>
            </span>
            <Badge variant="plum">{weekly.orderCount || 0} Orders</Badge>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-baseline">
              <span className="text-brand-mauve">Money Received:</span>
              <span className="font-serif font-bold text-base text-emerald-700">
                {formatPrice(weekly.moneyReceived || 0)}
              </span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-brand-mauve">Pending Verification:</span>
              <span className="font-serif font-semibold text-amber-800">
                {formatPrice(weekly.pendingAmount || 0)}
              </span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-brand-mauve">COD to Collect:</span>
              <span className="font-serif font-semibold text-brand-plum">
                {formatPrice(weekly.codToCollect || 0)}
              </span>
            </div>
          </div>
        </Card>

        {/* Past 30 Days */}
        <Card hoverEffect className="p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-brand-blush">
            <span className="text-xs uppercase font-bold tracking-wider text-brand-plum flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-brand-champagne" />
              <span>Past 30 Days (Monthly)</span>
            </span>
            <Badge variant="plum">{monthly.orderCount || 0} Orders</Badge>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-baseline">
              <span className="text-brand-mauve">Money Received:</span>
              <span className="font-serif font-bold text-base text-emerald-700">
                {formatPrice(monthly.moneyReceived || 0)}
              </span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-brand-mauve">Pending Verification:</span>
              <span className="font-serif font-semibold text-amber-800">
                {formatPrice(monthly.pendingAmount || 0)}
              </span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-brand-mauve">COD to Collect:</span>
              <span className="font-serif font-semibold text-brand-plum">
                {formatPrice(monthly.codToCollect || 0)}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Payment Channel Breakdown Table */}
      <div className="space-y-4">
        <h3 className="font-serif text-xl font-semibold text-brand-plum">
          Payment Method Distribution (All-Time)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { key: "BKASH", name: "bKash", color: "text-[#E2136E]" },
            { key: "NAGAD", name: "Nagad", color: "text-[#F7941D]" },
            { key: "ROCKET", name: "Rocket", color: "text-[#8C3494]" },
            { key: "BANK_TRANSFER", name: "Bank Transfer", color: "text-amber-800" },
            { key: "CASH_ON_DELIVERY", name: "Cash on Delivery", color: "text-brand-plum" },
          ].map((channel) => {
            const data = methodMap[channel.key] || { count: 0, total: 0 };
            return (
              <Card key={channel.key} className="p-4 space-y-2">
                <span className={`font-bold text-xs block ${channel.color}`}>
                  {channel.name}
                </span>
                <span className="font-serif text-lg font-bold text-brand-plum block">
                  {formatPrice(data.total)}
                </span>
                <span className="text-[11px] text-brand-mauve block">
                  {data.count} Orders placed
                </span>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

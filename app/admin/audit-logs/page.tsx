"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck, Search, Filter, Clock, UserCheck, ShieldAlert } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetch("/api/admin/audit-logs")
      .then((res) => res.json())
      .then((data) => {
        if (data.logs) setLogs(data.logs);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filteredLogs = logs.filter((log) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      log.action.toLowerCase().includes(q) ||
      (log.userName && log.userName.toLowerCase().includes(q)) ||
      (log.entityId && log.entityId.toLowerCase().includes(q)) ||
      (log.details && log.details.toLowerCase().includes(q))
    );
  });

  return (
    <div className="p-6 md:p-10 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="pb-6 border-b border-brand-rose/20">
        <span className="text-xs uppercase tracking-widest text-brand-champagne font-bold block mb-1">
          Immutable Compliance &amp; Security Trail
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl text-brand-plum">
          Audit Logs
        </h1>
        <p className="text-xs text-brand-mauve mt-1">
          Complete, tamper-evident log of every administrative action, payment verification, rejection, and configuration update.
        </p>
      </div>

      {/* Search Input */}
      <Card className="p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <Search className="h-4 w-4 text-brand-mauve" />
          <input
            type="text"
            placeholder="Search action, admin user, order number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs text-brand-plum focus:outline-none bg-transparent"
          />
        </div>
        <span className="text-xs text-brand-mauve">
          {filteredLogs.length} Log Entries
        </span>
      </Card>

      {/* Logs Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-brand-blush/40 text-brand-plum uppercase text-[10px] tracking-wider border-b border-brand-rose/20">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Admin / Operator</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target Entity</th>
                <th className="py-3 px-4">Activity Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-rose/15">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-brand-mauve font-serif">
                    Loading audit trail...
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-brand-mauve font-serif">
                    No matching audit records found.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const isPaymentAction =
                    log.action.includes("PAYMENT") || log.action.includes("COD");
                  const isSecurityAction =
                    log.action.includes("2FA") || log.action.includes("SETTINGS");

                  return (
                    <tr key={log.id} className="hover:bg-brand-blush/10 transition-colors">
                      <td className="py-3.5 px-4 text-brand-mauve font-mono text-[11px] whitespace-nowrap">
                        {formatDate(log.createdAt)}
                      </td>

                      <td className="py-3.5 px-4 font-medium text-brand-plum">
                        {log.userName || "System"}
                      </td>

                      <td className="py-3.5 px-4">
                        <Badge
                          variant={
                            isPaymentAction
                              ? "gold"
                              : isSecurityAction
                              ? "plum"
                              : "champagne"
                          }
                          className="text-[10px]"
                        >
                          {log.action}
                        </Badge>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-semibold text-brand-plum">
                        {log.entity} {log.entityId && `#${log.entityId}`}
                      </td>

                      <td className="py-3.5 px-4 text-brand-plum/90 leading-relaxed">
                        {log.details || "—"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

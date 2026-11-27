import React from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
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
  ShieldAlert,
  ArrowLeft,
  ExternalLink,
} from "lucide-react";
import AdminNav from "./AdminNav";

export const metadata = {
  title: "Admin Console | Belle'Mi",
  description: "Executive control panel for Belle'Mi women's store.",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login?callbackUrl=/admin");
  }

  if (session.role !== "ADMIN") {
    redirect("/unauthorized");
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col md:flex-row text-neutral-900">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-neutral-200 flex flex-col shrink-0">
        {/* Brand Header */}
        <div className="p-6 border-b border-neutral-100">
          <Link href="/admin" className="block">
            <span className="font-serif text-2xl font-normal tracking-wide text-neutral-900 block">
              Belle&apos;Mi
            </span>
            <span className="text-[10px] uppercase tracking-[0.25em] text-neutral-400 font-medium block mt-1.5">
              ADMIN CMS PORTAL
            </span>
          </Link>
          <p className="text-[11px] text-neutral-400 mt-3 truncate">
            {session.name} ({session.email})
          </p>
        </div>

        {/* Client Nav Links with active route highlighting */}
        <div className="flex-1 overflow-y-auto px-3 py-5">
          <AdminNav />
        </div>

        {/* Bottom Store Link */}
        <div className="p-4 border-t border-neutral-100 bg-neutral-50/70">
          <Link
            href="/"
            className="flex items-center justify-between text-xs font-medium text-neutral-700 hover:text-black transition-colors"
          >
            <span className="flex items-center gap-2">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Store</span>
            </span>
            <ExternalLink className="h-3 w-3 text-neutral-400" />
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-x-hidden min-h-screen bg-[#FAFAFA]">
        {children}
      </main>
    </div>
  );
}

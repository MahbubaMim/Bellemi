"use client";

import React from "react";
import { usePathname } from "next/navigation";

/**
 * Renders the public storefront shell (announcement bar, header, footer,
 * cart drawer, cookie banner) ONLY on customer-facing pages.
 * The /admin panel is a fully separate, standalone interface.
 */
export function PublicChrome({
  top,
  bottom,
  children,
}: {
  top: React.ReactNode;
  bottom: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "";
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      {top}
      <main id="main-content" className="flex-1">
        {children}
      </main>
      {bottom}
    </>
  );
}

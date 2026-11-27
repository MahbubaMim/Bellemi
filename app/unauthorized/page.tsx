import React from "react";
import Link from "next/link";
import { ShieldAlert, ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center py-16 px-4 bg-brand-ivory">
      <div className="max-w-md w-full bg-white/95 p-8 sm:p-10 rounded-3xl shadow-luxury border border-brand-rose/30 text-center space-y-5">
        <div className="h-16 w-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="h-8 w-8" />
        </div>

        <h1 className="font-serif text-3xl text-brand-plum">
          Access Restricted
        </h1>

        <p className="text-xs sm:text-sm text-brand-mauve leading-relaxed">
          You do not hold administrative privileges required to view this private portal section.
        </p>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/">
            <Button variant="outline" size="md" className="w-full text-xs">
              <Home className="h-3.5 w-3.5 mr-1" />
              <span>Store Home</span>
            </Button>
          </Link>
          <Link href="/account">
            <Button variant="primary" size="md" className="w-full text-xs">
              <ArrowLeft className="h-3.5 w-3.5 mr-1" />
              <span>Customer Account</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { MessageCircle, Phone } from "lucide-react";

export const WhatsAppFloatingButton: React.FC = () => {
  const [whatsappNumber, setWhatsappNumber] = useState("01748950109");

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.settings?.SHOP_WHATSAPP) {
          setWhatsappNumber(data.settings.SHOP_WHATSAPP);
        }
      })
      .catch(() => {});
  }, []);

  const rawDigits = whatsappNumber.replace(/[^0-9]/g, "");
  const cleanDigits = rawDigits.startsWith("01") ? `88${rawDigits}` : rawDigits;
  const whatsappUrl = `https://wa.me/${cleanDigits || "8801748950109"}?text=${encodeURIComponent(
    "Hello Belle'Mi! I would like to inquire about a product."
  )}`;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noreferrer"
        aria-label={`Chat on WhatsApp (${whatsappNumber})`}
        title={`Chat on WhatsApp: ${whatsappNumber}`}
        className="group flex items-center gap-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white pl-3.5 pr-4 py-2.5 shadow-luxury border border-emerald-500/40 transition-all duration-300 hover:scale-105"
      >
        <div className="relative flex items-center justify-center">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-60" />
          <MessageCircle className="relative h-5 w-5 fill-current" />
        </div>
        <div className="flex flex-col text-left leading-tight">
          <span className="text-[9px] uppercase tracking-wider font-semibold text-emerald-100">
            WhatsApp Chat
          </span>
          <span className="text-xs font-bold tracking-wide">
            {whatsappNumber}
          </span>
        </div>
      </a>
    </div>
  );
};

import { NextResponse } from "next/server";
import { dataStore } from "@/lib/dataStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const allSettings = dataStore.getSettings();
  const publicSettings = {
    SHOP_PHONE: allSettings.SHOP_PHONE || "01748950109",
    SHOP_WHATSAPP: allSettings.SHOP_WHATSAPP || "01748950109",
    SHOP_EMAIL: allSettings.SHOP_EMAIL || "support@bellemi.com",
    SHOP_ADDRESS: allSettings.SHOP_ADDRESS || "Dhaka, Bangladesh",
    FREE_DELIVERY_MIN: allSettings.FREE_DELIVERY_MIN || "3000",
    INSIDE_DHAKA_FEE: allSettings.INSIDE_DHAKA_FEE || "70",
    OUTSIDE_DHAKA_FEE: allSettings.OUTSIDE_DHAKA_FEE || "130",
  };
  return NextResponse.json({ settings: publicSettings });
}

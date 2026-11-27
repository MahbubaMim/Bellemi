import { NextResponse } from "next/server";
import { dataStore } from "@/lib/dataStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const products = dataStore.getAllProducts();
  return NextResponse.json({ products, total: products.length });
}


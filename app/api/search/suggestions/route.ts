import { NextResponse } from "next/server";
import { dataStore } from "@/lib/dataStore";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim().toLowerCase();

  if (!q || q.length < 2) {
    return NextResponse.json({ suggestions: [] });
  }

  const allProducts = dataStore.getAllProducts();
  const matches = allProducts.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q) ||
      p.material.toLowerCase().includes(q) ||
      (q.includes("leather") && p.isGenuineLeather)
  ).slice(0, 5);

  const formatted = matches.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    categoryName: p.categoryName,
    price: p.discountPrice || p.price,
    image: p.image,
    isGenuineLeather: p.isGenuineLeather,
  }));

  return NextResponse.json({ suggestions: formatted });
}

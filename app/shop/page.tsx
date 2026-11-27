import React, { Suspense } from "react";
import { Metadata } from "next";
import { CatalogView } from "@/components/catalog/CatalogView";
import { filterAndSortProducts, SortOption } from "@/lib/products";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The Complete Collection | Belle'Mi Collection",
  description: "Browse our entire archive of 100% genuine leather handbags, cashmere knitwear, artisanal sarees, and handcrafted accessories.",
  openGraph: {
    title: "All Curated Creations | Belle'Mi",
    description: "Handcrafted genuine leather bags and bespoke women's fashion in Bangladesh.",
    images: [{ url: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=80", alt: "Belle'Mi Collection" }],
  },
};

interface ShopPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const resolvedSearchParams = await searchParams;

  const filterResult = filterAndSortProducts({
    ...resolvedSearchParams,
  });

  const currentSort = (resolvedSearchParams.sort as SortOption) || "featured";

  return (
    <Suspense fallback={<div className="container mx-auto px-6 py-20 text-center text-xs text-brand-mauve">Opening collection...</div>}>
      <CatalogView
        title="All Curated Creations"
        subtitle="Explore our complete collection of genuine leather satchels, fine knits, and pointelle dresses."
        bannerImage="/images/products/scarlet-cardigan-photocard-full.jpg"
        breadcrumbs={[{ label: "Collection Catalog" }]}
        filterResult={filterResult}
        currentSort={currentSort}
      />
    </Suspense>
  );
}

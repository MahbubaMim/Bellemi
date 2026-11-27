import React, { Suspense } from "react";
import { CatalogView } from "@/components/catalog/CatalogView";
import { filterAndSortProducts, SortOption } from "@/lib/products";

export const dynamic = "force-dynamic";

interface SearchPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const resolvedSearchParams = await searchParams;
  const q = (resolvedSearchParams.q as string) || "";

  const filterResult = filterAndSortProducts({
    ...resolvedSearchParams,
  });

  const currentSort = (resolvedSearchParams.sort as SortOption) || "featured";

  const title = q ? `Search Results for "${q}"` : "Search Our Collection";
  const subtitle = q
    ? `Discovered ${filterResult.total} piece${filterResult.total !== 1 ? "s" : ""} matching your inquiry.`
    : "Enter terms like 'pure leather', 'saree', or 'cashmere' to search our collection.";

  return (
    <Suspense fallback={<div className="container mx-auto px-6 py-20 text-center text-xs text-brand-mauve">Searching clothing &amp; accessories catalog...</div>}>
      <CatalogView
        title={title}
        subtitle={subtitle}
        breadcrumbs={[{ label: "Search" }, ...(q ? [{ label: `"${q}"` }] : [])]}
        filterResult={filterResult}
        currentSort={currentSort}
        searchQuery={q}
      />
    </Suspense>
  );
}

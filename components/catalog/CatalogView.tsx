"use client";

import React, { useState, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Image from "next/image";
import {
  SlidersHorizontal,
  X,
  ChevronDown,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Search,
  Filter
} from "lucide-react";
import { ProductCard } from "@/components/home/ProductCard";
import { Breadcrumbs, BreadcrumbItem } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatPrice } from "@/lib/utils";
import { FilterResult, SortOption } from "@/lib/products";
import { SampleProduct } from "@/lib/sampleProducts";

interface CatalogViewProps {
  title: string;
  subtitle?: string;
  bannerImage?: string;
  breadcrumbs: BreadcrumbItem[];
  filterResult: FilterResult;
  currentSort: SortOption;
  categorySlug?: string;
  subCategorySlug?: string;
  searchQuery?: string;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  title,
  subtitle,
  bannerImage,
  breadcrumbs,
  filterResult,
  currentSort,
  categorySlug,
  subCategorySlug,
  searchQuery,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [minPriceInput, setMinPriceInput] = useState(searchParams.get("minPrice") || "");
  const [maxPriceInput, setMaxPriceInput] = useState(searchParams.get("maxPrice") || "");

  // Update query params helper
  const updateQuery = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === null || value === "") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("page"); // Reset page on filter/sort change

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  const handleSortChange = (newSort: string) => {
    updateQuery("sort", newSort === "featured" ? null : newSort);
  };

  const clearAllFilters = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("q", searchQuery);
    setMinPriceInput("");
    setMaxPriceInput("");
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  // Active filters list
  const activeFilters: { label: string; key: string }[] = [];
  if (searchParams.get("genuineLeatherOnly") === "true") {
    activeFilters.push({ label: "100% Genuine Leather", key: "genuineLeatherOnly" });
  }
  if (searchParams.get("onSale") === "true") {
    activeFilters.push({ label: "On Sale", key: "onSale" });
  }
  if (searchParams.get("material")) {
    activeFilters.push({ label: `Material: ${searchParams.get("material")}`, key: "material" });
  }
  if (searchParams.get("size")) {
    activeFilters.push({ label: `Size: ${searchParams.get("size")}`, key: "size" });
  }
  if (searchParams.get("color")) {
    activeFilters.push({ label: `Color: ${searchParams.get("color")}`, key: "color" });
  }
  if (searchParams.get("minPrice") || searchParams.get("maxPrice")) {
    const min = searchParams.get("minPrice") || "0";
    const max = searchParams.get("maxPrice") || "+";
    activeFilters.push({ label: `Price: ৳${min} - ৳${max}`, key: "price" });
  }

  const removeFilter = (key: string) => {
    if (key === "price") {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("minPrice");
      params.delete("maxPrice");
      setMinPriceInput("");
      setMaxPriceInput("");
      startTransition(() => {
        router.push(`${pathname}?${params.toString()}`);
      });
    } else {
      updateQuery(key, null);
    }
  };

  // Filter Sidebar Content (shared between desktop sidebar & mobile drawer)
  const FilterContent = (
    <div className="space-y-6 text-xs text-brand-plum">
      {/* Genuine Leather Checkbox */}
      <div className="p-3.5 rounded-2xl bg-amber-950 text-amber-100 border border-amber-900/60 shadow-2xs">
        <label className="flex items-center gap-2 cursor-pointer font-medium">
          <input
            type="checkbox"
            checked={searchParams.get("genuineLeatherOnly") === "true"}
            onChange={(e) =>
              updateQuery("genuineLeatherOnly", e.target.checked ? "true" : null)
            }
            className="h-4 w-4 rounded border-amber-600 text-amber-800 focus:ring-amber-500 cursor-pointer"
          />
          <ShieldCheck className="h-4 w-4 text-amber-400" />
          <span>100% Genuine Leather Only</span>
        </label>
      </div>

      {/* On Sale Checkbox */}
      <div className="p-3.5 rounded-2xl bg-white border border-brand-rose/25 shadow-2xs">
        <label className="flex items-center gap-2 cursor-pointer font-medium text-rose-700">
          <input
            type="checkbox"
            checked={searchParams.get("onSale") === "true"}
            onChange={(e) => updateQuery("onSale", e.target.checked ? "true" : null)}
            className="h-4 w-4 rounded border-rose-300 text-rose-600 focus:ring-rose-400 cursor-pointer"
          />
          <Sparkles className="h-4 w-4 text-rose-500" />
          <span>Discounted / On Sale Only</span>
        </label>
      </div>

      {/* Price Range Filter */}
      <div className="bg-white p-4 rounded-2xl border border-brand-rose/25 space-y-3">
        <span className="font-serif text-sm font-medium text-brand-plum block">
          Price Range (BDT ৳)
        </span>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min ৳"
            value={minPriceInput}
            onChange={(e) => setMinPriceInput(e.target.value)}
            className="w-1/2 px-2.5 py-1.5 rounded-xl border border-brand-rose/30 bg-brand-ivory text-xs text-brand-plum focus:border-brand-champagne focus:outline-none"
          />
          <span className="text-brand-mauve">-</span>
          <input
            type="number"
            placeholder="Max ৳"
            value={maxPriceInput}
            onChange={(e) => setMaxPriceInput(e.target.value)}
            className="w-1/2 px-2.5 py-1.5 rounded-xl border border-brand-rose/30 bg-brand-ivory text-xs text-brand-plum focus:border-brand-champagne focus:outline-none"
          />
        </div>
        <Button
          onClick={() => {
            const params = new URLSearchParams(searchParams.toString());
            if (minPriceInput) params.set("minPrice", minPriceInput);
            else params.delete("minPrice");
            if (maxPriceInput) params.set("maxPrice", maxPriceInput);
            else params.delete("maxPrice");
            params.delete("page");
            startTransition(() => {
              router.push(`${pathname}?${params.toString()}`);
            });
          }}
          variant="outline"
          size="sm"
          className="w-full text-[11px] py-1"
        >
          Apply Price
        </Button>
      </div>

      {/* Material Filter */}
      {filterResult.availableMaterials.length > 0 && (
        <div className="bg-white p-4 rounded-2xl border border-brand-rose/25 space-y-2">
          <span className="font-serif text-sm font-medium text-brand-plum block">
            Material
          </span>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {filterResult.availableMaterials.map((mat) => {
              const isSelected = searchParams.get("material") === mat;
              return (
                <label
                  key={mat}
                  className="flex items-center justify-between text-xs cursor-pointer hover:text-brand-rose"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="material"
                      checked={isSelected}
                      onChange={() => updateQuery("material", isSelected ? null : mat)}
                      onClick={() => {
                        if (isSelected) updateQuery("material", null);
                      }}
                      className="text-brand-plum cursor-pointer"
                    />
                    <span>{mat}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Size Filter */}
      {filterResult.availableSizes.length > 0 && (
        <div className="bg-white p-4 rounded-2xl border border-brand-rose/25 space-y-2">
          <span className="font-serif text-sm font-medium text-brand-plum block">
            Size
          </span>
          <div className="flex flex-wrap gap-1.5">
            {filterResult.availableSizes.map((s) => {
              const isSelected = searchParams.get("size") === s;
              return (
                <button
                  key={s}
                  onClick={() => updateQuery("size", isSelected ? null : s)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${isSelected
                    ? "bg-brand-plum text-brand-ivory border-brand-plum"
                    : "bg-white border-brand-rose/30 text-brand-plum hover:bg-brand-blush/40"
                    }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Color Filter */}
      {filterResult.availableColors.length > 0 && (
        <div className="bg-white p-4 rounded-2xl border border-brand-rose/25 space-y-2">
          <span className="font-serif text-sm font-medium text-brand-plum block">
            Color Palette
          </span>
          <div className="flex flex-wrap gap-2 pt-1">
            {filterResult.availableColors.map((c) => {
              const isSelected = searchParams.get("color") === c.name;
              return (
                <button
                  key={c.name}
                  onClick={() => updateQuery("color", isSelected ? null : c.name)}
                  title={c.name}
                  className={`h-7 w-7 rounded-full border-2 transition-transform ${isSelected
                    ? "border-brand-plum scale-110 shadow-xs"
                    : "border-white hover:scale-105"
                    }`}
                  style={{ backgroundColor: c.hex }}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Clear All Button */}
      {activeFilters.length > 0 && (
        <button
          onClick={clearAllFilters}
          className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-rose-700 hover:text-rose-900 transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset All Filters</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="py-8 md:py-12 bg-brand-ivory min-h-screen">
      <div className="container mx-auto px-6 lg:px-12">
        {/* Breadcrumbs */}
        <Breadcrumbs items={breadcrumbs} className="mb-6" />

        {/* Category Editorial Banner */}
        {bannerImage && (
          <div className="relative rounded-3xl overflow-hidden h-44 sm:h-56 mb-8 border border-brand-rose/20 shadow-soft">
            <Image
              src={bannerImage}
              alt={title}
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-brand-plum/85 via-brand-plum/50 to-transparent p-6 sm:p-10 flex flex-col justify-center text-white">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-brand-champagne">
                Belle&apos;Mi Clothing &amp; Leather Collection
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl text-white mt-1">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs sm:text-sm text-brand-blush/90 max-w-lg mt-1 line-clamp-2">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
        )}

        {!bannerImage && (
          <div className="mb-8">
            <span className="text-xs uppercase tracking-widest text-brand-champagne font-semibold block mb-1">
              Curated Catalog
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl text-brand-plum">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs sm:text-sm text-brand-mauve mt-1 max-w-xl">
                {subtitle}
              </p>
            )}
          </div>
        )}

        {/* Toolbar: Filter Toggle on Mobile, Count, and Sort Dropdown */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-brand-rose/20">
          <div className="flex items-center gap-3">
            {/* Mobile Filter Trigger Button */}
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-brand-rose/30 text-xs font-semibold text-brand-plum shadow-2xs hover:bg-brand-blush"
            >
              <SlidersHorizontal className="h-4 w-4 text-brand-mauve" />
              <span>Filters ({activeFilters.length})</span>
            </button>

            {/* Product Count */}
            <span className="text-xs text-brand-mauve font-medium">
              Showing <strong className="text-brand-plum font-semibold">{filterResult.total}</strong> luxury piece{filterResult.total !== 1 ? "s" : ""}
            </span>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <label htmlFor="sort-select" className="text-xs text-brand-mauve uppercase tracking-wider font-medium">
              Sort By:
            </label>
            <div className="relative">
              <select
                id="sort-select"
                value={currentSort}
                onChange={(e) => handleSortChange(e.target.value)}
                className="appearance-none rounded-xl border border-brand-rose/40 bg-white px-3.5 py-1.5 pr-8 text-xs font-medium text-brand-plum focus:border-brand-champagne focus:outline-none cursor-pointer shadow-2xs"
              >
                <option value="featured">Featured (Default)</option>
                <option value="newest">Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="best-selling">Best Selling</option>
                <option value="rating-desc">Top Rated</option>
                <option value="discount-desc">Discount: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 text-brand-mauve" />
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFilters.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap mb-6">
            <span className="text-xs text-brand-mauve font-medium">Active:</span>
            {activeFilters.map((f) => (
              <span
                key={f.key}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-plum text-brand-ivory text-xs shadow-2xs"
              >
                <span>{f.label}</span>
                <button
                  onClick={() => removeFilter(f.key)}
                  aria-label={`Remove filter ${f.label}`}
                  className="hover:text-rose-300 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            <button
              onClick={clearAllFilters}
              className="text-xs text-rose-600 hover:underline font-semibold ml-2"
            >
              Clear All
            </button>
          </div>
        )}

        {/* Main Content Layout (Sidebar + Product Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Left Sidebar (Takes 3 cols) */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-28">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-brand-rose/20">
              <h3 className="font-serif text-lg font-medium text-brand-plum flex items-center gap-2">
                <Filter className="h-4 w-4 text-brand-champagne" />
                <span>Refine Collection</span>
              </h3>
              {activeFilters.length > 0 && (
                <button
                  onClick={clearAllFilters}
                  className="text-xs text-rose-600 hover:underline"
                >
                  Reset
                </button>
              )}
            </div>
            {FilterContent}
          </aside>

          {/* Product Grid (Takes 9 cols on desktop) */}
          <main className="lg:col-span-9">
            {isPending ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="p-3 bg-white rounded-2xl border border-brand-rose/20 space-y-3">
                    <Skeleton className="aspect-4/5 w-full rounded-xl" />
                    <Skeleton variant="text" className="w-1/2" />
                    <Skeleton variant="text" className="w-3/4" />
                    <Skeleton variant="text" className="w-1/3" />
                  </div>
                ))}
              </div>
            ) : filterResult.products.length === 0 ? (
              <div className="text-center py-24 bg-white/60 rounded-3xl border border-brand-rose/20 p-8">
                <div className="h-16 w-16 rounded-full bg-brand-blush flex items-center justify-center mx-auto text-brand-plum mb-4">
                  <Search className="h-8 w-8 text-brand-mauve" />
                </div>
                <h3 className="font-serif text-2xl font-normal text-brand-plum">
                  No matching pieces found
                </h3>
                <p className="text-xs text-brand-mauve mt-2 max-w-md mx-auto">
                  Try adjusting your price range or clearing active filters to browse our wider collection.
                </p>
                <div className="mt-6">
                  <Button onClick={clearAllFilters} variant="primary" size="sm">
                    <span>Clear All Filters</span>
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filterResult.products.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>

                {/* Pagination */}
                {filterResult.totalPages > 1 && (
                  <div className="mt-12">
                    <Pagination
                      currentPage={filterResult.page}
                      totalPages={filterResult.totalPages}
                      onPageChange={(p) => updateQuery("page", p.toString())}
                    />
                  </div>
                )}
              </>
            )}
          </main>
        </div>

        {/* Mobile Filter Drawer */}
        <Drawer
          isOpen={isMobileFilterOpen}
          onClose={() => setIsMobileFilterOpen(false)}
          title={`Refine (${activeFilters.length} active)`}
          side="left"
        >
          <div className="pb-6">
            {FilterContent}
            <div className="mt-8 pt-4 border-t border-brand-rose/20">
              <Button
                onClick={() => setIsMobileFilterOpen(false)}
                variant="primary"
                size="lg"
                className="w-full text-xs font-semibold uppercase"
              >
                <span>View {filterResult.total} Pieces</span>
              </Button>
            </div>
          </div>
        </Drawer>
      </div>
    </div>
  );
};

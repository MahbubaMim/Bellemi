import React from "react";
import { HeroSlider } from "@/components/home/HeroSlider";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { ProductGridSection } from "@/components/home/ProductGridSection";
import { SeasonalOfferBanner } from "@/components/home/SeasonalOfferBanner";
import { dataStore } from "@/lib/dataStore";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const isShoeOrJewelry = (p: { categorySlug?: string; subCategorySlug?: string; name?: string }) => {
    const cat = (p.categorySlug || "").toLowerCase();
    const subCat = (p.subCategorySlug || "").toLowerCase();
    const name = (p.name || "").toLowerCase();
    return (
      cat === "footwear" ||
      cat === "shoes" ||
      subCat === "jewelry" ||
      subCat === "jewellery" ||
      subCat === "flats-mules" ||
      subCat === "heels-pumps" ||
      subCat === "leather-sandals" ||
      name.includes("mule") ||
      name.includes("heel") ||
      name.includes("shoe") ||
      name.includes("sandal") ||
      name.includes("flat") ||
      name.includes("earring") ||
      name.includes("necklace") ||
      name.includes("bracelet") ||
      name.includes("pendant") ||
      name.includes("jewelry") ||
      name.includes("jewellery")
    );
  };

  const allProducts = dataStore
    .getAllProducts()
    .filter((p) => p.status !== "DRAFT" && !isShoeOrJewelry(p));
  const settings = dataStore.getSettings();

  // Prioritize newly created admin products and featured/demo products on the store homepage
  const customAdminProducts = allProducts.filter(
    (p) => !p.id.startsWith("prod-") || p.id.length > 10 || p.featured
  );
  const demoProducts = allProducts.filter((p) => p.id.startsWith("prod-demo-"));
  const otherProducts = allProducts.filter(
    (p) => !p.id.startsWith("prod-demo-") && !customAdminProducts.includes(p)
  );

  // Deduplicate while preserving priority: Newly created/featured -> Demo -> Other
  const ordered = Array.from(new Set([...customAdminProducts.reverse(), ...demoProducts, ...otherProducts]));

  const newArrivals = ordered.slice(0, 8);
  const bestSellers = [...allProducts]
    .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.soldCount - a.soldCount)
    .slice(0, 8);

  return (
    <div className="flex flex-col">
      {/* 1. Hero Carousel */}
      <HeroSlider />

      {/* 2. Signature Category Grid Showcase */}
      <CategoryShowcase />

      {/* 3. New Arrivals Section */}
      <ProductGridSection
        title="New Seasonal Arrivals"
        badgeText="Autumn & Winter 2026 Drop"
        products={newArrivals}
        viewAllLink="/category/new-arrivals"
        filterCategories={["all", "pure-leather", "winter-collection", "dresses-ethnic-wear"]}
      />

      {/* 4. Seasonal Promo Offer Banner */}
      <SeasonalOfferBanner />

      {/* 5. Best Sellers Section */}
      <ProductGridSection
        title="Most Cherished Best Sellers"
        subtitle="Our most beloved pieces, renowned for impeccable stitching and enduring beauty."
        badgeText="Featured Favorites"
        products={bestSellers}
        viewAllLink="/category/bags"
        filterCategories={["all", "pure-leather", "winter-collection", "dresses-ethnic-wear"]}
      />
    </div>
  );
}

import { z } from "zod";
import { SampleProduct } from "./sampleProducts";
import { dataStore } from "./dataStore";

export const SortOptionSchema = z.enum([
  "featured",
  "newest",
  "price-asc",
  "price-desc",
  "best-selling",
  "rating-desc",
  "discount-desc",
  "name-asc",
]);

export type SortOption = z.infer<typeof SortOptionSchema>;

export const ProductFilterSchema = z.object({
  category: z.string().optional(),
  sub: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  material: z.string().optional(),
  size: z.string().optional(),
  color: z.string().optional(),
  inStock: z.enum(["true", "false"]).optional(),
  onSale: z.enum(["true", "false"]).optional(),
  genuineLeatherOnly: z.enum(["true", "false"]).optional(),
  minRating: z.coerce.number().min(1).max(5).optional(),
  sort: SortOptionSchema.catch("featured"),
  q: z.string().max(100).optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(12),
});

export type ProductFilterParams = z.infer<typeof ProductFilterSchema>;

export interface FilterResult {
  products: SampleProduct[];
  total: number;
  page: number;
  totalPages: number;
  availableMaterials: string[];
  availableSizes: string[];
  availableColors: { name: string; hex: string }[];
  priceRange: { min: number; max: number };
}

export function filterAndSortProducts(rawParams: Record<string, any>): FilterResult {
  // Normalize params
  const normalized: Record<string, any> = {};
  for (const [k, v] of Object.entries(rawParams)) {
    if (Array.isArray(v)) {
      normalized[k] = v[0];
    } else if (v !== undefined) {
      normalized[k] = v;
    }
  }

  const parsed = ProductFilterSchema.safeParse(normalized);
  const params = parsed.success
    ? parsed.data
    : {
        sort: "featured" as const,
        page: 1,
        limit: 12,
      };

  const allProducts = dataStore
    .getAllProducts()
    .filter((p) => p.status !== "DRAFT");
  let list = [...allProducts];

  // 1. Text Search (Sanitized & case-insensitive)
  if (params.q && params.q.trim()) {
    const query = params.q.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.categoryName.toLowerCase().includes(query) ||
        p.material.toLowerCase().includes(query) ||
        (query.includes("leather") && p.isGenuineLeather)
    );
  }

  // 2. Category / Subcategory
  if (params.category && params.category !== "all") {
    if (params.category === "sale") {
      list = list.filter((p) => p.discountPrice && p.discountPrice < p.price);
    } else if (params.category === "new-arrivals") {
      list = list.filter((p) => p.isNew || p.featured);
    } else if (params.category === "pure-leather-bags") {
      list = list.filter((p) => p.isGenuineLeather && p.categorySlug === "bags");
    } else {
      list = list.filter((p) => p.categorySlug === params.category);
    }
  }

  if (params.sub) {
    list = list.filter(
      (p) =>
        p.subCategorySlug === params.sub ||
        (params.sub === "pure-leather-bags" && p.isGenuineLeather)
    );
  }

  // 3. Genuine Leather Filter
  if (params.genuineLeatherOnly === "true") {
    list = list.filter((p) => p.isGenuineLeather);
  }

  // 4. On Sale Only
  if (params.onSale === "true") {
    list = list.filter((p) => p.discountPrice && p.discountPrice < p.price);
  }

  // 5. In Stock Filter
  if (params.inStock === "true") {
    list = list.filter((p) => (p.stock ?? 1) > 0 && p.status !== "SOLD_OUT" && p.status !== "RESERVED");
  }

  // 5b. Price Range
  if (params.minPrice !== undefined) {
    list = list.filter((p) => (p.discountPrice || p.price) >= params.minPrice!);
  }
  if (params.maxPrice !== undefined) {
    list = list.filter((p) => (p.discountPrice || p.price) <= params.maxPrice!);
  }

  // 6. Material Filter
  if (params.material) {
    const matLower = params.material.toLowerCase();
    list = list.filter((p) => p.material.toLowerCase().includes(matLower));
  }

  // 7. Size Filter
  if (params.size) {
    list = list.filter((p) => p.sizes.includes(params.size!));
  }

  // 8. Color Filter
  if (params.color) {
    list = list.filter((p) => p.colors.some((c) => c.name.toLowerCase() === params.color!.toLowerCase()));
  }

  // 9. Rating Filter
  if (params.minRating !== undefined) {
    list = list.filter((p) => p.rating >= params.minRating!);
  }

  // 10. Sorting
  switch (params.sort) {
    case "price-asc":
      list.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
      break;
    case "price-desc":
      list.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
      break;
    case "newest":
      list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
      break;
    case "best-selling":
      list.sort((a, b) => b.soldCount - a.soldCount);
      break;
    case "rating-desc":
      list.sort((a, b) => b.rating - a.rating);
      break;
    case "discount-desc":
      list.sort((a, b) => {
        const discA = a.discountPrice ? a.price - a.discountPrice : 0;
        const discB = b.discountPrice ? b.price - b.discountPrice : 0;
        return discB - discA;
      });
      break;
    case "name-asc":
      list.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "featured":
    default:
      list.sort((a, b) => {
        const aDemo = a.id.startsWith("prod-demo-") ? 1 : 0;
        const bDemo = b.id.startsWith("prod-demo-") ? 1 : 0;
        if (aDemo !== bDemo) return bDemo - aDemo;
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
      break;
  }

  // Available metadata for filters
  const materialsSet = new Set<string>();
  const sizesSet = new Set<string>();
  const colorMap = new Map<string, string>();
  let minP = Infinity;
  let maxP = -Infinity;

  allProducts.forEach((p) => {
    const curP = p.discountPrice || p.price;
    if (curP < minP) minP = curP;
    if (curP > maxP) maxP = curP;

    // Extract core materials
    if (p.isGenuineLeather) materialsSet.add("Genuine Leather");
    if (p.material.toLowerCase().includes("cashmere")) materialsSet.add("Cashmere");
    if (p.material.toLowerCase().includes("wool")) materialsSet.add("Merino Wool");
    if (p.material.toLowerCase().includes("silk")) materialsSet.add("Pure Silk");
    if (p.material.toLowerCase().includes("linen")) materialsSet.add("Linen");
    if (p.material.toLowerCase().includes("cotton")) materialsSet.add("Organic Cotton");
    if (p.material.toLowerCase().includes("gold")) materialsSet.add("18K Gold Plated");

    p.sizes.forEach((s) => sizesSet.add(s));
    p.colors.forEach((c) => colorMap.set(c.name, c.hex));
  });

  const total = list.length;
  const page = params.page || 1;
  const limit = params.limit || 12;
  const totalPages = Math.ceil(total / limit) || 1;
  const paginated = list.slice((page - 1) * limit, page * limit);

  return {
    products: paginated,
    total,
    page,
    totalPages,
    availableMaterials: Array.from(materialsSet),
    availableSizes: Array.from(sizesSet),
    availableColors: Array.from(colorMap.entries()).map(([name, hex]) => ({ name, hex })),
    priceRange: { min: minP === Infinity ? 0 : minP, max: maxP === -Infinity ? 20000 : maxP },
  };
}

export function getProductBySlug(slug: string): SampleProduct | null {
  return dataStore.getProductBySlug(slug) || null;
}

export function getRelatedProducts(product: SampleProduct, limit = 4): SampleProduct[] {
  return dataStore
    .getAllProducts()
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.categorySlug === product.categorySlug || p.isGenuineLeather === product.isGenuineLeather)
    )
    .slice(0, limit);
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminSession } from "@/lib/adminAuth";
import { dataStore } from "@/lib/dataStore";

const productSchema = z.object({
  name: z.string().trim().min(3, "Product name must be at least 3 characters"),
  slug: z.string().trim().min(3),
  description: z.string().min(10),
  price: z.number().min(1),
  discountPrice: z.number().optional().nullable(),
  categorySlug: z.string(),
  categoryName: z.string(),
  subCategorySlug: z.string().optional().nullable(),
  subCategoryName: z.string().optional().nullable(),
  material: z.string().min(2),
  isGenuineLeather: z.boolean().default(false),
  featured: z.boolean().default(false),
  image: z.string().refine((val) => val.startsWith("http://") || val.startsWith("https://") || val.startsWith("/"), {
    message: "Valid primary image URL or path starting with / is required",
  }),
  images: z
    .array(
      z.string().refine((val) => val.startsWith("http://") || val.startsWith("https://") || val.startsWith("/"), {
        message: "Valid image URL or path starting with / is required",
      })
    )
    .min(1, "At least one image is required"),
  sizes: z.array(z.string()).min(1, "At least one size is required"),
  colors: z.array(z.object({ name: z.string(), hex: z.string() })).default([]),
  stock: z.number().int().min(0).default(1),
  status: z.enum(["ACTIVE", "SOLD_OUT", "RESERVED", "DRAFT"]).default("ACTIVE"),
  sku: z.string().optional(),
  isUniquePiece: z.boolean().default(true),
  customSpecs: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
});

export async function GET() {
  const { errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  const products = dataStore.getAllProducts();
  return NextResponse.json({ products, total: products.length });
}

export async function POST(request: Request) {
  const { errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const result = productSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid product data." },
        { status: 400 }
      );
    }

    const data = result.data;
    const newProduct = dataStore.createProduct({
      name: data.name,
      slug: data.slug,
      description: data.description,
      price: data.price,
      discountPrice: data.discountPrice || undefined,
      categorySlug: data.categorySlug,
      categoryName: data.categoryName,
      subCategorySlug: data.subCategorySlug || undefined,
      material: data.material,
      isGenuineLeather: data.isGenuineLeather,
      featured: data.featured,
      image: data.image,
      images: data.images,
      sizes: data.sizes,
      colors: data.colors,
      stock: data.stock,
      status: data.status,
      sku: data.sku,
      isUniquePiece: data.isUniquePiece,
      customSpecs: data.customSpecs,
      rating: 5.0,
      reviewCount: 0,
      soldCount: 0,
      isNew: true,
    });

    return NextResponse.json({ success: true, product: newProduct }, { status: 201 });
  } catch (err) {
    console.error("Create product error:", err);
    return NextResponse.json({ error: "Failed to create product." }, { status: 500 });
  }
}

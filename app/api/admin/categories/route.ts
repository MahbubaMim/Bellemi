import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminSession } from "@/lib/adminAuth";
import { dataStore } from "@/lib/dataStore";

const categorySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  slug: z.string().trim().min(2),
  description: z.string().optional(),
  image: z.string().url().optional().or(z.literal("")),
  parentId: z.string().optional(),
  subcategories: z.array(z.object({
    name: z.string(),
    slug: z.string(),
    badge: z.string().optional(),
    isFeatured: z.boolean().optional(),
  })).optional(),
});

export async function GET() {
  const { errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  const categories = dataStore.getCategories();
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const { errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const result = categorySchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid category data." },
        { status: 400 }
      );
    }

    const data = result.data;

    // Check if adding subcategory to existing parent
    if (data.parentId) {
      const categories = dataStore.getCategories();
      const parent = categories.find((c) => c.id === data.parentId);
      if (parent) {
        if (!parent.subcategories) parent.subcategories = [];
        parent.subcategories.push({
          name: data.name,
          slug: data.slug,
        });
        dataStore.updateCategory(parent.id, { subcategories: parent.subcategories });
        return NextResponse.json({ success: true, category: parent }, { status: 201 });
      }
    }

    const newCat = dataStore.addCategory({
      name: data.name,
      slug: data.slug,
      description: data.description,
      image: data.image || undefined,
      subcategories: data.subcategories || [],
    });

    return NextResponse.json({ success: true, category: newCat }, { status: 201 });
  } catch (err) {
    console.error("Create category error:", err);
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
  }
}

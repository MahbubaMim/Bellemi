import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminSession } from "@/lib/adminAuth";
import { dataStore } from "@/lib/dataStore";

const reorderSchema = z.object({
  orderedIds: z.array(z.string()).min(1),
});

export async function POST(request: Request) {
  const { errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const result = reorderSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid reorder array." }, { status: 400 });
    }

    const reordered = dataStore.reorderCategories(result.data.orderedIds);
    return NextResponse.json({ success: true, categories: reordered });
  } catch (err) {
    console.error("Reorder error:", err);
    return NextResponse.json({ error: "Failed to reorder categories." }, { status: 500 });
  }
}

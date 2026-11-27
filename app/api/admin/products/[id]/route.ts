import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/adminAuth";
import { dataStore } from "@/lib/dataStore";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  try {
    const body = await request.json();
    const updated = dataStore.updateProduct(id, body);

    if (!updated) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, product: updated });
  } catch (err) {
    console.error("Product update error:", err);
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  try {
    const success = dataStore.deleteProduct(id);
    if (!success) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Product deleted." });
  } catch (err) {
    console.error("Product delete error:", err);
    return NextResponse.json({ error: "Failed to delete product." }, { status: 500 });
  }
}

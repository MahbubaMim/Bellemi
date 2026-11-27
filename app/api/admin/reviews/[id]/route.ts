import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminSession } from "@/lib/adminAuth";
import { dataStore } from "@/lib/dataStore";

const moderationSchema = z.object({
  approved: z.boolean(),
});

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  try {
    const body = await request.json();
    const result = moderationSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid approval flag." }, { status: 400 });
    }

    const updated = dataStore.moderateReview(id, result.data.approved, session!.name);
    if (!updated) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, review: updated });
  } catch (err) {
    console.error("Review moderation error:", err);
    return NextResponse.json({ error: "Failed to moderate review." }, { status: 500 });
  }
}

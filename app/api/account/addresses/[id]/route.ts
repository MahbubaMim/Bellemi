import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { dataStore } from "@/lib/dataStore";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  try {
    const body = await request.json();
    const updated = dataStore.updateAddress(id, body);

    try {
      if (body.isDefault) {
        await prisma.address.updateMany({
          where: { userId: session.userId },
          data: { isDefault: false },
        });
      }
      await prisma.address.update({
        where: { id },
        data: body,
      });
    } catch {
      // Prisma fallback
    }

    return NextResponse.json({ success: true, address: updated });
  } catch (err) {
    console.error("Address update error:", err);
    return NextResponse.json({ error: "Failed to update address." }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  try {
    dataStore.deleteAddress(id);
    try {
      await prisma.address.delete({ where: { id } });
    } catch {
      // Prisma fallback
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Address delete error:", err);
    return NextResponse.json({ error: "Failed to delete address." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { dataStore } from "@/lib/dataStore";

const addressSchema = z.object({
  name: z.string().trim().min(2, "Recipient name is required").max(60),
  phone: z.string().trim().min(11, "Phone number must be at least 11 digits").max(15),
  addressLine: z.string().trim().min(5, "Delivery address is required").max(200),
  city: z.string().trim().min(2).max(50),
  district: z.string().trim().min(2).max(50),
  postalCode: z.string().max(10).optional(),
  isDefault: z.boolean().default(false),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let addresses: any[] = [];
  try {
    addresses = await prisma.address.findMany({
      where: { userId: session.userId },
      orderBy: { isDefault: "desc" },
    });
  } catch {
    addresses = dataStore.getAddressesByUserId(session.userId);
  }

  return NextResponse.json({ addresses });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const result = addressSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid address details." },
        { status: 400 }
      );
    }

    const data = result.data;
    const newAddress = dataStore.addAddress({
      userId: session.userId,
      name: data.name,
      phone: data.phone,
      addressLine: data.addressLine,
      city: data.city,
      district: data.district,
      postalCode: data.postalCode || undefined,
      isDefault: data.isDefault,
    });

    try {
      if (data.isDefault) {
        await prisma.address.updateMany({
          where: { userId: session.userId },
          data: { isDefault: false },
        });
      }
      await prisma.address.create({
        data: {
          id: newAddress.id,
          userId: session.userId,
          name: data.name,
          phone: data.phone,
          addressLine: data.addressLine,
          city: data.city,
          district: data.district,
          postalCode: data.postalCode || null,
          isDefault: data.isDefault,
        },
      });
    } catch {
      // Prisma fallback
    }

    return NextResponse.json({ success: true, address: newAddress }, { status: 201 });
  } catch (err) {
    console.error("Address creation error:", err);
    return NextResponse.json({ error: "Failed to save address." }, { status: 500 });
  }
}

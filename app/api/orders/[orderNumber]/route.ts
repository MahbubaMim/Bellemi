import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { dataStore } from "@/lib/dataStore";
import prisma from "@/lib/prisma";
import { rateLimit } from "@/lib/rateLimit";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await params;
    const ip = request.headers.get("x-forwarded-for") || "anonymous";
    const limiter = rateLimit(`order-track:${ip}`, { limit: 20, windowMs: 60 * 1000 });

    if (!limiter.success) {
      return NextResponse.json(
        { error: "Too many tracking lookups. Please wait a minute." },
        { status: 429 }
      );
    }

    const { searchParams } = new URL(request.url);
    const verifyIdentifier = (searchParams.get("verify") || "").trim().toLowerCase();

    // 1. Find in dataStore
    let order = dataStore.getOrderByNumber(orderNumber);

    // 2. Fallback to Prisma
    if (!order) {
      try {
        order = (await prisma.order.findUnique({
          where: { orderNumber: orderNumber.toUpperCase() },
          include: { items: true, payments: true },
        })) as any;
      } catch {
        // Prisma fallback
      }
    }

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    // Security Verification: If not logged-in admin, verify patron ownership or phone/email identifier
    const session = await getSession();
    const isAdmin = session?.role === "ADMIN";
    const isOwner = session && order.userId && session.userId === order.userId;

    if (!isAdmin && !isOwner) {
      // If verifying as guest, check if phone or email matches
      if (!verifyIdentifier) {
        return NextResponse.json(
          { error: "Verification required. Please provide your phone number or email." },
          { status: 403 }
        );
      }

      const phoneMatch = order.shippingPhone && order.shippingPhone.includes(verifyIdentifier);
      const emailMatch =
        (order.guestEmail && order.guestEmail.toLowerCase() === verifyIdentifier) ||
        (session?.email && session.email.toLowerCase() === verifyIdentifier);

      if (!phoneMatch && !emailMatch) {
        return NextResponse.json(
          { error: "The provided phone number or email does not match this order." },
          { status: 403 }
        );
      }
    }

    // Return sanitized tracking details
    return NextResponse.json({
      success: true,
      order: {
        orderNumber: order.orderNumber,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        discount: order.discount,
        total: order.total,
        shippingName: order.shippingName,
        shippingAddress: order.shippingAddress,
        shippingCity: order.shippingCity,
        shippingDistrict: order.shippingDistrict,
        paymentMethod: order.payment?.method || (order as any).payments?.[0]?.method || "BKASH",
        items: order.items.map((i: any) => ({
          productName: i.productName,
          variantTitle: i.variantTitle || "Standard",
          price: i.price,
          quantity: i.quantity,
          total: i.total,
        })),
      },
    });
  } catch (err) {
    console.error("Order tracking error:", err);
    return NextResponse.json(
      { error: "Unable to retrieve order details." },
      { status: 500 }
    );
  }
}

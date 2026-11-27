import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { rateLimit } from "@/lib/rateLimit";
import { dataStore } from "@/lib/dataStore";

const checkoutItemSchema = z.object({
  productId: z.string(),
  size: z.string().optional(),
  color: z.string().optional(),
  quantity: z.number().int().min(1).max(20),
});

const checkoutSchema = z.object({
  shippingName: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  shippingPhone: z.string().trim().min(11, "Phone number must be at least 11 digits").max(15),
  shippingAddress: z.string().trim().min(5, "Delivery address is required").max(300),
  shippingCity: z.string().trim().min(2).max(50),
  shippingDistrict: z.string().trim().min(2).max(50),
  deliveryArea: z.enum(["inside_dhaka", "outside_dhaka"]),
  paymentMethod: z.enum(["BKASH", "NAGAD", "ROCKET", "BANK_TRANSFER", "CASH_ON_DELIVERY"]),
  customerNotes: z.string().max(500).optional(),
  couponCode: z.string().optional(),
  guestEmail: z.string().email().optional().or(z.literal("")),
  items: z.array(checkoutItemSchema).min(1, "Your cart is empty"),
});

const FREE_DELIVERY_THRESHOLD = 3000;

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "anonymous";
    const limiter = rateLimit(`checkout:${ip}`, { limit: 10, windowMs: 15 * 60 * 1000 });

    if (!limiter.success) {
      return NextResponse.json(
        { error: "Too many order requests. Please wait before attempting again." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const result = checkoutSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid checkout details." },
        { status: 400 }
      );
    }

    const data = result.data;
    const session = await getSession();

    // 1. Calculate subtotal strictly on the SERVER (prevent price tampering)
    let calculatedSubtotal = 0;
    const verifiedOrderItems = [];

    for (const item of data.items) {
      // Find authoritative product details from live dataStore
      const product = dataStore.getProductById(item.productId);

      if (!product) {
        return NextResponse.json(
          { error: `Product ID ${item.productId} was not found in catalog.` },
          { status: 400 }
        );
      }

      const authoritativePrice = product.discountPrice || product.price;
      const itemTotal = authoritativePrice * item.quantity;
      calculatedSubtotal += itemTotal;

      verifiedOrderItems.push({
        productId: product.id,
        productName: product.name,
        variantTitle: [item.size, item.color].filter(Boolean).join(" / ") || "Standard",
        price: authoritativePrice,
        quantity: item.quantity,
        total: itemTotal,
      });
    }

    // 2. Calculate Delivery Fee on the SERVER
    const isFreeDelivery = calculatedSubtotal >= FREE_DELIVERY_THRESHOLD;
    const deliveryFee = isFreeDelivery
      ? 0
      : data.deliveryArea === "inside_dhaka"
      ? 70
      : 130;

    // 3. Calculate Discount strictly on the SERVER
    let discount = 0;
    const cleanCoupon = data.couponCode?.trim().toUpperCase();

    if (cleanCoupon === "BELLEMI10") {
      discount = Math.round(calculatedSubtotal * 0.1);
    } else if (cleanCoupon === "WELCOME500" && calculatedSubtotal >= 4000) {
      discount = 500;
    } else if (cleanCoupon === "LEATHERLUXE" && calculatedSubtotal >= 6000) {
      discount = Math.min(Math.round(calculatedSubtotal * 0.15), 2000);
    }

    const grandTotal = Math.max(0, calculatedSubtotal - discount + deliveryFee);

    // 4. Generate unique luxury Order Reference (e.g. BM-2026-89412)
    const randomCode = Math.floor(10000 + Math.random() * 90000);
    const orderNumber = `BM-2026-${randomCode}`;

    // 5. Determine initial statuses
    const orderStatus = "PENDING";
    const paymentStatus =
      data.paymentMethod === "CASH_ON_DELIVERY" ? "COD_PENDING" : "UNPAID";

    // 6. Record order in Database and dataStore
    dataStore.createOrder({
      id: `ord-${Date.now()}`,
      orderNumber,
      userId: session?.userId || null,
      guestEmail: data.guestEmail || session?.email || null,
      guestPhone: data.shippingPhone,
      orderStatus: orderStatus as any,
      paymentStatus: paymentStatus as any,
      subtotal: calculatedSubtotal,
      deliveryFee,
      discount,
      total: grandTotal,
      shippingName: data.shippingName,
      shippingPhone: data.shippingPhone,
      shippingAddress: data.shippingAddress,
      shippingCity: data.shippingCity,
      shippingDistrict: data.shippingDistrict,
      customerNotes: data.customerNotes || undefined,
      items: verifiedOrderItems,
      payment: {
        id: `pay-${Date.now()}`,
        orderId: `ord-${Date.now()}`,
        method: data.paymentMethod as any,
        amountDue: grandTotal,
        status: paymentStatus as any,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    try {
      await prisma.order.create({
        data: {
          orderNumber,
          userId: session?.userId || null,
          guestEmail: data.guestEmail || session?.email || null,
          guestPhone: data.shippingPhone,
          orderStatus: orderStatus as any,
          paymentStatus: paymentStatus as any,
          subtotal: calculatedSubtotal,
          deliveryFee,
          discount,
          total: grandTotal,
          shippingName: data.shippingName,
          shippingPhone: data.shippingPhone,
          shippingAddress: data.shippingAddress,
          shippingCity: data.shippingCity,
          shippingDistrict: data.shippingDistrict,
          customerNotes: data.customerNotes || null,
          items: {
            create: verifiedOrderItems.map((oi) => ({
              productId: oi.productId,
              productName: oi.productName,
              variantTitle: oi.variantTitle,
              price: oi.price,
              quantity: oi.quantity,
              total: oi.total,
            })),
          },
          payments: {
            create: {
              method: data.paymentMethod as any,
              amountDue: grandTotal,
            },
          },
        },
      });
    } catch (dbErr) {
      // Fallback allows order creation response to proceed gracefully via dataStore
    }

    return NextResponse.json({
      success: true,
      orderNumber,
      total: grandTotal,
      subtotal: calculatedSubtotal,
      deliveryFee,
      discount,
      paymentMethod: data.paymentMethod,
      orderStatus,
      paymentStatus,
    });
  } catch (err) {
    console.error("Checkout server error:", err);
    return NextResponse.json(
      { error: "An error occurred while creating your order. Please try again." },
      { status: 500 }
    );
  }
}

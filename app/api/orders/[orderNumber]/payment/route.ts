import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { rateLimit } from "@/lib/rateLimit";

const paymentSubmissionSchema = z.object({
  trxId: z
    .string()
    .trim()
    .min(6, "Transaction ID must be at least 6 characters")
    .max(40, "Transaction ID is too long")
    .toUpperCase(),
  senderNumber: z
    .string()
    .trim()
    .min(11, "Sender mobile number must be at least 11 digits")
    .max(15),
  method: z.enum(["BKASH", "NAGAD", "ROCKET", "BANK_TRANSFER"]),
  screenshotUrl: z.string().url().optional().or(z.literal("")),
  note: z.string().max(300).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await params;
    const ip = request.headers.get("x-forwarded-for") || "anonymous";

    // Rate limit payment submissions to prevent spam
    const limiter = rateLimit(`payment:${ip}`, { limit: 5, windowMs: 15 * 60 * 1000 });
    if (!limiter.success) {
      return NextResponse.json(
        { error: "Too many payment submission attempts. Please wait 15 minutes." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const result = paymentSubmissionSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid payment details." },
        { status: 400 }
      );
    }

    const { trxId, senderNumber, method, screenshotUrl, note } = result.data;

    // 1. Submit via dataStore
    const { dataStore } = await import("@/lib/dataStore");
    const dsResult = dataStore.submitPayment(orderNumber, {
      trxId,
      senderNumber,
      method,
      note,
      screenshotUrl,
    });

    if (!dsResult.success) {
      return NextResponse.json({ error: dsResult.error }, { status: 409 });
    }

    // 2. Also try Prisma if database is connected
    try {
      const existingPayment = await prisma.payment.findUnique({
        where: { trxId },
      });

      if (!existingPayment) {
        const order = await prisma.order.findUnique({
          where: { orderNumber },
        });

        if (order) {
          await prisma.payment.create({
            data: {
              orderId: order.id,
              method,
              amountDue: order.total,
              amountReceived: order.total,
              trxId,
              senderNumber,
              screenshotUrl: screenshotUrl || null,
              note: note || null,
            },
          });

          await prisma.order.update({
            where: { id: order.id },
            data: { paymentStatus: "PAYMENT_SUBMITTED" },
          });
        }
      }
    } catch {
      // Prisma offline fallback handled via dataStore
    }

    return NextResponse.json({
      success: true,
      message:
        "Payment details submitted successfully. Our support team will verify your payment and dispatch your order.",
      paymentStatus: "PAYMENT_SUBMITTED",
      trxId,
    });
  } catch (err) {
    console.error("Payment submission error:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred while recording your payment." },
      { status: 500 }
    );
  }
}

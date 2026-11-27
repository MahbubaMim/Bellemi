import { NextResponse } from "next/server";
import { z } from "zod";
import { rateLimit } from "@/lib/rateLimit";
import { sanitizeText } from "@/lib/security";
import { dataStore } from "@/lib/dataStore";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Please provide a valid email address").toLowerCase(),
  phone: z.string().trim().optional(),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters").max(150),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
  // Honeypot field for bot detection (must be empty from legitimate human users)
  website: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "anonymous";
    const limiter = rateLimit(`contact:${ip}`, { limit: 5, windowMs: 10 * 60 * 1000 });

    if (!limiter.success) {
      return NextResponse.json(
        { error: "Too many messages sent. Please wait 10 minutes before contacting us again." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const result = contactSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid contact form submission." },
        { status: 400 }
      );
    }

    const { name, email, phone, subject, message, website } = result.data;

    // Honeypot spam defense: bots fill in invisible 'website' field
    if (website && website.trim().length > 0) {
      // Deceptive success response to trap and drop spam bots without alerting them
      return NextResponse.json({
        success: true,
        message: "Thank you for reaching out to Belle'Mi. Your message has been received.",
      });
    }

    const sanitizedName = sanitizeText(name);
    const sanitizedSubject = sanitizeText(subject);
    const sanitizedMessage = sanitizeText(message);
    const sanitizedPhone = phone ? sanitizeText(phone) : "";

    // Record inquiry in audit trail / store store
    dataStore.logAudit({
      userId: "contact-inquiry",
      userName: sanitizedName,
      action: "CONTACT_MESSAGE_RECEIVED",
      entity: "Inquiry",
      entityId: email,
      details: `Subject: "${sanitizedSubject}" | Phone: ${sanitizedPhone || "N/A"} | Snippet: ${sanitizedMessage.slice(0, 100)}`,
    });

    return NextResponse.json({
      success: true,
      message: "Thank you for reaching out to Belle'Mi customer support. We will respond within 24 hours.",
    });
  } catch (err) {
    console.error("Contact submission error:", err);
    return NextResponse.json(
      { error: "We were unable to deliver your message. Please try again shortly." },
      { status: 500 }
    );
  }
}

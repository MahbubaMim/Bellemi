import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { verifyAdminSession } from "@/lib/adminAuth";
import { validateSecureFileUpload } from "@/lib/security";
import { dataStore } from "@/lib/dataStore";

export async function POST(request: Request) {
  const { session, errorResponse } = await verifyAdminSession();
  if (errorResponse) return errorResponse;

  try {
    const formData = await request.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      const singleFile = formData.get("file") as File | null;
      if (singleFile) {
        files.push(singleFile);
      } else {
        return NextResponse.json({ error: "No image files provided." }, { status: 400 });
      }
    }

    if (files.length > 10) {
      return NextResponse.json(
        { error: "Maximum 10 images can be uploaded at a time." },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "images", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const uploadedUrls: string[] = [];

    for (const file of files) {
      // Validate security constraints (MIME whitelist, extension, 5MB limit)
      const check = validateSecureFileUpload({
        mimeType: file.type,
        sizeBytes: file.size,
        fileName: file.name,
      });

      if (!check.isValid) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }

      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const safeBase = file.name
        .replace(/\.[^/.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9-_]/g, "-")
        .slice(0, 40);
      const uniqueName = `${safeBase}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${ext}`;
      const filePath = path.join(uploadDir, uniqueName);

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      await writeFile(filePath, buffer);

      uploadedUrls.push(`/images/uploads/${uniqueName}`);
    }

    dataStore.logAudit({
      userName: session?.name || "Admin",
      action: "PRODUCT_IMAGES_UPLOADED",
      entity: "Media",
      details: `Uploaded ${uploadedUrls.length} product image(s): ${uploadedUrls.join(", ")}`,
    });

    return NextResponse.json({
      success: true,
      urls: uploadedUrls,
      url: uploadedUrls[0],
    });
  } catch (err) {
    console.error("Admin image upload error:", err);
    return NextResponse.json(
      { error: "Failed to upload product image(s)." },
      { status: 500 }
    );
  }
}


import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import SiteSettings from "@/models/SiteSettings";
import { requireAuth } from "@/lib/api-helpers";
import { uploadImageToCloudinary } from "@/lib/cloudinary";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

export async function POST(req) {
  const { errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const settings = await SiteSettings.findOne({ key: "default" }).lean();
    const maxMb = settings?.maxReviewImageSizeMb || 5;
    const maxBytes = maxMb * 1024 * 1024;

    const formData = await req.formData();
    const files = formData.getAll("files").filter(Boolean);
    const singleFile = formData.get("file");
    if (singleFile && files.length === 0) files.push(singleFile);

    if (files.length === 0) {
      return NextResponse.json({ error: "No image files provided." }, { status: 400 });
    }
    if (files.length > 5) {
      return NextResponse.json(
        { error: "You can upload up to 5 images per review." },
        { status: 400 }
      );
    }

    const uploadedImages = [];
    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        return NextResponse.json(
          { error: `Unsupported file type (${file.type}). Allowed: JPG, JPEG, PNG, WebP.` },
          { status: 400 }
        );
      }
      if (file.size > maxBytes) {
        return NextResponse.json(
          { error: `Each image must be ${maxMb}MB or smaller.` },
          { status: 400 }
        );
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const base64 = `data:${file.type};base64,${buffer.toString("base64")}`;
      const uploaded = await uploadImageToCloudinary(base64, "atelier-noir/reviews");
      uploadedImages.push({
        url: uploaded.url,
        publicId: uploaded.publicId,
        altText: file.name?.replace(/\.[^/.]+$/, "") || "Customer review photo",
      });
    }

    return NextResponse.json({ images: uploadedImages }, { status: 201 });
  } catch (error) {
    console.error("POST /api/reviews/upload error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to upload review images." },
      { status: 500 }
    );
  }
}

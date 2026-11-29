import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import GalleryImage from "@/models/GalleryImage";
import GalleryCategory from "@/models/GalleryCategory";
import SiteSettings from "@/models/SiteSettings";

export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const categorySlug = searchParams.get("category");
    const featured = searchParams.get("featured");
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(48, Math.max(1, Number(searchParams.get("limit")) || 24));

    const categoriesDocs = await GalleryCategory.find({ isActive: true })
      .sort({ displayOrder: 1, name: 1 })
      .lean();

    const activeCategoryIds = categoriesDocs.map((c) => c._id);

    const filter = { status: "PUBLISHED" };
    if (featured === "true") {
      filter.isFeatured = true;
    }

    if (categorySlug && categorySlug !== "ALL") {
      const matched = categoriesDocs.find(
        (c) => c.slug.toUpperCase() === categorySlug.toUpperCase()
      );
      if (matched) {
        filter.categoryId = matched._id;
      } else {
        return NextResponse.json({
          images: [],
          categories: categoriesDocs.map((c) => ({ ...c, id: c._id.toString() })),
          total: 0,
          page,
          totalPages: 1,
        });
      }
    } else {
      // Only show images with no category or an active category
      filter.$or = [{ categoryId: null }, { categoryId: { $in: activeCategoryIds } }];
    }

    const [imageDocs, total, settingsDoc] = await Promise.all([
      GalleryImage.find(filter)
        .populate("categoryId", "name slug")
        .sort({ isFeatured: -1, displayOrder: 1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      GalleryImage.countDocuments(filter),
      SiteSettings.findOne({ key: "default" })
        .select("galleryTitle gallerySubtitle")
        .lean(),
    ]);

    const images = imageDocs.map((img) => ({
      ...JSON.parse(JSON.stringify(img)),
      id: img._id.toString(),
      category: img.categoryId
        ? { id: img.categoryId._id.toString(), name: img.categoryId.name, slug: img.categoryId.slug }
        : null,
    }));

    const categories = categoriesDocs.map((c) => ({
      ...JSON.parse(JSON.stringify(c)),
      id: c._id.toString(),
    }));

    return NextResponse.json({
      images,
      categories,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      settings: {
        galleryTitle: settingsDoc?.galleryTitle || "The Atelier Lookbook",
        gallerySubtitle:
          settingsDoc?.gallerySubtitle ||
          "Editorial monographs, seasonal campaigns, and silhouettes worn by our private clientele.",
      },
    });
  } catch (error) {
    console.error("GET /api/gallery error:", error);
    return NextResponse.json({ error: "Failed to load gallery." }, { status: 500 });
  }
}

"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import ImageLightbox from "@/components/ui/ImageLightbox";

export default function GalleryPage() {
  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [settings, setSettings] = useState({
    galleryTitle: "The Atelier Lookbook",
    gallerySubtitle:
      "Editorial monographs, seasonal campaigns, and silhouettes worn by our private clientele.",
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams({
      category: activeCategory,
      page: String(page),
      limit: "24",
    });

    fetch(`/api/gallery?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setImages(data.images || []);
        setCategories(data.categories || []);
        setTotalPages(data.totalPages || 1);
        if (data.settings) setSettings(data.settings);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeCategory, page]);

  const lightboxPayload = images.map((img) => ({
    url: img.imageUrl,
    altText: img.altText || img.title,
    title: img.title,
    description: img.description,
    categoryName: img.category?.name || "",
  }));

  return (
    <div className="min-h-screen bg-[#F5F1E9]">
      {/* Editorial Header */}
      <section className="border-b border-[#E5E1DA] bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#777777]">
            ATELIER NOIR &middot; Visual Archive
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-[#111111] sm:text-5xl lg:text-6xl">
            {settings.galleryTitle}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#777777] sm:text-base">
            {settings.gallerySubtitle}
          </p>

          {/* Dynamic Admin-Managed Category Filter Strip */}
          <div className="no-scrollbar mt-9 flex items-center justify-start gap-2.5 overflow-x-auto pb-1 sm:justify-center">
            <button
              type="button"
              onClick={() => {
                setActiveCategory("ALL");
                setPage(1);
              }}
              className={`shrink-0 rounded-sm px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition ${
                activeCategory === "ALL"
                  ? "bg-[#111111] text-white"
                  : "border border-[#E5E1DA] bg-[#F5F1E9]/50 text-[#171717] hover:border-[#111111]"
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                type="button"
                key={cat.id}
                onClick={() => {
                  setActiveCategory(cat.slug);
                  setPage(1);
                }}
                className={`shrink-0 rounded-sm px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition ${
                  activeCategory === cat.slug
                    ? "bg-[#111111] text-white"
                    : "border border-[#E5E1DA] bg-[#F5F1E9]/50 text-[#171717] hover:border-[#111111]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Masonry Grid */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, idx) => (
              <div
                key={idx}
                className="aspect-[4/5] animate-pulse rounded-sm border border-[#E5E1DA] bg-white"
              />
            ))}
          </div>
        ) : images.length === 0 ? (
          <div className="border border-dashed border-[#E5E1DA] bg-white px-6 py-20 text-center">
            <p className="font-display text-2xl font-medium text-[#111111]">
              No Lookbook Entries Yet
            </p>
            <p className="mt-2 text-sm text-[#777777]">
              Curated campaign photography and client looks will appear here once published.
            </p>
          </div>
        ) : (
          <div className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
            {images.map((img, idx) => (
              <figure
                key={img.id}
                onClick={() => setLightboxIndex(idx)}
                className="group relative cursor-pointer break-inside-avoid overflow-hidden rounded-sm border border-[#E5E1DA] bg-white transition-colors duration-300 hover:border-[#111111]/50"
              >
                <div className="relative overflow-hidden bg-[#EAE5DC]">
                  <img
                    src={img.imageUrl}
                    alt={img.altText || img.title || "Atelier Noir Lookbook"}
                    loading="lazy"
                    className="w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />

                  {img.isFeatured && (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-sm bg-[#111111]/90 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.16em] text-[#F5F1E9]">
                      <Sparkles className="h-3 w-3" /> Featured
                    </span>
                  )}
                </div>

                {(img.title || img.description || img.category?.name) && (
                  <figcaption className="border-t border-[#E5E1DA]/70 p-4">
                    {img.category?.name && (
                      <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#777777]">
                        {img.category.name}
                      </p>
                    )}
                    {img.title && (
                      <h2 className="mt-1 font-display text-xl font-medium text-[#111111]">
                        {img.title}
                      </h2>
                    )}
                    {img.description && (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#777777]">
                        {img.description}
                      </p>
                    )}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-4">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <span className="tabular-nums text-xs uppercase tracking-[0.14em] text-[#777777]">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </section>

      <ImageLightbox
        images={lightboxPayload}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(-1)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}

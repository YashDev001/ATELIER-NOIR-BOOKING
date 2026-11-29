"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Star, Upload, X, ShieldCheck, ThumbsUp, Camera } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import ImageLightbox from "@/components/ui/ImageLightbox";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const MAX_FILES = 5;
const MAX_MB = 5;

export default function ProductReviewsSection({ productId, productName }) {
  const { data: session } = useSession();

  const [reviews, setReviews] = useState([]);
  const [total, setTotal] = useState(0);
  const [avgRating, setAvgRating] = useState(0);
  const [distribution, setDistribution] = useState({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
  const [eligibility, setEligibility] = useState({
    signedIn: false,
    alreadyReviewed: false,
    hasPurchased: false,
    eligibleOrderId: null,
    existingReviewStatus: null,
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Review form state
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [galleryConsent, setGalleryConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formMsg, setFormMsg] = useState("");
  const [formError, setFormError] = useState("");

  // Lightbox state
  const [lightboxImages, setLightboxImages] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  const loadReviews = async (targetPage = 1) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/reviews?productId=${productId}&page=${targetPage}&limit=6`);
      if (res.ok) {
        const data = await res.json();
        setReviews(data.reviews || []);
        setTotal(data.total || 0);
        setAvgRating(data.avgRating || 0);
        setDistribution(data.distribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
        setTotalPages(data.totalPages || 1);
        setEligibility(data.userEligibility || {});
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) loadReviews(page);
  }, [productId, page]);

  const handleFileSelect = (e) => {
    setFormError("");
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const valid = [];
    for (const f of files) {
      if (!ALLOWED_TYPES.has(f.type)) {
        setFormError("Only JPG, JPEG, PNG, and WebP images are supported.");
        continue;
      }
      if (f.size > MAX_MB * 1024 * 1024) {
        setFormError(`Each image must be ${MAX_MB}MB or smaller.`);
        continue;
      }
      valid.push({
        file: f,
        previewUrl: URL.createObjectURL(f),
      });
    }

    setSelectedFiles((prev) => [...prev, ...valid].slice(0, MAX_FILES));
    e.target.value = "";
  };

  const removeSelectedFile = (idx) => {
    setSelectedFiles((prev) => {
      const target = prev[idx];
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormMsg("");

    if (!comment.trim()) {
      setFormError("Please write your review before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      let uploadedImages = [];
      if (selectedFiles.length > 0) {
        const fd = new FormData();
        selectedFiles.forEach((item) => fd.append("files", item.file));
        const upRes = await fetch("/api/reviews/upload", { method: "POST", body: fd });
        const upData = await upRes.json();
        if (!upRes.ok) {
          throw new Error(upData.error || "Image upload failed.");
        }
        uploadedImages = upData.images || [];
      }

      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          orderId: eligibility.eligibleOrderId || null,
          rating,
          title,
          comment,
          images: uploadedImages,
          galleryConsent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not submit review.");
      }

      selectedFiles.forEach((f) => URL.revokeObjectURL(f.previewUrl));
      setSelectedFiles([]);
      setTitle("");
      setComment("");
      setGalleryConsent(false);
      setFormMsg(data.message || "Review submitted for moderation.");
      loadReviews(1);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleHelpful = async (reviewId) => {
    if (!session?.user) {
      window.location.href = "/login";
      return;
    }
    const res = await fetch(`/api/reviews/${reviewId}/helpful`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, helpfulCount: data.helpfulCount } : r))
      );
    }
  };

  const allCustomerPhotos = reviews.flatMap((r) =>
    (r.images || []).map((img) => ({
      ...img,
      title: r.title || productName,
      description: `Reviewed by ${r.user?.name || "Client"}`,
    }))
  );

  return (
    <section className="mt-16 border-t border-[#E5E1DA] pt-14">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#777777]">
            Verified Impressions
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#111111]">
            Client Reviews
          </h2>
        </div>
        {total > 0 && (
          <p className="tabular-nums text-xs uppercase tracking-[0.14em] text-[#777777]">
            {avgRating} / 5.0 &middot; {total} Approved Review{total === 1 ? "" : "s"}
          </p>
        )}
      </div>

      {/* Rating Summary + Customer Photo Strip */}
      <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-sm border border-[#E5E1DA] bg-white p-6 lg:col-span-5">
          <div className="flex items-center gap-4 border-b border-[#E5E1DA] pb-5">
            <span className="tabular-nums font-display text-5xl font-semibold text-[#111111]">
              {total > 0 ? avgRating : "—"}
            </span>
            <div>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${
                      s <= Math.round(avgRating)
                        ? "fill-[#111111] text-[#111111]"
                        : "text-[#E5E1DA]"
                    }`}
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-[#777777]">
                Based on {total} published client review{total === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = distribution[star] || 0;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-3 text-xs">
                  <span className="w-10 tabular-nums text-[#171717]">{star} ★</span>
                  <div className="h-1.5 flex-1 overflow-hidden bg-[#F5F1E9]">
                    <div className="h-full bg-[#111111]" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-8 text-right tabular-nums text-[#777777]">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Customer Photo Gallery Strip */}
        <div className="rounded-sm border border-[#E5E1DA] bg-white p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#111111]">
              <Camera className="h-4 w-4" /> Client Photography
            </h3>
            <span className="tabular-nums text-xs text-[#777777]">
              {allCustomerPhotos.length} photo{allCustomerPhotos.length === 1 ? "" : "s"}
            </span>
          </div>
          {allCustomerPhotos.length === 0 ? (
            <div className="flex h-36 items-center justify-center border border-dashed border-[#E5E1DA] bg-[#F5F1E9]/40 text-xs text-[#777777]">
              No customer photos uploaded yet. Share your look below.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {allCustomerPhotos.slice(0, 10).map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setLightboxImages(allCustomerPhotos);
                    setLightboxIndex(idx);
                  }}
                  className="group relative aspect-square overflow-hidden rounded-sm border border-[#E5E1DA] bg-[#F5F1E9]"
                >
                  <img
                    src={img.url}
                    alt={img.altText || "Customer photo"}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Reviews List + Submission Form */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {loading ? (
            <p className="text-xs uppercase tracking-[0.14em] text-[#777777]">
              Loading reviews...
            </p>
          ) : reviews.length === 0 ? (
            <div className="border border-dashed border-[#E5E1DA] bg-white p-10 text-center text-sm text-[#777777]">
              No approved reviews yet. Be the first to share your impression.
            </div>
          ) : (
            reviews.map((r) => (
              <article
                key={r.id}
                className="rounded-sm border border-[#E5E1DA] bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex gap-0.5">
                      {[...Array(r.rating)].map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-[#111111] text-[#111111]" />
                      ))}
                    </div>
                    {r.isVerifiedPurchase && (
                      <span className="inline-flex items-center gap-1 rounded-sm border border-[#E5E1DA] bg-[#F5F1E9] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#111111]">
                        <ShieldCheck className="h-3 w-3" /> Verified Purchase
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-[#777777]">
                    {new Date(r.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>

                {r.title && (
                  <h4 className="mt-3 font-display text-xl font-medium text-[#111111]">
                    {r.title}
                  </h4>
                )}
                <p className="mt-1.5 text-sm leading-relaxed text-[#171717]">{r.comment}</p>

                {r.images?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {r.images.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setLightboxImages(
                            r.images.map((item) => ({
                              ...item,
                              title: r.title || productName,
                              description: `By ${r.user?.name || "Verified Client"}`,
                            }))
                          );
                          setLightboxIndex(idx);
                        }}
                        className="h-20 w-20 overflow-hidden rounded-sm border border-[#E5E1DA] bg-[#F5F1E9]"
                      >
                        <img
                          src={img.url}
                          alt={img.altText || "Review photo"}
                          loading="lazy"
                          className="h-full w-full object-cover transition hover:scale-105"
                        />
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-[#E5E1DA]/70 pt-3">
                  <span className="text-xs font-medium text-[#777777]">
                    &mdash; {r.user?.name || "Atelier Client"}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleHelpful(r.id)}
                    className="inline-flex items-center gap-1.5 text-xs text-[#777777] transition hover:text-[#111111]"
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    Helpful ({r.helpfulCount || 0})
                  </button>
                </div>
              </article>
            ))
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 text-xs">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="tabular-nums text-[#777777]">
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
        </div>

        {/* Review Submission Panel */}
        <div className="rounded-sm border border-[#E5E1DA] bg-white p-6 lg:col-span-5">
          <h3 className="font-display text-2xl font-semibold text-[#111111]">
            Write a Review
          </h3>

          {!session?.user ? (
            <p className="mt-3 text-sm text-[#777777]">
              Please{" "}
              <a
                href="/login"
                className="font-medium text-[#111111] underline underline-offset-4"
              >
                sign in
              </a>{" "}
              to share your review and upload styling photos.
            </p>
          ) : eligibility.alreadyReviewed ? (
            <div className="mt-4 border border-[#E5E1DA] bg-[#F5F1E9]/60 p-4 text-xs text-[#171717]">
              You have already submitted a review for this piece (Status:{" "}
              <strong>{eligibility.existingReviewStatus || "PENDING"}</strong>).
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="flex items-center justify-between text-xs text-[#777777]">
                <span>Posting as {session.user.name}</span>
                {eligibility.hasPurchased && (
                  <span className="inline-flex items-center gap-1 font-medium text-[#065F46]">
                    <ShieldCheck className="h-3.5 w-3.5" /> Verified Buyer
                  </span>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]">
                  Rating
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      type="button"
                      key={num}
                      onClick={() => setRating(num)}
                      className="p-0.5"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          num <= rating
                            ? "fill-[#111111] text-[#111111]"
                            : "text-[#E5E1DA]"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]">
                  Review Title
                </label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Headline (e.g. Architectural drape & weight)"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]">
                  Review Description
                </label>
                <Textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your thoughts on fit, fabric, and finish..."
                  required
                />
              </div>

              {/* Multi-Image Upload */}
              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]">
                  Photos (Optional, up to {MAX_FILES} &middot; JPG/PNG/WebP, max {MAX_MB}MB)
                </label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-dashed border-[#E5E1DA] bg-[#F5F1E9]/40 px-4 py-3 text-xs font-medium text-[#171717] transition hover:border-[#111111]">
                  <Upload className="h-4 w-4" />
                  <span>Select Photos</span>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>

                {selectedFiles.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {selectedFiles.map((item, idx) => (
                      <div
                        key={idx}
                        className="relative h-16 w-16 overflow-hidden rounded-sm border border-[#E5E1DA]"
                      >
                        <img
                          src={item.previewUrl}
                          alt="Preview"
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeSelectedFile(idx)}
                          aria-label="Remove image"
                          className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#111111]/80 text-white hover:bg-[#111111]"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {selectedFiles.length > 0 && (
                <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#777777]">
                  <input
                    type="checkbox"
                    checked={galleryConsent}
                    onChange={(e) => setGalleryConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded-sm accent-[#111111]"
                  />
                  <span>
                    I consent to ATELIER NOIR featuring my photos in the public Lookbook Gallery.
                  </span>
                </label>
              )}

              {formError && (
                <div className="border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]">
                  {formError}
                </div>
              )}
              {formMsg && (
                <div className="border border-[#D1FAE5] bg-[#ECFDF5] px-3 py-2 text-xs text-[#065F46]">
                  {formMsg}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Uploading & Submitting..." : "Submit Review"}
              </Button>
            </form>
          )}
        </div>
      </div>

      <ImageLightbox
        images={lightboxImages}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(-1)}
        onChangeIndex={setLightboxIndex}
      />
    </section>
  );
}

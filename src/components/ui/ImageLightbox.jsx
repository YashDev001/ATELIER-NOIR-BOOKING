"use client";

import { useEffect } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

export default function ImageLightbox({ images = [], activeIndex = 0, onClose, onChangeIndex }) {
  const isOpen = images.length > 0 && activeIndex !== null && activeIndex >= 0;

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose?.();
      if (e.key === "ArrowLeft") {
        onChangeIndex?.((activeIndex - 1 + images.length) % images.length);
      }
      if (e.key === "ArrowRight") {
        onChangeIndex?.((activeIndex + 1) % images.length);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, activeIndex, images.length, onClose, onChangeIndex]);

  if (!isOpen) return null;

  const current = images[activeIndex] || images[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#111111]/95 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close lightbox"
        className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white transition hover:bg-white hover:text-[#111111]"
      >
        <X className="h-5 w-5" />
      </button>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex?.((activeIndex - 1 + images.length) % images.length);
            }}
            aria-label="Previous image"
            className="absolute left-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white transition hover:bg-white hover:text-[#111111]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex?.((activeIndex + 1) % images.length);
            }}
            aria-label="Next image"
            className="absolute right-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white transition hover:bg-white hover:text-[#111111]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      <div
        className="relative flex max-h-[88vh] max-w-5xl flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={current.url || current.imageUrl}
          alt={current.altText || current.title || "Gallery image"}
          className="max-h-[75vh] w-auto max-w-full rounded-sm object-contain shadow-2xl"
        />

        {(current.title || current.description || current.categoryName || images.length > 1) && (
          <div className="mt-4 flex w-full max-w-2xl flex-col items-center text-center text-[#F5F1E9]">
            {current.categoryName && (
              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#E5E1DA]/70">
                {current.categoryName}
              </span>
            )}
            {current.title && (
              <p className="mt-1 font-display text-xl font-medium text-white">
                {current.title}
              </p>
            )}
            {current.description && (
              <p className="mt-1 text-xs text-[#E5E1DA]/80">{current.description}</p>
            )}
            {images.length > 1 && (
              <p className="mt-2 tabular-nums text-[11px] uppercase tracking-[0.16em] text-[#E5E1DA]/60">
                {activeIndex + 1} / {images.length}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

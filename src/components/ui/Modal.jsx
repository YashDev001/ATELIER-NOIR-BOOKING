"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

export function Modal({ open, onClose, title, subtitle, children, maxWidth = "max-w-lg" }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/55 p-4 backdrop-blur-sm">
      <div
        className={`relative flex w-full ${maxWidth} max-h-[90vh] flex-col overflow-hidden rounded-sm border border-[#E5E1DA] bg-white shadow-xl`}
      >
        <div className="flex items-center justify-between border-b border-[#E5E1DA] px-6 py-4">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#111111]">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-[#777777]">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-sm p-1.5 text-[#777777] transition hover:bg-[#F5F1E9] hover:text-[#111111] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#111111]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

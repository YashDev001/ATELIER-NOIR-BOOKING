"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";

const SIZE_CHART_IN = [
  { size: "XS", chest: "34-36", waist: "28-30", length: "26.5" },
  { size: "S", chest: "36-38", waist: "30-32", length: "27.5" },
  { size: "M", chest: "38-40", waist: "32-34", length: "28.5" },
  { size: "L", chest: "40-42", waist: "34-36", length: "29.5" },
  { size: "XL", chest: "42-44", waist: "36-38", length: "30.5" },
  { size: "XXL", chest: "44-46", waist: "38-40", length: "31.5" },
];

const SIZE_CHART_CM = [
  { size: "XS", chest: "86-91", waist: "71-76", length: "67" },
  { size: "S", chest: "91-97", waist: "76-81", length: "70" },
  { size: "M", chest: "97-102", waist: "81-86", length: "72" },
  { size: "L", chest: "102-107", waist: "86-91", length: "75" },
  { size: "XL", chest: "107-112", waist: "91-97", length: "77" },
  { size: "XXL", chest: "112-117", waist: "97-102", length: "80" },
];

export default function SizeGuideModal({ open, onClose }) {
  const [unit, setUnit] = useState("IN");
  const rows = unit === "IN" ? SIZE_CHART_IN : SIZE_CHART_CM;

  return (
    <Modal open={open} onClose={onClose} title="Atelier Size Guide">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-xs text-neutral-600">
          Garments are tailored for a relaxed contemporary drape.
        </p>
        <div className="flex border border-neutral-300 text-xs">
          <button
            onClick={() => setUnit("IN")}
            className={`px-3 py-1 ${unit === "IN" ? "bg-black text-white" : "bg-white"}`}
          >
            IN
          </button>
          <button
            onClick={() => setUnit("CM")}
            className={`px-3 py-1 ${unit === "CM" ? "bg-black text-white" : "bg-white"}`}
          >
            CM
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-black bg-neutral-50 uppercase tracking-wider">
              <th className="py-2.5 px-3">Size</th>
              <th className="py-2.5 px-3">Chest ({unit.toLowerCase()})</th>
              <th className="py-2.5 px-3">Waist ({unit.toLowerCase()})</th>
              <th className="py-2.5 px-3">Length ({unit.toLowerCase()})</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((r) => (
              <tr key={r.size}>
                <td className="py-2.5 px-3 font-semibold">{r.size}</td>
                <td className="py-2.5 px-3 text-neutral-600">{r.chest}</td>
                <td className="py-2.5 px-3 text-neutral-600">{r.waist}</td>
                <td className="py-2.5 px-3 text-neutral-600">{r.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}

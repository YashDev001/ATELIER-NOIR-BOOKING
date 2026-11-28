import { cn } from "@/lib/utils";

const badgeVariants = {
  default: "bg-[#111827] text-white",
  brand: "bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE]",
  secondary: "bg-[#F3F4F6] text-[#374151] border border-[#E5E7EB]",
  success: "bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]",
  warning: "bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]",
  danger: "bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]",
};

export function Badge({ className, variant = "default", children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        badgeVariants[variant] || badgeVariants.default,
        className
      )}
    >
      {children}
    </span>
  );
}

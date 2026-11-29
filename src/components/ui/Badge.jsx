import { cn } from "@/lib/utils";

const badgeVariants = {
  default: "bg-[#111111] text-white",
  brand: "border border-[#111111] bg-white text-[#111111]",
  secondary: "border border-[#E5E1DA] bg-[#F5F1E9] text-[#171717]",
  success: "border border-[#D1FAE5] bg-[#ECFDF5] text-[#065F46]",
  warning: "border border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]",
  danger: "border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]",
};

export function Badge({ className, variant = "default", children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em]",
        badgeVariants[variant] || badgeVariants.default,
        className
      )}
    >
      {children}
    </span>
  );
}

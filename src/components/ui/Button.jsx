import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-[#111827] text-white shadow-xs hover:bg-[#1F2937]",
        brand: "bg-[#4F46E5] text-white shadow-xs hover:bg-[#4338CA]",
        outline:
          "border border-[#E5E7EB] bg-white text-[#111827] shadow-2xs hover:bg-[#F9FAFB] hover:border-[#D1D5DB]",
        secondary: "bg-[#F3F4F6] text-[#111827] hover:bg-[#E5E7EB]",
        ghost: "text-[#374151] hover:bg-[#F3F4F6] hover:text-[#111827]",
        destructive: "bg-[#DC2626] text-white shadow-xs hover:bg-[#B91C1C]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-12 px-6 text-sm font-semibold",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export function Button({ className, variant, size, ...props }) {
  return (
    <button className={cn(buttonVariants({ variant, size, className }))} {...props} />
  );
}

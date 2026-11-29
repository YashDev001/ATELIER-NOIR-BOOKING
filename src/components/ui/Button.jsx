import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm font-sans text-xs font-medium uppercase tracking-[0.14em] transition-all duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F1E9] disabled:pointer-events-none disabled:opacity-45",
  {
    variants: {
      variant: {
        default: "bg-[#111111] text-white hover:bg-[#292929]",
        brand: "bg-[#111111] text-white hover:bg-[#292929]",
        outline:
          "border border-[#E5E1DA] bg-white text-[#171717] hover:border-[#111111] hover:bg-[#F5F1E9]/60",
        secondary: "bg-[#EFECE4] text-[#171717] hover:bg-[#E5E1DA]",
        ghost: "text-[#171717] hover:bg-[#EFECE4]",
        destructive: "bg-[#B91C1C] text-white hover:bg-[#991B1B]",
      },
      size: {
        default: "h-11 px-5 py-2.5",
        sm: "h-9 px-3.5 text-[11px]",
        lg: "h-12 px-7 text-xs",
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

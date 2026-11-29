import { cn } from "@/lib/utils";

export function Input({ className, ...props }) {
  return (
    <input
      className={cn(
        "flex h-11 w-full rounded-sm border border-[#E5E1DA] bg-white px-3.5 py-2 text-sm text-[#171717] transition-colors placeholder:text-[#777777]/70 focus:border-[#111111] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F5F1E9] disabled:opacity-60",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }) {
  return (
    <textarea
      className={cn(
        "flex min-h-[100px] w-full rounded-sm border border-[#E5E1DA] bg-white px-3.5 py-2.5 text-sm text-[#171717] transition-colors placeholder:text-[#777777]/70 focus:border-[#111111] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F5F1E9] disabled:opacity-60",
        className
      )}
      {...props}
    />
  );
}

export function Select({ className, children, ...props }) {
  return (
    <select
      className={cn(
        "flex h-11 w-full rounded-sm border border-[#E5E1DA] bg-white px-3.5 py-2 text-sm text-[#171717] transition-colors focus:border-[#111111] focus:outline-none",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

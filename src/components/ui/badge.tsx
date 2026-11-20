import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#0D6E5E] focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[#072620] text-white",
        primary:
          "border-transparent bg-[#0D6E5E] text-white",
        lime:
          "border-emerald-300 bg-[#D9F99D] text-[#072620]",
        secondary:
          "border-zinc-200 bg-zinc-100 text-zinc-800",
        destructive:
          "border-rose-200 bg-rose-50 text-rose-700",
        outline:
          "border-zinc-300 bg-white text-zinc-700",
        warga: "border-emerald-200 bg-emerald-50 text-emerald-800",
        petugas: "border-amber-200 bg-amber-50 text-amber-800",
        admin: "border-indigo-200 bg-indigo-50 text-indigo-800",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };

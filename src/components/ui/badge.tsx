import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-slate-900 text-slate-50 hover:bg-slate-900/80",
        secondary:
          "border-transparent bg-slate-100 text-slate-900 hover:bg-slate-100/80",
        destructive:
          "border-rose-300 bg-rose-100 text-rose-800",
        outline: "border-slate-300 text-slate-700",
        warga: "border-emerald-300 bg-emerald-100 text-emerald-800",
        petugas: "border-amber-300 bg-amber-100 text-amber-800",
        admin: "border-indigo-300 bg-indigo-100 text-indigo-800",
        submitted: "border-amber-300 bg-amber-100 text-amber-800",
        verified: "border-blue-300 bg-blue-100 text-blue-800",
        inProgress: "border-indigo-300 bg-indigo-100 text-indigo-800",
        resolved: "border-emerald-300 bg-emerald-100 text-emerald-800",
        rejected: "border-rose-300 bg-rose-100 text-rose-800",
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

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#1B614B] focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[#14362B] text-white",
        primary:
          "border-transparent bg-[#1B614B] text-white",
        lime:
          "border-[#B7CEC3] bg-[#E7EFEA] text-[#14362B]",
        secondary:
          "border-[#D8D6CC] bg-[#F5F4EE] text-[#18201D]",
        destructive:
          "border-[#F5C2C0] bg-[#FDF2F2] text-[#8B2622]",
        outline:
          "border-[#D8D6CC] bg-white text-[#4A5550]",
        warga: "border-[#B7CEC3] bg-[#E7EFEA] text-[#14362B]",
        petugas: "border-[#E3C6A4] bg-[#FDF6EE] text-[#7C4313]",
        admin: "border-[#D8D6CC] bg-[#ECEAE2] text-[#18201D]",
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

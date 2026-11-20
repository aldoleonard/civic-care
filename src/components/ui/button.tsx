import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E5E] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[#072620] text-white hover:bg-[#0B352C]",
        primary:
          "bg-[#0D6E5E] text-white hover:bg-[#095447] active:bg-[#072620]",
        lime:
          "bg-[#D9F99D] text-[#072620] hover:bg-[#BEF264] font-bold",
        emerald:
          "bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800",
        destructive:
          "bg-rose-600 text-white hover:bg-rose-700",
        destructiveOutline:
          "border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 hover:border-rose-300",
        outline:
          "border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100/90 hover:border-zinc-400",
        secondary:
          "bg-zinc-100 text-zinc-900 hover:bg-zinc-200/80",
        ghost: "hover:bg-zinc-200/60 hover:text-zinc-950",
        link: "text-[#0D6E5E] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2.5 text-sm",
        sm: "h-9 px-4 text-xs sm:text-sm",
        lg: "h-12 px-7 text-base",
        xl: "h-14 px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }

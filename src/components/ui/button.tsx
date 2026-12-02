import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full text-sm font-semibold transition-[background-color,border-color,color] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[#1B614B] text-white hover:bg-[#144B3A] active:bg-[#14362B]",
        primary:
          "bg-[#1B614B] text-white hover:bg-[#144B3A] active:bg-[#14362B]",
        pine:
          "bg-[#14362B] text-white hover:bg-[#1B614B] active:bg-[#0D241C]",
        lime:
          "border border-[#D8D6CC] bg-[#E7EFEA] text-[#14362B] hover:bg-[#D5E3DC] font-semibold",
        emerald:
          "bg-[#1B614B] text-white hover:bg-[#144B3A] active:bg-[#14362B]",
        destructive:
          "bg-[#991B1B] text-white hover:bg-[#7F1D1D] active:bg-[#641717]",
        destructiveOutline:
          "border border-[#FCA5A5] bg-white text-[#991B1B] hover:bg-[#FEF2F2]",
        outline:
          "border border-[#D8D6CC] bg-white text-[#18201D] hover:bg-[#ECEAE2] hover:border-[#18201D]/40 active:bg-[#E7EFEA]",
        outlineDark:
          "border border-[#C2CEC8] bg-[#14362B] text-white hover:bg-[#1E493B] hover:border-white",
        secondary:
          "bg-[#ECEAE2] text-[#18201D] hover:bg-[#DEDCD2]",
        ghost:
          "text-[#4A5550] hover:bg-[#ECEAE2] hover:text-[#18201D]",
        link: "text-[#1B614B] underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-11 px-5 py-2 text-sm md:min-h-10 md:px-5",
        sm: "min-h-11 px-4 py-1.5 text-sm md:min-h-9 md:px-3.5 md:text-[13px]",
        lg: "min-h-12 px-6 py-2.5 text-base md:min-h-11 md:px-5 md:text-sm",
        xl: "min-h-13 px-7 py-3 text-base md:min-h-12 md:px-6",
        icon: "h-11 w-11 md:h-10 md:w-10",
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

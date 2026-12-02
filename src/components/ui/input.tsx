import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "squircle-md flex h-12 w-full border border-[#DCE4DF] bg-white px-4 py-2.5 text-sm text-[#18201D] transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[#18201D] placeholder:text-[#4A5550]/75 focus-visible:border-[#1B614B] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#1B614B] disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };

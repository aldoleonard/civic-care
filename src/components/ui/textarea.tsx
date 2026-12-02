import * as React from "react";
import { cn } from "@/lib/utils";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "squircle-md flex min-h-[112px] w-full resize-none border border-[#DCE4DF] bg-white px-4 py-3 text-sm leading-[1.6] text-[#18201D] transition-colors placeholder:text-[#4A5550]/75 focus-visible:border-[#1B614B] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#1B614B] disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea };

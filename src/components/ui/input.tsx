import * as React from "react";
import { cn } from "../../lib/utils";

export interface InputProps extends React.ComponentProps<"input"> {
  hint?: string;
  error?: boolean;
  success?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, hint, error, success, ...props }, ref) => {
    return (
      <div className="w-full">
        <input
          type={type}
          className={cn(
            // 1. Base styles applied to all states
            "flex h-9 w-full rounded-md bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
            
            // 2. Default state styles (moved out of the main string)
            "border border-input focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
            
            // 3. Conditional state styles (these will now successfully override the defaults)
            error && "border-red-500 focus-visible:ring-red-500",
            success && "border-green-500 focus-visible:ring-green-500",
            
            className,
          )}
          ref={ref}
          {...props}
        />
        
        {/* Optional Hint Text */}
        {hint && (
          <p
            className={cn(
              "mt-1.5 text-xs text-gray-500",
              error && "text-red-500",
              success && "text-green-500"
            )}
          >
            {hint}
          </p>
        )}
      </div>
    );
  },
);
Input.displayName = "Input";

export { Input };
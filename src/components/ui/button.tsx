import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-60 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
  {
    variants: {
      variant: {
        default: "bg-brand text-white shadow-xs hover:bg-brand-hover",
        primary: "bg-brand text-white shadow-xs hover:bg-brand-hover",
        destructive: "bg-destructive text-destructive-foreground shadow-xs hover:bg-red-700",
        outline:
          "border border-border bg-surface text-foreground shadow-xs hover:bg-surface-muted hover:border-border-strong",
        secondary:
          "border border-border bg-surface text-foreground shadow-xs hover:bg-surface-muted hover:border-border-strong",
        ghost: "text-foreground hover:bg-surface-muted",
        link: "text-brand underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        md: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-12 px-6 text-sm sm:text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type = "button", ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        data-slot="button"
        data-variant={variant ?? "default"}
        data-size={size ?? "default"}
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...(asChild ? props : { type, ...props })}
      />
    );
  },
);
Button.displayName = "Button";

/**
 * Compatibility helper used by Phase 1 pages for styling Links as buttons.
 */
export function buttonStyles({
  variant = "primary",
  size = "md",
  className = "",
}: {
  variant?: NonNullable<VariantProps<typeof buttonVariants>["variant"]>;
  size?: NonNullable<VariantProps<typeof buttonVariants>["size"]>;
  className?: string;
} = {}) {
  return cn(buttonVariants({ variant, size }), className);
}

export { Button, buttonVariants };

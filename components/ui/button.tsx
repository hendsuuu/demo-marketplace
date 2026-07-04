"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium font-heading transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-on-primary hover:bg-primary-hover shadow-sm hover:shadow-md",
        secondary:
          "bg-surface-2 text-heading hover:bg-surface-2/60 border border-border",
        outline:
          "border border-border bg-transparent text-heading hover:bg-surface-2",
        ghost: "text-heading hover:bg-surface-2",
        destructive: "bg-danger text-white hover:opacity-90 shadow-sm",
        sale: "bg-sale text-white hover:opacity-90 shadow-sm",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-9 px-4 text-sm rounded-pill",
        default: "h-11 px-6 text-sm rounded-pill",
        lg: "h-13 px-8 text-base rounded-pill",
        icon: "h-11 w-11 rounded-pill",
        "icon-sm": "h-9 w-9 rounded-pill",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };

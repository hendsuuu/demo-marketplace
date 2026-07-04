import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-xs font-semibold font-heading transition-colors whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-primary-soft text-primary",
        secondary: "bg-surface-2 text-body",
        sale: "bg-sale text-white",
        success: "bg-[color-mix(in_srgb,var(--success)_16%,transparent)] text-success",
        warning: "bg-[color-mix(in_srgb,var(--warning)_18%,transparent)] text-warning",
        danger: "bg-[color-mix(in_srgb,var(--danger)_14%,transparent)] text-danger",
        info: "bg-[color-mix(in_srgb,var(--info)_14%,transparent)] text-info",
        outline: "border border-border text-body",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };

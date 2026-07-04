import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRating({
  value,
  size = 14,
  className,
  showValue = false,
}: {
  value: number;
  size?: number;
  className?: string;
  showValue?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <span className="inline-flex">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            width={size}
            height={size}
            className={
              i < Math.round(value)
                ? "fill-warning text-warning"
                : "fill-transparent text-border"
            }
          />
        ))}
      </span>
      {showValue && (
        <span className="text-sm font-medium text-heading">{value.toFixed(1)}</span>
      )}
    </span>
  );
}

import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductThumbProps {
  image?: string;
  gradient?: [string, string];
  glyph?: string;
  className?: string;
  glyphClassName?: string;
  alt?: string;
  /** object-fit for the photo; DummyJSON shots are on white, contain looks best */
  fit?: "contain" | "cover";
}

export function ProductThumb({
  image,
  className,
  alt = "",
  fit = "contain",
}: ProductThumbProps) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-white",
        className
      )}
    >
      {image ? (
        <img
          src={image}
          alt={alt}
          loading="lazy"
          className={cn(
            "h-full w-full",
            fit === "contain" ? "object-contain p-[6%]" : "object-cover"
          )}
        />
      ) : (
        <ImageOff className="h-1/3 w-1/3 text-muted" />
      )}
    </div>
  );
}

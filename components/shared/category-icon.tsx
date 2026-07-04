import {
  Smartphone, Shirt, ShoppingBag, Sparkles, Sofa, Dumbbell,
  Watch, UtensilsCrossed, CookingPot, Car, Package, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

// keyed by category color slug (unique per category, see seed.ts)
const MAP: Record<string, LucideIcon> = {
  blue: Smartphone,
  indigo: Shirt,
  pink: ShoppingBag,
  rose: Sparkles,
  amber: Sofa,
  green: Dumbbell,
  violet: Watch,
  orange: UtensilsCrossed,
  cyan: CookingPot,
  slate: Car,
};

export function CategoryIcon({
  color,
  className,
}: {
  color: string;
  className?: string;
}) {
  const Icon = MAP[color] ?? Package;
  return <Icon className={cn("h-5 w-5", className)} />;
}

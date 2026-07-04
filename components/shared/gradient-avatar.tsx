import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";

const PALETTE: [string, string][] = [
  ["#60a5fa", "#2563eb"],
  ["#34d399", "#059669"],
  ["#f472b6", "#db2777"],
  ["#fbbf24", "#d97706"],
  ["#a78bfa", "#7c3aed"],
  ["#22d3ee", "#0891b2"],
  ["#fb923c", "#ea580c"],
];

function hash(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function GradientAvatar({
  seed,
  name,
  className,
}: {
  seed: string;
  name: string;
  className?: string;
}) {
  const [a, b] = PALETTE[hash(seed) % PALETTE.length];
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-pill text-white font-semibold font-heading select-none",
        className
      )}
      style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
    >
      {initials(name)}
    </div>
  );
}

import { cn } from "@/lib/cn";
import { COLORS } from "@/lib/mock";

export function ColorSwatch({
  color,
  size = 14,
  showLabel = false,
  className,
}: {
  color: string;
  size?: number;
  showLabel?: boolean;
  className?: string;
}) {
  const found = COLORS.find((c) => c.id === color);
  const hex = found?.hex ?? "#cccccc";
  const label = found?.label ?? color;
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span
        className="inline-block rounded-full ring-1 ring-bark-700/15"
        style={{ background: hex, width: size, height: size }}
      />
      {showLabel && <span className="text-[12px] text-ink-soft">{label}</span>}
    </span>
  );
}

import { cn } from "@/lib/cn";

/**
 * Order lifecycle — kept intentionally short so staff don't get lost in
 * micro-steps. The flow is linear:
 *
 *   Lên Đơn  →  Đã Thiết Kế  →  Đang Giao  →  Delivered
 */
export type OrderStatus =
  | "Lên Đơn"        // Order placed (default after creation)
  | "Đã Thiết Kế"    // Designed in atelier, ready for hand-off
  | "Đang Giao"      // Out for delivery / handed to shipping partner
  | "Delivered";     // Confirmed delivered

const styles: Record<OrderStatus, string> = {
  "Lên Đơn":         "bg-[#f4dccf] text-[#9a4936] ring-1 ring-[#9a4936]/10",
  "Đã Thiết Kế":     "bg-[#efe2cf] text-[#7a5125] ring-1 ring-[#7a5125]/10",
  "Đang Giao":       "bg-[#dee5f0] text-[#3e548a] ring-1 ring-[#3e548a]/10",
  "Delivered":       "bg-bark-700 text-cream-100 ring-1 ring-bark-700/20",
};

const dot: Record<OrderStatus, string> = {
  "Lên Đơn":     "bg-[#c66a55]",
  "Đã Thiết Kế": "bg-[#c08a4a]",
  "Đang Giao":   "bg-[#6f86b6]",
  "Delivered":   "bg-cream-200",
};

export const ALL_STATUSES: OrderStatus[] = [
  "Lên Đơn",
  "Đã Thiết Kế",
  "Đang Giao",
  "Delivered",
];

/** Linear pipeline: returns the next status, or null if already Delivered. */
export function nextStatus(current: OrderStatus): OrderStatus | null {
  const i = ALL_STATUSES.indexOf(current);
  if (i < 0 || i === ALL_STATUSES.length - 1) return null;
  return ALL_STATUSES[i + 1];
}

export function StatusTag({ status, size = "md" }: { status: OrderStatus; size?: "sm" | "md" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-semibold",
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]",
        styles[status]
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", dot[status])} />
      {status}
    </span>
  );
}

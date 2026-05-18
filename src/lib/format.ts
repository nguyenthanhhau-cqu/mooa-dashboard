/** Format a number as Vietnamese đồng (e.g. 95000 -> "95.000 đ"). */
export function formatVND(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  const v = Math.round(value);
  const formatted = v.toLocaleString("vi-VN");
  return `${formatted} đ`;
}

/** Compact VND for cards: 1.250.000 -> "1,25 tr" / 95.000 -> "95k". */
export function formatVNDCompact(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2).replace(/\.?0+$/, "")} tr`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return `${value}`;
}

/** Format a Date or yyyy-mm-dd as "dd/MM/yyyy". */
export function formatDate(input: string | Date): string {
  const d = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) return String(input);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()}`;
}

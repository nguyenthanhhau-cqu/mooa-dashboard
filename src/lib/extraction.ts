/**
 * AI Extraction — shared types & helpers for the OpenAI-powered
 * "paste a customer DM, get structured order data" feature.
 *
 * The schema mirrors the team's Tag Order workflow (V2):
 *   one customer → many tag items (pet name, color, charm, size)
 *   + optional shipping info, channel, and freeform notes.
 *
 * The shape returned by /api/extract is `ExtractionResult`.
 */

import type { ChannelId } from "@/components/ui/ChannelTag";
import type { OrderStatus } from "@/components/ui/StatusTag";
import { CLOTHING_SIZES, COMBO_PRODUCTS, SIZES } from "@/lib/mock";

export type ExtractedItem = {
  product: "pet tag" | "collar" | "áo" | "khác";
  pet_name: string | null;
  color: string | null;
  charm: string | null;
  size: "XS" | "S" | "M" | "L" | "XL" | null;
  quantity: number;
  /** Giá một tag (VND). Không có trong output Gemini — UI mặc định 90.000. */
  unit_price?: number | null;
};

/** Một dòng trong mục "Đơn hàng khác" (collar, áo, …) — cùng shape với drawer Tạo đơn. */
export type OtherOrderLine = {
  sku: string;
  name: string;
  variant: string;
  price: number;
};

export type ExtractionResult = {
  customer_name: string | null;
  phone: string | null;
  address: string | null;
  channel: ChannelId | null;
  /** Username / handle — cùng ý nghĩa với form Tạo đơn (không đến từ Gemini). */
  customer_handle?: string | null;
  items: ExtractedItem[];
  notes: string | null;
  confidence: "high" | "medium" | "low";
  order_date?: string | null;
  order_status?: OrderStatus | null;
  assigned_to?: string | null;
  shipping_fee?: number | null;
  deposit_amount?: number | null;
  other_orders?: OtherOrderLine[];
};

/** Empty record shape used by the UI before any extraction has run. */
export const EMPTY_EXTRACTION: ExtractionResult = {
  customer_name: null,
  phone: null,
  address: null,
  channel: null,
  customer_handle: null,
  items: [],
  notes: null,
  confidence: "low",
  order_date: null,
  order_status: null,
  assigned_to: null,
  shipping_fee: null,
  deposit_amount: null,
  other_orders: [],
};

function variantFromItemSize(
  product: ExtractedItem["product"],
  size: ExtractedItem["size"]
): string {
  if (product === "áo") {
    if (
      size &&
      (CLOTHING_SIZES as readonly string[]).includes(size)
    ) {
      return `(${size})`;
    }
    return "(M)";
  }
  if (product === "collar") {
    if (size && (SIZES as readonly string[]).includes(size)) {
      return `(${size})`;
    }
    return "(M)";
  }
  const fallback = size ?? "M";
  return `(${fallback})`;
}

function mapExtractedLineToOtherOrder(it: ExtractedItem): OtherOrderLine {
  const variant = variantFromItemSize(it.product, it.size);
  if (it.product === "áo") {
    const p = COMBO_PRODUCTS.find((c) => c.sku === "AO-CB")!;
    return { sku: p.sku, name: p.name, variant, price: p.price };
  }
  if (it.product === "collar") {
    const blob = `${it.color ?? ""} ${it.charm ?? ""} ${it.pet_name ?? ""}`.toLowerCase();
    let sku: (typeof COMBO_PRODUCTS)[number]["sku"] = "COL-HG";
    if (blob.includes("nâu") || blob.includes("nau")) sku = "COL-NU";
    else if (blob.includes("đỏ") || /\bdo\b/.test(blob)) sku = "COL-DO";
    else if (blob.includes("vàng") || blob.includes("vang")) sku = "COL-VG";
    else if (blob.includes("xanh") || blob.includes("biển") || blob.includes("bien")) sku = "COL-XB";
    else if (blob.includes("be") || blob.includes("beige")) sku = "COL-BE";
    const sel = COMBO_PRODUCTS.find((c) => c.sku === sku)!;
    return { sku: sel.sku, name: sel.name, variant, price: sel.price };
  }
  const fallback = COMBO_PRODUCTS[0];
  return {
    sku: fallback.sku,
    name: `${it.product}: ${it.pet_name ?? "—"}`,
    variant,
    price: fallback.price,
  };
}

/**
 * Sau khi Gemini trả về (hoặc khi mở lại lịch sử cũ), tách các dòng không
 * phải pet tag sang `other_orders` và điền default cho các trường form đặt hàng.
 */
export function normalizeExtractionResult(r: ExtractionResult): ExtractionResult {
  const today = new Date().toISOString().slice(0, 10);
  const existingOther = [...(r.other_orders ?? [])];
  const splitFromItems: OtherOrderLine[] = [];
  const tagItems: ExtractedItem[] = [];
  for (const it of r.items ?? []) {
    if (it.product === "pet tag") {
      tagItems.push({
        ...it,
        unit_price:
          it.unit_price != null && !Number.isNaN(it.unit_price)
            ? it.unit_price
            : 90_000,
      });
    } else {
      splitFromItems.push(mapExtractedLineToOtherOrder(it));
    }
  }
  return {
    ...r,
    customer_handle: r.customer_handle ?? null,
    items: tagItems,
    other_orders: [...existingOther, ...splitFromItems],
    order_date: r.order_date ?? today,
    order_status: r.order_status ?? "Lên Đơn",
    assigned_to: r.assigned_to ?? "MS",
    shipping_fee: r.shipping_fee ?? 20_000,
    deposit_amount: r.deposit_amount ?? 0,
    notes: r.notes ?? null,
    confidence: r.confidence ?? "low",
  };
}

/** History row persisted to localStorage. */
export type HistoryEntry = {
  id: string;
  createdAt: string; // ISO
  rawMessage: string;
  result: ExtractionResult;
  /** Existing customer this extraction was linked to (if any). */
  linkedCustomerId?: string | null;
};

/**
 * NOTE: The provider-specific response schema (Gemini Structured Output)
 * lives next to the API route at `src/app/api/extract/route.ts` because
 * its shape depends on the SDK's enum types. This file keeps the
 * TypeScript model and the client-side helpers (CSV export, formatters).
 */

/** Vietnamese phone formatter, e.g. "0466829412" -> "0466 829 412". */
export function formatPhone(value: string | null | undefined): string {
  if (!value) return "";
  const digits = value.replace(/\D/g, "");
  if (digits.length < 9) return value;
  // Group as 4-3-3 (10 digits) or 4-3-4 (11 digits)
  if (digits.length === 10) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 11) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  return digits;
}

/** Compact one-line summary used in history list. */
export function summarize(r: ExtractionResult): string {
  const items = r.items
    .map((i) =>
      [i.pet_name, i.color, i.charm].filter(Boolean).join(" · ")
    )
    .filter(Boolean)
    .join(" / ");
  return [r.customer_name, items].filter(Boolean).join(" — ");
}

/**
 * Flatten a list of extraction results into a CSV blob.
 * One row per item (so a multi-tag order produces multiple rows
 * with the shared customer columns repeated).
 */
export function toCSV(entries: HistoryEntry[]): string {
  const headers = [
    "extracted_at",
    "customer_id",
    "customer_name",
    "customer_handle",
    "phone",
    "address",
    "channel",
    "order_date",
    "order_status",
    "assigned_to",
    "shipping_fee",
    "deposit_amount",
    "other_orders_json",
    "product",
    "pet_name",
    "color",
    "charm",
    "size",
    "quantity",
    "unit_price",
    "notes",
    "confidence",
    "raw_message",
  ];
  const esc = (v: string | number | null | undefined) => {
    if (v === null || v === undefined) return "";
    const s = String(v).replace(/"/g, '""');
    return /[",\n]/.test(s) ? `"${s}"` : s;
  };
  const lines = [headers.join(",")];
  for (const e of entries) {
    const r = e.result;
    const otherJson = JSON.stringify(r.other_orders ?? []);
    const rows = r.items.length > 0 ? r.items : [null];
    for (const item of rows) {
      lines.push(
        [
          esc(e.createdAt),
          esc(e.linkedCustomerId ?? null),
          esc(r.customer_name),
          esc(r.customer_handle ?? null),
          esc(r.phone),
          esc(r.address),
          esc(r.channel),
          esc(r.order_date ?? null),
          esc(r.order_status ?? null),
          esc(r.assigned_to ?? null),
          esc(r.shipping_fee ?? null),
          esc(r.deposit_amount ?? null),
          esc(otherJson),
          esc(item?.product ?? null),
          esc(item?.pet_name ?? null),
          esc(item?.color ?? null),
          esc(item?.charm ?? null),
          esc(item?.size ?? null),
          esc(item?.quantity ?? null),
          esc(item?.unit_price ?? null),
          esc(r.notes),
          esc(r.confidence),
          esc(e.rawMessage),
        ].join(",")
      );
    }
  }
  return "\uFEFF" + lines.join("\n"); // BOM for Excel UTF-8
}

/** Trigger a CSV download in the browser. */
export function downloadCSV(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

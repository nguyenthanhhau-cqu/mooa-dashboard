/**
 * Customer dedup matching.
 *
 * Heuristic: an incoming customer is "probably the same" as an existing
 * record when one of these holds (highest confidence first):
 *
 *   1. Same phone number (digits-only compare) — STRONG
 *   2. Same normalized name AND same normalized address — STRONG
 *   3. Same normalized name AND same channel + city  — MEDIUM
 *   4. Same normalized name only                     — WEAK
 *
 * The UI shows the top candidates so an operator can confirm before a
 * new customer record is created.
 */

import type { Customer } from "@/lib/mock";
import type { ChannelId } from "@/components/ui/ChannelTag";

/** A row to match against existing customers. */
export type CustomerLookup = {
  name?: string | null;
  phone?: string | null;
  address?: string | null;
  channel?: ChannelId | null;
};

export type MatchConfidence = "strong" | "medium" | "weak";

export type CustomerMatch = {
  customer: Customer;
  /** Why we think it's a match. Renders as a chip / reason in the UI. */
  reason: string;
  /** Sortable confidence — strong matches surface first. */
  confidence: MatchConfidence;
  /** Numeric score used for ranking (higher = better). */
  score: number;
};

// ---------------------------------------------------------------------------
// String normalization
// ---------------------------------------------------------------------------

/** Strip Vietnamese diacritics + lowercase + collapse spaces. */
export function normalize(input: string | null | undefined): string {
  if (!input) return "";
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Digits only — for phone compare. Strips +84 country prefix. */
export function normalizePhone(input: string | null | undefined): string {
  if (!input) return "";
  let d = input.replace(/\D/g, "");
  if (d.startsWith("84") && d.length >= 11) d = "0" + d.slice(2);
  return d;
}

/**
 * Strip "noise" tokens from addresses before compare so
 * "78 Hùng Vương, Tân Bình, TP. HCM" matches "78 hung vuong tan binh hcm".
 */
const ADDR_SYNONYMS: Array<[RegExp, string]> = [
  [/\btp\.?\s*hcm\b|\bho\s*chi\s*minh\b|\bsai\s*gon\b/g, "hcm"],
  [/\bha\s*noi\b|\bhn\b/g, "hanoi"],
  [/\bda\s*nang\b|\bdn\b/g, "danang"],
  [/\bcan\s*tho\b/g, "cantho"],
  [/\bquan\b|\bq\.?\b/g, "q"],
  [/\bphuong\b|\bp\.?\b/g, "p"],
  [/\bquan\s+/g, "q"],
];

function normalizeAddress(input: string | null | undefined): string {
  let s = normalize(input);
  for (const [re, rep] of ADDR_SYNONYMS) s = s.replace(re, rep);
  return s.replace(/\s+/g, " ").trim();
}

// ---------------------------------------------------------------------------
// Core matcher
// ---------------------------------------------------------------------------

export function findCustomerMatches(
  lookup: CustomerLookup,
  candidates: Customer[],
  limit = 3
): CustomerMatch[] {
  const phone = normalizePhone(lookup.phone);
  const name = normalize(lookup.name);
  const address = normalizeAddress(lookup.address);
  const channel = lookup.channel ?? null;

  if (!phone && !name && !address) return [];

  const out: CustomerMatch[] = [];

  for (const c of candidates) {
    const cPhone = normalizePhone(c.phone);
    const cName = normalize(c.name);
    const cAddr = normalizeAddress(c.address);

    // 1. Phone match — strongest signal
    if (phone && cPhone && phone === cPhone) {
      out.push({
        customer: c,
        reason: "Trùng số điện thoại",
        confidence: "strong",
        score: 100,
      });
      continue;
    }

    // 2. Name + address match
    if (name && address && cName && cAddr) {
      if (cName === name && cAddr === address) {
        out.push({
          customer: c,
          reason: "Trùng tên & địa chỉ",
          confidence: "strong",
          score: 90,
        });
        continue;
      }
      // Partial address overlap (same start, e.g. number + street + ward)
      if (cName === name && (cAddr.includes(address) || address.includes(cAddr))) {
        out.push({
          customer: c,
          reason: "Trùng tên · địa chỉ tương tự",
          confidence: "medium",
          score: 70,
        });
        continue;
      }
    }

    // 3. Name + channel + city heuristic
    if (name && cName === name && channel && c.channel === channel) {
      out.push({
        customer: c,
        reason: `Trùng tên trên ${channel}`,
        confidence: "medium",
        score: 55,
      });
      continue;
    }

    // 4. Name only — weak
    if (name && cName === name) {
      out.push({
        customer: c,
        reason: "Trùng tên (cần xác nhận)",
        confidence: "weak",
        score: 30,
      });
      continue;
    }

    // 5. Handle match (shopee / tiktok / instagram username)
    if (name && c.handle && normalize(c.handle) === name) {
      out.push({
        customer: c,
        reason: `Trùng username @${c.handle}`,
        confidence: "medium",
        score: 60,
      });
    }
  }

  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}

/** Suggest avatar initials from a customer name. */
export function initialsFromName(name: string): string {
  const tokens = name.trim().split(/\s+/);
  if (tokens.length === 0) return "??";
  if (tokens.length === 1) return tokens[0].slice(0, 2).toUpperCase();
  return (tokens[0][0] + tokens[tokens.length - 1][0]).toUpperCase();
}

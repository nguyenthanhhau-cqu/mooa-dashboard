"use client";

import { motion } from "framer-motion";
import {
  Calendar,
  Check,
  ChevronDown,
  Copy,
  Hash,
  MapPin,
  MessageSquareText,
  Phone,
  Printer,
  ShoppingBag,
  Truck,
  User2,
} from "lucide-react";
import { useState } from "react";
import { StatusTag } from "@/components/ui/StatusTag";
import { ChannelTag } from "@/components/ui/ChannelTag";
import { ColorSwatch } from "@/components/ui/ColorSwatch";
import { formatVND, formatDate } from "@/lib/format";
import { orderTotals, type Order } from "@/lib/mock";
import { cn } from "@/lib/cn";

/** Format phone as `0794 443 441` for the on-screen display only.
 *  The copy-to-clipboard payload uses the raw digit string so it pastes
 *  cleanly into third-party shipping forms. */
function formatPhone(raw: string): string {
  const d = raw.replace(/\D/g, "");
  if (d.length === 10) return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}`;
  if (d.length === 11) return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}`;
  return raw;
}

export function OrderCard({ order, defaultOpen = false }: { order: Order; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const [copied, setCopied] = useState<null | "all" | "phone" | "address">(null);
  const t = orderTotals(order);
  const owes = t.revenue - order.deposit;

  /** Copy `Name\nPhone\nAddress` — exactly what staff paste into the
   *  third-party shipping form. Missing fields are skipped silently so
   *  the output never contains blank lines. */
  function copyShippingBlock(e: React.MouseEvent) {
    e.stopPropagation();
    const lines = [
      order.customer.name,
      order.customer.phone,
      order.customer.address,
    ].filter((s): s is string => Boolean(s && s.trim()));
    if (lines.length === 0) return;
    navigator.clipboard.writeText(lines.join("\n"));
    setCopied("all");
    window.setTimeout(() => setCopied(null), 1600);
  }

  function copyField(field: "phone" | "address", value: string | undefined) {
    return (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!value) return;
      navigator.clipboard.writeText(value);
      setCopied(field);
      window.setTimeout(() => setCopied(null), 1600);
    };
  }

  const hasShippingInfo = Boolean(order.customer.phone || order.customer.address);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card overflow-hidden p-0"
    >
      {/* Header */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-4 px-5 py-4 text-left transition hover:bg-white/40"
      >
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-bark-700 to-bark-900 font-display text-[14px] font-semibold text-cream-100">
          #{order.id.replace(/^(TAG|ORD)-/, "")}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold text-bark-900">{order.customer.name}</span>
            {order.customer.handle && (
              <span className="rounded-md bg-cream-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-bark-700">
                @{order.customer.handle}
              </span>
            )}
            <ChannelTag channel={order.channel} size="sm" />
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11.5px] text-ink-mute">
            <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" />{formatDate(order.date)}</span>
            <span className="inline-flex items-center gap-1"><ShoppingBag className="h-3 w-3" />{t.units} sản phẩm</span>
            {order.marketplaceOrderId && (
              <span className="inline-flex items-center gap-1"><Hash className="h-3 w-3" />{order.marketplaceOrderId}</span>
            )}
            {order.assignedTo && (
              <span className="inline-flex items-center gap-1">
                <span className="grid h-4 w-4 place-items-center rounded-full bg-bark-700/15 text-[9px] font-bold text-bark-800">
                  {order.assignedTo}
                </span>
                phụ trách
              </span>
            )}
          </div>
        </div>

        {/* Compact items preview */}
        <div className="hidden items-center gap-1 md:flex">
          {order.items.length > 0 ? (
            order.items
              .slice(0, 4)
              .map((it, i) => <ColorSwatch key={i} color={it.color} size={14} />)
          ) : order.combos.length > 0 ? (
            <span className="rounded-full bg-cream-200/70 px-2 py-0.5 text-[10.5px] font-semibold text-bark-700">
              {order.combos[0].name.split(" ")[0]}
              {order.combos.length > 1 ? ` +${order.combos.length - 1}` : ""}
            </span>
          ) : null}
        </div>

        <div className="hidden text-right md:block">
          <div className="font-display text-[16px] font-semibold leading-none text-bark-900">
            {formatVND(t.revenue)}
          </div>
          <div className="mt-1 text-[11px] text-ink-mute">
            {owes > 0 ? "Còn lại " : owes < 0 ? "Đã thu thừa " : "Đã đủ"}
            {owes !== 0 && (
              <span className={cn("font-semibold", owes > 0 ? "text-[#9a4936]" : "text-[#4f6a3e]")}>
                {formatVND(Math.abs(owes))}
              </span>
            )}
          </div>
        </div>

        <StatusTag status={order.status} />

        <ChevronDown
          className={cn(
            "h-4 w-4 text-ink-mute transition-transform",
            open && "rotate-180 text-bark-700"
          )}
        />
      </button>

      {/* Body */}
      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="border-t border-bark-700/[0.07]"
        >
          <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-[1fr_280px]">
            {/* Items table */}
            <div>
              {/* ------------------------------------------------------ */}
              {/* Shipping info — name, phone, address + Copy 3-line     */}
              {/* button so staff can paste straight into the SPX /      */}
              {/* GHN / GHTK form without retyping.                      */}
              {/* ------------------------------------------------------ */}
              <div className="mb-4 rounded-2xl border border-bark-700/10 bg-cream-50/60 p-3.5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-ink-mute">
                    <Truck className="h-3 w-3 text-bark-700" /> Thông tin giao
                    hàng
                  </div>
                  <button
                    onClick={copyShippingBlock}
                    disabled={!hasShippingInfo}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11.5px] font-semibold transition",
                      copied === "all"
                        ? "border-[#7c9a6a]/40 bg-[#e6efde] text-[#4f6a3e]"
                        : "border-bark-700/15 bg-white/70 text-bark-800 hover:bg-white disabled:opacity-40"
                    )}
                    title="Copy: Tên · SĐT · Địa chỉ (mỗi dòng một mục)"
                  >
                    {copied === "all" ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Đã copy 3 dòng
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy 3 dòng
                      </>
                    )}
                  </button>
                </div>

                <dl className="grid grid-cols-1 gap-1.5 text-[13px] sm:grid-cols-[88px_1fr]">
                  <dt className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-mute sm:self-center">
                    <User2 className="h-3 w-3" /> Tên
                  </dt>
                  <dd className="font-semibold text-bark-900">
                    {order.customer.name}
                  </dd>

                  <dt className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-mute sm:self-center">
                    <Phone className="h-3 w-3" /> SĐT
                  </dt>
                  <dd className="flex items-center gap-2 text-bark-900">
                    {order.customer.phone ? (
                      <>
                        <span className="font-mono">
                          {formatPhone(order.customer.phone)}
                        </span>
                        <button
                          onClick={copyField("phone", order.customer.phone)}
                          className={cn(
                            "rounded-md p-1 transition",
                            copied === "phone"
                              ? "bg-[#e6efde] text-[#4f6a3e]"
                              : "text-ink-mute hover:bg-white hover:text-bark-700"
                          )}
                          aria-label="Copy số điện thoại"
                        >
                          {copied === "phone" ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </>
                    ) : (
                      <span className="text-ink-mute">—</span>
                    )}
                  </dd>

                  <dt className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-mute sm:self-start sm:pt-0.5">
                    <MapPin className="h-3 w-3" /> Địa chỉ
                  </dt>
                  <dd className="flex items-start gap-2 text-bark-900">
                    {order.customer.address ? (
                      <>
                        <span className="flex-1 leading-relaxed">
                          {order.customer.address}
                        </span>
                        <button
                          onClick={copyField("address", order.customer.address)}
                          className={cn(
                            "mt-0.5 shrink-0 rounded-md p-1 transition",
                            copied === "address"
                              ? "bg-[#e6efde] text-[#4f6a3e]"
                              : "text-ink-mute hover:bg-white hover:text-bark-700"
                          )}
                          aria-label="Copy địa chỉ"
                        >
                          {copied === "address" ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </>
                    ) : (
                      <span className="text-ink-mute">—</span>
                    )}
                  </dd>
                </dl>
              </div>

              {order.items.length > 0 && (
                <>
                  <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ink-mute">
                    Tag items
                  </div>
                  <div className="overflow-hidden rounded-2xl border border-bark-700/10 bg-white/55">
                    <table className="w-full text-[13px]">
                      <thead>
                        <tr className="bg-cream-200/40 text-[10px] uppercase tracking-[0.16em] text-ink-mute">
                          <th className="px-3 py-2 text-left font-medium">Tag</th>
                          <th className="px-3 py-2 text-left font-medium">Màu</th>
                          <th className="px-3 py-2 text-left font-medium">Charm</th>
                          <th className="px-3 py-2 text-center font-medium">Size</th>
                          <th className="px-3 py-2 text-right font-medium">Giá</th>
                        </tr>
                      </thead>
                      <tbody>
                        {order.items.map((it, i) => (
                          <tr key={i} className="border-t border-bark-700/[0.06]">
                            <td className="px-3 py-2.5 font-semibold text-bark-900">{it.tagName}</td>
                            <td className="px-3 py-2.5"><ColorSwatch color={it.color} showLabel /></td>
                            <td className="px-3 py-2.5 text-ink-soft">{it.charm}</td>
                            <td className="px-3 py-2.5 text-center">
                              {it.size ? (
                                <span className="rounded-md border border-bark-700/10 bg-white px-1.5 py-0.5 text-[10.5px] font-semibold text-bark-800">
                                  {it.size}
                                </span>
                              ) : (
                                <span className="text-ink-mute">—</span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-right font-semibold text-bark-900">
                              {it.price ? formatVND(it.price) : <span className="text-ink-mute">—</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {order.combos.length > 0 && (
                <>
                  <div className={cn("mb-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ink-mute", order.items.length > 0 && "mt-4")}>
                    Đơn hàng khác
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {order.combos.map((c, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between rounded-xl border border-bark-700/10 bg-white/55 px-3 py-2"
                      >
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-bark-700/10 px-1.5 py-0.5 text-[10px] font-semibold text-bark-800">
                            {c.sku}
                          </span>
                          <span className="text-[13px] font-semibold text-bark-900">
                            {c.name} {c.variant}
                          </span>
                        </div>
                        <span className="text-[13px] font-semibold text-bark-900">
                          {formatVND(c.price)}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {order.items.length === 0 && order.combos.length === 0 && (
                <div className="rounded-2xl border border-dashed border-bark-700/20 bg-white/40 px-4 py-6 text-center text-[12.5px] text-ink-mute">
                  Đơn này chưa có sản phẩm nào.
                </div>
              )}

              {order.note && (
                <div className="mt-4 flex gap-2 rounded-2xl border border-bark-700/10 bg-cream-50/70 p-3">
                  <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-bark-700" />
                  <p className="text-[12.5px] leading-relaxed text-ink-soft">
                    <span className="font-semibold text-bark-900">Ghi chú: </span>
                    {order.note}
                  </p>
                </div>
              )}
            </div>

            {/* Financial summary */}
            <aside className="flex flex-col gap-3">
              <div className="rounded-2xl border border-bark-700/10 bg-cream-50/60 p-4">
                <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-mute">
                  Tổng kết
                </div>
                <dl className="mt-3 flex flex-col gap-2 text-[12.5px]">
                  {order.items.length > 0 && (
                    <div className="flex items-center justify-between">
                      <dt className="text-ink-soft">Tag ({order.items.length})</dt>
                      <dd className="font-semibold text-bark-900">{formatVND(t.tags)}</dd>
                    </div>
                  )}
                  {t.combo > 0 && (
                    <div className="flex items-center justify-between">
                      <dt className="text-ink-soft">Đơn hàng khác ({order.combos.length})</dt>
                      <dd className="font-semibold text-bark-900">{formatVND(t.combo)}</dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-soft inline-flex items-center gap-1">
                      <Truck className="h-3 w-3" /> Tiền ship
                    </dt>
                    <dd className="font-semibold text-bark-900">{formatVND(order.shippingFee)}</dd>
                  </div>
                  <div className="my-1 border-t border-bark-700/10" />
                  <div className="flex items-center justify-between text-[13px]">
                    <dt className="font-semibold text-bark-900">Tổng đơn</dt>
                    <dd className="font-display text-[18px] font-semibold text-bark-900">
                      {formatVND(t.revenue)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-soft">Đặt cọc</dt>
                    <dd className="font-semibold text-bark-900">{formatVND(order.deposit)}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-soft">Đã thu thêm</dt>
                    <dd className={cn("font-semibold", order.collected < 0 ? "text-[#9a4936]" : "text-bark-900")}>
                      {formatVND(order.collected)}
                    </dd>
                  </div>
                  <div className="mt-1 flex items-center justify-between rounded-xl bg-bark-700/10 px-3 py-2">
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-bark-700">
                      Còn lại
                    </dt>
                    <dd className={cn("font-display text-[16px] font-semibold", owes > 0 ? "text-[#9a4936]" : "text-[#4f6a3e]")}>
                      {formatVND(Math.max(0, owes))}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex items-center gap-2">
                <button className="flex-1 rounded-xl bg-bark-700 px-3 py-2 text-[12px] font-semibold text-cream-100 transition hover:bg-bark-800">
                  Cập nhật trạng thái
                </button>
                <button className="grid h-9 w-9 place-items-center rounded-xl border border-bark-700/10 bg-white/65 text-bark-800 hover:bg-white" aria-label="In phiếu">
                  <Printer className="h-4 w-4" />
                </button>
                {order.customer.phone && (
                  <button className="grid h-9 w-9 place-items-center rounded-xl border border-bark-700/10 bg-white/65 text-bark-800 hover:bg-white" aria-label="Gọi khách">
                    <Phone className="h-4 w-4" />
                  </button>
                )}
              </div>
            </aside>
          </div>
        </motion.div>
      )}
    </motion.article>
  );
}

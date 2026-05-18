"use client";

import { motion } from "framer-motion";
import { Plus, Edit3, Sparkles, Boxes, Wand2 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import {
  COLORS,
  SIZES,
  CHARMS,
  COMBO_PRODUCTS,
  inventory,
  type InventoryItem,
} from "@/lib/mock";
import { formatVND } from "@/lib/format";
import { cn } from "@/lib/cn";

/**
 * Sum on-hand stock for a "Sản phẩm bán kèm" SKU prefix.
 *
 * The catalog SKU in `COMBO_PRODUCTS` is the *line* (e.g. `COL-HG`) while
 * `inventory` holds variant rows (e.g. `COL-HG-M`). We roll up across
 * variants because the products page surfaces one card per product line.
 */
function variantsFor(comboSku: string): InventoryItem[] {
  return inventory.filter((i) => i.id.startsWith(`${comboSku}-`));
}

export default function ProductsPage() {
  const charms = inventory.filter((i) => i.type === "Charm");
  const tagBases = inventory.filter((i) => i.type === "Tag base");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Atelier · Catalog"
        title="Sản phẩm"
        subtitle="Bảng màu, charm, size — tất cả tuỳ chọn cho 1 tag tuỳ biến."
        actions={
          <>
            <button className="hidden items-center gap-2 rounded-2xl border border-bark-700/15 bg-white/65 px-4 py-2.5 text-[13px] font-medium text-bark-800 backdrop-blur transition hover:bg-white md:inline-flex">
              <Sparkles className="h-4 w-4" /> Lookbook
            </button>
            <button className="inline-flex items-center gap-2 rounded-2xl bg-bark-700 px-4 py-2.5 text-[13px] font-semibold text-cream-100 shadow-[0_12px_28px_-12px_rgba(76,52,39,0.55)] transition hover:bg-bark-800">
              <Plus className="h-4 w-4" /> Thêm sản phẩm
            </button>
          </>
        }
      />

      {/* ============================================================ */}
      {/* Color palette                                                */}
      {/* ============================================================ */}
      <Card>
        <CardHeader
          subtitle="Atelier · Bảng màu"
          title="Bảng màu tag"
          action={
            <button className="inline-flex items-center gap-1.5 rounded-xl border border-bark-700/10 bg-white/65 px-3 py-1.5 text-[12px] font-medium text-bark-800 hover:bg-white">
              <Edit3 className="h-3.5 w-3.5" /> Chỉnh sửa màu
            </button>
          }
        />
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
          {COLORS.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03 }}
              className="group flex flex-col items-center gap-2 rounded-2xl border border-bark-700/10 bg-white/55 p-3 transition hover:bg-white"
            >
              <span
                className="block h-12 w-12 rounded-full ring-1 ring-bark-700/15 shadow-[0_8px_18px_-8px_rgba(76,52,39,0.45)]"
                style={{ background: c.hex }}
              />
              <div className="text-center">
                <div className="text-[12px] font-semibold text-bark-900">{c.label}</div>
                <div className="text-[10px] uppercase tracking-wider text-ink-mute">{c.hex}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </Card>

      {/* ============================================================ */}
      {/* Charm gallery + sizes                                        */}
      {/* Customization parts — always producible, no stock display.   */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            subtitle="Atelier · Catalog"
            title="Charm gallery"
            action={
              <span className="inline-flex items-center gap-2">
                <ProductionPill />
                <button className="inline-flex items-center gap-1.5 rounded-xl border border-bark-700/10 bg-white/65 px-3 py-1.5 text-[12px] font-medium text-bark-800 hover:bg-white">
                  <Plus className="h-3.5 w-3.5" /> Thêm charm
                </button>
              </span>
            }
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {charms.map((p, i) => (
              <motion.article
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="group overflow-hidden rounded-2xl border border-bark-700/10 bg-white/55"
              >
                <div className={cn("relative h-28 bg-gradient-to-br", p.hue)}>
                  <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.45),transparent_60%)]" />
                  <span
                    className="absolute bottom-2 left-2 inline-flex h-7 w-7 items-center justify-center rounded-full ring-1 ring-bark-700/15"
                    style={{ background: p.swatch }}
                  />
                  <span className="absolute right-2 top-2 rounded-full bg-white/75 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-bark-800 backdrop-blur">
                    Charm
                  </span>
                </div>
                <div className="p-3">
                  <div className="font-display text-[14px] font-semibold leading-tight tracking-tight text-bark-900">
                    {p.name}
                  </div>
                  <div className="mt-0.5 text-[11px] text-ink-mute">
                    {p.id}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader subtitle="Atelier · Sizes" title="Bảng size" />
            <div className="grid grid-cols-5 gap-2">
              {SIZES.map((s) => (
                <div
                  key={s}
                  className="flex flex-col items-center gap-1 rounded-2xl border border-bark-700/10 bg-white/55 py-3 text-center"
                >
                  <div className="font-display text-[20px] font-semibold text-bark-900">{s}</div>
                  <div className="text-[10px] uppercase tracking-[0.14em] text-ink-mute">size</div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[12.5px] leading-relaxed text-ink-soft">
              Mặc định mỗi tag bán theo size <span className="font-semibold text-bark-900">S / M / L</span>. Có thể tuỳ biến kích thước theo yêu cầu của khách (ghi vào ghi chú).
            </p>
          </Card>

          <Card>
            <CardHeader subtitle="Atelier · Charm presets" title="Gợi ý charm phổ biến" />
            <div className="flex flex-wrap gap-1.5">
              {CHARMS.slice(0, 18).map((c) => (
                <span
                  key={c}
                  className="rounded-full border border-bark-700/10 bg-white/65 px-3 py-1 text-[11.5px] font-medium text-bark-800"
                >
                  {c}
                </span>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* ============================================================ */}
      {/* Phôi tag — customization base. Always producible, no stock.  */}
      {/* ============================================================ */}
      <Card>
        <CardHeader
          subtitle="Atelier · Phôi tag"
          title="Phôi tag (theo màu × size)"
          action={<ProductionPill />}
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {tagBases.map((p, i) => (
            <motion.article
              key={p.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="overflow-hidden rounded-2xl border border-bark-700/10 bg-white/55"
            >
              <div className={cn("relative h-28 bg-gradient-to-br", p.hue)}>
                <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.5),transparent_60%)]" />
                <span className="absolute right-2 top-2 rounded-full bg-white/75 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-bark-800 backdrop-blur">
                  Phôi tag
                </span>
                {p.variant && (
                  <span className="absolute bottom-2 left-2 rounded-md bg-bark-900/65 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-cream-100">
                    {p.variant}
                  </span>
                )}
              </div>
              <div className="p-3">
                <div className="font-display text-[14px] font-semibold leading-tight tracking-tight text-bark-900">
                  {p.name}
                </div>
                <div className="mt-0.5 text-[11px] text-ink-mute">{p.id}</div>
              </div>
            </motion.article>
          ))}
        </div>
      </Card>

      {/* ============================================================ */}
      {/* Sản phẩm bán kèm — physical SKUs that DO need stock.         */}
      {/* Rich image card + on-hand inventory rolled up by variant.    */}
      {/* ============================================================ */}
      <Card>
        <CardHeader
          subtitle="Atelier · Sản phẩm bán kèm"
          title="Collar · Áo · Sản phẩm vật lý"
          action={
            <span className="inline-flex items-center gap-2">
              <StockedPill />
              <button className="inline-flex items-center gap-1.5 rounded-xl border border-bark-700/10 bg-white/65 px-3 py-1.5 text-[12px] font-medium text-bark-800 hover:bg-white">
                <Plus className="h-3.5 w-3.5" /> Thêm sản phẩm
              </button>
            </span>
          }
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {COMBO_PRODUCTS.map((p, i) => {
            const variants = variantsFor(p.sku);
            const totalStock = variants.reduce((s, v) => s + v.stock, 0);
            const low = variants.some((v) => v.stock <= v.lowAt);
            return (
              <motion.article
                key={p.sku}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="overflow-hidden rounded-2xl border border-bark-700/10 bg-white/55"
              >
                {/* Image area */}
                <div className={cn("relative h-36 bg-gradient-to-br", p.hue)}>
                  <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.45),transparent_60%)]" />
                  <span
                    className="absolute bottom-2 left-2 inline-flex h-9 w-9 items-center justify-center rounded-full ring-1 ring-bark-700/15"
                    style={{ background: p.swatch }}
                  />
                  <span className="absolute right-2 top-2 rounded-full bg-white/75 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-bark-800 backdrop-blur">
                    {p.category}
                  </span>
                  {variants.length === 0 && (
                    <span className="absolute bottom-2 right-2 rounded-full bg-cream-100/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-bark-700 backdrop-blur">
                      Sắp có
                    </span>
                  )}
                </div>

                {/* Body */}
                <div className="p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-display text-[15px] font-semibold leading-tight tracking-tight text-bark-900">
                        {p.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-ink-mute">
                        {p.sku}
                      </div>
                    </div>
                    <div className="font-display text-[15px] font-semibold leading-none text-bark-900">
                      {formatVND(p.price)}
                    </div>
                  </div>

                  {/* Stock summary */}
                  <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-cream-50/70 px-2.5 py-1.5 text-[11.5px]">
                    <span className="inline-flex items-center gap-1.5 text-ink-mute">
                      <Boxes className="h-3.5 w-3.5" /> Tồn kho
                    </span>
                    <span
                      className={cn(
                        "font-semibold",
                        variants.length === 0
                          ? "text-ink-mute"
                          : low
                          ? "text-[#9a4936]"
                          : "text-bark-900"
                      )}
                    >
                      {variants.length === 0
                        ? "Chưa nhập kho"
                        : `${totalStock} chiếc · ${variants.length} size`}
                    </span>
                  </div>

                  {/* Variant chips */}
                  {variants.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {variants.map((v) => {
                        const variantLow = v.stock <= v.lowAt;
                        return (
                          <span
                            key={v.id}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10.5px] font-semibold",
                              variantLow
                                ? "border-[#c66a55]/30 bg-[#fbeeea] text-[#7a3a2c]"
                                : "border-bark-700/10 bg-white/70 text-bark-800"
                            )}
                          >
                            {v.variant ?? "—"}
                            <span className="text-ink-mute">·</span>
                            <span>{v.stock}</span>
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Pills — explain why some sections don't show inventory                 */
/* ---------------------------------------------------------------------- */

function ProductionPill() {
  return (
    <span
      className="hidden items-center gap-1.5 rounded-full bg-[#e6efde] px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4f6a3e] md:inline-flex"
      title="Sản phẩm tuỳ biến — luôn sản xuất được, không cần theo dõi tồn kho."
    >
      <Wand2 className="h-3 w-3" /> Tuỳ biến · không tính tồn
    </span>
  );
}

function StockedPill() {
  return (
    <span
      className="hidden items-center gap-1.5 rounded-full bg-cream-200/80 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-bark-700 md:inline-flex"
      title="Sản phẩm vật lý — cần theo dõi tồn kho theo size."
    >
      <Boxes className="h-3 w-3" /> Có tồn kho
    </span>
  );
}

"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  AlertTriangle,
  PackageCheck,
  PackageX,
  Boxes,
  Search,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { inventory } from "@/lib/mock";
import { cn } from "@/lib/cn";

const TYPES = ["Tất cả", "Charm", "Tag base", "Collar", "Áo"] as const;
type TypeFilter = (typeof TYPES)[number];

function stockTone(stock: number, lowAt: number) {
  if (stock === 0) return { label: "Hết hàng", tone: "bg-[#f4dccf] text-[#9a4936]" };
  if (stock <= lowAt) return { label: "Sắp hết",  tone: "bg-[#f6e5cf] text-[#8c5b1d]" };
  return                  { label: "Còn nhiều", tone: "bg-[#e6efde] text-[#4f6a3e]" };
}

export default function InventoryPage() {
  const [type, setType] = useState<TypeFilter>("Tất cả");
  const [q, setQ] = useState("");

  const filtered = useMemo(
    () =>
      inventory.filter((p) => {
        if (type !== "Tất cả" && p.type !== type) return false;
        if (q && !(p.name + " " + (p.variant ?? "") + " " + p.id).toLowerCase().includes(q.toLowerCase())) return false;
        return true;
      }),
    [type, q]
  );

  const total = inventory.reduce((s, p) => s + p.stock, 0);
  const low = inventory.filter((p) => p.stock <= p.lowAt && p.stock > 0).length;
  const out = inventory.filter((p) => p.stock === 0).length;
  const skuCount = inventory.length;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Atelier · Tồn kho"
        title="Tồn kho"
        subtitle="Charm, tag base, collar và áo — luôn biết khi nào cần nhập thêm."
        actions={
          <>
            <button className="hidden items-center gap-2 rounded-2xl border border-bark-700/15 bg-white/65 px-4 py-2.5 text-[13px] font-medium text-bark-800 backdrop-blur transition hover:bg-white md:inline-flex">
              <Boxes className="h-4 w-4" /> Nhập kho hàng loạt
            </button>
            <button className="inline-flex items-center gap-2 rounded-2xl bg-bark-700 px-4 py-2.5 text-[13px] font-semibold text-cream-100 shadow-[0_12px_28px_-12px_rgba(76,52,39,0.55)] transition hover:bg-bark-800">
              <Plus className="h-4 w-4" /> Thêm mặt hàng
            </button>
          </>
        }
      />

      {/* Overview tiles */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Tổng đơn vị", value: total.toLocaleString("vi-VN"), icon: Boxes,        tone: "from-bark-700 to-bark-900" },
          { label: "Số SKU",      value: skuCount,                       icon: PackageCheck, tone: "from-[#7c9a6a] to-[#4f6a3e]" },
          { label: "Sắp hết",     value: low,                            icon: AlertTriangle,tone: "from-[#d49a4c] to-[#8c5b1d]" },
          { label: "Hết hàng",    value: out,                            icon: PackageX,     tone: "from-[#c66a55] to-[#7a3a2c]" },
        ].map((t, i) => (
          <motion.div
            key={t.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="glass-card p-5"
          >
            <div className="flex items-center justify-between">
              <div className="text-[11px] uppercase tracking-[0.2em] text-ink-mute">{t.label}</div>
              <div className={cn("grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br text-cream-100 shadow-[0_6px_16px_-6px_rgba(76,52,39,0.45)]", t.tone)}>
                <t.icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 font-display text-[28px] font-semibold leading-none tracking-tight text-bark-900 md:text-[30px]">
              {t.value}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Inventory grid */}
      <Card>
        <CardHeader
          subtitle="Atelier · Danh mục"
          title="Mặt hàng tồn kho"
          action={
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Tìm SKU, charm…"
                  className="w-56 rounded-xl border border-bark-700/10 bg-white/60 py-2 pl-9 pr-3 text-[13px] outline-none placeholder:text-ink-mute focus:bg-white"
                />
              </div>
            </div>
          }
        />

        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          {TYPES.map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-[12px] font-medium transition",
                type === t
                  ? "bg-bark-700 text-cream-100 shadow-[0_8px_20px_-10px_rgba(76,52,39,0.55)]"
                  : "border border-bark-700/10 bg-white/55 text-ink-soft hover:bg-white"
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p, i) => {
            const ratio = Math.min(100, Math.round((p.stock / Math.max(p.lowAt * 3, p.stock)) * 100));
            const s = stockTone(p.stock, p.lowAt);
            return (
              <motion.article
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="group glass-inset relative overflow-hidden p-4"
              >
                <div className="flex gap-4">
                  <div className={cn("relative h-20 w-20 shrink-0 rounded-2xl bg-gradient-to-br", p.hue)}>
                    <span className="absolute inset-0 rounded-2xl ring-1 ring-bark-700/10" />
                    <span
                      className="absolute bottom-1.5 right-1.5 h-3 w-3 rounded-full ring-2 ring-white/80"
                      style={{ background: p.swatch }}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase tracking-[0.18em] text-ink-mute">
                        {p.type}
                      </span>
                      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", s.tone)}>
                        {s.label}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-[18px] font-semibold leading-tight tracking-tight text-bark-900">
                      {p.name} {p.variant && <span className="text-ink-soft">· {p.variant}</span>}
                    </h3>
                    <div className="mt-0.5 text-[11px] text-ink-mute">SKU · {p.id}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase tracking-[0.16em] text-ink-mute">30d</div>
                    <div className="font-display text-[18px] font-semibold tracking-tight text-bark-900">
                      {p.used30d}
                    </div>
                  </div>
                </div>

                {/* Stock bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11px] text-ink-mute">
                    <span>Tồn kho</span>
                    <span>
                      <span className="font-semibold text-bark-900">{p.stock}</span>
                      <span className="mx-1">·</span>
                      nhập lại tại {p.lowAt}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-cream-200/60">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(ratio, 6)}%` }}
                      transition={{ duration: 0.7, delay: 0.1 + i * 0.04 }}
                      className={cn(
                        "h-full rounded-full bg-gradient-to-r",
                        p.stock === 0
                          ? "from-[#c66a55] to-[#7a3a2c]"
                          : p.stock <= p.lowAt
                          ? "from-[#d49a4c] to-[#8c5b1d]"
                          : "from-[#7c9a6a] to-[#4f6a3e]"
                      )}
                    />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-end gap-1.5">
                  <button className="rounded-full border border-bark-700/15 bg-white/65 px-3 py-1 text-[11px] font-semibold text-bark-800 hover:bg-white">
                    Nhập kho
                  </button>
                  <button className="rounded-full bg-bark-700 px-3 py-1 text-[11px] font-semibold text-cream-100 hover:bg-bark-800">
                    Chỉnh sửa
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

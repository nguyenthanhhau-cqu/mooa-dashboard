"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  UserPlus,
  Crown,
  Heart,
  Sparkles,
  AlertCircle,
  Search,
  Mail,
  MapPin,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { ChannelTag } from "@/components/ui/ChannelTag";
import { customers } from "@/lib/mock";
import { formatVND } from "@/lib/format";
import { cn } from "@/lib/cn";

const SEGMENTS = ["Tất cả", "VIP", "Loyal", "Mới", "Theo dõi"] as const;
type Seg = (typeof SEGMENTS)[number];

const tierTone: Record<string, string> = {
  VIP:        "bg-bark-700 text-cream-100",
  Loyal:      "bg-[#e6efde] text-[#4f6a3e]",
  "Mới":      "bg-[#dee5f0] text-[#3e548a]",
  "Theo dõi": "bg-[#f4dccf] text-[#9a4936]",
};

const tierIcon: Record<string, React.ElementType> = {
  VIP: Crown,
  Loyal: Heart,
  "Mới": Sparkles,
  "Theo dõi": AlertCircle,
};

export default function CustomersPage() {
  const [seg, setSeg] = useState<Seg>("Tất cả");
  const [q, setQ] = useState("");

  const filtered = useMemo(
    () =>
      customers.filter(
        (c) =>
          (seg === "Tất cả" || c.tier === seg) &&
          (q === "" || (c.name + (c.handle ?? "") + c.city).toLowerCase().includes(q.toLowerCase()))
      ),
    [seg, q]
  );

  const totals: Record<Seg, number> = {
    "Tất cả": customers.length,
    VIP: customers.filter((c) => c.tier === "VIP").length,
    Loyal: customers.filter((c) => c.tier === "Loyal").length,
    "Mới": customers.filter((c) => c.tier === "Mới").length,
    "Theo dõi": customers.filter((c) => c.tier === "Theo dõi").length,
  };

  const avgLTV = Math.round(
    customers.reduce((s, c) => s + c.totalSpent, 0) / customers.length
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Atelier · Khách hàng"
        title="Khách hàng"
        subtitle="Theo dõi LTV, đơn hàng và mức độ trung thành của từng khách."
        actions={
          <>
            <button className="hidden items-center gap-2 rounded-2xl border border-bark-700/15 bg-white/65 px-4 py-2.5 text-[13px] font-medium text-bark-800 backdrop-blur transition hover:bg-white md:inline-flex">
              <Mail className="h-4 w-4" /> Gửi chiến dịch
            </button>
            <button className="inline-flex items-center gap-2 rounded-2xl bg-bark-700 px-4 py-2.5 text-[13px] font-semibold text-cream-100 shadow-[0_12px_28px_-12px_rgba(76,52,39,0.55)] transition hover:bg-bark-800">
              <UserPlus className="h-4 w-4" /> Thêm khách
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: "Tổng khách",   value: customers.length,                                      sub: "+24 tháng này", accent: "from-bark-700 to-bark-900" },
          { label: "Khách VIP",    value: totals["VIP"],                                          sub: "Top 12% chi tiêu", accent: "from-[#b58a64] to-[#7a5a47]" },
          { label: "LTV trung bình", value: formatVND(avgLTV),                                    sub: "+140k vs Q1", accent: "from-[#7c9a6a] to-[#4f6a3e]" },
          { label: "Tỉ lệ quay lại", value: "42%",                                                sub: "Trung bình ngành 28%", accent: "from-[#d49a4c] to-[#8c5b1d]" },
        ].map((t, i) => (
          <motion.div
            key={t.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="glass-card p-5"
          >
            <div className="text-[11px] uppercase tracking-[0.2em] text-ink-mute">{t.label}</div>
            <div className="mt-2 flex items-center gap-3">
              <div className={cn("h-9 w-1.5 rounded-full bg-gradient-to-b", t.accent)} />
              <div className="font-display text-[24px] font-semibold leading-none tracking-tight text-bark-900 md:text-[26px]">
                {t.value}
              </div>
            </div>
            <div className="mt-2 text-[12px] text-ink-soft">{t.sub}</div>
          </motion.div>
        ))}
      </div>

      <Card>
        <CardHeader
          subtitle="Atelier · Danh sách"
          title="Danh sách khách hàng"
          action={
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Tìm theo tên, handle, thành phố…"
                className="w-64 rounded-xl border border-bark-700/10 bg-white/60 py-2 pl-9 pr-3 text-[13px] outline-none placeholder:text-ink-mute focus:bg-white"
              />
            </div>
          }
        />

        <div className="flex flex-wrap items-center gap-1.5">
          {SEGMENTS.map((s) => (
            <button
              key={s}
              onClick={() => setSeg(s)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition",
                seg === s
                  ? "bg-bark-700 text-cream-100 shadow-[0_8px_20px_-10px_rgba(76,52,39,0.55)]"
                  : "border border-bark-700/10 bg-white/55 text-ink-soft hover:bg-white"
              )}
            >
              {s}
              <span className={cn("rounded-full px-1.5 text-[10px] font-bold", seg === s ? "bg-cream-100/20 text-cream-100" : "bg-cream-200/80 text-bark-700")}>
                {totals[s]}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c, i) => {
            const Tier = tierIcon[c.tier];
            const loyalty = Math.min(99, Math.round(c.totalSpent / 50_000));
            return (
              <motion.article
                key={c.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="group relative overflow-hidden rounded-[26px] border border-bark-700/10 bg-white/55 p-5 backdrop-blur"
              >
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cream-300/40 blur-2xl" />
                <div className="flex items-start gap-3">
                  <div className={cn("grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br font-display text-[18px] font-semibold text-bark-900 ring-1 ring-bark-700/10", c.hue)}>
                    {c.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-display text-[18px] font-semibold tracking-tight text-bark-900">
                      {c.name}
                    </h3>
                    {c.handle && (
                      <div className="mt-0.5 text-[12px] text-ink-mute">@{c.handle}</div>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-soft">
                      <ChannelTag channel={c.channel} size="sm" />
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {c.city}</span>
                      <span>· từ {c.joined}</span>
                    </div>
                  </div>
                  <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold", tierTone[c.tier])}>
                    <Tier className="h-3 w-3" /> {c.tier}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-bark-700/10 bg-cream-50/60 p-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.16em] text-ink-mute">Chi tiêu</div>
                    <div className="font-display text-[16px] font-semibold text-bark-900">
                      {formatVND(c.totalSpent)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.16em] text-ink-mute">Đơn</div>
                    <div className="font-display text-[18px] font-semibold text-bark-900">
                      {c.orders}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.16em] text-ink-mute">Loyalty</div>
                    <div className="font-display text-[18px] font-semibold text-bark-900">
                      {loyalty}%
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="text-[11px] text-ink-mute">Đơn gần đây</div>
                  <div className="mt-1.5 flex items-center gap-1">
                    {Array.from({ length: Math.min(c.orders, 8) }).map((_, k) => (
                      <span
                        key={k}
                        className={cn(
                          "h-2 flex-1 rounded-full",
                          k % 4 === 0 ? "bg-bark-700" : "bg-cream-300"
                        )}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button className="flex-1 rounded-xl bg-bark-700 py-2 text-[12px] font-semibold text-cream-100 transition hover:bg-bark-800">
                    Xem hồ sơ
                  </button>
                  <button className="grid h-9 w-9 place-items-center rounded-xl border border-bark-700/10 bg-white/65 text-bark-800 hover:bg-white">
                    <Mail className="h-4 w-4" />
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

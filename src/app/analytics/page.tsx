"use client";

import { Fragment } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight, Calendar, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { AreaChart } from "@/components/charts/AreaChart";
import { BarChart } from "@/components/charts/BarChart";
import { DonutChart } from "@/components/charts/DonutChart";
import { channelMix, monthlyRevenue, ordersTrend, inventory } from "@/lib/mock";
import { formatVND } from "@/lib/format";
import { cn } from "@/lib/cn";

export default function AnalyticsPage() {
  const topCharms = [...inventory]
    .filter((i) => i.type === "Charm")
    .sort((a, b) => b.used30d - a.used30d)
    .slice(0, 5);
  const maxUsed = topCharms[0]?.used30d || 1;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Atelier · Phân tích"
        title="Phân tích"
        subtitle="Doanh thu, kênh bán và charm bán chạy — trực quan trên 1 màn hình."
        actions={
          <>
            <button className="hidden items-center gap-2 rounded-2xl border border-bark-700/15 bg-white/65 px-4 py-2.5 text-[13px] font-medium text-bark-800 backdrop-blur transition hover:bg-white md:inline-flex">
              <Calendar className="h-4 w-4" /> 12 tháng qua
            </button>
            <button className="inline-flex items-center gap-2 rounded-2xl bg-bark-700 px-4 py-2.5 text-[13px] font-semibold text-cream-100 shadow-[0_12px_28px_-12px_rgba(76,52,39,0.55)] transition hover:bg-bark-800">
              <Sparkles className="h-4 w-4" /> Tạo insight
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Doanh thu thuần", value: formatVND(85_900_000), delta: "+18.3%",  up: true },
          { label: "Biên lợi nhuận",  value: "62.4%",               delta: "+2.1 pts", up: true },
          { label: "Tỉ lệ hoàn",      value: "1.9%",                delta: "-0.4 pts", up: true },
          { label: "Lượt truy cập",   value: "284k",                delta: "-3.2%",    up: false },
        ].map((k, i) => (
          <motion.div
            key={k.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="glass-card p-5"
          >
            <div className="text-[11px] uppercase tracking-[0.2em] text-ink-mute">{k.label}</div>
            <div className="mt-2 font-display text-[24px] font-semibold tracking-tight text-bark-900 md:text-[28px]">
              {k.value}
            </div>
            <span
              className={cn(
                "mt-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold",
                k.up ? "bg-[#e6efde] text-[#4f6a3e]" : "bg-[#f4dccf] text-[#9a4936]"
              )}
            >
              {k.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
              {k.delta}
            </span>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            subtitle="Atelier · Doanh thu"
            title="Doanh thu hàng tháng (triệu đ)"
            action={
              <div className="flex items-center gap-1">
                {["1T", "3T", "6T", "12T", "Tất cả"].map((p, i) => (
                  <button
                    key={p}
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-[11px] font-medium transition",
                      i === 3
                        ? "bg-bark-700 text-cream-100"
                        : "border border-bark-700/10 bg-white/55 text-ink-soft hover:bg-white"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            }
          />
          <AreaChart
            data={monthlyRevenue.map((m) => ({ label: m.m, value: m.v }))}
            height={260}
          />
        </Card>

        <Card>
          <CardHeader subtitle="Atelier · Kênh" title="Phân bổ kênh bán" />
          <DonutChart data={channelMix} />
          <div className="mt-4 rounded-2xl border border-bark-700/10 bg-cream-50/60 p-3 text-[12px] leading-relaxed text-ink-soft">
            Facebook vẫn dẫn đầu. Instagram tăng nhanh nhất quý này với{" "}
            <span className="font-semibold text-[#4f6a3e]">+38%</span>.
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader subtitle="Atelier · Hoạt động" title="Đơn theo ngày" />
          <BarChart
            data={ordersTrend.map((d) => ({ label: d.d, value: d.v }))}
            height={220}
          />
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader
            subtitle="Atelier · Charm"
            title="Top charm dùng nhiều nhất (30d)"
            action={
              <button className="rounded-xl border border-bark-700/10 bg-white/55 px-3 py-1.5 text-[12px] font-medium text-bark-800 hover:bg-white">
                Xuất CSV
              </button>
            }
          />
          <ul className="flex flex-col gap-3">
            {topCharms.map((p, i) => {
              const pct = Math.round((p.used30d / maxUsed) * 100);
              return (
                <motion.li
                  key={p.id}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-4"
                >
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-bark-700/10 font-display text-[14px] font-semibold text-bark-700">
                    {i + 1}
                  </div>
                  <div className={cn("h-10 w-10 rounded-xl bg-gradient-to-br ring-1 ring-bark-700/10", p.hue)} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13.5px] font-semibold text-bark-900">{p.name}</div>
                    <div className="text-[11px] text-ink-mute">Charm · SKU {p.id}</div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-cream-200/70">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, delay: 0.1 + i * 0.05 }}
                        className="h-full rounded-full bg-gradient-to-r from-bark-700 to-bark-500"
                      />
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-[18px] font-semibold text-bark-900">
                      {p.used30d}
                    </div>
                    <div className="text-[11px] text-ink-mute">đã dùng</div>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        </Card>
      </div>

      <Card>
        <CardHeader
          subtitle="Atelier · Cohort"
          title="Tỉ lệ khách quay lại theo tháng"
          action={
            <span className="rounded-full bg-[#e6efde] px-2.5 py-1 text-[11px] font-semibold text-[#4f6a3e]">
              Tốt
            </span>
          }
        />
        <div className="overflow-x-auto">
          <div className="min-w-[640px]">
            <div className="grid grid-cols-[80px_repeat(8,1fr)] gap-1.5 text-[11px] text-ink-mute">
              <div></div>
              {["M0","M1","M2","M3","M4","M5","M6","M7"].map((m) => (
                <div key={m} className="px-2 py-1 text-center font-medium">{m}</div>
              ))}
              {["T1", "T2", "T3", "T4", "T5", "T6"].map((row, r) => (
                <Fragment key={row}>
                  <div className="px-2 py-2 font-semibold text-bark-900">{row}</div>
                  {Array.from({ length: 8 }).map((_, c) => {
                    const intensity = Math.max(0, 1 - c * 0.11 - r * 0.04);
                    return (
                      <motion.div
                        key={`${row}-${c}`}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: r * 0.03 + c * 0.02 }}
                        className="h-9 rounded-lg text-center text-[10px] font-semibold"
                        style={{
                          background: `rgba(76, 52, 39, ${0.08 + intensity * 0.55})`,
                          color: intensity > 0.5 ? "#fbf7f1" : "#4c3427",
                          display: "grid",
                          placeItems: "center",
                        }}
                      >
                        {Math.round(intensity * 100)}%
                      </motion.div>
                    );
                  })}
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  Download,
  Filter,
  ChevronDown,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { ALL_STATUSES, type OrderStatus } from "@/components/ui/StatusTag";
import { ALL_CHANNELS, type ChannelId } from "@/components/ui/ChannelTag";
import { OrderCard } from "@/components/orders/OrderCard";
import { CreateOrderDrawer } from "@/components/orders/CreateOrderDrawer";
import { orders, orderTotals } from "@/lib/mock";
import { formatVND } from "@/lib/format";
import { cn } from "@/lib/cn";

type StatusFilter = "Tất cả" | OrderStatus;
type ChannelFilter = "Tất cả" | ChannelId;

export default function OrdersPage() {
  const [statusF, setStatusF] = useState<StatusFilter>("Tất cả");
  const [channelF, setChannelF] = useState<ChannelFilter>("Tất cả");
  const [query, setQuery] = useState("");
  const [openDrawer, setOpenDrawer] = useState(false);

  const filtered = useMemo(
    () =>
      orders.filter((o) => {
        if (statusF !== "Tất cả" && o.status !== statusF) return false;
        if (channelF !== "Tất cả" && o.channel !== channelF) return false;
        if (query) {
          const q = query.toLowerCase();
          const blob = (
            o.id +
            " " +
            o.customer.name +
            " " +
            (o.customer.handle ?? "") +
            " " +
            o.items.map((i) => i.tagName + " " + i.charm).join(" ") +
            " " +
            (o.marketplaceOrderId ?? "")
          ).toLowerCase();
          if (!blob.includes(q)) return false;
        }
        return true;
      }),
    [statusF, channelF, query]
  );

  // Build counts dynamically so adding/removing a status only requires
  // touching `ALL_STATUSES` in src/components/ui/StatusTag.tsx.
  const counts = ALL_STATUSES.reduce<Record<StatusFilter, number>>(
    (acc, s) => {
      acc[s] = 0;
      return acc;
    },
    { "Tất cả": orders.length } as Record<StatusFilter, number>
  );
  orders.forEach((o) => {
    counts[o.status] += 1;
  });

  const totals = orders.reduce(
    (acc, o) => {
      const t = orderTotals(o);
      acc.revenue += t.revenue;
      acc.deposit += o.deposit;
      acc.open += o.status === "Delivered" ? 0 : 1;
      return acc;
    },
    { revenue: 0, deposit: 0, open: 0 }
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Atelier · Quản lý đơn hàng"
        title="Đơn hàng"
        subtitle="Tag, charm, collar, áo — đơn lẻ hay kết hợp, quản lý đa kênh ở một nơi."
        actions={
          <>
            <button className="hidden items-center gap-2 rounded-2xl border border-bark-700/15 bg-white/65 px-4 py-2.5 text-[13px] font-medium text-bark-800 backdrop-blur transition hover:bg-white md:inline-flex">
              <Download className="h-4 w-4" /> Xuất Excel
            </button>
            <button
              onClick={() => setOpenDrawer(true)}
              className="inline-flex items-center gap-2 rounded-2xl bg-bark-700 px-4 py-2.5 text-[13px] font-semibold text-cream-100 shadow-[0_12px_28px_-12px_rgba(76,52,39,0.55)] transition hover:bg-bark-800"
            >
              <Plus className="h-4 w-4" /> Tạo đơn mới
            </button>
          </>
        }
      />

      {/* Summary tiles */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: "Tổng đơn", value: orders.length, accent: "from-bark-700 to-bark-900" },
          { label: "Đơn đang xử lý", value: totals.open, accent: "from-[#d49a4c] to-[#9a6321]" },
          { label: "Doanh thu", value: formatVND(totals.revenue), accent: "from-[#7c9a6a] to-[#4f6a3e]" },
          { label: "Đã đặt cọc", value: formatVND(totals.deposit), accent: "from-[#b58a64] to-[#7a5a47]" },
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
          </motion.div>
        ))}
      </div>

      {/* Toolbar */}
      <Card>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["Tất cả", ...ALL_STATUSES] as StatusFilter[]).map((s) => (
              <button
                key={s}
                onClick={() => setStatusF(s)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-medium transition",
                  statusF === s
                    ? "bg-bark-700 text-cream-100 shadow-[0_8px_20px_-10px_rgba(76,52,39,0.55)]"
                    : "border border-bark-700/10 bg-white/55 text-ink-soft hover:bg-white"
                )}
              >
                {s}
                <span className={cn("rounded-full px-1.5 text-[10px] font-bold", statusF === s ? "bg-cream-100/20 text-cream-100" : "bg-cream-200/80 text-bark-700")}>
                  {counts[s]}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm tên khách, tag, mã đơn…"
                className="w-64 rounded-xl border border-bark-700/10 bg-white/60 py-2 pl-9 pr-3 text-[13px] outline-none placeholder:text-ink-mute focus:bg-white"
              />
            </div>
            <div className="relative">
              <select
                value={channelF}
                onChange={(e) => setChannelF(e.target.value as ChannelFilter)}
                className="appearance-none rounded-xl border border-bark-700/10 bg-white/60 py-2 pl-3 pr-9 text-[12px] font-medium text-bark-800 outline-none focus:bg-white"
              >
                <option value="Tất cả">Tất cả kênh</option>
                {ALL_CHANNELS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-mute" />
            </div>
            <button className="inline-flex items-center gap-1.5 rounded-xl border border-bark-700/10 bg-white/60 px-3 py-2 text-[12px] font-medium text-bark-800 hover:bg-white">
              <Filter className="h-3.5 w-3.5" /> Bộ lọc
            </button>
          </div>
        </div>
      </Card>

      {/* Order cards */}
      <div className="flex flex-col gap-3">
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-bark-700/20 bg-white/40 px-6 py-16 text-center">
            <div className="font-display text-[20px] font-semibold text-bark-900">Không tìm thấy đơn nào</div>
            <p className="mt-1 text-[13px] text-ink-soft">Thử bỏ bớt bộ lọc hoặc đổi từ khoá tìm kiếm.</p>
          </div>
        ) : (
          filtered.map((o, i) => <OrderCard key={o.id} order={o} defaultOpen={i === 0} />)
        )}
      </div>

      <CreateOrderDrawer open={openDrawer} onClose={() => setOpenDrawer(false)} />
    </div>
  );
}

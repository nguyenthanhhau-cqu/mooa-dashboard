"use client";

import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card, CardHeader } from "@/components/ui/Card";
import { StatusTag } from "@/components/ui/StatusTag";
import { ChannelTag } from "@/components/ui/ChannelTag";
import { ColorSwatch } from "@/components/ui/ColorSwatch";
import { AreaChart } from "@/components/charts/AreaChart";
import { DonutChart } from "@/components/charts/DonutChart";
import {
  DollarSign,
  ShoppingBag,
  Package,
  Users,
  ArrowUpRight,
  AlertTriangle,
  Calendar,
  Filter,
  Plus,
  ChevronRight,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  orders,
  inventory,
  monthlyRevenue,
  channelMix,
  orderTotals,
  staff,
} from "@/lib/mock";
import { formatVND } from "@/lib/format";
import { cn } from "@/lib/cn";

export default function DashboardPage() {
  const lowStock = inventory
    .filter((p) => p.stock <= p.lowAt)
    .sort((a, b) => a.stock - b.stock);

  const totalRevenue = orders.reduce((s, o) => s + orderTotals(o).revenue, 0);
  const totalUnits = orders.reduce((s, o) => s + orderTotals(o).units, 0);
  const openOrders = orders.filter((o) => o.status !== "Delivered").length;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Atelier · Tổng quan"
        title="Chào Anh Le 👋"
        subtitle={`Hôm nay có ${openOrders} đơn cần xử lý và ${lowStock.length} mặt hàng cần nhập thêm.`}
        actions={
          <>
            <button className="hidden items-center gap-2 rounded-2xl border border-bark-700/15 bg-white/65 px-4 py-2.5 text-[13px] font-medium text-bark-800 backdrop-blur transition hover:bg-white md:inline-flex">
              <Calendar className="h-4 w-4" /> 30 ngày qua
            </button>
            <Link
              href="/orders"
              className="inline-flex items-center gap-2 rounded-2xl bg-bark-700 px-4 py-2.5 text-[13px] font-semibold text-cream-100 shadow-[0_12px_28px_-12px_rgba(76,52,39,0.55)] transition hover:bg-bark-800"
            >
              <Plus className="h-4 w-4" /> Tạo đơn mới
            </Link>
          </>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Doanh thu tháng"
          value={formatVND(totalRevenue)}
          delta="+12.4%"
          trend="up"
          icon={DollarSign}
          sparkline={[12, 14, 13, 18, 22, 21, 25, 28, 31, 30, 34, 38]}
          caption="so với tháng trước"
          delay={0.02}
        />
        <StatCard
          label="Đơn hàng"
          value={String(orders.length)}
          delta="+8.1%"
          trend="up"
          icon={ShoppingBag}
          sparkline={[20, 22, 21, 28, 26, 32, 36, 34, 38, 41, 44, 46]}
          caption="đơn tháng này"
          delay={0.06}
        />
        <StatCard
          label="Sản phẩm bán"
          value={String(totalUnits)}
          delta="+5.2%"
          trend="up"
          icon={Package}
          sparkline={[40, 38, 44, 42, 50, 54, 58, 62, 60, 66, 70, 74]}
          caption="tag + combo"
          delay={0.10}
        />
        <StatCard
          label="Khách hàng"
          value="912"
          delta="-1.6%"
          trend="down"
          icon={Users}
          sparkline={[60, 64, 62, 70, 72, 71, 76, 80, 78, 74, 72, 70]}
          caption="hoạt động 30d"
          delay={0.14}
        />
      </div>

      {/* Revenue + Channel mix */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            subtitle="Atelier · Doanh thu"
            title="Doanh thu theo tháng"
            action={
              <div className="flex items-center gap-2">
                <span className="hidden items-center gap-1.5 rounded-full bg-[#e6efde] px-2.5 py-1 text-[11px] font-semibold text-[#4f6a3e] md:inline-flex">
                  <ArrowUpRight className="h-3 w-3" /> +18.3% YoY
                </span>
                <button className="inline-flex items-center gap-2 rounded-xl border border-bark-700/10 bg-white/65 px-3 py-1.5 text-[12px] font-medium text-bark-800 transition hover:bg-white">
                  <Filter className="h-3.5 w-3.5" /> Tháng
                </button>
              </div>
            }
          />
          <div className="flex items-end gap-6">
            <div>
              <div className="font-display text-[34px] font-semibold leading-none tracking-tight text-bark-900 md:text-[40px]">
                {formatVND(85_900_000)}
              </div>
              <div className="mt-1 text-[12px] text-ink-mute">
                12 tháng gần nhất
              </div>
            </div>
          </div>
          <div className="mt-4">
            <AreaChart
              data={monthlyRevenue.map((m) => ({ label: m.m, value: m.v }))}
              height={240}
            />
          </div>
        </Card>

        <Card>
          <CardHeader
            subtitle="Atelier · Kênh bán"
            title="Hiệu suất kênh"
            action={
              <Link href="/analytics" className="inline-flex items-center gap-1 text-[12px] font-medium text-bark-700 hover:underline">
                Chi tiết <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="flex flex-col items-center gap-4">
            <DonutChart data={channelMix} />
            <div className="w-full rounded-2xl border border-bark-700/10 bg-white/50 p-3 text-[12px] text-ink-soft">
              <span className="font-semibold text-bark-900">Facebook</span> vẫn là kênh chủ lực, tăng{" "}
              <span className="font-semibold text-[#4f6a3e]">+14.2%</span> so với tháng trước.
            </div>
          </div>
        </Card>
      </div>

      {/* Recent orders + low stock */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2 overflow-hidden">
          <CardHeader
            subtitle="Atelier · Hoạt động"
            title="Đơn hàng gần đây"
            action={
              <Link href="/orders" className="inline-flex items-center gap-1 text-[12px] font-medium text-bark-700 hover:underline">
                Xem tất cả <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="-mx-2 overflow-x-auto">
            <table className="min-w-[640px] w-full text-left text-[13px]">
              <thead>
                <tr className="text-[11px] uppercase tracking-[0.16em] text-ink-mute">
                  <th className="px-3 py-2 font-medium">Mã đơn</th>
                  <th className="px-3 py-2 font-medium">Khách hàng</th>
                  <th className="px-3 py-2 font-medium">Tag</th>
                  <th className="px-3 py-2 font-medium">Trạng thái</th>
                  <th className="px-3 py-2 text-right font-medium">Doanh thu</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 6).map((o, i) => {
                  const t = orderTotals(o);
                  return (
                    <motion.tr
                      key={o.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="rounded-2xl border-t border-bark-700/[0.06] transition hover:bg-white/55"
                    >
                      <td className="px-3 py-3 font-semibold text-bark-900">{o.id}</td>
                      <td className="px-3 py-3">
                        <div className="flex flex-col">
                          <span className="text-bark-900">{o.customer.name}</span>
                          <ChannelTag channel={o.channel} size="sm" />
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-col gap-1">
                          {o.items.slice(0, 2).map((it, ii) => (
                            <div key={ii} className="flex items-center gap-2 text-ink-soft">
                              <ColorSwatch color={it.color} />
                              <span className="font-medium text-bark-900">{it.tagName}</span>
                              <span className="text-[11.5px]">· {it.charm}</span>
                            </div>
                          ))}
                          {o.items.length > 2 && (
                            <span className="text-[11px] text-ink-mute">+ {o.items.length - 2} item</span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3"><StatusTag status={o.status} /></td>
                      <td className="px-3 py-3 text-right font-semibold text-bark-900">
                        {formatVND(t.revenue)}
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader
            subtitle="Atelier · Tồn kho"
            title="Cảnh báo sắp hết"
            action={
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f4dccf] px-2.5 py-1 text-[11px] font-semibold text-[#9a4936]">
                <AlertTriangle className="h-3 w-3" /> {lowStock.length}
              </span>
            }
          />
          <ul className="flex flex-col gap-3">
            {lowStock.slice(0, 4).map((p, i) => {
              const pct = Math.min(100, (p.stock / Math.max(p.lowAt, 1)) * 100);
              return (
                <motion.li
                  key={p.id}
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-2xl border border-bark-700/10 bg-white/55 p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className={`h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br ${p.hue} ring-1 ring-bark-700/10`} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-semibold text-bark-900">
                        {p.name} {p.variant && <span className="text-ink-mute">· {p.variant}</span>}
                      </div>
                      <div className="text-[11px] text-ink-mute">{p.type} · {p.id}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[13px] font-semibold text-bark-900">
                        {p.stock}
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-ink-mute">
                        còn lại
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-cream-200/60">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, delay: 0.1 + i * 0.05 }}
                      className="h-full rounded-full bg-gradient-to-r from-[#c66a55] to-[#d49a4c]"
                    />
                  </div>
                </motion.li>
              );
            })}
          </ul>
          <Link
            href="/inventory"
            className="mt-4 flex w-full items-center justify-center rounded-2xl border border-bark-700/15 bg-white/55 py-2.5 text-[13px] font-semibold text-bark-800 transition hover:bg-white"
          >
            Mở tồn kho
          </Link>
        </Card>
      </div>

      {/* Staff workload + Conversion tiles */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            subtitle="Atelier · Đội ngũ"
            title="Khối lượng công việc nhân viên"
            action={
              <Link href="/staff" className="inline-flex items-center gap-1 text-[12px] font-medium text-bark-700 hover:underline">
                Quản lý đội ngũ <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {staff.map((s, i) => (
              <motion.div
                key={s.initials}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-3 rounded-2xl border border-bark-700/10 bg-white/55 p-3"
              >
                <div className={cn("grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br text-[12px] font-bold text-bark-900 ring-1 ring-bark-700/10", s.hue)}>
                  {s.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-semibold text-bark-900">
                    {s.name}
                  </div>
                  <div className="text-[11px] text-ink-mute">{s.role}</div>
                </div>
                <div className="text-right">
                  <div className="font-display text-[18px] font-semibold text-bark-900">{s.activeTasks}</div>
                  <div className="text-[10px] uppercase tracking-wider text-ink-mute">đơn</div>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader subtitle="Atelier · Hiệu quả" title="Chỉ số chính" />
          <div className="flex flex-col gap-3">
            {[
              { title: "Tỉ lệ chuyển đổi", value: "4.82%", delta: "+0.6 pts", up: true },
              { title: "Giá trị đơn TB", value: formatVND(184_000), delta: "+12k", up: true },
              { title: "Tỉ lệ khách quay lại", value: "38%", delta: "+3.4%", up: true },
            ].map((c, i) => (
              <motion.div
                key={c.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-2xl border border-bark-700/10 bg-cream-50/60 p-3"
              >
                <div className="text-[11px] uppercase tracking-[0.18em] text-ink-mute">{c.title}</div>
                <div className="mt-1 flex items-baseline justify-between">
                  <div className="font-display text-[22px] font-semibold tracking-tight text-bark-900">
                    {c.value}
                  </div>
                  <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", c.up ? "bg-[#e6efde] text-[#4f6a3e]" : "bg-[#f4dccf] text-[#9a4936]")}>
                    {c.delta}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import {
  UserPlus,
  Crown,
  Hammer,
  Megaphone,
  Truck,
  Shield,
  Mail,
  Phone,
  Activity,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { StatusTag } from "@/components/ui/StatusTag";
import { orders, orderTotals, staff } from "@/lib/mock";
import { formatVND } from "@/lib/format";
import { cn } from "@/lib/cn";

const roleIcon = {
  Owner:      Crown,
  Operations: Shield,
  Atelier:    Hammer,
  Marketing:  Megaphone,
  Shipper:    Truck,
} as const;

const roleTone: Record<string, string> = {
  Owner:      "bg-bark-700 text-cream-100",
  Operations: "bg-[#dee5f0] text-[#3e548a]",
  Atelier:    "bg-[#efe2cf] text-[#7a5125]",
  Marketing:  "bg-[#f6e1eb] text-[#9a3c6a]",
  Shipper:    "bg-[#e6efde] text-[#4f6a3e]",
};

export default function StaffPage() {
  // Group orders by assignee
  const byStaff = staff.map((s) => {
    const myOrders = orders.filter((o) => o.assignedTo === s.initials);
    const revenue = myOrders.reduce((sum, o) => sum + orderTotals(o).revenue, 0);
    const open = myOrders.filter((o) => o.status !== "Delivered").length;
    return { staff: s, myOrders, revenue, open };
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Atelier · Đội ngũ"
        title="Đội ngũ & nhân sự"
        subtitle="Phân công, theo dõi khối lượng công việc và năng suất của từng thành viên."
        actions={
          <button className="inline-flex items-center gap-2 rounded-2xl bg-bark-700 px-4 py-2.5 text-[13px] font-semibold text-cream-100 shadow-[0_12px_28px_-12px_rgba(76,52,39,0.55)] transition hover:bg-bark-800">
            <UserPlus className="h-4 w-4" /> Mời thành viên
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: "Thành viên",       value: staff.length,                                          accent: "from-bark-700 to-bark-900" },
          { label: "Đơn đang xử lý",   value: byStaff.reduce((s, b) => s + b.open, 0),               accent: "from-[#d49a4c] to-[#9a6321]" },
          { label: "Doanh thu phụ trách", value: formatVND(byStaff.reduce((s, b) => s + b.revenue, 0)), accent: "from-[#7c9a6a] to-[#4f6a3e]" },
          { label: "Năng suất TB",     value: "94%",                                                  accent: "from-[#b58a64] to-[#7a5a47]" },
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

      <Card>
        <CardHeader subtitle="Atelier · Đội ngũ" title="Thành viên" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {byStaff.map((b, i) => {
            const Icon = roleIcon[b.staff.role];
            return (
              <motion.article
                key={b.staff.initials}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="relative overflow-hidden rounded-[26px] border border-bark-700/10 bg-white/55 p-5 backdrop-blur"
              >
                <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-cream-300/40 blur-2xl" />
                <div className="flex items-center gap-3">
                  <div className={cn("grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br font-display text-[18px] font-semibold text-bark-900 ring-1 ring-bark-700/10", b.staff.hue)}>
                    {b.staff.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-display text-[18px] font-semibold tracking-tight text-bark-900">
                      {b.staff.name}
                    </h3>
                    <span className={cn("mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold", roleTone[b.staff.role])}>
                      <Icon className="h-3 w-3" />
                      {b.staff.role}
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-bark-700/10 bg-cream-50/60 p-3 text-center">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.16em] text-ink-mute">Đơn</div>
                    <div className="font-display text-[18px] font-semibold text-bark-900">{b.myOrders.length}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.16em] text-ink-mute">Đang xử lý</div>
                    <div className="font-display text-[18px] font-semibold text-bark-900">{b.open}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.16em] text-ink-mute">Doanh thu</div>
                    <div className="font-display text-[14px] font-semibold text-bark-900">
                      {formatVND(b.revenue)}
                    </div>
                  </div>
                </div>

                {/* Recent orders strip */}
                {b.myOrders.length > 0 && (
                  <div className="mt-4">
                    <div className="text-[11px] uppercase tracking-[0.18em] text-ink-mute mb-2">
                      Đơn gần đây
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {b.myOrders.slice(0, 3).map((o) => (
                        <div key={o.id} className="flex items-center justify-between rounded-xl border border-bark-700/10 bg-white/55 px-2.5 py-1.5 text-[12px]">
                          <span className="font-semibold text-bark-900">{o.id}</span>
                          <span className="truncate px-2 text-ink-soft">{o.customer.name}</span>
                          <StatusTag status={o.status} size="sm" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-4 flex items-center gap-2 text-[11px] text-ink-mute">
                  <Activity className="h-3 w-3" /> Hoạt động cuối: hôm nay
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button className="flex-1 rounded-xl bg-bark-700 py-2 text-[12px] font-semibold text-cream-100 transition hover:bg-bark-800">
                    Xem hồ sơ
                  </button>
                  <button className="grid h-9 w-9 place-items-center rounded-xl border border-bark-700/10 bg-white/65 text-bark-800 hover:bg-white" aria-label="Email">
                    <Mail className="h-4 w-4" />
                  </button>
                  <button className="grid h-9 w-9 place-items-center rounded-xl border border-bark-700/10 bg-white/65 text-bark-800 hover:bg-white" aria-label="Gọi">
                    <Phone className="h-4 w-4" />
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

"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

export function StatCard({
  label,
  value,
  delta,
  trend,
  icon: Icon,
  sparkline,
  caption,
  delay = 0,
}: {
  label: string;
  value: string;
  delta: string;
  trend: "up" | "down";
  icon: LucideIcon;
  sparkline: number[];
  caption?: string;
  delay?: number;
}) {
  const up = trend === "up";
  const max = Math.max(...sparkline);
  const min = Math.min(...sparkline);
  const W = 120;
  const H = 36;
  const step = W / (sparkline.length - 1);
  const points = sparkline
    .map((v, i) => `${(i * step).toFixed(1)},${(H - ((v - min) / (max - min || 1)) * H).toFixed(1)}`)
    .join(" ");

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="glass-card relative overflow-hidden p-5 md:p-6"
    >
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-cream-300/40 blur-2xl" />
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink-mute">
            {label}
          </div>
          <div className="mt-2 font-display text-[34px] font-semibold leading-none tracking-tight text-bark-900">
            {value}
          </div>
        </div>
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-cream-200 to-cream-300/80 text-bark-700 ring-1 ring-bark-700/10">
          <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between gap-4">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold",
              up
                ? "bg-[#e6efde] text-[#4f6a3e]"
                : "bg-[#f4dccf] text-[#9a4936]"
            )}
          >
            {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {delta}
          </span>
          {caption && (
            <span className="text-[12px] text-ink-mute">{caption}</span>
          )}
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} className="h-9 w-28 shrink-0">
          <defs>
            <linearGradient id={`spark-${label.replace(/\s/g, "")}`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%"   stopColor={up ? "#7c9a6a" : "#c66a55"} />
              <stop offset="100%" stopColor={up ? "#4c3427" : "#7a3a2c"} />
            </linearGradient>
          </defs>
          <polyline
            fill="none"
            stroke={`url(#spark-${label.replace(/\s/g, "")})`}
            strokeWidth={2}
            strokeLinecap="round"
            points={points}
          />
        </svg>
      </div>
    </motion.div>
  );
}

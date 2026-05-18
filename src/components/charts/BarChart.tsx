"use client";

import { motion } from "framer-motion";

export function BarChart({
  data,
  height = 220,
}: {
  data: { label: string; value: number }[];
  height?: number;
}) {
  const max = Math.max(...data.map((d) => d.value)) * 1.15 || 1;

  return (
    <div className="w-full">
      <div
        className="flex items-stretch gap-3"
        style={{ height }}
        aria-hidden
      >
        {data.map((d, i) => {
          const h = (d.value / max) * 100;
          return (
            <div
              key={d.label}
              className="flex flex-1 flex-col justify-end"
            >
              <motion.div
                className="w-full overflow-hidden rounded-t-2xl bg-gradient-to-t from-bark-800 via-bark-700 to-bark-500 shadow-[0_8px_24px_-8px_rgba(76,52,39,0.45)]"
                style={{ height: `${h}%` }}
                initial={{ scaleY: 0, transformOrigin: "bottom" }}
                animate={{ scaleY: 1 }}
                transition={{ delay: i * 0.04, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="h-2 w-full bg-white/20" />
              </motion.div>
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex">
        {data.map((d) => (
          <span
            key={d.label}
            className="flex-1 text-center text-[11px] font-medium text-ink-mute"
          >
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

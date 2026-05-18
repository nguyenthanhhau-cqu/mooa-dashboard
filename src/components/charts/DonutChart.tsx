"use client";

import { motion } from "framer-motion";

export function DonutChart({
  data,
  size = 180,
  thickness = 22,
}: {
  data: { name: string; value: number; color: string }[];
  size?: number;
  thickness?: number;
}) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = size / 2 - thickness / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex items-center gap-6">
      <svg viewBox={`0 0 ${size} ${size}`} className="shrink-0" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(76,52,39,0.08)"
          strokeWidth={thickness}
        />
        {data.map((d, i) => {
          const len = (d.value / total) * c;
          const seg = (
            <motion.circle
              key={d.name}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={d.color}
              strokeWidth={thickness}
              strokeDasharray={`${len} ${c - len}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 + i * 0.08, duration: 0.5 }}
            />
          );
          offset += len;
          return seg;
        })}
        <text
          x="50%"
          y="46%"
          textAnchor="middle"
          className="fill-ink-mute"
          style={{ fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase" }}
        >
          Channel
        </text>
        <text
          x="50%"
          y="58%"
          textAnchor="middle"
          className="fill-bark-900"
          style={{ fontSize: 22, fontWeight: 700, fontFamily: "var(--font-fraunces)" }}
        >
          {total}%
        </text>
      </svg>

      <ul className="flex flex-col gap-2">
        {data.map((d) => (
          <li key={d.name} className="flex items-center gap-3 text-[13px]">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ background: d.color }}
            />
            <span className="text-ink-soft">{d.name}</span>
            <span className="ml-auto font-semibold text-bark-900">{d.value}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

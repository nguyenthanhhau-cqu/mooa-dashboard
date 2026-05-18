"use client";

import { motion } from "framer-motion";
import { useId } from "react";

export function AreaChart({
  data,
  height = 220,
  showLabels = true,
}: {
  data: { label: string; value: number }[];
  height?: number;
  showLabels?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const w = 600;
  const h = height;
  const pad = 24;
  const max = Math.max(...data.map((d) => d.value)) * 1.15 || 1;
  const min = 0;
  const step = (w - pad * 2) / (data.length - 1);

  const points = data.map((d, i) => ({
    x: pad + step * i,
    y: h - pad - ((d.value - min) / (max - min)) * (h - pad * 2),
  }));

  // smooth Catmull–Rom -> Bezier
  const path = points
    .map((p, i, arr) => {
      if (i === 0) return `M ${p.x},${p.y}`;
      const prev = arr[i - 1];
      const cpx = (prev.x + p.x) / 2;
      return `C ${cpx},${prev.y} ${cpx},${p.y} ${p.x},${p.y}`;
    })
    .join(" ");

  const area = `${path} L ${points[points.length - 1].x},${h - pad} L ${points[0].x},${h - pad} Z`;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full">
        <defs>
          <linearGradient id={`fill-${id}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%"  stopColor="#7a5a47" stopOpacity="0.32" />
            <stop offset="60%" stopColor="#7a5a47" stopOpacity="0.10" />
            <stop offset="100%" stopColor="#7a5a47" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`stroke-${id}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%"   stopColor="#4c3427" />
            <stop offset="100%" stopColor="#a8794f" />
          </linearGradient>
        </defs>

        {/* horizontal grid */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <line
            key={t}
            x1={pad}
            x2={w - pad}
            y1={pad + t * (h - pad * 2)}
            y2={pad + t * (h - pad * 2)}
            stroke="rgba(76,52,39,0.07)"
            strokeDasharray="4 6"
          />
        ))}

        <motion.path
          d={area}
          fill={`url(#fill-${id})`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        />
        <motion.path
          d={path}
          fill="none"
          stroke={`url(#stroke-${id})`}
          strokeWidth={2.5}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        />

        {points.map((p, i) => (
          <motion.circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={3}
            fill="#fbf7f1"
            stroke="#4c3427"
            strokeWidth={2}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4 + i * 0.05 }}
          />
        ))}
      </svg>

      {showLabels && (
        <div className="mt-2 flex justify-between px-3 text-[11px] font-medium text-ink-mute">
          {data.map((d) => (
            <span key={d.label}>{d.label}</span>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Download,
  Wand2,
  Ruler,
  Circle as CircleIcon,
  Image as ImageIcon,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { TagPreview } from "@/components/playground/TagPreview";
import { downloadTagPng } from "@/lib/exportTag";
import { TAG_COLORS, DEFAULT_DESIGN, type TagDesign } from "@/lib/tagDesign";
import { cn } from "@/lib/cn";

const PRESETS = ["LUCKY", "MOON", "BO", "MILO", "BƠ", "SUGAR"];

const RESOLUTIONS = [
  { id: "preview", label: "Bản xem nhanh",  ppm: 6,  hint: "~150 dpi" },
  { id: "print",   label: "In ấn",          ppm: 12, hint: "~300 dpi" },
  { id: "hires",   label: "Cao cấp",        ppm: 24, hint: "~600 dpi" },
] as const;

export default function PlaygroundPage() {
  const [design, setDesign] = useState<TagDesign>(DEFAULT_DESIGN);
  const [resolution, setResolution] = useState<(typeof RESOLUTIONS)[number]["id"]>("print");
  const [exporting, setExporting] = useState(false);
  const [exportDims, setExportDims] = useState(false);

  const set = <K extends keyof TagDesign>(k: K, v: TagDesign[K]) =>
    setDesign((d) => ({ ...d, [k]: v }));

  async function handleExport() {
    setExporting(true);
    try {
      const ppm = RESOLUTIONS.find((r) => r.id === resolution)?.ppm ?? 12;
      await downloadTagPng(design, { pixelsPerMm: ppm, withDimensions: exportDims });
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Atelier · Tag Designer"
        title="Playground"
        subtitle="Thiết kế nhanh tag bubble — chọn màu, đặt kích thước theo mm, xuất PNG gửi xưởng."
        actions={
          <>
            <button
              onClick={() => setDesign(DEFAULT_DESIGN)}
              className="hidden items-center gap-2 rounded-2xl border border-bark-700/15 bg-white/65 px-4 py-2.5 text-[13px] font-medium text-bark-800 backdrop-blur transition hover:bg-white md:inline-flex"
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </button>
            <button
              onClick={handleExport}
              disabled={exporting}
              className="inline-flex items-center gap-2 rounded-2xl bg-bark-700 px-4 py-2.5 text-[13px] font-semibold text-cream-100 shadow-[0_12px_28px_-12px_rgba(76,52,39,0.55)] transition hover:bg-bark-800 disabled:opacity-60"
            >
              {exporting ? <Sparkles className="h-4 w-4 animate-pulse" /> : <Download className="h-4 w-4" />}
              {exporting ? "Đang tạo PNG…" : "Xuất PNG"}
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_360px]">
        {/* ----------------- Preview ----------------- */}
        <Card className="overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-bark-700/10 px-5 py-3">
            <div className="flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-bark-700" />
              <div className="font-display text-[15px] font-semibold tracking-tight text-bark-900">
                Bản vẽ Tag
              </div>
              <span className="ml-2 rounded-full bg-cream-200/70 px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-bark-700">
                {design.heightMm} mm · {design.text || "—"}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {(["transparent", "black", "white"] as const).map((bg) => (
                <button
                  key={bg}
                  onClick={() => set("background", bg)}
                  className={cn(
                    "h-7 w-7 rounded-full ring-1 transition",
                    design.background === bg
                      ? "ring-2 ring-bark-700 ring-offset-2 ring-offset-cream-50"
                      : "ring-bark-700/15 hover:ring-bark-700/40"
                  )}
                  style={{
                    background:
                      bg === "transparent"
                        ? "linear-gradient(135deg, #fff 50%, #d4cdc7 50%)"
                        : bg === "black"
                        ? "#0a0a0a"
                        : "#ffffff",
                  }}
                  aria-label={`Nền ${bg}`}
                  title={`Nền ${bg}`}
                />
              ))}
            </div>
          </div>

          <div
            className={cn(
              "relative flex min-h-[480px] items-center justify-center overflow-hidden p-8",
              design.background === "transparent" && "bg-checker",
              design.background === "black" && "bg-[#0a0a0a]",
              design.background === "white" && "bg-white"
            )}
          >
            <motion.div
              key={design.text + design.colorId + design.heightMm + design.background + design.ring + design.showDimensions}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
              className="w-full max-w-[820px]"
            >
              <TagPreview design={design} />
            </motion.div>
          </div>
        </Card>

        {/* ----------------- Controls ----------------- */}
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader subtitle="Bước 1" title="Nội dung" />

            <label className="block">
              <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-mute">
                Tên trên tag
              </span>
              <input
                value={design.text}
                onChange={(e) => set("text", e.target.value.slice(0, 14))}
                placeholder="VD: LUCKY, MOON, BƠ…"
                maxLength={14}
                autoCapitalize="characters"
                className="mt-1.5 w-full rounded-2xl border border-bark-700/10 bg-white/65 px-3.5 py-2.5 text-center font-bubble text-[28px] uppercase tracking-wide text-bark-900 outline-none transition focus:border-bark-700/25 focus:bg-white"
              />
            </label>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  onClick={() => set("text", p)}
                  className="rounded-full border border-bark-700/10 bg-white/55 px-2.5 py-1 font-bubble text-[12px] uppercase text-bark-800 transition hover:bg-white"
                >
                  {p}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-ink-mute">
              Tối đa 14 ký tự. Tên sẽ hiện in hoa với font bubble như Instagram.
            </p>
          </Card>

          <Card>
            <CardHeader subtitle="Bước 2" title="Màu sắc" />
            <div className="grid grid-cols-4 gap-2">
              {TAG_COLORS.map((c) => {
                const active = design.colorId === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => set("colorId", c.id)}
                    className={cn(
                      "group flex flex-col items-center gap-1 rounded-2xl border p-2 transition",
                      active
                        ? "border-transparent bg-bark-700/10 ring-2 ring-bark-700"
                        : "border-bark-700/10 bg-white/55 hover:bg-white"
                    )}
                    aria-label={c.label}
                  >
                    <span
                      className="h-9 w-9 rounded-full ring-1 ring-bark-700/15 shadow-[0_4px_10px_-4px_rgba(0,0,0,0.35)]"
                      style={{
                        background: `radial-gradient(circle at 35% 30%, ${c.highlight}, ${c.base} 55%, ${c.shadow})`,
                      }}
                    />
                    <span className="text-[11px] font-semibold text-bark-900">{c.label}</span>
                    <span className="text-[10px] text-ink-mute">{c.vi}</span>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card>
            <CardHeader subtitle="Bước 3" title="Kích thước & chi tiết" />

            <ControlRow
              icon={Ruler}
              label="Chiều cao"
              value={`${design.heightMm.toFixed(1)} mm`}
            >
              <input
                type="range"
                min={12}
                max={45}
                step={0.5}
                value={design.heightMm}
                onChange={(e) => set("heightMm", Number(e.target.value))}
                className="w-full accent-bark-700"
              />
              <div className="mt-1 flex justify-between text-[10px] uppercase tracking-wider text-ink-mute">
                <span>12mm · nhỏ</span>
                <span>25mm · vừa</span>
                <span>45mm · to</span>
              </div>
            </ControlRow>

            <ControlRow
              icon={Wand2}
              label="Viền trắng"
              value={`${design.outlineMm.toFixed(1)} mm`}
            >
              <input
                type="range"
                min={0.5}
                max={3}
                step={0.1}
                value={design.outlineMm}
                onChange={(e) => set("outlineMm", Number(e.target.value))}
                className="w-full accent-bark-700"
              />
            </ControlRow>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <Toggle
                icon={CircleIcon}
                label="Lỗ treo (móc khoá)"
                checked={design.ring}
                onChange={(v) => set("ring", v)}
              />
              <Toggle
                icon={Ruler}
                label="Hiện kích thước"
                checked={design.showDimensions}
                onChange={(v) => set("showDimensions", v)}
              />
            </div>
          </Card>

          <Card>
            <CardHeader subtitle="Bước 4" title="Xuất PNG" />
            <div className="flex flex-col gap-2">
              {RESOLUTIONS.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setResolution(r.id)}
                  className={cn(
                    "flex items-center justify-between rounded-2xl border px-3 py-2.5 text-left transition",
                    resolution === r.id
                      ? "border-bark-700 bg-bark-700/5"
                      : "border-bark-700/10 bg-white/55 hover:bg-white"
                  )}
                >
                  <div>
                    <div className="text-[13px] font-semibold text-bark-900">{r.label}</div>
                    <div className="text-[11px] text-ink-mute">
                      {r.ppm} px / mm · {r.hint}
                    </div>
                  </div>
                  <span
                    className={cn(
                      "grid h-5 w-5 place-items-center rounded-full border transition",
                      resolution === r.id
                        ? "border-bark-700 bg-bark-700"
                        : "border-bark-700/20"
                    )}
                  >
                    {resolution === r.id && (
                      <span className="h-2 w-2 rounded-full bg-cream-100" />
                    )}
                  </span>
                </button>
              ))}
            </div>

            <label className="mt-3 flex items-center gap-2 rounded-2xl border border-bark-700/10 bg-white/55 px-3 py-2.5">
              <input
                type="checkbox"
                checked={exportDims}
                onChange={(e) => setExportDims(e.target.checked)}
                className="accent-bark-700"
              />
              <span className="text-[12.5px] text-bark-900">
                Đính kèm kích thước (mm) vào PNG
              </span>
            </label>

            <button
              onClick={handleExport}
              disabled={exporting}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-bark-700 px-4 py-3 text-[13.5px] font-semibold text-cream-100 shadow-[0_12px_28px_-12px_rgba(76,52,39,0.55)] transition hover:bg-bark-800 disabled:opacity-60"
            >
              {exporting ? (
                <>
                  <Sparkles className="h-4 w-4 animate-pulse" /> Đang tạo PNG…
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" /> Tải PNG
                </>
              )}
            </button>

            <div className="mt-3 flex items-start gap-2 rounded-2xl border border-bark-700/10 bg-cream-50/70 p-3 text-[11.5px] leading-relaxed text-ink-soft">
              <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-bark-700" />
              <span>
                PNG sẽ có nền theo lựa chọn ở khung xem trước. Chọn{" "}
                <span className="font-semibold text-bark-900">nền trong suốt</span>{" "}
                để gửi xưởng cắt laser / in 3D.
              </span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ---------- helpers ---------- */

function ControlRow({
  icon: Icon,
  label,
  value,
  children,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-3 last:mb-0">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-ink-mute">
          <Icon className="h-3.5 w-3.5 text-bark-700" /> {label}
        </span>
        <span className="rounded-full bg-cream-200/70 px-2 py-0.5 text-[11px] font-semibold text-bark-800">
          {value}
        </span>
      </div>
      {children}
    </div>
  );
}

function Toggle({
  icon: Icon,
  label,
  checked,
  onChange,
}: {
  icon: React.ElementType;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={cn(
        "flex items-center gap-2 rounded-2xl border px-3 py-2 text-left transition",
        checked
          ? "border-bark-700 bg-bark-700/5"
          : "border-bark-700/10 bg-white/55 hover:bg-white"
      )}
    >
      <span
        className={cn(
          "grid h-7 w-7 place-items-center rounded-full transition",
          checked ? "bg-bark-700 text-cream-100" : "bg-cream-200/70 text-bark-700"
        )}
      >
        <Icon className="h-3.5 w-3.5" />
      </span>
      <span className="text-[12px] font-semibold text-bark-900">{label}</span>
    </button>
  );
}

"use client";

import { forwardRef, useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { MM, getColor, type TagDesign } from "@/lib/tagDesign";

/**
 * SVG-based live preview of a tag.
 * All coordinates are in mm × MM (default 10 = 1 SVG unit per 0.1mm),
 * so width / height / outline / ring sizes correspond 1:1 to print mm.
 */
export const TagPreview = forwardRef<SVGSVGElement, { design: TagDesign; className?: string }>(
  function TagPreview({ design, className }, ref) {
    const color = getColor(design.colorId);
    const text = (design.text || " ").toUpperCase();

    // Text metrics measured against the real Modak font at the target size.
    const fontPx = design.heightMm * MM; // SVG units (= heightMm in mm)
    const { textWidth, asc, desc, fontReady } = useTextMetrics(text, fontPx);

    // White outer outline + small extra padding so the stroke isn't clipped.
    const outline = design.outlineMm * MM;
    const padX = outline * 1.4 + 4;
    const padY = outline * 1.4 + 4;

    // Ring at top — diameter + tiny gap above the text.
    const ringR = design.ring ? Math.max(design.heightMm * 0.18, 1.4) * MM : 0;
    const ringStroke = design.ring ? Math.max(design.outlineMm * 0.6, 0.6) * MM : 0;
    const ringGap = design.ring ? Math.max(design.outlineMm * 0.4, 0.3) * MM : 0;
    const ringTotal = ringR * 2 + ringStroke + ringGap;

    // Bounding box (in SVG units / 0.1mm)
    const tagHeight = asc + desc;
    const tagWidth = Math.max(textWidth, fontPx * 0.4);

    const innerW = tagWidth + padX * 2;
    const innerH = tagHeight + padY * 2;

    // Dimension annotation gutter (left + bottom of the tag)
    const dimGutter = design.showDimensions ? 12 * MM : 0;
    const safeMargin = 4 * MM; // small breathing room on the right + above

    // Coordinate origin: top-left of viewBox = (0, 0)
    const offsetX = dimGutter; // tag starts after the LEFT gutter (height label)
    const offsetY = ringTotal; // tag starts below the ring

    const totalW = offsetX + innerW + safeMargin;
    const totalH = offsetY + innerH + (design.showDimensions ? dimGutter : safeMargin);

    // Anchor point for text baseline (text is drawn with baseline = offsetY + padY + asc)
    const textBaseline = offsetY + padY + asc;
    const textCx = offsetX + innerW / 2;

    const ringCx = textCx;
    const ringCy = offsetY - ringR - ringGap;

    // Dimension labels in mm
    const widthMm = innerW / MM;
    const heightMm = innerH / MM;

    return (
      <svg
        ref={ref}
        viewBox={`0 0 ${totalW} ${totalH}`}
        xmlns="http://www.w3.org/2000/svg"
        className={cn("h-full w-full", className)}
        style={{ display: "block" }}
      >
        <defs>
          {/* Puffy 3D gradient — bright sheen on top, deep shadow on bottom */}
          <linearGradient id={`grad-${color.id}`} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor={color.highlight} />
            <stop offset="42%" stopColor={color.base} />
            <stop offset="100%" stopColor={color.shadow} />
          </linearGradient>

          {/* Inner light reflection on the upper half of each letter */}
          <linearGradient id={`sheen-${color.id}`} x1="50%" y1="0%" x2="50%" y2="55%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          {/* Subtle drop shadow */}
          <filter id="tagShadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow
              dx="0"
              dy={Math.max(1.5 * MM, 4)}
              stdDeviation={Math.max(MM, 4)}
              floodColor="#000000"
              floodOpacity="0.35"
            />
          </filter>
        </defs>

        {/* Background */}
        {design.background !== "transparent" && (
          <rect
            x={0}
            y={0}
            width={totalW}
            height={totalH}
            fill={design.background === "black" ? "#0a0a0a" : "#ffffff"}
          />
        )}

        {/* Ring (the hole/loop at top) */}
        {design.ring && (
          <circle
            cx={ringCx}
            cy={ringCy}
            r={ringR}
            fill="none"
            stroke="#ffffff"
            strokeWidth={ringStroke}
            filter="url(#tagShadow)"
          />
        )}

        {/* Tag text — paint order draws the white stroke first (outline), then the gradient fill on top */}
        {fontReady && (
          <g filter="url(#tagShadow)">
            {/* Outer white outline + colored fill */}
            <text
              x={textCx}
              y={textBaseline}
              textAnchor="middle"
              fontFamily="var(--font-modak), 'Modak', system-ui, sans-serif"
              fontSize={fontPx}
              fontWeight={400}
              fill={`url(#grad-${color.id})`}
              stroke="#ffffff"
              strokeWidth={outline * 2}
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              {text}
            </text>

            {/* Soft inner sheen for the puffy effect */}
            <text
              x={textCx}
              y={textBaseline}
              textAnchor="middle"
              fontFamily="var(--font-modak), 'Modak', system-ui, sans-serif"
              fontSize={fontPx}
              fontWeight={400}
              fill={`url(#sheen-${color.id})`}
              stroke="none"
            >
              {text}
            </text>

            {/* Thin dark rim for definition */}
            <text
              x={textCx}
              y={textBaseline}
              textAnchor="middle"
              fontFamily="var(--font-modak), 'Modak', system-ui, sans-serif"
              fontSize={fontPx}
              fontWeight={400}
              fill="none"
              stroke={color.shadow}
              strokeOpacity={0.65}
              strokeWidth={Math.max(outline * 0.18, 0.8)}
            >
              {text}
            </text>
          </g>
        )}

        {/* Dimension annotations */}
        {design.showDimensions && (
          <DimensionLines
            tagX={offsetX}
            tagY={offsetY}
            tagW={innerW}
            tagH={innerH}
            widthMm={widthMm}
            heightMm={heightMm}
          />
        )}
      </svg>
    );
  }
);

/* -------- text measurement (hidden canvas) -------- */
function useTextMetrics(text: string, fontPx: number) {
  const [m, setM] = useState({ textWidth: fontPx * text.length * 0.55, asc: fontPx * 0.78, desc: fontPx * 0.22, fontReady: false });

  useEffect(() => {
    let cancelled = false;
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return;

    const family = getModakFamily();
    const fontString = `400 ${fontPx}px ${family}`;

    // Wait until the Modak font is ready in this page, then measure.
    const tryLoad = async () => {
      try {
        await document.fonts.load(fontString, text || " ");
        await document.fonts.ready;
      } catch {
        // fall through — we'll still try to measure with fallback metrics
      }
      if (cancelled) return;
      ctx.font = fontString;
      const measured = ctx.measureText(text || " ");
      setM({
        textWidth: measured.width,
        asc: measured.actualBoundingBoxAscent || fontPx * 0.78,
        desc: measured.actualBoundingBoxDescent || fontPx * 0.22,
        fontReady: true,
      });
    };
    tryLoad();
    return () => {
      cancelled = true;
    };
  }, [text, fontPx]);

  return m;
}

/** Reads the next/font-generated Modak family from CSS custom property. */
export function getModakFamily() {
  if (typeof window === "undefined") return "Modak, system-ui";
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-modak")
    .trim();
  return v ? `${v}, "Modak", system-ui` : '"Modak", system-ui';
}

/* -------- dimension annotations (green like the reference) -------- */
function DimensionLines({
  tagX,
  tagY,
  tagW,
  tagH,
  widthMm,
  heightMm,
}: {
  tagX: number;
  tagY: number;
  tagW: number;
  tagH: number;
  widthMm: number;
  heightMm: number;
}) {
  const stroke = "#5dbf94";
  const labelSize = 1.6 * MM;       // SVG units (≈ 1.6mm tall label)
  const tickHalf = 0.8 * MM;        // 0.8mm half-tick
  const lineWidth = Math.max(0.18 * MM, 1);
  const off = 4 * MM;               // offset from tag

  return (
    <g stroke={stroke} fill={stroke}>
      {/* Width line — below the tag */}
      <line
        x1={tagX}
        y1={tagY + tagH + off}
        x2={tagX + tagW}
        y2={tagY + tagH + off}
        strokeWidth={lineWidth}
      />
      <line x1={tagX}        y1={tagY + tagH + off - tickHalf} x2={tagX}        y2={tagY + tagH + off + tickHalf} strokeWidth={lineWidth} />
      <line x1={tagX + tagW} y1={tagY + tagH + off - tickHalf} x2={tagX + tagW} y2={tagY + tagH + off + tickHalf} strokeWidth={lineWidth} />
      <text
        x={tagX + tagW / 2}
        y={tagY + tagH + off + labelSize * 1.4}
        textAnchor="middle"
        fontFamily="var(--font-inter), system-ui"
        fontSize={labelSize}
        fontWeight={500}
        stroke="none"
      >
        {widthMm.toFixed(2)} mm
      </text>

      {/* Height line — left of the tag */}
      <line
        x1={tagX - off}
        y1={tagY}
        x2={tagX - off}
        y2={tagY + tagH}
        strokeWidth={lineWidth}
      />
      <line x1={tagX - off - tickHalf} y1={tagY}        x2={tagX - off + tickHalf} y2={tagY}        strokeWidth={lineWidth} />
      <line x1={tagX - off - tickHalf} y1={tagY + tagH} x2={tagX - off + tickHalf} y2={tagY + tagH} strokeWidth={lineWidth} />
      <text
        x={tagX - off - labelSize * 0.7}
        y={tagY + tagH / 2}
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="var(--font-inter), system-ui"
        fontSize={labelSize}
        fontWeight={500}
        stroke="none"
        transform={`rotate(-90 ${tagX - off - labelSize * 0.7} ${tagY + tagH / 2})`}
      >
        {heightMm.toFixed(2)} mm
      </text>
    </g>
  );
}

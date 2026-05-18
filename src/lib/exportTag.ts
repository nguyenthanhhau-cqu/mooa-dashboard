/**
 * Render a tag mockup to a transparent / black / white PNG using the Canvas API.
 * The canvas reuses the page's loaded Modak font and applies the same puffy
 * 3D effect as the SVG preview, so the export visually matches what staff see.
 */

import { getColor, type TagDesign } from "@/lib/tagDesign";
import { getModakFamily } from "@/components/playground/TagPreview";

export type ExportOptions = {
  /** Pixels per mm. 12 = ~300dpi at 25.4mm, plenty for print. */
  pixelsPerMm: number;
  /** When true, dimension lines are baked into the PNG too. */
  withDimensions: boolean;
};

export async function exportTagPng(
  design: TagDesign,
  opts: ExportOptions = { pixelsPerMm: 12, withDimensions: false }
): Promise<Blob> {
  const color = getColor(design.colorId);
  const text = (design.text || " ").toUpperCase();
  const ppm = opts.pixelsPerMm;

  // --- 1. Measurement pass using the real Modak font ----------------------
  const family = getModakFamily();
  const fontPx = design.heightMm * ppm;
  const fontString = `400 ${fontPx}px ${family}`;

  // Make sure the font is ready before measuring
  await document.fonts.load(fontString, text);
  await document.fonts.ready;

  const measureCtx = document.createElement("canvas").getContext("2d");
  if (!measureCtx) throw new Error("Canvas not supported");
  measureCtx.font = fontString;
  const m = measureCtx.measureText(text);
  const textW = m.width;
  const asc = m.actualBoundingBoxAscent || fontPx * 0.78;
  const desc = m.actualBoundingBoxDescent || fontPx * 0.22;
  const textH = asc + desc;

  const outline = design.outlineMm * ppm;
  const padX = outline * 1.4 + 4;
  const padY = outline * 1.4 + 4;

  const innerW = Math.max(textW, fontPx * 0.4) + padX * 2;
  const innerH = textH + padY * 2;

  const ringR = design.ring ? Math.max(design.heightMm * 0.18, 1.4) * ppm : 0;
  const ringStroke = design.ring ? Math.max(design.outlineMm * 0.6, 0.6) * ppm : 0;
  const ringGap = design.ring ? Math.max(design.outlineMm * 0.4, 0.3) * ppm : 0;
  const ringTotal = ringR * 2 + ringStroke + ringGap;

  const dimGutter = opts.withDimensions ? 12 * ppm : 0;
  const safeMargin = 4 * ppm;

  const offsetX = dimGutter;
  const offsetY = ringTotal;
  const totalW = Math.ceil(offsetX + innerW + safeMargin);
  const totalH = Math.ceil(offsetY + innerH + (opts.withDimensions ? dimGutter : safeMargin));

  // --- 2. Real render pass ------------------------------------------------
  const canvas = document.createElement("canvas");
  canvas.width = totalW;
  canvas.height = totalH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context not available");

  // Background fill
  if (design.background === "black") {
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(0, 0, totalW, totalH);
  } else if (design.background === "white") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, totalW, totalH);
  }
  // transparent = leave canvas blank

  // Soft drop shadow for the tag (applied via shadow* state)
  const applyShadow = () => {
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = Math.max(ppm, 4);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.max(1.5 * ppm, 4);
  };
  const clearShadow = () => {
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  };

  // Ring
  if (design.ring) {
    const cx = offsetX + innerW / 2;
    const cy = offsetY - ringR - ringGap;
    applyShadow();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = ringStroke;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
    ctx.stroke();
    clearShadow();
  }

  // Text placement
  const textCx = offsetX + innerW / 2;
  const textBaselineY = offsetY + padY + asc;

  ctx.font = fontString;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;

  // Build vertical gradient for the puffy fill
  const grad = ctx.createLinearGradient(textCx, offsetY + padY, textCx, offsetY + padY + textH);
  grad.addColorStop(0, color.highlight);
  grad.addColorStop(0.42, color.base);
  grad.addColorStop(1, color.shadow);

  // 1) White outer outline with drop shadow
  applyShadow();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = outline * 2;
  ctx.strokeText(text, textCx, textBaselineY);
  clearShadow();

  // 2) Colored fill on top of the outline
  ctx.fillStyle = grad;
  ctx.fillText(text, textCx, textBaselineY);

  // 3) Soft top sheen (white gradient masked to upper half via globalCompositeOperation)
  const sheen = ctx.createLinearGradient(textCx, offsetY + padY, textCx, offsetY + padY + textH * 0.55);
  sheen.addColorStop(0, "rgba(255,255,255,0.65)");
  sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen;
  // Use "source-atop" so the sheen only paints over existing colored pixels
  const prevComposite = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = "source-atop";
  ctx.fillText(text, textCx, textBaselineY);
  ctx.globalCompositeOperation = prevComposite;

  // 4) Thin dark rim for definition
  ctx.strokeStyle = color.shadow;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = Math.max(outline * 0.18, 0.8);
  ctx.strokeText(text, textCx, textBaselineY);
  ctx.globalAlpha = 1;

  // --- 3. Dimension lines (optional) --------------------------------------
  if (opts.withDimensions) {
    drawDimensions(ctx, {
      tagX: offsetX,
      tagY: offsetY,
      tagW: innerW,
      tagH: innerH,
      widthMm: innerW / ppm,
      heightMm: innerH / ppm,
      ppm,
    });
  }

  // --- 4. Convert to PNG blob --------------------------------------------
  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Failed to encode PNG"));
    }, "image/png");
  });
}

function drawDimensions(
  ctx: CanvasRenderingContext2D,
  o: { tagX: number; tagY: number; tagW: number; tagH: number; widthMm: number; heightMm: number; ppm: number }
) {
  const stroke = "#5dbf94";
  const off = 5 * o.ppm;
  const tickHalf = 8 * (o.ppm / 12);

  ctx.strokeStyle = stroke;
  ctx.fillStyle = stroke;
  ctx.lineWidth = Math.max(1, o.ppm * 0.08);

  // width line
  const yW = o.tagY + o.tagH + off;
  ctx.beginPath();
  ctx.moveTo(o.tagX, yW);
  ctx.lineTo(o.tagX + o.tagW, yW);
  ctx.moveTo(o.tagX, yW - tickHalf);
  ctx.lineTo(o.tagX, yW + tickHalf);
  ctx.moveTo(o.tagX + o.tagW, yW - tickHalf);
  ctx.lineTo(o.tagX + o.tagW, yW + tickHalf);
  ctx.stroke();

  ctx.font = `500 ${Math.round(1.6 * o.ppm)}px ui-sans-serif, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText(`${o.widthMm.toFixed(2)} mm`, o.tagX + o.tagW / 2, yW + 6);

  // height line
  const xH = o.tagX - off;
  ctx.beginPath();
  ctx.moveTo(xH, o.tagY);
  ctx.lineTo(xH, o.tagY + o.tagH);
  ctx.moveTo(xH - tickHalf, o.tagY);
  ctx.lineTo(xH + tickHalf, o.tagY);
  ctx.moveTo(xH - tickHalf, o.tagY + o.tagH);
  ctx.lineTo(xH + tickHalf, o.tagY + o.tagH);
  ctx.stroke();

  ctx.save();
  ctx.translate(xH - 8, o.tagY + o.tagH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textBaseline = "bottom";
  ctx.fillText(`${o.heightMm.toFixed(2)} mm`, 0, 0);
  ctx.restore();
}

/** Trigger a download for a freshly exported tag PNG. */
export async function downloadTagPng(design: TagDesign, opts: ExportOptions) {
  const blob = await exportTagPng(design, opts);
  const url = URL.createObjectURL(blob);
  const safe = (design.text || "tag").replace(/[^a-zA-Z0-9-_]/g, "_") || "tag";
  const a = document.createElement("a");
  a.href = url;
  a.download = `mooa-tag-${safe}-${design.colorId}-${design.heightMm}mm.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Color palette tuned for tag mockups sent to the manufacturer.
 * Each color has 3 stops used to fake a 3D puffy bubble effect:
 *   highlight (top sheen)  →  base (mid)  →  shadow (bottom)
 */

export type TagColor = {
  id: string;
  label: string;
  /** Vietnamese label that matches the existing brand palette. */
  vi: string;
  highlight: string;
  base: string;
  shadow: string;
};

export const TAG_COLORS: TagColor[] = [
  { id: "red",    label: "Red",    vi: "Đỏ",         highlight: "#ff8a8a", base: "#e8232c", shadow: "#8a0f15" },
  { id: "mint",   label: "Mint",   vi: "Xanh Mint",  highlight: "#c1ecd2", base: "#74c79d", shadow: "#3f7d5c" },
  { id: "brown",  label: "Brown",  vi: "Nâu",        highlight: "#c8a07a", base: "#8b5e3c", shadow: "#3e2818" },
  { id: "gray",   label: "Gray",   vi: "Xám",        highlight: "#d4cdc7", base: "#a39992", shadow: "#5f5550" },
  { id: "black",  label: "Black",  vi: "Đen",        highlight: "#5a5a5a", base: "#1a1a1a", shadow: "#000000" },
  { id: "blue",   label: "Blue",   vi: "Xanh Biển",  highlight: "#88b8ee", base: "#2e78d6", shadow: "#1c4480" },
  { id: "orange", label: "Orange", vi: "Cam",        highlight: "#ffc18b", base: "#ee8c2c", shadow: "#a05010" },
  { id: "pink",   label: "Pink",   vi: "Hồng",       highlight: "#ffcfe1", base: "#ef85b3", shadow: "#a8527b" },
];

export type TagDesign = {
  text: string;
  colorId: string;
  /** Height of the tag (text + outline) in mm. Width is auto-calculated. */
  heightMm: number;
  /** White outline thickness in mm. */
  outlineMm: number;
  /** Include the metal ring hole at top. */
  ring: boolean;
  /** Show dimension lines on the preview / export. */
  showDimensions: boolean;
  /** Background of the canvas: transparent (best for mfg), black, or white. */
  background: "transparent" | "black" | "white";
};

export const DEFAULT_DESIGN: TagDesign = {
  text: "LUCKY",
  colorId: "red",
  heightMm: 20,
  outlineMm: 1.5,
  ring: true,
  showDimensions: true,
  background: "black",
};

/** SVG units per millimetre — gives us crisp coordinates and easy dimension math. */
export const MM = 10;

export function getColor(id: string): TagColor {
  return TAG_COLORS.find((c) => c.id === id) ?? TAG_COLORS[0];
}

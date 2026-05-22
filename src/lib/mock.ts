/**
 * Domain model for mooa.petelier — Tag Order management.
 * Mirrors the team's existing Google Sheet (V2 - Tag Order):
 *   Order ID · Date · Kênh · Khách · [Tag Name · Màu · Charm · Size] · Status
 *   · Tiền Ship · Price · Deposit · Tổng Thu · Note · Combo Đơn Hàng · Thành Tiền
 *
 * One Order can have many tag items (one row per tag in the sheet) and an
 * optional bundled combo product (Collar, Áo) attached to the same order.
 */

import type { ChannelId } from "@/components/ui/ChannelTag";
import type { OrderStatus } from "@/components/ui/StatusTag";

// ---------------------------------------------------------------------------
// Catalog: colours, charms, sizes, combo products
// ---------------------------------------------------------------------------

export const COLORS = [
  { id: "Hồng",       label: "Hồng",       hex: "#f3b9c2" },
  { id: "Xanh Biển",  label: "Xanh Biển",  hex: "#7fa9c8" },
  { id: "Xanh Mint",  label: "Xanh Mint",  hex: "#9ec9b5" },
  { id: "yellow",     label: "Vàng",       hex: "#e9c976" },
  { id: "Đỏ",         label: "Đỏ",         hex: "#c66a55" },
  { id: "Cam",        label: "Cam",        hex: "#dfa066" },
  { id: "Nâu",        label: "Nâu",        hex: "#8b5e3c" },
  { id: "Đen",        label: "Đen",        hex: "#2a1d15" },
  { id: "xám",        label: "Xám",        hex: "#a39992" },
] as const;
export type ColorId = (typeof COLORS)[number]["id"];

export const SIZES = ["XS", "S", "M", "L", "XL"] as const;
export type SizeId = (typeof SIZES)[number];

/** Inventory sizes for áo / apparel add-ons (no XS — theo nghiệp vụ kho). */
export const CLOTHING_SIZES = ["S", "M", "L", "XL"] as const;
export type ClothingSizeId = (typeof CLOTHING_SIZES)[number];

/** Common charm templates seen on the sheet — staff can also type custom. */
export const CHARMS = [
  "pink paw","blue paw","green paw","red paw","mint paw","yellow paw","black paw","paw nâu",
  "bow","pink bow","heo","hotdog","kem","cheese","ice cream","flower","sakura",
  "dâu","cà chua","bơ","cục xương","xương","cá","hoa","pig","dog","strawberry","tôm","lobster đỏ","bone trắng",
] as const;

/**
 * "Sản phẩm bán kèm" — companion products sold alongside tags.
 *
 * Unlike charms / phôi-tag (which are part of the tag customization flow
 * and are always producible), these are physical SKUs we keep stock for.
 * `hue` + `swatch` act as the image placeholder in the catalog grid.
 */
export const COMBO_PRODUCTS = [
  { sku: "COL-BE",  name: "Collar Be",        category: "Collar" as const, price: 230_000, hue: "from-[#f3e1cb] to-[#cca580]", swatch: "#cca580" },
  { sku: "COL-HG",  name: "Collar Hồng",      category: "Collar" as const, price: 230_000, hue: "from-[#f5cad3] to-[#dc9aa6]", swatch: "#dc9aa6" },
  { sku: "COL-VG",  name: "Collar Vàng",      category: "Collar" as const, price: 230_000, hue: "from-[#f3e2b2] to-[#cda94d]", swatch: "#cda94d" },
  { sku: "COL-NU",  name: "Collar Nâu",       category: "Collar" as const, price: 240_000, hue: "from-[#e2c3a3] to-[#8b5e3c]", swatch: "#8b5e3c" },
  { sku: "COL-DO",  name: "Collar Đỏ",        category: "Collar" as const, price: 240_000, hue: "from-[#f4c4bc] to-[#c66a55]", swatch: "#c66a55" },
  { sku: "COL-XB",  name: "Collar Xanh Biển", category: "Collar" as const, price: 230_000, hue: "from-[#c3d6e8] to-[#7fa9c8]", swatch: "#7fa9c8" },
  { sku: "AO-CB",   name: "Áo chấm bi pet",   category: "Áo"     as const, price: 85_000,  hue: "from-[#efe1c8] to-[#a9824f]", swatch: "#a9824f" },
] as const;

/** Kích thước có thể chọn khi thêm collar / áo vào đơn. */
export function sizesForComboSku(sku: string): readonly string[] {
  const p = COMBO_PRODUCTS.find((x) => x.sku === sku);
  if (!p) return CLOTHING_SIZES;
  return p.category === "Collar" ? SIZES : CLOTHING_SIZES;
}

// ---------------------------------------------------------------------------
// Catalog-only: charms & phôi tag (tuỳ biến — không theo dõi tồn kho)
// ---------------------------------------------------------------------------

export type CharmCatalogItem = {
  id: string;
  name: string;
  hue: string;
  swatch: string;
};

export const CHARM_CATALOG: CharmCatalogItem[] = [
  { id: "CH-PINK-PAW",   name: "Pink Paw",         hue: "from-[#f5cad3] to-[#dc9aa6]", swatch: "#dc9aa6" },
  { id: "CH-BLUE-PAW",   name: "Blue Paw",         hue: "from-[#c3d6e8] to-[#7fa9c8]", swatch: "#7fa9c8" },
  { id: "CH-GREEN-PAW",  name: "Mint Paw",         hue: "from-[#cbe2d6] to-[#9ec9b5]", swatch: "#9ec9b5" },
  { id: "CH-HOTDOG",     name: "Hotdog",           hue: "from-[#f3dcc0] to-[#c79974]", swatch: "#c79974" },
  { id: "CH-CHEESE",     name: "Cheese",           hue: "from-[#f3e2b2] to-[#cda94d]", swatch: "#cda94d" },
  { id: "CH-DAU",        name: "Dâu (Strawberry)", hue: "from-[#f4c4bc] to-[#c66a55]", swatch: "#c66a55" },
  { id: "CH-CAR",        name: "Cà chua (Tomato)", hue: "from-[#f4c0b5] to-[#a04632]", swatch: "#a04632" },
  { id: "CH-SAKURA",     name: "Sakura",           hue: "from-[#fbe1ea] to-[#e2a4b8]", swatch: "#e2a4b8" },
];

const TAG_BASE_HUES: readonly string[] = [
  "from-[#f5cad3] to-[#dc9aa6]",
  "from-[#c3d6e8] to-[#7fa9c8]",
  "from-[#cbe2d6] to-[#9ec9b5]",
  "from-[#f3e2b2] to-[#cda94d]",
  "from-[#f4c4bc] to-[#c66a55]",
  "from-[#f3dcc0] to-[#dfa066]",
  "from-[#e2c3a3] to-[#8b5e3c]",
  "from-[#d4cfc9] to-[#6b5b52]",
  "from-[#b8aea7] to-[#6b635e]",
];

export type TagBaseShowcaseItem = {
  id: string;
  name: string;
  hue: string;
  swatch: string;
};

/** Phôi theo bảng màu — size đầy đủ XS–XL, sản xuất theo đơn (không tồn). */
export const TAG_BASE_SHOWCASE: TagBaseShowcaseItem[] = COLORS.map((c, i) => ({
  id: `TB-${c.id.replace(/\s+/g, "-")}`,
  name: `Phôi tag · ${c.label}`,
  hue: TAG_BASE_HUES[i % TAG_BASE_HUES.length]!,
  swatch: c.hex,
}));

/** Mock dùng cho biểu đồ “charm dùng nhiều” — không liên quan tồn kho. */
export const CHARM_USAGE_STATS: {
  id: string;
  name: string;
  used30d: number;
  hue: string;
}[] = CHARM_CATALOG.map((c, i) => ({
  id: c.id,
  name: c.name,
  hue: c.hue,
  used30d: [64, 42, 38, 24, 22, 18, 12, 14][i] ?? 10,
}));

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

export type TagItem = {
  tagName: string;       // Pet name printed on the tag, e.g. "Bo", "Mắm"
  color: ColorId | string;
  charm: string;
  size: SizeId | "" ;
  price: number;         // VND
};

export type ComboItem = {
  sku: string;
  name: string;
  variant?: string;      // e.g. "(M)" or "Hồng (M)"
  price: number;
};

export type Order = {
  id: string;            // e.g. "TAG-001"
  date: string;          // ISO yyyy-mm-dd
  channel: ChannelId;
  customer: {
    name: string;
    handle?: string;     // shopee/tiktok username
    phone?: string;
    /** Shipping address — pasted into third-party shipping forms.
     *  Optional because marketplace orders sometimes carry their own address. */
    address?: string;
  };
  items: TagItem[];
  combos: ComboItem[];   // marketplace bundle line (Đơn Hàng / Thành Tiền)
  marketplaceOrderId?: string; // DH260507-3 …
  status: OrderStatus;
  shippingFee: number;
  deposit: number;       // Đặt cọc
  collected: number;     // Tổng Thu
  note?: string;
  assignedTo?: string;   // staff initials
};

// All amounts in VND.
//
// Status migration after the lifecycle was simplified to 4 stages:
//   "Đang Sản Xuất" → "Đã Thiết Kế"  (still inside the atelier)
//   "Đã Hoàn Thành" → "Đang Giao"    (left the atelier, not delivered yet)
//   "Huỷ"           → removed (no order should sit in this state anymore)
export const orders: Order[] = [
  {
    id: "TAG-076",
    date: "2026-05-16",
    channel: "Facebook",
    customer: {
      name: "Hậu",
      phone: "0794443441",
      address: "78 Hùng Vương",
    },
    items: [
      { tagName: "Mer", color: "Xanh Biển", charm: "red paw", size: "M", price: 90_000 },
    ],
    combos: [],
    status: "Lên Đơn",
    shippingFee: 20_000,
    deposit: 0,
    collected: 0,
    note: "Khách inbox, chưa cọc.",
    assignedTo: "MS",
  },
  {
    id: "ORD-075",
    date: "2026-05-15",
    channel: "Instagram",
    customer: {
      name: "Tuyết Thảo Vy",
      phone: "0867616310",
      address: "78 Hùng Vương, Tân Bình, TP. HCM",
    },
    items: [],
    combos: [
      { sku: "COL-HG", name: "Collar Hồng", variant: "(M)", price: 230_000 },
      { sku: "AO-CB",  name: "Áo chấm bi pet", variant: "(S)", price: 85_000 },
    ],
    status: "Đang Giao",
    shippingFee: 20_000,
    deposit: 200_000,
    collected: 135_000,
    note: "Khách đặt collar + áo, không cần tag.",
    assignedTo: "LC",
  },
  {
    id: "TAG-074",
    date: "2026-05-15",
    channel: "Facebook",
    customer: {
      name: "Hoang Anh Le",
      phone: "0909501977",
      address: "226/5 Lê Văn Sỹ, Q.3, TP. HCM",
    },
    items: [
      { tagName: "Maru", color: "Xanh Biển", charm: "Hotdog",  size: "S", price: 90_000 },
      { tagName: "Maru", color: "yellow",    charm: "Cheese",  size: "S", price: 90_000 },
    ],
    combos: [],
    status: "Lên Đơn",
    shippingFee: 0,
    deposit: 180_000,
    collected: 0,
    note: "Làm nhỏ như mina",
    assignedTo: "MS",
  },
  {
    id: "TAG-073",
    date: "2026-05-14",
    channel: "Facebook",
    customer: {
      name: "Jess",
      phone: "0912004411",
      address: "21 Nguyễn Huệ, Q.1, TP. HCM",
    },
    items: [
      { tagName: "Sugar", color: "Đỏ", charm: "dâu", size: "L", price: 95_000 },
    ],
    combos: [],
    status: "Đang Giao",
    shippingFee: 0,
    deposit: 0,
    collected: 95_000,
    assignedTo: "TA",
  },
  {
    id: "TAG-072",
    date: "2026-05-14",
    channel: "Shopee",
    customer: { name: "giavy2410", handle: "giavy2410" },
    items: [
      { tagName: "Lucky", color: "Đỏ", charm: "red paw", size: "L", price: 0 },
    ],
    combos: [],
    status: "Delivered",
    shippingFee: 0,
    deposit: 0,
    collected: 0,
    assignedTo: "TA",
  },
  {
    id: "TAG-071",
    date: "2026-05-13",
    channel: "Shopee",
    customer: { name: "lunatom", handle: "lunatom" },
    items: [
      { tagName: "Mắm Tôm", color: "yellow", charm: "lobster đỏ", size: "L", price: 0 },
    ],
    combos: [],
    status: "Delivered",
    shippingFee: 0,
    deposit: 0,
    collected: 0,
    note: "bé 6kg, làm nhỏ",
    assignedTo: "TA",
  },
  {
    id: "TAG-070",
    date: "2026-05-13",
    channel: "TikTok",
    customer: {
      name: "empetho",
      handle: "empetho",
      phone: "0708112233",
      address: "12 Trần Hưng Đạo, Đà Nẵng",
    },
    items: [
      { tagName: "milo", color: "Xanh Biển", charm: "hotdog", size: "M", price: 90_000 },
    ],
    combos: [],
    status: "Đang Giao",
    shippingFee: 20_000,
    deposit: 50_000,
    collected: 60_000,
    assignedTo: "LC",
  },
  {
    id: "TAG-068",
    date: "2026-05-13",
    channel: "Shopee",
    customer: { name: "ndtth", handle: "ndtth" },
    items: [
      { tagName: "Bắp", color: "Xanh Mint", charm: "bắp (đã vẽ sẵn)", size: "S", price: 0 },
    ],
    combos: [],
    status: "Đã Thiết Kế",
    shippingFee: 0,
    deposit: 0,
    collected: 0,
    assignedTo: "TA",
  },
  {
    id: "TAG-066",
    date: "2026-05-12",
    channel: "Facebook",
    customer: {
      name: "Nguyễn Tâm",
      phone: "0944112266",
      address: "9 Nguyễn Văn Linh, Q.7, TP. HCM",
    },
    items: [
      { tagName: "cacao", color: "Đỏ", charm: "xe", size: "L", price: 90_000 },
    ],
    combos: [
      { sku: "COL-DO", name: "Collar Đỏ", variant: "(M)", price: 230_000 },
    ],
    marketplaceOrderId: "DH260512-34",
    status: "Delivered",
    shippingFee: 20_000,
    deposit: 320_000,
    collected: 20_000,
    assignedTo: "MS",
  },
  {
    id: "TAG-065",
    date: "2026-05-12",
    channel: "Instagram",
    customer: {
      name: "Cà chua Samoyed",
      address: "5 Nguyễn Trãi, Ninh Kiều, Cần Thơ",
    },
    items: [
      { tagName: "Cà chua", color: "Đỏ", charm: "cà chua", size: "L", price: 95_000 },
    ],
    combos: [],
    status: "Delivered",
    shippingFee: 17_000,
    deposit: 112_000,
    collected: 0,
    note: "Cài sẵn 0867616310",
    assignedTo: "LC",
  },
  {
    id: "TAG-064",
    date: "2026-05-12",
    channel: "Shopee",
    customer: { name: "ngananh3107", handle: "ngananh3107" },
    items: [
      { tagName: "Mì", color: "Hồng", charm: "bow hồng", size: "M", price: 0 },
    ],
    combos: [
      { sku: "AO-CB", name: "Áo chấm bi pet", variant: "(M)", price: 85_000 },
    ],
    marketplaceOrderId: "DH260512-33",
    status: "Delivered",
    shippingFee: 0,
    deposit: 0,
    collected: 85_000,
    assignedTo: "TA",
  },
  {
    id: "TAG-058",
    date: "2026-05-11",
    channel: "Instagram",
    customer: { name: "Chang", phone: "0987664422" },
    items: [
      { tagName: "Cam", color: "Cam", charm: "yellow paw", size: "L", price: 95_000 },
    ],
    combos: [{ sku: "COL-NU", name: "Collar Nâu", variant: "(L)", price: 240_000 }],
    marketplaceOrderId: "DH260511-31",
    status: "Delivered",
    shippingFee: 0,
    deposit: 170_000,
    collected: 165_000,
    note: "nhắn tới pick up hàng",
    assignedTo: "MS",
  },
  {
    id: "TAG-057",
    date: "2026-05-11",
    channel: "Instagram",
    customer: {
      name: "quechi.tr_",
      handle: "quechi.tr_",
      phone: "0901223344",
      address: "18 Nguyễn Trãi, Q.5, TP. HCM",
    },
    items: [
      { tagName: "Bỉm", color: "yellow", charm: "yellow paw", size: "M", price: 90_000 },
    ],
    combos: [{ sku: "COL-VG", name: "Collar Vàng", variant: "(M)", price: 230_000 }],
    marketplaceOrderId: "DH260511-30",
    status: "Delivered",
    shippingFee: 20_000,
    deposit: 50_000,
    collected: 290_000,
    assignedTo: "LC",
  },
  {
    id: "TAG-056",
    date: "2026-05-11",
    channel: "Instagram",
    customer: {
      name: "Lu và Đố",
      phone: "0978223344",
      address: "33 Bà Triệu, Hai Bà Trưng, Hà Nội",
    },
    items: [
      { tagName: "Dior",  color: "Hồng",      charm: "pink paw, bow",      size: "S", price: 95_000 },
      { tagName: "Louis", color: "Xanh Biển", charm: "blue paw, hot dog",  size: "M", price: 90_000 },
    ],
    combos: [],
    status: "Delivered",
    shippingFee: 20_000,
    deposit: 225_000,
    collected: -20_000,
    assignedTo: "MS",
  },
  {
    id: "TAG-055",
    date: "2026-05-11",
    channel: "Facebook",
    customer: {
      name: "Hoang Anh Le",
      phone: "0909501977",
      address: "226/5 Lê Văn Sỹ, Q.3, TP. HCM",
    },
    items: [
      { tagName: "Mina", color: "yellow",    charm: "sakura",  size: "M", price: 90_000 },
      { tagName: "Maru", color: "Xanh Biển", charm: "cheese",  size: "M", price: 90_000 },
      { tagName: "Mina", color: "Hồng",      charm: "kem",     size: "M", price: 90_000 },
      { tagName: "Set charm", color: "",     charm: "1 dâu, 1 pink bow, 1 strawberry, 2 hotdog", size: "", price: 25_000 },
    ],
    combos: [],
    status: "Delivered",
    shippingFee: 17_000,
    deposit: 312_000,
    collected: 0,
    note: "Scan me: 0909501977 / 226 505 7556",
    assignedTo: "LC",
  },
  {
    id: "TAG-053",
    date: "2026-05-11",
    channel: "Instagram",
    customer: {
      name: "Tuyết Thảo Vy",
      phone: "0867616310",
      address: "78 Hùng Vương, Tân Bình, TP. HCM",
    },
    items: [
      { tagName: "Chè", color: "Hồng", charm: "heo", size: "L", price: 95_000 },
    ],
    combos: [{ sku: "COL-BE", name: "Collar Be", variant: "(M)", price: 230_000 }],
    marketplaceOrderId: "DH260509-23",
    status: "Delivered",
    shippingFee: 20_000,
    deposit: 150_000,
    collected: 195_000,
    assignedTo: "MS",
  },
  {
    id: "TAG-044",
    date: "2026-05-11",
    channel: "Facebook",
    customer: {
      name: "Emily Nguyễn",
      phone: "0905661478",
      address: "12 Nguyễn Đình Chiểu, Q.1, TP. HCM",
    },
    items: [
      { tagName: "Bơ",  color: "Hồng",      charm: "cheese",    size: "L", price: 95_000 },
      { tagName: "Mun", color: "Xanh Biển", charm: "green paw", size: "S", price: 85_000 },
    ],
    combos: [
      { sku: "COL-HG", name: "Collar Hồng", variant: "(XL)", price: 230_000 },
      { sku: "COL-BE", name: "Collar Be",   variant: "(S)",  price: 230_000 },
    ],
    marketplaceOrderId: "DH260508-18",
    status: "Delivered",
    shippingFee: 20_000,
    deposit: 670_000,
    collected: -175_000,
    assignedTo: "LC",
  },
  {
    id: "TAG-030",
    date: "2026-05-11",
    channel: "Facebook",
    customer: {
      name: "KT Nguyễn",
      phone: "0913884412",
      address: "88 Hùng Vương, Hải Châu, Đà Nẵng",
    },
    items: [
      { tagName: "Báp", color: "Hồng",      charm: "hoa",       size: "M", price: 90_000 },
      { tagName: "Sóp", color: "Xanh Mint", charm: "green paw", size: "L", price: 90_000 },
    ],
    combos: [
      { sku: "COL-BE", name: "Collar Be",   variant: "(M)", price: 230_000 },
      { sku: "COL-HG", name: "Collar Hồng", variant: "(M)", price: 230_000 },
    ],
    marketplaceOrderId: "DH260507-9",
    status: "Delivered",
    shippingFee: 17_000,
    deposit: 657_000,
    collected: 0,
    assignedTo: "TA",
  },
  {
    id: "TAG-021",
    date: "2026-05-11",
    channel: "TikTok",
    customer: {
      name: "Ánh Ỉn",
      phone: "0934557788",
      address: "120 Phan Đăng Lưu, Phú Nhuận, TP. HCM",
    },
    items: [
      { tagName: "Mun", color: "Đỏ", charm: "dâu", size: "M", price: 90_000 },
    ],
    combos: [{ sku: "COL-DO", name: "Collar Đỏ", variant: "(L)", price: 240_000 }],
    marketplaceOrderId: "DH260511-29",
    status: "Đang Giao",
    shippingFee: 20_000,
    deposit: 100_000,
    collected: 250_000,
    assignedTo: "LC",
  },
  {
    id: "TAG-005",
    date: "2026-05-11",
    channel: "Facebook",
    customer: {
      name: "Trúc Thanh",
      phone: "0987112233",
      address: "45 Tràng Tiền, Hoàn Kiếm, Hà Nội",
    },
    items: [
      { tagName: "Mắm", color: "Xanh Biển", charm: "xương", size: "L", price: 95_000 },
      { tagName: "Đậu", color: "Xanh Mint", charm: "cheese", size: "S", price: 85_000 },
      { tagName: "Bún", color: "Hồng",      charm: "bow",    size: "S", price: 85_000 },
    ],
    combos: [],
    status: "Delivered",
    shippingFee: 20_000,
    deposit: 285_000,
    collected: 0,
    assignedTo: "MS",
  },
  {
    id: "TAG-002",
    date: "2026-05-11",
    channel: "Facebook",
    customer: {
      name: "Phạm Thu Hiền",
      phone: "0908554433",
      address: "62 Phan Xích Long, Phú Nhuận, TP. HCM",
    },
    items: [
      { tagName: "Bo", color: "Xanh Biển", charm: "heo",    size: "L", price: 95_000 },
      { tagName: "Xù", color: "Hồng",      charm: "hotdog", size: "M", price: 90_000 },
    ],
    combos: [],
    status: "Delivered",
    shippingFee: 20_000,
    deposit: 100_000,
    collected: 105_000,
    assignedTo: "TA",
  },
];

// ---------------------------------------------------------------------------
// Aggregations
// ---------------------------------------------------------------------------

export function orderTotals(o: Order) {
  const tags = o.items.reduce((s, i) => s + (i.price || 0), 0);
  const combo = o.combos.reduce((s, c) => s + c.price, 0);
  const revenue = tags + combo + o.shippingFee; // gross
  return { tags, combo, revenue, units: o.items.length + o.combos.length };
}

// ---------------------------------------------------------------------------
// Staff
// ---------------------------------------------------------------------------

export type Staff = {
  initials: string;
  name: string;
  role: "Owner" | "Operations" | "Atelier" | "Marketing" | "Shipper";
  email: string;
  hue: string;
  activeTasks: number;
};

export const staff: Staff[] = [
  { initials: "AL", name: "Anh Le",     role: "Owner",      email: "anh@mooa-petelier.com",   hue: "from-cream-300 to-bark-300",     activeTasks: 4 },
  { initials: "MS", name: "Mira Sato",  role: "Operations", email: "mira@mooa-petelier.com",  hue: "from-[#e9d3b0] to-[#b08962]",    activeTasks: 6 },
  { initials: "TA", name: "Tom Ahn",    role: "Atelier",    email: "tom@mooa-petelier.com",   hue: "from-[#f3dfc4] to-[#cba37a]",    activeTasks: 5 },
  { initials: "LC", name: "Layla Cruz", role: "Marketing",  email: "layla@mooa-petelier.com", hue: "from-[#eedcc1] to-[#c89e6d]",    activeTasks: 3 },
  { initials: "HN", name: "Huy Nguyễn", role: "Shipper",    email: "huy@mooa-petelier.com",   hue: "from-[#e6cfa9] to-[#9c724b]",    activeTasks: 8 },
];

// ---------------------------------------------------------------------------
// Customers (derived feel)
// ---------------------------------------------------------------------------

export type Customer = {
  id: string;
  name: string;
  handle?: string;
  channel: ChannelId;
  city: string;
  /** Primary contact number — used by dedup matching. Digits only. */
  phone?: string;
  /** Last-known shipping address — used by dedup matching when phone is unknown. */
  address?: string;
  joined: string;
  orders: number;
  totalSpent: number;
  tier: "VIP" | "Loyal" | "Mới" | "Theo dõi";
  initials: string;
  hue: string;
};

export const customers: Customer[] = [
  { id: "C-001", name: "Hoang Anh Le",   channel: "Facebook",  city: "TP. HCM",  phone: "0909501977", address: "226/5 Lê Văn Sỹ, Q.3, TP. HCM", joined: "01/2024", orders: 9, totalSpent: 2_140_000, tier: "VIP",     initials: "HL", hue: "from-cream-300 to-bark-300" },
  { id: "C-002", name: "Trúc Thanh",     channel: "Facebook",  city: "Hà Nội",   phone: "0987112233", address: "45 Tràng Tiền, Hoàn Kiếm, Hà Nội", joined: "03/2024", orders: 5, totalSpent: 1_245_000, tier: "Loyal",   initials: "TT", hue: "from-[#e9d3b0] to-[#b08962]" },
  { id: "C-003", name: "Emily Nguyễn",   channel: "Facebook",  city: "TP. HCM",  phone: "0905661478", address: "12 Nguyễn Đình Chiểu, Q.1, TP. HCM", joined: "06/2024", orders: 4, totalSpent: 1_690_000, tier: "VIP",     initials: "EN", hue: "from-[#f3dfc4] to-[#cba37a]" },
  { id: "C-004", name: "KT Nguyễn",      channel: "Facebook",  city: "Đà Nẵng",  phone: "0913884412", address: "88 Hùng Vương, Hải Châu, Đà Nẵng", joined: "11/2023", orders: 7, totalSpent: 1_860_000, tier: "VIP",     initials: "KT", hue: "from-[#eedcc1] to-[#c89e6d]" },
  { id: "C-005", name: "Tuyết Thảo Vy",  channel: "Instagram", city: "TP. HCM",  phone: "0867616310", address: "78 Hùng Vương, Tân Bình, TP. HCM", joined: "02/2025", orders: 3, totalSpent: 880_000,   tier: "Loyal",   initials: "TV", hue: "from-[#e6cfa9] to-[#9c724b]" },
  { id: "C-006", name: "Lu và Đố",       channel: "Instagram", city: "Hà Nội",   phone: "0978223344", address: "33 Bà Triệu, Hai Bà Trưng, Hà Nội", joined: "07/2024", orders: 6, totalSpent: 1_410_000, tier: "Loyal",   initials: "LĐ", hue: "from-[#efddc1] to-[#bf966a]" },
  { id: "C-007", name: "Ánh Ỉn",         channel: "TikTok",    city: "TP. HCM",  phone: "0934557788", address: "120 Phan Đăng Lưu, Phú Nhuận, TP. HCM", joined: "04/2026", orders: 1, totalSpent: 250_000,   tier: "Mới",     initials: "AI", hue: "from-[#e8d4b8] to-[#a78058]" },
  { id: "C-008", name: "Cà chua Samoyed",channel: "Instagram", city: "Cần Thơ",                       address: "5 Nguyễn Trãi, Ninh Kiều, Cần Thơ", joined: "09/2024", orders: 2, totalSpent: 320_000,   tier: "Theo dõi",initials: "CS", hue: "from-[#ecd6b3] to-[#b48a5b]" },
  { id: "C-009", name: "Nguyễn Tâm",     channel: "Facebook",  city: "TP. HCM",  phone: "0944112266", address: "9 Nguyễn Văn Linh, Q.7, TP. HCM", joined: "05/2025", orders: 4, totalSpent: 1_120_000, tier: "Loyal",   initials: "NT", hue: "from-[#efe1c8] to-[#a9824f]" },
  { id: "C-010", name: "quechi.tr_",     channel: "Instagram", city: "TP. HCM",  handle: "quechi.tr_", phone: "0901223344", address: "18 Nguyễn Trãi, Q.5, TP. HCM", joined: "11/2024", orders: 3, totalSpent: 820_000,   tier: "Loyal",   initials: "QT", hue: "from-[#e7ceb0] to-[#9c724b]" },
];

// ---------------------------------------------------------------------------
// Chart data (monthly revenue in VND millions)
// ---------------------------------------------------------------------------

export const monthlyRevenue = [
  { m: "T1",  v: 3.4 },
  { m: "T2",  v: 4.1 },
  { m: "T3",  v: 4.8 },
  { m: "T4",  v: 5.6 },
  { m: "T5",  v: 7.8 },
  { m: "T6",  v: 6.9 },
  { m: "T7",  v: 7.4 },
  { m: "T8",  v: 8.1 },
  { m: "T9",  v: 8.6 },
  { m: "T10", v: 9.2 },
  { m: "T11", v: 8.8 },
  { m: "T12", v: 10.4 },
];

export const ordersTrend = [
  { d: "T2", v: 18 },
  { d: "T3", v: 24 },
  { d: "T4", v: 31 },
  { d: "T5", v: 28 },
  { d: "T6", v: 42 },
  { d: "T7", v: 51 },
  { d: "CN", v: 36 },
];

export const channelMix = [
  { name: "Facebook",  value: 42, color: "#4c3427" },
  { name: "Instagram", value: 22, color: "#8a6549" },
  { name: "Shopee",    value: 18, color: "#b58a64" },
  { name: "TikTok",    value: 12, color: "#d6bf9d" },
  { name: "Web",       value: 6,  color: "#efe1c8" },
];

// ---------------------------------------------------------------------------
// Inventory — chỉ collar & áo (charm / phôi tuỳ biến, không tồn kho)
// ---------------------------------------------------------------------------

export type InventoryItem = {
  id: string;
  type: "Collar" | "Áo";
  name: string;
  variant?: string;
  stock: number;
  lowAt: number;
  used30d: number;       // consumption in last 30 days
  hue: string;
  swatch: string;
};

function buildStockedInventory(): InventoryItem[] {
  const collarRows = COMBO_PRODUCTS.filter((p) => p.category === "Collar").flatMap(
    (p) =>
      [...SIZES].map((size, i) => ({
        id: `${p.sku}-${size}`,
        type: "Collar" as const,
        name: p.name,
        variant: size,
        stock: 14 + ((i + p.sku.charCodeAt(4)) % 19),
        lowAt: size === "M" ? 10 : 8,
        used30d: 7 + ((i * 3 + p.sku.charCodeAt(5)) % 18),
        hue: p.hue,
        swatch: p.swatch,
      }))
  );
  const aoRows = COMBO_PRODUCTS.filter((p) => p.category === "Áo").flatMap((p) =>
    [...CLOTHING_SIZES].map((size, i) => ({
      id: `${p.sku}-${size}`,
      type: "Áo" as const,
      name: p.name,
      variant: size,
      stock: 12 + ((i + 5) % 22),
      lowAt: 10,
      used30d: 5 + (i % 15),
      hue: p.hue,
      swatch: p.swatch,
    }))
  );
  return [...collarRows, ...aoRows];
}

/** Chỉ collar & áo — charm / phôi tag tuỳ biến, không nhập tồn. */
export const inventory: InventoryItem[] = buildStockedInventory();

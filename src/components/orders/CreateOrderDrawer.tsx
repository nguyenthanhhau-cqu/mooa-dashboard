"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus,
  Trash2,
  X,
  Calendar,
  Sparkles,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { COLORS, SIZES, CHARMS, COMBO_PRODUCTS, staff, customers, sizesForComboSku } from "@/lib/mock";
import { ALL_CHANNELS, type ChannelId } from "@/components/ui/ChannelTag";
import { ALL_STATUSES, type OrderStatus } from "@/components/ui/StatusTag";
import { formatVND } from "@/lib/format";
import { findCustomerMatches } from "@/lib/customerMatching";
import { cn } from "@/lib/cn";

type DraftItem = {
  tagName: string;
  color: string;
  charm: string;
  size: string;
  price: string;
};

type DraftCombo = {
  sku: string;
  name: string;
  /** Size kho: collar = XS–XL, áo = S–XL */
  size: string;
  price: string;
};

const emptyItem = (): DraftItem => ({ tagName: "", color: "Hồng", charm: "pink paw", size: "M", price: "90000" });

export function CreateOrderDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const today = new Date().toISOString().slice(0, 10);

  const [channel, setChannel] = useState<ChannelId>("Facebook");
  const [customer, setCustomer] = useState("");
  const [handle, setHandle] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [date, setDate] = useState(today);
  const [status, setStatus] = useState<OrderStatus>("Lên Đơn");
  const [assignedTo, setAssignedTo] = useState<string>("MS");
  const [items, setItems] = useState<DraftItem[]>([]);
  const [combos, setCombos] = useState<DraftCombo[]>([]);
  const [shipping, setShipping] = useState("20000");
  const [deposit, setDeposit] = useState("0");
  const [note, setNote] = useState("");
  const [linkedCustomerId, setLinkedCustomerId] = useState<string | null>(null);

  const customerMatches = useMemo(
    () =>
      findCustomerMatches(
        { name: customer, phone, address, channel },
        customers,
        3
      ),
    [customer, phone, address, channel]
  );

  const totals = useMemo(() => {
    const tags = items.reduce((s, i) => s + (Number(i.price) || 0), 0);
    const combo = combos.reduce((s, c) => s + (Number(c.price) || 0), 0);
    const ship = Number(shipping) || 0;
    const dep = Number(deposit) || 0;
    const total = tags + combo + ship;
    const remaining = total - dep;
    return { tags, combo, ship, total, dep, remaining };
  }, [items, combos, shipping, deposit]);

  function updateItem(idx: number, patch: Partial<DraftItem>) {
    setItems((arr) => arr.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  }
  function updateCombo(idx: number, patch: Partial<DraftCombo>) {
    setCombos((arr) => arr.map((c, i) => (i === idx ? { ...c, ...patch } : c)));
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {/* backdrop */}
          <div className="absolute inset-0 bg-bark-900/40 backdrop-blur-sm" onClick={onClose} />

          {/* drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="absolute right-0 top-0 flex h-full w-full max-w-[860px] flex-col"
          >
            <div className="m-3 flex h-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-[28px] border border-bark-700/10 bg-cream-50/95 shadow-2xl backdrop-blur-xl">
              {/* header */}
              <header className="flex items-center justify-between border-b border-bark-700/10 bg-white/60 px-6 py-4 backdrop-blur">
                <div>
                  <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink-mute">
                    Atelier · Tạo đơn mới
                  </div>
                  <h2 className="font-display text-[24px] font-semibold leading-tight tracking-tight text-bark-900">
                    Đơn hàng mới
                  </h2>
                  <p className="mt-0.5 text-[11.5px] text-ink-mute">
                    Đơn có thể chỉ có tag, chỉ có collar/áo, hoặc kết hợp cả hai.
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="grid h-10 w-10 place-items-center rounded-2xl border border-bark-700/10 bg-white/70 text-bark-800 hover:bg-white"
                  aria-label="Đóng"
                >
                  <X className="h-4 w-4" />
                </button>
              </header>

              {/* body */}
              <div className="flex-1 overflow-y-auto px-6 py-5">
                {/* Customer + meta */}
                <section className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <Field label="Tên khách hàng" required>
                    <input
                      value={customer}
                      onChange={(e) => setCustomer(e.target.value)}
                      placeholder="VD: Trúc Thanh"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Username / Handle">
                    <input
                      value={handle}
                      onChange={(e) => setHandle(e.target.value)}
                      placeholder="VD: thydao610"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Số điện thoại">
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0xxx xxx xxx"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Kênh">
                    <div className="flex flex-wrap gap-1.5">
                      {ALL_CHANNELS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setChannel(c)}
                          className={cn(
                            "rounded-full px-3 py-1.5 text-[12px] font-medium transition",
                            channel === c
                              ? "bg-bark-700 text-cream-100 shadow-[0_8px_20px_-10px_rgba(76,52,39,0.55)]"
                              : "border border-bark-700/10 bg-white/55 text-ink-soft hover:bg-white"
                          )}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </Field>
                  <Field label="Ngày đặt">
                    <div className="relative">
                      <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
                      <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className={cn(inputCls, "pl-9")}
                      />
                    </div>
                  </Field>
                  <Field label="Trạng thái">
                    <Select value={status} onChange={(v) => setStatus(v as OrderStatus)}>
                      {ALL_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Phụ trách">
                    <Select value={assignedTo} onChange={setAssignedTo}>
                      {staff.map((s) => (
                        <option key={s.initials} value={s.initials}>
                          {s.initials} · {s.name} · {s.role}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Địa chỉ giao hàng" full>
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="VD: 78 Hùng Vương, Tân Bình, TP. HCM"
                      className={inputCls}
                    />
                  </Field>
                </section>

                {/* Customer dedup preview */}
                {customerMatches.length > 0 && (
                  <section className="mt-4">
                    <div className="rounded-2xl border border-[#caa66c]/30 bg-[#fbf2dd] p-3.5">
                      <div className="mb-2 flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#8c5b1d]">
                        <AlertCircle className="h-3.5 w-3.5" />
                        Có thể trùng với khách đã có
                      </div>
                      <div className="flex flex-col gap-2">
                        {customerMatches.map((m) => {
                          const linked = linkedCustomerId === m.customer.id;
                          return (
                            <div
                              key={m.customer.id}
                              className={cn(
                                "flex items-center gap-3 rounded-xl border bg-white/70 px-3 py-2",
                                linked
                                  ? "border-[#4f6a3e] ring-1 ring-[#4f6a3e]/30"
                                  : "border-bark-700/10"
                              )}
                            >
                              <span
                                className={cn(
                                  "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br font-semibold text-bark-900",
                                  m.customer.hue
                                )}
                              >
                                {m.customer.initials}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-[13px] font-semibold text-bark-900">
                                    {m.customer.name}
                                  </span>
                                  <span className="rounded-full bg-cream-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-bark-700">
                                    {m.customer.id}
                                  </span>
                                  <span
                                    className={cn(
                                      "rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                                      m.confidence === "strong"
                                        ? "bg-[#e6efde] text-[#4f6a3e]"
                                        : m.confidence === "medium"
                                        ? "bg-[#f6e5cf] text-[#8c5b1d]"
                                        : "bg-[#eadcd9] text-[#7a3a2c]"
                                    )}
                                  >
                                    {m.reason}
                                  </span>
                                </div>
                                <div className="mt-0.5 text-[11.5px] text-ink-mute">
                                  {m.customer.channel} · {m.customer.city}
                                  {m.customer.phone && ` · ${m.customer.phone}`}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  if (linked) {
                                    setLinkedCustomerId(null);
                                  } else {
                                    setLinkedCustomerId(m.customer.id);
                                    setCustomer(m.customer.name);
                                    if (m.customer.handle) setHandle(m.customer.handle);
                                    if (m.customer.phone) setPhone(m.customer.phone);
                                    if (m.customer.address) setAddress(m.customer.address);
                                    setChannel(m.customer.channel);
                                  }
                                }}
                                className={cn(
                                  "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11.5px] font-semibold transition",
                                  linked
                                    ? "border-[#4f6a3e] bg-[#4f6a3e] text-cream-100"
                                    : "border-bark-700/15 bg-white/70 text-bark-800 hover:bg-white"
                                )}
                              >
                                {linked ? (
                                  <>
                                    <CheckCircle2 className="h-3.5 w-3.5" /> Đã liên kết
                                  </>
                                ) : (
                                  "Liên kết"
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                      <p className="mt-2 text-[11px] leading-relaxed text-[#8c5b1d]/85">
                        Liên kết để dùng lại hồ sơ khách đã có, hoặc bỏ qua để tạo khách mới.
                      </p>
                    </div>
                  </section>
                )}

                {/* Tag items */}
                <section className="mt-6">
                  <div className="mb-2 flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-[16px] font-semibold tracking-tight text-bark-900">
                        Tag items ({items.length})
                      </h3>
                      <p className="text-[11px] text-ink-mute">
                        Bỏ qua phần này nếu khách chỉ đặt collar / áo.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setItems((a) => [...a, emptyItem()])}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-bark-700/15 bg-white/65 px-3 py-1.5 text-[12px] font-medium text-bark-800 hover:bg-white"
                    >
                      <Plus className="h-3.5 w-3.5" /> Thêm tag
                    </button>
                  </div>
                  {items.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-bark-700/20 bg-white/30 px-4 py-3 text-center text-[12px] text-ink-mute">
                      Đơn không có tag. Bấm "Thêm tag" nếu cần in tag tên thú cưng.
                    </div>
                  ) : (
                  <div className="flex flex-col gap-2">
                    {items.map((it, i) => (
                      <div
                        key={i}
                        className="rounded-2xl border border-bark-700/10 bg-white/55 p-3"
                      >
                        <div className="grid grid-cols-12 gap-2">
                          <div className="col-span-12 sm:col-span-3">
                            <MiniLabel>Tag name</MiniLabel>
                            <input
                              value={it.tagName}
                              onChange={(e) => updateItem(i, { tagName: e.target.value })}
                              placeholder="VD: Mun"
                              className={miniInput}
                            />
                          </div>
                          <div className="col-span-6 sm:col-span-2">
                            <MiniLabel>Màu</MiniLabel>
                            <ColorPicker
                              value={it.color}
                              onChange={(v) => updateItem(i, { color: v })}
                            />
                          </div>
                          <div className="col-span-6 sm:col-span-3">
                            <MiniLabel>Charm</MiniLabel>
                            <input
                              list={`charm-list-${i}`}
                              value={it.charm}
                              onChange={(e) => updateItem(i, { charm: e.target.value })}
                              placeholder="pink paw"
                              className={miniInput}
                            />
                            <datalist id={`charm-list-${i}`}>
                              {CHARMS.map((c) => <option key={c} value={c} />)}
                            </datalist>
                          </div>
                          <div className="col-span-4 sm:col-span-1">
                            <MiniLabel>Size</MiniLabel>
                            <select
                              value={it.size}
                              onChange={(e) => updateItem(i, { size: e.target.value })}
                              className={miniInput}
                            >
                              <option value="">—</option>
                              {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </div>
                          <div className="col-span-6 sm:col-span-2">
                            <MiniLabel>Giá (đ)</MiniLabel>
                            <input
                              inputMode="numeric"
                              value={it.price}
                              onChange={(e) => updateItem(i, { price: e.target.value.replace(/\D/g, "") })}
                              placeholder="90000"
                              className={miniInput}
                            />
                          </div>
                          <div className="col-span-2 sm:col-span-1 flex items-end justify-end">
                            <button
                              type="button"
                              onClick={() => setItems((a) => a.filter((_, idx) => idx !== i))}
                              className="grid h-9 w-9 place-items-center rounded-xl border border-bark-700/10 bg-white/70 text-[#9a4936] hover:bg-white"
                              aria-label="Xoá"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  )}
                </section>

                {/* Đơn hàng khác (collar, áo, …) */}
                <section className="mt-6">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="font-display text-[16px] font-semibold tracking-tight text-bark-900">
                      Đơn hàng khác
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setCombos((a) => {
                          const p = COMBO_PRODUCTS[0];
                          const sz = sizesForComboSku(p.sku)[0] ?? "M";
                          return [
                            ...a,
                            {
                              sku: p.sku,
                              name: p.name,
                              size: sz,
                              price: String(p.price),
                            },
                          ];
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-bark-700/15 bg-white/65 px-3 py-1.5 text-[12px] font-medium text-bark-800 hover:bg-white"
                    >
                      <Plus className="h-3.5 w-3.5" /> Thêm dòng
                    </button>
                  </div>

                  {combos.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-bark-700/20 bg-white/30 px-4 py-3 text-center text-[12px] text-ink-mute">
                      Chưa có dòng nào. Bấm &quot;Thêm dòng&quot; để thêm collar, áo hoặc sản phẩm kèm tag.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {combos.map((c, i) => (
                        <div key={i} className="rounded-2xl border border-bark-700/10 bg-white/55 p-3">
                          <div className="grid grid-cols-12 gap-2">
                            <div className="col-span-12 sm:col-span-5">
                              <MiniLabel>Sản phẩm</MiniLabel>
                              <select
                                value={c.sku}
                                onChange={(e) => {
                                  const sel = COMBO_PRODUCTS.find((p) => p.sku === e.target.value);
                                  if (!sel) return;
                                  const allowed = sizesForComboSku(sel.sku);
                                  const nextSize = allowed.includes(c.size)
                                    ? c.size
                                    : (allowed[0] ?? "M");
                                  updateCombo(i, {
                                    sku: sel.sku,
                                    name: sel.name,
                                    price: String(sel.price),
                                    size: nextSize,
                                  });
                                }}
                                className={miniInput}
                              >
                                {COMBO_PRODUCTS.map((p) => (
                                  <option key={p.sku} value={p.sku}>{p.name}</option>
                                ))}
                              </select>
                            </div>
                            <div className="col-span-6 sm:col-span-3">
                              <MiniLabel>Size</MiniLabel>
                              <select
                                value={c.size}
                                onChange={(e) => updateCombo(i, { size: e.target.value })}
                                className={miniInput}
                              >
                                {sizesForComboSku(c.sku).map((s) => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                            </div>
                            <div className="col-span-6 sm:col-span-3">
                              <MiniLabel>Giá (đ)</MiniLabel>
                              <input
                                inputMode="numeric"
                                value={c.price}
                                onChange={(e) => updateCombo(i, { price: e.target.value.replace(/\D/g, "") })}
                                className={miniInput}
                              />
                            </div>
                            <div className="col-span-12 sm:col-span-1 flex items-end justify-end">
                              <button
                                type="button"
                                onClick={() => setCombos((a) => a.filter((_, idx) => idx !== i))}
                                className="grid h-9 w-9 place-items-center rounded-xl border border-bark-700/10 bg-white/70 text-[#9a4936] hover:bg-white"
                                aria-label="Xoá"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Financial */}
                <section className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <Field label="Tiền ship (đ)">
                    <input
                      inputMode="numeric"
                      value={shipping}
                      onChange={(e) => setShipping(e.target.value.replace(/\D/g, ""))}
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Đặt cọc (đ)">
                    <input
                      inputMode="numeric"
                      value={deposit}
                      onChange={(e) => setDeposit(e.target.value.replace(/\D/g, ""))}
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Ghi chú" full>
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      rows={2}
                      placeholder="VD: Cài sẵn 0867616310, làm nhỏ như mina…"
                      className={cn(inputCls, "resize-none py-2")}
                    />
                  </Field>
                </section>
              </div>

              {/* footer */}
              <footer className="flex flex-col gap-3 border-t border-bark-700/10 bg-white/70 px-6 py-4 backdrop-blur md:flex-row md:items-center md:justify-between">
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[12px] sm:grid-cols-4">
                  {totals.tags > 0 && <Summary label="Tag" value={formatVND(totals.tags)} />}
                  {totals.combo > 0 && <Summary label="Khác" value={formatVND(totals.combo)} />}
                  <Summary label="Ship" value={formatVND(totals.ship)} />
                  <Summary label="Tổng" value={formatVND(totals.total)} accent />
                </div>
                <div className="flex items-center gap-2">
                  {linkedCustomerId && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#e6efde] px-2.5 py-1 text-[11px] font-semibold text-[#4f6a3e]">
                      <CheckCircle2 className="h-3 w-3" />
                      Khách: {linkedCustomerId}
                    </span>
                  )}
                  <button
                    onClick={onClose}
                    className="rounded-2xl border border-bark-700/15 bg-white/65 px-4 py-2.5 text-[13px] font-medium text-bark-800 hover:bg-white"
                  >
                    Huỷ
                  </button>
                  <button
                    onClick={onClose}
                    disabled={!customer.trim() || (items.length === 0 && combos.length === 0)}
                    title={
                      !customer.trim()
                        ? "Nhập tên khách hàng để tiếp tục"
                        : items.length === 0 && combos.length === 0
                        ? "Đơn cần ít nhất 1 tag hoặc 1 dòng đơn hàng khác"
                        : undefined
                    }
                    className="inline-flex items-center gap-2 rounded-2xl bg-bark-700 px-4 py-2.5 text-[13px] font-semibold text-cream-100 shadow-[0_12px_28px_-12px_rgba(76,52,39,0.55)] transition hover:bg-bark-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Sparkles className="h-4 w-4" /> Tạo đơn
                  </button>
                </div>
              </footer>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- helpers ---------- */

const inputCls =
  "w-full rounded-2xl border border-bark-700/10 bg-white/65 px-3.5 py-2.5 text-[13.5px] text-bark-900 placeholder:text-ink-mute outline-none transition focus:border-bark-700/25 focus:bg-white";

const miniInput =
  "w-full rounded-xl border border-bark-700/10 bg-white px-2.5 py-1.5 text-[13px] text-bark-900 outline-none focus:border-bark-700/25";

function Field({
  label,
  required,
  children,
  full,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <label className={cn("flex flex-col gap-1.5", full && "md:col-span-2")}>
      <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-mute">
        {label} {required && <span className="text-[#9a4936]">*</span>}
      </span>
      {children}
    </label>
  );
}

function MiniLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.16em] text-ink-mute">
      {children}
    </span>
  );
}

function Select({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <select value={value} onChange={(e) => onChange(e.target.value)} className={cn(inputCls, "appearance-none pr-9")}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
    </div>
  );
}

function ColorPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1">
      {COLORS.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onChange(c.id)}
          className={cn(
            "h-7 w-7 rounded-full ring-1 ring-bark-700/15 transition",
            value === c.id && "ring-2 ring-offset-2 ring-bark-700 ring-offset-cream-50"
          )}
          style={{ background: c.hex }}
          title={c.label}
          aria-label={c.label}
        />
      ))}
    </div>
  );
}

function Summary({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="leading-tight">
      <div className="text-[10px] uppercase tracking-[0.16em] text-ink-mute">{label}</div>
      <div className={cn("font-semibold", accent ? "font-display text-[16px] text-bark-900" : "text-[13px] text-bark-900")}>
        {value}
      </div>
    </div>
  );
}

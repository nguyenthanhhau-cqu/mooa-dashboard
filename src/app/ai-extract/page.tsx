"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sparkles,
  Clipboard,
  Wand2,
  Plus,
  Trash2,
  History,
  Download,
  Check,
  CheckCircle2,
  AlertCircle,
  Loader2,
  CornerDownLeft,
  UserCheck,
  Calendar,
  ChevronDown,
  MapPin,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { ChannelTag, ALL_CHANNELS } from "@/components/ui/ChannelTag";
import { COLORS, SIZES, CHARMS, COMBO_PRODUCTS, staff, customers, sizesForComboSku } from "@/lib/mock";
import {
  type ExtractionResult,
  type ExtractedItem,
  type OtherOrderLine,
  type HistoryEntry,
  EMPTY_EXTRACTION,
  normalizeExtractionResult,
  formatPhone,
  summarize,
  toCSV,
  downloadCSV,
} from "@/lib/extraction";
import { ALL_STATUSES, type OrderStatus } from "@/components/ui/StatusTag";
import { findCustomerMatches } from "@/lib/customerMatching";
import { formatVND } from "@/lib/format";
import { cn } from "@/lib/cn";

const LS_KEY = "mooa.ai-extract.history.v1";

function sizeTokenFromOtherVariant(v: string | undefined): string {
  const m = v?.match(/\(([^)]+)\)/);
  return m?.[1]?.trim() ?? "M";
}

function otherVariantFromSize(size: string): string {
  return `(${size})`;
}

const SAMPLES = [
  "Hậu, Mer, pet tag xanh, paw đỏ, 0466829412, 78 Hùng Vương, Tân Bình, HCM",
  "Chị Lan đặt 2 tag: Bo xanh biển hotdog size L, Mun hồng bow size S. SĐT 0909 501 977. Giao 226/5 Lê Văn Sỹ, Q.3, HCM. Làm nhỏ như mina nha.",
  "Mắm Tôm vàng lobster đỏ size L, kèm collar nâu M. 0978 123 456. 12 Trần Hưng Đạo, Đà Nẵng. (Shopee)",
  // Triggers customer match: phone 0867616310 matches C-005 (Tuyết Thảo Vy)
  "Vy đặt collar hồng M + áo chấm bi pet S, không cần tag. SĐT 0867 616 310. 78 Hùng Vương, Tân Bình, HCM. (Instagram)",
];

export default function AIExtractPage() {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<ExtractionResult>(EMPTY_EXTRACTION);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasResult, setHasResult] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [lastRaw, setLastRaw] = useState("");
  const [linkedCustomerId, setLinkedCustomerId] = useState<string | null>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  // Search existing customers for likely duplicates (phone / name+address / etc.)
  const customerMatches = useMemo(
    () =>
      hasResult
        ? findCustomerMatches(
            {
              name: result.customer_name,
              phone: result.phone,
              address: result.address,
              channel: result.channel,
            },
            customers,
            3
          )
        : [],
    [hasResult, result.customer_name, result.phone, result.address, result.channel]
  );

  const resultTotals = useMemo(() => {
    const tags = result.items.reduce(
      (s, i) =>
        s +
        (Number(i.unit_price) || 0) *
          (Number(i.quantity) > 0 ? Number(i.quantity) : 1),
      0
    );
    const other = (result.other_orders ?? []).reduce(
      (s, o) => s + (Number(o.price) || 0),
      0
    );
    const ship = Number(result.shipping_fee) || 0;
    const dep = Number(result.deposit_amount) || 0;
    const total = tags + other + ship;
    return { tags, other, ship, total, dep };
  }, [
    result.items,
    result.other_orders,
    result.shipping_fee,
    result.deposit_amount,
  ]);

  // hydrate history from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as HistoryEntry[];
        if (Array.isArray(parsed)) setHistory(parsed);
      }
    } catch {
      /* ignore corrupt storage */
    }
  }, []);

  // persist history
  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(history));
    } catch {
      /* quota / private mode */
    }
  }, [history]);

  async function handleExtract() {
    if (!message.trim()) {
      textRef.current?.focus();
      return;
    }
    setLoading(true);
    setError(null);
    setSavedId(null);
    setLinkedCustomerId(null);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đã có lỗi xảy ra khi trích xuất.");
        return;
      }
      setResult(normalizeExtractionResult(data.result as ExtractionResult));
      setHasResult(true);
      setLastRaw(message);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Không kết nối được tới máy chủ. Hãy kiểm tra mạng."
      );
    } finally {
      setLoading(false);
    }
  }

  async function pasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setMessage(text);
        textRef.current?.focus();
      }
    } catch {
      /* clipboard unavailable in some browsers */
    }
  }

  function emptyTagItem(): ExtractedItem {
    return {
      product: "pet tag",
      pet_name: null,
      color: "Hồng",
      charm: "",
      size: "M",
      quantity: 1,
      unit_price: 90_000,
    };
  }

  function addTagItem() {
    setResult((r) => ({ ...r, items: [...r.items, emptyTagItem()] }));
  }

  function updateTagItem(idx: number, patch: Partial<ExtractedItem>) {
    setResult((r) => ({
      ...r,
      items: r.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }));
  }

  function removeTagItem(idx: number) {
    setResult((r) => ({ ...r, items: r.items.filter((_, i) => i !== idx) }));
  }

  function addOtherLine() {
    const p = COMBO_PRODUCTS[0];
    const sz = sizesForComboSku(p.sku)[0] ?? "M";
    const line: OtherOrderLine = {
      sku: p.sku,
      name: p.name,
      variant: otherVariantFromSize(sz),
      price: p.price,
    };
    setResult((r) => ({
      ...r,
      other_orders: [...(r.other_orders ?? []), line],
    }));
  }

  function updateOtherLine(idx: number, patch: Partial<OtherOrderLine>) {
    setResult((r) => ({
      ...r,
      other_orders: (r.other_orders ?? []).map((o, i) =>
        i === idx ? { ...o, ...patch } : o
      ),
    }));
  }

  function removeOtherLine(idx: number) {
    setResult((r) => ({
      ...r,
      other_orders: (r.other_orders ?? []).filter((_, i) => i !== idx),
    }));
  }

  function saveToHistory() {
    const entry: HistoryEntry = {
      id: `ext-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString(),
      rawMessage: lastRaw || message,
      result,
      linkedCustomerId,
    };
    setHistory((h) => [entry, ...h].slice(0, 100));
    setSavedId(entry.id);
    window.setTimeout(() => setSavedId(null), 1800);
  }

  function loadEntry(entry: HistoryEntry) {
    setMessage(entry.rawMessage);
    setLastRaw(entry.rawMessage);
    setResult(normalizeExtractionResult(entry.result));
    setLinkedCustomerId(entry.linkedCustomerId ?? null);
    setHasResult(true);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteEntry(id: string) {
    setHistory((h) => h.filter((e) => e.id !== id));
  }

  function clearHistory() {
    if (
      confirm(
        "Xoá toàn bộ lịch sử trích xuất trên máy này? Hành động này không thể hoàn tác."
      )
    ) {
      setHistory([]);
    }
  }

  function exportAll() {
    if (history.length === 0) return;
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCSV(`mooa-extractions-${stamp}.csv`, toCSV(history));
  }

  function exportCurrent() {
    if (!hasResult) return;
    const temp: HistoryEntry = {
      id: "current",
      createdAt: new Date().toISOString(),
      rawMessage: lastRaw || message,
      result,
      linkedCustomerId,
    };
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCSV(`mooa-extraction-${stamp}.csv`, toCSV([temp]));
  }

  const confidenceTone = useMemo(() => {
    switch (result.confidence) {
      case "high":
        return "bg-[#e6efde] text-[#4f6a3e] ring-[#4f6a3e]/15";
      case "medium":
        return "bg-[#f6e5cf] text-[#8c5b1d] ring-[#8c5b1d]/15";
      default:
        return "bg-[#eadcd9] text-[#7a3a2c] ring-[#7a3a2c]/15";
    }
  }, [result.confidence]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Atelier · AI Assistant"
        title="AI Extraction"
        subtitle="Dán tin nhắn khách hàng, AI tự bóc tách thông tin đơn hàng theo cấu trúc — sẵn sàng đẩy sang trang Orders hoặc xuất CSV."
        actions={
          <>
            <button
              onClick={exportAll}
              disabled={history.length === 0}
              className="hidden items-center gap-2 rounded-2xl border border-bark-700/15 bg-white/65 px-4 py-2.5 text-[13px] font-medium text-bark-800 backdrop-blur transition hover:bg-white disabled:opacity-50 md:inline-flex"
              title="Xuất toàn bộ lịch sử ra CSV"
            >
              <Download className="h-4 w-4" /> Xuất CSV ({history.length})
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.05fr_1fr]">
        {/* ---------------------------------------------------------------- */}
        {/* Input column                                                     */}
        {/* ---------------------------------------------------------------- */}
        <div className="flex flex-col gap-4">
          <Card className="p-0">
            <div className="flex items-center justify-between border-b border-bark-700/10 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-bark-700 text-cream-100 shadow-[0_6px_16px_-6px_rgba(76,52,39,0.55)]">
                  <Wand2 className="h-4 w-4" />
                </span>
                <div>
                  <div className="font-display text-[15px] font-semibold tracking-tight text-bark-900">
                    Tin nhắn của khách
                  </div>
                  <div className="text-[11.5px] text-ink-mute">
                    Dán nguyên đoạn, AI sẽ bóc tách thông tin đơn hàng.
                  </div>
                </div>
              </div>
              <button
                onClick={pasteFromClipboard}
                className="inline-flex items-center gap-1.5 rounded-xl border border-bark-700/10 bg-white/60 px-2.5 py-1.5 text-[11.5px] font-semibold text-bark-800 transition hover:bg-white"
                title="Dán từ clipboard"
              >
                <Clipboard className="h-3.5 w-3.5" /> Dán
              </button>
            </div>

            <div className="px-5 pb-5 pt-4">
              <textarea
                ref={textRef}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                    e.preventDefault();
                    handleExtract();
                  }
                }}
                placeholder={`VD: Hậu, Mer, pet tag xanh, paw đỏ, 0466829412, 78 Hùng Vương, Tân Bình, HCM`}
                rows={6}
                className="w-full resize-none rounded-2xl border border-bark-700/10 bg-white/65 px-4 py-3 text-[14px] leading-relaxed text-bark-900 outline-none transition focus:border-bark-700/25 focus:bg-white"
              />

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  onClick={handleExtract}
                  disabled={loading || !message.trim()}
                  className="inline-flex items-center gap-2 rounded-2xl bg-bark-700 px-4 py-2.5 text-[13.5px] font-semibold text-cream-100 shadow-[0_12px_28px_-12px_rgba(76,52,39,0.55)] transition hover:bg-bark-800 disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  {loading ? "Đang phân tích…" : "Trích xuất"}
                </button>
                <span className="text-[11.5px] text-ink-mute">
                  hoặc nhấn{" "}
                  <kbd className="rounded border border-bark-700/15 bg-white/70 px-1.5 py-0.5 font-mono text-[10.5px] text-bark-800">
                    Ctrl
                  </kbd>{" "}
                  +{" "}
                  <kbd className="rounded border border-bark-700/15 bg-white/70 px-1.5 py-0.5 font-mono text-[10.5px] text-bark-800">
                    <CornerDownLeft className="inline h-3 w-3" />
                  </kbd>
                </span>
                <span className="ml-auto text-[11px] text-ink-mute">
                  {message.length} ký tự
                </span>
              </div>

              {/* sample chips */}
              <div className="mt-4">
                <div className="mb-1.5 text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink-mute">
                  Ví dụ mẫu
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLES.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setMessage(s);
                        textRef.current?.focus();
                      }}
                      className="rounded-full border border-bark-700/10 bg-white/55 px-2.5 py-1 text-[11.5px] text-bark-800 transition hover:bg-white"
                    >
                      Mẫu {i + 1}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 flex items-start gap-2 rounded-2xl border border-[#d3897a]/30 bg-[#fbeeea] px-3.5 py-3 text-[12.5px] text-[#7a3a2c]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader
              subtitle="Hướng dẫn nhanh"
              title="Cách hoạt động"
              action={
                <span className="rounded-full bg-cream-200/70 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-bark-700">
                  Google · Gemini Flash
                </span>
              }
            />
            <ol className="space-y-2.5 text-[13px] text-ink-soft">
              <Step n={1}>
                Sao chép tin nhắn khách từ Facebook / Instagram / Shopee và dán
                vào ô bên trên.
              </Step>
              <Step n={2}>
                Nhấn <span className="font-semibold text-bark-900">Trích xuất</span> — AI
                tự nhận diện tên khách, tên thú cưng, màu tag, charm, kích cỡ, SĐT,
                địa chỉ.
              </Step>
              <Step n={3}>
                Kiểm tra & chỉnh sửa từng trường ở cột bên phải, rồi
                <span className="font-semibold text-bark-900"> lưu vào lịch sử</span> hoặc
                <span className="font-semibold text-bark-900"> xuất CSV</span> để import vào Google Sheet.
              </Step>
            </ol>
            <div className="mt-4 rounded-2xl border border-bark-700/10 bg-cream-50/70 p-3 text-[11.5px] leading-relaxed text-ink-soft">
              <span className="font-semibold text-bark-900">Mẹo: </span>
              tin nhắn có nhiều tag (vd: <em>“Mer xanh paw đỏ, Lucky hồng bow”</em>) sẽ tự động
              được tách thành nhiều mục trong danh sách <span className="font-semibold">Items</span>.
            </div>
          </Card>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* Result column                                                    */}
        {/* ---------------------------------------------------------------- */}
        <div className="flex flex-col gap-4">
          <AnimatePresence mode="wait">
            {hasResult ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                <Card className="p-0">
                  <div className="flex items-center justify-between gap-2 border-b border-bark-700/10 px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-cream-300 to-bark-300 text-bark-900">
                        <Sparkles className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="font-display text-[15px] font-semibold tracking-tight text-bark-900">
                          Kết quả trích xuất
                        </div>
                        <div className="text-[11.5px] text-ink-mute">
                          {summarize(result) || "—"}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {linkedCustomerId && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#e6efde] px-2 py-0.5 text-[10px] font-semibold text-[#4f6a3e]">
                          <CheckCircle2 className="h-3 w-3" />
                          {linkedCustomerId}
                        </span>
                      )}
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] ring-1",
                          confidenceTone
                        )}
                      >
                        {result.confidence === "high"
                          ? "Độ tin cậy cao"
                          : result.confidence === "medium"
                          ? "Tin cậy vừa"
                          : "Cần kiểm tra"}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4 px-5 py-5">
                    <section className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <ExtractFormField label="Tên khách hàng">
                        <input
                          value={result.customer_name ?? ""}
                          onChange={(e) =>
                            setResult((r) => ({
                              ...r,
                              customer_name: e.target.value || null,
                            }))
                          }
                          placeholder="VD: Trúc Thanh"
                          className={extractInputCls}
                        />
                      </ExtractFormField>
                      <ExtractFormField label="Username / Handle">
                        <input
                          value={result.customer_handle ?? ""}
                          onChange={(e) =>
                            setResult((r) => ({
                              ...r,
                              customer_handle: e.target.value || null,
                            }))
                          }
                          placeholder="VD: thydao610"
                          className={extractInputCls}
                        />
                      </ExtractFormField>
                      <ExtractFormField label="Số điện thoại">
                        <input
                          value={result.phone ?? ""}
                          onChange={(e) =>
                            setResult((r) => ({
                              ...r,
                              phone: e.target.value.replace(/\D/g, "") || null,
                            }))
                          }
                          placeholder="0xxx xxx xxx"
                          className={extractInputCls}
                        />
                        {result.phone ? (
                          <span className="mt-1 block text-[11px] text-ink-mute">
                            Hiển thị: {formatPhone(result.phone)}
                          </span>
                        ) : null}
                      </ExtractFormField>
                      <ExtractFormField label="Kênh">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setResult((r) => ({ ...r, channel: null }))
                            }
                            className={cn(
                              "rounded-full px-3 py-1.5 text-[12px] font-medium transition",
                              result.channel == null
                                ? "bg-bark-700 text-cream-100 shadow-[0_8px_20px_-10px_rgba(76,52,39,0.55)]"
                                : "border border-bark-700/10 bg-white/55 text-ink-soft hover:bg-white"
                            )}
                          >
                            Không rõ
                          </button>
                          {ALL_CHANNELS.map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() =>
                                setResult((r) => ({ ...r, channel: c }))
                              }
                              className={cn(
                                "rounded-full px-3 py-1.5 text-[12px] font-medium transition",
                                result.channel === c
                                  ? "bg-bark-700 text-cream-100 shadow-[0_8px_20px_-10px_rgba(76,52,39,0.55)]"
                                  : "border border-bark-700/10 bg-white/55 text-ink-soft hover:bg-white"
                              )}
                            >
                              {c}
                            </button>
                          ))}
                        </div>
                      </ExtractFormField>
                      <ExtractFormField label="Ngày đặt">
                        <div className="relative">
                          <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
                          <input
                            type="date"
                            value={result.order_date ?? ""}
                            onChange={(e) =>
                              setResult((r) => ({
                                ...r,
                                order_date: e.target.value || null,
                              }))
                            }
                            className={cn(extractInputCls, "pl-9")}
                          />
                        </div>
                      </ExtractFormField>
                      <ExtractFormField label="Trạng thái">
                        <ExtractSelect
                          value={result.order_status ?? "Lên Đơn"}
                          onChange={(v) =>
                            setResult((r) => ({
                              ...r,
                              order_status: v as OrderStatus,
                            }))
                          }
                        >
                          {ALL_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </ExtractSelect>
                      </ExtractFormField>
                      <ExtractFormField label="Phụ trách">
                        <ExtractSelect
                          value={result.assigned_to ?? "MS"}
                          onChange={(v) =>
                            setResult((r) => ({
                              ...r,
                              assigned_to: v || null,
                            }))
                          }
                        >
                          {staff.map((s) => (
                            <option key={s.initials} value={s.initials}>
                              {s.initials} · {s.name} · {s.role}
                            </option>
                          ))}
                        </ExtractSelect>
                      </ExtractFormField>
                      <ExtractFormField label="Địa chỉ giao hàng" full>
                        <input
                          value={result.address ?? ""}
                          onChange={(e) =>
                            setResult((r) => ({
                              ...r,
                              address: e.target.value || null,
                            }))
                          }
                          placeholder="VD: 78 Hùng Vương, Tân Bình, TP. HCM"
                          className={extractInputCls}
                        />
                      </ExtractFormField>
                    </section>

                    {customerMatches.length > 0 && (
                      <CustomerMatches
                        matches={customerMatches}
                        linkedId={linkedCustomerId}
                        onLink={(c) => {
                          setLinkedCustomerId(c.id);
                          setResult((r) => ({
                            ...r,
                            customer_name: c.name,
                            phone: c.phone ?? r.phone,
                            address: c.address ?? r.address,
                            channel: c.channel,
                            customer_handle: c.handle ?? r.customer_handle,
                          }));
                        }}
                        onUnlink={() => setLinkedCustomerId(null)}
                      />
                    )}

                    <section className="mt-2">
                      <div className="mb-2 flex items-center justify-between">
                        <div>
                          <h3 className="font-display text-[16px] font-semibold tracking-tight text-bark-900">
                            Tag items ({result.items.length})
                          </h3>
                          <p className="text-[11px] text-ink-mute">
                            Bỏ qua phần này nếu khách chỉ đặt collar / áo.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={addTagItem}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-bark-700/15 bg-white/65 px-3 py-1.5 text-[12px] font-medium text-bark-800 hover:bg-white"
                        >
                          <Plus className="h-3.5 w-3.5" /> Thêm tag
                        </button>
                      </div>
                      {result.items.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-bark-700/20 bg-white/30 px-4 py-3 text-center text-[12px] text-ink-mute">
                          Đơn không có tag. Bấm &quot;Thêm tag&quot; nếu cần in tag tên thú cưng.
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2">
                          {result.items.map((it, i) => (
                            <div
                              key={i}
                              className="rounded-2xl border border-bark-700/10 bg-white/55 p-3"
                            >
                              <div className="grid grid-cols-12 gap-2">
                                <div className="col-span-12 sm:col-span-3">
                                  <MiniLab>Tag name</MiniLab>
                                  <input
                                    value={it.pet_name ?? ""}
                                    onChange={(e) =>
                                      updateTagItem(i, {
                                        pet_name: e.target.value || null,
                                      })
                                    }
                                    placeholder="VD: Mun"
                                    className={extractMiniInput}
                                  />
                                </div>
                                <div className="col-span-6 sm:col-span-2">
                                  <MiniLab>Màu</MiniLab>
                                  <ExtractColorPicker
                                    value={it.color}
                                    onChange={(v) => updateTagItem(i, { color: v })}
                                  />
                                </div>
                                <div className="col-span-6 sm:col-span-2">
                                  <MiniLab>Charm</MiniLab>
                                  <input
                                    list={`extract-charm-${i}`}
                                    value={it.charm ?? ""}
                                    onChange={(e) =>
                                      updateTagItem(i, {
                                        charm: e.target.value || null,
                                      })
                                    }
                                    placeholder="pink paw"
                                    className={extractMiniInput}
                                  />
                                  <datalist id={`extract-charm-${i}`}>
                                    {CHARMS.map((c) => (
                                      <option key={c} value={c} />
                                    ))}
                                  </datalist>
                                </div>
                                <div className="col-span-6 sm:col-span-2">
                                  <MiniLab>Size · SL</MiniLab>
                                  <div className="flex gap-1">
                                    <select
                                      value={it.size ?? ""}
                                      onChange={(e) =>
                                        updateTagItem(i, {
                                          size: (e.target.value ||
                                            null) as ExtractedItem["size"],
                                        })
                                      }
                                      className={cn(extractMiniInput, "min-w-0 flex-1")}
                                    >
                                      <option value="">—</option>
                                      {SIZES.map((s) => (
                                        <option key={s} value={s}>
                                          {s}
                                        </option>
                                      ))}
                                    </select>
                                    <input
                                      inputMode="numeric"
                                      min={1}
                                      value={it.quantity}
                                      onChange={(e) =>
                                        updateTagItem(i, {
                                          quantity: Math.max(
                                            1,
                                            Number(e.target.value) || 1
                                          ),
                                        })
                                      }
                                      className={cn(
                                        extractMiniInput,
                                        "w-11 shrink-0 px-1 text-center"
                                      )}
                                      title="Số lượng"
                                    />
                                  </div>
                                </div>
                                <div className="col-span-6 sm:col-span-2">
                                  <MiniLab>Giá (đ)</MiniLab>
                                  <input
                                    inputMode="numeric"
                                    value={
                                      it.unit_price != null
                                        ? String(it.unit_price)
                                        : ""
                                    }
                                    onChange={(e) =>
                                      updateTagItem(i, {
                                        unit_price:
                                          Number(
                                            e.target.value.replace(/\D/g, "")
                                          ) || 0,
                                      })
                                    }
                                    placeholder="90000"
                                    className={extractMiniInput}
                                  />
                                </div>
                                <div className="col-span-6 flex items-end justify-end sm:col-span-1">
                                  <button
                                    type="button"
                                    onClick={() => removeTagItem(i)}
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

                    <section className="mt-6">
                      <div className="mb-2 flex items-center justify-between">
                        <h3 className="font-display text-[16px] font-semibold tracking-tight text-bark-900">
                          Đơn hàng khác
                        </h3>
                        <button
                          type="button"
                          onClick={addOtherLine}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-bark-700/15 bg-white/65 px-3 py-1.5 text-[12px] font-medium text-bark-800 hover:bg-white"
                        >
                          <Plus className="h-3.5 w-3.5" /> Thêm dòng
                        </button>
                      </div>
                      {(result.other_orders ?? []).length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-bark-700/20 bg-white/30 px-4 py-3 text-center text-[12px] text-ink-mute">
                          Chưa có dòng nào. Bấm &quot;Thêm dòng&quot; để thêm collar, áo hoặc sản phẩm kèm tag.
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2">
                          {(result.other_orders ?? []).map((c, i) => (
                            <div
                              key={i}
                              className="rounded-2xl border border-bark-700/10 bg-white/55 p-3"
                            >
                              <div className="grid grid-cols-12 gap-2">
                                <div className="col-span-12 sm:col-span-5">
                                  <MiniLab>Sản phẩm</MiniLab>
                                  <select
                                    value={c.sku}
                                    onChange={(e) => {
                                      const sel = COMBO_PRODUCTS.find(
                                        (p) => p.sku === e.target.value
                                      );
                                      if (!sel) return;
                                      const allowed = sizesForComboSku(sel.sku);
                                      const cur = sizeTokenFromOtherVariant(c.variant);
                                      const nextSize = allowed.includes(cur)
                                        ? cur
                                        : (allowed[0] ?? "M");
                                      updateOtherLine(i, {
                                        sku: sel.sku,
                                        name: sel.name,
                                        price: sel.price,
                                        variant: otherVariantFromSize(nextSize),
                                      });
                                    }}
                                    className={extractMiniInput}
                                  >
                                    {COMBO_PRODUCTS.map((p) => (
                                      <option key={p.sku} value={p.sku}>
                                        {p.name}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div className="col-span-6 sm:col-span-3">
                                  <MiniLab>Size</MiniLab>
                                  <select
                                    value={(() => {
                                      const allowed = sizesForComboSku(c.sku);
                                      const sz = sizeTokenFromOtherVariant(c.variant);
                                      return allowed.includes(sz)
                                        ? sz
                                        : (allowed[0] ?? "M");
                                    })()}
                                    onChange={(e) =>
                                      updateOtherLine(i, {
                                        variant: otherVariantFromSize(
                                          e.target.value
                                        ),
                                      })
                                    }
                                    className={extractMiniInput}
                                  >
                                    {sizesForComboSku(c.sku).map((s) => (
                                      <option key={s} value={s}>
                                        {s}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div className="col-span-6 sm:col-span-3">
                                  <MiniLab>Giá (đ)</MiniLab>
                                  <input
                                    inputMode="numeric"
                                    value={String(c.price)}
                                    onChange={(e) =>
                                      updateOtherLine(i, {
                                        price:
                                          Number(
                                            e.target.value.replace(/\D/g, "")
                                          ) || 0,
                                      })
                                    }
                                    className={extractMiniInput}
                                  />
                                </div>
                                <div className="col-span-12 flex items-end justify-end sm:col-span-1">
                                  <button
                                    type="button"
                                    onClick={() => removeOtherLine(i)}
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

                    <section className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
                      <ExtractFormField label="Tiền ship (đ)">
                        <input
                          inputMode="numeric"
                          value={
                            result.shipping_fee != null
                              ? String(result.shipping_fee)
                              : ""
                          }
                          onChange={(e) =>
                            setResult((r) => ({
                              ...r,
                              shipping_fee:
                                Number(e.target.value.replace(/\D/g, "")) || 0,
                            }))
                          }
                          className={extractInputCls}
                        />
                      </ExtractFormField>
                      <ExtractFormField label="Đặt cọc (đ)">
                        <input
                          inputMode="numeric"
                          value={
                            result.deposit_amount != null
                              ? String(result.deposit_amount)
                              : ""
                          }
                          onChange={(e) =>
                            setResult((r) => ({
                              ...r,
                              deposit_amount:
                                Number(e.target.value.replace(/\D/g, "")) || 0,
                            }))
                          }
                          className={extractInputCls}
                        />
                      </ExtractFormField>
                      <ExtractFormField label="Ghi chú" full>
                        <textarea
                          value={result.notes ?? ""}
                          onChange={(e) =>
                            setResult((r) => ({
                              ...r,
                              notes: e.target.value || null,
                            }))
                          }
                          rows={2}
                          placeholder="VD: Cài sẵn 0867616310, làm nhỏ như mina…"
                          className={cn(extractInputCls, "resize-none py-2")}
                        />
                      </ExtractFormField>
                    </section>
                  </div>

                  <footer className="flex flex-col gap-3 border-t border-bark-700/10 bg-cream-50/40 px-5 py-4 md:flex-row md:items-center md:justify-between">
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[12px] sm:grid-cols-4">
                      {resultTotals.tags > 0 && (
                        <ResultSummary
                          label="Tag"
                          value={formatVND(resultTotals.tags)}
                        />
                      )}
                      {resultTotals.other > 0 && (
                        <ResultSummary
                          label="Khác"
                          value={formatVND(resultTotals.other)}
                        />
                      )}
                      <ResultSummary
                        label="Ship"
                        value={formatVND(resultTotals.ship)}
                      />
                      <ResultSummary
                        label="Tổng"
                        value={formatVND(resultTotals.total)}
                        accent
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={saveToHistory}
                        className="inline-flex items-center gap-2 rounded-2xl bg-bark-700 px-3.5 py-2 text-[12.5px] font-semibold text-cream-100 shadow-[0_10px_22px_-10px_rgba(76,52,39,0.55)] transition hover:bg-bark-800"
                      >
                        {savedId ? (
                          <>
                            <Check className="h-4 w-4" /> Đã lưu
                          </>
                        ) : (
                          <>
                            <Plus className="h-4 w-4" /> Lưu vào lịch sử
                          </>
                        )}
                      </button>
                      <button
                        onClick={exportCurrent}
                        className="inline-flex items-center gap-2 rounded-2xl border border-bark-700/15 bg-white/65 px-3.5 py-2 text-[12.5px] font-semibold text-bark-800 transition hover:bg-white"
                      >
                        <Download className="h-4 w-4" /> Xuất CSV
                      </button>
                    </div>
                  </footer>
                </Card>
              </motion.div>
            ) : (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Card className="flex min-h-[420px] flex-col items-center justify-center gap-3 text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-cream-200 to-bark-300 text-bark-900">
                    <Sparkles className="h-6 w-6" />
                  </span>
                  <div className="font-display text-[20px] font-semibold tracking-tight text-bark-900">
                    Sẵn sàng phân tích
                  </div>
                  <p className="max-w-sm text-[13px] text-ink-soft">
                    Dán tin nhắn của khách vào ô bên trái và nhấn{" "}
                    <span className="font-semibold text-bark-900">Trích xuất</span>. Kết quả
                    sẽ hiện ở đây dưới dạng các trường có thể chỉnh sửa.
                  </p>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* -------------------------------------------------------------- */}
      {/* History                                                        */}
      {/* -------------------------------------------------------------- */}
      <Card className="p-0">
        <div className="flex items-center justify-between gap-2 border-b border-bark-700/10 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-cream-200/70 text-bark-700">
              <History className="h-4 w-4" />
            </span>
            <div>
              <div className="font-display text-[15px] font-semibold tracking-tight text-bark-900">
                Lịch sử khách hàng
              </div>
              <div className="text-[11.5px] text-ink-mute">
                {history.length === 0
                  ? "Chưa có bản ghi — lưu kết quả ở trên để tích luỹ lịch sử."
                  : `${history.length} bản ghi · lưu trên trình duyệt này`}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={exportAll}
              disabled={history.length === 0}
              className="inline-flex items-center gap-2 rounded-2xl border border-bark-700/15 bg-white/65 px-3 py-1.5 text-[12px] font-semibold text-bark-800 transition hover:bg-white disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
            <button
              onClick={clearHistory}
              disabled={history.length === 0}
              className="inline-flex items-center gap-2 rounded-2xl border border-bark-700/15 bg-white/65 px-3 py-1.5 text-[12px] font-semibold text-[#7a3a2c] transition hover:bg-white disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" /> Xoá hết
            </button>
          </div>
        </div>

        {history.length === 0 ? (
          <div className="px-5 py-10 text-center text-[13px] text-ink-mute">
            Chưa có lịch sử nào.
          </div>
        ) : (
          <div className="divide-y divide-bark-700/10">
            {history.map((e) => (
              <HistoryRow
                key={e.id}
                entry={e}
                onLoad={() => loadEntry(e)}
                onDelete={() => deleteEntry(e.id)}
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Sub-components                                                         */
/* ---------------------------------------------------------------------- */

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-bark-700/10 text-[11px] font-bold text-bark-700">
        {n}
      </span>
      <span className="leading-relaxed">{children}</span>
    </li>
  );
}

const extractInputCls =
  "w-full rounded-2xl border border-bark-700/10 bg-white/65 px-3.5 py-2.5 text-[13.5px] text-bark-900 placeholder:text-ink-mute outline-none transition focus:border-bark-700/25 focus:bg-white";

const extractMiniInput =
  "w-full rounded-xl border border-bark-700/10 bg-white px-2.5 py-1.5 text-[13px] text-bark-900 outline-none focus:border-bark-700/25";

function ExtractFormField({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <label className={cn("flex flex-col gap-1.5", full && "md:col-span-2")}>
      <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-mute">
        {label}
      </span>
      {children}
    </label>
  );
}

function MiniLab({ children }: { children: React.ReactNode }) {
  return (
    <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.16em] text-ink-mute">
      {children}
    </span>
  );
}

function ExtractSelect({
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
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(extractInputCls, "appearance-none pr-9")}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
    </div>
  );
}

function ExtractColorPicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (v: string | null) => void;
}) {
  const normalized = value?.trim() ?? "";
  const matched = COLORS.some(
    (c) => c.id.toLowerCase() === normalized.toLowerCase()
  );
  return (
    <div className="flex flex-wrap items-end gap-1.5">
      <div className="flex flex-wrap gap-1">
        {COLORS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onChange(c.id)}
            className={cn(
              "h-7 w-7 rounded-full ring-1 ring-bark-700/15 transition",
              normalized.toLowerCase() === c.id.toLowerCase() &&
                "ring-2 ring-offset-2 ring-bark-700 ring-offset-cream-50"
            )}
            style={{ background: c.hex }}
            title={c.label}
            aria-label={c.label}
          />
        ))}
      </div>
      <input
        value={matched ? "" : normalized}
        onChange={(e) => onChange(e.target.value || null)}
        placeholder="Khác…"
        className="min-w-[5rem] flex-1 rounded-xl border border-bark-700/10 bg-white px-2 py-1 text-[11.5px] text-bark-900 outline-none focus:border-bark-700/25"
      />
    </div>
  );
}

function ResultSummary({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="leading-tight">
      <div className="text-[10px] uppercase tracking-[0.16em] text-ink-mute">
        {label}
      </div>
      <div
        className={cn(
          "font-semibold",
          accent
            ? "font-display text-[16px] text-bark-900"
            : "text-[13px] text-bark-900"
        )}
      >
        {value}
      </div>
    </div>
  );
}

function CustomerMatches({
  matches,
  linkedId,
  onLink,
  onUnlink,
}: {
  matches: ReturnType<typeof findCustomerMatches>;
  linkedId: string | null;
  onLink: (c: ReturnType<typeof findCustomerMatches>[number]["customer"]) => void;
  onUnlink: () => void;
}) {
  return (
    <div className="rounded-2xl border border-[#caa66c]/35 bg-[#fbf2dd] p-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#8c5b1d]">
          <UserCheck className="h-3.5 w-3.5" />
          Có thể trùng với khách đã có
        </div>
        {linkedId && (
          <button
            type="button"
            onClick={onUnlink}
            className="rounded-full border border-[#8c5b1d]/20 bg-white/70 px-2 py-0.5 text-[10.5px] font-semibold text-[#8c5b1d] hover:bg-white"
          >
            Bỏ liên kết
          </button>
        )}
      </div>
      <div className="flex flex-col gap-2">
        {matches.map((m) => {
          const linked = linkedId === m.customer.id;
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
                <div className="mt-0.5 truncate text-[11px] text-ink-mute">
                  {m.customer.channel} · {m.customer.city}
                  {m.customer.phone && ` · ${formatPhone(m.customer.phone)}`}
                  {m.customer.address && ` · ${m.customer.address}`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => (linked ? onUnlink() : onLink(m.customer))}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11.5px] font-semibold transition",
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
        Liên kết để dùng lại hồ sơ khách hiện có, hoặc bỏ qua để tạo khách mới khi lưu vào lịch sử.
      </p>
    </div>
  );
}

function HistoryRow({
  entry,
  onLoad,
  onDelete,
}: {
  entry: HistoryEntry;
  onLoad: () => void;
  onDelete: () => void;
}) {
  const r = entry.result;
  const when = new Date(entry.createdAt).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    <div className="flex flex-col gap-2 px-5 py-3.5 transition hover:bg-cream-50/50 md:flex-row md:items-center md:gap-4">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-display text-[14.5px] font-semibold text-bark-900">
            {r.customer_name ?? "Khách lạ"}
          </span>
          {r.channel && <ChannelTag channel={r.channel} size="sm" />}
          {entry.linkedCustomerId ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#e6efde] px-1.5 py-0.5 text-[10px] font-semibold text-[#4f6a3e]">
              <CheckCircle2 className="h-2.5 w-2.5" />
              {entry.linkedCustomerId}
            </span>
          ) : (
            <span className="rounded-full bg-cream-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-bark-700">
              Khách mới
            </span>
          )}
          {r.phone && (
            <span className="text-[11.5px] text-ink-mute">
              · {formatPhone(r.phone)}
            </span>
          )}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11.5px] text-ink-soft">
          <span className="text-ink-mute">{when}</span>
          {r.items.length > 0 && (
            <>
              <span className="text-ink-mute">·</span>
              <span>
                {r.items.length} item{r.items.length > 1 ? "s" : ""}:{" "}
                {r.items
                  .slice(0, 3)
                  .map((i) =>
                    [i.pet_name, i.color, i.charm].filter(Boolean).join(" ")
                  )
                  .join(", ")}
                {r.items.length > 3 && " …"}
              </span>
            </>
          )}
        </div>
        {r.address && (
          <div className="mt-0.5 line-clamp-1 text-[11.5px] text-ink-mute">
            <MapPin className="mr-1 inline h-3 w-3" />
            {r.address}
          </div>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          onClick={onLoad}
          className="inline-flex items-center gap-1.5 rounded-xl border border-bark-700/10 bg-white/70 px-2.5 py-1.5 text-[11.5px] font-semibold text-bark-800 transition hover:bg-white"
        >
          Mở lại
        </button>
        <button
          onClick={onDelete}
          className="grid h-7 w-7 place-items-center rounded-xl text-ink-mute transition hover:bg-[#fbeeea] hover:text-[#7a3a2c]"
          title="Xoá"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

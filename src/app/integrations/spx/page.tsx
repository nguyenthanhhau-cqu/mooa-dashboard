"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Truck,
  PlugZap,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ShieldAlert,
  Timer,
  Copy,
  Check,
  Terminal,
  KeyRound,
  Activity,
  History,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { cn } from "@/lib/cn";

/* ---------------------------------------------------------------------- */
/* Types — mirrored from `src/lib/spx.ts` so the page works in isolation. */
/* ---------------------------------------------------------------------- */

type SpxAuthMode = "hmac" | "bearer" | "header";

type SpxErrorKind =
  | "missing_credentials"
  | "invalid_config"
  | "timeout"
  | "network"
  | "auth"
  | "http_error"
  | "parse_error"
  | "unknown";

interface SpxTestResult {
  success: boolean;
  message: string;
  errorKind?: SpxErrorKind;
  httpStatus?: number;
  httpStatusText?: string;
  responseBody?: unknown;
  responseHeaders?: Record<string, string>;
  durationMs: number;
  request: {
    url: string;
    method: string;
    authMode: SpxAuthMode;
    accountIdMasked: string;
    timestamp: number;
    headers: Record<string, string>;
  };
}

interface HistoryEntry {
  id: string;
  at: string;
  result: SpxTestResult;
}

/* ---------------------------------------------------------------------- */
/* Helpers                                                                */
/* ---------------------------------------------------------------------- */

const ERROR_LABELS: Record<SpxErrorKind, string> = {
  missing_credentials: "Missing credentials",
  invalid_config: "Invalid config",
  timeout: "Timeout",
  network: "Network error",
  auth: "Authentication failed",
  http_error: "HTTP error",
  parse_error: "Bad response",
  unknown: "Unknown",
};

function classifyTone(result: SpxTestResult) {
  if (result.success) {
    return {
      ring: "ring-[#7c9a6a]/40",
      bg: "bg-[#e6efde]",
      text: "text-[#4f6a3e]",
      icon: ShieldCheck,
      label: "Connected",
    };
  }
  if (result.errorKind === "auth") {
    return {
      ring: "ring-[#c66a55]/40",
      bg: "bg-[#fbeeea]",
      text: "text-[#7a3a2c]",
      icon: ShieldAlert,
      label: "Auth failed",
    };
  }
  if (result.errorKind === "timeout") {
    return {
      ring: "ring-[#d49a4c]/40",
      bg: "bg-[#fbeed6]",
      text: "text-[#8c5b1d]",
      icon: Timer,
      label: "Timed out",
    };
  }
  return {
    ring: "ring-[#c66a55]/40",
    bg: "bg-[#fbeeea]",
    text: "text-[#7a3a2c]",
    icon: AlertCircle,
    label: ERROR_LABELS[result.errorKind ?? "unknown"],
  };
}

function pretty(body: unknown): string {
  if (body == null) return "(empty)";
  if (typeof body === "string") return body;
  try {
    return JSON.stringify(body, null, 2);
  } catch {
    return String(body);
  }
}

/* ---------------------------------------------------------------------- */
/* Page                                                                   */
/* ---------------------------------------------------------------------- */

const DEFAULT_TEST_PATH = "/open/api/v1/auth/ping";

export default function SpxIntegrationPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SpxTestResult | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [pathOverride, setPathOverride] = useState("");
  const [method, setMethod] = useState<"POST" | "GET">("POST");
  const [toast, setToast] = useState<{
    kind: "success" | "error";
    msg: string;
  } | null>(null);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback(
    (kind: "success" | "error", msg: string) => {
      setToast({ kind, msg });
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => setToast(null), 4500);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const runTest = useCallback(async () => {
    setLoading(true);
    const payload: { method: "GET" | "POST"; path?: string } = { method };
    const trimmedPath = pathOverride.trim();
    if (trimmedPath) payload.path = trimmedPath;
    console.log("[spx-ui] running connection test…", payload);
    try {
      const res = await fetch("/api/test-spx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let data: SpxTestResult | null = null;
      try {
        data = (await res.json()) as SpxTestResult;
      } catch {
        data = null;
      }

      if (!data) {
        console.error("[spx-ui] non-JSON response from /api/test-spx");
        showToast(
          "error",
          `Server returned ${res.status} ${res.statusText} with a non-JSON body.`
        );
        return;
      }

      console.log("[spx-ui] result:", data);
      setResult(data);
      setHistory((h) =>
        [
          {
            id: `spx-${Date.now().toString(36)}`,
            at: new Date().toISOString(),
            result: data!,
          },
          ...h,
        ].slice(0, 10)
      );

      showToast(
        data.success ? "success" : "error",
        data.success
          ? `SPX connected — HTTP ${data.httpStatus} in ${data.durationMs}ms.`
          : data.message
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unexpected failure talking to /api/test-spx.";
      console.error("[spx-ui]", err);
      showToast("error", msg);
    } finally {
      setLoading(false);
    }
  }, [method, pathOverride, showToast]);

  return (
    <div className="relative flex flex-col gap-6">
      {/* ---------- Toast ---------- */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className={cn(
              "fixed left-1/2 top-6 z-50 -translate-x-1/2",
              "flex items-center gap-2 rounded-2xl border px-4 py-2.5 shadow-[0_18px_40px_-18px_rgba(76,52,39,0.35)] backdrop-blur",
              toast.kind === "success"
                ? "border-[#7c9a6a]/40 bg-[#e6efde]/90 text-[#3e5530]"
                : "border-[#c66a55]/40 bg-[#fbeeea]/95 text-[#7a3a2c]"
            )}
          >
            {toast.kind === "success" ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            <span className="text-[13px] font-medium">{toast.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <PageHeader
        eyebrow="Atelier · Integrations"
        title="SPXVN connection"
        subtitle="Phase 1 smoke test — verify that your SPX Account ID & Secret Key can authenticate against the SPXVN API before we build shipment creation."
        actions={
          <button
            onClick={runTest}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-2xl bg-bark-700 px-4 py-2.5 text-[13px] font-semibold text-cream-100 shadow-[0_12px_28px_-12px_rgba(76,52,39,0.55)] transition hover:bg-bark-800 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <PlugZap className="h-4 w-4" />
            )}
            {loading ? "Testing connection…" : "Test SPX Connection"}
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.1fr_1fr]">
        {/* ============================================================ */}
        {/* Status panel                                                 */}
        {/* ============================================================ */}
        <Card className="p-0">
          <div className="flex items-center justify-between gap-3 border-b border-bark-700/10 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-2xl bg-gradient-to-br from-[#ff5722] to-[#c64511] text-cream-100 shadow-[0_8px_22px_-10px_rgba(198,69,17,0.65)]">
                <Truck className="h-4 w-4" />
              </span>
              <div>
                <div className="font-display text-[16px] font-semibold tracking-tight text-bark-900">
                  Shopee Express VN
                </div>
                <div className="text-[11.5px] text-ink-mute">
                  Backend route ·{" "}
                  <code className="rounded bg-cream-200/60 px-1.5 py-0.5 font-mono text-[10.5px] text-bark-800">
                    POST /api/test-spx
                  </code>
                </div>
              </div>
            </div>
            <StatusPill loading={loading} result={result} />
          </div>

          {/* Endpoint override — lets you iterate on the exact SPX path
              from the dashboard, without restarting the dev server. */}
          <div className="border-b border-bark-700/10 bg-cream-50/40 px-5 py-3.5">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-ink-mute">
                Endpoint override
              </div>
              <button
                onClick={() => {
                  setPathOverride("");
                  setMethod("POST");
                }}
                disabled={loading || (!pathOverride && method === "POST")}
                className="text-[11px] font-semibold text-bark-700 transition hover:underline disabled:opacity-40"
              >
                Reset
              </button>
            </div>
            <div className="flex flex-wrap items-stretch gap-2 sm:flex-nowrap">
              <div className="flex shrink-0 overflow-hidden rounded-2xl border border-bark-700/10 bg-white/65">
                {(["POST", "GET"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMethod(m)}
                    disabled={loading}
                    className={cn(
                      "px-3 py-2 text-[12px] font-semibold transition",
                      method === m
                        ? "bg-bark-700 text-cream-100"
                        : "text-bark-800 hover:bg-white"
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <input
                value={pathOverride}
                onChange={(e) => setPathOverride(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !loading) {
                    e.preventDefault();
                    runTest();
                  }
                }}
                disabled={loading}
                placeholder={`Paste an SPX path to try (defaults to ${DEFAULT_TEST_PATH})`}
                className="min-w-0 flex-1 rounded-2xl border border-bark-700/10 bg-white/65 px-3.5 py-2 font-mono text-[12.5px] text-bark-900 outline-none transition focus:border-bark-700/25 focus:bg-white"
              />
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-ink-mute">
              The signature is rebuilt server-side for whatever path you
              enter. Use this to try candidate endpoints from your SPX
              partner docs without restarting{" "}
              <code className="font-mono">npm run dev</code>.
            </p>
          </div>

          {/* Result body */}
          <div className="px-5 py-5">
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-3 rounded-2xl border border-bark-700/10 bg-cream-50/60 px-4 py-6 text-[13px] text-ink-soft"
                >
                  <Loader2 className="h-4 w-4 animate-spin text-bark-700" />
                  Pinging SPX endpoint…
                </motion.div>
              ) : result ? (
                <ResultBlock key={result.request.timestamp} result={result} />
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-bark-700/15 bg-cream-50/40 px-4 py-10 text-center"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-cream-200 to-bark-300 text-bark-900">
                    <PlugZap className="h-5 w-5" />
                  </span>
                  <div className="font-display text-[18px] font-semibold tracking-tight text-bark-900">
                    Ready to test
                  </div>
                  <p className="max-w-sm text-[13px] text-ink-soft">
                    Set <code className="font-mono">SPX_ACCOUNT_ID</code> and{" "}
                    <code className="font-mono">SPX_SECRET_KEY</code> in your{" "}
                    <code className="font-mono">.env.local</code>, then click{" "}
                    <span className="font-semibold text-bark-900">
                      Test SPX Connection
                    </span>{" "}
                    above.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Card>

        {/* ============================================================ */}
        {/* Security / config side card                                  */}
        {/* ============================================================ */}
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader
              subtitle="Security model"
              title="Server-side only"
              action={
                <span className="rounded-full bg-[#e6efde] px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#4f6a3e]">
                  Secret safe
                </span>
              }
            />
            <ul className="space-y-2.5 text-[13px] text-ink-soft">
              <Bullet icon={KeyRound}>
                Secret key is read from{" "}
                <code className="font-mono text-bark-900">.env.local</code> on
                the server. It is never shipped to the browser or echoed back
                in any API response.
              </Bullet>
              <Bullet icon={ShieldCheck}>
                Request is signed with HMAC-SHA256 (default) inside the API
                route. Switch via{" "}
                <code className="font-mono text-bark-900">SPX_AUTH_MODE</code>{" "}
                to <code className="font-mono">bearer</code> or{" "}
                <code className="font-mono">header</code> if SPX requires it.
              </Bullet>
              <Bullet icon={Activity}>
                Endpoint &amp; signing recipe live in{" "}
                <code className="font-mono text-bark-900">src/lib/spx.ts</code>{" "}
                — swap the path or signing string in one place when the full
                docs arrive.
              </Bullet>
            </ul>
          </Card>

          <Card>
            <CardHeader subtitle="Required env vars" title="Configuration" />
            <div className="mb-3 rounded-2xl border border-[#caa66c]/35 bg-[#fbf2dd] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#8c5b1d]">
              <span className="font-semibold">Heads up:</span>{" "}
              <code className="font-mono">SPX_ACCOUNT_ID</code> must be the
              <span className="font-semibold"> ID người dùng</span> (User ID)
              from your SPX partner panel — a ~14-digit number — not the
              shorter <em>Account ID</em> the panel also displays. The
              OpenAPI signs requests with the User ID.
            </div>
            <div className="overflow-hidden rounded-2xl border border-bark-700/10 bg-cream-50/50">
              <table className="w-full text-left text-[12.5px]">
                <thead className="bg-white/55 text-[10.5px] uppercase tracking-[0.14em] text-ink-mute">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Variable</th>
                    <th className="px-3 py-2 font-semibold">Required</th>
                    <th className="px-3 py-2 font-semibold">Default</th>
                  </tr>
                </thead>
                <tbody className="font-mono text-bark-900">
                  <EnvRow
                    name="SPX_ACCOUNT_ID"
                    required
                    fallback="—"
                  />
                  <EnvRow
                    name="SPX_SECRET_KEY"
                    required
                    fallback="—"
                  />
                  <EnvRow
                    name="SPX_API_BASE_URL"
                    fallback="https://openapi.spx.vn"
                  />
                  <EnvRow
                    name="SPX_TEST_PATH"
                    fallback="/open/api/v1/auth/ping"
                  />
                  <EnvRow name="SPX_AUTH_MODE" fallback="hmac" />
                  <EnvRow name="SPX_TIMEOUT_MS" fallback="12000" />
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[11.5px] leading-relaxed text-ink-mute">
              After editing <code className="font-mono">.env.local</code>,
              restart <code className="font-mono">npm run dev</code> so the
              new values are picked up.
            </p>
          </Card>
        </div>
      </div>

      {/* ============================================================== */}
      {/* History                                                        */}
      {/* ============================================================== */}
      <Card className="p-0">
        <div className="flex items-center justify-between gap-2 border-b border-bark-700/10 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-cream-200/70 text-bark-700">
              <History className="h-4 w-4" />
            </span>
            <div>
              <div className="font-display text-[15px] font-semibold tracking-tight text-bark-900">
                Recent attempts
              </div>
              <div className="text-[11.5px] text-ink-mute">
                {history.length === 0
                  ? "No attempts yet — click Test SPX Connection above."
                  : `${history.length} most recent · session-only`}
              </div>
            </div>
          </div>
          {history.length > 0 && (
            <button
              onClick={() => setHistory([])}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-bark-700/15 bg-white/65 px-3 py-1.5 text-[12px] font-semibold text-[#7a3a2c] transition hover:bg-white"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="px-5 py-10 text-center text-[13px] text-ink-mute">
            History will appear here once you run a test.
          </div>
        ) : (
          <ul className="divide-y divide-bark-700/10">
            {history.map((h) => {
              const tone = classifyTone(h.result);
              const Icon = tone.icon;
              const when = new Date(h.at).toLocaleTimeString("en-GB", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              });
              return (
                <li
                  key={h.id}
                  className="flex flex-wrap items-center gap-3 px-5 py-3 transition hover:bg-cream-50/50"
                >
                  <span
                    className={cn(
                      "grid h-8 w-8 place-items-center rounded-xl ring-1",
                      tone.bg,
                      tone.text,
                      tone.ring
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.14em]",
                          tone.bg,
                          tone.text
                        )}
                      >
                        {tone.label}
                      </span>
                      {h.result.httpStatus !== undefined && (
                        <span className="rounded-full border border-bark-700/15 bg-white/60 px-2 py-0.5 text-[10.5px] font-semibold text-bark-800">
                          HTTP {h.result.httpStatus}
                        </span>
                      )}
                      <span className="text-[11.5px] text-ink-mute">
                        {h.result.durationMs}ms · {when}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-[12px] text-ink-soft">
                      {h.result.message}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Sub-components                                                         */
/* ---------------------------------------------------------------------- */

function StatusPill({
  loading,
  result,
}: {
  loading: boolean;
  result: SpxTestResult | null;
}) {
  if (loading) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-bark-700/10 bg-white/65 px-2.5 py-1 text-[11px] font-semibold text-ink-soft">
        <Loader2 className="h-3 w-3 animate-spin" /> Testing…
      </span>
    );
  }
  if (!result) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-bark-700/10 bg-white/65 px-2.5 py-1 text-[11px] font-semibold text-ink-mute">
        Idle
      </span>
    );
  }
  const tone = classifyTone(result);
  const Icon = tone.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ring-1",
        tone.bg,
        tone.text,
        tone.ring
      )}
    >
      <Icon className="h-3 w-3" /> {tone.label}
    </span>
  );
}

function ResultBlock({ result }: { result: SpxTestResult }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      className="flex flex-col gap-4"
    >
      {/* Summary row */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Stat
          label="HTTP status"
          value={
            result.httpStatus !== undefined
              ? `${result.httpStatus}${
                  result.httpStatusText ? ` ${result.httpStatusText}` : ""
                }`
              : "—"
          }
        />
        <Stat
          label="Duration"
          value={`${result.durationMs}ms`}
          hint={result.durationMs > 3000 ? "slow" : undefined}
        />
        <Stat
          label="Auth mode"
          value={result.request.authMode.toUpperCase()}
        />
      </div>

      {/* Message */}
      <div
        className={cn(
          "rounded-2xl border px-3.5 py-3 text-[13px]",
          result.success
            ? "border-[#7c9a6a]/30 bg-[#e6efde]/70 text-[#3e5530]"
            : "border-[#c66a55]/30 bg-[#fbeeea]/85 text-[#7a3a2c]"
        )}
      >
        <div className="flex items-start gap-2">
          {result.success ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span className="leading-relaxed">{result.message}</span>
        </div>
      </div>

      {/* Request meta */}
      <Section
        icon={Terminal}
        title="Request"
        subtitle={`${result.request.method} ${result.request.url}`}
      >
        <KeyVal
          rows={[
            ["Account", result.request.accountIdMasked],
            ["Auth mode", result.request.authMode],
            [
              "Timestamp",
              `${result.request.timestamp} (${new Date(
                result.request.timestamp * 1000
              ).toISOString()})`,
            ],
          ]}
        />
        <CodeBlock
          label="Headers sent (signature masked)"
          code={pretty(result.request.headers)}
        />
      </Section>

      {/* Response */}
      <Section
        icon={Activity}
        title="Response"
        subtitle={
          result.httpStatus !== undefined
            ? `HTTP ${result.httpStatus} ${result.httpStatusText ?? ""}`.trim()
            : "no response received"
        }
      >
        {result.responseHeaders && (
          <CodeBlock
            label="Response headers"
            code={pretty(result.responseHeaders)}
          />
        )}
        <CodeBlock
          label="Response body"
          code={pretty(result.responseBody)}
        />
      </Section>
    </motion.div>
  );
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-bark-700/10 bg-white/55 px-3.5 py-2.5">
      <div className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink-mute">
        {label}
      </div>
      <div className="mt-0.5 flex items-baseline gap-2">
        <div className="font-display text-[18px] font-semibold tracking-tight text-bark-900">
          {value}
        </div>
        {hint && (
          <span className="rounded-full bg-[#fbeed6] px-1.5 py-0.5 text-[10px] font-semibold text-[#8c5b1d]">
            {hint}
          </span>
        )}
      </div>
    </div>
  );
}

function Section({
  icon: Icon,
  title,
  subtitle,
  children,
}: {
  icon: React.ElementType;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-bark-700/10 bg-cream-50/40 p-3.5">
      <div className="mb-2 flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-xl bg-white/70 text-bark-700">
          <Icon className="h-3.5 w-3.5" />
        </span>
        <div className="min-w-0">
          <div className="text-[13px] font-semibold text-bark-900">{title}</div>
          {subtitle && (
            <div className="truncate text-[11.5px] text-ink-mute">
              {subtitle}
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

function KeyVal({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid grid-cols-1 gap-x-4 gap-y-1.5 rounded-xl border border-bark-700/10 bg-white/60 p-3 text-[12px] sm:grid-cols-[120px_1fr]">
      {rows.map(([k, v]) => (
        <div
          key={k}
          className="contents sm:contents"
        >
          <dt className="font-semibold uppercase tracking-[0.14em] text-ink-mute text-[10.5px] sm:self-center">
            {k}
          </dt>
          <dd className="font-mono text-[12px] text-bark-900 break-all">
            {v}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function CodeBlock({ label, code }: { label: string; code: string }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <div className="overflow-hidden rounded-xl border border-bark-700/10 bg-bark-900/95 text-cream-100">
      <div className="flex items-center justify-between gap-2 border-b border-cream-100/10 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-cream-200/80">
        <span>{label}</span>
        <button
          onClick={copy}
          className="inline-flex items-center gap-1 rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-cream-100 transition hover:bg-white/20"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3" /> copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" /> copy
            </>
          )}
        </button>
      </div>
      <pre className="max-h-72 overflow-auto px-3 py-2 font-mono text-[11.5px] leading-relaxed text-cream-100">
        {code}
      </pre>
    </div>
  );
}

function Bullet({
  icon: Icon,
  children,
}: {
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-2.5">
      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-cream-200/70 text-bark-700">
        <Icon className="h-3.5 w-3.5" />
      </span>
      <span className="leading-relaxed">{children}</span>
    </li>
  );
}

function EnvRow({
  name,
  required,
  fallback,
}: {
  name: string;
  required?: boolean;
  fallback: string;
}) {
  return (
    <tr className="border-t border-bark-700/[0.06] first:border-t-0">
      <td className="px-3 py-2 font-semibold">{name}</td>
      <td className="px-3 py-2 text-[11.5px] font-sans">
        {required ? (
          <span className="rounded-full bg-[#fbeeea] px-2 py-0.5 font-semibold text-[#7a3a2c]">
            required
          </span>
        ) : (
          <span className="rounded-full bg-cream-200/70 px-2 py-0.5 font-semibold text-bark-700">
            optional
          </span>
        )}
      </td>
      <td className="px-3 py-2 text-[11.5px] text-ink-soft">{fallback}</td>
    </tr>
  );
}

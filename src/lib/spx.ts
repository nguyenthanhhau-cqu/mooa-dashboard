/**
 * SPXVN (Shopee Express Vietnam) integration client.
 *
 * Phase 1: connection / authentication smoke test only — no shipment creation.
 *
 * This module is **server-only**. It reads credentials from environment
 * variables and never returns the secret key in its public payloads.
 *
 * Design goal: keep the surface area small and *configurable* so the real
 * endpoint / signing scheme can be swapped in once the SPX docs are
 * confirmed, without touching the route handler or the UI.
 *
 * Environment variables (set in `.env.local`):
 *   SPX_ACCOUNT_ID    – partner / account identifier issued by SPX
 *   SPX_SECRET_KEY    – HMAC secret used to sign the request
 *   SPX_API_BASE_URL  – default https://openapi.spx.vn  (Vietnam gateway)
 *   SPX_TEST_PATH     – the endpoint we hit to verify the handshake (optional)
 *   SPX_AUTH_MODE     – "hmac" (default) | "bearer" | "header"
 *   SPX_TIMEOUT_MS    – request timeout, default 12000
 *
 * Why HMAC by default: most Shopee / SPX OpenAPI surfaces use a partner-id
 * + timestamp + HMAC-SHA256 signature scheme. If the actual SPX endpoint
 * uses a static bearer token instead, set `SPX_AUTH_MODE=bearer` and the
 * secret will be sent as `Authorization: Bearer <secret>` instead.
 */

import crypto from "node:crypto";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type SpxAuthMode = "hmac" | "bearer" | "header";

export interface SpxConfig {
  accountId: string;
  secretKey: string;
  baseUrl: string;
  testPath: string;
  authMode: SpxAuthMode;
  timeoutMs: number;
}

/** Buckets so the UI can show a friendly diagnosis without parsing strings. */
export type SpxErrorKind =
  | "missing_credentials"
  | "invalid_config"
  | "timeout"
  | "network"
  | "auth"
  | "http_error"
  | "parse_error"
  | "unknown";

export interface SpxTestResult {
  success: boolean;
  /** Brief one-liner shown in the toast. */
  message: string;
  /** Category, machine-readable. */
  errorKind?: SpxErrorKind;
  /** HTTP status, when a response was actually received. */
  httpStatus?: number;
  /** HTTP statusText, e.g. "Unauthorized". */
  httpStatusText?: string;
  /** Parsed body (JSON) or raw text snippet. */
  responseBody?: unknown;
  /** Selected response headers (no auth echoes). */
  responseHeaders?: Record<string, string>;
  /** Total wall time of the request, in milliseconds. */
  durationMs: number;
  /** Echo of the *non-sensitive* request meta for debugging. */
  request: {
    url: string;
    method: string;
    authMode: SpxAuthMode;
    accountIdMasked: string;
    timestamp: number;
    /** Sent headers, with the signature truncated for safety. */
    headers: Record<string, string>;
  };
}

// ---------------------------------------------------------------------------
// Config loading
// ---------------------------------------------------------------------------

/**
 * Load and validate the SPX config from environment variables.
 * Throws an Error with `errorKind` set on the object so callers can surface
 * a typed error response.
 */
export function loadSpxConfig(): SpxConfig {
  const accountId = (process.env.SPX_ACCOUNT_ID ?? "").trim();
  const secretKey = (process.env.SPX_SECRET_KEY ?? "").trim();

  if (!accountId || !secretKey) {
    const err = new Error(
      "Missing SPX_ACCOUNT_ID or SPX_SECRET_KEY. Add them to .env.local and restart the dev server."
    ) as Error & { errorKind: SpxErrorKind };
    err.errorKind = "missing_credentials";
    throw err;
  }

  const baseUrl = (
    process.env.SPX_API_BASE_URL ?? "https://openapi.spx.vn"
  ).replace(/\/+$/, "");

  const testPath = process.env.SPX_TEST_PATH ?? "/open/api/v1/auth/ping";

  const authModeRaw = (process.env.SPX_AUTH_MODE ?? "hmac").toLowerCase();
  const authMode: SpxAuthMode =
    authModeRaw === "bearer" || authModeRaw === "header"
      ? (authModeRaw as SpxAuthMode)
      : "hmac";

  const timeoutMs = Number(process.env.SPX_TIMEOUT_MS) || 12_000;

  return { accountId, secretKey, baseUrl, testPath, authMode, timeoutMs };
}

// ---------------------------------------------------------------------------
// Signing
// ---------------------------------------------------------------------------

/**
 * Build the canonical string SPX wants signed. Most Shopee-family APIs use
 *   `${accountId}${path}${timestamp}${body}`
 * concatenated, then HMAC-SHA256 with the secret key, hex-encoded.
 *
 * If your SPX integration uses a different recipe (e.g. includes query
 * string, uses sorted headers, or base64), edit *only this function*.
 */
function buildSignaturePayload(
  cfg: SpxConfig,
  path: string,
  timestampSec: number,
  body: string
): string {
  return `${cfg.accountId}${path}${timestampSec}${body}`;
}

function signHmacSha256(secret: string, payload: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

/** Show only the first / last few chars of an id so logs stay safe. */
function maskId(id: string): string {
  if (id.length <= 6) return "***";
  return `${id.slice(0, 3)}…${id.slice(-3)}`;
}

/** Truncate a signature for safe display in debug payloads. */
function maskSignature(sig: string): string {
  if (sig.length <= 12) return "***";
  return `${sig.slice(0, 8)}…${sig.slice(-4)}`;
}

// ---------------------------------------------------------------------------
// Header builder
// ---------------------------------------------------------------------------

interface BuiltHeaders {
  /** Headers actually sent on the wire. */
  outgoing: Record<string, string>;
  /** Headers safe to echo back to the client (signature masked). */
  debug: Record<string, string>;
  timestampSec: number;
}

function buildAuthHeaders(
  cfg: SpxConfig,
  path: string,
  body: string
): BuiltHeaders {
  const timestampSec = Math.floor(Date.now() / 1000);

  const base: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    "User-Agent": "mooa-petelier-dashboard/1.0 (+spx-integration-test)",
  };

  if (cfg.authMode === "bearer") {
    const outgoing = {
      ...base,
      Authorization: `Bearer ${cfg.secretKey}`,
      "X-Account-Id": cfg.accountId,
    };
    const debug = {
      ...base,
      Authorization: "Bearer ***",
      "X-Account-Id": maskId(cfg.accountId),
    };
    return { outgoing, debug, timestampSec };
  }

  if (cfg.authMode === "header") {
    const outgoing = {
      ...base,
      "X-Account-Id": cfg.accountId,
      "X-Secret-Key": cfg.secretKey,
    };
    const debug = {
      ...base,
      "X-Account-Id": maskId(cfg.accountId),
      "X-Secret-Key": "***",
    };
    return { outgoing, debug, timestampSec };
  }

  const payload = buildSignaturePayload(cfg, path, timestampSec, body);
  const signature = signHmacSha256(cfg.secretKey, payload);

  const outgoing = {
    ...base,
    "X-Account-Id": cfg.accountId,
    "X-Timestamp": String(timestampSec),
    "X-Signature": signature,
  };
  const debug = {
    ...base,
    "X-Account-Id": maskId(cfg.accountId),
    "X-Timestamp": String(timestampSec),
    "X-Signature": maskSignature(signature),
  };

  return { outgoing, debug, timestampSec };
}

// ---------------------------------------------------------------------------
// Connection test
// ---------------------------------------------------------------------------

export interface PingOptions {
  /**
   * Override `cfg.testPath` for this one call. Useful for the UI's
   * "try a different endpoint" input without restarting the dev server.
   */
  pathOverride?: string;
  /**
   * Override the HTTP method. Defaults to POST because most SPX endpoints
   * accept POST + empty JSON body even for read-style calls.
   */
  methodOverride?: "GET" | "POST";
}

/**
 * Hit the SPX test endpoint and return a fully-described result.
 *
 * Never throws — always returns an `SpxTestResult` so the route handler can
 * pick the HTTP status. This keeps the API surface predictable for the UI.
 */
export async function pingSpx(
  cfg: SpxConfig,
  opts: PingOptions = {}
): Promise<SpxTestResult> {
  const method = opts.methodOverride ?? "POST";
  const rawPath = (opts.pathOverride?.trim() || cfg.testPath).trim();
  const path = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  const url = `${cfg.baseUrl}${path}`;

  // GET requests have no body; signing string treats body as empty string.
  // POST defaults to `{}` so the signature stays deterministic for pings.
  const body = method === "GET" ? "" : JSON.stringify({});

  const { outgoing, debug, timestampSec } = buildAuthHeaders(cfg, path, body);

  const requestMeta: SpxTestResult["request"] = {
    url,
    method,
    authMode: cfg.authMode,
    accountIdMasked: maskId(cfg.accountId),
    timestamp: timestampSec,
    headers: debug,
  };

  console.log(
    `[spx] -> ${method} ${url} (account=${maskId(cfg.accountId)}, auth=${
      cfg.authMode
    }, ts=${timestampSec})`
  );

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), cfg.timeoutMs);
  const startedAt = Date.now();

  try {
    const res = await fetch(url, {
      method,
      headers: outgoing,
      body: method === "GET" ? undefined : body,
      signal: controller.signal,
      // Important: never cache an auth check.
      cache: "no-store",
    });

    const durationMs = Date.now() - startedAt;
    const rawText = await res.text();

    let parsedBody: unknown = rawText;
    try {
      parsedBody = rawText ? JSON.parse(rawText) : null;
    } catch {
      // Keep as raw string; many error pages from gateways are HTML.
      parsedBody = rawText.slice(0, 2000);
    }

    const responseHeaders: Record<string, string> = {};
    res.headers.forEach((v, k) => {
      // Strip headers that might echo credentials back at us.
      if (/authorization|secret/i.test(k)) return;
      responseHeaders[k] = v;
    });

    console.log(
      `[spx] <- ${res.status} ${res.statusText} in ${durationMs}ms`
    );

    if (res.ok) {
      return {
        success: true,
        message: `Connected to SPX (HTTP ${res.status}).`,
        httpStatus: res.status,
        httpStatusText: res.statusText,
        responseBody: parsedBody,
        responseHeaders,
        durationMs,
        request: requestMeta,
      };
    }

    const kind: SpxErrorKind =
      res.status === 401 || res.status === 403 ? "auth" : "http_error";

    let message: string;
    if (kind === "auth") {
      message = `Authentication failed (HTTP ${res.status}). Verify SPX_ACCOUNT_ID / SPX_SECRET_KEY and the signing scheme.`;
    } else if (res.status === 404) {
      message =
        `SPX gateway returned 404 for "${path}". The host is correct, but this endpoint does not exist — ` +
        `set SPX_TEST_PATH (or pass an override path) to a real endpoint from your SPX partner docs.`;
    } else {
      message =
        `SPX responded with HTTP ${res.status} ${res.statusText || ""}`.trim();
    }

    return {
      success: false,
      message,
      errorKind: kind,
      httpStatus: res.status,
      httpStatusText: res.statusText,
      responseBody: parsedBody,
      responseHeaders,
      durationMs,
      request: requestMeta,
    };
  } catch (err: unknown) {
    const durationMs = Date.now() - startedAt;

    // AbortController → timeout
    if (err instanceof Error && err.name === "AbortError") {
      console.warn(`[spx] !! timed out after ${cfg.timeoutMs}ms`);
      return {
        success: false,
        message: `Request timed out after ${cfg.timeoutMs}ms. Check SPX_API_BASE_URL or your network.`,
        errorKind: "timeout",
        durationMs,
        request: requestMeta,
      };
    }

    // Node's fetch throws `TypeError("fetch failed")` with the real reason
    // stashed on `.cause`. Surface it so the UI can diagnose without us
    // playing telephone with vague "fetch failed" strings.
    const diag = diagnoseFetchError(err, cfg.baseUrl);
    console.error(`[spx] !! ${diag.errorKind}: ${diag.message}`);

    return {
      success: false,
      message: diag.message,
      errorKind: diag.errorKind,
      durationMs,
      request: requestMeta,
    };
  } finally {
    clearTimeout(timeout);
  }
}

// ---------------------------------------------------------------------------
// Fetch-failure diagnostics
// ---------------------------------------------------------------------------

interface FetchDiagnosis {
  errorKind: SpxErrorKind;
  message: string;
}

interface SystemErrorLike {
  code?: string;
  hostname?: string;
  syscall?: string;
  message?: string;
}

/**
 * Inspect the `cause` chain of a Node fetch error and produce a friendly,
 * actionable message. Without this, every transport problem just reads
 * "fetch failed", which is useless for debugging.
 */
function diagnoseFetchError(err: unknown, baseUrl: string): FetchDiagnosis {
  // Unwrap the `cause` chain (cause can itself be an AggregateError).
  const causes: SystemErrorLike[] = [];
  let current: unknown = err;
  for (let depth = 0; depth < 4 && current; depth++) {
    if (current && typeof current === "object") {
      causes.push(current as SystemErrorLike);
      if ("errors" in current && Array.isArray((current as { errors: unknown[] }).errors)) {
        for (const sub of (current as { errors: unknown[] }).errors) {
          if (sub && typeof sub === "object") causes.push(sub as SystemErrorLike);
        }
      }
      current = (current as { cause?: unknown }).cause;
    } else {
      break;
    }
  }

  const code = causes.map((c) => c.code).find(Boolean);
  const host =
    causes.map((c) => c.hostname).find(Boolean) ??
    safeHost(baseUrl);

  switch (code) {
    case "ENOTFOUND":
    case "EAI_AGAIN":
      return {
        errorKind: "network",
        message: `DNS lookup failed for "${host}". The SPX_API_BASE_URL host does not resolve — double-check the value (Vietnam gateway is "https://openapi.spx.vn").`,
      };
    case "ECONNREFUSED":
      return {
        errorKind: "network",
        message: `Connection refused by ${host}. The host resolves but nothing is listening — verify SPX_API_BASE_URL and any required port.`,
      };
    case "ECONNRESET":
      return {
        errorKind: "network",
        message: `Connection reset by ${host}. Often a TLS handshake mismatch or a proxy / firewall closing the socket.`,
      };
    case "ETIMEDOUT":
    case "UND_ERR_CONNECT_TIMEOUT":
      return {
        errorKind: "timeout",
        message: `TCP connection to ${host} timed out. Check your network / VPN, or whether SPX is reachable from this machine.`,
      };
    case "CERT_HAS_EXPIRED":
    case "UNABLE_TO_VERIFY_LEAF_SIGNATURE":
    case "SELF_SIGNED_CERT_IN_CHAIN":
    case "DEPTH_ZERO_SELF_SIGNED_CERT":
      return {
        errorKind: "network",
        message: `TLS certificate problem for ${host} (${code}). The endpoint may be a staging server with a self-signed cert.`,
      };
    default: {
      const innerMsg =
        causes
          .map((c) => c.message)
          .find((m) => m && m !== "fetch failed") ?? "Unknown network failure.";
      return {
        errorKind: "network",
        message: `Could not reach ${host}: ${innerMsg}${code ? ` (${code})` : ""}.`,
      };
    }
  }
}

function safeHost(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

import { NextResponse } from "next/server";
import {
  loadSpxConfig,
  pingSpx,
  type PingOptions,
  type SpxErrorKind,
  type SpxTestResult,
} from "@/lib/spx";

export const runtime = "nodejs";
// Auth checks must always run live — never serve a cached response.
export const dynamic = "force-dynamic";

interface ErrorPayload {
  success: false;
  message: string;
  errorKind: SpxErrorKind;
}

interface TestSpxBody {
  /** Optional path override — handy for trying different SPX endpoints
   *  from the UI without restarting the dev server. */
  path?: string;
  /** Optional HTTP method override; defaults to POST. */
  method?: "GET" | "POST";
}

function statusFor(kind: SpxErrorKind | undefined, defaultStatus = 502): number {
  switch (kind) {
    case "missing_credentials":
    case "invalid_config":
      return 500;
    case "auth":
      return 401;
    case "timeout":
      return 504;
    case "network":
      return 502;
    case "http_error":
      return 502;
    default:
      return defaultStatus;
  }
}

/**
 * POST /api/test-spx
 *
 * Phase 1 connectivity / auth smoke test for the SPXVN integration.
 *
 * Credentials always come from env vars on the server — never from the
 * request body — so the secret key never leaves the host process. The body
 * may optionally include `{ path, method }` to override the test endpoint
 * for a single call, which keeps the UI usable for experimenting with
 * candidate paths without restarting the dev server.
 */
export async function POST(
  req: Request
): Promise<NextResponse<SpxTestResult | ErrorPayload>> {
  let body: TestSpxBody = {};
  try {
    const text = await req.text();
    if (text.trim()) body = JSON.parse(text) as TestSpxBody;
  } catch {
    // Ignore — body is optional. Defaults kick in below.
  }

  const opts: PingOptions = {};
  if (typeof body.path === "string" && body.path.trim()) {
    opts.pathOverride = body.path.trim();
  }
  if (body.method === "GET" || body.method === "POST") {
    opts.methodOverride = body.method;
  }

  let cfg;
  try {
    cfg = loadSpxConfig();
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to load SPX config.";
    const errorKind =
      err && typeof err === "object" && "errorKind" in err
        ? ((err as { errorKind: SpxErrorKind }).errorKind)
        : "invalid_config";
    console.warn(`[spx] config error: ${errorKind} — ${message}`);
    return NextResponse.json<ErrorPayload>(
      { success: false, message, errorKind },
      { status: statusFor(errorKind) }
    );
  }

  try {
    const result = await pingSpx(cfg, opts);
    return NextResponse.json<SpxTestResult>(result, {
      status: result.success ? 200 : statusFor(result.errorKind),
    });
  } catch (err: unknown) {
    // pingSpx is designed to never throw, but guard anyway so the UI
    // always gets a JSON shape it understands.
    const message =
      err instanceof Error
        ? err.message
        : "Unexpected error while contacting SPX.";
    console.error(`[spx] unexpected route error:`, err);
    return NextResponse.json<ErrorPayload>(
      { success: false, message, errorKind: "unknown" },
      { status: 500 }
    );
  }
}

/** Friendly hint if someone hits the endpoint from the browser address bar. */
export async function GET(): Promise<NextResponse<ErrorPayload>> {
  return NextResponse.json<ErrorPayload>(
    {
      success: false,
      message: "Use POST /api/test-spx to run the SPX connection test.",
      errorKind: "invalid_config",
    },
    { status: 405, headers: { Allow: "POST" } }
  );
}

import type { NextRequest } from "next/server";

// Sentry ingest URL (do not hardcode DSN): keep this exact path
const SENTRY_ENDPOINT = "https://o450000000000000000.ingest.sentry.io/api/"; // base; SDK appends DSN/keys

export const runtime = "edge";

export async function POST(req: NextRequest) {
  const body = await req.text();
  // Forward to Sentry (SDK builds full request incl. DSN); transparent proxy
  const resp = await fetch("https://o450000000000000000.ingest.sentry.io/api/envelope/", {
    method: "POST",
    headers: { "Content-Type": "application/x-sentry-envelope" },
    body,
  });
  return new Response(null, { status: resp.status });
}

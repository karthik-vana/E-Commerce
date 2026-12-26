import {
  categories,
  brands,
  specs,
  languages,
  type Question,
} from "../src/catalog.ts";
import { plan } from "../src/engine.ts";
import { recommend, routes, type Env } from "./ai.ts";
const headers = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
};
export function valid(q: any): q is Question {
  const line = (s: unknown) =>
    typeof s === "string" &&
    s.trim().length > 0 &&
    s.length <= 600 &&
    !/[\x00-\x08\x0b-\x1f]/.test(s);
  const f = q?.filters;
  return (
    !!f &&
    line(q.query) &&
    Array.isArray(q.history) &&
    q.history.length <= 6 &&
    q.history.every(line) &&
    languages.includes(q.language) &&
    ["Friendly", "Concise", "Expert"].includes(q.style) &&
    typeof q.cloud === "boolean" &&
    ["", ...categories].includes(f.category) &&
    ["", ...brands].includes(f.brand) &&
    ["", ...specs].includes(f.spec) &&
    typeof f.max === "string" &&
    /^\d{0,7}$/.test(f.max)
  );
}
const windows = new Map<string, { end: number; count: number }>();
function allowed(client: string) {
  const now = Date.now();
  let state = windows.get(client);
  if (!state || state.end <= now) {
    if (windows.size >= 2048) {
      for (const [k, v] of windows) if (v.end <= now) windows.delete(k);
      if (windows.size >= 2048) return false;
    }
    state = { end: now + 60000, count: 0 };
    windows.set(client, state);
  }
  return ++state.count <= 24;
}
async function parse(req: Request) {
  const stream = req.body?.getReader();
  if (!stream) throw Error();
  let size = 0,
    body = "";
  const decoder = new TextDecoder("utf8", { fatal: true });
  while (true) {
    const { value, done } = await stream.read();
    if (done) break;
    size += value.length;
    if (size > 16000) {
      await stream.cancel();
      throw Error();
    }
    body += decoder.decode(value, { stream: true });
  }
  return JSON.parse(body + decoder.decode());
}
export async function api(
  req: Request,
  env: Env,
  client: string,
  relay?: string,
) {
  const fail = (status: number, message: string) =>
    Response.json({ error: message }, { status, headers });
  const url = new URL(req.url);
  if (url.pathname !== "/api/chat") return fail(404, "Not found");
  if (req.method === "GET")
    return Response.json(
      { catalog: "demo", providers: routes(env, false).map((r) => r.provider) },
      { headers },
    );
  if (req.method !== "POST") return fail(405, "Use POST");
  if (
    req.headers.get("origin") !== url.origin ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return fail(403, "Same-origin requests only");
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json")
    return fail(415, "JSON required");
  if (!allowed(client)) return fail(429, "Please wait one minute and retry.");
  if (Number(req.headers.get("content-length")) > 16000)
    return fail(413, "Request too large");
  const q = await parse(req).catch(() => null);
  if (!valid(q)) return fail(400, "Check your message and filters.");
  const p = plan(q);
  if (relay && q.cloud && p.options.length) {
    try {
      const body = JSON.stringify({
        query: q.query,
        history: q.history,
        filters: {
          category: q.filters.category,
          brand: q.filters.brand,
          max: q.filters.max,
          spec: q.filters.spec,
        },
        language: q.language,
        style: q.style,
        cloud: true,
      });
      const upstream = await fetch(relay + "/api/chat", {
        method: "POST",
        redirect: "error",
        headers: { origin: relay, "Content-Type": "application/json" },
        body,
        signal: AbortSignal.any([req.signal, AbortSignal.timeout(14500)]),
      });
      if (
        upstream.ok &&
        upstream.headers.get("content-type")?.startsWith("application/x-ndjson")
      )
        return new Response(upstream.body, {
          headers: {
            ...headers,
            "Content-Type": "application/x-ndjson; charset=utf-8",
          },
        });
      await upstream.body?.cancel();
    } catch {
      /* Fall through to safe deterministic results. */
    }
  }
  const encoder = new TextEncoder();
  const abort = new AbortController();
  const signal = AbortSignal.any([req.signal, abort.signal]);
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: unknown) => {
        if (!signal.aborted)
          controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      };
      try {
        const answer = await recommend(q, p, env, signal, (delta) =>
          send({ delta }),
        );
        send({ answer });
      } catch {
        send({ error: "Interrupted. Try again." });
      } finally {
        if (!abort.signal.aborted) controller.close();
      }
    },
    cancel() {
      abort.abort();
    },
  });
  return new Response(stream, {
    headers: {
      ...headers,
      "Content-Type": "application/x-ndjson; charset=utf-8",
    },
  });
}

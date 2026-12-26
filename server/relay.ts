import { plan, privateText, type Plan } from "../src/engine.ts";
import type { Answer, Question } from "../src/catalog.ts";

const allowedSource = /^(Groq|Cloudflare) · gpt-oss-(20|120)b$/;

// Only server-configured origins. Netlify may call this project's Vercel
// endpoint. Vercel can in turn fall back to a verified Workers Free origin.
export function destination(
  env: { SHOPMIND_WORKER_URL?: string; SHOPMIND_VERCEL_URL?: string },
  own: string,
) {
  const worker = env.SHOPMIND_WORKER_URL;
  if (
    worker &&
    /^https:\/\/shopmind-ai-kv\.[a-z0-9-]+\.workers\.dev$/.test(worker) &&
    worker !== own
  )
    return worker;
  const vc = env.SHOPMIND_VERCEL_URL;
  if (
    vc === "https://shopmind-ai-kv.vercel.app" &&
    own === "https://shopmind-ai-kv.netlify.app"
  )
    return vc;
}

export async function relayRanking(
  remote: string,
  q: Question,
  p: Plan,
  signal: AbortSignal,
  emit: (s: string) => void,
): Promise<Answer | undefined> {
  const { category, brand, max, spec } = q.filters;
  const request: Question = {
    query: q.query,
    history: q.history.filter((s) => !privateText(s)).slice(-2),
    filters: { category, brand, max, spec },
    language: q.language,
    style: q.style,
    cloud: true,
  };
  // Never send more history to recover a lost constraint. Rank locally instead.
  const shortlist = plan(request);
  if (
    shortlist.complex !== p.complex ||
    JSON.stringify(shortlist.options) !== JSON.stringify(p.options)
  )
    return;
  const upstream = await fetch(remote + "/api/chat", {
    method: "POST",
    redirect: "error",
    credentials: "omit",
    headers: { origin: remote, "content-type": "application/json" },
    body: JSON.stringify(request),
    signal,
  });
  if (
    !upstream.ok ||
    !upstream.body ||
    !upstream.headers.get("content-type")?.startsWith("application/x-ndjson")
  ) {
    await upstream.body?.cancel();
    return;
  }
  const reader = upstream.body.pipeThrough(new TextDecoderStream()).getReader();
  let pending = "",
    length = 0,
    received = "";
  try {
    for (;;) {
      signal.throwIfAborted();
      const { done, value } = await reader.read();
      if (done || (length += value.length) > 32000) return;
      const lines = (pending + value).split("\n");
      pending = lines.pop()!;
      for (const line of lines) {
        if (!line.trim()) continue;
        const { delta, answer } = JSON.parse(line);
        if (answer) {
          const index = p.options.indexOf(received);
          if (
            index < 0 ||
            answer.text !== received ||
            typeof answer.source !== "string" ||
            !allowedSource.test(answer.source) ||
            !answer.source.endsWith(p.complex ? "-120b" : "-20b")
          )
            return;
          const ids = p.answer.ids.slice();
          ids.unshift(...ids.splice(index, 1));
          return { ...p.answer, text: received, ids, source: answer.source };
        }
        if (
          typeof delta !== "string" ||
          !delta ||
          !p.options.some((s) => s.startsWith(received + delta))
        )
          return;
        received += delta;
        emit(delta);
      }
    }
  } finally {
    void reader.cancel().catch(() => {});
  }
}

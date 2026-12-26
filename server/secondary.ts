import { api } from "./api.ts";
import type { Env } from "./ai.ts";

// Secondary hosts can share the same confirmed, public Workers Free inference endpoint.
// A client cannot select an origin or pass cookies, credentials or arbitrary headers.
export async function secondary(
  req: Request,
  client: string,
  env: Env & { SHOPMIND_WORKER_URL?: string },
) {
  const remote = env.SHOPMIND_WORKER_URL;
  const own = new URL(req.url);
  const json =
    req.headers.get("content-type")?.split(";")[0] === "application/json";
  if (
    !remote ||
    !/^https:\/\/shopmind-ai-kv\.[a-z0-9-]+\.workers\.dev$/.test(remote) ||
    own.pathname !== "/api/chat" ||
    env.GROQ_API_KEY ||
    env.CF_AI_TOKEN
  )
    return api(req, env, client);
  if (req.method === "GET") {
    try {
      const health = await fetch(remote + "/api/chat", {
        redirect: "error",
        signal: AbortSignal.timeout(3500),
      });
      if (health.ok && (await health.json()).providers?.includes("Cloudflare"))
        return Response.json(
          { catalog: "demo", providers: ["Cloudflare"] },
          { headers: { "Cache-Control": "no-store" } },
        );
    } catch {
      /* The catalog remains available without AI. */
    }
    return api(req, {}, client);
  }
  if (
    req.method !== "POST" ||
    !json ||
    req.headers.get("origin") !== own.origin ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return api(req, {}, client);
  // Parse and validate locally before forwarding only opted-in ranking requests.
  return api(req, {}, client, remote);
}

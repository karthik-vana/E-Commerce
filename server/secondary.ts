import { catalogName } from "../src/catalog.ts";
import { api } from "./api.ts";
import { routes, type Env } from "./ai.ts";
import { destination } from "./relay.ts";

// Neither provider credentials nor browser headers are forwarded to the shared endpoint.
export async function secondary(
  req: Request,
  client: string,
  env: Env & { SHOPMIND_WORKER_URL?: string; SHOPMIND_VERCEL_URL?: string },
) {
  const own = new URL(req.url);
  const direct = routes(env, false).map((r) => r.provider);
  const remote = destination(env, own.origin);
  if (!remote || own.pathname !== "/api/chat" || direct.includes("Cloudflare"))
    return api(req, env, client);
  if (req.method === "GET") {
    try {
      const health = await fetch(remote + "/api/chat", {
        redirect: "error",
        credentials: "omit",
        signal: AbortSignal.timeout(3500),
      });
      if (health.ok) {
        const names = (await health.json()).providers;
        const allowed = remote.endsWith(".workers.dev")
          ? ["Cloudflare"]
          : ["Groq", "Cloudflare"];
        const extra = allowed.filter(
          (s) => Array.isArray(names) && names.includes(s),
        );
        return Response.json(
          {
            catalog: catalogName,
            providers: [...new Set([...direct, ...extra])],
          },
          {
            headers: {
              "Cache-Control": "no-store",
              "X-Content-Type-Options": "nosniff",
            },
          },
        );
      }
    } catch {
      // An unavailable fallback must not disable local answers or direct inference.
    }
    return api(req, env, client);
  }
  return api(req, env, client, remote);
}

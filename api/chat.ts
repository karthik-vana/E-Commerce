import { api } from "../server/api.ts";
import type { Env } from "../server/ai.ts";
export default {
  fetch(req: Request) {
    return api(
      req,
      process.env as Env,
      req.headers.get("x-vercel-forwarded-for") || "unknown",
    );
  },
};

import { api } from "./api.ts";
import type { Env } from "./ai.ts";
export default {
  fetch(req: Request, env: Env) {
    return api(req, env, req.headers.get("cf-connecting-ip") || "unknown");
  },
};

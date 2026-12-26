import { api } from "../../server/api.ts";
import type { Env } from "../../server/ai.ts";
export default (req: Request, ctx: { ip: string }) =>
  api(req, process.env as Env, ctx.ip);
export const config = { path: "/api/chat" };

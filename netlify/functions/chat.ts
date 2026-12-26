import { secondary } from "../../server/secondary.ts";
export default (req: Request, ctx: { ip: string }) =>
  secondary(req, ctx.ip, process.env);
export const config = { path: "/api/chat" };

import { secondary } from "../server/secondary.ts";
export default {
  fetch(req: Request) {
    return secondary(
      req,
      req.headers.get("x-vercel-forwarded-for") || "unknown",
      process.env,
    );
  },
};

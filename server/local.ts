import { createServer } from "node:http";
import { Readable } from "node:stream";
import { existsSync, readFileSync } from "node:fs";
import { extname } from "node:path";
import { api } from "./api.ts";
import type { Env } from "./ai.ts";
if (existsSync(".env")) process.loadEnvFile();
const port = Number(process.env.PORT || 4173);
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};
const security = Object.fromEntries(
  readFileSync("public/_headers", "utf8")
    .trimEnd()
    .split("\n")
    .filter((s) => s.startsWith("  "))
    .map((s) => [s.slice(2, s.indexOf(":")), s.slice(s.indexOf(":") + 2)]),
);
createServer(async (req, res) => {
  try {
    const host = req.headers.host ?? "";
    if (!/^(?:localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) {
      res.writeHead(403).end();
      return;
    }
    const url = new URL(req.url!, "http://" + host);
    if (url.pathname.startsWith("/api/")) {
      const abort = new AbortController();
      res.on("close", () => abort.abort());
      const request = new Request(url, {
        method: req.method,
        headers: req.headers as HeadersInit,
        signal: abort.signal,
        ...(req.method === "POST"
          ? { body: Readable.toWeb(req) as ReadableStream, duplex: "half" }
          : {}),
      } as RequestInit);
      const answer = await api(
        request,
        process.env as Env,
        req.socket.remoteAddress ?? "local",
      );
      res.writeHead(answer.status, Object.fromEntries(answer.headers));
      if (answer.body) Readable.fromWeb(answer.body as any).pipe(res);
      else res.end();
      return;
    }
    const path = url.pathname === "/" ? "/index.html" : url.pathname;
    if (
      !/^\/[\w./-]+$/.test(path) ||
      path.includes("..") ||
      !mime[extname(path)] ||
      !existsSync("dist" + path)
    ) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {
      ...security,
      "Content-Type": mime[extname(path)],
      "Cache-Control": path.startsWith("/assets/")
        ? "public, max-age=31536000, immutable"
        : "no-cache",
    });
    res.end(readFileSync("dist" + path));
  } catch {
    res.writeHead(400).end();
  }
}).listen(port, "127.0.0.1", () =>
  console.log("Listening on http://127.0.0.1:" + port),
);

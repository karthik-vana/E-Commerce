import { catalogName, emptyFilters, type Answer } from "../src/catalog.ts";
const url = process.env.SHOPMIND_URL ?? "http://127.0.0.1:4173";
const wantAI = !!process.env.SHOPMIND_URL;
const origin = new URL(url).origin;
const health = await fetch(origin + "/api/chat");
if (!health.ok) throw Error("Cannot reach ShopMind");
const { providers, catalog } = await health.json();
if (catalog !== catalogName) throw Error("Unexpected deployed catalog");
console.log("Enabled providers", providers);
const ambiguous = [
  {
    query: "Headphones under ₹5,000 to block background chatter",
    expected: "rockerz-plus-450-anc",
    cloud: true,
  },
  {
    query: "Compare laptops for GPU-intensive 3D rendering",
    expected: "tuf-f16",
    cloud: true,
  },
];
const cases = [
  ...(wantAI ? ambiguous : []),
  {
    query: "Travel headphones under ₹5,000",
    expected: "rockerz-plus-450-anc",
    cloud: false,
  },
  {
    query: "Compare laptops for editing and gaming",
    expected: "tuf-f16",
    cloud: false,
  },
  { query: "నడక కోసం షూలు", expected: "brace-walk", cloud: false },
  { query: "दौड़ के लिए जूते", expected: "fade-pro", cloud: false },
];
let correct = 0,
  online = 0;
for (const c of cases) {
  const started = performance.now();
  const res = await fetch(origin + "/api/chat", {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify({
      query: c.query,
      filters: emptyFilters,
      history: [],
      style: "Friendly",
      language: "Auto",
      cloud: wantAI && c.cloud,
    }),
    signal: AbortSignal.timeout(19000),
  });
  if (!res.ok) throw Error("HTTP " + res.status);
  const events = (await res.text())
    .trim()
    .split("\n")
    .map((s) => JSON.parse(s));
  const result = events.at(-1).answer as Answer;
  const ranked = result.ids[0] === c.expected;
  const deltas = events.filter((e) => e.delta);
  if (ranked) correct++;
  if (
    c.cloud &&
    deltas.length &&
    deltas.map((e) => e.delta).join("") === result.text &&
    /Groq|Cloudflare/.test(result.source)
  )
    online++;
  console.log({
    query: c.query,
    source: result.source,
    ranked,
    deltas: deltas.length,
    ms: Math.round(performance.now() - started),
  });
}
console.log(
  "Top choice matches:",
  correct,
  "/ " + cases.length + ". Verified remote responses:",
  online,
  "/ " + (wantAI ? 2 : 0),
);
if (correct !== cases.length || (wantAI && online !== 2)) process.exitCode = 1;

# Architecture and trust boundaries

Vite builds React and TypeScript into static assets with self-hosted DM Sans and Manrope. CSS custom properties control both themes. The card and table module loads on demand. The client renders text through React, never executes model output and uses no third-party scripts. Native dialogs handle keyboard focus. Category illustrations are generated examples. Components share a catalog and types with the server. The migration carries forward bounded conversation context, shopping-specific answers, style selection and transcript export. It replaces the Python service layer so one Fetch API handler can run across Workers and Node hosts.

## Catalog provenance

The [source register](catalog.md) records which first-party India pages were reviewed. The client and server import the same records. External product links come only from the catalog. Tests require the correct domain per brand, HTTPS and no tracking parameters. The app keeps older fictional chat and wishlist IDs separate from the new catalog. Erasing local data clears both versions.

## Request flow

1. The client fetches GET /api/chat for public provider names. POST /api/chat accepts a single question up to 600 characters, six recent questions, allowlisted filters, language, style and a cloud opt-in. Requests must be same-origin JSON under 16,001 bytes. No privileged actions, client-selected URLs, arbitrary models or tool calls are exposed.
2. The server applies its own filters, matches categories and use cases, and sorts by preference and price. It recognizes Hindi and Telugu numerals and normalizes invisible joiners. Policy, order and tracking queries get generic guidance. No merchant credentials, coupons or delivery promises are invented.
3. Optional reranking sees a shortlist, up to 360 characters of the latest question and up to two 140-character history excerpts. Only exact server-authored sentences derived from the dated records can be emitted. The gateway parses provider SSE, ignores reasoning and sends verified prefixes as NDJSON deltas. It terminates on a full match. The final answer event is authoritative and replaces partial text if the stream failed. No simulated typing or model-generated links.
4. Timeouts are 6.5 seconds per provider and 18 seconds in the browser. Up to one additional approved provider is tried before output begins. Stop cancels the request. Some upstream inference may finish after cancellation. If the API is offline the browser can use the same deterministic engine after the page has loaded.
5. Conversations are capped at 20 with 24 exchanges each. Settings can clear history. Browser storage is readable by anyone sharing the same browser profile. Sensitive-pattern detection is best effort. There is no server account, order database, session cookie, feedback upload or message log. The platform may collect operational metadata. A future merchant integration requires identity, per-order authorization and sourced records with timestamps before making live claims.

## Free provider evaluation

Figures are provider documentation, not latency or quality measured by this project. Recheck limits in the corresponding account before each rollout.

| Candidate | Published context and limits | Decision |
| --- | --- | --- |
| [Cloudflare GPT-OSS](https://developers.cloudflare.com/workers-ai/models/gpt-oss-120b/) | 128,000 tokens for 120B. [10,000 neurons per UTC day](https://developers.cloudflare.com/workers-ai/platform/pricing/) shared on Workers Free. | Primary on Workers. Use 20B for routine questions and 120B for comparisons, multiple preferences, longer queries and non-English responses. Native binding removes a runtime secret. [Cloudflare data usage](https://developers.cloudflare.com/workers-ai/platform/data-usage/) excludes training on customer content. Platform and model licenses apply. |
| [Groq GPT-OSS 20B and 120B](https://console.groq.com/docs/models) | 131,072 context each. Published generation rates around 1,000 and 500 tokens/s, respectively. [Free limits](https://console.groq.com/docs/rate-limits) list 10 RPM, 100 requests/day, 8,000 TPM and 200,000 tokens/day per listed model. | First route when explicitly configured, then Cloudflare. [Services agreement](https://console.groq.com/docs/legal/services-agreement) covers customer applications. [Data handling](https://console.groq.com/docs/your-data) describes default inference retention and exceptions. |
| [Gemini 3.5 Flash-Lite](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite) | 1,048,576 input tokens. Check project quotas in [AI Studio](https://aistudio.google.com/rate-limit). | Excluded. [Terms](https://ai.google.dev/gemini-api/terms) restrict audiences likely to include minors and require paid services for clients in the EEA, UK or Switzerland. Unpaid content may be reviewed or used to improve products. [Key settings](https://aistudio.google.com/apikey) for rotation only. |

No provider is certified as a benchmark winner. The routing policy prioritizes constrained matching, privacy and available free accounts. Do not silently add models or pass shopper data to other providers.

At an illustrative 1,000 input and 250 generated tokens including reasoning, 120B uses about 48.86 neurons and 20B about 25.00. That gives roughly 204 or 400 requests per day if the account has no other usage. The app additionally caps each warm runtime at two attempts per minute per provider and 40 Cloudflare or 60 Groq attempts per UTC day. It allows 24 chat requests per client per minute per runtime. These counters reset on cold starts and are not shared across replicas. The account's hard free plan is the billing safeguard. Add a coordinated limiter before scaling to heavy hostile traffic. No cost control is guaranteed on paid accounts.

### Shared inference validation

On Netlify, eligible requests can go to the verified Vercel production API. Vercel can use the Cloudflare Worker after a failed Groq attempt. The relay omits cookies, credentials and extra request fields. It sends at most two recent questions after excluding sensitive patterns. If shortening the history changes the available answers or model class, the result stays local. The relay checks streamed prefixes against its own shortlist and reconstructs the product order from the verified text. It never accepts product IDs or HTML from upstream. An incomplete or mismatched stream ends in the local result.

Before the India catalog migration, in a live Groq smoke test, the 20B model returned the expected travel headphones and the 120B model returned the expected editing laptop, walking shoes in Telugu and running shoes in Hindi. The four responses each reconstructed an allowed sentence from 24–30 streamed chunks. These fixed examples verify routing and grounding. They cannot establish broad shopping accuracy or a cross-provider ranking.


A repeated test ranked a foldable model ahead of the pair explicitly tagged for travel. The server now keeps a unique highest-scoring match first without making an inference request. Only the top tied group is sent to the model, with trusted names, INR prices, specifications and use cases. All eligible comparison cards stay visible. The benchmark includes ambiguous preferences for quiet listening and 3D rendering to exercise actual model ranking.

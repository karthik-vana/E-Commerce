# ShopMind AI

[Open on Netlify](https://shopmind-ai-kv.netlify.app) · [Open on Vercel](https://shopmind-ai-kv.vercel.app)

A personal shopping assistant for exploring products, comparing trade-offs and keeping a shortlist. Browse [14 products checked against six brands’ India websites](docs/catalog.md) on 26 December 2026. Cards and comparisons show a dated listed price or MRP, variant and official source link. Confirm current prices, stock, seller and warranty with the brand. Category artwork is illustrative. No checkout or live merchant feed is connected. It cannot look up an order, initiate a refund, verify reviews or take a payment.

## Run on your computer

Install Node.js 24 LTS and Git. In PowerShell, Terminal or a shell, run

```sh
git clone https://github.com/karthik-vana/E-Commerce.git
cd E-Commerce
npm ci
npm run build
npm start
```

Open [ShopMind on port 4173](http://127.0.0.1:4173). To edit with hot reload, keep the server running and run `npm run dev` in a second terminal. Use the Vite URL it prints. The server accepts same-origin requests on localhost and 127.0.0.1. Restart the server after backend or environment changes.

Try “Travel headphones under ₹5,000”, followed by “Compare these”. Use Explore to filter by category, brand, specification or budget. Select two or three products for a table. Choose the heart to save a product. Use Ctrl/Cmd + K to search chats. Enter sends a message and Shift + Enter starts a new line.

English, Hindi and Telugu are supported for catalog questions and order guidance. Try “ల్యాప్‌టాప్ 60000 లోపు” or “दौड़ के लिए जूते”. The navigation and product specs are in English. The parser covers the four catalog categories, common preferences and INR budgets. It can miss paraphrases, mixed languages, negation, unsupported brands and complex constraints. Use the filters for exact constraints.

## AI and privacy

The catalog works with no credentials. To enable optional model ranking, first verify your provider account has **no billing or paid overages**. Use only a free account. Copy `.env.example` to `.env` for local use. In production use the host's encrypted secret settings. Never paste secrets into chat, put them in client variables or commit them. Revoke exposed credentials.

| Server setting | Purpose |
| --- | --- |
| FREE_ONLY_CONFIRMED | Set to yes only after confirming a hard free plan. This flag cannot inspect your subscription. |
| GROQ_API_KEY | Optional [Groq key](https://console.groq.com/keys) from an unbilled account |
| CF_ACCOUNT_ID and CF_AI_TOKEN | Optional Cloudflare HTTP fallback for Node hosts. Use a scoped [Workers AI inference token](https://dash.cloudflare.com/profile/api-tokens). |
| AI | Cloudflare Workers binding configured in wrangler.jsonc. No runtime token needed for this path. |

On a configured deployment, open **Settings → Allow AI ranking**. Each eligible question and at most two recent questions may go to the listed providers. Keep personal data out of chats. Simple answers, order guidance, a single strongest match and cheapest-item sorting do not need inference. The reply shows its source. Local fallback means no model response was accepted. Browser history, wishlist, settings and feedback stay on that device. Use Settings to disable history or erase data. This app has no user accounts or cross-device sync.

## Check changes

```sh
npm test
npm run build
npx playwright install --with-deps chromium firefox webkit
npm run e2e
npm audit --omit=dev
```

End-to-end tests start their own production server. Stop any existing instance on port 4173 first. For the deterministic benchmark, start the app and run `npm run bench` in a second shell. Setting SHOPMIND_URL to an authorized deployment also exercises two real model requests and checks the streamed choice. Do this only with free quota available.

## Release and maintain

After changing the catalog or API, update the source register and fixtures and rerun all checks. Keep dependency changes in the lockfile. Review provider quotas, regional conditions and data policies before enabling new routes. Inspect aggregate failures and rate limits in the host dashboard without recording question bodies.

- [Deployment, rollback and secret management](docs/deploy.md)
- [Architecture, guardrails and provider comparison](docs/architecture.md)
- [GitHub Actions runs](https://github.com/karthik-vana/E-Commerce/actions)

The pre-migration Streamlit implementation remains in [Git history](https://github.com/karthik-vana/E-Commerce/tree/bfb0ed2b9e9d401223e0a40da5af313348206f64). Use the new Node or Workers entry point. The old Streamlit hosting setup cannot run the Vite client.

### Production AI check

The Netlify site can share the Vercel API without a second copy of the Groq key. See the [deployment guide](docs/deploy.md) for the allowed address and fallback settings. Visit Settings, enable **Allow AI ranking**, then ask “Headphones under ₹5,000 to block background chatter”. AI ranks tied matches using details beyond keyword scores. When one product matches more of the stated preferences, the catalog ranks it first without a model call. Look for the provider and model beside the reply. Try a Telugu or Hindi request in a new chat. A label of Brand catalog, Local guide, Local fallback or Offline indicates a response without accepted model text.

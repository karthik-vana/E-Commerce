# Publishing ShopMind

Use free accounts with no payment method, metered add-ons, paid upgrades or automatic recharge. Confirm the project name is yours before deploying. Never pass deployment keys to the browser or store them in the app.

## Cloudflare Workers with static assets

The public repository uses standard GitHub-hosted Linux runners. The quality workflow runs tests on changes and deploys only after the checks on main pass. Add CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID as [Actions repository secrets](https://github.com/karthik-vana/E-Commerce/settings/secrets/actions). Use a scoped [Workers deployment token](https://dash.cloudflare.com/profile/api-tokens) for this account only. It must allow Workers script publishing. Enable the workers.dev subdomain in the dashboard. Deploy an AI binding only on Workers Free. The checked-in Worker configuration assumes that plan. On any other account set FREE_ONLY_CONFIRMED to no and remove the AI binding before deployment.

For a local packaging check run `npx wrangler@4.177.0 deploy --dry-run` after building. Workers serves the dist directory and sends /api/* to the server. Check the [Workers request and CPU limits](https://developers.cloudflare.com/workers/platform/limits/). Free accounts have 100,000 Worker requests/day and 10 ms CPU per request. Static files are routed separately. See [Workers AI prices](https://developers.cloudflare.com/workers-ai/platform/pricing/). A 429 or rejected output should leave catalog browsing available.

## Netlify and Vercel

- Use only [Netlify Free](https://www.netlify.com/pricing/), which pauses at its monthly credit limit. Import this repo with netlify.toml. The build uses Node 24, npm run build and dist. netlify/functions/chat.ts registers /api/chat. Keep automatic recharging off.
- Use [Vercel Hobby](https://vercel.com/docs/plans/hobby) only for personal non-commercial use. Select Vite and Node 24. vercel.json sets security headers. api/chat.ts exports the Node Web handler. Commercial or affiliate use requires reviewing [Vercel terms](https://vercel.com/legal/terms) and disabling this target.
- These hosts can use their own free provider settings or the shared Worker described below. Without them, deterministic shopping still works. Never reuse the deployment token as the inference token. Changing host secrets generally requires redeploying.

## Verification and recovery

Check the actual published URL and GET /api/chat. Confirm its catalog value is `brand-snapshots-in`. Exercise search, wishlist and comparison at phone and desktop widths. Enable optional AI in Settings and verify the source and streamed content. A successful HTML response alone does not prove the API works.

For rollback select the last known working version in the host deployments panel and revert the faulty Git commit via review. Revoke exposed tokens before provisioning replacements, rotate them in the affected host and Actions secret settings, and confirm the next deployment. The workflow gives no repository write access to pull requests. Do not print the environment in CI.

### Sharing a verified Worker

The deploy job reads GitHub Actions repository secrets. It also accepts the existing aliases CLOUDFARE_API_TOKEN and CLOUDFARE_ACCOUNT_ID. The standard CLOUDFLARE names take precedence. Keep only one matching pair when rotating keys. After verification, secondary hosts may set SHOPMIND_WORKER_URL to the exact HTTPS origin of this account's shopmind-ai-kv Worker on workers.dev, without a trailing slash. Do not use an untrusted Worker. Leave the setting empty for local catalog mode. No credentials are forwarded. The relay forwards validated questions and history only for opted-in eligible rankings. The Worker sees a shared outbound IP, so its client limit can affect multiple visitors. Using one Worker also shares the daily free allowance.

### Sharing the Vercel production API with Netlify

On this project's Netlify production site, set SHOPMIND_VERCEL_URL to https://shopmind-ai-kv.vercel.app only after checking the owner, Free plan and /api/chat on Vercel. Redeploy Netlify. This public address contains no key. The server limits this route to https://shopmind-ai-kv.netlify.app and that exact destination. Preview deployments cannot use the shared Groq key. Leave the variable blank to disable it and remove it before giving up the Vercel domain.

The Vercel key stays in the Production environment as a sensitive variable. Direct Groq inference requires FREE_ONLY_CONFIRMED=yes. An optional SHOPMIND_WORKER_URL on Vercel can supply a Cloudflare fallback after Groq errors or quota exhaustion, before any output. A directly configured Workers binding or Cloudflare HTTP account takes precedence over a relay. Netlify should use only one of the two public addresses. The Worker URL takes priority.

For a first Worker deployment, the [Workers roles guide](https://developers.cloudflare.com/workers/authorization/workers/) distinguishes creation from updates. Create shopmind-ai-kv in the dashboard first and scope the automation token to Editor on that Worker. Creating the Worker from CI requires Workers product Admin. Use the same account as the Actions account ID. An AI-only token cannot deploy scripts. Rotate exposed keys before use.

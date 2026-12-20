# DevWorth
Estimated value of GitHub profiles and websites from public signals. No accounts. All dollar figures are illustrative estimates, not market or sale prices.

**Built:** homepage + input detection, profile valuation (`/u/[user]`), website valuation (`/site/[host]`), `/api/github`, `/api/website`, loading and error states, CI.
**Not built yet:** repository valuation, leaderboards, comparison, PNG cards, email list (schema, verification, unsubscribe, privacy page), OG images.

## Run locally
```
npm install
cp .env.example .env.local   # optional GITHUB_TOKEN
npm run dev
```

## Deploy: GitHub, then Vercel
1. Create an empty repo on GitHub, then:
   `git remote add origin git@github.com:<you>/devworth.git && git push -u origin main`
2. In Vercel: Add New, Project, import the repo. Framework is detected as Next.js.
3. Environment Variables: `GITHUB_TOKEN` (public-read, optional, raises the limit from 60 to 5,000/hour) and `NEXT_PUBLIC_SITE_URL`.
4. Deploy, then add `devworth.ai` under Settings, Domains.
CI (`.github/workflows/ci.yml`) runs typecheck and build on every push. Never commit `.env*` files; they're git-ignored.

## What's included
Homepage with input detection · profile (`/u/[user]`), repository (`/r/[owner]/[repo]`), and website (`/site/[host]`) valuation · leaderboard (live reference set, hourly cache) · compare two profiles or repos · public share URLs, copy link, native share, downloadable PNG cards (`/api/card`) · optional double-opt-in email list with unsubscribe and privacy page · loading, empty, and error states · CI.

## Email list setup (optional)
1. Supabase: create a project, run `db/schema.sql` in the SQL Editor. Copy the project URL and the **service role** key (server only).
2. Resend: verify your sending domain, create an API key.
3. Set `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_TOKEN_SECRET` in Vercel (and `.env.local` locally).
Only email, consent time, and status are stored. Verify and unsubscribe links are signed with HMAC, so no token columns exist. Without these variables the form says the list isn't configured.

## Scoring (lib/score.ts, engine v2)
**Repository** = (30·stars^0.95 + 20·forks^0.9 + 400·contributors^0.8 + 250) × recency × guard, capped at $25M. Recency: 1.0 pushed ≤90 days, 0.7 ≤1 year, 0.4 older, 0.7 unknown. Forks count up to 1.5× stars; 1,000+ stars with under 1% forks scores ×0.75.
**Profile** = original, non-archived repos weighted 1, 0.6, 0.4, then 0.25 each + 2·followers^0.9 (cap $600K), capped at $60M. Forks excluded. Contributors aren't fetched per profile repo (they count as zero); contributions need GraphQL and aren't included.
**Website** = $40,000 × (score/100)², 2 significant figures above $10,000. Points: HTTPS 15, sitemap 15, GitHub repo link 15, title 10, meta description 10, social image 10, docs link 10, viewport 5, robots.txt 5, response under 1.5s 5. Revenue, traffic, and domain history are never estimated. A linked repo may already be in a profile total; the page warns not to add both.
Values above $10,000 are rounded to 2 significant figures. Every dollar figure is an illustrative estimate.

## Limitations
- Profiles read only the 100 most recently pushed repositories.
- The leaderboard is a fixed, curated reference set. A user-driven website leaderboard needs stored results (not implemented).
- Rate limiting and the website fetch guard are per-instance; use Upstash/Vercel KV for shared limits.
- Not yet browser-tested on devices; run `npm run build` and check mobile and desktop before launch.

## Security notes
Website fetching resolves DNS first and blocks private, loopback, link-local, and reserved IPv4/IPv6 ranges, allows only ports 80/443, follows at most 3 redirects (re-checking each), times out at 6s, and reads at most 300 KB. A DNS-rebinding race between the check and the fetch is reduced but not eliminated; for stricter isolation run the fetcher behind an egress proxy.
Rate limiting is in-memory per instance (`lib/ratelimit.ts`). On Vercel use Upstash Redis or Vercel KV for a shared limit.

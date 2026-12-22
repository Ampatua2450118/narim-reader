# Security review (Stage 6)

Reviewed by reading the code; NOT penetration tested, and nothing was executed.

In place
- RLS on all tables; users can only touch their own rows. Catalog tables are read-only to users.
- Least-privilege grants (0001/0003 migrations). Service-role key only in src/lib/supabase/admin.ts,
  used by the cron route and account deletion. Never imported by client code.
- Server-side session check (getUser) in middleware and in every page/action/route.
- Zod validation on actions and API input; open-redirect guard in /auth/callback.
- Source data validated; only https image URLs accepted; cron route needs CRON_SECRET.
- Rate limits: login 10, register 5, reset 5 per 10 min per IP; source search 30/min; export 5/hour.
- Headers: HSTS, nosniff, frame denial, referrer/permissions policy, CSP subset.
- React escapes output; no dangerouslySetInnerHTML; queries use supabase-js parameters.

Known gaps
- Rate limits are per serverless instance (best effort). Use Upstash/Redis for hard limits.
- CSP has no script-src (needs nonce setup and testing).
- No CAPTCHA on sign-up; consider Supabase CAPTCHA.
- No automated end-to-end or RLS tests; unit tests cover validation and the limiter only.
- Google OAuth, theme and reader-default settings, custom categories are not built.

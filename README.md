# Manga Reader — Stage 1 (Foundation)

Implemented: Next.js App Router + TS strict + Tailwind v4, Supabase SSR auth
(register, login, logout, email verification, password-reset email, protected
routes), collapsible sidebar + mobile bottom nav, security headers.

Not implemented yet: database schema/RLS (Stage 2), dashboard/browse/library/
reader/settings content, Google OAuth, shadcn/ui, theme toggle, rate limiting.
Nav pages other than Home are labeled placeholders.
Not verified: nothing here has been installed, type-checked, linted, or run.

## Setup
1. npm install
2. cp .env.example .env.local and fill in the Supabase URL + anon key.
3. Supabase Dashboard > Authentication > URL Configuration: set Site URL, and add
   http://localhost:3000/auth/callback and https://YOUR-VERCEL-DOMAIN/auth/callback
   to Redirect URLs.
4. npm run typecheck && npm run lint && npm run dev
5. Optional: npx shadcn@latest init (Stage 3 will use it).

## Vercel
Import the GitHub repo, set the four env vars from .env.example, deploy.
The password-reset link lands on /settings; the change-password form is a later stage.

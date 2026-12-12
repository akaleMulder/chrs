# Family Ledger v2.0 (React + Vite + Tailwind)

A modular React + Vite kids' chore, allowance ($20/month per kid), and financial literacy application, pre-configured for automatic **GitHub Pages** deployment and optional **Supabase** sync.

## Project Structure
- `src/components/ProfileSwitcher.jsx` — Netflix-style profile launchpad + 4-digit Kid Codes (`4021`, `8819`)
- `src/components/KidDashboard.jsx` — Playful Kid Mode with $20/mo pacing, Piggy Bank goals, and Photo Proof
- `src/components/TeenDashboard.jsx` — Dark Fintech Teen Mode with Spend/Save/Give sliders, 0% Micro-Loans, and Credit Score
- `src/components/ParentHub.jsx` — PIN-locked (`1234`) approval queue, $20/mo chore catalog, 2% compound interest engine, and printable fridge chart
- `src/components/SuperAdmin.jsx` — Money Tips CMS, JSON backup/reset, and Supabase SQL viewer
- `supabase/schema.sql` — PostgreSQL schema for scaling to cross-device sync
- `.github/workflows/deploy.yml` — Automatic build & deploy to GitHub Pages on push to `main`

## Run Locally
```bash
npm install
npm run dev
```

## Deploy to GitHub Pages
1. Push this folder to a GitHub repository (`main` branch).
2. In GitHub, open **Settings → Pages → Build and deployment**.
3. Set **Source** to **GitHub Actions**.
4. Every push to `main` will automatically build and publish your app.

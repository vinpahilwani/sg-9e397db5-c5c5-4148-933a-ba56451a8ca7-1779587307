# PGRT Tools Portal

## Vision
A licensing and subscription management portal for HTML-based professional tools sold via Gumroad. Serves Chartered Accountants, Hospitals, Hotels, and NRI users with yearly access subscriptions. Fully automated licensing workflow from purchase to access.

## Design
**Direction:** Service-hospitality warmth — approachable professionalism inspired by high-end hotel concierge desks.

**Colors (HSL):**
- `--primary: 17 48% 54%` (terracotta) — CTAs, active states, accent
- `--secondary: 180 44% 20%` (deep teal) — trust signals, valid licenses
- `--accent: 41 49% 83%` (sand) — cards, secondary surfaces
- `--background: 45 56% 97%` (cream) — main background
- `--foreground: 180 25% 15%` (charcoal) — body text
- `--muted: 41 30% 90%` (light sand) — subtle backgrounds
- `--border: 41 25% 80%` (sand border)

**Typography:**
- Headings: Urbanist (600/700) — modern sans, clean
- Body: Lora (400/600) — serif warmth, refined

**Style:** Rounded corners (rounded-xl), generous spacing, warm neutrals, card-based layouts

## Features
1. **Authentication** — Email/password signup and login via Supabase Auth
2. **License Validation** — Validate license keys against Supabase `licenses` table
3. **Dashboard** — Tool cards filtered by user's allowed_tools (CA, Hospital, Hotel, NRI, All)
4. **Tool Pages** — Access-gated pages for each tool category with permission checks
5. **Instructions** — Onboarding guide for new users
6. **Automated Sync** — Gumroad webhook → Google Sheet → Supabase sync (external automation)
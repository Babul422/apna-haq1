# Apna Haq

**Your Work. Your Voice. Your Right.**

A multilingual, voice-guided digital work agreement, daily attendance, and wage-ledger platform built for India's daily-wage workers and small contractors.

---

## 1. Problem Statement

Millions of daily-wage workers in India—across construction, masonry, domestic work, agriculture, and small workshops—rely on **verbal agreements** for daily wages, working hours, and payment schedules. Without shared written records:
- Agreed daily rates are frequently disputed at payout time.
- Days worked and advances paid are tracked inconsistently or forgotten.
- Workers lack accessible, native-language proof of verified earnings.

## 2. Solution Overview

Apna Haq gives both workers and contractors a **shared, mutually confirmed ledger**:
- **Mutually Agreed Terms:** Both worker and employer must confirm the same daily wage before an agreement becomes `active`, locking agreed terms against unilateral edits.
- **Verified Attendance:** Workers report daily attendance (`Worker Reported`), and employers explicitly confirm it (`Employer Confirmed`).
- **Transparent Wage Math:** Outstanding wages (`stillOwed`) are calculated strictly from **employer-confirmed** days minus confirmed payments and advances—never from unverified claims or future agreed days.
- **5-Script Language & Voice Support:** Onboarding and UI copy in English, Hindi (`हिन्दी`), Kannada (`ಕನ್ನಡ`), Bengali (`বাংলা`), and Nepali (`नेपाली`), with browser speech synthesis read-aloud.

## 3. Target Users

- **Daily-Wage Workers:** Masons, helpers, painters, domestic staff, and seasonal/migrant workers who need simple, native-language wage tracking.
- **Small Contractors & Employers:** Site supervisors and micro-employers managing multiple workers, attendance confirmations, advances, and payouts.

## 4. Core Features (Implemented)

- **Multilingual Welcome & Role Entry:** 5-script switcher (`en`, `hi`, `kn`, `bn`, `ne`) with browser `SpeechSynthesis` audio preview.
- **Worker & Employer Dashboards:** Live metrics for expected earnings, confirmed earned-to-date, pending review days, payments/advances received, and `stillOwed`.
- **Mutual Agreement & Conflict Comparison:** Side-by-side wage difference comparison, term updates (in draft), mutual confirmation, and non-destructive dispute state (`active → disputed`).
- **Daily Work Records:** Worker daily check-in (`logWorkedToday`) and employer verification (`confirmPendingDaysForRamesh`).
- **Append-Only Payments Ledger:** Recording of `payment` and `advance` entries with immutable ledger history in Postgres.
- **Supabase Auth & Role Security:** Worker-only self-registration, database-enforced `profiles.role`, and single-use SHA-256 invitation redemption (`redeem_employer_invitation`) for employer privileges.
- **Installable PWA:** Web App Manifest (`standalone` mode), custom `192x192` / `512x512` icons, install prompt, and static-asset-only Service Worker (`public/sw.js`).
- **Offline Local Demo Mode:** Runs seamlessly with `localStorage` persistence when Supabase environment variables are not configured.

## 5. Technology Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons, Material Symbols
- **Backend & Database:** Supabase (PostgreSQL, Row Level Security, PL/pgSQL triggers & `SECURITY DEFINER` RPCs, Supabase Auth)
- **PWA & Voice:** Web App Manifest, Service Worker (static shell only), Browser Web Speech API (`SpeechSynthesisUtterance`)
- **Containerization:** Multi-stage Docker (`node:22-alpine` → `nginx:1.27-alpine` on port `8080`)

## 6. Architecture Overview

```text
React UI (Stitch Design)
   └── ApnaHaqContext (src/context/ApnaHaqContext.tsx)
         ├── Unauthenticated / Demo Mode ──▶ LocalLedgerRepository (localStorage)
         └── Authenticated Cloud Mode    ──▶ SupabaseLedgerRepository
                                               ├── Supabase Auth (onAuthStateChange)
                                               ├── profiles (own row only; role locked)
                                               ├── RPC: get_agreement_counterparties (no phone)
                                               ├── RPC: redeem_employer_invitation
                                               ├── agreements (draft → active → disputed/completed)
                                               ├── work_records (worker insert → employer confirm)
                                               └── transactions (append-only payments/advances)
```

## 7. Prerequisites

- **Node.js** 20+ and **npm**
- **Docker** and **Docker Compose** (for containerized deployment)
- **Your own Supabase project** (if running with cloud persistence instead of local demo mode)

## 8. Environment Variables & Key Security

Copy `.env.example` to `.env` for local or Docker builds:

| Variable | Required For | Purpose |
| :--- | :--- | :--- |
| `VITE_SUPABASE_URL` | Cloud mode | Your Supabase project URL (`https://<your-project-ref>.supabase.co`) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Cloud mode | Your Supabase **publishable** (anon) client key |
| `GEMINI_API_KEY` | Not used in `src/` | Present in `.env.example` from starter template; do **not** expose as `VITE_*` |

> **Security Note — Publishable Key vs. Secret / `service_role` Key:**  
> `VITE_SUPABASE_PUBLISHABLE_KEY` is safe for browser bundles because all data access is enforced by PostgreSQL Row Level Security (RLS) and triggers. **Never** place `SUPABASE_SERVICE_ROLE_KEY` or any secret key in `.env`, `VITE_*` variables, Docker images, or frontend code—`service_role` bypasses RLS.

## 9. Local Setup Instructions

1. **Install dependencies:**
   ```bash
   npm ci
   ```
2. **Configure environment (optional for demo mode; required for cloud mode):**
   ```bash
   cp .env.example .env
   # Edit .env with your own Supabase URL and publishable key
   ```
3. **Set up your own Supabase database (Cloud Mode):**
   - Create your own project in the [Supabase Dashboard](https://supabase.com/dashboard).
   - Link your CLI to **your** project and apply `supabase/migrations/20261130000001_apna_haq_secure_schema.sql` (do **not** target any third-party production database).
   - To grant a test account `'employer'` access, run in your Supabase SQL Editor:
     ```sql
     select * from public.create_employer_invitation('employer@example.com', null, 'Your Business Name', 72);
     ```
     Then redeem the returned `raw_code` inside the app via **Sign In → Account → Employer Invitation Code**.
4. **Run locally & verify:**
   ```bash
   npm run dev      # http://localhost:3000
   npm run lint     # TypeScript check
   npm test         # Wage calculation unit tests
   npm run build    # Production build into dist/
   ```

## 10. Docker Compose Setup

Build and start the production Nginx container (maps host port `3000` to container port `8080`):

```bash
docker compose up --build
```

Open `http://localhost:3000` in your browser.

To stop and remove the container:

```bash
docker compose down
```

*(Note: Vite embeds `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` at image build time via Docker `build.args` in `compose.yaml`. If unset, the container runs in local demo mode.)*

## 11. Known Limitations & Incomplete Features

- **Voice Experience:** Uses browser `SpeechSynthesisUtterance` for read-aloud and simulated intent previews in `VoiceExperienceScreen.tsx`; live Gemini Speech-to-Text / LLM intent parsing is **not** wired in `src/`.
- **Offline Cloud Sync:** The PWA Service Worker caches static shell assets only (`public/sw.js`) and intentionally bypasses all Supabase API responses; offline mutation queueing and push notifications are not implemented.
- **Agreement Counterparty Discovery:** Creating a new cloud agreement currently requires pasting the counterparty's User ID (`UUID`) from their Account modal.
- **APK Packaging:** Web/PWA install on Android Chrome is implemented; native `.apk` packaging requires Android SDK / Capacitor or PWABuilder.

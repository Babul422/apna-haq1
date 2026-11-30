# Apna Haq — Hackathon Idea Deck (12 Slides)

---

## Slide 1: Title
**Apna Haq**  
*Your Work. Your Voice. Your Right.*  
A multilingual, voice-guided digital work agreement, daily attendance, and wage-ledger platform for India's daily-wage workers and small contractors.  
Repository: `https://github.com/Babul422/apna-haq1`

---

## Slide 2: Problem
**Verbal Agreements Create Wage Uncertainty & Disputes**
- **No Written Proof:** Daily wages, working days, and conditions are agreed verbally and forgotten or disputed at payout.
- **Missing Attendance Records:** Workers have no shared log of days worked vs. days confirmed.
- **Advance & Payout Confusion:** Cash advances and partial payouts lead to mistrust between workers and contractors.
- **Language & Literacy Barriers:** English-only, form-heavy apps exclude regional-language workers.

---

## Slide 3: Solution
**Multilingual, Mutually Confirmed Digital Work & Wage Agreements**
- **5-Script Language Onboarding:** English, हिन्दी (Hindi), ಕನ್ನಡ (Kannada), বাংলা (Bengali), and नेपाली (Nepali) with audio read-aloud.
- **Mutual Wage Agreement:** Both worker and employer must confirm the same daily wage before an agreement becomes `active` and locked.
- **Two-Step Attendance Verification:** Worker reports daily work (`Worker Reported`); employer confirms (`Employer Confirmed`).
- **Strict Wage Math:** `Still Owed` counts *only* employer-confirmed days minus confirmed payments and advances.

---

## Slide 4: Product — Core Flows (Implemented)
1. **Welcome & Onboarding:** 5-script selector + Web Speech API audio preview (`WelcomeScreen`).
2. **Worker Dashboard:** Expected earnings, confirmed earned-to-date, pending review, and `Still Owed` (`WorkerDashboardScreen`).
3. **Mutual Agreement & Conflict View:** Side-by-side wage comparison and mutual confirmation (`MutualAgreementScreen`).
4. **Daily Work Records:** One-tap daily check-in and employer confirmation (`DailyWorkRecordsScreen`).
5. **Employer Dashboard & Append-Only Payments:** Multi-worker overview, attendance approval, and immutable `payment` / `advance` ledger (`EmployerDashboardScreen`, `PaymentsScreen`).
6. **Installable PWA:** Standalone Android/mobile web installation (`manifest.webmanifest`, static-only `sw.js`).

---

## Slide 5: Target Users & Addressable Segments
- **Primary Workers:** Construction masons & helpers, painters, domestic workers, agricultural labourers, and seasonal/migrant workers.
- **Primary Employers:** Small contractors, labour mukkadams/supervisors, and micro-business owners managing 2–25 workers.
- **Shared Need:** A neutral, tamper-resistant record that protects the worker's earned wages and gives the contractor clear payout accounting.

---

## Slide 6: Market Opportunity (TAM / SAM / SOM)
*All macro figures are from official Indian government & industry sources; SAM/SOM are transparent bottom-up/top-down estimates.*

- **TAM (Total Addressable Market):** **~43–44 crore (430–440 million)** unorganised sector workers in India (~90% of total workforce).  
  *Sources:* Ministry of Statistics & Programme Implementation (MoSPI) PLFS / Economic Survey (`https://www.mospi.gov.in`, `https://www.pib.gov.in`); **31.4+ crore** unorganised workers registered on **e-Shram** (Ministry of Labour & Employment, 2026, `https://www.pib.gov.in`).
- **SAM (Serviceable Available Market):** **~17–20 crore (170–200 million)** digitally reachable informal workers & small contractors.  
  *Assumptions:* Based on **958 million** active internet users in India by 2025/2026 (57% rural, **98%+ using Indic languages** — IAMAI–Kantar ICUBE 2024–2025, `https://www.ibef.org`, `https://www.thehindu.com`) and **1.15B+ wireless subscribers** (TRAI 2024–2025, `https://www.trai.gov.in`), applying ~40–45% smartphone-active overlap among casual/daily-wage workers.
- **SOM (Serviceable Obtainable Market — Year 1 Pilot Target):** **10,000–25,000 active worker–contractor pairs** across 2–3 urban/peri-urban construction & service clusters (explicitly a pilot target, not achieved traction).

---

## Slide 7: Technology & Architecture
- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4 (responsive mobile-first Stitch UI + Desktop Companion).
- **Backend & Security:** Supabase PostgreSQL with Row Level Security (RLS), PL/pgSQL state-machine triggers, `SECURITY DEFINER` RPCs, and column-level privilege restrictions (`profiles.role` locked; counterparty phone numbers excluded via `get_agreement_counterparties`).
- **Auth & Role Provisioning:** Worker-only self-signup; employer access granted solely via single-use SHA-256 invitation codes (`redeem_employer_invitation`).
- **PWA & Voice:** Static-asset-only Service Worker (`public/sw.js` — never caches Supabase/API data) and browser Web Speech API (`SpeechSynthesisUtterance`). *(Note: `@google/genai` is in `package.json` from starter template, not yet wired in `src/`.)*

---

## Slide 8: Downstream Dependencies & Risks
| Dependency / Risk | Confirmed vs. Estimated | Mitigation |
| :--- | :--- | :--- |
| **Supabase (Auth, Postgres, RLS)** | Free tier: 500 MB DB, 50K MAUs (confirmed); Pro: \$25/mo+ (estimate at scale) | Minimal schema; strict indexes; local demo fallback |
| **Static Hosting (Vercel / Docker Nginx)** | Vercel Hobby free tier (confirmed); paid tiers scale with bandwidth | Lightweight static Vite build (~600 kB JS) |
| **Future AI Voice / STT API (Gemini)** | Not yet active in `src/`; future usage incurs per-minute/token API cost | Currently uses zero-cost browser `SpeechSynthesis` |
| **Connectivity & Device Constraints** | Rural/site 4G gaps | Static shell cached via PWA; future offline queue planned |
| **Language Accuracy & Privacy** | Regional dialect variation; PII sensitivity | Phone numbers excluded from counterparty RPC; RLS enforced |

---

## Slide 9: Business Model & Sustainability *(Hypotheses — Not Proven Revenue)*
- **Core Worker Access — Free Forever (Hypothesis):** Zero friction for daily-wage workers so adoption is never blocked by fees.
- **Contractor Pro SaaS (Hypothesis):** Small monthly subscription (e.g., ₹199–₹499/month) for multi-site contractor dashboards, PDF/CSV wage registers, and bulk payout exports.
- **B2B / Institutional Partnerships (Hypothesis):** White-label or compliance reporting for EPC sub-contractors, NGOs, and worker welfare collectives.
- **Financial Ecosystem Integrations (Future Hypothesis):** Opt-in verified work-history exports to help workers access formal micro-credit or welfare schemes.

---

## Slide 10: Rollout & Go-To-Market Plan
1. **Phase 1 — Local Cluster Pilot (Months 1–2):** Partner with 5–10 small civil/masonry contractors and 100–200 workers in one city; validate daily check-in and confirmation UX.
2. **Phase 2 — Feedback & Voice Upgrade (Months 3–4):** Integrate live Indic speech-to-text, refine regional dialect phrasing, and add multi-worker payout exports.
3. **Phase 3 — Contractor Network Expansion (Months 5–8):** Onboard labour associations and mid-size contractors via verified invitation workflows.

---

## Slide 11: Impact & Success Metrics *(Future Pilot KPIs — No Invented Results)*
- **Agreement Alignment Rate:** % of draft agreements mutually confirmed without wage disputes.
- **Attendance Verification Latency:** Median time from `Worker Reported` log to `Employer Confirmed`.
- **Dispute Resolution Time:** Reduction in end-of-cycle wage discrepancies reported in pilot surveys.
- **Weekly Active Retention:** % of worker–contractor pairs logging and confirming ≥3 days/week.

---

## Slide 12: Roadmap, Risks & Conclusion
- **Next Technical Milestones:** Live Indic STT + Gemini intent extraction, offline mutation sync queue, multi-agreement switcher UI, and Capacitor/PWABuilder `.apk` distribution.
- **Key Execution Risks:** Contractor adoption incentives, intermittent site connectivity, and regional voice accuracy.
- **Conclusion:** **Apna Haq** turns verbal promises into verifiable, mutually agreed wage records—built on production-grade PostgreSQL security and accessible in 5 Indian scripts.

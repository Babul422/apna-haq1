# Apna Haq — Video Walkthrough Script & Recording Guide (2:30–3:00)

**Target Duration:** ~2 minutes 45 seconds  
**Important Note:** Record only flows that are actually implemented. Clearly distinguish between **Local Demo Mode** and **Live Supabase Cloud Mode** (if demonstrating cloud mode, use pre-created test accounts and a test invitation code).

---

## Scene-by-Scene Script & Recording Instructions

### Scene 1: Introduction & Multilingual Onboarding (0:00 – 0:30)
- **Screen:** `WelcomeScreen` (`/`)
- **Action:**
  1. Show the Apna Haq welcome screen on mobile viewport (or Desktop Companion view).
  2. Click through 2–3 language scripts (e.g., **English**, **हिन्दी**, **ಕನ್ನಡ**) and click **Listen** to demonstrate voice-guided onboarding.
- **Narration:**  
  > "Across India, millions of daily-wage workers and small contractors still rely on verbal agreements—leading to wage disputes, missing attendance records, and payment uncertainty. Meet **Apna Haq**: a multilingual, voice-guided digital work agreement and wage ledger built for workers and employers."

---

### Scene 2: Authentication & Role Security (0:30 – 0:55)
- **Screen:** Click **Sign In** → `AuthModal`
- **Action:**
  1. Show the **Create Worker Account** tab (pointing out that new users always register as `worker`—no self-selected employer role).
  2. Sign in with your test worker account (or show **Account** card with `Verified Role: worker` and the **Employer Invitation Code** redemption box).
- **Narration:**  
  > "Security is enforced at the database layer. Every new signup defaults to a worker profile. Employer privileges cannot be selected on signup—they require redeeming a single-use, SHA-256-hashed invitation code verified by PostgreSQL."
- *(Note: If recording in Local Demo Mode without live test accounts, state clearly: "In demo mode, we can preview both perspectives; in production, roles are strictly locked by Supabase Auth and Row Level Security.")*

---

### Scene 3: Worker Journey & Daily Attendance (0:55 – 1:30)
- **Screen:** `WorkerDashboardScreen` → `DailyWorkRecordsScreen`
- **Action:**
  1. Highlight the Worker Dashboard: **Expected Earnings**, **Verified Earned to Date**, **Pending Review**, and **Still Owed**.
  2. Tap **Log Worked Today** (or navigate to **Work Records**).
  3. Show the newly added `Worker Reported` record and note that **Still Owed** does *not* increase until the employer confirms it.
- **Narration:**  
  > "On the Worker Dashboard, Ramesh sees his verified earnings and what is still owed. When he logs today’s work, it is recorded as *Worker Reported*—pending review—so neither party can unilaterally inflate confirmed wages."

---

### Scene 4: Mutual Agreement & Conflict Resolution (1:30 – 2:00)
- **Screen:** `MutualAgreementScreen`
- **Action:**
  1. Open **Agreement** tab.
  2. Toggle **Compare** (`compare_arrows`) to show the worker-reported vs. employer-reported wage conflict view.
  3. Show how mutual confirmation aligns both wages and locks confirmed terms (`active` status in PostgreSQL).
- **Narration:**  
  > "In the Mutual Agreement screen, both parties see the exact daily rate, agreed days, and payment schedule. If there is a wage mismatch, both sides must explicitly agree to the same rate before the agreement becomes active and locked against unilateral edits."

---

### Scene 5: Employer Confirmation & Append-Only Payments (2:00 – 2:30)
- **Screen:** `EmployerDashboardScreen` → `PaymentsScreen`
- **Action:**
  1. Switch to the Employer account (or Employer perspective in Demo Mode).
  2. Click **Confirm Pending Days** — show `Pending Review` drop to `0` and `Confirmed Earned` / `Still Owed` update.
  3. Open **Record Payment**, enter an amount (e.g., `₹1,000`), save, and show the updated **Payments** ledger.
- **Narration:**  
  > "From the Employer Dashboard, the contractor reviews pending attendance and confirms completed days. Once confirmed, `Still Owed` updates automatically. Payments and advances are recorded as append-only ledger entries—they cannot be silently edited or deleted."

---

### Scene 6: Technology, PWA & Closing (2:30 – 2:50)
- **Screen:** `DesktopShell` / Browser install icon or mobile view
- **Action:** Show the **Install Apna Haq App** PWA prompt / standalone view.
- **Narration:**  
  > "Built with React, TypeScript, Tailwind CSS, Supabase PostgreSQL with Row Level Security, and packaged as an installable Progressive Web App, Apna Haq brings transparent, verifiable wage records to every worker’s phone. Thank you."

---

## Flows Requiring Live Test Verification Before Recording Cloud Mode
- Ensure you have two real test accounts (`worker` and invited `employer`) and a pre-linked active agreement in your Supabase project if demonstrating live cloud sync.
- Do **not** claim live Gemini STT transcription—describe voice input as a guided preview with browser speech synthesis (`SpeechSynthesisUtterance`).

---

## YouTube Upload Checklist
- [ ] **Visibility:** Set to **Public** (or **Unlisted** only if explicitly allowed by hackathon rules; Public is required here).
- [ ] **Title:** `Apna Haq — Multilingual Digital Work Agreement & Wage Ledger (Hackathon Demo)`
- [ ] **Description:** Include 2-sentence summary, GitHub repository link (`https://github.com/Babul422/apna-haq1`), and live deployed Vercel URL.
- [ ] **Captions:** Enable auto-captions or upload an `.srt` transcript for accessibility.
- [ ] **Verification:** Open the YouTube link in an incognito window to confirm public playback works.

# SkillSwap — Peer Skill Exchange & Time-Credit Platform

> **"Everyone knows something. Everyone needs something."**  
> **Philosophy:** `TEACH. EXCHANGE. GROW.`

SkillSwap is a responsive, zero-login student peer-learning web application where students exchange skills using **time credits** instead of money.

---

## Roll Number Configuration

To set or update your prominently displayed roll number across the Landing Page ribbon, Hero section badge, Dashboard sidebar, and Footer, edit **one line** in [`src/config.ts`](./src/config.ts):

```ts
export const APP_CONFIG = {
  // ...
  ROLL_NUMBER: '2601030131',
};
```

---

## Completed Features & Submission Note

### 1. Core Required Modules (100% Implemented)
- **Landing Page**: Editorial startup hero with interconnected skill exchange cards, prominent `ROLL NUMBER` banner/pill/footer, animated platform counters, featured skills, 3-step workflow, campus demo mentors, Why SkillSwap value props, final CTA, and dark mode toggle.
- **Zero-Login Demo Member Switcher**: Switch instantaneously between 5 pre-created fictional students (`Aarav Mehta`, `Maya Lin`, `Rohan Kapoor`, `Zoya Khan`, `Leo Alvarez`) or create a brand-new student profile (automatically granted **10 starting time credits**).
- **Skill Marketplace (`Explore Skills`)**: 14 pre-seeded skill offers across 7 categories with title, mentor, category, level (`Beginner`/`Intermediate`/`Advanced`), duration (`30` or `60` mins), credit cost (`1–5`), live average rating, open slot count, `Fully Booked` lock state, self-booking prevention, combined search + category filter + level filter + sorting.
- **Credit Wallet (`My Wallet`)**: Live balance, mathematical audit formula (`Starting 10 Credits + Sum of Ledger Entries = Current Balance`), transaction filters (`booking`, `earning`, `refund`), and CSV export.
- **Strict Session Booking**: Enforces all 5 booking blocks with clear messages:
  1. Insufficient credits
  2. Slot already taken or in the past
  3. Maximum 3 active bookings per learner reached
  4. Overlapping session time clash
  5. Self-booking own offer
  Generates a unique booking confirmation ID (`SWP-XXXXXX`), deducts credits immediately, and logs a ledger entry.
- **My Sessions**: Displays Booking ID, skill, mentor, scheduled time, credit cost, and status (`Booked` → `Completed` or `Cancelled`). Enforces the **2-hour cancellation refund rule** (100% refund `>= 2h` before start; 50% rounded down `< 2h` before start), immediately frees the cancelled slot, and allows **one** `1–5` star rating per completed session (updating the offer's live average rating).
- **Mentor Desk**: Create validated skill offers (`1–5` credits, `30`/`60` mins, future non-overlapping slots), inspect incoming bookings sorted chronologically by start time, and mark `Booked` sessions `Completed` **only after their start time** (crediting the mentor's wallet and ledger on completion; blocking `Cancelled` or not-yet-started sessions).
- **Full Persistence & Reset**: Every change persists across browser refreshes via `localStorage`, with a **Reset Demo Data** control in the sidebar to restore the clean starting state anytime.

### 2. Optional Differentiators Included
- **Smart Recommendations** in Marketplace based on a student's previously booked categories and learning targets.
- **My Skill DNA**: 6-axis SVG knowledge exchange radar comparing teaching strengths vs learning footprint + high-synergy peer swap matches.
- **7-Day Schedule Calendar View** inside `My Sessions`.
- **Exportable Ledger as CSV** inside `My Wallet`.
- **Growth Zone & Mentor Leaderboard** ranking campus mentors by completed sessions taught, plus one-click scenario jumpers for rapid judge verification.
- **Dark Mode** persisted across refreshes.

### 3. Tech Stack & AI Tools Used
- **Stack**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Vitest, Browser `localStorage`.
- **AI Tools Used**: Google Gemini / Antigravity IDE for architecture, UI engineering, and automated unit test verification.
- **Known Issues**: None. All 14 self-test scenarios pass automated unit tests and manual browser verification.

---

## Run, Test & Deploy Locally

```bash
# Install dependencies
npm install

# Run unit tests (verifies all 14 evaluation scenarios)
npm test

# Start development server
npm run dev

# Build production bundle
npm run build
```

### One-Command Deployment (Vercel / Netlify)
- **Vercel**: Run `npx vercel --prod` inside `skillswap/` (SPA rewrites pre-configured in `vercel.json`).
- **Netlify**: Drag-and-drop the `dist/` folder after `npm run build` or connect the repo with build command `npm run build` and publish directory `dist`.

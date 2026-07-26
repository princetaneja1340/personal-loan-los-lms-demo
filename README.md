# Personal Loan LOS + LMS — Platform Demo

A static, front-end-only demo of the **platform (ops) side** of a Personal Loan
**Loan Origination System (LOS)** and **Loan Management System (LMS)**. It showcases
two lending models side by side:

- **Sole Lending** — a single lender funds 100% of the loan.
- **Co-Lending** — two lenders, **ABC Bank** and **Muffin NBFC**, jointly fund a loan
  in an **80:20** ratio, with a blended rate of interest and a dual-lender ledger/disclosure.

All applicant names, loan numbers, balances and transactions are **fictional**, generated
purely for demonstrating the product design. Nothing in this repo talks to a real backend.

The LOS application journey and LMS servicing modules are modeled after the
`FSD - LOS & LMS - Personal Loan Journey` functional spec (Sections 5 and 6): 18 LOS
steps from lead capture through disbursement, and the LMS servicing/collections/
lifecycle modules (DPD & NPA, waivers, foreclosure, reschedule, write-off, cancellation,
part-payment, excess refund, repayment cancellation, closure, settlement).

## Tech stack

Plain **HTML / CSS / vanilla JavaScript** — no build step, no frameworks, no dependencies.
Client-side routing is done with simple `location.hash` changes, giving an SPA feel while
remaining a fully static site that deploys as-is to GitHub Pages.

## Folder structure

```
index.html              SPA shell: topbar + #app mount point, loads all scripts
css/
  styles.css             Design system: tokens, layout, cards, tables, tabs, pills, buttons
  swimlane.css            Swimlane diagram grid system (used by pages/client-perspective.html)
  customer-journey.css    Warm consumer-facing palette + scroll-story system (used by pages/customer-journey.html)
js/
  utils.js                Formatting helpers (currency, dates), seeded RNG + name pools, SVG circular gauge, escapeHtml
  data.js                  Fictional dataset: clients, applications, loan accounts, product config, schedule/ledger generators
  router.js                Hash-based router, wires nav highlighting to the current section
  pages/
    dashboard.js            Home/Dashboard: stat cards + widgets
    clients.js               Clients list + Client detail
    applications.js          Loan Applications list + Application detail (18-step LOS journey)
    accounts.js               Loan Accounts list + Loan Account detail (LMS servicing modules)
    products.js               Loan Product Configuration reference screen (Sole vs Co-Lending)
pages/
  client-perspective.html   Standalone page: Client Perspective swimlane diagram (own URL, not part of the SPA)
  customer-journey.html     Standalone page: End Customer Journey scroll-story (own URL, not part of the SPA)
```

Note: `pages/` (repo root) holds standalone multi-page HTML files like this one; `js/pages/`
holds the JS render modules for the SPA's routes — same word, different purpose, don't confuse them.

## Running it locally

No build step is required — any static file server will do.

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

(Opening `index.html` directly via `file://` also mostly works, but a local server is
recommended so hash routing and relative paths behave exactly as they will on GitHub Pages.)

## Deploying to GitHub Pages

1. Push this folder to a GitHub repository.
2. In the repo settings, enable **Pages** for the branch you pushed (root folder).
3. GitHub Pages will serve `index.html` at the repo's Pages URL — no configuration needed,
   since every path in the project is relative and routing is hash-based (`#/...`).

## Navigating the app

The persistent top bar has seven links:

- **Home** — Dashboard with key counts (applications, active loans, pending reviews,
  overdue accounts) and quick-access widgets (recent applications, stage breakdown,
  lending-model split, overdue accounts).
- **Clients** — list of all clients → click a row for the Client Detail view (profile,
  linked applications, linked loan accounts).
- **Loan Applications** — list of all applications → click a row for the Application
  Detail view: an 18-step journey sidebar mirroring the FSD's LOS modules (Client/App
  Generation → Internal Dedupe → Family & Reference → Address → Digital KYC (Aadhaar) →
  Employment → KYC QC Checks → Bank Statement AA → Bank Statement Analysis → Bureau Pull
  (Experian) → Score Card & Offer → Application Review → Modify Offer → Document Docket
  Generation → e-Sign (Digio) → Bank Account Verification → e-NACH → Disbursement (Kotak
  Bank)). Steps not yet reached show a "not started" placeholder; a rejected application
  shows its failing step in red. Co-Lending applications additionally show a blended-ROI
  breakdown, dual-lender disclosure, dual sign-off status and split disbursement legs for
  ABC Bank / Muffin NBFC.
- **Loan Accounts** — list of all loan accounts → click a row for the Loan Account Detail
  view: balance summary, progress ring, next EMI due, full repayment schedule, transactions
  (including NACH bounce entries), DPD & NPA classification, charges & waivers, servicing
  requests (part-payment / waiver / excess refund / repayment cancellation), and lifecycle
  events (foreclosure eligibility / reschedule / write-off / cancellation / settlement /
  closure). Co-Lending accounts additionally show a **Co-Lending Ledger** tab with the
  ABC Bank / Muffin NBFC principal/interest split.
- **Products** — the Sole Lending vs Co-Lending Loan Product configuration (amounts,
  tenure, ROI, charges, penalty, repayment strategy, foreclosure/settlement terms, NPA
  bucketing, EMI due-date window, grace period, etc.), per FSD Section 3.
- **Client Perspective** — a standalone page (`pages/client-perspective.html`, its own
  shareable URL, not part of the SPA) showing a swimlane diagram of the Co-Lending journey
  across four lanes: Customer/DSA Agent, Muffin NBFC (LOS owner + primary underwriting),
  ABC Bank (co-lending partner, 80% funder), and Credit Reviewer(s). Internal Dedupe runs
  right after Application Initiated (per FSD 5.2). The delegated-approval decision diamond
  is the primary visual focal point — a pulsing diamond that branches to a Muffin-only
  reviewer approval, or escalates into a **joint** Muffin + ABC Bank reviewer sign-off (per
  FSD 5.12 — both reviewers, not ABC alone) — plus the merged Disbursement step (two funding
  legs into a pooled account). Reflects the market-standard co-lending architecture: ABC
  Bank runs its **own separate Core Banking/LMS system** (not just an internal ledger on
  Muffin's platform), kept in sync via API — modeled as a distinct, visually separate
  "External System" panel at the bottom of the diagram, connected by dashed sync connectors
  labeled with their trigger/condition (e.g. "Booking not marked Active until ABC Bank sync
  confirmed"). Includes a second focal point, a bold **DPD & NPA Classification** card
  (computed once on the shared schedule, then classified independently on each lender's own
  book) with a pulsing "synced near-real-time, not batch" callout, since NPA-transition
  timing is regulatorily sensitive. A distinctly styled "always joint sign-off" cluster
  covers Reschedule/Write-off/Settlement regardless of loan amount, each noting that Muffin's
  share is handled locally while ABC Bank's share syncs to their own system; a lightweight
  reconciliation note ties it together. Built as a hand-coded CSS Grid (no diagram library)
  with CSS-drawn connectors that animate in on scroll (IntersectionObserver, respects
  `prefers-reduced-motion`), a horizontal scroll-progress bar, fade-edge scroll hints, and
  hover-lift on every card; a legend at the bottom explains all of the above.
- **Customer Journey** — a standalone page (`pages/customer-journey.html`, its own
  shareable URL, not part of the SPA) telling Priya Sharma's loan journey as a vertical
  scroll-story, from "Meet Priya" through Apply, Verify, KYC, a quiet "Behind the Scenes"
  beat, Her Offer, Sign & Set Up, the disbursement "Money In Her Account" emotional peak,
  and a reassuring "Life With the Loan" close. Deliberately breaks from the ops-tool visual
  language below the shared top bar — a warm palette (coral/gold on cream), an editorial
  display typeface (Fraunces), CSS-only illustrations/mockup cards, and IntersectionObserver-
  driven fade-up reveals (vanilla JS, no animation libraries, respects
  `prefers-reduced-motion`). Includes a top scroll-progress bar and a clickable side dot-nav
  ("N / 10") that tracks the active stage. Each stage carries a small "behind the curtain"
  pill (e.g. "Step 5.5 · Digital KYC") linking back to the same FSD step names used on the
  Application Detail page, for readers who've seen the other two perspectives.

These are the three "journey perspective" views of the same product: the SPA above *is*
the SaaS/Platform Perspective, `client-perspective.html` is the Client Perspective, and
`customer-journey.html` is the End Customer Journey.

Every list also mixes Sole and Co-Lending records, and every loan-application/loan-account
status (In Progress, Rejected, Disbursed / Active, Overdue at various DPD buckets, Closed,
Settled) to demonstrate all visual states.

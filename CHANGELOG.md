## v3.12.0 (2026-12-25)
- **99% Supabase egress reduction:** Background sync checks only `updated_at` (~60 bytes) via `fetchRemoteUpdatedAt()` and downloads full state only when something changed.
- **Calmer polling & minimal pushes:** Changed background poll from `15s` → `5m` (30s focus throttle) and switched `pushRemoteState` to `Prefer: return=minimal`.
- **Compressed photo proofs:** Resizes chore proof photos to max 480px JPEG (`q=0.55`, ~20–30 KB instead of multi-MB base64) and clears `proofUrl` automatically once approved.

## v3.11.0 (2026-12-24)
- **Smart Due Reminders:** Lightweight strip on **Parent Hub → Budget & Overview** when weekly interest (7+ days) or daily/weekly chore resets are ready, with 1-click buttons.
- **Ledger Filtering & CSV Export:** Filter by kid, transaction type, or search note text, and download a CSV snapshot right from **Bank & Interest**.
- **Monthly Recap Archive:** **Start New Month** now snapshots each child's totals into **Past Months Recap** cards (up to 12 months saved).
- **Direct Goal Move Out:** Kids can move funds from any funded **Savings Goal** directly back to **The Vault** or **Spending Wallet**.
- **Offline / Sync Banner:** Subtle top notice when offline or when cloud sync fails so users know changes are safely stored locally.

## v3.10.2 (2026-12-24)
- Fixed `streakRule` prop routing so `KidDashboard` receives your live **Family Streak Bonus Rule** (previously attached to `TeenDashboard`).
- Added smooth draft-string input handling for Streak `target` and `fixedAmount` fields in **Parent Hub → Chores & Assign**.
- Added Night Mode overrides for `.text-orange-600` and `.ring-orange-300`.

## v3.10.1 (2026-12-24)
- Fixed blank/unresponsive `<Select>` dropdowns in **Parent Hub**: the **Streak Bonus Rule** mode selector plus all 4 dropdowns in **Deposit to Vault or Open CD for Child** (`Child`, `Action`, `Plan`, `Fund From`).

## v3.10.0 (2026-12-24)
- **Family Streak Bonus Rule:** One global setting bar in **Parent Hub → Chores & Assign** (`Every N approvals → Double Reward (+1×)` or `Fixed $ Bonus`).
- **1-click 🔥 toggle per chore:** Opt specific chores into streak bonuses directly from the chore list without editing forms.
- **Undo-safe bonus payouts:** Fires automatically on approval (including Auto-Approve), logs a separate `streak_bonus` ledger entry, and rolls back cleanly on **Undo**.
- **Kid progress badges:** Enabled chores display `🔥 3/5` and light up **`🔥 Next = +$X.XX!`** when one approval away.

## v3.9.1 (2026-12-24)
- **Critical sync fix:** Reset `pushTimerRef.current = null` when the 700ms debounce fires so silent background Supabase pulls continue running after edits.
- **Full Night Mode coverage:** Added dark-mode overrides for Learning Hub pastel gradient cards, Parent Hub **Edit Plan** (`bg-indigo-50/70`), assigned chore tint (`bg-emerald-50/40`), `bg-sky-50`, and SuperAdmin `bg-violet-100`.
- **Edge-case & UX fixes:** Division-by-zero guards on pacing/goal progress bars; Parent CD/Vault form keeps the typed amount on validation error; 15-Q quiz preserves `bestScore` & `attempts`; `uid()` avoids duplicate `t-${Date.now()}` keys.
- **Mobile & Teen parity:** Added **Total Money** (`Cash · Vault · Goals · CDs`) to `TeenDashboard`, bumped hero labels to `11px`, and made emoji/theme modal grids responsive (`grid-cols-3 sm:grid-cols-4`).

## v3.9.0 (2026-12-24)
- **Dedicated 15-Question Money Quiz:** New **Quiz** tab on the kid view with 15 questions (3 options each — added a 3rd option to Q7), instant feedback, missed-question review, and Retake button.
- **Parent quiz completion notification:** Shows an unread badge on **Parent Hub → Learning**, a dismissible **Quiz Completed** card on **Budget & Overview** and **Learning**, and logs a ledger entry.
- **Kid Total Money card:** Hero header now shows **Total Money** (`Wallet + The Vault + Goals + Deposits`) with all four buckets visible right on the main screen.
- **Phone Night Mode fix:** Fixed the light cream `bg-[#FFFDF9]` background on kid view, applied `chrs-dark` to both `<html>` and `<body>`, and styled `.chrs-tip-banner` with an explicit dark gradient.

## v3.8.0 (2026-12-24)
- Fixed **Night Mode for kids in Chrome**: added `color-scheme: dark` for native controls/scrollbars plus overrides for the Money Tip gradient (`from-amber-50 to-orange-50`), `bg-amber-200/70`, `bg-blue-50`, `bg-sky-100`, `bg-purple-50/100`, `border-blue-100`, `border-emerald-100`, and brighter emerald/indigo/rose/orange text accents.
- Added **Deposit to Vault or Open CD for Child** inside **Parent Hub → Banking & Interest** so parents can move funds into The Vault or open a CD (from Wallet, Vault, or Goal) without switching profiles.
- Clarified the **This Week's Payout Preview** note so it accurately states Vault interest goes to The Vault and Goal interest compounds directly inside each Goal.

## v3.7.1 (2026-12-24)
- Added inline **Edit** button for Investment Plans (CDs) in **Parent Hub → Banking & Interest** so you can update name, return rate, lock-in days, and minimum deposit without deleting and recreating. Active CDs keep their original locked terms.

## v3.7.0 (2026-12-24)
- **Budget & Overview clarity:** Added a **Goals** balance box and a **Total Held** strip (`Wallet + Vault + Goals + Active CDs`) on every child's card in **Parent Hub → Budget & Overview**.
- **Invest from Goals & Vault:** Kids can now fund Investment Plans (CDs) from **Spending Wallet**, **The Vault**, or any funded **Savings Goal**. When a CD matures (or is broken early), principal + profit return right back to that original source (falling back to **The Vault** if a goal was deleted).
- **Sync race guard:** Skipped background Supabase pulls while a local debounced push is pending so rapid edits never get overwritten.

## v3.6.0 (2026-12-24)
- **Redesigned PDF (`src/components/PrintableChart.jsx`):** Rebuilt from scratch with crisp, print-safe inline styling so it looks like a polished fridge worksheet in both color and B&W—even when printing from Night Mode.
- Includes a gradient accent bar, clean **Week Of** box, 4-card estimates KPI row (**Est. Weekly**, **Est. Monthly**, **Family Vault**, **Active Chores**), soft color-coded kid cards with framed scannable QR codes (no kid codes printed), breathable **Mon–Sun** checkboxes, **Bonus / Notes & Total Earned** box, and **3 styled Mini Money Lessons** cards.

## v3.5.1 (2026-12-24)
- **Fixed Night Mode:** Applied the `chrs-dark` class to both the root app container and `document.body` so the entire page (cards, tabs, inputs, modals, and background) switches to Night Mode—not just the header and footer.

## v3.5.0 (2026-12-24)
- **Fixed print bug:** Wrapped the main interactive app container in `no-print`, completely removing **Parent Command Hub**, **Vacation Mode**, the setup gear icon, **Print Chart** button, pills, and tabs from the PDF.
- **Redesigned PDF (`Chore HQ & Cash Command`):** Ultra-compact, numbers-first 1-page layout with a 4-box estimates strip (**Active Chores**, **Est. Weekly**, **Est. Monthly**, **Vault · Rate**), tighter per-kid cards (**Wallet**, **Vault**, **Est. Wk**, **Est. Mo**, **Goal/Mo**), scannable pairing QR codes (zero kid codes), and **3 bite-sized Mini Money Lessons** at the bottom.

## v3.4.1 (2026-12-24)
- **QA fix (Night Mode contrast):** Added `.chrs-dark` overrides for `.bg-slate-200`, `.bg-indigo-100`, `.bg-emerald-100`, `.bg-amber-100`, `.bg-rose-100`, `.bg-orange-100`, and `.bg-white/90` / `.bg-white/80` so all pills, payout rows, and hover states stay crisp in Night Mode.
- **QA fix (quiz attempts):** Stopped incrementing `attempts` once a lesson is already marked `passed` so kids can review articles without inflating their try count.
- **QA fix (print chart totals):** Divided alternating chore rewards evenly (`1 / rotation.length`) in each child's printed PDF **Weekly Potential** total.

## v3.4.0 (2026-12-24)
- Added a **playful Day / Night (`☀️` / `🌙✨`) dark mode toggle** pill in the top bar (visible in both Kid Mode and Parent Hub, remembered per device via `localStorage`).
- Added cozy midnight-slate **Night Mode** styling across all cards, inputs, modals, and tabs while preserving colorful kid themes, bright-white scannable QR codes, and crisp light-mode printed PDF charts.

## v3.3.0 (2026-12-24)
- Replaced the placeholder QR pattern with **real, scannable QR codes** powered by the `qrcode` package (`src/components/QrCode.jsx`).
- Added **PIN-protected Device Pairing** (`#pair=<id>`): scanning a child's QR code opens a friendly welcome screen asking for their 4-digit PIN, then pairs that device and remembers their dashboard automatically (works on brand-new phones after Supabase loads!).
- Added each child's **scannable pairing QR code** onto their card on the **printed Weekly Fridge Chore Chart (PDF)**—still zero kid codes printed.
- Updated **Share with Kids** with real QR codes and a toggle between **🔒 PIN Pairing Link** (default) and **⚡ Instant Link (No PIN)**.

## v3.2.1 (2026-12-24)
- **QA fix (CD maturity check):** Stored ISO `maturityIso` on new investments and updated **Approvals** to parse legacy `maturityDate` strings properly instead of comparing alphabetically.
- **QA fix (dead code):** Removed unused `simStart`, `simWeekly`, and `simCalc` simulator code from `ParentHub.jsx`.
- **QA fix (interest rate sync):** Synced `rateDraft` automatically when `weeklyInterestRate` updates remotely from Supabase (without interrupting active typing).
- **Quiz attempt tracking:** Recorded each quiz try in `LearningHub` and displayed attempt counts and `In progress` badges in **Parent Hub → Learning**.

## v3.2.0 (2026-12-24)
- Fixed **Weekly Interest Rate** editing so clearing the box doesn't force `0`—you can now type integers or decimals cleanly.
- Replaced the **12-Week Compound Simulator** with **This Week's Payout Preview** showing each child's actual Vault + Goals balance, exact payout, and new total at the current rate.
- Added a dedicated **Learning** tab in **Parent Hub** displaying per-kid reading progress bars, every article's Quick Check quiz question, and pass status/completion dates.
- Updated **Approvals** with a unified 5-category summary strip and added **Matured Investment CDs** ready for payout so everything needing parent approval lives in one place.

## v3.1.0 (2026-12-24)
- Rebranded app to **CHRS** with a custom SVG logo (`ChrsLogo.jsx`), browser favicon (`public/favicon.svg`), and updated `manifest.json`.
- **Hid kids' login codes openly on screen** across Kid/Teen dashboards, Parent Hub Overview, the Kid Code login prompt, Share Modal (added **Show / Hide** toggle), and Family & Settings (masked password input with **Show / Hide** toggle).
- **Redesigned the printed Fridge Chore Chart (PDF)**: removed kid codes, added **CHRS** logo, **Week of** write-in line, per-kid rounded cards, weekly earning potential, frequency pills (`Daily`, `3×/wk`, `Wknd`, `⇄ Turn`), crisp Mon–Sun checkboxes, and a **Bonus / Total Earned** footer line.
- Changed the weekly chore **Times / week** setting from a dropdown to a plain number input (default `1`) across Add Chore, Assign Suggested Chore, and Edit Chore.
- Hardened **Parent Login** PIN unlock (safe string comparison, numeric mobile keypad, and clears remembered kid session/hash on unlock).
- Added explicit `GRANT SELECT, INSERT, UPDATE` to `supabase/schema.sql`.

## v3.0.2 (2026-12-23)
- **QA fix (overwrite guard):** Prevented a device whose initial Supabase pull fails from accidentally overwriting live cloud data on its next local edit.
- **QA fix (new-phone share links):** Direct `#profile=` links (and remembered kid sessions) now jump straight into the kid's dashboard and lock **Parent Hub** as soon as the first Supabase pull finishes.
- **QA fix (SQL idempotency):** Wrapped the `supabase_realtime` publication statement in `supabase/schema.sql` so re-running the script never throws a duplicate error.

## v3.0.1 (2026-12-23)
- Added full support for Supabase's new **publishable keys** (`sb_publishable_...`): the REST client now sends them only in the `apikey` header (keeping `Authorization: Bearer` only for legacy `eyJ...` JWT anon keys).
- Updated Cloud Sync setup text in **Parent Hub** to point to the **Connect** dialog and **Settings → API Keys**.

## v3.0.0 (2026-12-23)
- Connected **Supabase Cloud Sync** (zero-dependency REST API) so chores, balances, goals, and requests stay synced across parent and kid devices automatically (auto-pull on launch/focus + every 15s, debounced auto-push on edits).
- Added **Cloud Sync (Supabase)** card in **Parent Hub → Family & Settings** with live status badge, **Pull Latest**, **Push This Device**, and optional in-browser Project URL / Anon Key setup alongside GitHub Pages Secrets.
- Updated `supabase/schema.sql` to a clean, idempotent `family_ledger_state` JSONB table and wired `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` into `.github/workflows/deploy.yml`.
- Added crisp close (`✕`) buttons to every remaining popup reachable from kids view (**Parent Hub Access**, **Kid Code**, **Photo Proof**, **Return Chore**, **Move to Savings Goal**, and **Notifications**).

## v2.9.0 (2026-12-23)
- Added **Goal Edit & Delete Requests**: kids can tap **Request Edit** or **Request Delete** on any savings goal with an optional note.
- Added **Goal Edit & Delete Requests** to **Parent Hub → Approvals** (approving a deletion automatically refunds any saved balance back to the kid's wallet).

## v2.8.2 (2026-12-23)
- Mobile QA pass for Pixel 10 / Chrome in Kid Mode: restructured the header card with a clean 3-button row (**Profile**, **Theme**, **Cash Out**) and tightened mobile padding/margins.
- Fixed **Earn / Grow / Learn** tab bar sizing, **Tip of the Day** wrapping, and chore card badge overflow on narrow phone screens.
- Added visible close (`✕`) buttons, keyboard-safe modal scrolling, and kid-friendly tap targets across Kid Dashboard modals and Learning Hub.

## v2.8.1 (2026-12-23)
- Hid **Switch Profile**, **Parent Hub**, **Super Admin**, and **Share with Kids** controls from the top bar when in Kid/Teen mode (brand logo is non-clickable in kid mode too).
- Added a subtle PIN-protected **Parent Login** link in the footer so parents can still return to Parent Hub from a kid's device.

## v2.8.0 (2026-12-23)
- Added **Edit Profile** modal to Kid and Teen dashboards to change **Name**, **Age**, and **Avatar** directly (plus an **Edit Profile** shortcut on Parent Hub Overview cards).
- Added persistent kid session: once a kid logs in or opens their profile on a device, that dashboard stays their starting screen on future visits until someone switches profiles or opens **Parent Hub**.
- Protected Parent Hub with the PIN whenever reopening straight into a remembered kid session.

## v2.7.3 (2026-12-13)
- Fixed bug where editing **Monthly Target** (or any child field) redirected back to a previously viewed kid profile because of a lingering `#profile=` URL hash.
- Set **Parent Command Hub** as the default starting page on launch (while keeping `#profile=` share links working for kids).
- Improved **Family & Settings** UX: smooth numeric editing for Monthly Target & Age, synced Family Name/PIN inputs, and 2-step confirmation for **Remove** child and **Start New Month**.

## v2.7.2 (2026-12-13)
- Added field labels (**Plan Name**, **Return Rate (%)**, **Lock-in (Days)**, **Min Deposit ($)**) to the Investment Plans (CDs) form.
- Upgraded the **12-Week Compound Simulator** with editable **Starting Vault ($)** and **Weekly Deposit ($/wk)** inputs plus a clear Put In vs. Free Interest breakdown.
- Clarified **Weekly Vault Interest (HYSA)** vs. **CDs (Locked Term)**, added a live Vault payout preview, and added **Complete & Pay** plus kid name & maturity date to Active Kid Investments.

## v2.7.1 (2026-12-13)
- Added **Assign Suggested Chore** modal: clicking a catalog chore now asks for the monetary value (`$`), frequency, weekly cap, and kid(s) / alternating mode before assigning.
- Fixed duplicate and conflicting single-kid + alternating chore assignments across Custom Chore, Catalog, and Starter Pack actions.
- Hardened stale kid filter/selection guards when kids are added or removed.

## v2.7.0 (2026-12-13)
- Added **Max Completions per Week** setting (e.g. **Up to 3× / wk**) on Weekly chores when creating or editing.
- Tracks weekly progress (`1/3`, `2/3`, `3/3`) on Kid, Teen, and Parent dashboards and locks the chore once the weekly cap is reached until **↻ Reset Weekly**.
- Factored weekly caps into Weekly/Monthly totals and the **Monthly Budget Auto-Pricer**.

## v2.6.0 (2026-12-13)
- Clarified **Weekend** frequency as **1× per weekend** across dropdowns, badges, and monthly math, and added **↻ Reset Weekend**.
- Added **Alternating Chores** (turn-based rotation across kids) with automatic turn passing on reset/re-open, a manual **⇄ Next** button, and **⇄ Your Turn** badges on Kid/Teen dashboards.
- Added **Monthly Budget Auto-Pricer** (`⚖️ Auto-Price`) to calculate chore payouts automatically from chore count, cadence, and your monthly budget.

# Changelog

## [2.5.0] - 2026-12-13
### Improved
- **Compact Grouped Chores UI (`ParentHub.jsx`):** Grouped assigned chores by title, frequency, and reward into compact rows with **Shared (2+ kids)** vs. **Only [Kid]** badges, inline per-kid status/action chips, `+ [Kid]` quick-assign buttons, search, and Scope/Frequency filters.
- **Daily, Weekly & Monthly Monetary Totals:** Added a live 4-card chore value summary (**Daily / day**, **Weekly & Weekend / wk**, **Est. Monthly / mo**, and **One-Time**) on **Chores & Assign** plus per-kid chore run-rates on **Budget & Overview**.
- **Multi-Kid & Collapsible Forms:** Added multi-kid selection when creating custom chores, `+ All` buttons in the 28-chore catalog, and collapsible form/catalog panels so 20+ chores stay easy to scan.

## [2.4.1] - 2026-12-12
### Added & Fixed
- **Edit Chores (`ParentHub.jsx`, `App.jsx`):** Added an **Edit** button on every assigned chore in Parent Hub to update its title, assigned child, reward, frequency, photo proof, and parent approval settings.
- **Unified Dropdowns (`Select.jsx`):** Replaced all native `<select>` elements across the app with a custom `Select` component using an aligned `ChevronDown` caret and consistent focus/padding styling.

## [2.4.0] - 2026-12-12
### Added
- **Kid Chore Suggestions (`KidDashboard.jsx`, `ParentHub.jsx`):** Kids can tap **+ Suggest a Chore** on their Earn tab to pitch a new chore with a suggested payout, frequency, and note.
- **Parent Accept / Decline with Comment:** Suggestions appear in **Parent Hub → Approvals**, where parents can tweak the reward, add an optional comment, and either **Accept & Add Chore** or **Decline** with feedback visible on the child's dashboard.

## [2.3.0] - 2026-12-11
### Added & Reworked
- **Learning Hub Rework (`learningContent.js`, `LearningHub.jsx`):** Rewrote all 15 lessons with memorable story hooks, **"Try This Today"** real-life challenges, 1-question interactive quizzes, a **Lessons Mastered** progress tracker, and embedded 1–5 minute kid-friendly financial literacy videos (with YouTube fallback links).
- **Chore Streaks & Recurring Bulk Reset:** Added `🔥` chore streak badges when chores are approved across cycles, plus 1-click **Reset Daily** and **Reset Weekly** buttons in **Parent Hub → Chores & Assign**.
- **Kid Goals & Transfer Polish:** Kids can now create their own **+ New Goal** cards, click **🎉 Goal Reached! Claim & Celebrate** when a goal hits 100%, cancel pending Cash Out requests, and use `$0.50 / $1.00 / $2.00 / $5.00` quick-transfer buttons.

## [2.2.0] - 2026-12-11
### Added
- **Family Setup Wizard (`SetupWizardModal.jsx`):** Any new family can launch **"New Family? Set Up Your Own Profiles"** from the home screen (or Parent Hub) to configure their family name, custom 4-digit Parent PIN, monthly allowance target, and children in 30 seconds.
- **Family Profile & Security (`ParentHub.jsx`):** Rename your family and change the Parent PIN; once changed from `1234`, the default PIN hint is automatically hidden on the home screen and PIN prompt.
- **Child & Goal Management:** Edit each child's name, age, Kid Code, monthly target, and mode, remove a child, and add or delete Savings Goals per child.
- **Parent Balance Adjustments (`+/- Balance`):** Issue ad-hoc bonuses or deductions with a reason logged directly to the transaction ledger.
- **Monthly Cycle, Family Ledger & JSON Backup:** Added **Start New Month** (resets monthly progress and re-opens approved chores while keeping Vault/balances), a unified **Family Transaction Ledger** in Bank & Interest, and **Export/Import JSON** backup in Family & Settings.

## [2.1.1] - 2026-12-11
### Fixed & Improved
- Added **Assigned Chores by Kid** list in Parent Hub (`Chores & Assign` tab) with kid filter tabs (`All Kids`, `Mark`, `Agata`), status badges, **Re-open**, **Approve**, and **Remove** actions.
- Added live **✓ Assigned** kid badges on every card in the 28-chore catalog plus a clear **Assigning to** selector.
- Added chore status counts (`To Do`, `In Review`, `Paid`) and **Manage Chores →** shortcut on Parent Overview cards.
- Added **Min Amount ($)** input when creating Investment Plans in Bank & Interest.
- Added **Next Tip →** button on Kid Dashboard's Tip of the Day card.
- Fixed Teen Mode auto-split sliders so Spend + Save + Give always sum to 100%, fixed Undo restoring Teen Credit Score, added Vacation Mode & empty-state support to Teen Dashboard, and added Enter-key support in Kid Code and Return Chore modals.

## [2.1.0] - 2026-12-11
### Added
- Restored the **Learning Hub** (`Learn` tab) with 15 financial literacy lessons across 4 categories (*The Basics*, *Banking 101*, *Growth & Business*, *Real World*).
- Restored **22 rotating Money Tips** ("Tip of the Day") on the Kid Dashboard.
- Restored **10 Kid Header Themes** (*Ocean, Sunset, Forest, Berry, Royal, Midnight, Candy, Hero, Gold, Space*) and **53-Emoji Avatar Picker**.
- Restored **The Vault & Fixed-Term Investment Plans** (`Grow` tab) plus **Cash Out / Payout Requests** for kids.
- Restored **Vacation Mode**, **Auto-Approve** chore toggle, and **5-Second Undo** in Parent Hub.
- Added footer version badge (`package.json`) with interactive Changelog modal.
- Reset default starting balances, savings, and chores to a clean `$0.00` slate for testing.

## [2.0.0] - 2026-12-11
### Added
- Modular React + Vite + Tailwind CSS architecture with GitHub Actions auto-deploy for GitHub Pages.
- Kid Mode, Teen Fintech Dark Mode, Parent Hub (PIN 1234), and Super Admin Money Tips CMS.

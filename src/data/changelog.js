export const CHANGELOG = [
  {
    version: '3.12.0',
    date: '2026-12-25',
    changes: [
      'Major Supabase egress reduction (~99%): added lightweight fetchRemoteUpdatedAt() check so background polls only download ~60 bytes unless data actually changed.',
      'Slowed background polling from 15 seconds to 5 minutes (with 30s throttle on tab focus) and switched pushRemoteState to Prefer: return=minimal (0-byte echo).',
      'Compressed uploaded photo proofs to max 480px JPEG (~20-30 KB instead of 2-5 MB raw base64) and automatically cleared proofUrl after approval.',
    ],
  },
  {
    version: '3.11.0',
    date: '2026-12-24',
    changes: [
      'Added Smart Due Reminders in Parent Hub -> Budget & Overview for weekly interest (7+ days) and daily/weekly chore resets with 1-click action buttons.',
      'Upgraded Family Transaction Ledger with kid filter, type filter (incl. Streak Bonus & Quiz), search box, and Export CSV download.',
      'Added Monthly Recap Archive saved automatically on Start New Month and displayed in Past Months Recap cards.',
      'Added direct Move Out button on Kid Savings Goals to transfer funds back to The Vault or Spending Wallet.',
      'Added a subtle Offline / Cloud Sync Paused banner when connectivity drops or sync fails.',
    ],
  },
  {
    version: '3.10.2',
    date: '2026-12-24',
    changes: [
      'Fixed streakRule prop routing: passed streakRule to KidDashboard instead of TeenDashboard so kid chore progress pills always reflect your live Family Streak Bonus Rule.',
      'Improved Streak target and fixed bonus input typing using draft string state so parents can cleanly backspace and enter new numbers.',
      'Added Night Mode overrides for .text-orange-600 and .ring-orange-300.',
    ],
  },
  {
    version: '3.10.1',
    date: '2026-12-24',
    changes: [
      'Fixed blank/unresponsive dropdowns in Parent Hub (Streak Bonus Rule mode selector plus all 4 dropdowns in Deposit to Vault / Open CD for Child) by passing <option> children and onChange={(e) => ...} to the native Select wrapper.',
    ],
  },
  {
    version: '3.10.0',
    date: '2026-12-24',
    changes: [
      'Added Family Streak Bonus Rule in Parent Hub -> Chores & Assign: set one global milestone (default every 5 approvals) and choose Double Reward (+1x) or a Fixed $ Bonus.',
      'Added a 1-click 🔥 toggle on every chore chip to opt specific chores in without cluttering chore forms.',
      'Approving a bonused chore automatically pays the extra reward, logs a separate streak_bonus ledger entry, shows a celebration toast, and supports clean Undo rollback.',
      'Kid chore cards now show live progress pills (e.g. 🔥 3/5 and 🔥 Next = +$X.XX!).',
    ],
  },
  {
    version: '3.9.1',
    date: '2026-12-24',
    changes: [
      'Fixed critical Supabase sync bug where pushTimerRef.current was never reset to null after debounce fired, which stopped silent background pulls after the first local edit.',
      'Completed Night Mode overrides for Learning Hub pastel gradients, ParentHub Edit Plan card (bg-indigo-50/70), assigned chore tint (bg-emerald-50/40), bg-sky-50, and SuperAdmin badge.',
      'Added division-by-zero guards on monthly pacing and goal progress bars across KidDashboard, TeenDashboard, and ParentHub.',
      'Parent CD/Vault form now clears the amount input only when validation succeeds; added bestScore and attempt count tracking to the 15-question Money Quiz.',
      'Added Total Money breakdown (Cash, Vault, Goals, CDs) to TeenDashboard, unique transaction IDs via uid(), and improved narrow-screen grid/label legibility.',
    ],
  },
  {
    version: '3.9.0',
    date: '2026-12-24',
    changes: [
      'Added a dedicated 15-Question Money Quiz tab in the kid view (3 answer options per question, progress bar, instant explanations, missed-question review, and Retake option).',
      'Notifies parents automatically when a child completes the 15-question quiz (badge on Learning tab, dismissible alert on Budget & Overview and Learning, plus ledger entry).',
      'Upgraded the kid hero balance card to prominently display Total Money alongside Wallet, The Vault, Goals, and Deposits (CDs).',
      'Fixed phone Night Mode background staying light by overriding bg-[#FFFDF9], toggling chrs-dark on both <html> and <body>, and giving the Tip of the Day banner an explicit dark gradient.',
    ],
  },
  {
    version: '3.8.0',
    date: '2026-12-24',
    changes: [
      'Fixed Kid & Chrome Night Mode contrast: added color-scheme: dark for native controls and dark-mode overrides for from-amber-50/to-orange-50 Money Tip banner, bg-blue-50, bg-sky-100, bg-purple-50/100, bg-amber-200/70, border-blue-100, border-emerald-100, and brighter link/accent colors.',
      'Added a Parent Hub -> Banking & Interest card to directly move a child Wallet balance to The Vault or open an Investment CD from their Wallet, Vault, or Goal.',
      'Clarified This Week Payout Preview wording to state that Vault interest credits to The Vault while Goal interest compounds directly inside each Goal.',
    ],
  },
  {
    version: '3.7.1',
    date: '2026-12-24',
    changes: [
      'Added inline Edit button for Investment Plans (CDs) in Parent Hub -> Banking & Interest so you can update plan name, return rate, lock-in days, and minimum deposit without deleting and recreating.',
    ],
  },
  {
    version: '3.7.0',
    date: '2026-12-24',
    changes: [
      'Added a Goals balance box and Total Held (Wallet + Vault + Goals + Active CDs) bar to every child card on Parent Hub -> Budget & Overview.',
      'Enabled funding Investment CDs from Spending Wallet, The Vault, OR any Savings Goal (with principal + interest returning right back to that same goal or Vault on maturity/early withdrawal).',
      'Fixed Supabase sync race condition by skipping background silent pulls while a local debounced push is pending.',
    ],
  },
  {
    version: '3.6.0',
    date: '2026-12-24',
    changes: [
      'Completely redesigned the printed PDF (PrintableChart.jsx) with print-safe inline styling that looks crisp even when printing from Night Mode.',
      'Added a top emerald-to-indigo gradient bar, clean Week Of write-in box, 4 colored-top KPI estimate cards, soft pastel per-kid header bands, framed scannable pairing QR codes, spaced Mon-Sun checkboxes, Bonus/Total box, and 3 styled Mini Money Lessons cards.',
    ],
  },
  {
    version: '3.5.1',
    date: '2026-12-24',
    changes: [
      'Fixed Night Mode bug where only the header and footer turned dark: applied the chrs-dark class to both the root app container and document.body.',
    ],
  },
  {
    version: '3.5.0',
    date: '2026-12-24',
    changes: [
      'Fixed printing bug: wrapped the interactive app container in no-print so Parent Command Hub, Vacation Mode, gear icon, Print button, pills, and tabs never appear in the PDF.',
      'Rebuilt the printed PDF into a compact 1-page numbers-first sheet (Chore HQ & Cash Command) with estimates strip, per-kid Wallet/Vault/Est. Weekly/Est. Monthly/Goal stats, scannable pairing QR codes, and zero kid codes.',
      'Added 3 bite-sized Mini Money Lessons at the bottom of the PDF.',
    ],
  },
  {
    version: '3.4.1',
    date: '2026-12-24',
    changes: [
      'QA fix: added Night Mode contrast overrides for .bg-slate-200, .bg-indigo-100, .bg-emerald-100, .bg-amber-100, .bg-rose-100, .bg-orange-100, and .bg-white/90/.bg-white/80.',
      'QA fix: stopped incrementing quiz attempt counts when kids revisit an already-passed Learning Hub lesson.',
      'QA fix: divided alternating chore rewards evenly across rotating kids in the printed PDF Weekly Potential total.',
    ],
  },
  {
    version: '3.4.0',
    date: '2026-12-24',
    changes: [
      'Added a playful Day / Night (Sun & Moon) dark mode toggle pill in the top bar for both kids and parents, saved per device.',
      'Styled cozy Night Mode across all cards, inputs, modals, and tabs while keeping kid gradients bright, QR codes scannable on white, and printed PDF charts crisp black-on-white.',
    ],
  },
  {
    version: '3.3.0',
    date: '2026-12-24',
    changes: [
      'Replaced placeholder QR pattern with real, scannable QR codes (qrcode library) for instant scanning on phones and crisp printing.',
      'Added PIN-protected Device Pairing links (#pair=<id>): scanning a kid QR code asks for their 4-digit PIN before pairing and remembering that device.',
      'Added each kid scannable pairing QR code right onto their printed Weekly Fridge Chore Chart (PDF) with zero codes printed.',
      'Updated Share with Kids modal with real QR codes and a toggle between PIN Pairing Link (default) and Instant Link (no PIN).',
    ],
  },
  {
    version: '3.2.1',
    date: '2026-12-24',
    changes: [
      'QA fix: saved ISO maturityIso on new CDs and updated Approvals maturity check to parse dates properly (fixing US-locale string comparison bug).',
      'QA fix: removed unused simStart, simWeekly, and simCalc simulator code from ParentHub.',
      'QA fix: synced Weekly Interest Rate draft field when updated remotely via Supabase (without interrupting typing).',
      'Added quiz attempt tracking in Learning Hub and displayed try counts + In progress status in Parent Hub -> Learning.',
    ],
  },
  {
    version: '3.2.0',
    date: '2026-12-24',
    changes: [
      'Fixed Weekly Interest Rate input so deleting the value no longer snaps to 0 and integers/decimals can be typed freely.',
      'Replaced the 12-Week Compound Simulator with This Week Payout Preview showing each kid exact real interest payout right now.',
      'Added a dedicated Learning tab in Parent Hub showing per-kid article completion, progress bars, quiz questions, and pass dates.',
      'Expanded Approvals to include a 5-tile summary strip and Matured Investment CDs ready for payout alongside chores, cash outs, chore ideas, and goal requests.',
    ],
  },
  {
    version: '3.1.0',
    date: '2026-12-24',
    changes: [
      'Rebranded app to CHRS with a custom geometric SVG logo and matching favicon/manifest.',
      'Hid kids login codes across the app (Kid/Teen dashboards, Parent Hub overview, Kid Code prompt, Share modal with Show/Hide toggle, and Family & Settings password input).',
      'Redesigned the printed Weekly Fridge Chore Chart (PDF) with CHRS logo, Week of line, per-kid rounded cards, weekly earning potential, frequency pills, crisp M-S checkboxes, bonus/total line, and zero kid codes.',
      'Changed weekly chore max completions from a dropdown to a plain number input (default 1) in Add Chore, Assign Suggested Chore, and Edit Chore.',
      'Hardened Parent Login PIN unlock (safe string compare, numeric mobile keypad, and clears kid session/hash on unlock).',
      'Added explicit GRANT SELECT, INSERT, UPDATE statement to supabase/schema.sql.',
    ],
  },
  {
    version: '3.0.2',
    date: '2026-12-23',
    changes: [
      'QA fix: prevented a device with a failed initial Supabase pull from accidentally overwriting live cloud data.',
      'QA fix: direct #profile= share links opened on a brand-new phone now automatically jump into the kid dashboard (and lock Parent Hub) as soon as Supabase loads.',
      'QA fix: made supabase/schema.sql 100% idempotent if re-run in the SQL Editor.',
    ],
  },
  {
    version: '3.0.1',
    date: '2026-12-23',
    changes: [
      'Added full support for Supabase new publishable keys (sb_publishable_...): only sends Authorization: Bearer for legacy JWT anon keys.',
      'Updated Cloud Sync setup copy to reference the Connect dialog and Settings → API Keys.',
    ],
  },
  {
    version: '3.0.0',
    date: '2026-12-23',
    changes: [
      'Connected Supabase Cloud Sync (zero-dependency REST API) so chores, balances, goals, and requests stay synced across parent and kid devices automatically.',
      'Added Cloud Sync (Supabase) card in Parent Hub → Family & Settings with live status, Pull Latest, Push This Device, and optional in-browser key setup alongside GitHub Pages Secrets.',
      'Updated supabase/schema.sql to a single-row JSONB table (family_ledger_state) and wired GitHub Pages workflow secrets.',
      'Added crisp close (X) buttons to all remaining popups reachable from kids view (PIN, Kid Code, Photo Proof, Redo, Savings Transfer, and Notifications).',
    ],
  },
  {
    version: '2.9.0',
    date: '2026-12-23',
    changes: [
      'Added Goal Edit & Delete Requests: kids can tap Request Edit or Request Delete on any savings goal with an optional note.',
      'Added Goal Edit & Delete Requests review section to Parent Hub Approvals tab (approving a delete automatically refunds any saved amount back to the kid wallet).',
    ],
  },
  {
    version: '2.8.2',
    date: '2026-12-23',
    changes: [
      'Mobile QA pass for Pixel 10 / Chrome in Kid Mode: restructured the header card with a clean 3-button row (Profile, Theme, Cash Out) and tightened mobile padding/margins.',
      'Fixed Earn / Grow / Learn tab sizing, Tip of the Day wrapping, and chore card badge overflow on narrow screens.',
      'Added visible close (X) buttons, keyboard-safe scrolling, and larger tap targets (44px avatar grid, 38-42px buttons) across Kid Dashboard modals and Learning Hub.',
    ],
  },
  {
    version: '2.8.1',
    date: '2026-12-23',
    changes: [
      'Hid Switch Profile, Parent Hub, Super Admin, and Share with Kids controls from the top bar when in Kid/Teen mode (and made the brand logo non-clickable in kid mode).',
      'Added a subtle PIN-protected Parent Login link in the footer so parents can still unlock Parent Hub from a kid device.',
    ],
  },
  {
    version: '2.8.0',
    date: '2026-12-23',
    changes: [
      'Added Edit Profile modal to Kid and Teen dashboards so kids or parents can edit Name, Age, and Avatar directly (plus an Edit Profile shortcut on Parent Hub Overview cards).',
      'Added persistent kid login session: once a kid opens or logs into their profile on a device, that dashboard stays their default starting screen until someone switches profiles or opens Parent Hub.',
      'When reopening into a remembered kid session, Parent Hub requires the 4-digit PIN so kids stay on their own dashboard.',
    ],
  },
  {
    version: '2.7.3',
    date: '2026-12-13',
    changes: [
      'Fixed bug where editing Monthly Target (or any child setting) redirected back to a previously viewed kid profile due to lingering URL hash.',
      'Set Parent Hub as the default starting page on launch (while keeping #profile= share links working for kids).',
      'Improved Family & Settings UX: smooth numeric typing for Monthly Target and Age, synced Family Name/PIN inputs, and 2-step confirmation for Remove Child and Start New Month.',
    ],
  },
  {
    version: '2.7.2',
    date: '2026-12-13',
    changes: [
      'Added explicit field labels (Plan Name, Return Rate %, Lock-in Days, Min Deposit $) to the Investment Plans (CDs) form.',
      'Upgraded the 12-Week Compound Simulator with editable Starting Vault and Weekly Deposit inputs plus a clear Put In vs. Free Interest breakdown.',
      'Clarified Weekly Vault Interest (liquid HYSA) vs. CDs (fixed-term lock), added live Vault payout preview, and added Complete & Pay + kid/maturity details to Active Kid Investments.',
    ],
  },
  {
    version: '2.7.1',
    date: '2026-12-13',
    changes: [
      'Added Assign Suggested Chore modal so picking a catalog chore asks for the monetary value ($), frequency, weekly cap, and kids/rotation mode before assigning.',
      'Fixed duplicate and conflicting single-kid + alternating chore assignments across Custom Chore, Catalog, and Starter Pack actions.',
      'Hardened stale kid filter/selection guards when kids are added or removed.',
    ],
  },
  {
    version: '2.7.0',
    date: '2026-12-13',
    changes: [
      'Added Max Completions per Week setting (e.g. Up to 3x / wk) on Weekly chores when creating or editing.',
      'Tracks weekly completion progress (e.g. 1/3, 2/3, 3/3) on Kid, Teen, and Parent dashboards and locks the chore once the weekly cap is reached until Reset Weekly.',
      'Factored weekly completion caps into Weekly/Monthly totals and the Monthly Budget Auto-Pricer.',
    ],
  },
  {
    version: '2.6.0',
    date: '2026-12-13',
    changes: [
      'Clarified Weekend frequency as 1x per weekend across dropdowns, badges, and monthly math, and added Reset Weekend.',
      'Added Alternating Chores (turn-based rotation across kids) with automatic turn passing on reset/re-open and a manual Next Turn button.',
      'Added Monthly Budget Auto-Pricer to automatically calculate chore payouts based on chore count, cadence, and target monthly budget.',
    ],
  },
  {
    version: '2.5.0',
    date: '2026-12-13',
    changes: [
      'Redesigned Parent Hub Chores & Assign into a compact grouped view showing Shared (2+ kids) vs. Single Kid assignments at a glance.',
      'Added live Daily, Weekly & Weekend, and Estimated Monthly chore value totals (per kid and family-wide) plus Overview run-rates.',
      'Added multi-kid assignment toggles, "+ All" catalog quick-assign, search, and Scope/Frequency filters.',
    ],
  },
  {
    version: '2.4.1',
    date: '2026-12-12',
    changes: [
      'Added Edit Chore modal in Parent Hub to update title, assigned child, reward, frequency, photo proof, and approval settings.',
      'Replaced all native browser select dropdowns across the app with a unified Select component featuring a properly aligned chevron caret.',
    ],
  },
  {
    version: '2.4.0',
    date: '2026-12-12',
    changes: [
      'Added Kid Chore Suggestions: kids can propose new chores with a suggested reward, frequency, and note from their dashboard.',
      'Added Parent Hub review for Chore Suggestions on the Approvals tab: parents can adjust the reward, add a comment, and Accept & Add Chore or Decline.',
      'Kids see live status updates (Pending, Accepted, Declined) and parent comments on their suggested chores.',
    ],
  },
  {
    version: '2.3.0',
    date: '2026-12-11',
    changes: [
      'Reworked all 15 Learning Hub lessons with memorable story hooks, "Try This Today" challenges, 1-question quizzes, mastery tracking, and embedded short kid-friendly videos.',
      'Added Chore Streaks (🔥) and 1-click Reset Daily / Reset Weekly recurring chore buttons in Parent Hub.',
      'Added Kid-side "+ New Goal" creation, "Claim & Celebrate" goal completion, Cash Out cancellation, and $0.50–$5.00 quick transfer buttons.',
    ],
  },
  {
    version: '2.2.0',
    date: '2026-12-11',
    changes: [
      'Added 30-second Family Setup Wizard ("New Family? Set Up Your Own Profiles") for first-time households.',
      'Added Family Profile & Security settings in Parent Hub to rename the family and customize the 4-digit Parent PIN (hides default PIN hint once changed).',
      'Added full kid profile management: edit name, age, Kid Code, monthly target, mode, and savings goals, or remove a child.',
      'Added +/- Balance Adjustment modal (bonuses & deductions), Start New Month reset, Family Transaction Ledger, and JSON Export/Import backup.',
    ],
  },
  {
    version: '2.1.1',
    date: '2026-12-11',
    changes: [
      'Added Assigned Chores by Kid view in Parent Hub with kid filters, Re-open, Approve, and Remove actions.',
      'Added live assignment badges on Chore Catalog cards and "Assigning to" kid selector.',
      'Added per-kid chore status summary and "Manage Chores" shortcut on Parent Overview.',
      'Added Min Amount ($) input for Investment Plans, "Next Tip" button, and Teen Vacation Mode / 100% split fixes.',
    ],
  },
  {
    version: '2.1.0',
    date: '2026-12-11',
    changes: [
      'Restored Learning Hub (15 interactive money lessons) and 22 rotating Tip of the Day cards.',
      'Restored 10 Kid Themes, 53-Emoji Avatar Picker, The Vault, and Fixed-Term Investment Plans.',
      'Restored Cash Out requests, Vacation Mode, Auto-Approve toggle, and 5-second Undo.',
      'Reset default balances and chores to a clean $0.00 starting slate.',
    ],
  },
  {
    version: '2.0.0',
    date: '2026-12-11',
    changes: [
      'Rebuilt as a modular React + Vite + Tailwind app with GitHub Pages auto-deploy.',
      'Added Teen Fintech Dark Mode, 0% micro-loans, and Family Credit Score.',
      'Added $20/mo chore catalog, photo proof, and 2% weekly compound interest engine.',
    ],
  },
];

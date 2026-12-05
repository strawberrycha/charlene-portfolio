# StrawberryCha portfolio project audit

Review draft · 5 December 2026

This audit uses source code, repository documentation, and public landing-page checks where available. Coursework context comes from the supplied notes. Screenshot plans describe a later capture pass using isolated sessions and synthetic data. A documented deployment does not establish production use or adoption.

## Proposed portfolio order

Each criterion is scored from 1 (limited or unverified) to 5 (strong evidence). The six scores have equal weight. The totals are editorial judgments about portfolio presentation. Relevance includes both IT and data analytics. The four exercises form the final group, with the two closely related Python variants adjacent.

| Rank | Project | Scope and depth | Complexity | Completeness and polish | Real-world context | Deployment | IT and analytics relevance | Total / 30 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Career Compass | 5 | 5 | 4 | 5 | 5 | 5 | 29 |
| 2 | PawfectMatch | 5 | 5 | 4 | 3 | 4 | 4 | 25 |
| 3 | StrawberryCha Portfolio | 4 | 4 | 5 | 3 | 5 | 3 | 24 |
| 4 | Tidyberrie | 4 | 5 | 4 | 4 | 1 | 4 | 22 |
| 5 | FastPOS | 4 | 4 | 4 | 3 | 1 | 5 | 21 |
| 6 | SynTrack | 4 | 3 | 3 | 5 | 1 | 4 | 20 |
| 7 | BlossomPOS | 4 | 3 | 4 | 3 | 1 | 4 | 19 |
| 8 | Inventory Management System | 3 | 3 | 4 | 3 | 1 | 4 | 18 |
| 9 | CLI E-Wallet | 3 | 3 | 4 | 3 | 1 | 3 | 17 |
| 10 | Coursework exercises · Event Orchestrator | 2 | 4 | 3 | 2 | 1 | 4 | 16 |
| 11 | Coursework exercises · High Precision Event Orchestrator | 2 | 4 | 3 | 2 | 1 | 4 | 16 |
| 12 | Coursework exercises · Chaos Pendulum | 2 | 3 | 4 | 2 | 1 | 3 | 15 |
| 13 | Coursework exercises · Interactive Tip Calculator | 1 | 2 | 3 | 2 | 1 | 2 | 11 |

## Capture conventions

Use 1440 × 900 at 2× for desktop web, 390 × 844 at 2× for mobile web, and native portrait resolution for Android. Use a consistent 1440 × 900 capture area and terminal text size for console projects. Save optimized WebP images with descriptive numbered filenames under `assets/projects/<project-slug>/`. Capture functional screens in a fresh browser profile, a clean Android session, or a fresh local terminal. Use new dummy records for all workflows. For SynTrack and PawfectMatch, use an isolated demo instance for any screen showing records. Exclude credentials, real names, contact details, payment identifiers, and personal information from all images. If a screen cannot be reached with a clean setup, request that screen from the project owner.

## PawfectMatch

- **Platform and views** — Web · desktop and mobile. The frontend has responsive navigation and layouts.
- **Tech stack** — HTML, CSS, JavaScript, Node.js, Express, MongoDB, Mongoose, bcryptjs, JSON Web Tokens, and Multer.
- **Summary** — A full-stack pet matchmaking app with pet profiles, favorites, and match requests.
- **Challenge** — Pet owners need a way to browse suitable companions and track requests across separate pet profiles.
- **Solution** — Owners manage profiles, browse pets, save favorites, and send or respond to match requests.
- **How it works**
  1. Sign in and add a pet profile.
  2. Browse profiles and save pets to a favorites list.
  3. Send a match request and review sent or received requests.
  4. Accept or decline an incoming request.
- **My role** — Project Manager and GitHub Manager, as credited in the team README.
- **Context** — BSIT coursework · First year, second semester · Web Systems and Development · Group project.
- **Architecture** — Responsive browser frontend calls Express endpoints backed by MongoDB models, with browser storage supporting session and UI state.
- **System view** — Pet profile and browse screens → Express routes → user, pet, favorite, and match-request models → MongoDB.
- **Live URL** — The README documents [a Render deployment](https://pawfectmatch-y2ol.onrender.com/), whose landing page responded during the audit. Portfolio CTA status remains a **hidden placeholder** pending approval for visitor use.
- **Screenshot plan** — `pawfectmatch` · 01 Home, 02 Browse Pets, 03 pet profile, 04 My Pets, 05 match requests. Verify desktop and phone layouts. Create fictional owners and pets with reusable demo images in an isolated local app and database. Use the public landing page only if it contains no personal data.

## StrawberryCha Portfolio

- **Platform and views** — Web · desktop and mobile.
- **Tech stack** — HTML, CSS, JavaScript, React, Vite, Tailwind CSS, Framer Motion, GSAP, Three.js, and Lucide. The current build and source take precedence over the README's original static-only description.
- **Summary** — A responsive portfolio presenting projects, technical skills, and a résumé in one site.
- **Challenge** — Visitors need to scan work quickly and open supporting details across device sizes and input methods.
- **Solution** — A section-based site combines responsive navigation, multiple project views, and detailed case-study modals.
- **How it works**
  1. Enter through Home and navigate with the section menu.
  2. Browse Showcase, Bento Grid, or Hover Index.
  3. Open a project and inspect its gallery and case study.
  4. Explore the Tech Stack or open the résumé.
- **My role** — Portfolio owner.
- **Context** — Personal portfolio for presenting IT projects, skills, and experience.
- **Architecture** — Static HTML, CSS, and JavaScript with Vite-built interactive modules served on Vercel.
- **System view** — Static page shell → section navigation and theme modules → interactive project gallery and Tech Stack.
- **Live URL** — [StrawberryCha Portfolio](https://strawberrycha.vercel.app/). The site responded during the audit.
- **Screenshot plan** — `strawberrycha-portfolio` · 01 Home composition, 02 About layout, 03 Projects Showcase, 04 alternate project layout, 05 Tech Stack. Capture desktop and phone where the view exists. Use a temporary isolated preview to mask or replace real names, portrait imagery, contact details, and résumé data wherever visible.

## Tidyberrie

- **Platform and views** — Android · mobile portrait. The browser development environment supports testing the mobile UI.
- **Tech stack** — React, TypeScript, Capacitor for Android, Vite, Tailwind CSS, React Router, Dexie and IndexedDB, Zod, date-fns, rrule, and Capacitor Local Notifications.
- **Summary** — A personal organizer with a home dashboard, tasks, reminders, and backup controls.
- **Challenge** — Tasks and reminders need a common place to review and maintain them on a phone.
- **Solution** — A mobile dashboard and task organizer use local storage, task categories, recurring-task logic, and reminder settings.
- **How it works**
  1. Open Home to review task status.
  2. Create or organize tasks in the Tasks area.
  3. Set dates or recurrence and review reminders.
  4. Use Backup and Restore to manage a local backup.
- **My role** — Personal project owner. Confirm the preferred implementation credit before publishing.
- **Context** — Personal Android project with no live site and no APK.
- **Architecture** — Capacitor hosts a React and TypeScript UI with a Dexie-managed IndexedDB store and native Android notification integration.
- **System view** — Mobile tabs → task and reminder services → local IndexedDB and Android notification scheduling.
- **Live URL** — None.
- **Screenshot plan** — `tidyberrie` · 01 Home, 02 Tasks, 03 task create/edit with a fictional task, 04 Reminders inbox or settings, 05 Backup and Restore settings with filenames and device details excluded. Use Android portrait where a runnable device or emulator is available. If unavailable, request these exact five portrait screens. Calendar, Budget, and Schedules are excluded from the capture plan because the current normal feature configuration gates them.

## FastPOS

- **Platform and views** — Web · desktop. The checkout uses a side-by-side layout and the source does not establish a dedicated phone view.
- **Tech stack** — HTML, CSS, vanilla JavaScript, browser localStorage, and browser printing.
- **Summary** — A local point-of-sale app that turns completed orders into sales metrics and next-day demand estimates.
- **Challenge** — A cashier needs to manage the catalog and checkout while retaining useful information about sales and product demand.
- **Solution** — Checkout, product management, order history, and browser-side analytics share the same local transaction records.
- **How it works**
  1. Add catalog products to an order.
  2. Complete a simulated payment and generate a receipt.
  3. Review order history, category sales, and top products.
  4. Review product-level next-day forecasts calculated by linear regression.
- **My role** — Coursework contributor. Exact responsibilities need confirmation.
- **Context** — BSIT coursework · Event-Driven Programming.
- **Architecture** — Static browser app with separate files for checkout, storage, analytics, and receipt printing.
- **System view** — Cashier events → locally stored orders → real-time sales summaries and next-day demand forecasts.
- **Live URL** — None verified.
- **Screenshot plan** — `fastpos` · 01 Menu with populated order, 02 payment or receipt, 03 Products, 04 Order History, 05 Sales Analytics and Predictions. Use desktop in a fresh local profile. Generate fictional orders and use dated synthetic history if needed to exercise the forecast.

## SynTrack

- **Platform and views** — Web prototype · desktop for portfolio capture.
- **Tech stack** — HTML, CSS, JavaScript, Bootstrap 5, Bootstrap Icons, Chart.js, and browser localStorage for preferences.
- **Summary** — A role-based prototype for Bicol University Polangui College Student Council financial tracking and payment management.
- **Challenge** — Students and council officers need separate views of fee status, merchandise, concerns, and reporting.
- **Solution** — Static role-specific screens demonstrate the student, treasurer, business manager, and administrator workflows with scripted prototype data.
- **How it works**
  1. Choose a demo role through the prototype entry point.
  2. Review that role's dashboard and sidebar modules.
  3. Open fee, merchandise, concern, or account-management screens.
  4. Inspect the reporting views and sample charts.
- **My role** — Group contributor and repository contact for significant revisions, as documented in the README. Confirm the formal role and owned deliverables.
- **Context** — BSIT coursework · System Integration and Architecture.
- **Architecture** — Static role-specific pages share scripts, prototype data, styles, and chart rendering.
- **System view** — Role entry → student and council modules → scripted records and Chart.js reporting.
- **Live URL** — None found in the supplied repository or README.
- **Screenshot plan** — `syntrack` · 01 Student Dashboard, 02 CSC Fee view, 03 Treasurer Dashboard, 04 Treasurer Reports, 05 either Merchandise or Admin User Management. Serve only the prototype in a fresh desktop browser. Replace record names, identifiers, and payment details with synthetic values in the isolated capture session.

## BlossomPOS

- **Platform and views** — Web · desktop.
- **Tech stack** — HTML, CSS, vanilla JavaScript, browser localStorage, and browser printing.
- **Summary** — A browser-based cashier and stock-tracking app with receipts and moving-average restock suggestions.
- **Challenge** — A cashier needs to process orders and see when items may need replenishment.
- **Solution** — The app links cart and payment handling to transaction history, stock deductions, and a sales dashboard.
- **How it works**
  1. Find a product and add quantities to the cart.
  2. Confirm a simulated cash sale and view or print the receipt.
  3. Manage the catalog and review recorded transactions.
  4. Review estimated weekly demand and reorder suggestions based on recent sales history.
- **My role** — Coursework contributor. Exact responsibilities need confirmation.
- **Context** — BSIT coursework · Event-Driven Programming.
- **Architecture** — Static browser app with separate product, cart, storage, prediction, and receipt modules.
- **System view** — Checkout events → stock and transaction records in localStorage → receipts and moving-average restock estimates.
- **Live URL** — None verified.
- **Screenshot plan** — `blossompos` · 01 Cashier with a filled cart, 02 completed receipt, 03 Product Management, 04 Dashboard with sales and reorder suggestions. Run locally in a clean profile with fictional products and transactions. Use enough synthetic history to show the sales-based estimate rather than the no-history baseline.

## Inventory Management System

- **Platform and views** — C# console · terminal.
- **Tech stack** — C#, .NET Framework 4.8, and the .NET console and collections libraries.
- **Summary** — A menu-driven inventory tool for products, suppliers, stock movements, and valuation.
- **Challenge** — Related product, stock, and supplier records need consistent updates and a way to review low stock and value.
- **Solution** — Separate inventory and transaction services manage records, validate inputs, and display stock reports.
- **How it works**
  1. Add categories and suppliers, then create products.
  2. Search, update, or list products.
  3. Restock or deduct quantities and record movements.
  4. Review the transaction history, low-stock list, and total inventory value.
- **My role** — Coursework contributor. Exact responsibilities need confirmation.
- **Context** — BSIT coursework · Internet Technologies subject requirement.
- **Architecture** — A .NET console menu calls inventory and transaction services backed by in-memory collections.
- **System view** — Terminal forms → validation and service methods → product and stock records → reports.
- **Live URL** — None.
- **Screenshot plan** — `inventory-management-system` · 01 product catalog with synthetic suppliers and quantities, 02 stock movement history, 03 low-stock or valuation view. Run in a clean Windows terminal session with consistent type size and no personal paths visible.

## CLI E-Wallet

- **Platform and views** — C# console · terminal.
- **Tech stack** — C#, .NET Framework 4.7.2, and the .NET console and collections libraries.
- **Summary** — A terminal-based wallet simulation with account types, cash-in and cash-out, transfers, and transaction history.
- **Challenge** — A wallet workflow needs to keep a usable account balance and transaction history while validating inputs.
- **Solution** — Account and transaction classes support menu-driven operations with MPIN and OTP checks on applicable flows.
- **How it works**
  1. Create a sample account and sign in.
  2. Use the wallet menu to simulate a cash-in, cash-out, or transfer.
  3. Complete the applicable verification prompt.
  4. Review the updated balance and transaction history.
- **My role** — Coursework contributor. Exact responsibilities need confirmation.
- **Context** — BSIT coursework · Internet Technology elective (ITELECT3 InTech).
- **Architecture** — A .NET console menu drives wallet account types, operations, validators, and per-account history held in memory.
- **System view** — Menus → wallet and account classes → validation and simulated balance changes → transaction history.
- **Live URL** — None.
- **Screenshot plan** — `cli-e-wallet` · 01 signed-in wallet menu with dummy balance, 02 completed simulated operation, 03 transaction history. Use a fresh Windows terminal session. Crop credential prompts and exclude MPINs, OTPs, phone numbers, payment references, and personal details, even when used for the demo.

## Coursework exercises

Use compact case studies and two or three representative states per exercise. Both Python folders implement closely related event orchestrators. The source comparison shows shared event bus, queue, workers, state, and configuration. The examined differences in the main loop, timer file, and dashboard are formatting or structural cleanup rather than evidence of a separate timing technique.

### Event Orchestrator

- **Platform and views** — Python console · terminal.
- **Tech stack** — Python, threading, `queue.PriorityQueue`, Rich, keyboard, and `time.perf_counter`.
- **Summary** — A terminal dashboard demonstrating prioritized keyboard events, threaded workers, and timers.
- **Challenge** — Hotkeys, scheduled work, and worker activity need to run together while the display shows current state.
- **Solution** — An event bus submits priority entries and a main loop dispatches them while a Rich dashboard refreshes shared metrics.
- **How it works**
  1. Launch the engine to start its dashboard and timers.
  2. Trigger a worker, heavy-task, or log event with a demo hotkey.
  3. View queue size, workers, and recent events in the terminal.
  4. Trigger the shutdown event.
- **My role** — Coursework contributor. Exact responsibilities need confirmation.
- **Context** — BSIT coursework · Event-Driven Programming.
- **Architecture** — Separate Python modules coordinate priority dispatch, threaded workers and timers, synchronized shared state, and Rich rendering.
- **System view** — Hotkeys → priority queue → event callbacks → shared metrics → live terminal dashboard.
- **Live URL** — None.
- **Screenshot plan** — `event-orchestrator` · 01 dashboard with timers running, 02 active worker or heavy-task event with recent logs. Capture the real Rich terminal during a short local run with only demo events.

### High Precision Event Orchestrator

- **Platform and views** — Python console · terminal.
- **Tech stack** — Python, threading, `queue.PriorityQueue`, Rich, keyboard, and `time.perf_counter`.
- **Summary** — A related terminal exercise showing timer scheduling, queued event dispatch, and worker activity.
- **Challenge** — The exercise needs to make timer and worker behavior visible as keyboard events are processed.
- **Solution** — The engine reports heartbeat, decay timer, workers, queue size, and recent events in a live terminal view.
- **How it works**
  1. Start the engine and watch the heartbeat and decay timer.
  2. Submit sample keyboard events to the priority queue.
  3. Inspect the worker status and event log as the queue drains.
  4. Stop the run with the shutdown event.
- **My role** — Coursework contributor. Confirm the preferred credit and project label.
- **Context** — BSIT coursework · Event-Driven Programming.
- **Architecture** — A multi-module Python console engine coordinates timers, priority dispatch, workers, and a live dashboard.
- **System view** — Timer loops and keyboard events → shared engine state → Rich dashboard with worker and queue metrics.
- **Live URL** — None.
- **Screenshot plan** — `high-precision-event-orchestrator` · 01 dashboard during a decay or heartbeat sequence, 02 recent events after a manual log and worker action. Use its own terminal run. The screenshots illustrate the module focus within the same exercise family.

### Chaos Pendulum

- **Platform and views** — Web · desktop. Interaction is wired to mouse drag and wheel input.
- **Tech stack** — HTML, CSS, JavaScript, Canvas 2D, CustomEvent, and requestAnimationFrame.
- **Summary** — An interactive pendulum simulation with adjustable gravity and collision effects.
- **Challenge** — The simulation needs to handle continuous animation, manual input, and collision feedback independently.
- **Solution** — A physics engine calculates motion, a renderer draws each frame, and a collision event triggers visual effects.
- **How it works**
  1. Open the canvas and let the pendulum settle into motion.
  2. Drag a node or use the wheel to change gravity.
  3. Observe motion and collision effects as the renderer updates.
- **My role** — Coursework contributor. Exact responsibilities need confirmation.
- **Context** — BSIT coursework · Event-Driven Programming.
- **Architecture** — Separate physics, input, rendering, and particle components run in the browser.
- **System view** — Mouse and wheel input → physics update → Canvas frame → collision events and particle effects.
- **Live URL** — None.
- **Screenshot plan** — `chaos-pendulum` · 01 initial simulation with its controls, 02 live simulation after a gravity change or during a collision. Capture actual frames from the desktop browser.

### Interactive Tip Calculator

- **Platform and views** — Web · desktop and mobile. The stylesheet includes a narrow-width layout.
- **Tech stack** — HTML, CSS, vanilla JavaScript, and Intl.NumberFormat.
- **Summary** — A browser exercise that calculates tips and totals in Philippine pesos from a bill amount.
- **Challenge** — Users need immediate feedback for both valid bills and invalid input.
- **Solution** — Button, keyboard, and blur handlers validate and format the bill and display the calculated total.
- **How it works**
  1. Enter a fictional bill amount.
  2. Choose a percentage or press Enter to apply the default percentage.
  3. Read the formatted bill, tip, and total or correct the input if prompted.
- **My role** — Coursework contributor. Exact responsibilities need confirmation.
- **Context** — BSIT coursework · Event-Driven Programming.
- **Architecture** — One browser page binds form events to parsing, calculation, formatting, and result updates.
- **System view** — Bill field and percentage controls → validation and arithmetic → formatted result or error state.
- **Live URL** — None.
- **Screenshot plan** — `interactive-tip-calculator` · 01 successful calculation with a sample bill, 02 invalid-input state. Capture desktop and phone for each responsive state.

## Needs my confirmation

- Approve the editorial ranking and copy before capture or portfolio changes.
- Confirm exact role titles and owned deliverables for CLI E-Wallet, Inventory Management System, SynTrack, BlossomPOS, FastPOS, and the four exercises. Confirm the preferred credit line for Tidyberrie and the portfolio if it should go beyond ownership.
- Confirm the intended SynTrack public prototype URL if one exists outside the supplied repository. Confirm any public FastPOS or BlossomPOS URL before adding a live action.
- Confirm whether the documented PawfectMatch deployment is the public destination you want to use later. The audit only checked its landing page, and the visitor CTA remains a placeholder pending approval.
- Confirm whether the two closely related Python variants should retain separate exercise cards or share one card in the final portfolio.
- Confirm Android capture access for Tidyberrie. If an emulator or runnable device is unavailable, provide the five portrait screens listed in its plan.

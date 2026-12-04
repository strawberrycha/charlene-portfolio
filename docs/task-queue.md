# Portfolio master queue

Brief: `e637bd98-740b-49fb-8607-27b95521a90b/Pasted text.txt`.

| Task | Status | Work and exact next step |
| --- | --- | --- |
| 0. Pre-check | done | Chrome passed in both themes on desktop and mobile. Verified the Home beam, six labeled cores, slow and fast scrolls, fade-out and re-entry, nav jumps and the Resume boundary. No runtime changes needed. |
| 1. ID card 1R | done | Ported the actual Lanyard.tsx solver, fabric, hardware, materials and flip. The original HTML face generated local theme/size textures and remains the reduced-motion and unavailable-WebGL fallback. Adapted face ratio, touch and keyboard only. Chrome passed at 1366 × 768, 1920 × 1080 and 390 × 844 in both tested themes, including real emulated raycast taps, a vertical swipe starting on the card, Enter/Space, reduced motion and reflow. Deployed as `38455fb`; Vercel returned HTTP 200 for the WebGL bundle and the tested light phone texture. |
| 2. Tech Stack 2R | done | Port and mobile filter strip passed the production Chrome checks at 1366 px dark and light, 390 px dark, and 320 px light with reduced motion. The mobile strip scrolls horizontally by requirement. Proceed to Projects. |
| 3. Separator 1B | done | The requested two-line Home boundary and one-line later boundaries were already deployed as `e94137f`. |
| 4. Projects | done | Ported ProjectsSection.tsx and ProjectModal.tsx. Verified 10 projects, filters, case studies, keyboard focus return, live links and reflow on Chrome desktop and phone in both themes. Next: Gallery. |
| 5. Gallery | done | Ported ExplorationsSection.tsx, its GSAP columns and keyboard lightbox. Removed its star canvas. Added the supplied local photos, placeholders, and counted filters. Chrome passed in both themes on desktop and phone, including reflow at 320 px. Next: Credentials. |
| 6. Credentials | done | Ported the reference credentials grid, archive list and zoomable dialog. Imported the complete Chaevia certificates and achievements records plus the current About honors. Both themes and phone Chrome passed the tabs, Highlights only, keyboard dialog, focus return and 320 px reflow checks. Next: final whole-site cross-check. |
| 7. Final cross-check | done | Production-build Chrome checks passed on desktop and phone in both themes, including all nav links, the command palette, Alt+0 through Alt+6, Resume, the three data-driven About counts, and viewport reflow. Separator fade-out and re-entry passed after reload, resize and theme change. |

The supplied archive identifies Yashiro as its author, marks the package private, and contains no license file. It declares React 19, Three.js 0.187, Vite 8 and Framer Motion 14, while this portfolio runs on static HTML/CSS/JS. Charlene confirmed permission to reuse the reference. The branch adds only the reference React and Three.js runtime with Vite, leaving the published static page untouched. The WebGL release is now the production baseline.

## Earlier queue notes

| Order | Task | Status | Finished, remaining and next step |
| --- | --- | --- | --- |
| 0 | Earlier separator and fade work | done | Prior release verified on Vercel and in desktop/phone Chrome. No local unfinished work at the start of this queue. |
| 1 | ID Card redo | in progress | Restored the front HTML and hanger from `1ea20fd`, removed the substitute reflection and front style overrides, and isolated the back from the front's sizing. Verified source equality and browser layout equality for the front, photo, hanger and Education geometry at 320, 390 and 1440 px. Both phone themes passed. A targeted Chrome check passed in desktop and touch-emulated layouts in both themes for the 640 ms entrance, tap or Enter, Space, labeled faces, pan-y, no horizontal overflow and reduced-motion swing shutdown. The broader desktop suite hit timing-sensitive wheel and entrance assertions on separate runs. Exact WebGL rope, flip and clearcoat are pending: the source depends on React, Three.js vectors, a PMREM environment and per-frame WebGL rendering. The current port remains blocked by the transform/opacity-only requirement. The contact-only fix was verified and deployed separately as `290956d`; unpublished ID changes remain local. |
| 3 | Separator rule (1B, before Task 2) | done | Kept the Home beam and removed the five later beams. The same labeled single-line divider and scroll timeline remain. Chrome desktop and phone checks passed at 100% in both themes with slow and fast scrolls, nav jumps and the Resume dialog. Runtime changes are independent of the unpublished ID redo. Deployed the isolated 1B patch as `e94137f` and verified Vercel serves exactly one Home beam and the single-line Resume divider. No separator work remains. |
| 2 | Tech Stack rules review | in progress | Audited the existing diff against the real TechStackSection.tsx. The deployed section is a vanilla implementation and did not meet the new literal-code provenance rule. The reference depends on React, Framer Motion, Lucide and React Icons. No out-of-scope portfolio changes were found in the scoped implementation. Keep the verified live version pending a permitted port. |
| 4 | Projects | not started | Brief received. The reference component uses React and separate animation packages. Start only with an approved way to meet the literal-copy rule in this plain HTML/CSS/JS repo. |
| 5 | Gallery | not started | No build brief was supplied for this task. The current section is a placeholder. |
| 6 | Credentials | not started | Brief received, including the Chaevia source requirement. The reference uses React and Framer Motion. Existing credential data is unchanged. |

## Revised 1R source inventory

- `src/components/AboutSection.tsx` mounts the lanyard, passes the card settings and owns the 640 ms viewport entrance.
- `src/components/Lanyard.tsx` contains canvas setup, procedural fabric, clip and hook geometry, pointer and touch handlers, physics, materials and off-screen handling. The mounted component passes no strap image and imports no strap, clip or hook asset.
- `public/assets/aistudio/Graphite_Portrait_Cutout_ab45af46.png` and `public/assets/aistudio/Orbital_Rift_Star_Emblem_85bf5aba.png` are the original face textures. No reference artwork was added to this portfolio.
- `src/main.tsx`, `src/App.tsx`, `src/index.css`, `vite.config.ts` and `bun.lock` provide the app mount, route, global styling, build and dependency lock.
- `package.json` declares the React and Three.js runtime. The four-joint solver uses a 1/960 s maximum substep and a flip impulse of 9. Its glass is clearcoat lighting rendered by Three.js each frame.

An unchanged replica would require the WebGL rendering pipeline and the reference star artwork. That conflicts with the transform/opacity-only and no-star requirements. The isolated replica and mechanics swap are pending. No substitute physics or lighting were added.

Contact-only verification passed on Vercel and in desktop and touch-emulated Chrome in both themes. The front and other contact locations were kept.

## Integrated lanyard verification

The source still uses four rope joints, a 1/960s maximum step, flip impulse 9, roughness .42, clearcoat 1 and clearcoat roughness .06. The adapter measures the local face aspect and routes keyboard activation through the existing source flip. The original mobile-canceling touch listener was removed so CSS pan-y can handle a vertical gesture. The 640 ms About entrance and shared scroll exit remain.

Side-by-side Chrome comparison at 1920 × 1080, 1366 × 768 and 390 × 844 showed different scene bounds because this card remains in Charlene’s approved Education column. The port uses Charlene’s textures and pink strap. The live reference shows its own portrait, black strap, and caption. The port adds keyboard handling and a stationary reduced-motion HTML fallback.

## Tech Stack 2R checkpoint

- Reference files: `TechStackSection.tsx`, `LogoLoop.tsx`, `StaggerFadeInUp.tsx`, `CustomCursor.tsx` and the LogoLoop rules from `src/index.css`. Framer Motion 14.12.0, Lucide 0.546.0 and Tailwind 4.3.3 match the archive versions used for this port.
- The reference ribbon keeps 80 px/s, 36 px logos, 56 px gaps and zero speed on hover. Card reveal keeps .45 s and .05 s column stagger. The shared viewport service supplies the reference amount and margin to the original motion values. Scope and reduced-motion handling keep the cursor off touch and outside this section.
- Chrome passed at 1366 × 768 in light and dark, 390 × 844 dark and 320 × 640 light with reduced motion. Checked the 14 cards, filtered count, ribbon pause, local logo size, keyboard inspector, Escape, focus return, 44 px inspector controls and horizontal overflow. The muted text token measures 6.87:1 on the light surface and 6.05:1 on the dark surface. The filter count text now uses that full-strength token.
- Live comparison opened both sites at 1920 × 1080, 1366 × 768 and 390 × 844. Heading sizes match at 72 px desktop and 36 px phone. The local serif heading, local icons and categories change wrapping. The 44 px controls and pause row add height. The reference wraps the filter chips on phone, while the brief also specifies horizontal chip scrolling. Reconcile those requirements and finish per-state contrast and focus testing before merging or pushing. Projects comes immediately after Tech Stack release verification; the reference source is `ProjectsSection.tsx` with `ProjectModal.tsx`.
- `index.html`, `css/tech-stack.css` and `js/tech-stack.js` preserve the deployed static fallback. `src/tech/` contains the port, scoped theme, and source adapters. `js/section-motion.js` shares viewport observation without changing existing separator timings. `scripts/build.mjs` and the package files build the reference section as a separate browser entry.

## Projects release

The port retains the 260/24/.65 card tilt spring, reference grid and list, and .22 s case-study transition. It uses supplied project facts, a strawberry screenshot placeholder, and the two approved live links. The source-code tab and GitHub actions were removed by requirement. About reads the new data length. The Tech Stack inspector opens the matching case study. Local comparison used 1920 × 1080, 1366 × 768 and 390 × 844. The 72 px and 36 px heading sizes matched. The desktop heading block is wider with the portfolio data and filter controls. The source-only tab and sound popover are omitted. The files are in src/projects, with assets/data/projects.js, the section host in index.html, About count wiring in js/about.js, and the Tech Stack bridge and shared styles in src/tech.

## Gallery release

The reference columns travel from 120 to −260 px and from 260 to −380 px with linear GSAP ScrollTrigger scrubbing. The card uses the original .55 s reveal. Photo and placeholder filters, modal focus return, and the no-star rule are portfolio adaptations. The phone and reduced-motion layouts use in-flow columns to keep all cards reachable. Files changed: src/gallery, assets/data/gallery.js, index.html, css/tokens.css, src/tech/portfolio.tsx and portfolio.css, and the package files for GSAP 3.15.1. The live desktop comparison measured the same 60 px heading with a 2 px difference in block width at 1366 px. The first 1920 px reference run timed out.

## Credentials release

Source: CertificationsSection.tsx. Retained the 260/24/.65 tilt spring, grid and archive modes, index controls, lightbox zoom and .2 s backdrop fade. Omitted the testimonial deck and verification links because the brief supplies neither testimonials nor verification URLs. Data comes from Chaevia assets/data/certificates.js and achievements.js plus President’s Lister in current About. No certificate file or date was added without source data. Local and reference headings measured 60 px on desktop and 36 px on phone, with matching 342 px phone block width. The first live 1920 px reference capture timed out. Files changed: src/credentials, assets/data/credentials.js, index.html, js/about.js and the entry and scoped CSS in src/tech.

## Final release verification

The portfolio build passed at 1920 × 1080 dark, 1366 × 768 light, 390 × 844 dark, and 320 × 640 light with reduced motion. Verified one Home beam, six labeled divider cores, and the About counts 14 Technologies, 10 Projects & Contributions, and 07 Certifications. Desktop shortcuts and the palette reached each section and the Resume modal. The resize and reverse-scroll checks exposed an intermittent stale separator state. Window scrolling and viewport intersection now schedule the existing geometry-based render, while the settled-scroll pass stays in place. The loader reapplies the initial position after it unlocks the page. The desktop regression suite passed in both themes and includes no-JavaScript About visibility. Phone hero, tablet, and About layout assertions passed in both themes. The phone suite waits for touch hit testing after resizing and waits for the reduced-motion event before inspecting animation styles.

The repeated 1920 × 1080 live comparison reached both reference sections. All four headings measured 60 px. Gallery heading widths were 430 px reference and 426 px local, and Credentials widths were 607 px reference and 595 px local. The source assets, text, and auxiliary content were adapted to the portfolio brief. No temporary preview pages were added.

Final phone reflow fix: the navigation brand label can shrink and wrap at 200% text size, leaving the theme and menu hit areas separate. Verified a real Chrome tap on the menu at 320 × 568 in both themes. The loader’s initial position reset now occurs after its scroll lock is removed.

## Remaining functionality follow-up

- Contact dialog complete. The desktop navigation, phone drawer, and hero action share the same email and phone links. Chrome checked the keyboard loop and opener focus at 1366 px dark and 320 px light.

- Resume complete. Replaced the draft with sourced education, project, credential, skills, and leadership content. Removed the unverified city. Chrome verified the actual PDF download and preview at 1366 px dark and 320 px light. The tagged one-page A4 PDF was rendered with Poppler and inspected.
- Open content dependencies: a verified LinkedIn URL, Hush artwork provenance, and the user’s preferred final capitalization for the two Soar High titles. Gallery media and credential scans remain the requested placeholders until source files are supplied.

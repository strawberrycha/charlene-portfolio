# Portfolio master queue

Brief: `e637bd98-740b-49fb-8607-27b95521a90b/Pasted text.txt`.

| Task | Status | Work and exact next step |
| --- | --- | --- |
| 0. Pre-check | done | Chrome passed in both themes on desktop and mobile. Verified the Home beam, six labeled cores, slow and fast scrolls, fade-out and re-entry, nav jumps and the Resume boundary. No runtime changes needed. |
| 1. ID card 1R | in progress | Reference permission confirmed by Charlene. Working on the port/yashiro-lanyard branch. Copied Lanyard.tsx byte for byte and added the reference canvas CSS and pinned runtime. The isolated Vite preview rendered in Chrome with WebGL and its canvas changed during a drag. Integration is blocked by two verified conflicts: the source hard-codes a 1.6 × 2.25 portrait mesh, while the approved front is 320 × 415 on desktop and 280 × 411 on phones; its touchstart handler calls preventDefault when a touch hits the card. Next: get approval for two narrow adaptations, content-driven face dimensions and an input/accessibility adapter that allows vertical scroll and keyboard flipping. Then apply our face textures without changing the solver or material values. Preview commit: `690a14b`. Nothing was merged or pushed. |
| 2. Tech Stack 2R | not started | Keep the shipped 14-card data and behavior. Begin only after 1R and after the same reference permission is established. |
| 3. Separator 1B | done | The requested two-line Home boundary and one-line later boundaries were already deployed as `e94137f`. |
| 4. Projects | not started | Keep the supplied project brief. No section edits until the preceding tasks and reference permission are resolved. |
| 5. Gallery | not started | Keep the supplied Gallery brief and existing assets. |
| 6. Credentials | not started | Keep the supplied brief and Chaevia source reference. |
| 7. Final cross-check | not started | Run the full-site checks after the permitted implementations. |

The supplied archive identifies Yashiro as its author, marks the package private, and contains no license file. It declares React 19, Three.js 0.187, Vite 8 and Framer Motion 14, while this portfolio runs on static HTML/CSS/JS. Charlene confirmed permission to reuse the reference. The branch adds only the reference React and Three.js runtime with Vite, leaving the published static page untouched. The existing ID work stays unpublished.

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

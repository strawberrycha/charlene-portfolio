# Portfolio task queue

| Order | Task | Status | Finished, remaining and next step |
| --- | --- | --- | --- |
| 0 | Earlier separator and fade work | done | Prior release verified on Vercel and in desktop/phone Chrome. No local unfinished work at the start of this queue. |
| 1 | ID Card redo | in progress | Restored the front HTML and hanger from `1ea20fd`, removed the substitute reflection and front style overrides, and isolated the back from the front's sizing. Verified source equality and browser layout equality for the front, photo, hanger and Education geometry at 320, 390 and 1440 px. Both phone themes passed. The broader desktop suite hit timing-sensitive wheel and entrance assertions on separate runs. Exact WebGL rope, flip and clearcoat are pending: the source depends on React, Three.js vectors, a PMREM environment and per-frame WebGL rendering. Copying them requires changes outside the permitted edits and transform/opacity-only constraints. Keep the local restore commit; hold deployment for 1R. |
| 2 | Tech Stack rules review | in progress | Audited the existing diff against the real TechStackSection.tsx. The deployed section is a vanilla implementation and did not meet the new literal-code provenance rule. The reference depends on React, Framer Motion, Lucide and React Icons. No out-of-scope portfolio changes were found in the scoped implementation. Keep the verified live version pending a permitted port. |
| 3 | Separator rule (1B) | not started | No new rule details were supplied. Current Home and Stack boundaries use the verified labeled two-line component. Keep the deployed behavior until the specific rule is available. |
| 4 | Projects | not started | No build brief was supplied for this task. The current section is a placeholder. |
| 5 | Gallery | not started | No build brief was supplied for this task. The current section is a placeholder. |
| 6 | Credentials | not started | The credential data exists. No new section brief was supplied for this task. |

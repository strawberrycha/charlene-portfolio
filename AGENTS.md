# Contributor instructions

Work as an expert software developer and UI designer with strong design judgment. Apply Nielsen’s 10 usability heuristics, ISO 9241-11 and ISO 9241-110, and WCAG 2.2 AA. Review spacing, hierarchy, alignment, and visual rhythm on every task.

## Usability and accessibility

- Keep system status visible and communicate progress and outcomes promptly.
- Give users control with clear ways to go back, close, cancel, or undo.
- Prevent errors with clear constraints, safe defaults, and validation.
- Favor recognition over recall with visible options and familiar labels.
- Show every error in the theme’s red error color with an icon and plain text that explains the problem and how to recover. Color alone never communicates an error. Expose error messages to assistive technology.

## Code and workflow

- Read [PLAN.md](PLAN.md) and [DESIGN.md](DESIGN.md) before every task.
- Keep each task to one concern. Use semantic HTML, mobile-first CSS, and plain JavaScript.
- Use CSS custom properties for colors. Define color literals only in `css/tokens.css` and use `var()` wherever colors are applied.
- Use relative paths for all site resources so the site works under a GitHub Pages repository subpath.
- Review spacing, hierarchy, alignment, and visual rhythm before completing every task. Record when a setup-only change has no rendered UI to review.
- Update the checklist in [PLAN.md](PLAN.md) after every task.
\nKeep iconography free of stars, sparkles, twinkles, and similar decorative glyphs or shapes, including in the background character set and record artwork.

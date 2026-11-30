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
Keep iconography free of stars, sparkles, twinkles, and similar decorative glyphs or shapes, including in the background character set and record artwork.

## Responsive rules

- Use mobile-first breakpoints chosen by content fit, starting at 360, 480, 640, 768, 1024, 1280 and 1536 px as needed. Keep zoom and both orientations available. Use the shared container, fluid type and spacing tokens, and safe-area insets.
- Use flexible media with intrinsic dimensions. Keep flex and grid items shrinkable and wrap long text. Never conceal horizontal overflow on the document. Use vh as a fallback for svh or dvh and let short screens scroll.
- Keep phone body text and form fields at least 16 px, compact labels at least 11 px, controls at least 44 × 44 px, and neighboring targets 8 px apart. Match hover affordances with keyboard focus and touch active states. Apply hover effects only on fine hover pointers.
- Check reflow at 320 CSS px, 200% zoom, 400% zoom on a 1280 px window, and with WCAG text-spacing overrides. Respect reduced motion, including a shortened static loader.
- Use the approved light and dark theme tokens for all future sections. Pure white in light mode is reserved for Resume paper. Keep the existing content, error, iconography and flash rules.

### Definition of done

- No horizontal scroll at 320 px. Text and media remain readable in either orientation and at zoom.
- Interactive targets meet 44 px on touch, and keyboard focus and touch activation both work.
- Both themes and reduced motion work. Fixed elements clear each other and content remains reachable.

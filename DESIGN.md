# Design tokens

Use a pink-dominant strawberry palette with white and black. Define all tokens in [css/tokens.css](css/tokens.css).

## Light

- `--bg` is `#FFF1F5`.
- `--surface` is `#FFFFFF`.
- `--text` is `#0B0508`.
- `--muted` is `#7A5563`.
- `--border` is `#F5C6D6`.
- `--accent-text` is `#BF0A3F`.
- `--accent-fill` is `#FF5C93`.
- `--error` is `#C4201A`.

## Dark

- `--bg` is `#050203`.
- `--surface` is `#120709`.
- `--text` is `#FFF1F5`.
- `--muted` is `#B79AA6`.
- `--border` is `#2A1119`.
- `--accent-text` is `#FF5C93`.
- `--accent-fill` is `#FF5C93`.
- `--error` is `#FF8A80`.

## Shared palette

- Soft Pink (`--soft-pink`) is `#FFC2D6`.
- Cream (`--cream`) is `#FFF5E8`.
- Leaf (`--leaf`) is `#798836` and is reserved for the loader ready marker.

Use brand crimson `#BF0A3F` as the light-mode accent-text token. Feedback states use dedicated semantic colors. Errors use `--error` with an icon and plain text. Verify actual foreground and background pairs for WCAG 2.2 AA, especially on accent fills and behind text over media.

## Spacing, shape, and motion

- Use the spacing scale 4 / 8 / 16 / 24 / 32 / 48 / 64 / 96 / 128 px.
- Use pills for interactive controls. The loader keeps square corners.
- Use 150 ms for hover transitions and 350 ms for exits. Share `ease-out` across both.
- Respect reduced-motion preferences and preserve access to content and controls.

## Typography

The stacks follow the [Chaevia source CSS](https://github.com/strawberrycha/Chaevia/blob/main/assets/css/tokens.css).

- `--font-display` uses `Fraunces, Georgia, serif` in light mode and `"Bagel Fat One", Georgia, serif` in dark mode.
- `--font-body` uses `"DM Sans", system-ui, sans-serif` in both modes.
- `--font-mono` uses `"DM Mono", ui-monospace, monospace` in both modes.

The bundled Latin and Latin Extended subsets use relative URLs and swap on load. The normal faces use weight 900 for Fraunces and 400 for Bagel Fat One, DM Sans, and DM Mono. Each family keeps its license. The status row uses the bundled Latin Fraunces italic face at weight 400 with font synthesis disabled.

## Loading screen

Render the strawberry as an inline SVG so its colors follow the current theme. The full-color layers sit over a 24% ghost layer. Center the logo, label, progress bar, and decorative status row as one group. The bar advances in 40 steps and the logo ripens from the bottom up in 10 steps. Use the leaf token for the 6 px ready marker and the normal text token for its label.

Fade in from 0 to 250 ms. Advance progress from 250 to 3350 ms, then show the ready state for 300 ms. Start the glyph reveal as the 350 ms exit begins at 3650 ms. The normal total is 4 seconds, with a 5-second safety cap if assets are slow. For reduced motion, show the full logo and a static “Design” status word and fade out in place.

### Logo colors

| Token | Light | Dark |
| --- | --- | --- |
| `--logo-berry` | `#E8336F` | `#FF5C93` |
| `--logo-leaf` | `#798836` | `#798836` |
| `--logo-seed` | `#FFF5E8` | `#FFF5E8` |

The transparent favicon files use the dark-mode palette in both themes.

The loader plays on every full load, reload, and back/forward cache restore. SKIP and Escape dismiss the current run. If the loader cannot start, a watchdog removes the scroll lock and releases the glyph intro.

## Hero background

Use an interactive canvas pixel/glyph background as decoration behind the headline. The canvas uses the local DM Mono face. Its base glyphs and flashes use the theme-specific pink glyph tokens, with the leaf glyph token used for roughly one in ten flashes. Fade the outer edges and veil the headline area with the background color. Keep text at 4.5:1 contrast or higher, including during flashes. Provide a pause control and keep a static grid under reduced motion.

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
- Leaf (`--leaf`) is `#7B8B3A` and is reserved for tiny accents.

Reserve brand crimson `#BF0A3F` for brand use. Feedback states use dedicated semantic colors. Errors use `--error` with an icon and plain text. Verify actual foreground and background pairs for WCAG 2.2 AA, especially on accent fills and behind text over media.

## Spacing, shape, and motion

- Use the spacing scale 4 / 8 / 16 / 24 / 32 / 48 / 64 / 96 / 128 px.
- Use sharp square corners with a zero radius.
- Use 150 ms for hover transitions and 350 ms for exits. Share `ease-out` across both.
- Respect reduced-motion preferences and preserve access to content and controls.

## Typography

The stacks follow the [Chaevia source CSS](https://github.com/strawberrycha/Chaevia/blob/main/assets/css/tokens.css).

- `--font-display` uses `Fraunces, Georgia, serif` in light mode and `"Bagel Fat One", Georgia, serif` in dark mode.
- `--font-body` uses `"DM Sans", system-ui, sans-serif` in both modes.
- `--font-mono` uses `"DM Mono", ui-monospace, monospace` in both modes.

The bundled Latin and Latin Extended subsets use relative URLs and swap on load. The normal faces use weight 900 for Fraunces and 400 for Bagel Fat One, DM Sans, and DM Mono. Each family keeps its license. The planned loader uses the Bagel Fat One stack via `--font-loader` in both themes. Only its Latin face is preloaded for “CHA”.

## Hero background

Use an interactive canvas pixel/glyph background as decoration behind the headline. The canvas uses the local DM Mono face. Its base glyphs and flashes use the theme's text and accent-fill tokens over the background token. Fade the outer edges and veil the headline area with the background color. Keep text at 4.5:1 contrast or higher, including during flashes. Provide a pause control and keep a static grid under reduced motion.

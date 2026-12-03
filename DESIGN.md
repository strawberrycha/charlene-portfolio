# Design tokens

Use a pink-dominant strawberry palette with white and black. Define all tokens in [css/tokens.css](css/tokens.css).

## Light

| Token | Value |
| --- | --- |
| Background | #F3D5E1 |
| Surface | #FAE6EE |
| Pressed and active surface | #EBBFD1 |
| Text | #2A1119 |
| Muted | #6A4453 |
| Stroke | #E3B1C4 |
| Strong stroke | #C98099 |
| Accent text and focus | #9E0E41 |
| Graphic accent | #E8336F |
| Accent gradient | #BF1257 to #E02A66 |
| Soft accent | #F29BB9 |
| Leaf marker | #566421 |
| Glyph texture | #A8566F |
| Tinted shadow | rgba(158, 14, 65, 0.14) |
| Error | #C4201A |

Use pale surfaces for the navigation, pills and docks, and reserve the pressed tint for active states. Use the deeper berry for small accent text and focus outlines. Keep graphic pinks for the headline, rings, and decorative marks. The Resume paper stays white. Reduce the resting light glyph opacity by 15% and keep the existing flash and run caps and use a low-opacity accent glow behind the portrait.
## Dark

- `--bg` is `#0A0809`.
- `--surface` is `#141011`.
- `--text` is `#F6F1F2`.
- `--muted` is `#9A8F94`.
- `--stroke` is `#231C1F`.
- `--accent-text` is `#FF5C93`.
- `--accent-fill` is `#FF5C93`.
- `--error` is `#FF8A80`.

## Shared palette

- Soft Pink (`--soft-pink`) is `#FFC2D6`.
- Cream (`--cream`) is `#FFF5E8`.
- Leaf (`--leaf`) is `#798836` and is reserved for the loader ready marker.

Feedback states use dedicated semantic colors. Errors use `--error` with an icon and plain text. Verify actual foreground and background pairs for WCAG 2.2 AA, especially on accent fills and behind text over media.

## Spacing, shape, and motion

- Use the spacing scale 4 / 8 / 16 / 24 / 32 / 48 / 64 / 96 / 128 px.
- Use pills for interactive controls. The loader keeps square corners.
- Use 150 ms for hover transitions and 350 ms for exits. Share `ease-out` across both.
- Respect reduced-motion preferences and preserve access to content and controls.

## Typography

The site self-hosts Instrument Serif regular and italic, Inter 400–700, and JetBrains Mono with OFL notices. The loader status uses Instrument Serif italic and its fixed-width percentage uses JetBrains Mono. The strawberry gradient blends soft pink into strawberry pink.

## Loading screen

Render the strawberry as an inline SVG so its colors follow the current theme. The full-color layers sit over a 24% ghost layer. Center the logo, label, progress bar, and decorative status row as one group. The bar advances in 40 steps and the logo ripens from the bottom up in 10 steps. Use the leaf token for the 6 px ready marker and the normal text token for its label.

Fade in from 0 to 250 ms. Advance progress from 250 to 3350 ms, then show the ready state for 300 ms. Start the glyph reveal as the 350 ms exit begins at 3650 ms. The normal total is 4 seconds, with a 5-second safety cap if assets are slow. For reduced motion, show the full logo and a static “Design” status word and fade out in place.

### Logo colors

| Token | Light | Dark |
| --- | --- | --- |
| `--logo-berry` | `#D82460` | `#FF5C93` |
| `--logo-leaf` | `#798836` | `#798836` |
| `--logo-seed` | `#FFF5E8` | `#FFF5E8` |

The transparent favicon files use the dark-mode palette in both themes.

The loader plays on every full load, reload, and back/forward cache restore. SKIP and Escape dismiss the current run. If the loader cannot start, a watchdog removes the scroll lock and releases the glyph intro.

## Hero background

Use an interactive canvas pixel/glyph background as decoration behind the headline. The canvas uses the local JetBrains Mono face. The glyph bed uses muted mauve-gray. Flashes use the strawberry accents, with leaf green used for roughly one in ten. Fade the outer edges and veil the headline area with the background color. Keep text at 4.5:1 contrast or higher, including during flashes. Provide a pause control and keep a static grid under reduced motion.

## Home revision 3


The lower corners hold a keyboard shortcuts pill and an original strawberry record sleeve. Playback status is visible in text, and the sleeve animation becomes static under reduced motion.
Keep iconography free of stars, sparkles, twinkles, and similar decorative glyphs or shapes, including in the background character set and record artwork.

## Home revision 4

Keep the music and keyboard controls pinned to opposite bottom corners. Let the skills and interests sit directly on the glyph field. Use a text-only background pause action and a small plum record with a plain label.

## Home revision 5

Keep the glyph bed at 0.13 base opacity. Individual pulses ease in for at least 250 ms and fade slowly. Short linked runs use strawberry pink, with occasional leaf green. Keep the lower cap behind hero text and preserve the static reduced-motion state.

The Hush interaction uses a single radius and pointer position with complementary masks and a shared bottom feather.

## Home hero and share card

The role line eases between measured word widths, and the contact pill sits between the hero actions and socials. The portrait and Hush layers share the same stage and bottom fade. The content, motion control, skills and interests, and scroll link share one scroll effect. The canvas and horizon are separate layers.

The Resume dialog uses the same light paper tokens in both themes and prints as black text on white paper with 12 mm margins. The share card uses the dark palette, self-hosted typography, and a central 1000 × 500 px safe area within a 1200 × 630 px image.

## Home revision 8

Keep the paired portrait captions level and give both cutouts equal transparent headroom. The Hush reveal responds to mouse hover or touch drag, and its independent pause button sits with the background animation control. The background uses a 120 px pointer wake with scattered cells, a 280 ms entrance, a 120 ms hold, and a 550 ms fade. The canvas renders both resting glyphs and highlights at 55% of their calculated opacity, with a lower cap behind text.

The Hush hover renders the aligned cutouts into a single canvas using square, dithered cells. The offscreen layers share a bottom fade from 82% to 100%. The main photograph remains available as an image with alt text. Reduced motion uses a whole-portrait crossfade.

The role line rotates through Data Analytics, Web Development, Content Creation, Video Editing, and Cybersecurity. Reduced motion shows Data Analytics.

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

The dusty-pink light palette above is the approved final palette for all future sections.

## Shared buttons

Use the shared pill button for future actions. Its solid, surface, outline and tile variants use the theme tokens, gradient ring, minimum 44 px target and visible keyboard outline. Use muted ink for the resting boundary when decorative stroke colors cannot reach 3:1. Fine pointers get hover and magnetic motion, and reduced motion removes scaling. Icon controls retain their compact shapes.

## Home layout rhythm

Keep the desktop hero in a column with the portrait as its only elastic item. Put the plain 44 px scroll cue after the social links. Use 8 px between eyebrow, headline and portrait, and between name and role. Overlap the name with the transparent portrait fade by up to 16 px. At full height, allow 24 px before the actions and scroll cue and 16 px around the contact row. Reduce those gaps on short screens. Keep the primary action solid, the Resume action on the graphite button tokens, and the contact action on its theme-aware outline face.

## Phone Home

At 767 px and below, use a centered flex stack with a square portrait row that can grow into available space. The flanking captions move below the portrait under 340 px. Use a two-column action grid with the contact action spanning both columns. Stack both contact pills, put the social links on one row, and keep the plain scroll cue in flow. The compact landscape layout scrolls naturally.

On phones, the Hush spotlight follows a held touch and releases on lift or scroll. Hide the two animation controls, Keyboard Nav, its HUD and Quick Jump. Keep the bottom-right music dock icon-only, reserve a 44 px playback target and allow the final content to scroll above it. Use 20 px glyphs and cap phone canvas density at 1.5 device pixels per CSS pixel.

## About Me & Career Highlights

About is section 01. The numbered blocks share a mono eyebrow, italic heading, and muted description. The highlight links use the existing navigation and can also be traversed with arrow keys. At 320 px the highlight cards use one column so the complete copy fits.

The photo board uses the unfiltered portrait with a torn-edge mask, a separate pencil outline and a tinted hatch. The notes wrap in balanced lines. The desktop connectors are recalculated from the six note and portrait bounds. Below 768 px the portrait and numbered notes use one column. The motto and centered gaming caption use the bundled Latin Caveat variable font. Silhouette-derived connector rings stay beside the portrait. The mobile layout keeps the caption below the notes.

Education uses a layered box for fine pointers with motion enabled. Wheel input changes one card per gesture and passes through to the page at either end. Touch layouts use the native 24 px sticky offsets. Reduced motion restores the natural document list and shows all connector lines immediately. The ID button supports native keyboard and touch activation. Its reduced-motion state switches sides immediately, and the animated swing stays within the available viewport clearance.

About uses a lighter marker tint in dark mode to retain at least 5:1 resting contrast with the existing muted text. The glow dividers and per-element exit are independent of the education wheel box.

Scroll motion uses a shared viewport observer. Sections replay the reference entrance in both directions, with an opacity-only transition under reduced motion. Resume content uses the same observer inside its modal. The lanyard uses the reference 640 ms entrance independently of its local pendulum.

Home to About alone pairs the 2px hero beam with the labeled divider. Every later boundary uses just the labeled 1px tapered core and its 6px aura, with the same scroll-scrubbed tracks. Resume uses the one-line component inside its dialog. The Home focus outline stays suppressed at the section level.

## Tech Stack

Tech Stack uses its own pink editorial grid with 210px minimum cards, an 80px/s local icon marquee, counted filters and a native Inspect dialog. The marquee has a visible pause control and becomes a static wrapped row under reduced motion. The inspector supports Escape, arrow keys, explicit focus wrap and focus return.

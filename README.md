# Charlene's Portfolio

Learning IT by building it. A one-page portfolio for Charlene Mae Tibor Adille (CHA). The strawberry-inspired design uses a pink-dominant palette with white and black, in light and dark modes.

The planned section order is Home, Projects, Tech Stack, Highlights, Gallery, Credentials, and Resume. The page uses plain HTML, CSS, and JavaScript with relative resource paths. No build step is required. The loading screen plays on every load, reload, and back/forward cache restore.

See [PLAN.md](PLAN.md) for progress, [DESIGN.md](DESIGN.md) for tokens, and [AGENTS.md](AGENTS.md) for contributor instructions.

GitHub repository: [strawberrycha/charlene-portfolio](https://github.com/strawberrycha/charlene-portfolio)

Live site: [Charlene's Portfolio](https://strawberrycha.vercel.app/)

## Local preview

From the repository root, run `python -m http.server 8000` and open [the portfolio preview](http://localhost:8000/).

## Deployment

Vercel serves the site at the domain root and deploys pushes to `main`. The repository includes a custom 404 page, robots.txt, and a sitemap. After deploying, verify that the homepage, stylesheet, script, font, share image, robots.txt, and sitemap return HTTP 200 and an unknown address returns the themed HTTP 404.

## Credits and licenses

Instrument Serif, Inter, and JetBrains Mono are self-hosted under the SIL Open Font License. Their [license files](assets/fonts/) are bundled alongside the fonts. The site runs without vendored JavaScript libraries.

Inline icons are from [Lucide](https://lucide.dev/license). The repository includes the [ISC and Feather attribution notices](docs/lucide-LICENSE.txt).

Strawberry Beats is generated in the browser. To use a recorded loop, add the file and set `data-recording="./assets/audio/cha-theme.mp3"` on the music button. If you supply a royalty-free recording, verify the license for website playback and include any required attribution.

After deploying, refresh the cached share card in [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) and [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/). If the repository name or domain changes, update the canonical URL, `og:url`, `og:image`, and `twitter:image`.

## Closing sections

Credentials uses a data-backed gallery and archive with native dialogs and a static summary for JavaScript-off browsing. Connect uses the shared contact data and styles. The contact service prepares an email draft until an endpoint is configured. The footer glyph canvas pauses off-screen and low-power mode lowers glyph density when the hero runs slowly. These sections use no additional vendored libraries.

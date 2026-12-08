# Carlos Daniel · Portfolio

Personal portfolio of Carlos Daniel, front-end and full-stack developer and Systems Analysis and Development student.

🌐 **Live site:** [carlosdanidev.github.io/portifolio](https://carlosdanidev.github.io/portifolio/)

## Featured projects

- **[Clash City BR](https://github.com/clashcitybr/clashcitybr.github.io)** ([case study page](https://carlosdanidev.github.io/portifolio/clash-city-br.html)): full-stack web app (PWA) used daily by a Clash of Clans community. Node.js, Express, Prisma, MongoDB and the Supercell API.
- **[Concentração e Foco](https://github.com/CarlosdaniDev/pomodoro):** installable Pomodoro timer that works offline, with focus stats and automated tests.
- **[Brasa Nobre](https://github.com/CarlosdaniDev/brasa-nobre)** ([live](https://carlosdanidev.github.io/brasa-nobre/)): burger restaurant site in Angular: a page per item (Router, lazy loading), burger customization with paid add-ons, address lookup by CEP (ViaCEP API with HttpClient + RxJS), saved cart, WhatsApp checkout and 34 automated tests.
- **[Aurora Panettoneria](https://github.com/CarlosdaniDev/aurora-panettoneria)** ([live](https://carlosdanidev.github.io/aurora-panettoneria/)): Christmas store in React with a 3D box that opens on scroll (Three.js + GSAP), a gift kit builder and WhatsApp checkout.

## Tech

- Plain HTML, CSS and JavaScript, no framework and no build step
- Hosted on GitHub Pages

## Design notes

- **Editorial direction:** cool paper background, large Instrument Serif headings with Hanken Grotesk for text, and a color portrait. Clash City BR is the featured project, with the other three in a grid below.
- **Two-column sections:** each section puts its title on the left and the content on the right, with thin rules aligned to the text column.
- **One deliberate animation:** only the hero fades in on load; there are no scroll-triggered effects. With `prefers-reduced-motion` on, nothing animates.
- **Accessible:** skip link, visible keyboard focus, mobile menu with `aria-expanded` that closes with `Esc`, and text contrast above WCAG AA.
- **Light pages:** no 3D library or canvas; the photo is served as WebP with a JPEG fallback and project screenshots are lazy-loaded WebP.

## Running locally

```bash
git clone https://github.com/CarlosdaniDev/portifolio.git
cd portifolio
```

Open `index.html` in a browser, or use a local server such as the VS Code Live Server extension.

## License

[MIT](LICENSE)

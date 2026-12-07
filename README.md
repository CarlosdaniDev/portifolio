# Carlos Daniel · Portfolio

Personal portfolio of Carlos Daniel, front-end and full-stack developer and Systems Analysis and Development student.

🌐 **Live site:** [carlosdanidev.github.io/portifolio](https://carlosdanidev.github.io/portifolio/)

## Featured projects

- **[Clash City BR](https://github.com/clashcitybr/clashcitybr.github.io)** ([case study page](https://carlosdanidev.github.io/portifolio/clash-city-br.html)): full-stack web app (PWA) used daily by a Clash of Clans community. Node.js, Express, Prisma, MongoDB and the Supercell API.
- **[Concentração e Foco](https://github.com/CarlosdaniDev/pomodoro):** installable Pomodoro timer that works offline, with focus stats and automated tests.
- **[Brasa Nobre](https://github.com/CarlosdaniDev/brasa-nobre)** ([live](https://carlosdanidev.github.io/brasa-nobre/)): burger restaurant site in Angular with a saved cart and WhatsApp checkout.
- **[Aurora Panettoneria](https://github.com/CarlosdaniDev/aurora-panettoneria)** ([live](https://carlosdanidev.github.io/aurora-panettoneria/)): Christmas store in React with a 3D box that opens on scroll (Three.js + GSAP), a gift kit builder and WhatsApp checkout.

## Tech

- Plain HTML, CSS and JavaScript, no framework and no build step
- Plain WebGL (no library) for the animated 3D terrain in the header
- Hosted on GitHub Pages

## Technical notes

- **3D terrain without a library:** the header used three.js (~150 KB gzipped) for a single mesh. It's now ~4 KB of plain WebGL: the grid is uploaded to the GPU once and the wave height is computed in the vertex shader, so CPU use while animating dropped from about 2.4% to 0.3% on desktop (and from ~12% to ~1.5% on a 4x-throttled mobile profile).
- **Smaller photo:** served as WebP (39 KB instead of 76 KB) with a JPEG fallback.

- **Works without JavaScript:** content is hidden for the reveal animation only after a `js-ready` class is set, so if a script fails the page is still readable.
- **Respects reduced motion:** with `prefers-reduced-motion` on, the 3D terrain is drawn once and the scroll animations are skipped.
- **Saves battery:** the WebGL render loop pauses when the header is off screen or the tab is hidden, and uses fewer vertices on small screens.
- **Graceful fallback:** if WebGL is unavailable or a shader fails to compile, the canvas is removed and the page looks the same without the background.
- **Accessible navigation:** visible keyboard focus, and a mobile menu with `aria-expanded` that closes with `Esc`.

## Running locally

```bash
git clone https://github.com/CarlosdaniDev/portifolio.git
cd portifolio
```

Open `index.html` in a browser, or use a local server such as the VS Code Live Server extension.

## License

[MIT](LICENSE)

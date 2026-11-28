# Carlos Daniel · Portfolio

Personal portfolio of Carlos Daniel, front-end and full-stack developer and Systems Analysis and Development student.

🌐 **Live site:** [carlosdanidev.github.io/portifolio](https://carlosdanidev.github.io/portifolio/)

## Featured projects

- **[Clash City BR](https://github.com/clashcitybr/clashcitybr.github.io):** full-stack web app (PWA) used daily by a Clash of Clans community. Node.js, Express, Prisma, MongoDB and the Supercell API.
- **[Concentração e Foco](https://github.com/CarlosdaniDev/pomodoro):** installable Pomodoro timer that works offline, with focus stats and automated tests.

## Tech

- Plain HTML, CSS and JavaScript, no framework and no build step
- [three.js](https://threejs.org/) for the animated 3D terrain in the header
- Hosted on GitHub Pages

## Technical notes

- **Works without JavaScript:** content is hidden for the reveal animation only after a `js-ready` class is set, so if a script fails the page is still readable.
- **Respects reduced motion:** with `prefers-reduced-motion` on, the 3D terrain is drawn once and the scroll animations are skipped.
- **Saves battery:** the WebGL render loop pauses when the header is off screen or the tab is hidden, and uses fewer vertices on small screens.
- **Graceful fallback:** if WebGL or three.js is unavailable, the canvas is removed and the page looks the same without the background.
- **Accessible navigation:** visible keyboard focus, and a mobile menu with `aria-expanded` that closes with `Esc`.

## Running locally

```bash
git clone https://github.com/CarlosdaniDev/portifolio.git
cd portifolio
```

Open `index.html` in a browser, or use a local server such as the VS Code Live Server extension.

## License

[MIT](LICENSE)

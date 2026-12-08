// 1. Menu mobile: abre/fecha a lista de links em telas pequenas
const navToggle = document.querySelector(".nav-toggle");
const navList = document.getElementById("nav-links");

if (navToggle && navList) {
    const setMenu = (open) => {
        navList.classList.toggle("open", open);
        navToggle.setAttribute("aria-expanded", String(open));
        navToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    };

    navToggle.addEventListener("click", () => setMenu(!navList.classList.contains("open")));
    navList.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && navList.classList.contains("open")) {
            setMenu(false);
            navToggle.focus();
        }
    });
}

// 2. Scroll: fundo do nav + link ativo, num único listener com rAF
const nav = document.querySelector(".nav");
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll("#nav-links a[href^='#']");

let scrollTicking = false;

function onScroll() {
    if (nav) {
        nav.classList.toggle("scrolled", window.scrollY > 40);
    }

    let current = "";
    sections.forEach((section) => {
        if (window.scrollY >= section.offsetTop - 150) {
            current = section.id;
        }
    });
    navLinks.forEach((link) => {
        const active = link.getAttribute("href") === "#" + current;
        link.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
    });
}

window.addEventListener("scroll", () => {
    if (!scrollTicking) {
        requestAnimationFrame(() => {
            onScroll();
            scrollTicking = false;
        });
        scrollTicking = true;
    }
}, { passive: true });

onScroll();

// 3. Vídeos do Clash City BR: tocam só quando estão visíveis e nunca
//    para quem pediu menos movimento (aí fica o primeiro quadro, o poster).
const screens = document.querySelectorAll("video.screen");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (screens.length && "IntersectionObserver" in window) {
    const screenObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            const video = entry.target;
            if (entry.isIntersecting && !reduceMotion.matches) {
                video.play().catch(() => {});
            } else {
                video.pause();
            }
        });
    }, { threshold: 0.25 });

    screens.forEach((video) => screenObserver.observe(video));
    reduceMotion.addEventListener("change", () => {
        if (reduceMotion.matches) screens.forEach((video) => video.pause());
    });
}

// 4. Ano do rodapé
const yearEl = document.getElementById("year");
if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
}

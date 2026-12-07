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

// 3. Ano do rodapé
const yearEl = document.getElementById("year");
if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
}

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

// 2. Scroll: barra de progresso + fundo do nav + link ativo
// Tudo consolidado em UM listener com rAF, em vez de três listeners
// separados rodando a cada pixel de scroll.
const progressBar = document.getElementById("progress");
const nav = document.querySelector("nav");
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll("nav ul li a");

let scrollTicking = false;

function onScroll() {
    // Barra de progresso
    if (progressBar) {
        const total = document.documentElement.scrollHeight - window.innerHeight;
        const percent = total > 0 ? (window.scrollY / total) * 100 : 0;
        progressBar.style.width = percent + "%";
    }

    // Fundo do nav ao rolar
    if (nav) {
        nav.classList.toggle("scrolled", window.scrollY > 80);
    }

    // Link ativo conforme a seção visível
    let current = "";
    sections.forEach((section) => {
        if (window.scrollY >= section.offsetTop - 150) {
            current = section.id;
        }
    });
    navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === "#" + current);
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

onScroll(); // estado inicial correto sem esperar o primeiro scroll

// 3. Scroll reveal das seções (usa a classe .reveal/.show definida no CSS)
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("show");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));
} else {
    // Prefers-reduced-motion ativo, ou navegador sem IntersectionObserver:
    // mostra tudo direto, sem animação de revelar.
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("show"));
}

// 4. Ano do rodapé
const yearEl = document.getElementById("year");
if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
}

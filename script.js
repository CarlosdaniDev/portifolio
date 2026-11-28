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

// 4. Tilt 3D nos cards de projeto (só em dispositivos com mouse)
if (window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".card").forEach((card) => {
        let tiltTicking = false;

        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            if (!tiltTicking) {
                requestAnimationFrame(() => {
                    const rx = -(y - rect.height / 2) / 18;
                    const ry = (x - rect.width / 2) / 18;
                    card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-8px)`;
                    card.style.setProperty("--mouse-x", `${(x / rect.width) * 100}%`);
                    card.style.setProperty("--mouse-y", `${(y / rect.height) * 100}%`);
                    tiltTicking = false;
                });
                tiltTicking = true;
            }
        });

        card.addEventListener("mouseleave", () => {
            card.style.transition = "transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)";
            card.style.transform = "";
        });

        card.addEventListener("mouseenter", () => {
            card.style.transition = "transform 0.1s ease-out";
        });
    });
}

// 5. Ano do rodapé
const yearEl = document.getElementById("year");
if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
}

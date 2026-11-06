// Fundo 3D do hero com three.js: um relevo em malha ("mar de morros")
// que avança devagar e inclina a câmera conforme o mouse.
//
// Cuidados de performance e acessibilidade:
// - Se o three.js não carregar ou o aparelho não tiver WebGL, o canvas some
//   e o site continua igual ao de antes (só sem o fundo).
// - Pausa a renderização quando o hero sai da tela ou a aba fica oculta,
//   pra não gastar bateria/CPU à toa enquanto a pessoa lê o resto do site.
// - Com "reduzir movimento" ativo no sistema, desenha o relevo parado.
// - Menos vértices e pixel ratio limitado em telas pequenas.
(function () {
    const canvas = document.getElementById("hero-3d");
    if (!canvas) return;

    const hero = canvas.closest(".hero");

    if (!window.THREE) {
        canvas.remove();
        return;
    }

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
    } catch (err) {
        canvas.remove();
        return;
    }

    const isSmall = window.matchMedia("(max-width: 900px)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 2));

    // Cores puxadas das variáveis do style.css, pra ficar sempre no tema do site
    const css = getComputedStyle(document.documentElement);
    const accent = new THREE.Color(css.getPropertyValue("--accent").trim() || "#4f8ef7");
    const bg = new THREE.Color(css.getPropertyValue("--bg").trim() || "#050507");

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(bg, 16, 60);

    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
    camera.position.set(0, 7, 18);

    // Terreno: plano deitado, altura de cada vértice = soma de ondas senoidais
    const SEG_X = isSmall ? 60 : 100;
    const SEG_Z = isSmall ? 45 : 75;
    const geo = new THREE.PlaneGeometry(80, 60, SEG_X, SEG_Z);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const baseX = new Float32Array(pos.count);
    const baseZ = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
        baseX[i] = pos.getX(i);
        baseZ[i] = pos.getZ(i);
    }

    function height(x, z) {
        return Math.sin(x * 0.18) * Math.cos(z * 0.15) * 2.2
             + Math.sin(x * 0.07 + z * 0.11) * 3.0
             + Math.sin(x * 0.41 - z * 0.33) * 0.5;
    }

    const wire = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({ color: accent, wireframe: true, transparent: true, opacity: 0.38 })
    );
    const dots = new THREE.Points(
        geo,
        new THREE.PointsMaterial({ color: accent, size: 0.11, transparent: true, opacity: 1 })
    );
    // Relevo mais baixo: passa por baixo da foto e dos textos, não por dentro
    wire.position.y = dots.position.y = -3;
    scene.add(wire, dots);

    function updateTerrain(t) {
        const travel = t * 2.2;
        for (let i = 0; i < pos.count; i++) {
            pos.setY(i, height(baseX[i], baseZ[i] - travel));
        }
        pos.needsUpdate = true;
    }

    function resize() {
        const w = hero.clientWidth;
        const h = hero.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    }
    window.addEventListener("resize", resize);
    resize();

    // Parallax suave com o mouse (em touch fica centralizado)
    let targetX = 0, targetY = 0, camX = 0, camY = 0;
    window.addEventListener("mousemove", (e) => {
        targetX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    function draw(t) {
        camX += (targetX - camX) * 0.05;
        camY += (targetY - camY) * 0.05;
        camera.position.x = camX * 4;
        camera.position.y = 7 - camY * 2;
        camera.lookAt(0, 0, -10);
        updateTerrain(t);
        renderer.render(scene, camera);
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
        draw(0);
        window.addEventListener("resize", () => draw(0));
        return;
    }

    // Loop que só roda com o hero visível e a aba ativa.
    // "elapsed" só avança enquanto está rodando, então ao voltar o relevo
    // continua de onde parou em vez de dar um salto.
    let heroVisible = true;
    let running = false;
    let elapsed = 0;
    let last = 0;

    function loop(now) {
        if (!heroVisible || document.hidden) {
            running = false;
            return;
        }
        elapsed += Math.min((now - last) / 1000, 0.1);
        last = now;
        draw(elapsed);
        requestAnimationFrame(loop);
    }

    function start() {
        if (running || !heroVisible || document.hidden) return;
        running = true;
        last = performance.now();
        requestAnimationFrame(loop);
    }

    if ("IntersectionObserver" in window) {
        new IntersectionObserver((entries) => {
            heroVisible = entries[0].isIntersecting;
            start();
        }).observe(hero);
    }
    document.addEventListener("visibilitychange", start);

    start();
})();

// Fundo 3D do hero em WebGL puro, sem biblioteca: um relevo em malha
// ("mar de morros") que avança devagar e inclina a câmera conforme o mouse.
//
// Por que sem three.js: o efeito só precisa de uma malha, uma câmera e
// névoa. A biblioteca inteira pesava ~150 KB compactados; este arquivo
// faz o mesmo em poucos KB.
//
// Como funciona:
// - A grade (posições x/z) é enviada à GPU uma vez só. A altura de cada
//   vértice é calculada no vertex shader a partir do tempo, então a CPU
//   praticamente não trabalha a cada frame.
// - A malha é desenhada duas vezes: como linhas (wireframe) e como pontos.
//
// Cuidados de performance e acessibilidade:
// - Sem WebGL (ou se o shader falhar), o canvas some e o site continua igual.
// - Pausa a renderização quando o hero sai da tela ou a aba fica oculta.
// - Com "reduzir movimento" ativo no sistema, desenha o relevo parado.
// - Menos vértices e pixel ratio limitado em telas pequenas.
(function () {
    const canvas = document.getElementById("hero-3d");
    if (!canvas) return;

    const hero = canvas.closest(".hero");
    const gl = canvas.getContext("webgl", { antialias: true, alpha: true, powerPreference: "low-power" });
    if (!gl) {
        canvas.remove();
        return;
    }

    const isSmall = window.matchMedia("(max-width: 900px)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 2);

    // Cores puxadas das variáveis do style.css, pra ficar sempre no tema do site
    function cssColor(name, fallback) {
        const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
        const n = parseInt(hex.replace("#", ""), 16);
        return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
    }
    const accent = cssColor("--accent", "#4f8ef7");
    const bg = cssColor("--bg", "#050507");

    // ---------- Shaders ----------
    const VERT = `
        attribute vec2 aGrid;          // posição x/z do vértice na grade
        uniform mat4 uProj;
        uniform mat4 uView;
        uniform float uTravel;         // quanto o relevo já "andou"
        uniform float uPointSize;      // tamanho do ponto (já multiplicado pela escala da tela)
        varying float vDepth;

        float height(float x, float z) {
            return sin(x * 0.18) * cos(z * 0.15) * 2.2
                 + sin(x * 0.07 + z * 0.11) * 3.0
                 + sin(x * 0.41 - z * 0.33) * 0.5;
        }

        void main() {
            float y = height(aGrid.x, aGrid.y - uTravel) - 3.0;
            vec4 mv = uView * vec4(aGrid.x, y, aGrid.y, 1.0);
            vDepth = -mv.z;
            gl_PointSize = uPointSize / vDepth;
            gl_Position = uProj * mv;
        }
    `;

    const FRAG = `
        precision mediump float;
        uniform vec3 uColor;
        uniform vec3 uFogColor;
        uniform float uOpacity;
        varying float vDepth;

        void main() {
            // Névoa linear: some no fundo, entre 16 e 60 unidades de distância
            float fog = smoothstep(16.0, 60.0, vDepth);
            gl_FragColor = vec4(mix(uColor, uFogColor, fog), uOpacity);
        }
    `;

    function compile(type, src) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    }

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    if (vs && fs) {
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
    }
    if (!vs || !fs || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
        canvas.remove();
        return;
    }
    gl.useProgram(program);

    const loc = {
        grid: gl.getAttribLocation(program, "aGrid"),
        proj: gl.getUniformLocation(program, "uProj"),
        view: gl.getUniformLocation(program, "uView"),
        travel: gl.getUniformLocation(program, "uTravel"),
        pointSize: gl.getUniformLocation(program, "uPointSize"),
        color: gl.getUniformLocation(program, "uColor"),
        fogColor: gl.getUniformLocation(program, "uFogColor"),
        opacity: gl.getUniformLocation(program, "uOpacity"),
    };

    // ---------- Grade: 80 x 60 unidades ----------
    const SEG_X = isSmall ? 60 : 100;
    const SEG_Z = isSmall ? 45 : 75;
    const COLS = SEG_X + 1;
    const ROWS = SEG_Z + 1;
    const WIDTH = 80, DEPTH = 60;

    const verts = new Float32Array(COLS * ROWS * 2);
    for (let iz = 0; iz < ROWS; iz++) {
        for (let ix = 0; ix < COLS; ix++) {
            const i = (iz * COLS + ix) * 2;
            verts[i] = (ix / SEG_X - 0.5) * WIDTH;
            verts[i + 1] = (iz / SEG_Z - 0.5) * DEPTH;
        }
    }

    // Arestas do wireframe: horizontais, verticais e a diagonal de cada
    // quadrado (a malha é feita de triângulos, como a do three.js)
    const edges = [];
    const v = (ix, iz) => iz * COLS + ix;
    for (let iz = 0; iz < ROWS; iz++) {
        for (let ix = 0; ix < COLS; ix++) {
            if (ix < SEG_X) edges.push(v(ix, iz), v(ix + 1, iz));
            if (iz < SEG_Z) edges.push(v(ix, iz), v(ix, iz + 1));
            if (ix < SEG_X && iz < SEG_Z) edges.push(v(ix + 1, iz), v(ix, iz + 1));
        }
    }
    const lineIndex = new Uint16Array(edges);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc.grid);
    gl.vertexAttribPointer(loc.grid, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, lineIndex, gl.STATIC_DRAW);

    gl.uniform3fv(loc.color, accent);
    gl.uniform3fv(loc.fogColor, bg);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    // ---------- Câmera (matrizes 4x4 em coluna, como o WebGL espera) ----------
    function perspective(fovDeg, aspect, near, far) {
        const f = 1 / Math.tan((fovDeg * Math.PI) / 360);
        const nf = 1 / (near - far);
        return new Float32Array([
            f / aspect, 0, 0, 0,
            0, f, 0, 0,
            0, 0, (far + near) * nf, -1,
            0, 0, 2 * far * near * nf, 0,
        ]);
    }

    function lookAt(ex, ey, ez, tx, ty, tz) {
        let zx = ex - tx, zy = ey - ty, zz = ez - tz;
        let len = Math.hypot(zx, zy, zz);
        zx /= len; zy /= len; zz /= len;
        // eixo x = up(0,1,0) × z
        let xx = zz, xy = 0, xz = -zx;
        len = Math.hypot(xx, xz);
        xx /= len; xz /= len;
        // eixo y = z × x
        const yx = zy * xz - zz * xy;
        const yy = zz * xx - zx * xz;
        const yz = zx * xy - zy * xx;
        return new Float32Array([
            xx, yx, zx, 0,
            xy, yy, zy, 0,
            xz, yz, zz, 0,
            -(xx * ex + xy * ey + xz * ez),
            -(yx * ex + yy * ey + yz * ez),
            -(zx * ex + zy * ey + zz * ez),
            1,
        ]);
    }

    let cssHeight = 1;

    function resize() {
        const w = hero.clientWidth;
        const h = hero.clientHeight;
        cssHeight = h;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniformMatrix4fv(loc.proj, false, perspective(55, w / h, 0.1, 200));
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
        gl.uniformMatrix4fv(loc.view, false, lookAt(camX * 4, 7 - camY * 2, 18, 0, 0, -10));
        gl.uniform1f(loc.travel, t * 2.2);

        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        // Wireframe. 0.62 reproduz o visual antigo: o three.js desenhava cada
        // aresta interna duas vezes (uma por triângulo) com opacidade 0.38
        gl.uniform1f(loc.opacity, 0.62);
        gl.drawElements(gl.LINES, lineIndex.length, gl.UNSIGNED_SHORT, 0);

        // Pontos nos vértices (0.11 de tamanho, diminuindo com a distância)
        gl.uniform1f(loc.opacity, 1);
        gl.uniform1f(loc.pointSize, 0.11 * dpr * cssHeight * 0.5);
        gl.drawArrays(gl.POINTS, 0, COLS * ROWS);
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
        if (!heroVisible || document.hidden || gl.isContextLost()) {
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

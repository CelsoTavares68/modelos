  const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const levelElement = document.getElementById('level');
const highScoreElement = document.getElementById('highScore');
const btnPause = document.getElementById('btnPause');
const themeSelect = document.getElementById('themeSelect');
const boardWrap = document.querySelector('.board-wrap');

// Encaixa o tabuleiro no espaço real que sobra entre os painéis e os
// botões, mantendo a proporção 10x15. Medir a área de verdade (em vez de
// confiar em unidades de container do CSS, que nem todo aparelho entende)
// garante que o tabuleiro nunca fique alto demais: sem isso, em telas de
// celular ele transbordava para cima e as peças desciam por trás do
// painel de pontos. Quem encolhe é o tabuleiro; painéis e botões ficam
// sempre inteiros, no mesmo lugar.
function fitBoard() {
    if (!boardWrap) return;
    const availableWidth = boardWrap.clientWidth;
    const availableHeight = boardWrap.clientHeight;
    if (!availableWidth || !availableHeight) return;
    const width = Math.floor(Math.min(availableWidth, availableHeight * 2 / 3, 400));
    if (width <= 0) return;
    canvas.style.width = width + 'px';
    canvas.style.height = Math.floor(width * 3 / 2) + 'px';
}

window.addEventListener('resize', fitBoard);
window.addEventListener('orientationchange', fitBoard);
if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', fitBoard);
}
if (typeof ResizeObserver !== 'undefined' && boardWrap) {
    new ResizeObserver(fitBoard).observe(boardWrap);
}

// --- 1. CONFIGURAÇÃO DE ÁUDIOS ---
const sfxAbertura = new Audio('abertura.mp3');
const sfxDescida = new Audio('descida.mp3');
const sfxPares = new Audio('formarpares.mp3');
const sfxMilPontos = new Audio('mil-pontos.mp3');
const sfxFim = new Audio('fim.mp3');

function playSFX(audio) {
    audio.pause();
    audio.currentTime = 0;
    audio.play().catch(e => console.log("Audio play blocked"));
}

// --- 2. CONFIGURAÇÕES E ESTADO DO JOGO ---
const ROWS = 15;
const COLS = 10;
const BLOCK_SIZE = 40;
const FRUITS = ['🍎', '🍇', '🍊', '🍌', '💎', '🍓', '🥝'];

// Pedras preciosas desenhadas (não é emoji): cada uma tem formato E cor
// próprios, para diferenciar pelo formato também, não só pela cor.
// Pontos em coordenadas de -1 a 1, centradas na casa do tabuleiro.
const GEMS = [
    { // 0 - Diamante (lapidação clássica, azul-claro)
        light: '#ecfeff', base: '#22d3ee', dark: '#0284c7',
        points: [[-0.88, -0.32], [-0.45, -0.78], [0.45, -0.78], [0.88, -0.32], [0, 0.9]]
    },
    { // 1 - Rubi (redondo, vermelho)
        light: '#ffc4d6', base: '#ff2d55', dark: '#b3002e',
        points: Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2;
            return [Math.cos(a) * 0.82, Math.sin(a) * 0.82];
        })
    },
    { // 2 - Esmeralda (retangular de cantos cortados, verde)
        light: '#ccffdd', base: '#00e065', dark: '#007a3d',
        points: [[-0.42, -0.85], [0.42, -0.85], [0.72, -0.55], [0.72, 0.55],
                 [0.42, 0.85], [-0.42, 0.85], [-0.72, 0.55], [-0.72, -0.55]]
    },
    { // 3 - Safira (gota, azul)
        light: '#dbeafe', base: '#2979ff', dark: '#0d2fb8',
        points: [[0, -0.92], [0.38, -0.45], [0.72, 0.05], [0.66, 0.55],
                 [0.35, 0.85], [-0.35, 0.85], [-0.66, 0.55], [-0.72, 0.05], [-0.38, -0.45]]
    },
    { // 4 - Ametista (hexágono, roxo)
        light: '#f5d0fe', base: '#c026ff', dark: '#6b21a8',
        points: [[0, -0.9], [0.78, -0.45], [0.78, 0.45], [0, 0.9], [-0.78, 0.45], [-0.78, -0.45]]
    },
    { // 5 - Topázio (navete/marquesa, amarelo-âmbar)
        light: '#fff8e1', base: '#ffab00', dark: '#b45309',
        points: [[0, -0.95], [0.42, -0.55], [0.55, 0], [0.42, 0.55],
                 [0, 0.95], [-0.42, 0.55], [-0.55, 0], [-0.42, -0.55]]
    },
    { // 6 - Quartzo rosa (coração, rosa)
        light: '#ffe4ec', base: '#ff4081', dark: '#be185d',
        points: [[0, -0.35], [0.35, -0.75], [0.75, -0.62], [0.88, -0.2],
                 [0.62, 0.35], [0, 0.9], [-0.62, 0.35], [-0.88, -0.2],
                 [-0.75, -0.62], [-0.35, -0.75]]
    }
];

// Flores desenhadas (não é emoji), no mesmo capricho das pedras preciosas:
// cada uma tem formato E cor próprios, vibrantes no fundo escuro.
const FLOWERS = [
    { // 0 - Rosa vermelha (pétalas em camadas + miolo em espiral)
        kind: 'rose', petals: 6, shape: 'round', len: 0.95, wid: 0.44,
        light: '#ff8fab', base: '#ff2d55', dark: '#a4133c', glow: '#ff2d55',
        center: '#ff5c7a', centerDark: '#800f2f', centerR: 0.30
    },
    { // 1 - Violeta roxa (5 pétalas arredondadas, miolo amarelo)
        kind: 'petals', petals: 5, shape: 'round', len: 0.90, wid: 0.48,
        light: '#e9d5ff', base: '#a855f7', dark: '#6d28d9', glow: '#a855f7',
        center: '#ffd60a', centerDark: '#f59e0b', centerR: 0.24
    },
    { // 2 - Flor laranja (8 pétalas largas, miolo marrom)
        kind: 'petals', petals: 8, shape: 'round', len: 0.94, wid: 0.36,
        light: '#ffd166', base: '#ff7b00', dark: '#c1440e', glow: '#ff7b00',
        center: '#8a4b16', centerDark: '#4a2405', centerR: 0.30, dots: true
    },
    { // 3 - Girassol (muitas pétalas finas amarelas, centro marrom grande)
        kind: 'petals', petals: 16, shape: 'pointed', len: 0.99, wid: 0.17,
        light: '#fff3b0', base: '#ffd60a', dark: '#e07b00', glow: '#ffd60a',
        center: '#8a5a1e', centerDark: '#4a2c08', centerR: 0.38, dots: true
    },
    { // 4 - Tulipa rosa (formato de cálice, com folhinha verde)
        kind: 'tulip', petals: 3, shape: 'round', len: 0.95, wid: 0.40,
        light: '#ffc2d9', base: '#ff5da2', dark: '#c9184a', glow: '#ff5da2',
        center: '#ff8fab', centerDark: '#a4133c', centerR: 0.20
    },
    { // 5 - Flor azul (5 pétalas pontudas em estrela, miolo branco)
        kind: 'petals', petals: 5, shape: 'pointed', len: 0.99, wid: 0.36,
        light: '#bfdbfe', base: '#2f7bff', dark: '#1e40af', glow: '#2f7bff',
        center: '#ffffff', centerDark: '#fbbf24', centerR: 0.22
    },
    { // 6 - Margarida branca (pétalas alongadas, centro amarelo)
        kind: 'petals', petals: 12, shape: 'long', len: 0.96, wid: 0.21,
        light: '#ffffff', base: '#f8fafc', dark: '#b6c4d6', glow: '#ffe66d',
        center: '#ffb703', centerDark: '#d97706', centerR: 0.31, dots: true
    }
];

// Pétala apontando para cima, em coordenadas -1 a 1 centradas na flor.
// Os mesmos comandos servem para o canvas e para o SVG da próxima peça.
function petalCommands(len, wid, shape) {
    if (shape === 'pointed') {
        return [['M', 0, -0.08],
                ['Q', wid, -len * 0.45, 0, -len],
                ['Q', -wid, -len * 0.45, 0, -0.08], ['Z']];
    }
    if (shape === 'long') {
        return [['M', 0, -0.08],
                ['C', wid, -len * 0.30, wid * 0.9, -len * 0.78, 0, -len],
                ['C', -wid * 0.9, -len * 0.78, -wid, -len * 0.30, 0, -0.08], ['Z']];
    }
    // 'round': pétala larga e arredondada.
    return [['M', 0, -0.08],
            ['C', wid, -len * 0.22, wid * 1.05, -len * 0.72, 0, -len],
            ['C', -wid * 1.05, -len * 0.72, -wid, -len * 0.22, 0, -0.08], ['Z']];
}

// Cálice da tulipa + folhinha, também em coordenadas -1 a 1.
function tulipCommands() {
    return [
        { fill: 'leaf', cmds: [['M', -0.08, 0.55],
            ['C', -0.75, 0.45, -0.95, 0.85, -0.92, 0.98],
            ['C', -0.45, 0.95, -0.10, 0.85, 0.02, 0.68], ['Z']] },
        { fill: 'dark', cmds: [['M', -0.62, -0.55],
            ['C', -0.68, 0.10, -0.45, 0.62, 0, 0.72],
            ['C', -0.28, 0.30, -0.30, -0.25, -0.38, -0.72],
            ['C', -0.48, -0.62, -0.56, -0.58, -0.62, -0.55], ['Z']] },
        { fill: 'dark', cmds: [['M', 0.62, -0.55],
            ['C', 0.68, 0.10, 0.45, 0.62, 0, 0.72],
            ['C', 0.28, 0.30, 0.30, -0.25, 0.38, -0.72],
            ['C', 0.48, -0.62, 0.56, -0.58, 0.62, -0.55], ['Z']] },
        { fill: 'base', cmds: [['M', -0.40, -0.68],
            ['C', -0.42, -0.10, -0.30, 0.45, 0, 0.72],
            ['C', 0.30, 0.45, 0.42, -0.10, 0.40, -0.68],
            ['C', 0.22, -0.52, 0.10, -0.60, 0, -0.88],
            ['C', -0.10, -0.60, -0.22, -0.52, -0.40, -0.68], ['Z']] }
    ];
}

function traceCommands(g, cmds, cx, cy, r) {
    g.beginPath();
    cmds.forEach(cmd => {
        if (cmd[0] === 'M') g.moveTo(cx + cmd[1] * r, cy + cmd[2] * r);
        else if (cmd[0] === 'L') g.lineTo(cx + cmd[1] * r, cy + cmd[2] * r);
        else if (cmd[0] === 'Q') g.quadraticCurveTo(
            cx + cmd[1] * r, cy + cmd[2] * r, cx + cmd[3] * r, cy + cmd[4] * r);
        else if (cmd[0] === 'C') g.bezierCurveTo(
            cx + cmd[1] * r, cy + cmd[2] * r, cx + cmd[3] * r, cy + cmd[4] * r,
            cx + cmd[5] * r, cy + cmd[6] * r);
        else if (cmd[0] === 'Z') g.closePath();
    });
}

function svgCommands(cmds, scale, center) {
    return cmds.map(cmd => {
        if (cmd[0] === 'Z') return 'Z';
        const nums = [];
        for (let i = 1; i < cmd.length; i += 2) {
            nums.push((center + cmd[i] * scale).toFixed(1) + ',' +
                      (center + cmd[i + 1] * scale).toFixed(1));
        }
        return cmd[0] + nums.join(' ');
    }).join(' ');
}

function flowerSvg(idx) {
    const flower = FLOWERS[idx];
    let inner = '';
    if (flower.kind === 'tulip') {
        inner = tulipCommands().map(part => {
            const fill = part.fill === 'leaf' ? '#22c55e'
                : part.fill === 'dark' ? flower.dark : flower.base;
            return `<path d="${svgCommands(part.cmds, 10, 12)}" fill="${fill}" ` +
                `stroke="${flower.light}" stroke-width="0.8" stroke-linejoin="round"/>`;
        }).join('');
    } else {
        const layer = (count, len, wid, rot, fill) => {
            const d = svgCommands(petalCommands(len, wid, flower.shape), 10, 12);
            let out = '';
            for (let i = 0; i < count; i++) {
                const angle = rot + (360 / count) * i;
                out += `<path d="${d}" fill="${fill}" stroke="${flower.dark}" ` +
                    `stroke-width="0.7" stroke-linejoin="round" ` +
                    `transform="rotate(${angle.toFixed(1)} 12 12)"/>`;
            }
            return out;
        };
        inner = layer(flower.petals, flower.len, flower.wid, 0, flower.base);
        if (flower.kind === 'rose') {
            inner += layer(5, 0.62, 0.36, 36, flower.light);
            inner += `<circle cx="12" cy="12" r="2.6" fill="${flower.center}" ` +
                `stroke="${flower.centerDark}" stroke-width="0.9"/>` +
                `<path d="M12,12 m-1.6,0 a1.6,1.6 0 1,1 1.6,1.6 a1.1,1.1 0 1,0 -1.1,-1.1" ` +
                `fill="none" stroke="${flower.centerDark}" stroke-width="0.8"/>`;
        } else {
            inner += `<circle cx="12" cy="12" r="${(flower.centerR * 10).toFixed(1)}" ` +
                `fill="${flower.center}" stroke="${flower.centerDark}" stroke-width="1"/>`;
        }
    }
    return `<svg viewBox="0 0 24 24" aria-hidden="true" ` +
        `style="filter:drop-shadow(0 0 3px ${flower.glow})">${inner}</svg>`;
}

// Cada flor é pré-renderizada uma única vez num canvas fora de tela
// (pétalas com degradê, miolo e glow suave) e reutilizada com drawImage.
const flowerSprites = [];

function renderFlowerSprite(idx) {
    const flower = FLOWERS[idx];
    const SIZE = 112;          // desenhado em 2x e exibido em 56px
    const cx = SIZE / 2, cy = SIZE / 2, r = 34;
    const sprite = document.createElement('canvas');
    sprite.width = SIZE;
    sprite.height = SIZE;
    const g = sprite.getContext('2d');

    const petalLayer = (count, len, wid, rot, light, base, dark) => {
        const cmds = petalCommands(len, wid, flower.shape);
        for (let i = 0; i < count; i++) {
            g.save();
            g.translate(cx, cy);
            g.rotate(rot + (Math.PI * 2 / count) * i);
            const gradient = g.createLinearGradient(0, 0, 0, -len * r);
            gradient.addColorStop(0, dark);
            gradient.addColorStop(0.45, base);
            gradient.addColorStop(1, light);
            traceCommands(g, cmds, 0, 0, r);
            g.fillStyle = gradient;
            g.fill();
            g.strokeStyle = "rgba(255,255,255,0.35)";
            g.lineWidth = 1.4;
            g.lineJoin = "round";
            g.stroke();
            // Veio central da pétala.
            g.beginPath();
            g.moveTo(0, -r * 0.14);
            g.quadraticCurveTo(r * 0.03, -len * r * 0.55, 0, -len * r * 0.88);
            g.strokeStyle = "rgba(255,255,255,0.45)";
            g.lineWidth = 1.6;
            g.lineCap = "round";
            g.stroke();
            g.restore();
        }
    };

    // Glow suave na cor da flor.
    g.shadowColor = flower.glow;
    g.shadowBlur = 16;

    if (flower.kind === 'tulip') {
        tulipCommands().forEach(part => {
            traceCommands(g, part.cmds, cx, cy, r);
            if (part.fill === 'leaf') {
                g.fillStyle = '#22c55e';
            } else {
                const gradient = g.createLinearGradient(cx, cy - r, cx, cy + r * 0.75);
                gradient.addColorStop(0, flower.light);
                gradient.addColorStop(0.5, part.fill === 'dark' ? flower.dark : flower.base);
                gradient.addColorStop(1, flower.dark);
                g.fillStyle = gradient;
            }
            g.fill();
            g.shadowBlur = 0;
            g.strokeStyle = "rgba(255,255,255,0.55)";
            g.lineWidth = 1.6;
            g.lineJoin = "round";
            g.stroke();
        });
        return sprite;
    }

    petalLayer(flower.petals, flower.len, flower.wid, 0,
               flower.light, flower.base, flower.dark);
    g.shadowBlur = 0;

    if (flower.kind === 'rose') {
        petalLayer(5, 0.62, 0.36, Math.PI / 5,
                   '#ffd6e0', flower.light, flower.base);
        // Miolo em espiral.
        const gradient = g.createRadialGradient(
            cx - r * 0.1, cy - r * 0.12, r * 0.03, cx, cy, r * flower.centerR);
        gradient.addColorStop(0, flower.light);
        gradient.addColorStop(1, flower.base);
        g.beginPath();
        g.arc(cx, cy, r * flower.centerR, 0, Math.PI * 2);
        g.fillStyle = gradient;
        g.fill();
        g.strokeStyle = flower.centerDark;
        g.lineWidth = 2.2;
        g.lineCap = "round";
        g.beginPath();
        for (let t = 0; t <= Math.PI * 5; t += 0.25) {
            const rad = r * flower.centerR * 0.85 * (t / (Math.PI * 5));
            const x = cx + Math.cos(t) * rad;
            const y = cy + Math.sin(t) * rad;
            if (t === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
        return sprite;
    }

    // Miolo com degradê e sementinhas.
    const centerGradient = g.createRadialGradient(
        cx - r * flower.centerR * 0.4, cy - r * flower.centerR * 0.45,
        r * 0.03, cx, cy, r * flower.centerR);
    centerGradient.addColorStop(0, flower.center);
    centerGradient.addColorStop(1, flower.centerDark);
    g.beginPath();
    g.arc(cx, cy, r * flower.centerR, 0, Math.PI * 2);
    g.fillStyle = centerGradient;
    g.fill();
    g.strokeStyle = "rgba(255,255,255,0.5)";
    g.lineWidth = 1.4;
    g.stroke();
    if (flower.dots) {
        g.fillStyle = "rgba(0,0,0,0.35)";
        for (let i = 0; i < 10; i++) {
            const a = i * 2.39996; // ângulo áureo: espalha sem alinhar
            const rad = r * flower.centerR * (0.25 + 0.65 * ((i * 37 % 10) / 10));
            g.beginPath();
            g.arc(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, 2.1, 0, Math.PI * 2);
            g.fill();
        }
    }
    // Pontinho de luz no miolo.
    g.beginPath();
    g.ellipse(cx - r * flower.centerR * 0.35, cy - r * flower.centerR * 0.4,
              r * 0.07, r * 0.04, -0.6, 0, Math.PI * 2);
    g.fillStyle = "rgba(255,255,255,0.85)";
    g.fill();

    return sprite;
}

function drawFlower(cx, cy, idx) {
    if (!flowerSprites[idx]) flowerSprites[idx] = renderFlowerSprite(idx);
    ctx.drawImage(flowerSprites[idx], cx - 28, cy - 28, 56, 56);
}

const nextPieceElement = document.getElementById('nextPiece');

const savedTheme = localStorage.getItem('fruitColumnsTheme');
// Quem tinha escolhido as antigas pedrinhas abre direto nas flores.
let currentTheme = savedTheme === 'stones' ? 'flowers'
    : ['fruits', 'flowers', 'gems'].includes(savedTheme) ? savedTheme : 'fruits';

function currentSymbols() {
    return FRUITS;
}

let score = 0;
let level = 1;
let speed = 1100;
let isPaused = true;
let hasStarted = false;
let isProcessingCombo = false;
let gameLoop = null;
let board = Array(ROWS).fill().map(() => Array(COLS).fill(null));
let blinkingBlocks = [];
let lastMilestone = 0;
let nextPiece = randomPiece();
let comboCount = 0;
let particles = [];
let comboMessages = [];

let highScore = parseInt(localStorage.getItem('fruitColumnsHighScore')) || 0;
highScoreElement.innerText = highScore;

let piece = randomPiece();

function randomPiece() {
    return {
        x: Math.floor(COLS / 2) - 1,
        y: 0,
        items: [
            Math.floor(Math.random() * FRUITS.length),
            Math.floor(Math.random() * FRUITS.length),
            Math.floor(Math.random() * FRUITS.length)
        ]
    };
}

// --- 3. RENDERIZAÇÃO ---
function draw(showBlinking = true) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Fundo do tabuleiro em degradê azul-marinho, com colunas
    // alternadas bem de leve para guiar o olho (só visual).
    const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.addColorStop(0, "#0b2350");
    bg.addColorStop(0.55, "#071633");
    bg.addColorStop(1, "#040c1f");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
    for (let i = 0; i < COLS; i += 2) {
        ctx.fillRect(i * BLOCK_SIZE, 0, BLOCK_SIZE, canvas.height);
    }

    ctx.strokeStyle = "rgba(157, 184, 228, 0.10)";
    for(let i=0; i<COLS; i++){
        for(let j=0; j<ROWS; j++){
            ctx.strokeRect(i*BLOCK_SIZE, j*BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
        }
    }
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (board[r][c] !== null) {
                const isBlinking = blinkingBlocks.some(b => b.r === r && b.c === c);
                if (!isBlinking || showBlinking) {
                    drawBlock(c, r, board[r][c]);
                }
            }
        }
    }

    if (!isProcessingCombo) {
        piece.items.forEach((fruitIdx, i) => {
            if (piece.y + i < ROWS) {
                drawBlock(piece.x, piece.y + i, fruitIdx);
            }
        });
    }

    if (isPaused && blinkingBlocks.length === 0) {
        ctx.fillStyle = "rgba(4, 12, 31, 0.72)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // Painel azul-marinho com filete vermelho, igual aos da tela.
        const pw = 330, ph = 104;
        const px = (canvas.width - pw) / 2, py = canvas.height / 2 - ph / 2;
        const panel = ctx.createLinearGradient(0, py, 0, py + ph);
        panel.addColorStop(0, "#14366e");
        panel.addColorStop(1, "#0a1f44");
        ctx.fillStyle = panel;
        ctx.strokeStyle = "#2f5aa8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(px, py, pw, ph, 18); else ctx.rect(px, py, pw, ph);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#e63946";
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(px + 18, py + ph - 9, pw - 36, 4, 2); else ctx.rect(px + 18, py + ph - 9, pw - 36, 4);
        ctx.fill();
        ctx.fillStyle = "white";
        ctx.font = "900 30px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(hasStarted ? "PAUSADO" : "ESCOLHA E INICIE", canvas.width / 2, canvas.height / 2 - 4);
    }
    drawComboMessages();
    updateParticles();
    particles.forEach(p => {
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / 20;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore(); 
    });

    if (particles.length > 0 || blinkingBlocks.length > 0 || comboMessages.length > 0) {
        requestAnimationFrame(() => draw(showBlinking));
    }
}

function gemSvg(idx) {
    const gem = GEMS[idx];
    const toSvg = scale => gem.points
        .map(([px, py]) => `${(12 + px * 10 * scale).toFixed(1)},${(12 + py * 10 * scale).toFixed(1)}`)
        .join(' ');
    return `<svg viewBox="0 0 24 24" aria-hidden="true" style="filter:drop-shadow(0 0 4px ${gem.base})">` +
        `<defs><radialGradient id="gemGrad${idx}" cx="35%" cy="30%" r="80%">` +
        `<stop offset="0%" stop-color="${gem.light}"/>` +
        `<stop offset="45%" stop-color="${gem.base}"/>` +
        `<stop offset="100%" stop-color="${gem.dark}"/>` +
        `</radialGradient></defs>` +
        `<polygon points="${toSvg(1)}" fill="url(#gemGrad${idx})" stroke="${gem.light}" stroke-width="1.2" stroke-linejoin="round"/>` +
        `<polygon points="${toSvg(0.55)}" fill="${gem.light}" fill-opacity="0.5" stroke="rgba(255,255,255,0.85)" stroke-width="0.7" stroke-linejoin="round"/>` +
        `<circle cx="8.6" cy="7.6" r="1.7" fill="rgba(255,255,255,0.95)"/>` +
        `</svg>`;
}

function updateNextPieceDisplay() {
    if (nextPieceElement) {
        if (currentTheme === 'gems') {
            nextPieceElement.innerHTML = nextPiece.items.map(idx => gemSvg(idx)).join("");
        } else if (currentTheme === 'flowers') {
            nextPieceElement.innerHTML = nextPiece.items.map(idx => flowerSvg(idx)).join("");
        } else {
            const emojis = nextPiece.items.map(idx => currentSymbols()[idx]).join("");
            nextPieceElement.innerText = emojis;
        }
    }
}

// Cada gema é pré-renderizada uma única vez num canvas fora de tela
// (com degradê vibrante, facetas, brilho e glow na cor da pedra) e depois
// só reutilizada com drawImage — assim o brilho não pesa no tablet.
const gemSprites = [];

function renderGemSprite(idx) {
    const gem = GEMS[idx];
    const SIZE = 112;          // desenhado em 2x e exibido em 56px
    const cx = SIZE / 2, cy = SIZE / 2, r = 34;
    const sprite = document.createElement('canvas');
    sprite.width = SIZE;
    sprite.height = SIZE;
    const g = sprite.getContext('2d');
    const trace = scale => {
        g.beginPath();
        gem.points.forEach(([px, py], i) => {
            const x = cx + px * r * scale;
            const y = cy + py * r * scale;
            if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
        });
        g.closePath();
    };

    // Glow: halo luminoso na cor da gema, como se estivesse brilhando.
    g.shadowColor = gem.base;
    g.shadowBlur = 22;
    trace(1);
    g.fillStyle = gem.base;
    g.fill();
    g.fill();
    g.shadowBlur = 0;

    // Corpo com degradê vibrante (luz no canto superior esquerdo).
    const gradient = g.createRadialGradient(cx - r * 0.4, cy - r * 0.5, r * 0.1, cx, cy, r * 1.25);
    gradient.addColorStop(0, gem.light);
    gradient.addColorStop(0.4, gem.base);
    gradient.addColorStop(1, gem.dark);
    trace(1);
    g.fillStyle = gradient;
    g.fill();

    // Facetas alternadas claras/escuras, do centro a cada vértice.
    g.save();
    trace(1);
    g.clip();
    gem.points.forEach(([px, py], i) => {
        const [nx, ny] = gem.points[(i + 1) % gem.points.length];
        g.beginPath();
        g.moveTo(cx, cy);
        g.lineTo(cx + px * r, cy + py * r);
        g.lineTo(cx + nx * r, cy + ny * r);
        g.closePath();
        g.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.20)" : "rgba(0,0,0,0.16)";
        g.fill();
    });
    g.restore();

    // Contorno luminoso.
    trace(1);
    g.strokeStyle = "rgba(255,255,255,0.9)";
    g.lineWidth = 2.4;
    g.lineJoin = "round";
    g.stroke();

    // Mesa lapidada no centro.
    trace(0.52);
    g.fillStyle = "rgba(255,255,255,0.30)";
    g.fill();
    g.strokeStyle = "rgba(255,255,255,0.75)";
    g.lineWidth = 1.6;
    g.stroke();

    // Ponto de brilho branco + faísca em cruz.
    const bx = cx - r * 0.34, by = cy - r * 0.44;
    g.beginPath();
    g.ellipse(bx, by, r * 0.2, r * 0.1, -0.6, 0, Math.PI * 2);
    g.fillStyle = "rgba(255,255,255,0.95)";
    g.fill();
    g.strokeStyle = "rgba(255,255,255,0.9)";
    g.lineWidth = 2;
    g.lineCap = "round";
    const s = r * 0.3;
    g.beginPath();
    g.moveTo(bx - s, by); g.lineTo(bx + s, by);
    g.moveTo(bx, by - s); g.lineTo(bx, by + s);
    g.stroke();

    return sprite;
}

function drawGem(cx, cy, idx) {
    if (!gemSprites[idx]) gemSprites[idx] = renderGemSprite(idx);
    ctx.drawImage(gemSprites[idx], cx - 28, cy - 28, 56, 56);
}

function drawBlock(x, y, fruitIdx) {
    // A fruta é emoji desenhado com fillText, que herda a transparência
    // do fillStyle atual. O fundo do tabuleiro usa branco a 3% nas
    // colunas alternadas; sem restaurar aqui, as peças desciam quase
    // invisíveis, como por trás de um painel escuro (defeito da v1.4-1.7).
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#ffffff";
    if (currentTheme === 'gems') {
        drawGem(x * BLOCK_SIZE + 20, y * BLOCK_SIZE + 20, fruitIdx);
        return;
    }
    if (currentTheme === 'flowers') {
        drawFlower(x * BLOCK_SIZE + 20, y * BLOCK_SIZE + 20, fruitIdx);
        return;
    }
    ctx.font = "28px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(currentSymbols()[fruitIdx], x * BLOCK_SIZE + 20, y * BLOCK_SIZE + 20);
}

// --- 4. MOVIMENTAÇÃO E COLISÃO ---
function moveDown() {
    if (isPaused || isProcessingCombo) return;
    if (!checkCollision(piece.x, piece.y + 1)) {
        piece.y++;
    } else {
        lockPiece();
    }
    draw();
}

function checkCollision(nx, ny) {
    if (nx < 0 || nx >= COLS) return true;
    // Verifica se a base da coluna de 3 peças ultrapassa o fundo
    if (ny + 2 >= ROWS) return true;
    // Verifica se alguma das 3 partes da peça colide com blocos já existentes
    for (let i = 0; i < 3; i++) {
        if (ny + i >= 0 && board[ny + i][nx] !== null) {
            return true;
        }
    }
    return false;
}

function lockPiece() {
    isProcessingCombo = true;
    piece.items.forEach((fruitIdx, i) => {
        if (piece.y + i < ROWS) board[piece.y + i][piece.x] = fruitIdx;
    });
    clearMatches();
}

// --- 5. SISTEMA DE COMBINAÇÕES ---
function clearMatches() {
    let toRemove = [];
    let matchSet = new Set();

    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            let val = board[r][c];
            if (val === null) continue;
            if (c + 2 < COLS && val === board[r][c + 1] && val === board[r][c + 2]) {
                [0, 1, 2].forEach(i => matchSet.add(`${r},${c + i}`));
            }
            if (r + 2 < ROWS && val === board[r + 1][c] && val === board[r + 2][c]) {
                [0, 1, 2].forEach(i => matchSet.add(`${r + i},${c}`));
            }
            if (r + 2 < ROWS && c + 2 < COLS && val === board[r + 1][c + 1] && val === board[r + 2][c + 2]) {
                [0, 1, 2].forEach(i => matchSet.add(`${r + i},${c + i}`));
            }
            if (r - 2 >= 0 && c + 2 < COLS && val === board[r - 1][c + 1] && val === board[r - 2][c + 2]) {
                [0, 1, 2].forEach(i => matchSet.add(`${r - i},${c + i}`));
            }
        }
    }

    matchSet.forEach(pos => {
        const [r, c] = pos.split(',').map(Number);
        toRemove.push({ r, c });
    });

    if (toRemove.length > 0) {
        blinkingBlocks = toRemove;
        playSFX(sfxPares);

        let flashes = 0;
        let flashInterval = setInterval(() => {
            flashes++;
            if (flashes > 6) {
                clearInterval(flashInterval);
                // Pontuação: 20 por peça + 10 extras por peça além da
                // terceira (3 peças = 60, 4 = 90, 5 = 120...), multiplicado
                // pelo número da cadeia: 1ª combinação x1, combo x2, x3...
                const basePoints = toRemove.length * 20 + Math.max(0, toRemove.length - 3) * 10;
                const comboMultiplier = Math.min(comboCount + 1, 10);
                const pointsGained = basePoints * comboMultiplier;

                score += pointsGained;
                scoreElement.innerText = score;

                if (comboCount > 0) {
                    createComboMessage(toRemove[0].c, toRemove[0].r, `COMBO X${comboMultiplier}!`);
                }
                comboCount++;

                toRemove.forEach(p => {
                    createParticles(p.c, p.r, "#7db4ff");
                    board[p.r][p.c] = null;
                });

                if (Math.floor(score / 1000) > lastMilestone) {
                    playSFX(sfxMilPontos);
                    lastMilestone = Math.floor(score / 1000);
                    level = Math.min(lastMilestone, 5) + 1;
                    if(levelElement) levelElement.innerText = level;
                    speed = Math.max(800, 1100 - (level * 50));
                    startGame(); 
                }

                if (score > highScore) {
                    highScore = score;
                    highScoreElement.innerText = highScore;
                    localStorage.setItem('fruitColumnsHighScore', highScore);
                }

                blinkingBlocks = [];
                applyGravity();
                setTimeout(clearMatches, 300);
            } else {
                draw(flashes % 2 === 0);
            }
        }, 100);
    } else {
        isProcessingCombo = false;
        finalizeTurn();
    }
}

function finalizeTurn() {
    // Nova lógica: Geramos a nova peça primeiro
    piece = nextPiece;
    nextPiece = randomPiece();
    comboCount = 0;
    updateNextPieceDisplay();

    // SÓ finaliza o jogo se a nova peça já nascer colidindo com algo no topo
    if (checkCollision(piece.x, piece.y)) {
        playSFX(sfxFim);
        clearInterval(gameLoop);
        setTimeout(() => {
            alert("FIM DE JOGO! Pontos: " + score);
            resetGame();
        }, 100);
    }
}

function applyGravity() {
    for (let c = 0; c < COLS; c++) {
        for (let r = ROWS - 1; r > 0; r--) {
            if (board[r][c] === null) {
                for (let k = r - 1; k >= 0; k--) {
                    if (board[k][c] !== null) {
                        board[r][c] = board[k][c];
                        board[k][c] = null;
                        break;
                    }
                }
            }
        }
    }
    draw();
}

// --- 6. CONTROLOS E FLUXO ---
document.addEventListener('contextmenu', event => event.preventDefault());

function startGame() {
    clearInterval(gameLoop);
    gameLoop = setInterval(moveDown, speed);
}

window.togglePause = function() {
    if (isProcessingCombo) return;
    if (!hasStarted) {
        hasStarted = true;
        isPaused = false;
        startGame();
        btnPause.innerText = "Pausar";
        draw();
        return;
    }
    isPaused = !isPaused;
    if (isPaused) {
        clearInterval(gameLoop);
        btnPause.innerText = "Continuar";
    } else {
        startGame();
        btnPause.innerText = "Pausar";
    }
    draw();
}

window.resetGame = function() {
    playSFX(sfxAbertura);
    board = Array(ROWS).fill().map(() => Array(COLS).fill(null));
    score = 0; level = 1; speed = 1100; isPaused = false; hasStarted = true; lastMilestone = 0;
    scoreElement.innerText = "0";
    if(levelElement) levelElement.innerText = "1";
    btnPause.innerText = "Pausar";
    isProcessingCombo = false;
    clearInterval(gameLoop);
    piece = randomPiece();
    nextPiece = randomPiece();
    updateNextPieceDisplay();
    startGame();
    draw();
}

function handleAction(type) {
    if (isPaused || isProcessingCombo) return;
    
    playSFX(sfxDescida);

    switch(type) {
        case 'left': if (piece.x > 0 && !checkCollision(piece.x - 1, piece.y)) piece.x--; break;
        case 'right': if (piece.x < COLS - 1 && !checkCollision(piece.x + 1, piece.y)) piece.x++; break;
        case 'down': moveDown(); break;
        case 'rotate': let last = piece.items.pop(); 
                       piece.items.unshift(last); 
                       break;
    }
    draw();
}

const controls = { 'btnLeft': 'left', 'btnRight': 'right', 'btnDown': 'down', 'btnRotate': 'rotate' };

Object.keys(controls).forEach(id => {
    const btn = document.getElementById(id);
    if(btn) {
        btn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            handleAction(controls[id]);
        }, { passive: false });

        btn.addEventListener('click', (e) => {
            if (e.pointerType !== 'touch') {
                handleAction(controls[id]);
            }
        });
    }
});

function createParticles(x, y, color) {
    for (let i = 0; i < 8; i++) {
        particles.push({
            x: x * BLOCK_SIZE + 20,
            y: y * BLOCK_SIZE + 20,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            life: 20,
            color: color
        });
    }
}

function updateParticles() {
    particles = particles.filter(p => p.life > 0);
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
    });
}

function createComboMessage(x, r, text) {
    comboMessages.push({
        x: x * BLOCK_SIZE,
        y: r * BLOCK_SIZE,
        text: text,
        life: 180
    });
}

function drawComboMessages() {
    comboMessages = comboMessages.filter(m => m.life > 0);
    comboMessages.forEach(m => {
        let opacity = m.life > 60 ? 1.0 : m.life / 60;
        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "#e63946";
        ctx.shadowBlur = 4;
        ctx.font = "bold 26px Arial";
        ctx.textAlign = "center";
        
        const elapsed = 180 - m.life;
        const offset = elapsed * 0.4;
        
        ctx.fillText(m.text, m.x + 20, m.y - offset);
        ctx.restore();
        m.life--;
    });
}

if (themeSelect) {
    themeSelect.value = currentTheme;
    themeSelect.addEventListener('change', () => {
        currentTheme = ['fruits', 'flowers', 'gems'].includes(themeSelect.value) ? themeSelect.value : 'fruits';
        localStorage.setItem('fruitColumnsTheme', currentTheme);
        updateNextPieceDisplay();
        draw();
    });
}

btnPause.innerText = "Iniciar";
fitBoard();
requestAnimationFrame(fitBoard);
window.addEventListener('load', fitBoard);
updateNextPieceDisplay();
draw();

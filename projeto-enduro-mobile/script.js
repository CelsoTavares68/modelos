 const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 400; canvas.height = 400;

// Impede o menu de contexto (clique direito ou segurar o dedo)
window.addEventListener('contextmenu', function (e) { 
    e.preventDefault(); 
}, false);

// Impede gestos de zoom e rolagem acidental no jogo
window.addEventListener('touchstart', function(e) {
    if (e.target.tagName === 'CANVAS') {
        e.preventDefault();
    }
}, { passive: false });

let playerX = 0, speed = 0, gameTick = 0, playerDist = 0;
let dayNumber = 1, baseGoal = 200, carsRemaining = baseGoal; 
let gameState = "PLAYING"; 
let isPaused = false;
let vitoriaTocada = false; 

// --- SISTEMA DE RECORDES ---
let odometerNow = 0;
let dayBestRecord = parseFloat(localStorage.getItem('enduro_dayBest')) || 0;
let totalBestRecord = parseFloat(localStorage.getItem('enduro_totalBest')) || 0;

// NOVOS RECORDES DE ULTRAPASSAGENS
let passDayNow = 0;                                               // 1. Ultrapassagens no dia
let passDayBest = parseInt(localStorage.getItem('enduro_passDayBest')) || 0;     // 2. Recorde do dia
let passTotalOdo = parseInt(localStorage.getItem('enduro_passTotalOdo')) || 0;   // 3. Odômetro total de carros
let passTotalBest = parseInt(localStorage.getItem('enduro_passTotalBest')) || 0; // 4. Recorde total histórico

const maxSpeed = 20; 
const STAGE_DURATION = 1620; 
const DAY_DURATION = STAGE_DURATION * 9; 
let currentTime = 0; 

let enemies = [];
let roadCurve = 0;      
let targetCurve = 0;    
let curveTimer = 0;     
let curveSpeed = 0.015; 

let leftPressTime = 0;
let rightPressTime = 0;

// v1.2: montanhas do fundo (parallax contrário à curva) e raspagem na faixa
let mountainOffset = 0;      // deslocamento acumulado das montanhas (px)
let touchingEdge = false;    // carro encostado na faixa lateral neste quadro
let wasTouchingEdge = false; // estava encostado no quadro anterior (v1.5)
let edgeRecovery = false;    // recuperando velocidade após raspar na faixa
let nextManeuverTick = 0;    // v1.4: pausa entre manobras perto do jogador

let raindrops = []; 
let lightningAlpha = 0; 

let wheelSprays = []; // Array para armazenar as partículas de spray das rodas

const sfxChuva = new Audio('chuva.mp3');
sfxChuva.loop = true;
sfxChuva.volume = 0.5; 
const sfxTrovao = new Audio('trovao.mp3');
sfxTrovao.volume = 0.2; 
const sfxVitoriaAudio = new Audio('vitoria.mp3');
const sfxDerrota = new Audio('game_over.mp3');

const videoVitoria = document.createElement('video');
videoVitoria.src = 'bandeira_vitoria.mp4';
videoVitoria.style.position = 'absolute';
videoVitoria.style.top = '55px'; videoVitoria.style.left = '0';
videoVitoria.style.width = '400px'; videoVitoria.style.height = '345px';
videoVitoria.style.display = 'none'; videoVitoria.style.zIndex = '10';
videoVitoria.muted = true; videoVitoria.load();
document.body.appendChild(videoVitoria);

const videoDerrota = document.createElement('video');
videoDerrota.src = 'game_over.mp4';
videoDerrota.style.position = 'absolute';
videoDerrota.style.top = '55px'; videoDerrota.style.left = '0';
videoDerrota.style.width = '400px'; videoDerrota.style.height = '345px';
videoDerrota.style.display = 'none'; videoDerrota.style.zIndex = '10';
videoDerrota.muted = true; videoDerrota.load();
document.body.appendChild(videoDerrota);
videoDerrota.onended = () => { videoDerrota.style.display = 'none'; };

const keys = { ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false };

function drawFinishLine(y, roadWidth, xPos) {
    const squares = 10;
    const size = roadWidth / squares;
    for (let i = 0; i < squares; i++) {
        ctx.fillStyle = (i % 2 === 0) ? "#fff" : "#000";
        ctx.fillRect(xPos - roadWidth/2 + (i * size), y, size, 10);
    }
}

 function updateUI() {
    // Distância
    if(document.getElementById('ui-dist')) document.getElementById('ui-dist').innerText = (playerDist / 1000).toFixed(1) + " KM";
    if(document.getElementById('ui-day-best')) document.getElementById('ui-day-best').innerText = dayBestRecord.toFixed(1) + " KM";
    if(document.getElementById('ui-total-now')) document.getElementById('ui-total-now').innerText = (odometerNow / 1000).toFixed(1) + " KM";
    if(document.getElementById('ui-total-best')) document.getElementById('ui-total-best').innerText = (totalBestRecord / 1000).toFixed(1) + " KM";

    // Ultrapassagens - IDs corrigidos conforme o index.html
    if(document.getElementById('ui-pass-day')) document.getElementById('ui-pass-day').innerText = passDayNow;
    if(document.getElementById('ui-passes-day-best')) document.getElementById('ui-passes-day-best').innerText = passDayBest;
    if(document.getElementById('ui-total-passes-now')) document.getElementById('ui-total-passes-now').innerText = passTotalOdo;
    if(document.getElementById('ui-passes-total-best')) document.getElementById('ui-passes-total-best').innerText = passTotalBest;
}

 function saveProgress() {
    const data = { 
        dayNumber, carsRemaining, playerDist, currentTime, odometerNow,
        passDayNow, passTotalOdo 
    };
    localStorage.setItem('enduro_save', JSON.stringify(data));
    // Salva os recordes independentemente do save do dia
    localStorage.setItem('enduro_passDayBest', passDayBest);
    localStorage.setItem('enduro_passTotalBest', passTotalBest);
    localStorage.setItem('enduro_dayBest', dayBestRecord);
    localStorage.setItem('enduro_totalBest', totalBestRecord);
}

function loadProgress() {
    const saved = localStorage.getItem('enduro_save');
    if (saved) {
        const data = JSON.parse(saved);
        dayNumber = data.dayNumber;
        carsRemaining = data.carsRemaining;
        playerDist = data.playerDist;
        currentTime = data.currentTime;
        odometerNow = data.odometerNow || 0;
        passDayNow = data.passDayNow || 0;
        passTotalOdo = data.passTotalOdo || 0;
    }
}
loadProgress();

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

window.addEventListener('keydown', e => { 
    if (keys.hasOwnProperty(e.code)) keys[e.code] = true; 
    if (audioCtx.state === 'suspended') audioCtx.resume();
});
window.addEventListener('keyup', e => { if (keys.hasOwnProperty(e.code)) keys[e.code] = false; });

function setupMobileControls() {
    const ids = { 'mobileLeft': 'ArrowLeft', 'mobileRight': 'ArrowRight' };
    Object.keys(ids).forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            const press = (e) => { e.preventDefault(); keys[ids[id]] = true; if(audioCtx.state === 'suspended') audioCtx.resume(); };
            const release = (e) => { e.preventDefault(); keys[ids[id]] = false; };
            btn.addEventListener('touchstart', press, {passive: false});
            btn.addEventListener('touchend', release, {passive: false});
            btn.addEventListener('mousedown', press);
            btn.addEventListener('mouseup', release);
        }
    });
}
setupMobileControls();

function playEngineSound() {
    if (isPaused || speed <= 0 || audioCtx.state !== 'running') return;
    let osc = audioCtx.createOscillator();
    let gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(60 + (speed * 15), audioCtx.currentTime);
    gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + 0.1);
}

function playCrashSound() {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    let osc = audioCtx.createOscillator();
    let gain = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(80, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.4);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + 0.4);
}

function togglePause() {
    if (gameState === "PLAYING" || gameState === "GOAL_REACHED") {
        isPaused = !isPaused;
        const btn = document.getElementById('pauseBtn');
        if (btn) btn.innerText = isPaused ? "Retomar" : "Pausar";
        if (isPaused) { sfxChuva.pause(); saveProgress(); }
        if (!isPaused) { audioCtx.resume(); update(); }
    }
}

  function resetGame() {
    dayNumber = 1; 
    baseGoal = 200; 
    odometerNow = 0; 
    passTotalOdo = 0; 
    passDayNow = 0; 
    
    // Ao chamar resetDay aqui, os vídeos já serão escondidos pela nova lógica acima
    resetDay();
    
    updateUI(); 
    
    if (gameState !== "PLAYING") { 
        gameState = "PLAYING"; 
        update(); 
    }
}

   function resetDay() {
    // 1. Reinicialização de Variáveis de Jogo
    currentTime = 0; 
    playerDist = 0; 
    speed = 0; 
    enemies = []; 
    touchingEdge = false;
    wasTouchingEdge = false;
    edgeRecovery = false;
    
    // --- NOVO: Limpar vídeos da tela ---
    videoDerrota.style.display = 'none';
    videoDerrota.pause();
    videoDerrota.currentTime = 0;

    videoVitoria.style.display = 'none';
    videoVitoria.pause();
    videoVitoria.currentTime = 0;

    // 2. Reinicialização de Contadores
    passDayNow = 0; 
    vitoriaTocada = false; 

    // 3. Meta de Carros
    if (dayNumber < 11) {
        carsRemaining = 200 + ((dayNumber - 1) * 10);
    } else {
        carsRemaining = 300;
    }
    
    gameState = "PLAYING"; 
    isPaused = false;
    
    if (sfxChuva) { 
        sfxChuva.pause(); 
        sfxChuva.currentTime = 0; 
    }

    saveProgress(); 
    updateUI();     
}

  function createWheelSpray(x, y, scale) {
    // 4 partículas para manter a intensidade
    for (let i = 0; i < 4; i++) {
        wheelSprays.push({
            // O segredo é somar o deslocamento (random) multiplicado pela escala
            // ao valor X e Y já transformados do carro
            x: x + (Math.random() - 0.5) * (45 * scale), 
            y: y + (2 * scale), 
            vx: (Math.random() - 0.5) * 3, 
            vy: -Math.random() * 2, 
            life: 1.0, 
            // Garante tamanho mínimo visível no horizonte
            s: Math.max(scale * (Math.random() * 4 + 2), 0.7) 
        });
    }
}

// --- CARROS DE LUXO (v1.1) ---
// Cada cor é uma marca: o jogador é a Ferrari vermelha e os adversários
// são os outros oito, cada um com sua cor e lanternas próprias.
// Desenho de traseira, no mesmo tamanho de antes (45 x 22) para não
// mudar a jogabilidade nem a colisão.
const CARROS_LUXO = {
    "#E00":    { marca: "Ferrari",     corpo: "#d40000", escuro: "#8f0000", luz: "redondas" },
    "#c0c6ce": { marca: "Porsche",     corpo: "#c0c6ce", escuro: "#7d8590", luz: "faixa" },
    "#ffd400": { marca: "Lamborghini", corpo: "#ffd400", escuro: "#b79500", luz: "ipsilon" },
    "#1450c8": { marca: "Bugatti",     corpo: "#1450c8", escuro: "#0b2f78", luz: "faixa" },
    "#ff6a00": { marca: "McLaren",     corpo: "#ff6a00", escuro: "#a84400", luz: "fina" },
    "#0b6b3a": { marca: "Aston Martin", corpo: "#0b6b3a", escuro: "#06401f", luz: "ce" },
    "#262a30": { marca: "Bentley",     corpo: "#262a30", escuro: "#0e1013", luz: "ovais" },
    "#f2ede2": { marca: "Rolls-Royce", corpo: "#f2ede2", escuro: "#b8b0a0", luz: "verticais" },
    "#6a2a91": { marca: "Maserati",    corpo: "#6a2a91", escuro: "#401759", luz: "boomerang" }
};

function drawLuxuryCar(x, y, scale, color, isPlayer = false, nightMode = false, hasFog = false, isRainy = false) {
    let s = scale * 1.2;
    if (s < 0.02 || s > 30) return;

    let w = 45 * s;
    let h = 22 * s;

    const carro = CARROS_LUXO[color] || CARROS_LUXO["#E00"];

    ctx.save();
    ctx.translate(x, y);

    if (isPlayer) ctx.rotate((roadCurve / 80) * Math.PI / 180);

    let bodyColor = nightMode ? "#000000" : carro.corpo;
    let darkColor = nightMode ? "#000000" : carro.escuro;
    const lightY = h * 0.1;
    const leftX = -w * 0.2;
    const rightX = w * 0.2;

    // --- CAMADA 1: REFLEXOS NO ASFALTO (CHUVA) ---
    if (isRainy) {
        ctx.save();
        let whiteReflect = ctx.createLinearGradient(0, 0, 0, -h * 2);
        whiteReflect.addColorStop(0, nightMode ? "rgba(255, 255, 255, 0.3)" : "rgba(255, 255, 255, 0.1)");
        whiteReflect.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = whiteReflect;
        ctx.fillRect(-w * 0.3, -h * 0.5, w * 0.6, h * 1.5);

        let redReflect = ctx.createLinearGradient(0, h * 0.5, 0, h * 1.5);
        redReflect.addColorStop(0, "rgba(255, 0, 0, 0.4)");
        redReflect.addColorStop(1, "rgba(255, 0, 0, 0)");
        ctx.fillStyle = redReflect;
        ctx.fillRect(leftX - (2 * s), h * 0.4, 4 * s, h * 0.8);
        ctx.fillRect(rightX - (2 * s), h * 0.4, 4 * s, h * 0.8);
        ctx.restore();
    }

    // --- CAMADA 2: FEIXE DE LUZ ---
    if (nightMode || hasFog || isRainy) {
        const coneLength = h * 2.5;
        const coneExpansion = w * 1.2;
        let gradient = ctx.createLinearGradient(0, lightY, 0, lightY - coneLength);
        gradient.addColorStop(0, "rgba(255, 255, 255, 0.2)");
        gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(leftX, lightY); ctx.lineTo(rightX, lightY);
        ctx.lineTo(coneExpansion / 2, lightY - coneLength);
        ctx.lineTo(-coneExpansion / 2, lightY - coneLength);
        ctx.closePath(); ctx.fill();
    }

    // --- CAMADA 3: CARRO DE LUXO VISTO DE TRÁS ---
    // Pneus largos nas laterais
    ctx.fillStyle = "#111";
    ctx.fillRect(-w * 0.5, -h * 0.05, w * 0.16, h * 0.75);
    ctx.fillRect(w * 0.34, -h * 0.05, w * 0.16, h * 0.75);

    // Carroceria larga de esportivo (ombros musculosos)
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, h * 0.7);
    ctx.lineTo(-w * 0.5, h * 0.15);
    ctx.quadraticCurveTo(-w * 0.5, -h * 0.08, -w * 0.34, -h * 0.1);
    ctx.lineTo(w * 0.34, -h * 0.1);
    ctx.quadraticCurveTo(w * 0.5, -h * 0.08, w * 0.5, h * 0.15);
    ctx.lineTo(w * 0.5, h * 0.7);
    ctx.closePath();
    ctx.fill();

    // Cabine / teto com vidro traseiro
    const cabineAlta = (carro.marca === "Rolls-Royce" || carro.marca === "Bentley");
    const tetoY = cabineAlta ? -h * 0.62 : -h * 0.5;
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(-w * 0.3, -h * 0.08);
    ctx.quadraticCurveTo(-w * 0.28, tetoY, -w * 0.14, tetoY);
    ctx.lineTo(w * 0.14, tetoY);
    ctx.quadraticCurveTo(w * 0.28, tetoY, w * 0.3, -h * 0.08);
    ctx.closePath();
    ctx.fill();
    if (!nightMode) {
        ctx.fillStyle = "#10151c"; // vidro traseiro
        ctx.beginPath();
        ctx.moveTo(-w * 0.24, -h * 0.1);
        ctx.quadraticCurveTo(-w * 0.22, tetoY + h * 0.1, -w * 0.11, tetoY + h * 0.1);
        ctx.lineTo(w * 0.11, tetoY + h * 0.1);
        ctx.quadraticCurveTo(w * 0.22, tetoY + h * 0.1, w * 0.24, -h * 0.1);
        ctx.closePath();
        ctx.fill();
        // Brilho na carroceria
        ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
        ctx.fillRect(-w * 0.46, -h * 0.02, w * 0.92, h * 0.07);
    }

    // Aerofólio / lábio da tampa traseira (cada marca do seu jeito)
    ctx.fillStyle = darkColor;
    if (carro.marca === "McLaren" || carro.marca === "Lamborghini") {
        ctx.fillRect(-w * 0.42, -h * 0.22, w * 0.84, h * 0.09); // asa alta
        ctx.fillRect(-w * 0.3, -h * 0.14, w * 0.05, h * 0.1);
        ctx.fillRect(w * 0.25, -h * 0.14, w * 0.05, h * 0.1);
    } else if (!cabineAlta) {
        ctx.fillRect(-w * 0.44, -h * 0.16, w * 0.88, h * 0.07); // lábio discreto
    }

    // Difusor e escapamentos
    ctx.fillStyle = nightMode ? "#000" : "#16181c";
    ctx.fillRect(-w * 0.42, h * 0.52, w * 0.84, h * 0.18);
    if (!nightMode) {
        ctx.fillStyle = "#9aa0a8";
        const escY = h * 0.61;
        const escR = Math.max(1.4 * s, 0.6);
        const escXs = (carro.marca === "Ferrari" || carro.marca === "Maserati")
            ? [-w * 0.3, -w * 0.2, w * 0.2, w * 0.3]   // quatro saídas
            : [-w * 0.26, w * 0.26];                    // duas saídas
        escXs.forEach(ex => {
            ctx.beginPath(); ctx.arc(ex, escY, escR, 0, Math.PI * 2); ctx.fill();
        });
    }

    // --- CAMADA 4: LANTERNAS DE CADA MARCA ---
    const acesa = nightMode || hasFog || isRainy;
    ctx.save();
    if (acesa) { ctx.shadowBlur = 15 * s; ctx.shadowColor = "#e61e1e"; }
    ctx.fillStyle = acesa ? "#fa3636" : "#ff1a1a";
    ctx.strokeStyle = ctx.fillStyle;
    const ly = h * 0.22;
    if (carro.luz === "redondas") {           // Ferrari: quatro redondas
        [-w * 0.36, -w * 0.24, w * 0.24, w * 0.36].forEach(lx => {
            ctx.beginPath(); ctx.arc(lx, ly, Math.max(2.4 * s, 0.7), 0, Math.PI * 2); ctx.fill();
        });
    } else if (carro.luz === "faixa") {       // Porsche/Bugatti: faixa inteira
        ctx.fillRect(-w * 0.44, ly - h * 0.05, w * 0.88, h * 0.1);
    } else if (carro.luz === "ipsilon") {     // Lamborghini: desenho em Y
        ctx.lineWidth = Math.max(1.6 * s, 0.7);
        [-1, 1].forEach(lado => {
            const cx = lado * w * 0.32;
            ctx.beginPath();
            ctx.moveTo(cx - lado * w * 0.08, ly - h * 0.09);
            ctx.lineTo(cx, ly);
            ctx.lineTo(cx + lado * w * 0.08, ly - h * 0.09);
            ctx.moveTo(cx, ly); ctx.lineTo(cx, ly + h * 0.11);
            ctx.stroke();
        });
    } else if (carro.luz === "fina") {        // McLaren: linha fina curva
        ctx.lineWidth = Math.max(1.5 * s, 0.7);
        [-1, 1].forEach(lado => {
            ctx.beginPath();
            ctx.moveTo(lado * w * 0.12, ly + h * 0.04);
            ctx.quadraticCurveTo(lado * w * 0.3, ly - h * 0.1, lado * w * 0.45, ly + h * 0.02);
            ctx.stroke();
        });
    } else if (carro.luz === "ce") {          // Aston Martin: em C
        ctx.lineWidth = Math.max(1.8 * s, 0.7);
        [-1, 1].forEach(lado => {
            ctx.beginPath();
            ctx.arc(lado * w * 0.33, ly, w * 0.09, lado > 0 ? Math.PI * 0.6 : -Math.PI * 0.4, lado > 0 ? Math.PI * 1.7 : Math.PI * 0.7, lado < 0);
            ctx.stroke();
        });
    } else if (carro.luz === "ovais") {       // Bentley: ovais
        [-w * 0.32, w * 0.32].forEach(lx => {
            ctx.beginPath(); ctx.ellipse(lx, ly, w * 0.1, h * 0.09, 0, 0, Math.PI * 2); ctx.fill();
        });
    } else if (carro.luz === "verticais") {   // Rolls-Royce: verticais pequenas
        ctx.fillRect(-w * 0.44, ly - h * 0.12, w * 0.06, h * 0.26);
        ctx.fillRect(w * 0.38, ly - h * 0.12, w * 0.06, h * 0.26);
    } else if (carro.luz === "boomerang") {   // Maserati: bumerangue
        ctx.lineWidth = Math.max(1.8 * s, 0.7);
        [-1, 1].forEach(lado => {
            ctx.beginPath();
            ctx.moveTo(lado * w * 0.14, ly - h * 0.06);
            ctx.lineTo(lado * w * 0.34, ly - h * 0.06);
            ctx.lineTo(lado * w * 0.44, ly + h * 0.1);
            ctx.stroke();
        });
    }
    ctx.restore();

    // Nome da marca na traseira, só quando o carro está perto o bastante
    if (!nightMode && s > 0.55) {
        ctx.fillStyle = (carro.marca === "Porsche" || carro.marca === "Rolls-Royce" || carro.marca === "Lamborghini")
            ? "rgba(20, 20, 20, 0.75)" : "rgba(255, 255, 255, 0.85)";
        ctx.font = "bold " + Math.max(4.2 * s, 3) + "px Arial";
        ctx.textAlign = "center";
        ctx.fillText(carro.marca.toUpperCase(), 0, h * 0.44);
        ctx.textAlign = "left";
    }

    ctx.restore();
}

function update() {
    if (isPaused) return; 
    let currentStage = Math.min(Math.floor(currentTime / STAGE_DURATION), 8);
    let isRaining = (currentStage === 3 || currentStage === 7);
    let warningLightning = (currentStage === 2 || currentStage === 6);

    let colors = { sky: "#87CEEB", grass: "#1a7a1a", fog: 0, mt: "#555", nightMode: false, snowCaps: false };
    switch(currentStage) {
        case 0: colors.snowCaps = true; break; 
        case 1: colors.sky = "#DDD"; colors.grass = "#FFF"; colors.mt = "#999"; colors.snowCaps = true; break; 
        case 2: colors.sky = "#ff8c00"; colors.grass = "#145c14"; colors.mt = "#442200"; break; 
        case 3: colors.sky = "#2c3e50"; colors.grass = "#0a2a0a"; colors.mt = "#1a1a1a"; colors.fog = 0.7; break; 
        case 4: colors.sky = "#111144"; colors.grass = "#001100"; colors.mt = "#111"; colors.nightMode = true; break; 
        case 5: colors.sky = "#000011"; colors.grass = "#000000"; colors.mt = "#111"; colors.fog = 0.8; colors.nightMode = true; break; 
        case 6: colors.sky = "#111144"; colors.grass = "#001100"; colors.mt = "#111"; colors.nightMode = true; break; 
        case 7: colors.sky = "#2c3e50"; colors.grass = "#0a2a0a"; colors.mt = "#1a1a1a"; colors.fog = 0.7; break; 
        case 8: colors.sky = "#ade1f2"; colors.grass = "#1a7a1a"; colors.mt = "#555"; colors.snowCaps = true; break; 
    }

    if (gameState === "WIN_DAY" || gameState === "GAME_OVER") { 
        sfxChuva.pause();
        draw(colors, isRaining, currentStage); 
        requestAnimationFrame(update); 
        return; 
    }

    gameTick++; playerDist += speed; odometerNow += speed; currentTime++; 
    if (gameTick % 4 === 0) playEngineSound();

    if (playerDist / 1000 > dayBestRecord) {
        dayBestRecord = playerDist / 1000;
        localStorage.setItem('enduro_dayBest', dayBestRecord);
    }
    if (odometerNow > totalBestRecord) {
        totalBestRecord = odometerNow;
        localStorage.setItem('enduro_totalBest', totalBestRecord);
    }
    if (passDayNow > passDayBest) {
        passDayBest = passDayNow;
        localStorage.setItem('enduro_passDayBest', passDayBest);
    }
    if (passTotalOdo > passTotalBest) {
        passTotalBest = passTotalOdo;
        localStorage.setItem('enduro_passTotalBest', passTotalBest);
    }

    updateUI();

    if (isRaining || warningLightning) {
        if (isRaining && sfxChuva.paused && audioCtx.state === 'running') sfxChuva.play().catch(e => {}); 
        if (Math.random() > 0.996) { 
            lightningAlpha = 0.7; 
            if (audioCtx.state === 'running') {
                sfxTrovao.volume = warningLightning ? 0.05 : 0.2; 
                sfxTrovao.play().catch(e => {});
            }
        }
    } else { sfxChuva.pause(); }

     if (isRaining) {
        if (speed > 2) {
            createWheelSpray(200 - 15, 360, 0.85); 
            createWheelSpray(200 + 15, 360, 0.85); 
        }

        enemies.forEach(e => {
            if (e.lastP > 0 && e.sp > 0) { 
                let skipFrame = false;
                if (window.innerWidth < 600) {
                    if (e.lastP < 0.2 && gameTick % 3 !== 0) skipFrame = true; 
                    else if (gameTick % 2 !== 0) skipFrame = true;            
                }

                if (!skipFrame) {
                    let carHeightScale = 11 * (e.lastP * 0.85);
                    let groundY = e.lastY + carHeightScale;
                    let wheelOffset = 18 * (e.lastP * 0.85);
                    createWheelSpray(e.lastX - wheelOffset, groundY, e.lastP * 0.85);
                    createWheelSpray(e.lastX + wheelOffset, groundY, e.lastP * 0.85);
                }
            }
        });

        let rainDensity = (window.innerWidth < 600) ? 8 : 12;
        for (let i = 0; i < rainDensity; i++) {
            raindrops.push({ x: Math.random() * 400, y: -20, s: Math.random() * 10 + 22 });
        }
    }

    raindrops.forEach((r, i) => { r.y += r.s; if (r.y > 400) raindrops.splice(i, 1); });
    for (let i = wheelSprays.length - 1; i >= 0; i--) {
        let p = wheelSprays[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.2; p.life -= 0.08;
        if (p.life <= 0) wheelSprays.splice(i, 1);
    }
    if (lightningAlpha > 0) lightningAlpha -= 0.05;

    if (currentTime >= DAY_DURATION) {
        if (carsRemaining <= 0 || gameState === "GOAL_REACHED") {
            if (gameState !== "WIN_DAY") { 
                gameState = "WIN_DAY"; 
                saveProgress(); 
                setTimeout(() => { dayNumber++; resetDay(); }, 4000); 
            }
        } else { 
            if (gameState !== "GAME_OVER" && gameState !== "WIN_DAY") { 
                gameState = "GAME_OVER"; 
                if (audioCtx.state === 'running') sfxDerrota.play();
                videoDerrota.style.display = 'block'; 
                videoDerrota.play().catch(e => {});
            }
        }
        currentTime = DAY_DURATION; 
    }

    if (keys.ArrowLeft) leftPressTime++; else leftPressTime = 0;
    if (keys.ArrowRight) rightPressTime++; else rightPressTime = 0;

    let isBraking = (leftPressTime > 75 || rightPressTime > 75 || keys.ArrowDown);

    playerX -= (roadCurve * 0.06) * (speed / maxSpeed); 
    if (keys.ArrowLeft) playerX -= 4.2;
    if (keys.ArrowRight) playerX += 4.2;

    // v1.2: o carro não sai da pista. O limite é onde o pneu encosta na
    // faixa lateral (vermelha/branca), calculado na altura do carro na tela
    // (y=350) e acompanhando a curva, para conter sem quicar para fora.
    const pPlayer = (350 - 200) / 140;
    const edgeCenter = roadCurve * (pPlayer * pPlayer) / (pPlayer + 0.05);
    const edgeLimit = ((20 + pPlayer * 800) / 2 - 23) / (pPlayer + 0.05);
    touchingEdge = false;
    if (playerX > edgeCenter + edgeLimit) { playerX = edgeCenter + edgeLimit; touchingEdge = true; }
    if (playerX < edgeCenter - edgeLimit) { playerX = edgeCenter - edgeLimit; touchingEdge = true; }

    if (touchingEdge && !wasTouchingEdge && speed > 6) {
        // v1.5: tocou na faixa, perdeu velocidade na hora — um toque
        // breve já derruba a velocidade, sem precisar raspar por um
        // tempo. O piso continua sem travar o carro.
        speed = Math.max(speed - 2, 6);
        edgeRecovery = true;
    }
    wasTouchingEdge = touchingEdge;

    if (touchingEdge && !keys.ArrowDown) {
        // Continuar raspando na faixa segura o carro e tira ainda mais
        // velocidade, mas sem travar: cai até um piso e para de cair.
        // (Bater em outro carro continua bem pior: speed = -3, lá embaixo.)
        if (speed > 6) speed = Math.max(speed - (isBraking ? 0.22 : 0.18), 6);
        edgeRecovery = true;
    } else if (isBraking) speed = Math.max(speed - 0.15, 0); 
    else {
        // Depois de raspar na faixa, a velocidade volta mais rápido do que
        // depois de bater em outro carro, mas com punição: na v1.3 a
        // retomada ficou um pouco mais demorada (aceleração só 30% maior
        // que a normal, em vez do dobro da v1.2).
        let accel = (speed < 5) ? 0.02 : 0.06;
        if (edgeRecovery) accel *= 1.3;
        speed = Math.min(speed + accel, maxSpeed);
        if (speed >= maxSpeed) edgeRecovery = false;
    }

    if (--curveTimer <= 0) { 
        if (Math.random() > 0.6) { targetCurve = 0; curveTimer = 100 + Math.random() * 200; }
        else { targetCurve = (Math.random() - 0.5) * 160; curveTimer = 80 + Math.random() * 150; }
    }
    roadCurve += (targetCurve - roadCurve) * curveSpeed;

    // v1.2: montanhas se movem no fundo ao contrário da curva
    // (curva p/ direita = montanhas p/ esquerda, e vice-versa),
    // proporcional à intensidade da curva e à velocidade; na reta, paradas.
    // O desenho das montanhas se repete a cada 100px, então o resto da
    // divisão mantém o deslocamento contínuo, sem saltos.
    mountainOffset -= roadCurve * 0.008 * (Math.max(speed, 0) / maxSpeed);
    mountainOffset = ((mountainOffset % 100) + 100) % 100;

    // v1.4: só uma manobra perto do jogador por vez, para não virar bagunça.
    let maneuverNear = enemies.some(e => e.maneuverActive);
    enemies.forEach((enemy) => {
        let effectiveEnemySpeed = (speed < 15) ? 15 : enemy.v; 
        enemy.sp = effectiveEnemySpeed; 

        // v1.2: carro vindo de trás desvia do jogador lento/parado
        // (depois de bater ou raspar na faixa), em vez de atravessar ele.
        // Só vale para quem está alcançando por trás (closing > 0); quando
        // é o jogador quem alcança o adversário, nada muda.
        let closing = effectiveEnemySpeed - speed;
        // Faixa lateral do jogador na mesma escala do lane dos adversários
        let playerLane = (1.05 * playerX - roadCurve) / 410;
        enemy.brakingBehind = false;

        // v1.4/v1.5: só alguns carros fazem manobra — na prática cerca de
        // 1 em cada 4, pois nem todo sorteado tem espaço/tempo e é uma
        // manobra por vez —, uma única vez cada: alguns mudam de faixa
        // na frente do jogador tentando fechá-lo e alguns, depois de
        // ultrapassá-lo por trás desviando como na v1.3, tentam fechar
        // mais adiante. O movimento lateral usa a mesma mola suave do
        // desvio da v1.3.
        if (enemy.maneuverEligible === undefined) {
            enemy.maneuverEligible = Math.random() < 0.5;
            enemy.maneuverDone = false;
            enemy.maneuverActive = false;
            enemy.maneuverVel = 0;
            enemy.wasBehind = false;
        }
        if (enemy.z < 0 && closing > 0) enemy.wasBehind = true;

        if (enemy.maneuverEligible && !enemy.maneuverDone && !enemy.maneuverActive &&
            !maneuverNear && gameTick >= nextManeuverTick) {
            if (enemy.wasBehind && enemy.z >= 600 && enemy.z <= 2200 &&
                Math.abs(enemy.lane - playerLane) >= 0.28) {
                // Já ultrapassou desviando e abriu espaço: agora tenta
                // fechar voltando para a faixa do jogador, bem à frente.
                enemy.maneuverType = 'close';
                enemy.maneuverActive = true;
                maneuverNear = true;
            } else if (!enemy.wasBehind && enemy.z >= 2100 && enemy.z <= 3950 &&
                       speed > effectiveEnemySpeed + 2) {
                // À frente, com antecedência: muda UMA única vez para a
                // faixa em que o jogador está neste momento, tentando
                // fechá-lo. O alvo fica congelado: se o jogador desviar
                // durante a manobra, o carro completa para a faixa antiga
                // e depois segue reto, sem perseguir nem trocar de novo.
                // Quem já está alinhado com o jogador não sai da frente
                // dele; só começa se ainda houver uma troca de faixa de
                // verdade e distância bastante para terminar suavemente
                // bem antes de chegar perto, sem colisão forçada.
                let targetLane = Math.max(-0.85, Math.min(0.85, playerLane));
                let lateralDistance = Math.abs(targetLane - enemy.lane);
                let neededZ = 1700 + lateralDistance * 2200;
                if (lateralDistance >= 0.25 && enemy.z >= neededZ) {
                    enemy.maneuverTarget = targetLane;
                    enemy.maneuverType = 'front';
                    enemy.maneuverActive = true;
                    maneuverNear = true;
                }
            }
        }

        if (enemy.maneuverActive) {
            let finishManeuver = false;
            if (enemy.maneuverType === 'close') {
                // Fecha mirando a faixa atual do jogador, mas só enquanto
                // está bem à frente; perto demais, para de fechar para
                // não criar uma colisão impossível.
                enemy.maneuverTarget = Math.max(-0.85, Math.min(0.85, playerLane));
                if (enemy.z < 550 || enemy.z > 2400) finishManeuver = true;
            } else if (enemy.z < 450 || enemy.z > 4000) {
                finishManeuver = true;
            }
            if (finishManeuver) {
                enemy.maneuverActive = false;
                enemy.maneuverDone = true;
                enemy.maneuverVel = 0;
                nextManeuverTick = gameTick + 15;
            } else {
                if (!enemy.maneuverVel) enemy.maneuverVel = 0;
                enemy.maneuverVel += ((enemy.maneuverTarget - enemy.lane) * 0.0022 -
                                      enemy.maneuverVel * 0.09);
                enemy.maneuverVel = Math.max(-0.007, Math.min(0.007, enemy.maneuverVel));
                enemy.lane += enemy.maneuverVel;
                if ((enemy.maneuverVel > 0 && enemy.lane > enemy.maneuverTarget) ||
                    (enemy.maneuverVel < 0 && enemy.lane < enemy.maneuverTarget)) {
                    enemy.lane = enemy.maneuverTarget;
                    enemy.maneuverVel = 0;
                }
                enemy.lane = Math.max(-0.9, Math.min(0.9, enemy.lane));
                if (Math.abs(enemy.maneuverTarget - enemy.lane) < 0.02 &&
                    Math.abs(enemy.maneuverVel) < 0.001) {
                    enemy.maneuverActive = false;
                    enemy.maneuverDone = true;
                    enemy.maneuverVel = 0;
                    nextManeuverTick = gameTick + 15;
                }
            }
        }
        // v1.3: o desvio começa bem mais cedo (ainda atrás, fora da tela)
        // e o deslocamento lateral é progressivo, para a mudança de
        // faixa ficar suave, sem tranco.
        if (closing > 0 && enemy.z > -3000 && enemy.z < 300 &&
            (Math.abs(enemy.lane - playerLane) < 0.45 || enemy.dodgeSide)) {
            if (!enemy.dodgeSide ||
                Math.abs(Math.max(-0.9, Math.min(0.9, playerLane + enemy.dodgeSide * 0.42)) - playerLane) < 0.3) {
                // Escolhe o lado com espaço na pista, preferindo o lado
                // para onde ele já está deslocado
                let sides = (enemy.lane >= playerLane) ? [1, -1] : [-1, 1];
                enemy.dodgeSide = sides.find(side =>
                    Math.abs(Math.max(-0.9, Math.min(0.9, playerLane + side * 0.42)) - playerLane) >= 0.3) || sides[0];
            }
            let dodgeTarget = Math.max(-0.9, Math.min(0.9, playerLane + enemy.dodgeSide * 0.42));
            // Velocidade lateral progressiva (mola amortecida): acelera
            // aos poucos, atinge no máximo cerca de metade do passo da
            // v1.2 e desacelera ao chegar na faixa nova, sem tranco.
            if (!enemy.dodgeVel) enemy.dodgeVel = 0;
            let dodgeMaxVel = 0.005 + closing * 0.00022;
            enemy.dodgeVel += ((dodgeTarget - enemy.lane) * 0.0022 - enemy.dodgeVel * 0.09);
            enemy.dodgeVel = Math.max(-dodgeMaxVel, Math.min(dodgeMaxVel, enemy.dodgeVel));
            enemy.lane += enemy.dodgeVel;
            // Não passa do alvo nem sai da pista
            if ((enemy.dodgeVel > 0 && enemy.lane > dodgeTarget) ||
                (enemy.dodgeVel < 0 && enemy.lane < dodgeTarget)) {
                enemy.lane = dodgeTarget; enemy.dodgeVel = 0;
            }
            enemy.lane = Math.max(-0.9, Math.min(0.9, enemy.lane));
        } else {
            enemy.dodgeVel = 0;
        }
        if (enemy.z >= 300 || enemy.z <= -3000) { enemy.dodgeSide = 0; enemy.dodgeVel = 0; }

        // Esta linha permite que os carros te alcancem:
        // Se sua speed for negativa (-3 na batida), (speed - enemySpeed) fica bem negativo, 
        // e enemy.z DIMINUI (o carro se aproxima de você vindo de trás)[cite: 1]
        let newZ = enemy.z - (speed - effectiveEnemySpeed);
        if (closing > 0 && enemy.z < 0 && Math.abs(enemy.lane - playerLane) < 0.3) {
            // Ainda sem espaço para passar: freia atrás em vez de atravessar,
            // e continua desviando até abrir a passagem
            let holdZ = Math.max(enemy.z, -240);
            if (newZ > holdZ) { newZ = holdZ; enemy.brakingBehind = true; }
        }
        enemy.z = newZ;
        
        let p = 1 - (enemy.z / 4000); 
        let roadWidth = 20 + p * 800;
        let screenX = (200 - playerX * 0.05) + (roadCurve * p * p) - (playerX * p) + (enemy.lane * roadWidth * 0.5);
        
        if (!enemy.brakingBehind && p > 0.92 && p < 1.05 && Math.abs(screenX - 200) < 50) { 
            speed = -3; 
            edgeRecovery = false;
            playCrashSound(); 
            // REMOVIDO: Não resetamos mais os carros para o horizonte ao bater.
            // Eles continuam onde estão, permitindo que os de trás te passem.[cite: 1]
        }

        if (gameState === "PLAYING" || gameState === "GOAL_REACHED") {
            // Lógica de ultrapassagem (vinda de trás para frente)
            if (enemy.z <= 0 && !enemy.isOvertaken) { 
                carsRemaining--; passDayNow++; passTotalOdo++;
                enemy.isOvertaken = true; 
                if (carsRemaining <= 0 && !vitoriaTocada) { 
                    gameState = "GOAL_REACHED"; 
                    sfxVitoriaAudio.play().catch(e => {}); 
                    vitoriaTocada = true; 
                }
            }
            // Lógica de ser ultrapassado (o carro volta a ficar na sua frente z > 0)[cite: 1]
            if (enemy.z > 0 && enemy.isOvertaken) { 
                carsRemaining++; passDayNow--; passTotalOdo--;
                enemy.isOvertaken = false; 
            }
            if (carsRemaining <= 0) { carsRemaining = 0; gameState = "GOAL_REACHED"; }
        }
        enemy.lastY = 200 + (p * 140); enemy.lastX = screenX; enemy.lastP = p;
    });

    if (gameTick % 40 === 0 && enemies.length < 100) {
        enemies.push({ 
            lane: (Math.random() - 0.5) * 1.8, z: 4000, v: 2.5, 
            color: ["#c0c6ce", "#ffd400", "#1450c8", "#ff6a00", "#0b6b3a", "#262a30", "#f2ede2", "#6a2a91"][Math.floor(Math.random() * 8)], // Porsche, Lamborghini, Bugatti, McLaren, Aston Martin, Bentley, Rolls-Royce, Maserati
            isOvertaken: false,
            maneuverEligible: Math.random() < 0.5, // v1.5: sorteio p/ ~1 em 4 manobrar
            maneuverDone: false, maneuverActive: false, maneuverVel: 0, wasBehind: false
        });
    }

    // Filtro mantido para limpar carros que sumirem muito longe (performance)[cite: 1]
    enemies = enemies.filter(e => e.z > -12000 && e.z < 4300);
    draw(colors, isRaining, currentStage);
    
    if (gameTick % 300 === 0) saveProgress();
    requestAnimationFrame(update);
}



// --- VISUAL v1.9: fundo e painéis modernizados (só desenho) ---
// Nada aqui muda jogabilidade: mesma pista, mesmos carros, mesmos
// números. É só o cenário ao redor e os painéis de informação.
function painelArredondado(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

function desenharFundo(colors, currentStage) {
    // Céu em degradê, um clima para cada fase do dia (mesmas fases de antes)
    const ceus = [
        ["#3d8fd1", "#bfe6f7"], // 0 manhã
        ["#aebfd0", "#eef3f7"], // 1 neve
        ["#3a2a6b", "#ff8c42"], // 2 pôr do sol
        ["#22303f", "#4a5f73"], // 3 chuva/neblina
        ["#050d2b", "#16295e"], // 4 noite
        ["#02040f", "#0b1430"], // 5 madrugada com neblina
        ["#050d2b", "#16295e"], // 6 noite
        ["#2b3c4e", "#5d7488"], // 7 chuva amanhecendo
        ["#4aa3dd", "#d6f0fb"]  // 8 manhã seguinte
    ];
    const ceu = ceus[currentStage] || ceus[0];
    let g = ctx.createLinearGradient(0, 0, 0, 200);
    g.addColorStop(0, ceu[0]); g.addColorStop(1, ceu[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 400, 200);

    if (colors.nightMode) {
        // Estrelas fixas (sem piscar) e lua
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        for (let i = 0; i < 70; i++) {
            const sx = ((Math.sin(i * 127.1) * 43758.5) % 1 + 1) % 1 * 400;
            const sy = 58 + (((Math.sin(i * 311.7) * 12543.8) % 1 + 1) % 1) * 105;
            ctx.fillRect(sx, sy, (i % 5 === 0) ? 2 : 1.2, (i % 5 === 0) ? 2 : 1.2);
        }
        ctx.save();
        ctx.shadowBlur = 18; ctx.shadowColor = "rgba(220,232,255,0.9)";
        ctx.fillStyle = "#eef3ff";
        ctx.beginPath(); ctx.arc(338, 88, 15, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0; ctx.fillStyle = ceu[0];
        ctx.beginPath(); ctx.arc(346, 82, 13, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    } else if (currentStage === 2) {
        // Sol baixo do pôr do sol, com brilho
        ctx.save();
        ctx.shadowBlur = 34; ctx.shadowColor = "rgba(255,150,60,0.95)";
        ctx.fillStyle = "#ffd27a";
        ctx.beginPath(); ctx.arc(350, 152, 22, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    } else if (currentStage !== 3 && currentStage !== 7) {
        // Sol do dia
        ctx.save();
        ctx.shadowBlur = 26; ctx.shadowColor = "rgba(255,225,130,0.9)";
        ctx.fillStyle = "#fff3b0";
        ctx.beginPath(); ctx.arc(342, 84, 17, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }

    // Nuvens suaves, acompanhando de leve o movimento das montanhas
    const nuvemCor = colors.nightMode ? "rgba(30,45,80,0.55)"
        : (currentStage === 3 || currentStage === 7) ? "rgba(70,85,100,0.65)"
        : (currentStage === 2) ? "rgba(255,170,140,0.55)" : "rgba(255,255,255,0.75)";
    ctx.fillStyle = nuvemCor;
    for (let i = 0; i < 5; i++) {
        const cx = ((i * 113 + mountainOffset * 0.35) % 520) - 60;
        const cy = 72 + (i % 3) * 22;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 34, 10, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 24, cy + 3, 26, 8, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - 25, cy + 4, 24, 7, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    // Montanhas do fundo (camada distante, mais clara e mais lenta)
    ctx.fillStyle = colors.nightMode ? "rgba(24,38,72,0.9)" : "rgba(110,140,175,0.55)";
    for (let i = -3; i < 9; i++) {
        const bx = (i * 100) + mountainOffset * 0.45 + 50;
        ctx.beginPath();
        ctx.moveTo(bx - 78, 200); ctx.lineTo(bx, 148); ctx.lineTo(bx + 78, 200);
        ctx.closePath(); ctx.fill();
    }

    // Montanhas da frente: mesmo desenho e mesmo parallax contrário à
    // curva de antes, agora com luz de um lado e sombra do outro
    for (let i = -3; i < 9; i++) {
        const bx = (i * 100) + mountainOffset;
        ctx.fillStyle = colors.mt;
        ctx.beginPath(); ctx.moveTo(bx - 70, 200); ctx.lineTo(bx, 130); ctx.lineTo(bx + 70, 200); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.16)";
        ctx.beginPath(); ctx.moveTo(bx - 70, 200); ctx.lineTo(bx, 130); ctx.lineTo(bx, 200); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(0,0,0,0.22)";
        ctx.beginPath(); ctx.moveTo(bx, 130); ctx.lineTo(bx + 70, 200); ctx.lineTo(bx, 200); ctx.closePath(); ctx.fill();
        if (colors.snowCaps) {
            ctx.fillStyle = "white";
            ctx.beginPath();
            ctx.moveTo(bx, 130); ctx.lineTo(bx - 25, 155); ctx.lineTo(bx - 12, 149);
            ctx.lineTo(bx - 4, 158); ctx.lineTo(bx + 7, 150); ctx.lineTo(bx + 15, 157);
            ctx.lineTo(bx + 25, 155); ctx.closePath(); ctx.fill();
        }
    }

    // Chão ao redor da pista em degradê, com faixas suaves de grama
    let gg = ctx.createLinearGradient(0, 200, 0, 400);
    gg.addColorStop(0, colors.grass);
    gg.addColorStop(1, colors.nightMode ? "#000000" : "rgba(0,0,0,0.45)");
    ctx.fillStyle = colors.grass; ctx.fillRect(0, 200, 400, 200);
    ctx.fillStyle = gg; ctx.fillRect(0, 200, 400, 200);
    if (!colors.nightMode && currentStage !== 1) {
        ctx.fillStyle = "rgba(255,255,255,0.05)";
        for (let y = 200; y < 400; y += 8) {
            if (Math.sin(y * 0.5 + playerDist * 0.2) > 0) ctx.fillRect(0, y, 400, 4);
        }
    }
    // Linha de horizonte com um brilho discreto
    ctx.fillStyle = colors.nightMode ? "rgba(120,160,255,0.35)" : "rgba(255,255,255,0.45)";
    ctx.fillRect(0, 199, 400, 1.5);
}

function desenharPainelHUD() {
    // Barra superior azul-marinho com filete vermelho da Ferrari
    let g = ctx.createLinearGradient(0, 0, 0, 55);
    g.addColorStop(0, "#12294d"); g.addColorStop(1, "#081426");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 400, 55);
    ctx.fillStyle = "#d40000"; ctx.fillRect(0, 53, 400, 2);

    const metaOk = (gameState === "GOAL_REACHED" || gameState === "WIN_DAY");
    // Painel dos carros que faltam
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    painelArredondado(8, 8, 132, 38, 8); ctx.fill();
    ctx.strokeStyle = "rgba(140,180,230,0.45)"; ctx.lineWidth = 1; ctx.stroke();
    ctx.font = "bold 11px Arial"; ctx.fillStyle = "#9db8d6";
    ctx.fillText(metaOk ? "META" : "CARS", 18, 23);
    ctx.font = "italic bold 21px Arial";
    ctx.fillStyle = metaOk ? "#5ee06e" : "#ffd94d";
    ctx.fillText(metaOk ? "GOAL OK!" : `${carsRemaining}`, 18, 44);

    // Painel do dia
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    painelArredondado(150, 8, 92, 38, 8); ctx.fill();
    ctx.strokeStyle = "rgba(140,180,230,0.45)"; ctx.stroke();
    ctx.font = "bold 11px Arial"; ctx.fillStyle = "#9db8d6";
    ctx.fillText("DAY", 162, 23);
    ctx.font = "italic bold 21px Arial"; ctx.fillStyle = "#ffffff";
    ctx.fillText(`${dayNumber}`, 162, 44);

    // Barra do andamento do dia
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    painelArredondado(252, 8, 140, 38, 8); ctx.fill();
    ctx.strokeStyle = "rgba(140,180,230,0.45)"; ctx.stroke();
    ctx.font = "bold 11px Arial"; ctx.fillStyle = "#9db8d6";
    ctx.fillText("DIA", 264, 23);
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    painelArredondado(264, 30, 116, 9, 4.5); ctx.fill();
    const prog = Math.max(0, Math.min(1, currentTime / DAY_DURATION));
    if (prog > 0) {
        let pg = ctx.createLinearGradient(264, 0, 380, 0);
        pg.addColorStop(0, "#2f7fd0"); pg.addColorStop(1, metaOk ? "#5ee06e" : "#ffd94d");
        ctx.fillStyle = pg;
        painelArredondado(264, 30, Math.max(9, 116 * prog), 9, 4.5); ctx.fill();
    }
}


 function draw(colors, isRaining, currentStage) {
    desenharFundo(colors, currentStage);

    if (lightningAlpha > 0 && (currentStage === 2 || currentStage === 6)) { 
        ctx.fillStyle = `rgba(255, 255, 255, ${lightningAlpha})`; 
        ctx.fillRect(0, 55, 400, 145); 
    }

    let isSnowStage = (currentStage === 1);
    for (let i = 200; i < 400; i += 4) {
        let p = (i - 200) / 140; 
        let x = (200 - playerX * 0.05) + (roadCurve * p * p) - (playerX * p);
        let w = 20 + p * 800;

        if (carsRemaining <= 0 && i > 250 && i < 265) {
            drawFinishLine(i, w, x);
        }

        let asphaltColor1, asphaltColor2;
        if (isSnowStage) {
            asphaltColor1 = "#FFFFFF"; asphaltColor2 = "#E0E0E0"; 
        } else {
            asphaltColor1 = colors.nightMode ? "#050505" : "#333"; 
            asphaltColor2 = colors.nightMode ? "#0a0a0a" : "#3d3d3d";
        }

        ctx.fillStyle = Math.sin(i * 0.5 + playerDist * 0.2) > 0 ? asphaltColor1 : asphaltColor2;
        ctx.fillRect(x - w/2, i, w, 4);
        
        let curbColor1 = colors.nightMode ? "#600" : "red";
        let curbColor2 = colors.nightMode ? "#888" : "white";
        ctx.fillStyle = Math.sin(i * 0.5 + playerDist * 0.2) > 0 ? curbColor1 : curbColor2;
        ctx.fillRect(x - w/2 - 12*p, i, 12*p, 4);
        ctx.fillRect(x + w/2, i, 12*p, 4); 
    }

    let hasFog = colors.fog > 0;
    
    // Desenha inimigos ao fundo
    enemies.sort((a,b) => b.z - a.z).forEach(e => {
        if (e.lastP > 0 && e.lastP < 0.92) drawLuxuryCar(e.lastX, e.lastY, e.lastP * 0.85, e.color, false, colors.nightMode, hasFog, isRaining);
    });
    
    // Desenha o carro do jogador
    drawLuxuryCar(200, 350, 0.85, "#E00", true, colors.nightMode, hasFog, isRaining); 
    
    // Desenha inimigos muito próximos (frente do jogador)
    enemies.forEach(e => {
        if (e.lastP >= 0.92) drawLuxuryCar(e.lastX, e.lastY, e.lastP * 0.85, e.color, false, colors.nightMode, hasFog, isRaining);
    });

    // Efeito de Neblina
    if (colors.fog > 0) { ctx.fillStyle = `rgba(140,145,160,${colors.fog})`; ctx.fillRect(0, 55, 400, 345); }

    // --- RENDERIZAÇÃO DA CHUVA ---
    if (isRaining) {
        ctx.strokeStyle = "rgba(200, 210, 255, 0.51)"; ctx.lineWidth = 1.2;
        raindrops.forEach(r => { ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x + 1.5, r.y + 12); ctx.stroke(); });

        wheelSprays.forEach(p => {
            ctx.fillStyle = `rgba(200, 230, 255, ${p.life * 0.6})`; 
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    if (lightningAlpha > 0 && (currentStage === 3 || currentStage === 7)) { 
        ctx.fillStyle = `rgba(255, 255, 255, ${lightningAlpha})`; 
        ctx.fillRect(0, 55, 400, 345); 
    }

    // HUD (painéis modernizados na v1.9; mesmos números de sempre)
    desenharPainelHUD();

    if (gameState === "WIN_DAY") {
        ctx.fillStyle = "rgba(4,10,24,0.72)"; ctx.fillRect(0, 55, 400, 345);
        ctx.fillStyle = "rgba(10,26,51,0.95)";
        painelArredondado(55, 140, 290, 76, 14); ctx.fill();
        ctx.strokeStyle = "#d40000"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#5ee06e"; ctx.textAlign = "center";
        ctx.font = "italic bold 25px Arial";
        ctx.fillText(`DIA ${dayNumber} COMPLETO!`, 200, 186);
        ctx.textAlign = "left";
    }
} // <--- FECHA A FUNÇÃO DRAW()

function updateApp() {
    navigator.serviceWorker.getRegistration().then(reg => {
        if (reg && reg.waiting) { reg.waiting.postMessage('skipWaiting'); }
        window.location.reload();
    });
}

// Inicia o loop do jogo
update();  
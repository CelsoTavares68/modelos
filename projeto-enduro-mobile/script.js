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
// v1.20: meta atingida trava a vitória do dia. Depois disso, bater,
// perder velocidade ou ser ultrapassado não desfaz a meta nem vira
// derrota na virada (pedido do Celso).
let metaTravada = false;
// v1.24: aviso grande do início de cada dia ("Dia 2", "Dia 3"...)
// sobre a pista, com o jogo andando — sem parar nem pausar. Some
// sozinho depois de poucos segundos.
let avisoDiaNumero = 0;
let avisoDiaInicio = -9999;
function mostrarAvisoDia() {
    avisoDiaNumero = dayNumber;
    avisoDiaInicio = gameTick;
}
function metaDoDia() {
    return (dayNumber < 11) ? 200 + ((dayNumber - 1) * 10) : 300;
}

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
let nextDisputeTick = 0;     // v1.18: pausa entre disputas de posição à frente
let lastSteerDir = 0, lastSteerTick = -999; // v1.17: última virada do jogador (responsável pela batida)

const sfxVitoriaAudio = new Audio('vitoria.mp3');
const sfxDerrota = new Audio('game_over.mp3');

// v1.16: efeito da derrota de volta (vídeo + som de game over, como
// era até a v1.14). Só aparece quando a meta NÃO é batida: o jogo
// para e só recomeça quando o Celso tocar em Reiniciar.
const videoDerrota = document.createElement('video');
videoDerrota.src = 'game_over.mp4';
videoDerrota.style.position = 'fixed';
videoDerrota.style.display = 'none';
videoDerrota.style.zIndex = '10';
videoDerrota.style.objectFit = 'cover';
videoDerrota.muted = true;
videoDerrota.setAttribute('playsinline', '');
videoDerrota.load();
document.body.appendChild(videoDerrota);
videoDerrota.onended = () => { videoDerrota.style.display = 'none'; };

function posicionarVideoDerrota() {
    const r = canvas.getBoundingClientRect();
    videoDerrota.style.left = r.left + 'px';
    videoDerrota.style.top = r.top + 'px';
    videoDerrota.style.width = r.width + 'px';
    videoDerrota.style.height = r.height + 'px';
}
window.addEventListener('resize', () => {
    if (videoDerrota.style.display !== 'none') posicionarVideoDerrota();
});

function mostrarDerrota() {
    gameState = "GAME_OVER";
    currentTime = DAY_DURATION;
    saveProgress();
    if (audioCtx.state === 'running') {
        sfxDerrota.currentTime = 0;
        sfxDerrota.play().catch(e => {});
    }
    posicionarVideoDerrota();
    videoDerrota.currentTime = 0;
    videoDerrota.style.display = 'block';
    videoDerrota.play().catch(e => {});
}

const keys = { ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false };

function drawFinishLine(y, roadWidth, xPos) {
    const squares = 10;
    const size = roadWidth / squares;
    for (let i = 0; i < squares; i++) {
        ctx.fillStyle = (i % 2 === 0) ? "#fff" : "#000";
        ctx.fillRect(xPos - roadWidth/2 + (i * size), y, size, 10);
    }
}

 // v1.12: painéis externos só são reescritos quando o número muda
// (antes eram reescritos 60x por segundo, mesmo sem mudar nada).
const uiEls = {};
const uiLast = {};
function setUI(id, value) {
    const el = uiEls[id] || (uiEls[id] = document.getElementById(id));
    if (!el) return;
    const text = String(value);
    if (uiLast[id] !== text) { uiLast[id] = text; el.innerText = text; }
}

 function updateUI() {
    // Distância
    setUI('ui-dist', (playerDist / 1000).toFixed(1) + " KM");
    setUI('ui-day-best', dayBestRecord.toFixed(1) + " KM");
    setUI('ui-total-now', (odometerNow / 1000).toFixed(1) + " KM");
    setUI('ui-total-best', (totalBestRecord / 1000).toFixed(1) + " KM");

    // Ultrapassagens - IDs corrigidos conforme o index.html
    setUI('ui-pass-day', passDayNow);
    setUI('ui-passes-day-best', passDayBest);
    setUI('ui-total-passes-now', passTotalOdo);
    setUI('ui-passes-total-best', passTotalBest);
}

 function saveProgress() {
    const data = { 
        dayNumber, carsRemaining, playerDist, currentTime, odometerNow,
        passDayNow, passTotalOdo, metaTravada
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
        // v1.20: vitória travada sobrevive a fechar/reabrir. Save antigo
        // com a meta já zerada também entra travado.
        metaTravada = !!data.metaTravada || carsRemaining <= 0;
        if (metaTravada) {
            carsRemaining = 0;
            passDayNow = Math.max(passDayNow, metaDoDia());
            gameState = "GOAL_REACHED";
            vitoriaTocada = true;
        }
    }
}
loadProgress();
mostrarAvisoDia(); // v1.24: ao abrir, mostra o dia atual (Dia 1 no começo)

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

window.addEventListener('keydown', e => { 
    if (keys.hasOwnProperty(e.code)) keys[e.code] = true; 
    if (audioCtx.state === 'suspended') audioCtx.resume();
});
window.addEventListener('keyup', e => { if (keys.hasOwnProperty(e.code)) keys[e.code] = false; });

function setupMobileControls() {
    // v1.29: botão de freio no meio das setas (um pouco menor);
    // cada botão tem seu próprio toque, então dá para frear e
    // virar ao mesmo tempo com dois dedos.
    const ids = { 'mobileLeft': 'ArrowLeft', 'mobileBrake': 'ArrowDown', 'mobileRight': 'ArrowRight' };
    Object.keys(ids).forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            const press = (e) => { e.preventDefault(); keys[ids[id]] = true; if(audioCtx.state === 'suspended') audioCtx.resume(); };
            const release = (e) => { e.preventDefault(); keys[ids[id]] = false; };
            btn.addEventListener('touchstart', press, {passive: false});
            btn.addEventListener('touchend', release, {passive: false});
            btn.addEventListener('touchcancel', release, {passive: false});
            btn.addEventListener('mousedown', press);
            btn.addEventListener('mouseup', release);
            btn.addEventListener('mouseleave', release);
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
        if (isPaused) { saveProgress(); }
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

    // v1.16: ao reiniciar, esconde o efeito da derrota
    videoDerrota.style.display = 'none';
    videoDerrota.pause();
    videoDerrota.currentTime = 0;
    sfxDerrota.pause();
    sfxDerrota.currentTime = 0;

    // 2. Reinicialização de Contadores
    passDayNow = 0; 
    vitoriaTocada = false; 
    metaTravada = false;

    // 3. Meta de Carros
    carsRemaining = metaDoDia();
    
    gameState = "PLAYING"; 
    isPaused = false;
    mostrarAvisoDia(); // v1.24: reinício mostra "Dia 1" com o jogo andando

    saveProgress(); 
    updateUI();     
}

// v1.15/v1.16: meta BATIDA — ciclo contínuo: acabou o dia, o jogo
// não para, sem tela de fim e sem zerar a velocidade nem limpar os
// carros da pista. Só zeram os placares do dia e avança para o dia
// seguinte, com a meta subindo como sempre (teto 300).
// Meta NÃO batida é derrota (mostrarDerrota): o jogo para, mostra o
// efeito da derrota e só recomeça no botão Reiniciar.
function virarDiaContinuo() {
    dayNumber++;
    mostrarAvisoDia(); // v1.24: mudou o dia no placar, avisa na tela
    currentTime = 0;
    playerDist = 0;
    passDayNow = 0;
    vitoriaTocada = false;
    metaTravada = false;
    carsRemaining = metaDoDia();
    gameState = "PLAYING";
    saveProgress();
    updateUI();
}

// --- CARROS DE LUXO (v1.1; modelos próprios na v1.19) ---
// Cada cor é uma marca E um modelo: silhueta, teto, ombros, asa,
// difusor, escapamento e lanternas diferentes por carro, para não
// parecer tudo igual. Desenho de traseira, no mesmo tamanho de
// antes (45 x 22) para não mudar a jogabilidade nem a colisão.
// Como os carros são pré-desenhados (v1.12), o detalhe extra não
// pesa no celular: por quadro continua sendo só colar a imagem.
const CARROS_LUXO = {
    // Ferrari (jogador): baixa e larga, cabine em gota, lábio, 4 saídas
    "#E00":    { marca: "Ferrari",     corpo: "#d40000", escuro: "#8f0000", luz: "redondas",
                 larg: 0.50, ombro: -0.06, tetoY: -0.50, tetoLarg: 0.15, cabine: "gota",     asa: "labio",    esc: "quad",           pneu: 0.17, difusor: 0.20 },
    // Porsche: fastback arredondado, quadril largo, faixa de luz, sem asa
    // v1.25: teto mais baixo e arredondado, vidro traseiro menor
    "#c0c6ce": { marca: "Porsche",     corpo: "#c0c6ce", escuro: "#7d8590", luz: "faixa",
                 larg: 0.50, ombro: 0.02,  tetoY: -0.42, tetoLarg: 0.15, cabine: "fastback", asa: "ducktail", esc: "dual-centro",    pneu: 0.16, difusor: 0.14, vidro: 0.68 },
    // Lamborghini: cunha angular, teto reto, asa alta, saída central
    "#ffd400": { marca: "Lamborghini", corpo: "#ffd400", escuro: "#b79500", luz: "ipsilon",
                 larg: 0.50, ombro: -0.12, tetoY: -0.46, tetoLarg: 0.17, cabine: "angular",  asa: "alta",     esc: "hex-central",    pneu: 0.18, difusor: 0.24 },
    // Bugatti: larga, cabine baixa e larga, espinha central, faixa fina
    "#1450c8": { marca: "Bugatti",     corpo: "#1450c8", escuro: "#0b2f78", luz: "faixa-fina",
                 larg: 0.50, ombro: -0.04, tetoY: -0.44, tetoLarg: 0.22, cabine: "espinha",  asa: "labio",    esc: "quad-empilhado", pneu: 0.18, difusor: 0.18 },
    // McLaren: a mais baixa, cabine estreita, asa fina alta, saída alta
    "#ff6a00": { marca: "McLaren",     corpo: "#ff6a00", escuro: "#a84400", luz: "fina",
                 larg: 0.49, ombro: -0.10, tetoY: -0.42, tetoLarg: 0.13, cabine: "gota",     asa: "fina",     esc: "dual-alto",      pneu: 0.17, difusor: 0.26 },
    // Aston Martin: GT elegante, teto inclinado, ducktail, mais estreita
    // v1.25: teto mais baixo e arredondado, vidro traseiro menor
    "#0b6b3a": { marca: "Aston Martin", corpo: "#0b6b3a", escuro: "#06401f", luz: "ce",
                 larg: 0.46, ombro: 0.00,  tetoY: -0.42, tetoLarg: 0.14, cabine: "gt",       asa: "ducktail", esc: "dual",           pneu: 0.14, difusor: 0.13, vidro: 0.68 },
    // Ford GT (v1.25, no lugar do Bentley): baixo e esportivo, cabine
    // em gota, duas lanternas redondas grandes, faixas brancas
    "#262a30": { marca: "Ford GT",     corpo: "#262a30", escuro: "#0e1013", luz: "gt-redondas",
                 larg: 0.50, ombro: -0.10, tetoY: -0.42, tetoLarg: 0.125, cabine: "gota",    asa: "labio",    esc: "dual-centro",    pneu: 0.17, difusor: 0.26, faixas: true, faixaCor: "#e8e8e8", vidro: 0.85 },
    // Camaro (v1.25, no lugar do Rolls-Royce): traseira musculosa e
    // larga, duas lanternas largas, ducktail, faixas pretas
    "#f2ede2": { marca: "Camaro",      corpo: "#f2ede2", escuro: "#8a8272", luz: "largas",
                 larg: 0.50, ombro: -0.04, tetoY: -0.44, tetoLarg: 0.15, cabine: "muscle",   asa: "ducktail", esc: "dual",           pneu: 0.17, difusor: 0.17, faixas: true, faixaCor: "#262a30", vidro: 0.8 },
    // Maserati: cupê baixo e arredondado, bumerangue, quatro saídas
    // v1.26: traseira arredondada, teto baixo, vidro traseiro menor
    "#6a2a91": { marca: "Maserati",    corpo: "#6a2a91", escuro: "#401759", luz: "boomerang",
                 larg: 0.50, ombro: -0.07, tetoY: -0.46, tetoLarg: 0.135, cabine: "gota",    asa: "labio",    esc: "quad",           pneu: 0.15, difusor: 0.15, vidro: 0.78, arredondado: true }
};

function drawLuxuryCarShape(c, scale, color, nightMode = false, hasFog = false) {
    let s = scale * 1.2;
    if (s < 0.02 || s > 30) return;

    let w = 45 * s;
    let h = 22 * s;

    const carro = CARROS_LUXO[color] || CARROS_LUXO["#E00"];

    let bodyColor = nightMode ? "#000000" : carro.corpo;
    let darkColor = nightMode ? "#000000" : carro.escuro;
    const lightY = h * 0.1;
    const leftX = -w * 0.2;
    const rightX = w * 0.2;

    // --- CAMADA 1: FEIXE DE LUZ ---
    if (nightMode || hasFog) {
        const coneLength = h * 2.5;
        const coneExpansion = w * 1.2;
        let gradient = c.createLinearGradient(0, lightY, 0, lightY - coneLength);
        gradient.addColorStop(0, "rgba(255, 255, 255, 0.2)");
        gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
        c.fillStyle = gradient;
        c.beginPath();
        c.moveTo(leftX, lightY); c.lineTo(rightX, lightY);
        c.lineTo(coneExpansion / 2, lightY - coneLength);
        c.lineTo(-coneExpansion / 2, lightY - coneLength);
        c.closePath(); c.fill();
    }

    // --- CAMADA 2: MODELO DE CADA MARCA VISTO DE TRÁS (v1.19) ---
    const L = carro.larg;              // meia-largura da carroceria
    const ombroY = h * carro.ombro;    // altura dos ombros
    const tetoY = h * carro.tetoY;     // altura do teto
    const tetoL = w * carro.tetoLarg;  // meia-largura do teto
    const angular = carro.cabine === "angular" || carro.cabine === "formal" || carro.cabine === "quadrada";

    // v1.24: sem os blocos pretos dos pneus saindo dos lados da
    // carroceria — nos modelos mais estreitos (verde, roxo, cinza)
    // eles pareciam uma sombra preta colada no carro. A largura de
    // cada modelo continua a mesma, só some o preto lateral.

    // Carroceria: ombros e largura de cada modelo
    c.fillStyle = bodyColor;
    c.beginPath();
    if (carro.arredondado) { // v1.26 Maserati: laterais e cantos arredondados
        c.moveTo(-w * 0.43, h * 0.7);
        c.quadraticCurveTo(-w * L, h * 0.68, -w * L, h * 0.36);
        c.quadraticCurveTo(-w * L, ombroY, -w * 0.33, ombroY);
        c.lineTo(w * 0.33, ombroY);
        c.quadraticCurveTo(w * L, ombroY, w * L, h * 0.36);
        c.quadraticCurveTo(w * L, h * 0.68, w * 0.43, h * 0.7);
        c.closePath(); c.fill();
    } else {
    c.moveTo(-w * L, h * 0.7);
    c.lineTo(-w * L, h * 0.15);
    if (angular) {
        c.lineTo(-w * (L - 0.04), ombroY);
        c.lineTo(w * (L - 0.04), ombroY);
        c.lineTo(w * L, h * 0.15);
    } else {
        c.quadraticCurveTo(-w * L, ombroY, -w * 0.32, ombroY);
        c.lineTo(w * 0.32, ombroY);
        c.quadraticCurveTo(w * L, ombroY, w * L, h * 0.15);
    }
    c.lineTo(w * L, h * 0.7);
    c.closePath();
    c.fill();
    }

    // Cabine / teto: forma de cada modelo
    const baseL = tetoL + w * (carro.cabine === "fastback" || carro.cabine === "gt" || carro.cabine === "coupe" || carro.cabine === "muscle" ? 0.17 : 0.13);
    c.fillStyle = bodyColor;
    c.beginPath();
    c.moveTo(-baseL, ombroY + h * 0.04);
    if (angular) {
        c.lineTo(-tetoL - w * 0.03, tetoY);
        c.lineTo(tetoL + w * 0.03, tetoY);
    } else if (carro.cabine === "gota") {
        c.quadraticCurveTo(-baseL, tetoY + h * 0.06, -tetoL, tetoY);
        c.quadraticCurveTo(0, tetoY - h * 0.05, tetoL, tetoY);
    } else {
        c.quadraticCurveTo(-baseL + w * 0.02, tetoY, -tetoL, tetoY);
        c.lineTo(tetoL, tetoY);
    }
    if (angular) c.lineTo(baseL, ombroY + h * 0.04);
    else c.quadraticCurveTo(baseL - w * 0.02, tetoY + h * 0.08, baseL, ombroY + h * 0.04);
    c.closePath();
    c.fill();
    if (!nightMode) {
        c.fillStyle = "#2b3f55"; // vidro traseiro azulado (v1.24: sem preto pesado), seguindo a forma do teto
        const gv = carro.vidro || 1; const vL = (tetoL + w * 0.05) * gv, vBase = (baseL - w * 0.05) * gv; const vTopo = tetoY + h * (0.1 + 0.35 * (1 - gv));
        c.beginPath();
        c.moveTo(-vBase, ombroY + h * 0.02);
        if (angular) {
            c.lineTo(-vL, tetoY + h * 0.09);
            c.lineTo(vL, tetoY + h * 0.09);
            c.lineTo(vBase, ombroY + h * 0.02);
        } else {
            c.quadraticCurveTo(-vBase, vTopo + h * 0.02, -vL + w * 0.04, vTopo);
            c.lineTo(vL - w * 0.04, vTopo);
            c.quadraticCurveTo(vBase, vTopo + h * 0.02, vBase, ombroY + h * 0.02);
        }
        c.closePath();
        c.fill();
        // Brilho na carroceria
        c.fillStyle = "rgba(255, 255, 255, 0.25)";
        c.fillRect(-w * (L - 0.04), ombroY + h * 0.06, w * (L - 0.04) * 2, h * 0.06);
        // Faixas de corrida (v1.25: Camaro pretas, Ford GT brancas)
        if (carro.faixas) {
            c.fillStyle = carro.faixaCor || "#262a30";
            [-w * 0.13, w * 0.045].forEach(fx => c.fillRect(fx, tetoY - h * 0.02, w * 0.085, h * 0.5 - tetoY));
        }
        // Espinha central da Bugatti, do teto até a traseira
        if (carro.cabine === "espinha") {
            c.fillStyle = darkColor;
            c.fillRect(-w * 0.018, tetoY, w * 0.036, h * 0.52 - tetoY);
        }
        // Friso cromado dos modelos formais
        if (carro.cabine === "formal" || carro.cabine === "quadrada") {
            c.fillStyle = "#c8ccd2";
            c.fillRect(-w * (L - 0.03), h * 0.4, w * (L - 0.03) * 2, Math.max(h * 0.03, 0.7));
        }
    }

    // Asa / lábio / ducktail de cada modelo
    c.fillStyle = darkColor;
    if (carro.asa === "alta") {           // Lamborghini: asa alta e grossa
        c.fillRect(-w * 0.44, ombroY - h * 0.16, w * 0.88, h * 0.1);
        c.fillRect(-w * 0.32, ombroY - h * 0.07, w * 0.06, h * 0.12);
        c.fillRect(w * 0.26, ombroY - h * 0.07, w * 0.06, h * 0.12);
    } else if (carro.asa === "fina") {    // McLaren: asa fina em pescoço central
        c.fillRect(-w * 0.46, ombroY - h * 0.2, w * 0.92, h * 0.06);
        c.fillRect(-w * 0.025, ombroY - h * 0.15, w * 0.05, h * 0.16);
    } else if (carro.asa === "ducktail") { // Porsche/Aston: rabinho levantado
        c.beginPath();
        c.moveTo(-w * 0.42, ombroY + h * 0.05);
        c.quadraticCurveTo(0, ombroY - h * 0.13, w * 0.42, ombroY + h * 0.05);
        c.lineTo(w * 0.42, ombroY + h * 0.1);
        c.quadraticCurveTo(0, ombroY - h * 0.05, -w * 0.42, ombroY + h * 0.1);
        c.closePath(); c.fill();
    } else if (carro.asa === "labio") {   // Ferrari/Bugatti/Maserati: lábio
        if (carro.arredondado) { // v1.26 Maserati: lábio curvo
            c.beginPath();
            c.moveTo(-w * 0.44, ombroY + h * 0.03);
            c.quadraticCurveTo(0, ombroY - h * 0.11, w * 0.44, ombroY + h * 0.03);
            c.lineTo(w * 0.44, ombroY + h * 0.09);
            c.quadraticCurveTo(0, ombroY - h * 0.03, -w * 0.44, ombroY + h * 0.09);
            c.closePath(); c.fill();
        } else c.fillRect(-w * 0.44, ombroY - h * 0.05, w * 0.88, h * 0.07);
    }

    // Difusor (altura de cada modelo) e escapamentos próprios
    const difY = h * (0.7 - carro.difusor);
    // v1.24: difusor no tom escuro da própria cor do carro, não mais
    // preto — era a outra "sombra preta" embaixo da traseira.
    c.fillStyle = darkColor;
    c.fillRect(-w * (L - 0.06), difY, w * (L - 0.06) * 2, h * carro.difusor);
    if (!nightMode) {
        c.fillStyle = "#9aa0a8";
        const escY = difY + h * carro.difusor * 0.5;
        const escR = Math.max(1.4 * s, 0.6);
        const circulo = (ex, ey, r) => { c.beginPath(); c.arc(ex, ey, r, 0, Math.PI * 2); c.fill(); };
        if (carro.esc === "quad") {
            [-w * 0.3, -w * 0.2, w * 0.2, w * 0.3].forEach(ex => circulo(ex, escY, escR));
        } else if (carro.esc === "dual-centro") {       // Porsche: par no centro
            [-w * 0.07, w * 0.07].forEach(ex => circulo(ex, escY, escR * 1.15));
        } else if (carro.esc === "hex-central") {       // Lamborghini: central alto
            c.beginPath();
            for (let i = 0; i < 6; i++) {
                const a = Math.PI / 3 * i;
                const px = Math.cos(a) * w * 0.09, py = difY + h * 0.02 + Math.sin(a) * h * 0.07;
                if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
            }
            c.closePath(); c.fill();
        } else if (carro.esc === "quad-empilhado") {    // Bugatti: 2x2 empilhado
            [-w * 0.09, w * 0.09].forEach(ex => {
                circulo(ex, escY - h * 0.05, escR);
                circulo(ex, escY + h * 0.05, escR);
            });
        } else if (carro.esc === "dual-alto") {         // McLaren: par alto no centro
            [-w * 0.06, w * 0.06].forEach(ex => circulo(ex, difY - h * 0.04, escR * 1.1));
        } else if (carro.esc === "oval") {              // Bentley: ovais grandes
            [-w * 0.28, w * 0.28].forEach(ex => {
                c.beginPath(); c.ellipse(ex, escY, w * 0.07, h * 0.06, 0, 0, Math.PI * 2); c.fill();
            });
        } else if (carro.esc === "retangular") {        // Rolls-Royce: retangulares
            c.fillRect(-w * 0.36, escY - h * 0.04, w * 0.13, h * 0.08);
            c.fillRect(w * 0.23, escY - h * 0.04, w * 0.13, h * 0.08);
        } else {                                        // Aston Martin: par nas pontas
            [-w * 0.3, w * 0.3].forEach(ex => circulo(ex, escY, escR * 1.1));
        }
        // Aletas do difusor nos mais esportivos
        if (carro.difusor >= 0.18) {
            c.fillStyle = "rgba(255, 255, 255, 0.22)"; // aletas claras sobre o difusor colorido (v1.24)
            [-0.24, -0.12, 0, 0.12, 0.24].forEach(fx =>
                c.fillRect(w * fx - Math.max(s * 0.5, 0.4), difY + h * 0.03, Math.max(s, 0.8), h * (carro.difusor - 0.05)));
        }
    }

    // --- CAMADA 3: LANTERNAS DE CADA MARCA ---
    const acesa = nightMode || hasFog;
    c.save();
    if (acesa) { c.shadowBlur = 15 * s; c.shadowColor = "#e61e1e"; }
    c.fillStyle = acesa ? "#fa3636" : "#ff1a1a";
    c.strokeStyle = c.fillStyle;
    const ly = h * 0.22;
    if (carro.luz === "redondas") {           // Ferrari: quatro redondas
        [-w * 0.36, -w * 0.24, w * 0.24, w * 0.36].forEach(lx => {
            c.beginPath(); c.arc(lx, ly, Math.max(2.4 * s, 0.7), 0, Math.PI * 2); c.fill();
        });
    } else if (carro.luz === "faixa") {       // Porsche: faixa inteira grossa
        c.fillRect(-w * 0.44, ly - h * 0.05, w * 0.88, h * 0.1);
    } else if (carro.luz === "faixa-fina") {  // Bugatti: faixa inteira fina
        c.fillRect(-w * 0.46, ly - h * 0.025, w * 0.92, h * 0.05);
    } else if (carro.luz === "ipsilon") {     // Lamborghini: desenho em Y
        c.lineWidth = Math.max(1.6 * s, 0.7);
        [-1, 1].forEach(lado => {
            const cx = lado * w * 0.32;
            c.beginPath();
            c.moveTo(cx - lado * w * 0.08, ly - h * 0.09);
            c.lineTo(cx, ly);
            c.lineTo(cx + lado * w * 0.08, ly - h * 0.09);
            c.moveTo(cx, ly); c.lineTo(cx, ly + h * 0.11);
            c.stroke();
        });
    } else if (carro.luz === "fina") {        // McLaren: linha fina curva
        c.lineWidth = Math.max(1.5 * s, 0.7);
        [-1, 1].forEach(lado => {
            c.beginPath();
            c.moveTo(lado * w * 0.12, ly + h * 0.04);
            c.quadraticCurveTo(lado * w * 0.3, ly - h * 0.1, lado * w * 0.45, ly + h * 0.02);
            c.stroke();
        });
    } else if (carro.luz === "ce") {          // Aston Martin: em C
        c.lineWidth = Math.max(1.8 * s, 0.7);
        [-1, 1].forEach(lado => {
            c.beginPath();
            c.arc(lado * w * 0.34, ly, w * 0.055, lado > 0 ? Math.PI * 0.6 : -Math.PI * 0.4, lado > 0 ? Math.PI * 1.7 : Math.PI * 0.7, lado < 0);
            c.stroke();
        });
    } else if (carro.luz === "ovais") {       // Bentley: ovais
        [-w * 0.32, w * 0.32].forEach(lx => {
            c.beginPath(); c.ellipse(lx, ly, w * 0.1, h * 0.09, 0, 0, Math.PI * 2); c.fill();
        });
    } else if (carro.luz === "verticais") {   // Rolls-Royce: verticais pequenas
        c.fillRect(-w * 0.44, ly - h * 0.12, w * 0.06, h * 0.26);
        c.fillRect(w * 0.38, ly - h * 0.12, w * 0.06, h * 0.26);
    } else if (carro.luz === "largas") {          // Camaro: duas lanternas largas
        c.fillRect(-w * 0.46, ly - h * 0.07, w * 0.34, h * 0.14);
        c.fillRect(w * 0.12, ly - h * 0.07, w * 0.34, h * 0.14);
    } else if (carro.luz === "gt-redondas") {   // Ford GT: duas redondas grandes
        [-w * 0.33, w * 0.33].forEach(lx => {
            c.beginPath(); c.arc(lx, ly, Math.max(3.4 * s, 0.8), 0, Math.PI * 2); c.fill();
        });
    } else if (carro.luz === "boomerang") {   // Maserati: bumerangue
        c.lineWidth = Math.max(1.8 * s, 0.7);
        [-1, 1].forEach(lado => {
            c.beginPath();
            c.moveTo(lado * w * 0.14, ly - h * 0.06);
            c.lineTo(lado * w * 0.34, ly - h * 0.06);
            c.lineTo(lado * w * 0.44, ly + h * 0.1);
            c.stroke();
        });
    }
    c.restore();

    // Nome da marca na traseira, só quando o carro está perto o bastante
    if (!nightMode && s > 0.55) {
        c.fillStyle = (carro.marca === "Porsche" || carro.marca === "Lamborghini" || carro.marca === "Camaro")
            ? "rgba(20, 20, 20, 0.75)" : "rgba(255, 255, 255, 0.85)";
        c.font = "bold " + Math.max(4.2 * s, 3) + "px Arial";
        c.textAlign = "center";
        c.fillText(carro.marca.toUpperCase(), 0, h * 0.44);
        c.textAlign = "left";
    }

    }

// --- v1.12: fluidez no celular (só desenho, jogabilidade intacta) ---
// Cada carro é desenhado UMA vez como imagem pronta (em vários tamanhos,
// para não perder nitidez nem mudar os detalhes) e depois só colado no
// tamanho certo. Carro fora da tela não é desenhado — mas CONTINUA no
// jogo atrás do jogador: se ele bater e ficar lento, os carros de trás
// reaparecem e ultrapassam normalmente, como sempre.
const CAR_SPRITE_SCALES = [0.06, 0.12, 0.24, 0.48, 0.72, 1.02, 1.5, 2.4];
const carSpriteCache = new Map();

function carSpriteBounds(s, nightMode, hasFog) {
    const w = 45 * s, h = 22 * s;
    const cone = nightMode || hasFog;
    const pad = cone ? 18 * s : 2 * s + 1; // espaço p/ o brilho das lanternas
    return {
        left: (cone ? -0.6 * w : -0.5 * w) - pad,
        right: (cone ? 0.6 * w : 0.5 * w) + pad,
        top: (cone ? -2.4 * h : -0.82 * h) - pad, // teto mais alto sem cortar
        bottom: 0.7 * h + pad
    };
}

function getCarSprite(color, nightMode, hasFog, s) {
    // Tamanho pronto mais perto do tamanho pedido, respeitando o nome
    // da marca, que só aparece quando o carro está perto (s > 0.55).
    let best = CAR_SPRITE_SCALES[0], bestDiff = Infinity;
    for (const ref of CAR_SPRITE_SCALES) {
        if (!nightMode && (ref > 0.55) !== (s > 0.55)) continue;
        const diff = Math.abs(Math.log(ref / s));
        if (diff < bestDiff) { bestDiff = diff; best = ref; }
    }
    const key = color + '|' + (nightMode ? 1 : 0) + '|' + (hasFog ? 1 : 0) + '|' + best;
    let sprite = carSpriteCache.get(key);
    if (!sprite) {
        const b = carSpriteBounds(best, nightMode, hasFog);
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(b.right - b.left);
        cv.height = Math.ceil(b.bottom - b.top);
        const c = cv.getContext('2d');
        c.translate(-b.left, -b.top);
        drawLuxuryCarShape(c, best / 1.2, color, nightMode, hasFog);
        sprite = { canvas: cv, left: b.left, top: b.top, ref: best };
        carSpriteCache.set(key, sprite);
    }
    return sprite;
}

function drawLuxuryCar(x, y, scale, color, isPlayer = false, nightMode = false, hasFog = false) {
    const s = scale * 1.2;
    if (s < 0.02 || s > 30) return;
    // Fora da tela não desenha (o carro segue no jogo, só não gasta
    // força desenhando o que ninguém está vendo).
    const b = carSpriteBounds(s, nightMode, hasFog);
    if (x + b.right < 0 || x + b.left > 400 || y + b.bottom < 55 || y + b.top > 400) return;
    const sprite = getCarSprite(color, nightMode, hasFog, s);
    const ratio = s / sprite.ref;
    ctx.save();
    ctx.translate(x, y);
    if (isPlayer) ctx.rotate((roadCurve / 80) * Math.PI / 180);
    ctx.drawImage(sprite.canvas, sprite.left * ratio, sprite.top * ratio,
                  sprite.canvas.width * ratio, sprite.canvas.height * ratio);
    ctx.restore();
}

// Pré-desenha os carros na abertura, para não travar no meio do jogo.
Object.keys(CARROS_LUXO).forEach(color => {
    [[false, false], [true, false], [true, true]].forEach(([night, fog]) => {
        CAR_SPRITE_SCALES.filter(ref => ref <= 1.02)
            .forEach(ref => getCarSprite(color, night, fog, ref));
    });
});

// v1.32: velocidade igual em qualquer tela. A lógica do jogo foi
// feita para 60 quadros por segundo (um passo por quadro); numa
// tela de 90/120Hz o navegador chama o quadro mais vezes por
// segundo e o jogo inteiro andava mais rápido (o Celso notou num
// celular com mais memória/tela rápida). Agora o tempo real é
// acumulado e a lógica roda em passos fixos de 1/60s — em 120Hz,
// um passo a cada dois quadros da tela; em tela lenta, os passos
// que faltam para acompanhar o relógio. Nada muda nos números do
// jogo: em 60Hz é exatamente como sempre foi.
const PASSO_MS = 1000 / 60;
let ultimoQuadroMs = null;
let acumuladorMs = 0;
function update(agoraMs) {
    if (isPaused) { ultimoQuadroMs = null; acumuladorMs = 0; return; }
    if (typeof agoraMs !== 'number') {
        ultimoQuadroMs = null; acumuladorMs = 0;
        requestAnimationFrame(update);
        return;
    }
    if (ultimoQuadroMs === null) ultimoQuadroMs = agoraMs;
    let dtMs = agoraMs - ultimoQuadroMs;
    ultimoQuadroMs = agoraMs;
    if (dtMs < 0) dtMs = 0;
    if (dtMs > 250) dtMs = 250; // aba parada/travada: sem salto
    acumuladorMs += dtMs;
    let passos = 0;
    while (acumuladorMs >= PASSO_MS && passos < 5) {
        acumuladorMs -= PASSO_MS;
        passos++;
        passoJogo(acumuladorMs < PASSO_MS);
        if (isPaused) { acumuladorMs = 0; break; }
    }
    if (passos >= 5 && acumuladorMs >= PASSO_MS) acumuladorMs = 0;
    requestAnimationFrame(update);
}

function passoJogo(desenharQuadro) {
    if (isPaused) return;
    let currentStage = Math.min(Math.floor(currentTime / STAGE_DURATION), 8);
    // v1.11: nas antigas fases de chuva (3 e 7) sai a chuva e não
    // entra névoa: ficam limpas, só com o céu/paisagem da fase.

    let colors = { sky: "#87CEEB", grass: "#1a7a1a", fog: 0, mt: "#555", nightMode: false, snowCaps: false };
    switch(currentStage) {
        case 0: colors.snowCaps = true; break; 
        case 1: colors.sky = "#DDD"; colors.grass = "#FFF"; colors.mt = "#999"; colors.snowCaps = true; break; 
        case 2: colors.sky = "#ff8c00"; colors.grass = "#145c14"; colors.mt = "#442200"; break; 
        case 3: colors.sky = "#2c3e50"; colors.grass = "#0a2a0a"; colors.mt = "#1a1a1a"; break; // limpa, sem chuva e sem névoa 
        case 4: colors.sky = "#111144"; colors.grass = "#001100"; colors.mt = "#111"; colors.nightMode = true; break; 
        case 5: colors.sky = "#000011"; colors.grass = "#000000"; colors.mt = "#111"; colors.fog = 0.8; colors.nightMode = true; break; 
        case 6: colors.sky = "#111144"; colors.grass = "#001100"; colors.mt = "#111"; colors.nightMode = true; break; 
        case 7: colors.sky = "#2c3e50"; colors.grass = "#0a2a0a"; colors.mt = "#1a1a1a"; break; // limpa, sem chuva e sem névoa 
        case 8: colors.sky = "#ade1f2"; colors.grass = "#1a7a1a"; colors.mt = "#555"; colors.snowCaps = true; break; 
    }

    // v1.16: derrota — jogo parado mostrando o efeito, até Reiniciar.
    if (gameState === "GAME_OVER") {
        if (desenharQuadro) draw(colors, currentStage);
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


    if (currentTime >= DAY_DURATION) {
        if (metaTravada || carsRemaining <= 0 || gameState === "GOAL_REACHED") {
            // Meta batida: vira o dia na hora e segue jogando no mesmo
            // quadro, com a velocidade e os carros da pista como estão.
            virarDiaContinuo();
        } else {
            // Meta não batida: para e mostra o efeito da derrota.
            // O placar fica como está; só o Reiniciar recomeça.
            mostrarDerrota();
            if (desenharQuadro) draw(colors, currentStage);
            return;
        }
    }

    if (keys.ArrowLeft) leftPressTime++; else leftPressTime = 0;
    if (keys.ArrowRight) rightPressTime++; else rightPressTime = 0;
    if (keys.ArrowLeft || keys.ArrowRight) {
        lastSteerDir = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0);
        lastSteerTick = gameTick;
    }

    // v1.29: frear é só no botão de freio do meio (ou seta para
    // baixo no teclado), com a mesma força de antes; segurar os
    // botões de direção não freia mais.
    let isBraking = keys.ArrowDown;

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
        // v1.5/v1.15: tocou na faixa, perdeu velocidade na hora — um toque
        // breve já derruba a velocidade, sem precisar raspar por um
        // tempo. O piso continua sem travar o carro.
        speed = Math.max(speed - 2.5, 6); // v1.15: um pouco mais de punição no toque
        edgeRecovery = true;
    }
    wasTouchingEdge = touchingEdge;

    if (touchingEdge && !keys.ArrowDown) {
        // Continuar raspando na faixa segura o carro e tira ainda mais
        // velocidade, mas sem travar: cai até um piso e para de cair.
        // (Bater em outro carro continua bem pior: speed = -3, lá embaixo.)
        if (speed > 6) speed = Math.max(speed - (isBraking ? 0.26 : 0.22), 6); // v1.15: raspando perde um pouco mais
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

    // Escolhe a faixa de ultrapassagem de uma disputa (v1.29/v1.30):
    // além de abrir para o lado contrário ao do jogador, o
    // disputante também pode abrir para o mesmo lado da faixa dele,
    // tentando fechá-lo no caminho. O alvo é congelado no início
    // (foto da faixa do jogador naquele momento, sem perseguir se
    // ele desviar). O disputante rápido só começa com a faixa de
    // ultrapassagem livre à frente, para não fatiar o trânsito.
    function escolherAlvoDisputa(enemy, rival, playerLaneNow) {
        let side = (rival.lane >= playerLaneNow) ? 1 : -1;
        let target = Math.max(-0.9, Math.min(0.9, rival.lane + side * 0.48));
        if (Math.abs(target - rival.lane) < 0.32) {
            target = Math.max(-0.9, Math.min(0.9, rival.lane - side * 0.48));
        }
        let ladoJogador = false;
        if (Math.random() < 0.5) {
            let desejado = Math.max(-0.9, Math.min(0.9, playerLaneNow));
            let distancia = desejado - rival.lane;
            if (Math.abs(distancia) >= 0.32) {
                target = rival.lane + Math.sign(distancia) *
                    Math.min(Math.abs(distancia), 0.55);
                ladoJogador = true;
            }
        }
        // v1.31: a faixa de ultrapassagem livre vale para os dois
        // disputantes (antes só o rápido conferia): o calmo às
        // vezes abria para cima de um terceiro carro que já estava
        // na faixa de destino e parecia passar por cima dele. A
        // janela do calmo é menor para não mudar a frequência das
        // disputas — ele só espera a faixa abrir.
        // v1.31: nunca abrir para o outro lado do rival se o
        // disputante já está deslocado para um lado dele — era
        // isso que fazia ele cruzar por cima do rival para chegar
        // na faixa nova. Já deslocado, ele abre pelo lado em que
        // está; alinhado atrás do rival, qualquer lado serve
        // (inclusive o do jogador, tentando fechá-lo).
        let deslocamento = enemy.lane - rival.lane;
        if (Math.abs(deslocamento) >= 0.06 &&
            Math.sign(target - rival.lane) !== Math.sign(deslocamento)) {
            target = Math.max(-0.9, Math.min(0.9,
                rival.lane + Math.sign(deslocamento) * 0.48));
            ladoJogador = Math.sign(target - rival.lane) ===
                Math.sign(playerLaneNow - rival.lane);
        }
        let janelaLivre = enemy.disputeFastEligible ? 1400 : 500;
        let faixaLivre = !enemies.some(e =>
            e !== enemy && e !== rival &&
            Math.abs(e.lane - target) < 0.2 &&
            e.z > enemy.z - 200 && e.z < enemy.z + janelaLivre);
        if (Math.abs(target - rival.lane) < 0.32 || !faixaLivre) return null;
        return { target, ladoJogador };
    }

    enemies.forEach((enemy) => {
        // v1.18: de vez em quando, um carro à frente um pouquinho mais
        // rápido disputa posição com outro e o ultrapassa aos poucos,
        // mudando de faixa suavemente — sem teleporte e sem sumir.
        // É só posição/velocidade, sem desenho extra. Desde a
        // v1.29 ele também pode abrir para o lado da faixa do
        // jogador, tentando fechá-lo (alvo congelado, sem
        // perseguir), e o rival
        // não manobra durante a disputa.
        if (enemy.disputeEligible === undefined) {
            enemy.disputeFastEligible = Math.random() < 0.37; // v1.28: sorteio p/ ~1 em 12 disputar rápido
            enemy.disputeEligible = !enemy.disputeFastEligible && Math.random() < 0.78; // v1.28: sorteio p/ ~1 em 8 disputar calmo
            enemy.disputeDone = false;
            enemy.disputeActive = false;
            enemy.disputeVel = 0;
            enemy.fastBoost = 0;
        }
        let playerLaneNow = (1.05 * playerX - roadCurve) / 410;
        // v1.28: disputante de sempre ~1 em 8 e outro carro ~1 em 12
        // disputando posição um pouco mais lento que o jogador:
        // acelera aos poucos até 1 abaixo da velocidade dele, ultrapassa o rival
        // e depois volta ao normal. Uma disputa por vez, dos dois
        // tipos, para não bagunçar.
        let querDisputar = ((enemy.disputeEligible && !enemy.disputeFastEligible) ||
            (enemy.disputeFastEligible && speed >= 15));
        // v1.30: quem ultrapassa pode mudar de faixa quantas vezes
        // quiser, como o jogador (pedido do Celso): depois de
        // completar uma disputa, o mesmo carro pode disputar de
        // novo com outro rival à frente — e, ao passar um rival,
        // já emenda na ultrapassagem do próximo se houver um no
        // caminho (abaixo). Cada mudança de faixa tem motivo (um
        // rival à frente na faixa dele), sem zigue-zague à toa e
        // sem perseguir o jogador: o alvo continua congelado no
        // início de cada ultrapassagem. Uma disputa por vez, como
        // sempre, para não bagunçar. Na primeira disputa vale a
        // janela de sempre (z 1500–3650); nas seguintes ele pode
        // recomeçar um pouco mais perto (z >= 700), porque a
        // disputa anterior já o trouxe para perto — e continua
        // terminando antes de chegar no jogador (z < 450).
        let zMinimoDisputa = (enemy.disputeCount > 0) ? 700 : 1500;
        if (querDisputar && !enemy.disputeActive &&
            gameTick >= nextDisputeTick &&
            gameTick >= (enemy.disputeCooldownUntil || 0) &&
            !enemies.some(e => e.disputeActive) &&
            enemy.z >= zMinimoDisputa && enemy.z <= 3650) {
            let rival = enemies.find(e => e !== enemy && !e.disputeActive &&
                !e.disputeTargeted && e !== enemy.disputeLastRival &&
                e.z > enemy.z + 180 && e.z < enemy.z + 800 &&
                Math.abs(e.lane - enemy.lane) < 0.38);
            if (rival) {
                let escolha = escolherAlvoDisputa(enemy, rival, playerLaneNow);
                if (escolha) {
                    enemy.disputeActive = true;
                    enemy.disputeFast = !!enemy.disputeFastEligible;
                    enemy.disputeRival = rival;
                    enemy.disputeTarget = escolha.target;
                    enemy.disputePlayerSide = escolha.ladoJogador;
                    enemy.disputeStartTick = gameTick;
                    enemy.disputeVel = 0;
                    enemy.disputeCount = (enemy.disputeCount || 0) + 1;
                    rival.disputeTargeted = true;
                }
            }
        }
        let velocidadeNormal = (speed < 15) ? 15 : enemy.v;
        // v1.27: o impulso do disputante rápido sobe e desce aos
        // poucos (sem tranco); o do disputante de sempre continua
        // o mesmo de antes.
        // v1.28: um pouco mais rápido que na v1.27 (teto 1 abaixo
        // do jogador, era 2), subindo um pouco mais depressa; o
        // impulso é travado no alvo para nunca passar do jogador
        // se ele frear/bater no meio da disputa.
        let impulsoAlvo = (enemy.disputeActive && enemy.disputeFast)
            ? Math.max(0, Math.min(speed - 1, maxSpeed - 1) - velocidadeNormal) : 0;
        if (enemy.fastBoost === undefined) enemy.fastBoost = 0;
        if (impulsoAlvo > enemy.fastBoost)
            enemy.fastBoost = Math.min(impulsoAlvo, enemy.fastBoost + 0.16);
        else
            enemy.fastBoost = Math.max(impulsoAlvo, enemy.fastBoost - 0.08);
        if (enemy.disputeActive && enemy.disputeFast)
            enemy.fastBoost = Math.min(enemy.fastBoost, impulsoAlvo);
        let baseEnemySpeed = velocidadeNormal +
            ((enemy.disputeActive && !enemy.disputeFast) ? 5.6 : 0) + // v1.28: um pouco mais rápido que os 4,8 da v1.23–1.27 (sem fechada, não bagunça como os 6,4 da v1.22)
            enemy.fastBoost;
        // v1.17: quem bate perde velocidade. Se foi o adversário que
        // bateu no jogador, a velocidade dele fica limitada por um
        // tempo e ele cai para trás, sem sumir nem pular de faixa;
        // depois recupera aos poucos e tenta passar de novo, desviando.
        if (enemy.hitSlowTimer > 0) {
            enemy.hitSlowTimer--;
        } else if (enemy.speedLimit !== undefined && enemy.speedLimit < baseEnemySpeed) {
            enemy.speedLimit = Math.min(baseEnemySpeed, enemy.speedLimit + 0.06);
        }
        if (enemy.hitCooldown > 0) enemy.hitCooldown--;
        let effectiveEnemySpeed = (enemy.speedLimit !== undefined)
            ? Math.min(baseEnemySpeed, enemy.speedLimit) : baseEnemySpeed;
        // v1.30: o disputante não fica parado atrás de outro carro
        // (o Celso notou ele travando atrás de quem estava na
        // frente). Se alcançar um carro que não é o rival dele, esse
        // carro vira o novo rival: ele abre para a faixa ao lado e
        // ultrapassa, repetindo quantas vezes precisar. A caixa
        // invisível abaixo não segura atrás do rival, então ela não
        // prende o disputante — só segura atrás dos outros, e é
        // justamente aí que ele troca de alvo e muda de faixa.
        if (enemy.disputeActive) {
            let bloqueador = null, dzBloqueador = Infinity;
            for (let outro of enemies) {
                if (outro === enemy || outro === enemy.disputeRival) continue;
                let dz = outro.z - enemy.z;
                if (dz > 0 && dz < dzBloqueador &&
                    Math.abs(outro.lane - enemy.lane) < 0.20) {
                    dzBloqueador = dz; bloqueador = outro;
                }
            }
            // Só troca se o bloqueador está entre ele e o rival
            // (ou o rival já ficou para trás) e perto o bastante
            // para a caixa segurar — sem ficar trocando de alvo à
            // toa nem voltar para o rival que acabou de deixar.
            let dzRival = enemy.disputeRival ? enemy.disputeRival.z - enemy.z : -1;
            if (bloqueador && dzBloqueador < 900 && !bloqueador.disputeTargeted &&
                bloqueador !== enemy.disputeLastRival &&
                gameTick >= (enemy.disputeRetargetUntil || 0) &&
                (dzRival < 0 || dzBloqueador < dzRival)) {
                let escolha = escolherAlvoDisputa(enemy, bloqueador, playerLaneNow);
                if (!escolha) {
                    // Sem faixa livre do lado sorteado: tenta os dois
                    // lados do bloqueador, o que couber na pista.
                    // v1.31: tenta primeiro o lado em que ele já
                    // está, para não cruzar por cima do bloqueador.
                    let ladoProprio = (enemy.lane >= bloqueador.lane) ? 1 : -1;
                    for (let lado of [ladoProprio, -ladoProprio]) {
                        let alvo = bloqueador.lane + lado * 0.48;
                        if (alvo >= -0.9 && alvo <= 0.9 &&
                            Math.abs(alvo - enemy.lane) >= 0.18) {
                            escolha = { target: alvo, ladoJogador: false };
                            break;
                        }
                    }
                }
                if (escolha) {
                    if (enemy.disputeRival) {
                        enemy.disputeRival.disputeTargeted = false;
                        enemy.disputeLastRival = enemy.disputeRival;
                    }
                    enemy.disputeRetargetUntil = gameTick + 90;
                    // Só conta como nova mudança de faixa se a faixa
                    // nova é mesmo outra; se ele já estava ao lado,
                    // só troca o rival e passa.
                    if (Math.abs(escolha.target - enemy.lane) >= 0.18)
                        enemy.disputeCount = (enemy.disputeCount || 0) + 1;
                    enemy.disputeRival = bloqueador;
                    enemy.disputeTarget = escolha.target;
                    enemy.disputePlayerSide = escolha.ladoJogador;
                    enemy.disputeStartTick = gameTick;
                    bloqueador.disputeTargeted = true;
                }
            }
        }
        // v1.27: caixa invisível de uns 3mm na frente de cada carro
        // (só entre adversários, sem desenho e sem valer para o
        // jogador): quem vem atrás na mesma faixa segura a
        // velocidade para manter uma folga visível do carro da
        // frente, proporcional ao tamanho dele na tela, em vez de
        // colar. Ao lado, com a faixa livre, passa normalmente.
        let daFrente = null, menorDz = Infinity;
        for (let outro of enemies) {
            if (outro === enemy) continue;
            let dz = outro.z - enemy.z;
            if (dz > 0 && dz < menorDz && Math.abs(outro.lane - enemy.lane) < 0.20) {
                menorDz = dz; daFrente = outro;
            }
        }
        // v1.31: quem está disputando passa ao lado do rival, mas
        // só depois de abrir a faixa. Antes a caixa não segurava
        // atrás do rival de jeito nenhum e o disputante chegava
        // ao lado dele ainda colado na mesma faixa — na tela,
        // parecia passar por cima do outro carro (o Celso notou).
        // Agora, enquanto a separação lateral não abre o bastante
        // para caber os dois carros lado a lado com folga visível,
        // a aproximação é segurada de leve: ele
        // abre primeiro e só então passa. Não é travar atrás — é
        // a ordem natural da ultrapassagem, e dura o tempo de
        // mudar de faixa. Atrás de qualquer outro carro, a caixa
        // continua valendo como sempre.
        if (daFrente && enemy.disputeActive && daFrente === enemy.disputeRival) {
            let separacao = Math.abs(daFrente.lane - enemy.lane);
            if (separacao < 0.19) {
                let velFrente = (daFrente.sp !== undefined) ? daFrente.sp : velocidadeNormal;
                // A caixa invisível de 3mm na frente do rival vale
                // também na ultrapassagem (lembrete do Celso: todos
                // os carros têm a caixa): enquanto o disputante
                // está na faixa do rival, ele respeita o comprimento
                // inteiro da caixa, igual a qualquer carro atrás de
                // outro. Só quando já abriu o bastante para os dois
                // caberem lado a lado com folga é que a caixa deixa
                // de segurar — aí ele passa AO LADO da caixa, sem
                // atravessá-la nem passar por cima do rival.
                let pFrente = Math.max(0.15, Math.min(1.15, 1 - (daFrente.z / 4000)));
                let caixa = 620 + 340 * pFrente;
                let fator = (separacao <= 0.13) ? 1
                    : Math.max(0, (0.19 - separacao) / 0.06);
                let dzSeguro = caixa * fator;
                let aproximacao = Math.max(-1.5, (menorDz - dzSeguro) * 0.04);
                effectiveEnemySpeed = Math.max(0,
                    Math.min(effectiveEnemySpeed, velFrente + aproximacao));
            }
        } else if (daFrente) {
            let pFrente = Math.max(0.15, Math.min(1.15, 1 - (daFrente.z / 4000)));
            // Comprimento da caixa: cresce devagar com a
            // aproximação, para a folga visível ficar em ~11px
            // perto do jogador (uns 3mm no celular) sem a fila
            // comprimir ao chegar perto.
            let dzMinimo = 620 + 340 * pFrente;
            if (menorDz < dzMinimo + 400) {
                let velFrente = (daFrente.sp !== undefined) ? daFrente.sp : velocidadeNormal;
                let aproximacao = Math.max(-1.2, (menorDz - dzMinimo) * 0.04);
                effectiveEnemySpeed = Math.max(0,
                    Math.min(effectiveEnemySpeed, velFrente + aproximacao));
            }
        }
        enemy.sp = effectiveEnemySpeed;

        // v1.2: carro vindo de trás desvia do jogador lento/parado
        // (depois de bater ou raspar na faixa), em vez de atravessar ele.
        // Só vale para quem está alcançando por trás (closing > 0); quando
        // é o jogador quem alcança o adversário, nada muda.
        let closing = effectiveEnemySpeed - speed;
        // Faixa lateral do jogador na mesma escala do lane dos adversários
        let playerLane = (1.05 * playerX - roadCurve) / 410;
        enemy.brakingBehind = false;

        // v1.28: acabaram os carros que fecham o jogador (a fechada
        // ~1 em 8 saiu a pedido do Celso). Só desvia de quem vem de
        // trás (abaixo) e disputa posição com outro carro (acima);
        // na disputa, desde a v1.29, pode abrir para o lado da
        // faixa do jogador tentando fechá-lo.
        // v1.18: movimento lateral da disputa — mesma mola suave do
        // desvio, alvo congelado no início, sem pular de faixa. A
        // disputa termina quando ele passa o rival, quando o jogador
        // já está chegando perto, ou no tempo máximo; aí volta à
        // velocidade normal e segue reto na faixa nova.
        if (enemy.disputeActive) {
            let rival = enemy.disputeRival;
            let passed = rival && enemy.z > rival.z + 250;
            // v1.27: o disputante rápido tem mais tempo (ele acelera
            // aos poucos e a caixa invisível segura atrás do rival
            // até a faixa abrir), mas termina antes de chegar perto
            // do jogador, como o outro.
            let tempoMax = enemy.disputeFast ? 720 : 360;
            if (!rival || !enemies.includes(rival) || passed ||
                enemy.z < 450 || gameTick - enemy.disputeStartTick > tempoMax) {
                if (passed) enemy.disputeCompleted = true;
                if (rival) rival.disputeTargeted = false;
                // v1.30: passou o rival e já tem outro à frente na
                // faixa dele? Emenda direto na próxima
                // ultrapassagem, mudando de faixa de novo — quantas
                // vezes houver rival no caminho, como o jogador.
                // Só emenda se a nova faixa é mesmo outra (mudança
                // de verdade) e ainda longe do jogador (z >= 700);
                // senão encerra e pode recomeçar depois da pausa.
                let emendou = false;
                if (passed && enemy.z >= 700) {
                    let proximo = enemies.find(e => e !== enemy && e !== rival &&
                        !e.disputeActive && !e.disputeTargeted &&
                        e.z > enemy.z + 180 && e.z < enemy.z + 800 &&
                        Math.abs(e.lane - enemy.lane) < 0.38);
                    if (proximo) {
                        let escolha = escolherAlvoDisputa(enemy, proximo,
                            (1.05 * playerX - roadCurve) / 410);
                        if (escolha && Math.abs(escolha.target - enemy.lane) >= 0.25) {
                            enemy.disputeRival = proximo;
                            enemy.disputeTarget = escolha.target;
                            enemy.disputePlayerSide = escolha.ladoJogador;
                            enemy.disputeStartTick = gameTick;
                            enemy.disputeCount = (enemy.disputeCount || 0) + 1;
                            proximo.disputeTargeted = true;
                            emendou = true;
                        }
                    }
                }
                if (!emendou) {
                    enemy.disputeActive = false;
                    enemy.disputeDone = false; // v1.30: pode disputar de novo
                    enemy.disputeVel = 0;
                    enemy.disputeLastRival = rival;
                    // Pausa curta depois de completar; maior se a
                    // disputa não completou, para não insistir no
                    // mesmo carro nem zigue-zaguear.
                    enemy.disputeCooldownUntil = gameTick + (passed ? 20 : 180);
                    enemy.disputeRival = null;
                    nextDisputeTick = gameTick + 20; // v1.28: pausa menor p/ caber 1 em 8 + 1 em 12, uma disputa por vez
                }
            } else {
                // v1.31: abertura de faixa um pouco mais decidida
                // (perto da velocidade lateral do próprio jogador),
                // para o disputante já estar ao lado — e não em
                // cima — quando alcança o rival. Frequências e
                // velocidades da disputa continuam as mesmas.
                enemy.disputeVel += ((enemy.disputeTarget - enemy.lane) * 0.0032 -
                                      enemy.disputeVel * 0.09);
                enemy.disputeVel = Math.max(-0.0095, Math.min(0.0095, enemy.disputeVel));
                let laneAntesDisputa = enemy.lane;
                enemy.lane += enemy.disputeVel;
                if ((enemy.disputeVel > 0 && laneAntesDisputa <= enemy.disputeTarget && enemy.lane > enemy.disputeTarget) ||
                    (enemy.disputeVel < 0 && laneAntesDisputa >= enemy.disputeTarget && enemy.lane < enemy.disputeTarget)) {
                    enemy.lane = enemy.disputeTarget;
                    enemy.disputeVel = 0;
                }
                enemy.lane = Math.max(-0.9, Math.min(0.9, enemy.lane));
            }
        }
        // v1.3: o desvio começa bem mais cedo (ainda atrás, fora da tela)
        // e o deslocamento lateral é progressivo, para a mudança de
        // faixa ficar suave, sem tranco.
        if (closing > 0 && enemy.z > -3000 && enemy.z < 300 &&
            (Math.abs(enemy.lane - playerLane) < 0.45 || enemy.dodgeSide)) {
            if (!enemy.dodgeSide) {
                // v1.17: escolhe o lado UMA vez, no começo do desvio, e
                // congela lado e alvo. Antes, se o jogador chegasse
                // perto do carro que estava ultrapassando, o lado era
                // reescolhido e o carro pulava para o outro lado (ou
                // sumia ao lado). Se o jogador entrar na faixa do
                // desvio, o adversário freia atrás / perde velocidade
                // na batida, em vez de trocar de lado.
                let sides = (enemy.lane >= playerLane) ? [1, -1] : [-1, 1];
                enemy.dodgeSide = sides.find(side =>
                    Math.abs(Math.max(-0.9, Math.min(0.9, playerLane + side * 0.42)) - playerLane) >= 0.3) || sides[0];
                enemy.dodgeTargetLane = Math.max(-0.9, Math.min(0.9, playerLane + enemy.dodgeSide * 0.42));
            }
            // v1.23: carro de trás NÃO bate mais no jogador, como
            // antes. Se o jogador fechar a faixa do desvio, o alvo
            // muda para o outro lado (só o alvo — a faixa atual não
            // pula; a mola suave leva o carro até lá, sem teleporte
            // da v1.17). Sem espaço dos dois lados, ele freia atrás
            // (trava abaixo) até abrir passagem, sem bater.
            if (enemy.z < 300 && Math.abs(enemy.dodgeTargetLane - playerLane) < 0.3) {
                let outro = Math.max(-0.9, Math.min(0.9, playerLane - enemy.dodgeSide * 0.42));
                if (Math.abs(outro - playerLane) >= 0.3) {
                    enemy.dodgeSide = -enemy.dodgeSide;
                    enemy.dodgeTargetLane = outro;
                }
            }
            let dodgeTarget = enemy.dodgeTargetLane;
            // Velocidade lateral progressiva (mola amortecida): acelera
            // aos poucos, atinge no máximo cerca de metade do passo da
            // v1.2 e desacelera ao chegar na faixa nova, sem tranco.
            if (!enemy.dodgeVel) enemy.dodgeVel = 0;
            let dodgeMaxVel = 0.005 + closing * 0.00022;
            enemy.dodgeVel += ((dodgeTarget - enemy.lane) * 0.0022 - enemy.dodgeVel * 0.09);
            enemy.dodgeVel = Math.max(-dodgeMaxVel, Math.min(dodgeMaxVel, enemy.dodgeVel));
            let laneAntesDesvio = enemy.lane;
            enemy.lane += enemy.dodgeVel;
            // Não passa do alvo nem sai da pista — só trava se cruzou
            // o alvo neste quadro (v1.17, sem teleporte).
            if ((enemy.dodgeVel > 0 && laneAntesDesvio <= dodgeTarget && enemy.lane > dodgeTarget) ||
                (enemy.dodgeVel < 0 && laneAntesDesvio >= dodgeTarget && enemy.lane < dodgeTarget)) {
                enemy.lane = dodgeTarget; enemy.dodgeVel = 0;
            }
            enemy.lane = Math.max(-0.9, Math.min(0.9, enemy.lane));
        } else {
            enemy.dodgeVel = 0;
        }
        if (enemy.z >= 300 || enemy.z <= -3000) { enemy.dodgeSide = 0; enemy.dodgeVel = 0; enemy.dodgeTargetLane = undefined; }

        // Esta linha permite que os carros te alcancem:
        // Se sua speed for negativa (-3 na batida), (speed - enemySpeed) fica bem negativo, 
        // e enemy.z DIMINUI (o carro se aproxima de você vindo de trás)[cite: 1]
        let newZ = enemy.z - (speed - effectiveEnemySpeed);
        if (closing > 0 && enemy.z <= -240 &&
            Math.abs(enemy.lane - playerLane) < 0.3) {
            // Ainda sem espaço para passar: freia atrás em vez de atravessar,
            // e continua desviando até abrir a passagem. v1.17: a trava
            // só vale vindo de trás; quem já está ao lado não congela
            // colado no jogador (era o "some do meu lado").
            if (newZ > -240) { newZ = -240; enemy.brakingBehind = true; }
        }
        enemy.z = newZ;

        // v1.23: carro vindo de trás NÃO bate mais no jogador, como
        // era antes — ele desvia sempre (mesmo se o jogador fechar,
        // muda o alvo do desvio ou freia atrás, sem colisão e sem
        // punição). O jogador só perde velocidade alcançando o
        // carro da frente ou virando para cima de quem ele está
        // ultrapassando (speed = -3, como sempre).
        let laneSep = enemy.lane - playerLane;
        // Virar para cima do carro nos últimos instantes também é
        // bater nele, mesmo soltando a seta bem na hora do contato.
        let playerTurnedInto = Math.sign(laneSep) === lastSteerDir &&
            gameTick - lastSteerTick < 45;
        // v1.24: batida só quando encosta de verdade, sem "campo de
        // força". Antes a colisão disparava com 0,16 de faixa de
        // separação lateral (~66px entre os centros, com ~20px de
        // folga visível entre os carros) e já a z=240. Agora é
        // 0,10 de faixa (~41px entre centros: as laterais se tocam,
        // pois cada carro tem ~45px de largura na altura do jogador)
        // e z < 150 (a traseira dele já encostou na frente da
        // Ferrari). Passar raspando com um fio de folga não bate
        // mais; encostou, bate — sem atravessar o carro, pois o
        // passo por quadro (~17,5) é bem menor que a faixa de z.
        if (!enemy.hitCooldown && Math.abs(laneSep) < 0.10 &&
            enemy.z >= -260 && enemy.z < 150) {
            if ((enemy.z >= -40 && speed > effectiveEnemySpeed) ||
                       (playerTurnedInto && closing <= 0)) {
                speed = -3;
                edgeRecovery = false;
                enemy.hitCooldown = 120;
                playCrashSound();
                // Não resetamos os carros ao bater: eles continuam onde
                // estão, permitindo que os de trás te passem.
            }
        }

        // v1.23: projeção ORIGINAL da v1.5, restaurada exatamente.
        // As mudanças recentes (v1.17–v1.21) tinham teto de escala,
        // compressão lateral e descida acelerada atrás do jogador:
        // o ultrapassado crescia 2,5x mais rápido, descia 4x mais
        // rápido e ficava preso perto do centro — estranho. No
        // original, p cresce sem teto conforme o carro fica para
        // trás: ele cresce, desce e sai pela lateral inferior na
        // mesma proporção da pista, como sempre foi.
        let p = 1 - (enemy.z / 4000);
        let roadWidth = 20 + p * 800;
        let screenX = (200 - playerX * 0.05) + (roadCurve * p * p) - (playerX * p) + (enemy.lane * roadWidth * 0.5);
        let screenY = 200 + (p * 140);

        if (gameState === "PLAYING" || gameState === "GOAL_REACHED") {
            // Lógica de ultrapassagem (vinda de trás para frente)
            if (enemy.z <= 0 && !enemy.isOvertaken) { 
                if (!metaTravada) carsRemaining--;
                passDayNow++; passTotalOdo++;
                enemy.isOvertaken = true; 
                if (carsRemaining <= 0 && !metaTravada) { 
                    // v1.20: completou a meta, a vitória trava aqui.
                    metaTravada = true;
                    carsRemaining = 0;
                    gameState = "GOAL_REACHED"; 
                    if (!vitoriaTocada) {
                        sfxVitoriaAudio.play().catch(e => {}); 
                        vitoriaTocada = true; 
                    }
                    saveProgress();
                }
            }
            // Lógica de ser ultrapassado (o carro volta a ficar na sua frente z > 0)[cite: 1]
            if (enemy.z > 0 && enemy.isOvertaken) { 
                if (metaTravada) {
                    // v1.20: vitória travada — ser ultrapassado depois da
                    // meta não soma carro restante nem derruba o placar
                    // do dia para baixo da meta. Só desconta o que passou
                    // da meta (ultrapassagens extras).
                    if (passDayNow > metaDoDia()) { passDayNow--; passTotalOdo--; }
                    carsRemaining = 0;
                    gameState = "GOAL_REACHED";
                } else {
                    carsRemaining++; passDayNow--; passTotalOdo--;
                }
                enemy.isOvertaken = false; 
            }
            if (metaTravada || carsRemaining <= 0) {
                metaTravada = true;
                carsRemaining = 0;
                gameState = "GOAL_REACHED";
            }
        }
        enemy.lastY = screenY; enemy.lastX = screenX; enemy.lastP = p;
    });

    // v1.27: reforço da caixa invisível — se mesmo segurando a
    // velocidade dois carros da mesma faixa ainda estiverem
    // colados (fila comprimida), o de trás recua um fio por
    // quadro, sem salto visível, até abrir a folga.
    for (let atras of enemies) {
        for (let frente of enemies) {
            if (frente === atras) continue;
            if (atras.disputeActive && frente === atras.disputeRival) continue;
            let dz = frente.z - atras.z;
            if (dz <= 0 || Math.abs(frente.lane - atras.lane) >= 0.17) continue;
            let pFrente = Math.max(0.15, Math.min(1.15, 1 - (frente.z / 4000)));
            let dzAlvo = (620 + 340 * pFrente) * 0.8;
            if (dz < dzAlvo) atras.z -= Math.min(4, (dzAlvo - dz) * 0.03);
        }
    }

    if (gameTick % 40 === 0 && enemies.length < 100) {
        enemies.push({ 
            lane: (Math.random() - 0.5) * 1.8, z: 4000, v: 2.5, 
            color: ["#c0c6ce", "#ffd400", "#1450c8", "#ff6a00", "#0b6b3a", "#262a30", "#f2ede2", "#6a2a91"][Math.floor(Math.random() * 8)], // Porsche, Lamborghini, Bugatti, McLaren, Aston Martin, Ford GT, Camaro, Maserati
            isOvertaken: false,
            disputeFastEligible: Math.random() < 0.37, // v1.28: sorteio p/ ~1 em 12 disputar rápido
            disputeEligible: Math.random() < 0.78, // v1.28: sorteio p/ ~1 em 8 disputar calmo
            disputeDone: false, disputeActive: false, disputeVel: 0, fastBoost: 0, disputeCount: 0
        });
    }

    // Filtro mantido para limpar carros que sumirem muito longe (performance)[cite: 1]
    enemies = enemies.filter(e => e.z > -12000 && e.z < 4300);
    if (desenharQuadro) draw(colors, currentStage);

    if (gameTick % 300 === 0) saveProgress();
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
        ["#22303f", "#4a5f73"], // 3 céu limpo após o entardecer
        ["#050d2b", "#16295e"], // 4 noite
        ["#02040f", "#0b1430"], // 5 madrugada com neblina
        ["#050d2b", "#16295e"], // 6 noite
        ["#2b3c4e", "#5d7488"], // 7 céu limpo amanhecendo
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

    const metaOk = (gameState === "GOAL_REACHED");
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


// v1.24: aviso grande do início do dia sobre a pista, com o jogo
// andando. Entra com um pulinho, fica ~3 segundos e some sozinho.
// Aparece exatamente quando o dia muda no placar (virada de dia),
// no Dia 1 do começo/reinício e ao abrir o jogo.
function desenharAvisoDia() {
    const decorrido = gameTick - avisoDiaInicio;
    const DURACAO = 200; // quadros (~3,3s a 60fps)
    if (!avisoDiaNumero || decorrido < 0 || decorrido >= DURACAO) return;
    let alpha = 1;
    if (decorrido < 12) alpha = decorrido / 12;
    else if (decorrido > DURACAO - 45) alpha = (DURACAO - decorrido) / 45;
    const pulinho = decorrido < 16
        ? 0.82 + 0.18 * (1 - Math.pow(1 - decorrido / 16, 3))
        : 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(200, 172);
    ctx.scale(pulinho, pulinho);
    // Painel azul-marinho translúcido com filete vermelho, no padrão do jogo
    let g = ctx.createLinearGradient(0, -42, 0, 42);
    g.addColorStop(0, "rgba(18, 41, 77, 0.88)");
    g.addColorStop(1, "rgba(8, 20, 38, 0.88)");
    ctx.fillStyle = g;
    painelArredondado(-96, -42, 192, 84, 16); ctx.fill();
    ctx.strokeStyle = "rgba(140, 180, 230, 0.65)"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = "#d40000";
    ctx.fillRect(-96, 36, 192, 4);
    ctx.textAlign = "center";
    ctx.font = "italic bold 44px Arial";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("Dia " + avisoDiaNumero, 0, 8);
    ctx.font = "bold 13px Arial";
    ctx.fillStyle = "#ffd94d";
    ctx.fillText("META: " + metaDoDia() + " CARROS", 0, 30);
    ctx.textAlign = "left";
    ctx.restore();
}

 function draw(colors, currentStage) {
    desenharFundo(colors, currentStage);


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
    
    // Desenha inimigos ao fundo (ainda à frente do jogador: z > 0).
    // v1.21: antes o corte era lastP 0.92 e um carro ainda à frente
    // era desenhado POR CIMA da Ferrari; agora só passa para a
    // frente do desenho quem já está ao lado/atrás (z <= 0).
    enemies.sort((a,b) => b.z - a.z).forEach(e => {
        if (e.lastP > 0 && e.z > 0) drawLuxuryCar(e.lastX, e.lastY, e.lastP * 0.85, e.color, false, colors.nightMode, hasFog);
    });

    // Desenha o carro do jogador
    drawLuxuryCar(200, 350, 0.85, "#E00", true, colors.nightMode, hasFog);

    // Desenha inimigos ao lado/atrás do jogador (z <= 0).
    // v1.19: carro ultrapassado continua visível, sem transparência,
    // deslizando até sair naturalmente pela parte de baixo da tela
    // (antes ele desvanecia e sumia ainda na pista, em z = -520).
    // Quem já saiu de verdade não é desenhado — o corte de fora da
    // tela fica dentro de drawLuxuryCar — mas continua no jogo atrás
    // do jogador e volta se ele bater/perder velocidade.
    enemies.forEach(e => {
        if (e.z <= 0) {
            drawLuxuryCar(e.lastX, e.lastY, e.lastP * 0.85, e.color, false, colors.nightMode, hasFog);
        }
    });

    // Efeito de neblina só onde já tinha originalmente (fase 5).
    if (colors.fog > 0) { ctx.fillStyle = `rgba(140,145,160,${colors.fog})`; ctx.fillRect(0, 55, 400, 345); }

    // v1.24: aviso do dia sobre a pista (o jogo continua andando)
    desenharAvisoDia();

    // HUD (painéis modernizados na v1.9; mesmos números de sempre)
    desenharPainelHUD();

} // <--- FECHA A FUNÇÃO DRAW()

function updateApp() {
    navigator.serviceWorker.getRegistration().then(reg => {
        if (reg && reg.waiting) { reg.waiting.postMessage('skipWaiting'); }
        window.location.reload();
    });
}

// Inicia o loop do jogo
update();  
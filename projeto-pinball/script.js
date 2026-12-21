'use strict';
/* Pinball Blue — mesa inspirada em desenho técnico clássico (geometria original).
   Física própria em canvas, sem bibliotecas externas. */

const W = 480, H = 800;
const GRAVIDADE = 900;          // px/s²
const RAIO_BOLA = 11;
const VEL_MAX = 1850;

function arco(cx, cy, rx, ry, a0, a1, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * (i / n);
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return pts;
}
function segmentosDe(pts, opts) {
  const s = [];
  for (let i = 0; i < pts.length - 1; i++)
    s.push(Object.assign({ x1: pts[i][0], y1: pts[i][1], x2: pts[i + 1][0], y2: pts[i + 1][1] }, opts || {}));
  return s;
}

/* ---------- Geometria da mesa ---------- */
const GEOMETRIA = (() => {
  const paredes = [];
  // Arco do topo (da parede esquerda até o canal de lançamento)
  paredes.push(...segmentosDe(arco(240, 155, 224, 112, Math.PI, Math.PI * 2, 28)));
  paredes.push({ x1: 16, y1: 155, x2: 16, y2: 600 });                    // esquerda
  paredes.push({ x1: 464, y1: 155, x2: 464, y2: 762 });                  // direita (canal)
  paredes.push({ x1: 428, y1: 762, x2: 464, y2: 762 });                  // fundo do canal
  paredes.push({ x1: 428, y1: 185, x2: 428, y2: 762 });                  // divisória do canal
  paredes.push({ x1: 428, y1: 185, x2: 408, y2: 52, soDaEsquerda: true }); // portinhola de mão única
  // Guias inferiores (funil até os flippers)
  paredes.push({ x1: 16, y1: 600, x2: 152, y2: 702 });
  paredes.push({ x1: 428, y1: 600, x2: 292, y2: 702 }); // espelho da guia esquerda
  // Divisórias das lanes do topo
  [165, 240, 315].forEach(x => paredes.push({ x1: x, y1: 60, x2: x, y2: 158 }));

  // Seis bumpers em duas fileiras simétricas de três, em leve arco para subir
  // sem encostar nos alvos centrais/setas e com folga para a bola passar entre eles
  const bumpers = [
    { x: 132, y: 350, r: 24, pontos: 100 },
    { x: 222, y: 365, r: 24, pontos: 150 },
    { x: 312, y: 350, r: 24, pontos: 100 },
    { x: 110, y: 435, r: 24, pontos: 100 },
    { x: 222, y: 450, r: 24, pontos: 150 },
    { x: 334, y: 435, r: 24, pontos: 100 }
  ];
  const alvos = [208, 248, 288, 328].map(y => ({ x: 222, y, w: 66, h: 18, pontos: 250, aceso: false, flash: 0 }));
  const alvosLaterais = [
    { x: 96, y: 300, r: 15, pontos: 200, aceso: false, flash: 0 },
    { x: 348, y: 300, r: 15, pontos: 200, aceso: false, flash: 0 }
  ];
  const lanes = [104, 202, 277, 368].map(x => ({ x, y: 128, r: 17, pontos: 300, aceso: false, flash: 0 }));
  const setas = [
    { x: 76, y: 352, r: 18, pontos: 250, flash: 0 },
    { x: 368, y: 352, r: 18, pontos: 250, flash: 0 }
  ];
  const circuloCentral = { x: 222, y: 568, r: 32, pontos: 1000, flash: 0 };
  const slingshots = [
    { pts: [[110, 556], [174, 616], [110, 630]], faceAtiva: 0, flash: 0 },
    { pts: [[334, 556], [334, 630], [270, 616]], faceAtiva: 2, flash: 0 }
  ];
  const pinos = [
    { x: 165, y: 162, r: 6 }, { x: 240, y: 162, r: 6 }, { x: 315, y: 162, r: 6 },
    { x: 138, y: 692, r: 6 }, { x: 306, y: 692, r: 6 },
    { x: 64, y: 520, r: 6 }, { x: 380, y: 520, r: 6 }
  ];
  return { paredes, bumpers, alvos, alvosLaterais, lanes, setas, circuloCentral, slingshots, pinos };
})();

/* Bases coladas nos fins das guias laterais (152/292, 702) e vão entre as
   pontas de ~40px em repouso (livre ~24px): só um pouquinho maior que a
   bolinha (22px). É o menor vão seguro: aproximar mais 0,25px de cada lado
   já prende a bola entre as pontas em telas de 120Hz. */
const FLIPPERS = {
  esquerdo: { px: 150.75, py: 715, comp: 58, repouso: 0.49, ativo: -0.56 },
  direito:  { px: 293.25, py: 715, comp: 58, repouso: Math.PI - 0.49, ativo: Math.PI + 0.56 }
};

/* ---------- Física ---------- */
function distPontoSegmento(px, py, s) {
  const dx = s.x2 - s.x1, dy = s.y2 - s.y1;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((px - s.x1) * dx + (py - s.y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = s.x1 + t * dx, cy = s.y1 + t * dy;
  return { cx, cy, t, d: Math.hypot(px - cx, py - cy) };
}

class Jogo {
  constructor(aoEvento) {
    this.aoEvento = aoEvento || (() => {});
    this.reiniciar();
  }
  reiniciar() {
    this.pontos = 0;
    this.bolas = 5;
    this.estado = 'aguardando'; // aguardando | jogando | fim
    this.forca = 0;
    this.carregando = false;
    this.popups = [];
    this.resetAlvos();
    this.novaBola();
  }
  resetAlvos() {
    GEOMETRIA.alvos.forEach(a => { a.aceso = false; a.flash = 0; });
    GEOMETRIA.alvosLaterais.forEach(a => { a.aceso = false; a.flash = 0; });
    GEOMETRIA.lanes.forEach(a => { a.aceso = false; a.flash = 0; });
  }
  novaBola() {
    this.bola = { x: 446, y: 746, vx: 0, vy: 0, r: RAIO_BOLA };
    this.estado = 'aguardando';
    this.forca = 0;
    this.cooldown = {};
    this.presa = null;      // bolinha travada aguardando os toques no flipper
    this.tempoParada = 0;
  }
  lancar() {
    if (this.estado !== 'aguardando') return false;
    const v = 780 + 1020 * this.forca;
    this.bola.vy = -v;
    this.bola.vx = 0;
    this.estado = 'jogando';
    this.aoEvento('lancar');
    return true;
  }
  pontuar(n, x, y, rotulo) {
    const antes = this.pontos;
    this.pontos += n;
    this.popups.push({ x, y, texto: (rotulo || '') + '+' + n, vida: 1 });
    // Marcos: a cada 1.000 pontos, musiquinha; a cada 10.000, bolinha extra.
    // Comparar antes/depois garante uma vez por marco, mesmo se um bônus
    // pular vários marcos de uma vez (a musiquinha toca uma vez só).
    const extras = Math.floor(this.pontos / 10000) - Math.floor(antes / 10000);
    if (extras > 0) {
      this.bolas += extras;
      this.popups.push({
        x: 222, y: 430, grande: true, vida: 2,
        texto: extras > 1 ? 'Bolinha extra! ×' + extras : 'Bolinha extra!'
      });
      this.aoEvento('bolinhaExtra');
    } else if (Math.floor(this.pontos / 1000) > Math.floor(antes / 1000)) {
      this.aoEvento('milhar');
    }
  }
  podePontuar(chave, agora, espera) {
    if (agora - (this.cooldown[chave] || -1e9) < espera) return false;
    this.cooldown[chave] = agora;
    return true;
  }
  passo(dt, entrada, agora) {
    // Bolinha travada (ex.: encaixada no pino ao lado do flipper): cada
    // acionamento de flipper dá um empurrãozinho nela, como se a mesa
    // tremesse. Nada acontece sozinho — sem tocar, ela continua parada.
    const anterior = this.entradaAnterior || { esquerdo: false, direito: false };
    const acionou = (entrada.esquerdo && !anterior.esquerdo) ||
                    (entrada.direito && !anterior.direito);
    this.entradaAnterior = { esquerdo: !!entrada.esquerdo, direito: !!entrada.direito };
    if (acionou && this.estado === 'jogando' && this.presa) this.empurraBolinhaPresa();
    // Flippers
    for (const lado of ['esquerdo', 'direito']) {
      const f = FLIPPERS[lado];
      const alvo = entrada[lado] ? f.ativo : f.repouso;
      const atual = this['ang_' + lado] !== undefined ? this['ang_' + lado] : f.repouso;
      const vel = 22; // rad/s
      const diff = alvo - atual;
      const passoAng = Math.max(-vel * dt, Math.min(vel * dt, diff));
      this['ang_' + lado] = atual + passoAng;
      this['velAng_' + lado] = dt > 0 ? passoAng / dt : 0;
    }
    if (this.estado === 'fim') return;
    if (this.estado === 'aguardando') {
      if (this.carregando) this.forca = Math.min(1, this.forca + dt * 0.9);
      return;
    }
    const sub = 8, sdt = dt / sub;
    for (let i = 0; i < sub; i++) this.subpasso(sdt, agora);
    this.atualizaBolinhaPresa(dt);
    // Bola fraca que voltou ao canal: pode relançar sem perder a bola
    const b = this.bola;
    if (b.x > 432 && b.y > 700 && Math.abs(b.vy) < 60 && Math.abs(b.vx) < 60) {
      this.novaBola();
      this.aoEvento('relancar');
    }
    if (b.y > H + 20) this.perderBola();
  }
  perderBola() {
    this.bolas--;
    this.aoEvento('perder');
    if (this.bolas <= 0) {
      this.estado = 'fim';
      this.aoEvento('fim');
    } else {
      this.resetAlvos();
      this.novaBola();
    }
  }
  // Detecta a bolinha praticamente parada em jogo (travada num encaixe).
  // Não vale no canal de lançamento nem apoiada no flipper (segurando a
  // bola de propósito): nesses casos tocar no flipper não empurra nada.
  atualizaBolinhaPresa(dt) {
    const b = this.bola;
    const vel = Math.hypot(b.vx, b.vy);
    if (this.presa) {
      // Soltou de verdade: saiu do lugar do encaixe ou ganhou velocidade
      if (Math.hypot(b.x - this.presa.x, b.y - this.presa.y) > 35 || vel > 260)
        this.presa = null;
      return;
    }
    let apoiadaNoFlipper = false;
    for (const lado of ['esquerdo', 'direito']) {
      const f = FLIPPERS[lado];
      const ang = this['ang_' + lado] !== undefined ? this['ang_' + lado] : f.repouso;
      const seg = {
        x1: f.px, y1: f.py,
        x2: f.px + Math.cos(ang) * f.comp,
        y2: f.py + Math.sin(ang) * f.comp
      };
      if (distPontoSegmento(b.x, b.y, seg).d < b.r + 13) apoiadaNoFlipper = true;
    }
    if (vel < 40 && b.x < 428 && !apoiadaNoFlipper) {
      this.tempoParada += dt;
      if (this.tempoParada >= 0.3)
        this.presa = { x: b.x, y: b.y, toques: 0 };
    } else {
      this.tempoParada = 0;
    }
  }
  empurraBolinhaPresa() {
    const b = this.bola;
    this.presa.toques++;
    // Empurrão em direção ao centro da mesa, reforçando a cada toque
    // se ela continuar presa no mesmo lugar. Sem dar ponto.
    const forca = Math.min(320, 95 + 55 * (this.presa.toques - 1));
    b.vx = (b.x < 222 ? 1 : -1) * forca;
    b.vy = Math.max(b.vy, 35);
    this.aoEvento('balanco'); // balançar a mesa, como no flipperama
  }
  subpasso(dt, agora) {
    const b = this.bola;
    b.vy += GRAVIDADE * dt;
    const vel = Math.hypot(b.vx, b.vy);
    if (vel > VEL_MAX) { b.vx *= VEL_MAX / vel; b.vy *= VEL_MAX / vel; }
    b.x += b.vx * dt;
    b.y += b.vy * dt;

    // Paredes
    for (const s of GEOMETRIA.paredes) {
      if (s.soDaEsquerda && (b.x > 424 || b.vx <= 0)) continue; // portinhola: só barra quem tenta entrar no canal
      this.colideSegmento(s, 0.45);
    }
    // Slingshots
    GEOMETRIA.slingshots.forEach((sl, idx) => {
      for (let i = 0; i < 3; i++) {
        const p1 = sl.pts[i], p2 = sl.pts[(i + 1) % 3];
        const seg = { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1] };
        const antes = { vx: b.vx, vy: b.vy };
        if (this.colideSegmento(seg, 0.5) && i === sl.faceAtiva) {
          if (this.podePontuar('sling' + idx, agora, 0.25)) {
            const cx = (p1[0] + p2[0]) / 2, cy = (p1[1] + p2[1]) / 2;
            let nx = b.x - cx, ny = b.y - cy;
            const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m;
            b.vx = antes.vx + nx * 340; b.vy = antes.vy + ny * 340 - 60;
            sl.flash = 1;
            this.pontuar(50, b.x, b.y - 16);
            this.aoEvento('sling');
          }
        }
      }
    });
    // Bumpers
    GEOMETRIA.bumpers.forEach((bp, idx) => {
      const dx = b.x - bp.x, dy = b.y - bp.y;
      const d = Math.hypot(dx, dy), min = bp.r + b.r;
      if (d < min && d > 0.01) {
        const nx = dx / d, ny = dy / d;
        b.x = bp.x + nx * min; b.y = bp.y + ny * min;
        const vn = b.vx * nx + b.vy * ny;
        b.vx += (-2 * vn + 430) * nx;
        b.vy += (-2 * vn + 430) * ny;
        bp.flash = 1;
        if (this.podePontuar('bumper' + idx, agora, 0.15)) {
          this.pontuar(bp.pontos, bp.x, bp.y - bp.r - 8);
          this.aoEvento('bumper');
        }
      }
    });
    // Pinos
    for (const p of GEOMETRIA.pinos) this.colideCirculo(p.x, p.y, p.r, 0.6);
    // Alvos laterais sólidos
    GEOMETRIA.alvosLaterais.forEach((a, idx) => {
      if (this.colideCirculo(a.x, a.y, a.r, 0.55) && this.podePontuar('alvoLat' + idx, agora, 0.3)) {
        a.flash = 1;
        if (!a.aceso) { a.aceso = true; this.pontuar(a.pontos, a.x, a.y - 24); }
        else this.pontuar(50, a.x, a.y - 24);
        this.aoEvento('alvo');
        this.verificaBonus();
      }
    });
    // Alvos retangulares centrais
    GEOMETRIA.alvos.forEach((a, idx) => {
      const cx = Math.max(a.x - a.w / 2, Math.min(a.x + a.w / 2, b.x));
      const cy = Math.max(a.y - a.h / 2, Math.min(a.y + a.h / 2, b.y));
      const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
      if (d < b.r) {
        let nx, ny;
        if (d > 0.01) { nx = dx / d; ny = dy / d; }
        else { nx = 0; ny = b.y < a.y ? -1 : 1; }
        b.x = cx + nx * b.r; b.y = cy + ny * b.r;
        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) { b.vx -= 1.55 * vn * nx; b.vy -= 1.55 * vn * ny; }
        // Topo do alvo levemente inclinado: a bola escorrega em vez de equilibrar
        if (ny < -0.7 && Math.abs(b.vx) < 90) b.vx += (b.x >= a.x ? 1 : -1) * 300 * dt;
        if (this.podePontuar('alvo' + idx, agora, 0.3)) {
          a.flash = 1;
          if (!a.aceso) { a.aceso = true; this.pontuar(a.pontos, a.x, a.y - 18); }
          else this.pontuar(50, a.x, a.y - 18);
          this.aoEvento('alvo');
          this.verificaBonus();
        }
      }
    });
    // Sensores (lanes, setas, círculo central) — a bola passa por cima
    const sensor = (s, chave, espera, aoAcertar) => {
      if (Math.hypot(b.x - s.x, b.y - s.y) < s.r && this.podePontuar(chave, agora, espera)) aoAcertar();
    };
    GEOMETRIA.lanes.forEach((l, idx) => sensor(l, 'lane' + idx, 1.2, () => {
      l.flash = 1;
      if (!l.aceso) { l.aceso = true; this.pontuar(l.pontos, l.x, l.y - 24); }
      else this.pontuar(100, l.x, l.y - 24);
      this.aoEvento('lane');
      this.verificaBonus();
    }));
    GEOMETRIA.setas.forEach((s, idx) => sensor(s, 'seta' + idx, 1.0, () => {
      s.flash = 1;
      this.pontuar(s.pontos, s.x, s.y - 26);
      this.aoEvento('lane');
    }));
    const cc = GEOMETRIA.circuloCentral;
    sensor(cc, 'centro', 2.0, () => {
      cc.flash = 1;
      this.pontuar(cc.pontos, cc.x, cc.y - 42, '★ ');
      this.aoEvento('centro');
    });
    // Flippers
    for (const lado of ['esquerdo', 'direito']) this.colideFlipper(lado);
  }
  verificaBonus() {
    const todos = [...GEOMETRIA.alvos, ...GEOMETRIA.alvosLaterais, ...GEOMETRIA.lanes];
    if (todos.every(a => a.aceso)) {
      this.pontuar(5000, 222, 380, 'BÔNUS ');
      this.aoEvento('bonus');
      this.resetAlvos();
    }
  }
  colideSegmento(s, restituicao) {
    const b = this.bola;
    const { cx, cy, d } = distPontoSegmento(b.x, b.y, s);
    if (d >= b.r || d === 0) return false;
    const nx = (b.x - cx) / d, ny = (b.y - cy) / d;
    b.x = cx + nx * b.r; b.y = cy + ny * b.r;
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) {
      b.vx -= (1 + restituicao) * vn * nx;
      b.vy -= (1 + restituicao) * vn * ny;
    }
    return true;
  }
  colideCirculo(x, y, r, restituicao) {
    const b = this.bola;
    const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy), min = r + b.r;
    if (d >= min || d < 0.01) return false;
    const nx = dx / d, ny = dy / d;
    b.x = x + nx * min; b.y = y + ny * min;
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) { b.vx -= (1 + restituicao) * vn * nx; b.vy -= (1 + restituicao) * vn * ny; }
    return true;
  }
  colideFlipper(lado) {
    const f = FLIPPERS[lado];
    const ang = this['ang_' + lado] !== undefined ? this['ang_' + lado] : f.repouso;
    const velAng = this['velAng_' + lado] || 0;
    const seg = {
      x1: f.px, y1: f.py,
      x2: f.px + Math.cos(ang) * f.comp,
      y2: f.py + Math.sin(ang) * f.comp
    };
    const b = this.bola;
    const { cx, cy, t, d } = distPontoSegmento(b.x, b.y, seg);
    const raioFlip = 9;
    if (d >= b.r + raioFlip || d < 0.01) return false;
    const nx = (b.x - cx) / d, ny = (b.y - cy) / d;
    b.x = cx + nx * (b.r + raioFlip);
    b.y = cy + ny * (b.r + raioFlip);
    // velocidade da superfície do flipper no ponto de contato
    const rx = cx - f.px, ry = cy - f.py;
    const svx = -velAng * ry, svy = velAng * rx;
    const rvx = b.vx - svx, rvy = b.vy - svy;
    const vn = rvx * nx + rvy * ny;
    if (vn < 0) {
      const rest = 0.35;
      b.vx = rvx - (1 + rest) * vn * nx + svx;
      b.vy = rvy - (1 + rest) * vn * ny + svy;
      if (Math.abs(velAng) > 2) this.aoEvento('flipper');
    }
    return true;
  }
}

/* ---------- Interface (navegador) ---------- */
if (typeof document !== 'undefined') {
  const canvas = document.getElementById('mesa');
  const ctx = canvas.getContext('2d');
  const elPontos = document.getElementById('pontos');
  const elRecorde = document.getElementById('recorde');
  const elBolas = document.getElementById('bolas');
  const elAviso = document.getElementById('aviso');
  const elAvisoTitulo = document.getElementById('avisoTitulo');
  // PC/notebook (mouse e teclado): controle só pelas setas, sem botões na tela
  const mqPC = (typeof window !== 'undefined' && window.matchMedia)
    ? window.matchMedia('(min-width: 900px) and (min-height: 560px) and (hover: hover) and (pointer: fine)')
    : { matches: false };
  const btnSom = document.getElementById('btnSom');

  // Jogo, não texto: tocar/segurar fora dos botões não pode selecionar
  // texto nem abrir o menu de contexto do tablet/celular ou do PC
  ['contextmenu', 'selectstart', 'dragstart'].forEach(tipo =>
    document.addEventListener(tipo, e => e.preventDefault()));
  document.addEventListener('gesturestart', e => e.preventDefault()); // zoom por pinça (iOS)

  let recorde = parseInt(localStorage.getItem('pinballRecorde') || '0', 10) || 0;
  let mudo = localStorage.getItem('pinballMudo') === '1';
  let audio = null;

  function som(freq, dur, tipo, atraso) {
    if (mudo) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const inicio = audio.currentTime + (atraso || 0);
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = tipo || 'square';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.06, inicio);
      g.gain.exponentialRampToValueAtTime(0.001, inicio + dur);
      o.connect(g).connect(audio.destination);
      o.start(inicio); o.stop(inicio + dur);
    } catch (e) { /* sem som */ }
  }
  // Musiquinha: sequência de notas [frequência, atraso em segundos, duração]
  function musiquinha(notas, tipo) {
    if (mudo) return;
    notas.forEach(([freq, atraso, dur]) => som(freq, dur, tipo || 'triangle', atraso));
  }
  function vibrar(ms) { if (navigator.vibrate) navigator.vibrate(ms); }

  let tremor = 0; // tremor visual da mesa ao balançar para soltar a bolinha
  // Trilha luminosa apenas visual: nasce no lançamento, acompanha a bolinha
  // enquanto ela sobe pelo canal e apaga suavemente atrás dela.
  let trilhaLancamento = [];
  let lancamentoComTrilha = false;
  let timerComemoracaoLuzes = null;
  // Recorde que vale para esta partida: a comemoração dispara uma única vez,
  // no momento em que a pontuação passa dele (não a cada ponto depois).
  let recordeAnterior = recorde;
  let comemorouRecorde = false;
  function comemorarLuzes(classeExtra) {
    // A cada 10.000 pontos, junto da bolinha extra — e também ao bater o
    // recorde: painéis e botões brilham forte por alguns segundos e depois
    // voltam ao piscar de leve.
    document.body.classList.remove('luzes-comemoracao');
    if (classeExtra) document.body.classList.remove(classeExtra);
    void document.body.offsetWidth; // reinicia a animação se vier outro marco
    document.body.classList.add('luzes-comemoracao');
    if (classeExtra) document.body.classList.add(classeExtra);
    clearTimeout(timerComemoracaoLuzes);
    timerComemoracaoLuzes = setTimeout(() => {
      document.body.classList.remove('luzes-comemoracao');
      document.body.classList.remove('recorde-comemoracao');
      timerComemoracaoLuzes = null;
    }, 3400);
  }
  const sons = {
    lancar: () => {
      trilhaLancamento = [];
      lancamentoComTrilha = true;
      som(300, 0.15, 'sawtooth');
    },
    bumper: () => { som(880, 0.08); vibrar(15); },
    sling: () => { som(520, 0.07); vibrar(10); },
    alvo: () => som(660, 0.09),
    lane: () => som(990, 0.1, 'sine'),
    centro: () => { som(1175, 0.18, 'sine'); vibrar(30); },
    bonus: () => { som(784, 0.15); setTimeout(() => som(1047, 0.2), 130); vibrar(60); },
    // A cada 1.000 pontos: musiquinha curta e alegre (dó-mi-sol-dó)
    milhar: () => musiquinha([[523, 0, 0.12], [659, 0.09, 0.12], [784, 0.18, 0.12], [1047, 0.27, 0.22]]),
    // A cada 10.000: fanfarra mais caprichada, com acorde no final
    bolinhaExtra: () => {
      comemorarLuzes();
      musiquinha([
        [523, 0, 0.14], [659, 0.11, 0.14], [784, 0.22, 0.14], [1047, 0.33, 0.16],
        [1319, 0.46, 0.16], [1568, 0.59, 0.3],
        [1047, 0.59, 0.3], [1319, 0.59, 0.3]
      ]);
      vibrar(80);
    },
    flipper: () => som(180, 0.04, 'triangle'),
    balanco: () => { tremor = 1; som(90, 0.07, 'triangle'); vibrar(14); },
    perder: () => { lancamentoComTrilha = false; som(160, 0.35, 'sawtooth'); },
    relancar: () => { lancamentoComTrilha = false; trilhaLancamento = []; },
    fim: () => {
      lancamentoComTrilha = false;
      som(392, 0.25); setTimeout(() => som(262, 0.4), 220);
    }
  };
  const jogo = new Jogo(ev => { if (sons[ev]) sons[ev](); atualizarPlacar(); });

  const entrada = { esquerdo: false, direito: false };
  function atualizarPlacar() {
    elPontos.textContent = jogo.pontos.toLocaleString('pt-BR');
    if (!comemorouRecorde && recordeAnterior > 0 && jogo.pontos > recordeAnterior) {
      comemorouRecorde = true;
      // Regra do Celso: bateu o recorde, ganha 2 bolinhas (uma vez por partida).
      jogo.bolas += 2;
      jogo.popups.push({
        x: 222, y: 382, grande: true, vida: 2.4,
        texto: 'Recorde batido! +2 bolinhas'
      });
      comemorarLuzes('recorde-comemoracao');
    }
    elBolas.textContent = Math.max(0, jogo.bolas);
    if (jogo.pontos > recorde) {
      recorde = jogo.pontos;
      localStorage.setItem('pinballRecorde', String(recorde));
    }
    elRecorde.textContent = recorde.toLocaleString('pt-BR');
    if (jogo.estado === 'fim') {
      elAvisoTitulo.innerHTML = 'Fim de jogo!<br>Pontos: ' + jogo.pontos.toLocaleString('pt-BR') +
        '<br><small>' + (mqPC.matches ? 'Clique' : 'Toque') + ' em Reiniciar para jogar de novo</small>';
      elAviso.classList.remove('oculto');
    } else if (jogo.estado === 'aguardando') {
      elAvisoTitulo.textContent = mqPC.matches
        ? 'Segure ↓ e solte para lançar a bola!'
        : 'Segure o botão LANÇAR e solte para lançar a bola!';
      elAviso.classList.remove('oculto');
    } else {
      elAviso.classList.add('oculto');
    }
  }
  function atualizarBotaoSom() { btnSom.textContent = mudo ? '🔇 Mudo' : '🔊 Som'; }
  atualizarBotaoSom();
  atualizarPlacar();

  document.getElementById('btnReiniciar').addEventListener('click', () => {
    lancamentoComTrilha = false;
    trilhaLancamento = [];
    clearTimeout(timerComemoracaoLuzes);
    timerComemoracaoLuzes = null;
    document.body.classList.remove('luzes-comemoracao');
    document.body.classList.remove('recorde-comemoracao');
    recordeAnterior = recorde;
    comemorouRecorde = false;
    jogo.reiniciar(); atualizarPlacar();
  });
  btnSom.addEventListener('click', () => {
    mudo = !mudo;
    localStorage.setItem('pinballMudo', mudo ? '1' : '0');
    atualizarBotaoSom();
  });

  function apertarLancar() { if (jogo.estado === 'aguardando') jogo.carregando = true; }
  function soltarLancar() {
    if (jogo.carregando) { jogo.carregando = false; jogo.lancar(); atualizarPlacar(); }
  }
  function ligarBotao(el, aoApertar, aoSoltar) {
    const on = e => { e.preventDefault(); el.classList.add('pressionado'); aoApertar(); };
    const off = e => { e.preventDefault(); el.classList.remove('pressionado'); aoSoltar(); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off);
    el.addEventListener('pointerleave', off);
    el.addEventListener('pointercancel', off);
    el.addEventListener('contextmenu', e => e.preventDefault());
  }
  ligarBotao(document.getElementById('btnEsquerdo'), () => entrada.esquerdo = true, () => entrada.esquerdo = false);
  ligarBotao(document.getElementById('btnDireito'), () => entrada.direito = true, () => entrada.direito = false);
  ligarBotao(document.getElementById('btnLancar'), apertarLancar, soltarLancar);

  // Toque nas laterais da mesa = flippers
  const toques = new Map();
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const lado = x < 0.5 ? 'esquerdo' : 'direito';
    toques.set(e.pointerId, lado);
    entrada[lado] = true;
    vibrar(8);
  });
  const fimToque = e => {
    const lado = toques.get(e.pointerId);
    if (lado) { entrada[lado] = false; toques.delete(e.pointerId); }
  };
  canvas.addEventListener('pointerup', fimToque);
  canvas.addEventListener('pointercancel', fimToque);

  const teclasEsq = ['ArrowLeft', 'z', 'Z'];
  const teclasDir = ['ArrowRight', '/', '?'];
  const setas = ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'];
  window.addEventListener('keydown', e => {
    if (mqPC.matches && !setas.includes(e.key)) return; // no PC, só as setas
    if (setas.includes(e.key)) e.preventDefault(); // setas não rolam a página
    if (teclasEsq.includes(e.key)) { entrada.esquerdo = true; e.preventDefault(); }
    if (teclasDir.includes(e.key)) { entrada.direito = true; e.preventDefault(); }
    if ((e.key === ' ' || e.key === 'ArrowDown') && !e.repeat) { apertarLancar(); e.preventDefault(); }
  });
  window.addEventListener('keyup', e => {
    if (mqPC.matches && !setas.includes(e.key)) return; // no PC, só as setas
    if (setas.includes(e.key)) e.preventDefault();
    if (teclasEsq.includes(e.key)) entrada.esquerdo = false;
    if (teclasDir.includes(e.key)) entrada.direito = false;
    if (e.key === ' ' || e.key === 'ArrowDown') { soltarLancar(); e.preventDefault(); }
  });

  /* ---------- Desenho ---------- */
  const AZUL = '#1e6fd9', AZUL_ESC = '#0b2a5b', BRANCO = '#ffffff',
        CINZA = '#9aa5b1', CINZA_ESC = '#2a2f36', PRETO = '#111418';
  function linha(x1, y1, x2, y2, cor, larg) {
    ctx.strokeStyle = cor; ctx.lineWidth = larg || 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  function circulo(x, y, r, preench, borda, larg) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    if (preench) { ctx.fillStyle = preench; ctx.fill(); }
    if (borda) { ctx.strokeStyle = borda; ctx.lineWidth = larg || 3; ctx.stroke(); }
  }
  function seta(x, y, acesa) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = acesa ? BRANCO : AZUL;
    ctx.strokeStyle = BRANCO; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -20); ctx.lineTo(13, -4); ctx.lineTo(5, -4); ctx.lineTo(5, 18);
    ctx.lineTo(-5, 18); ctx.lineTo(-5, -4); ctx.lineTo(-13, -4); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function atualizarTrilhaLancamento(dt) {
    trilhaLancamento.forEach(p => { p.vida -= dt / 0.48; });
    trilhaLancamento = trilhaLancamento.filter(p => p.vida > 0);

    if (!lancamentoComTrilha || jogo.estado !== 'jogando') return;
    const b = jogo.bola;
    // A trilha pertence só à subida pelo canal de lançamento. Ao sair dele
    // (ou perder o embalo para cima), os pontos existentes só terminam de apagar.
    if (b.x < 428 || b.vy >= 0) {
      lancamentoComTrilha = false;
      return;
    }
    const ultimoPonto = trilhaLancamento[trilhaLancamento.length - 1];
    if (!ultimoPonto || Math.hypot(b.x - ultimoPonto.x, b.y - ultimoPonto.y) >= 3) {
      trilhaLancamento.push({ x: b.x, y: b.y, vida: 1 });
      if (trilhaLancamento.length > 90) trilhaLancamento.shift();
    }
  }
  function desenharTrilhaLancamento() {
    if (trilhaLancamento.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(64, 190, 255, 0.95)';
    ctx.shadowBlur = 16;

    // Halo azul luminoso, mais largo e forte perto da bolinha.
    for (let i = 1; i < trilhaLancamento.length; i++) {
      const anterior = trilhaLancamento[i - 1];
      const ponto = trilhaLancamento[i];
      const progresso = i / (trilhaLancamento.length - 1);
      const alpha = Math.max(0, Math.min(1, ponto.vida)) * (0.12 + progresso * 0.62);
      ctx.strokeStyle = 'rgba(55, 180, 255,' + alpha.toFixed(3) + ')';
      ctx.lineWidth = 3 + progresso * 11;
      ctx.beginPath();
      ctx.moveTo(anterior.x, anterior.y);
      ctx.lineTo(ponto.x, ponto.y);
      ctx.stroke();
    }

    // Miolo branco brilhante e pontinhos de luz, combinando com os painéis.
    ctx.shadowBlur = 9;
    for (let i = 1; i < trilhaLancamento.length; i++) {
      const anterior = trilhaLancamento[i - 1];
      const ponto = trilhaLancamento[i];
      const progresso = i / (trilhaLancamento.length - 1);
      const alpha = Math.max(0, Math.min(1, ponto.vida)) * (0.18 + progresso * 0.72);
      ctx.strokeStyle = 'rgba(255, 255, 255,' + alpha.toFixed(3) + ')';
      ctx.lineWidth = 1.2 + progresso * 3.4;
      ctx.beginPath();
      ctx.moveTo(anterior.x, anterior.y);
      ctx.lineTo(ponto.x, ponto.y);
      ctx.stroke();

      if (i % 4 === 0) {
        ctx.fillStyle = 'rgba(170, 230, 255,' + (alpha * 0.9).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(ponto.x, ponto.y, 1.6 + progresso * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  function desenhar(agora) {
    ctx.clearRect(0, 0, W, H);
    let tremendo = false;
    if (tremor > 0) {
      // Leve tremor da mesa inteira, decaindo rápido (balançar o flipperama)
      tremendo = true;
      ctx.save();
      ctx.translate((Math.random() - 0.5) * 5 * tremor, (Math.random() - 0.5) * 4 * tremor);
      tremor = Math.max(0, tremor - 0.14);
    }
    // Fundo
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#0d2c5e'); grad.addColorStop(1, '#081a38');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    // Canal de lançamento
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(428, 60, 36, 702);
    // Losangos decorativos do centro
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const x = 142 + i * 40, y = 522;
      ctx.beginPath();
      ctx.moveTo(x, y - 16); ctx.lineTo(x + 11, y); ctx.lineTo(x, y + 16); ctx.lineTo(x - 11, y);
      ctx.closePath(); ctx.stroke();
    }
    ctx.restore();
    // Lanes do topo
    GEOMETRIA.lanes.forEach(l => {
      circulo(l.x, l.y, 13, l.aceso ? BRANCO : 'transparent', l.flash > 0 ? BRANCO : AZUL, 3);
      seta(l.x, l.y - 34, l.aceso);
      l.flash = Math.max(0, l.flash - 0.03);
    });
    // Setas laterais
    GEOMETRIA.setas.forEach(s => { seta(s.x, s.y, s.flash > 0); s.flash = Math.max(0, s.flash - 0.03); });
    // Alvos centrais
    GEOMETRIA.alvos.forEach(a => {
      ctx.fillStyle = a.flash > 0 ? BRANCO : (a.aceso ? AZUL : CINZA_ESC);
      ctx.strokeStyle = BRANCO; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(a.x - a.w / 2, a.y - a.h / 2, a.w, a.h, 4);
      ctx.fill(); ctx.stroke();
      a.flash = Math.max(0, a.flash - 0.04);
    });
    // Alvos laterais
    GEOMETRIA.alvosLaterais.forEach(a => {
      circulo(a.x, a.y, a.r, a.flash > 0 ? BRANCO : (a.aceso ? AZUL : CINZA_ESC), BRANCO, 2);
      a.flash = Math.max(0, a.flash - 0.04);
    });
    // Círculo central especial
    const cc = GEOMETRIA.circuloCentral;
    circulo(cc.x, cc.y, cc.r, cc.flash > 0 ? 'rgba(255,255,255,0.85)' : 'rgba(30,111,217,0.25)', BRANCO, 3);
    circulo(cc.x, cc.y, cc.r - 10, null, AZUL, 2);
    ctx.fillStyle = BRANCO; ctx.font = 'bold 20px Arial'; ctx.textAlign = 'center';
    ctx.fillText('★', cc.x, cc.y + 7);
    cc.flash = Math.max(0, cc.flash - 0.02);
    // Bumpers
    GEOMETRIA.bumpers.forEach(bp => {
      circulo(bp.x, bp.y, bp.r + 4, CINZA_ESC, CINZA, 2);
      circulo(bp.x, bp.y, bp.r, bp.flash > 0 ? BRANCO : AZUL, BRANCO, 3);
      circulo(bp.x, bp.y, bp.r * 0.45, bp.flash > 0 ? AZUL : BRANCO, null);
      bp.flash = Math.max(0, (bp.flash || 0) - 0.05);
    });
    // Slingshots
    GEOMETRIA.slingshots.forEach(sl => {
      ctx.beginPath();
      sl.pts.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]));
      ctx.closePath();
      ctx.fillStyle = sl.flash > 0 ? BRANCO : CINZA_ESC;
      ctx.strokeStyle = AZUL; ctx.lineWidth = 3;
      ctx.fill(); ctx.stroke();
      sl.flash = Math.max(0, sl.flash - 0.05);
    });
    // Pinos
    GEOMETRIA.pinos.forEach(p => circulo(p.x, p.y, p.r, CINZA, BRANCO, 1.5));
    // Paredes
    GEOMETRIA.paredes.forEach(s => { if (!s.soDaEsquerda) linha(s.x1, s.y1, s.x2, s.y2, BRANCO, 5); });
    // Lançador (mola + medidor de força)
    const comp = jogo.estado === 'aguardando' ? jogo.forca * 26 : 0;
    ctx.strokeStyle = CINZA; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 6; i++) {
      const y = 762 - i * 4 + comp * (i / 6);
      const x = 446 + (i % 2 === 0 ? -8 : 8);
      i === 0 ? ctx.moveTo(446, 762) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    if (jogo.estado === 'aguardando') {
      ctx.fillStyle = CINZA_ESC; ctx.fillRect(456, 620, 6, 130);
      ctx.fillStyle = AZUL;
      ctx.fillRect(456, 620 + 130 * (1 - jogo.forca), 6, 130 * jogo.forca);
    }
    // Flippers
    for (const lado of ['esquerdo', 'direito']) {
      const f = FLIPPERS[lado];
      const ang = jogo['ang_' + lado] !== undefined ? jogo['ang_' + lado] : f.repouso;
      const tx = f.px + Math.cos(ang) * f.comp, ty = f.py + Math.sin(ang) * f.comp;
      linha(f.px, f.py, tx, ty, AZUL, 17);
      linha(f.px, f.py, tx, ty, BRANCO, 5);
      circulo(f.px, f.py, 10, BRANCO, AZUL_ESC, 3);
      circulo(tx, ty, 8, AZUL, BRANCO, 2);
    }
    // Trilha luminosa do lançamento, atrás da bolinha
    desenharTrilhaLancamento();
    // Bola
    if (jogo.estado !== 'fim') {
      const b = jogo.bola;
      const bg = ctx.createRadialGradient(b.x - 4, b.y - 4, 2, b.x, b.y, b.r + 2);
      bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.55, '#c7d0da'); bg.addColorStop(1, '#5a636e');
      circulo(b.x, b.y, b.r, bg, PRETO, 1);
    }
    // Pontos flutuantes (e o aviso grande de bolinha extra, sem pausar o jogo)
    jogo.popups = jogo.popups.filter(p => p.vida > 0);
    jogo.popups.forEach(p => {
      p.y -= p.grande ? 0.25 : 0.7; p.vida -= 0.016;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.vida));
      ctx.textAlign = 'center';
      if (p.grande) {
        ctx.font = p.texto.length > 18 ? 'bold 22px Arial' : 'bold 30px Arial';
        const larg = ctx.measureText(p.texto).width + 36;
        ctx.fillStyle = 'rgba(11, 42, 91, 0.92)';
        ctx.strokeStyle = BRANCO; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(p.x - larg / 2, p.y - 38, larg, 52, 14);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = BRANCO;
        ctx.fillText(p.texto, p.x, p.y);
      } else {
        ctx.fillStyle = BRANCO; ctx.font = 'bold 17px Arial';
        ctx.fillText(p.texto, p.x, p.y);
      }
      ctx.globalAlpha = 1;
    });
    if (tremendo) ctx.restore();
  }

  let ultimo = performance.now();
  function quadro(t) {
    const dt = Math.min(0.033, (t - ultimo) / 1000);
    ultimo = t;
    jogo.passo(dt, entrada, t / 1000);
    atualizarTrilhaLancamento(dt);
    desenhar(t / 1000);
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Jogo, GEOMETRIA, FLIPPERS, W, H };
}

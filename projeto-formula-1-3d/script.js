// ============================================================
// Fórmula 1-3D - o F1 Cockpit em gráfico 3D de verdade
// (WebGL/Three.js), como outro jogo ao lado do F1 Cockpit
// atual, sem tocar nele nem nos recordes dele. As 23 pistas
// oficiais de 2026 nascem do mesmo desenho de cada circuito
// do jogo atual, com o relevo, o cenário de cada lugar e
// túnel/ponte onde o circuito original tem. As regras e as
// punições são as do F1 Cockpit atual.
// ============================================================

'use strict';

// ---------- Constantes do teste ----------
const LARGURA_PISTA = 22;              // metros de asfalto: cabem 4 carros lado a lado com folga
const LIMITE_DESVIO = 16.4;            // parede sólida, depois da área de escape de grama
const DISTANCIA_PAREDE = 17.6;         // guard-rail contínuo, só nas bordas da pista
// Seis marchas, a pedido do Celso (v2.6), para o jogo
// ficar um pouco mais lento: teto de 300 km/h na 6ª.
const TETO_MARCHA_KMH = [0, 80, 115, 155, 200, 250, 300];
const VELOCIDADE_MAXIMA = 300 / 3.6;   // seis marchas: 300 km/h, pouca coisa acima dos adversários (285-298 km/h)
const TOTAL_ADVERSARIOS = 21;          // 22 carros no grid, igual ao F1 Cockpit atual
const VOLTAS_QUALIFY = 3;
const PONTOS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1,
                0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; // pontuação oficial: só os 10 primeiros
const MODO_FOTO = /[?&]foto=1/.test(window.location.search);

// Cores das equipes (carro do jogador = McLaren papaia)
const EQUIPES = [
    { nome: 'McLaren', cor: 0xff8000, cor2: 0x1447a8, pilotos: ['Lando Norris', 'Oscar Piastri'] },
    { nome: 'Ferrari', cor: 0xd40000, cor2: 0xffffff, pilotos: ['Charles Leclerc', 'Lewis Hamilton'] },
    { nome: 'Red Bull', cor: 0x1b2a6b, cor2: 0xffcc00, pilotos: ['Max Verstappen', 'Isack Hadjar'] },
    { nome: 'Mercedes', cor: 0xc0c6cc, cor2: 0x00a19b, pilotos: ['George Russell', 'Kimi Antonelli'] },
    { nome: 'Aston Martin', cor: 0x00594f, cor2: 0xcedc00, pilotos: ['Fernando Alonso', 'Lance Stroll'] },
    { nome: 'Williams', cor: 0x005aff, cor2: 0xffffff, pilotos: ['Alex Albon', 'Carlos Sainz'] },
    { nome: 'Racing Bulls', cor: 0x2b4acb, cor2: 0xffffff, pilotos: ['Liam Lawson', 'Arvid Lindblad'] },
    { nome: 'Alpine', cor: 0xff87bc, cor2: 0x0055a4, pilotos: ['Pierre Gasly', 'Franco Colapinto'] },
    { nome: 'Haas', cor: 0xf2f2f2, cor2: 0xd40000, pilotos: ['Esteban Ocon', 'Oliver Bearman'] },
    { nome: 'Audi', cor: 0xb8bcc2, cor2: 0xd40000, pilotos: ['Nico Hülkenberg', 'Gabriel Bortoleto'] },
    { nome: 'Cadillac', cor: 0x1a1a1a, cor2: 0xc9a227, pilotos: ['Sergio Pérez', 'Valtteri Bottas'] }
];


/* As 23 pistas oficiais da Fórmula 1 em 2026, na ordem do
   calendário, com o mesmo desenho de cada circuito do F1
   Cockpit atual: o traçado vira a pista 3D e o mapa, o
   relevo vira subida e descida de verdade e o cenário muda
   de lugar para lugar (pinheiros na Europa, palmeiras na
   praia, prédios na cidade, noite com luzes). Túnel e ponte
   só onde o circuito original tem: o túnel longo e iluminado
   de Mônaco, o oito de Suzuka (a ida passa por dentro do
   túnel e a volta por cima, pelo viaduto), o viaduto de
   Miami, a ponte de Singapura e o hotel em Abu Dhabi. */
const PISTAS = [
    { nome: 'Austrália · Albert Park', descricao: 'Melbourne · parque e lago', cenario: 'floresta',
      ceu: ['#3d8fd1', '#cdeefb'], longe: '#5d8fc4', chao: ['#3f9e4d', '#379145'], noite: false, relevo: 1.5,
      tracado: [[0.18, 0.78], [0.55, 0.85], [0.82, 0.78], [0.90, 0.62], [0.79, 0.50], [0.86, 0.34], [0.72, 0.20], [0.48, 0.16], [0.30, 0.24], [0.35, 0.40], [0.18, 0.48], [0.10, 0.63]] },
    { nome: 'China · Xangai', descricao: 'Curva caracol e reta longa', cenario: 'urbano',
      ceu: ['#7fa8c9', '#e3eef5'], longe: '#6d8aa8', chao: ['#4d9e57', '#43904c'], noite: false, relevo: 0.4,
      tracado: [[0.30, 0.22], [0.62, 0.16], [0.80, 0.26], [0.78, 0.42], [0.62, 0.40], [0.58, 0.56], [0.72, 0.68], [0.88, 0.79], [0.77, 0.90], [0.52, 0.86], [0.40, 0.72], [0.18, 0.78], [0.12, 0.58], [0.24, 0.44], [0.16, 0.30]] },
    { nome: 'Japão · Suzuka', descricao: 'O circuito em forma de oito', cenario: 'floresta',
      // O oito de Suzuka: a ida (0.278 da volta) passa por
      // dentro, no túnel, e a volta (0.776) passa por cima,
      // pelo viaduto. O perfil de altura põe a ida embaixo
      // (0.09) e a volta em cima (0.82), com uns 8 m entre
      // um asfalto e o outro no cruzamento.
      viaduto: { ida: 0.278, volta: 0.776, nome: 'Viaduto do oito' },
      ceu: ['#4aa3dd', '#d6f0fb'], longe: '#3d7a52', chao: ['#2e7d32', '#276b2b'], noite: false, relevo: 5,
      perfilAltura: [[0,0],[0.14,0.05],[0.278,0.09],[0.42,0.30],[0.58,0.45],[0.70,0.68],[0.776,0.82],[0.88,0.42],[1,0]],
      tracado: [[0.57, 0.93], [0.43, 0.93], [0.33, 0.88], [0.30, 0.76], [0.40, 0.64], [0.50, 0.50], [0.63, 0.35], [0.70, 0.22], [0.67, 0.12], [0.57, 0.07], [0.43, 0.07], [0.33, 0.12], [0.30, 0.24], [0.38, 0.36], [0.51, 0.51], [0.64, 0.65], [0.70, 0.79], [0.67, 0.89]] },
    { nome: 'Miami · Hard Rock', descricao: 'Em volta do estádio', cenario: 'praia',
      tunel: { inicio: 0.535, fim: 0.60, nome: 'Viaduto' },
      ceu: ['#2f9fd8', '#d8f4ff'], longe: '#7db8d8', chao: ['#57a86b', '#4c9860'], noite: false, relevo: 0.4,
      tracado: [[0.12, 0.62], [0.38, 0.78], [0.66, 0.66], [0.88, 0.78], [0.92, 0.56], [0.74, 0.44], [0.82, 0.26], [0.62, 0.18], [0.44, 0.30], [0.28, 0.14], [0.14, 0.28], [0.22, 0.46], [0.08, 0.50]] },
    { nome: 'Canadá · Gilles Villeneuve', descricao: 'Ilha no rio, muro dos campeões', cenario: 'rio',
      ceu: ['#3a9ad9', '#dff5ff'], longe: '#5d9e6e', chao: ['#3f9e4d', '#379145'], noite: false, relevo: 0.4,
      tracado: [[0.08, 0.66], [0.36, 0.74], [0.64, 0.64], [0.88, 0.70], [0.94, 0.54], [0.80, 0.44], [0.88, 0.30], [0.68, 0.24], [0.48, 0.34], [0.30, 0.22], [0.12, 0.32], [0.22, 0.48], [0.06, 0.54]] },
    { nome: 'Mônaco · Monte Carlo', descricao: 'Cidade à beira-mar, barcos e o grampo', cenario: 'monaco',
      tunel: { inicio: 0.40, fim: 0.49, nome: 'Túnel de Mônaco' },
      ceu: ['#2f9fd8', '#e2f6ff'], longe: '#7d94a8', chao: ['#8b98a0', '#a7b0b2'], noite: false, relevo: 7,
      perfilAltura: [[0,0],[0.08,0.7],[0.18,1],[0.30,0.75],[0.45,0.25],[0.60,0.10],[0.85,0.35],[1,0]],
      tracado: [[0.14, 0.82], [0.40, 0.88], [0.62, 0.78], [0.58, 0.62], [0.72, 0.52], [0.66, 0.36], [0.82, 0.26], [0.74, 0.12], [0.54, 0.18], [0.42, 0.08], [0.26, 0.20], [0.34, 0.36], [0.18, 0.44], [0.26, 0.62], [0.10, 0.68]] },
    { nome: 'Barcelona · Catalunya', descricao: 'Curvas rápidas e reta longa', cenario: 'floresta', pinheiros: true,
      ceu: ['#3d8fd1', '#cdeefb'], longe: '#6d9e7a', chao: ['#57a86b', '#4c9860'], noite: false, relevo: 5,
      perfilAltura: [[0,0],[0.18,0.80],[0.40,1],[0.65,0.50],[0.88,0.20],[1,0]],
      tracado: [[0.16, 0.80], [0.50, 0.87], [0.80, 0.78], [0.88, 0.58], [0.72, 0.48], [0.82, 0.30], [0.64, 0.18], [0.44, 0.28], [0.28, 0.16], [0.14, 0.32], [0.26, 0.50], [0.10, 0.62]] },
    { nome: 'Áustria · Red Bull Ring', descricao: 'Montanhas e três retas', cenario: 'montanhas', pinheiros: true,
      ceu: ['#3d8fd1', '#cdeefb'], longe: '#5d8fc4', chao: ['#3f9e4d', '#379145'], noite: false, relevo: 9,
      perfilAltura: [[0,0],[0.15,1],[0.35,0.70],[0.55,0.45],[0.80,0.20],[1,0]],
      tracado: [[0.18, 0.84], [0.54, 0.90], [0.84, 0.68], [0.74, 0.44], [0.88, 0.24], [0.62, 0.12], [0.38, 0.28], [0.16, 0.20], [0.10, 0.48], [0.24, 0.64]] },
    { nome: 'Inglaterra · Silverstone', descricao: 'Maggotts, Becketts e Hangar', cenario: 'floresta', pinheiros: true,
      ceu: ['#8fb4d4', '#e8f1f7'], longe: '#6d8a72', chao: ['#4d9e57', '#43904c'], noite: false, relevo: 2.5,
      tracado: [[0.18, 0.76], [0.46, 0.85], [0.72, 0.76], [0.66, 0.60], [0.80, 0.48], [0.70, 0.34], [0.84, 0.20], [0.64, 0.12], [0.46, 0.24], [0.30, 0.12], [0.16, 0.28], [0.28, 0.44], [0.12, 0.58]] },
    { nome: 'Bélgica · Spa-Francorchamps', descricao: 'Eau Rouge e a floresta', cenario: 'montanhas', pinheiros: true,
      ceu: ['#6d9ec4', '#dcebf5'], longe: '#3d6a4a', chao: ['#2e7d32', '#276b2b'], noite: false, relevo: 11,
      perfilAltura: [[0,0],[0.05,0.15],[0.12,1],[0.30,0.85],[0.55,0.45],[0.75,0.25],[0.92,0.05],[1,0]],
      tracado: [[0.12, 0.88], [0.40, 0.94], [0.62, 0.80], [0.54, 0.62], [0.72, 0.52], [0.92, 0.62], [0.94, 0.38], [0.76, 0.26], [0.56, 0.38], [0.42, 0.18], [0.22, 0.22], [0.26, 0.46], [0.08, 0.68]] },
    { nome: 'Hungria · Hungaroring', descricao: 'Travado, curva atrás de curva', cenario: 'floresta', pinheiros: true,
      ceu: ['#3d8fd1', '#cdeefb'], longe: '#6d9e7a', chao: ['#57a86b', '#4c9860'], noite: false, relevo: 5,
      perfilAltura: [[0,0],[0.20,0.70],[0.45,1],[0.70,0.55],[0.90,0.20],[1,0]],
      tracado: [[0.20, 0.80], [0.48, 0.88], [0.74, 0.78], [0.66, 0.62], [0.82, 0.50], [0.72, 0.34], [0.86, 0.20], [0.66, 0.12], [0.48, 0.24], [0.32, 0.12], [0.18, 0.28], [0.30, 0.44], [0.14, 0.58], [0.28, 0.68]] },
    { nome: 'Holanda · Zandvoort', descricao: 'Dunas e curvas inclinadas', cenario: 'praia', pinheiros: true,
      ceu: ['#7fa8c9', '#e3eef5'], longe: '#a8b8a0', chao: ['#c9bd8f', '#bcae7d'], noite: false, relevo: 4,
      perfilAltura: [[0,0],[0.15,0.80],[0.38,1],[0.62,0.60],[0.85,0.25],[1,0]],
      tracado: [[0.16, 0.78], [0.46, 0.86], [0.72, 0.76], [0.64, 0.58], [0.80, 0.46], [0.70, 0.30], [0.84, 0.18], [0.62, 0.10], [0.44, 0.22], [0.28, 0.12], [0.14, 0.30], [0.26, 0.48], [0.10, 0.60]] },
    { nome: 'Itália · Monza', descricao: 'O templo da velocidade', cenario: 'floresta', pinheiros: true,
      ceu: ['#3d8fd1', '#cdeefb'], longe: '#5d8a62', chao: ['#3f9e4d', '#379145'], noite: false, relevo: 0.4,
      tracado: [[0.10, 0.64], [0.46, 0.76], [0.76, 0.70], [0.90, 0.82], [0.94, 0.62], [0.82, 0.48], [0.88, 0.30], [0.68, 0.20], [0.46, 0.30], [0.28, 0.16], [0.12, 0.28], [0.20, 0.46], [0.08, 0.52]] },
    { nome: 'Espanha · Madring (Madri)', descricao: 'Rua nova, curva inclinada', cenario: 'urbano', pinheiros: true,
      ceu: ['#3d8fd1', '#ffe9c9'], longe: '#a88a6d', chao: ['#8c9299', '#7d848c'], noite: false, relevo: 4,
      tracado: [[0.16, 0.78], [0.46, 0.86], [0.74, 0.76], [0.88, 0.60], [0.72, 0.48], [0.84, 0.32], [0.66, 0.20], [0.48, 0.30], [0.32, 0.16], [0.16, 0.30], [0.28, 0.48], [0.10, 0.60]] },
    { nome: 'Azerbaijão · Baku', descricao: 'Castelo e a reta imensa', cenario: 'urbano',
      ceu: ['#4aa3dd', '#e2f6ff'], longe: '#8a94a8', chao: ['#8c9299', '#7d848c'], noite: false, relevo: 4,
      perfilAltura: [[0,0],[0.35,0.40],[0.55,1],[0.70,0.50],[0.90,0.10],[1,0]],
      tracado: [[0.10, 0.84], [0.52, 0.90], [0.88, 0.84], [0.92, 0.66], [0.76, 0.56], [0.84, 0.40], [0.68, 0.30], [0.74, 0.16], [0.54, 0.12], [0.40, 0.24], [0.24, 0.14], [0.14, 0.30], [0.26, 0.46], [0.12, 0.60], [0.24, 0.70]] },
    { nome: 'Malásia · Sepang', descricao: 'Duas retas e grampos largos', cenario: 'floresta',
      ceu: ['#4aa3dd', '#e8f7e0'], longe: '#3d7a52', chao: ['#2e7d32', '#276b2b'], noite: false, relevo: 3,
      tracado: [[0.14, 0.82], [0.50, 0.90], [0.84, 0.76], [0.90, 0.54], [0.68, 0.46], [0.78, 0.26], [0.56, 0.14], [0.40, 0.30], [0.22, 0.18], [0.10, 0.38], [0.26, 0.52], [0.08, 0.66]] },
    { nome: 'Singapura · Marina Bay', descricao: 'Noite, ruas e luzes', cenario: 'cidade',
      ponte: { inicio: 0.27, fim: 0.33, nome: 'Ponte Anderson' },
      ceu: ['#050d2b', '#16295e'], longe: '#0d1c3d', chao: ['#232a36', '#1c222d'], noite: true, relevo: 0.4,
      tracado: [[0.12, 0.84], [0.44, 0.84], [0.44, 0.68], [0.66, 0.68], [0.66, 0.52], [0.88, 0.52], [0.88, 0.30], [0.66, 0.30], [0.66, 0.14], [0.38, 0.14], [0.38, 0.30], [0.16, 0.30], [0.16, 0.52], [0.30, 0.52], [0.30, 0.68], [0.12, 0.68]] },
    { nome: 'Estados Unidos · Austin (COTA)', descricao: 'Subida da curva 1 e os esses', cenario: 'deserto',
      ceu: ['#3d8fd1', '#ffe9c9'], longe: '#a87a52', chao: ['#b09a62', '#a18c54'], noite: false, relevo: 8,
      perfilAltura: [[0,0],[0.07,1],[0.20,0.55],[0.45,0.35],[0.70,0.15],[1,0]],
      tracado: [[0.16, 0.80], [0.46, 0.88], [0.74, 0.78], [0.64, 0.62], [0.80, 0.50], [0.68, 0.36], [0.84, 0.24], [0.64, 0.14], [0.46, 0.26], [0.30, 0.14], [0.14, 0.30], [0.26, 0.48], [0.10, 0.62]] },
    { nome: 'México · Hermanos Rodríguez', descricao: 'Por dentro do estádio', cenario: 'urbano',
      ceu: ['#3d8fd1', '#e8f7e0'], longe: '#6d8a72', chao: ['#57a86b', '#4c9860'], noite: false, relevo: 2,
      tracado: [[0.08, 0.70], [0.44, 0.82], [0.76, 0.74], [0.90, 0.60], [0.78, 0.48], [0.86, 0.36], [0.74, 0.30], [0.76, 0.18], [0.60, 0.22], [0.46, 0.34], [0.30, 0.20], [0.14, 0.30], [0.22, 0.48], [0.08, 0.56]] },
    { nome: 'Brasil · Interlagos', descricao: 'S do Senna, sentido contrário', cenario: 'floresta',
      ceu: ['#3d8fd1', '#cdeefb'], longe: '#3d7a52', chao: ['#2e7d32', '#276b2b'], noite: false, relevo: 9,
      perfilAltura: [[0,0],[0.10,0.30],[0.30,0.55],[0.55,0.80],[0.80,1],[0.95,0.40],[1,0]],
      tracado: [[0.66, 0.90], [0.36, 0.86], [0.16, 0.70], [0.30, 0.56], [0.14, 0.42], [0.26, 0.24], [0.46, 0.32], [0.58, 0.14], [0.78, 0.20], [0.70, 0.40], [0.90, 0.52], [0.84, 0.74]] },
    { nome: 'Las Vegas · Strip', descricao: 'Noite, a esfera e a reta da Strip', cenario: 'cidade',
      ceu: ['#050d2b', '#2b165e'], longe: '#1c0d3d', chao: ['#232a36', '#1c222d'], noite: true, relevo: 0.4,
      tracado: [[0.08, 0.84], [0.56, 0.92], [0.92, 0.84], [0.94, 0.64], [0.78, 0.54], [0.86, 0.36], [0.68, 0.28], [0.74, 0.12], [0.52, 0.16], [0.38, 0.28], [0.20, 0.16], [0.10, 0.34], [0.22, 0.52], [0.08, 0.66]] },
    { nome: 'Catar · Lusail', descricao: 'Deserto à noite, curvas rápidas', cenario: 'deserto',
      ceu: ['#0a1030', '#3a2a5e'], longe: '#4a3a52', chao: ['#8a6d42', '#7d623a'], noite: true, relevo: 2,
      tracado: [[0.16, 0.78], [0.48, 0.86], [0.78, 0.76], [0.88, 0.56], [0.70, 0.46], [0.82, 0.28], [0.62, 0.18], [0.44, 0.30], [0.28, 0.16], [0.14, 0.32], [0.26, 0.50], [0.10, 0.62]] },
    { nome: 'Abu Dhabi · Yas Marina', descricao: 'Marina ao entardecer, hotel', cenario: 'urbano', entardecer: true,
      ponte: { inicio: 0.47, fim: 0.55, nome: 'Hotel Yas' },
      ceu: ['#2b4c7e', '#f2a65a'], longe: '#4a5a74', chao: ['#6b7c8c', '#5d6d7d'], noite: false, relevo: 0.4,
      tracado: [[0.14, 0.78], [0.46, 0.86], [0.76, 0.76], [0.88, 0.56], [0.70, 0.46], [0.82, 0.30], [0.62, 0.20], [0.46, 0.32], [0.30, 0.18], [0.14, 0.32], [0.26, 0.50], [0.10, 0.62]] }
];

// ---------- Estado ----------
let cena, camera, renderizador, sol, luzAmbiente;
let grupoCenario = null;    // cenário da pista atual (trocado a cada pista)
let centroPista = null;     // meio do circuito, para terreno e montanhas
let curvaPista, comprimentoPista, amostrasPista = [];
let deslocamentoLargada = 0; // linha de chegada adiantada p/ reta da grade (v3.3)
let pistaAtualIndice = 0;
let equipeJogadorIndice = 0;
let voltasCorrida = 6;
let nomeJogador = '';       // nome de quem joga; em branco aparece "Você"
let sessao = { tipo: 'avulsa', etapa: 'corrida' }; // avulsa/campeonato x qualify/corrida
let faseSessao = 'menu';    // menu, contagem, correndo, fim
let tempoContagem = 0;
let gradeOrdem = [];        // ordem de largada (ids dos pilotos)
let campeonato = null;
let recordesPistas = {};
let grupoCockpit, volante, telaVolante, texturaTelaVolante, contextoTelaVolante;
let rodasDianteiras = [];   // rodas da frente do jogador: viram e giram
let retrovisores = [];      // espelhos com câmera traseira: mostram os carros de trás
let quadroRetrovisor = 0;   // alterna a atualização dos espelhos para não pesar
let mapaPista = null;       // mapa da pista no canto da tela
let adversarios = [];
let correndo = false;
let pausado = false;
let relogioAnterior = 0;
let tempoVoltaAtual = 0;
let melhorVolta = 0;        // melhor volta desta sessão
let melhorVoltaQualify = 0;

// Jogador: distância ao longo da pista, desvio lateral em metros
const jogador = {
    distancia: 0,
    desvio: 0,
    velocidade: 0,
    direcao: 0,          // -1 esquerda, 0 reto, 1 direita (suavizado)
    angulo: 0,           // para onde o bico aponta em relação à pista (+ = direita)
    volta: 1,
    voltasCompletadas: 0,
    cruzouLargada: false,
    distanciaTotal: 0,
    faixaAtual: 0,       // 0 pista, 1 meio na faixa lateral, 2 fora inteiro
    tempoDerrapagem: 0,
    derrapagemLonga: false,
    tetoMarchaDerrapagemAte: 0,
    fatorSubida: 1,     // teto na subida, baixando aos poucos (v3.2)
    emContato: false,
    encostadoParede: false
};
let mensagemAte = 0;
let tempoCorrida = 0;

const teclas = { esquerda: false, direita: false, freio: false };

// FPS e qualidade adaptativa (para o teste mostrar a fluidez)
let quadrosContados = 0;
let tempoFps = 0;
let fpsAtual = 0;
let proporcaoPixels = Math.min(window.devicePixelRatio || 1, 2);
let tempoQualidade = 0;

// Som do motor (simples, só no teste)
let audioContexto = null;
let audioOscilador = null;
let audioGanho = null;

// ---------- Texturas desenhadas em canvas ----------

function criarTexturaAsfalto() {
    const tela = document.createElement('canvas');
    tela.width = 512;
    tela.height = 512;
    const ctx = tela.getContext('2d');
    ctx.fillStyle = '#33373c';
    ctx.fillRect(0, 0, 512, 512);
    // Grão do asfalto
    for (let i = 0; i < 9000; i++) {
        const tom = 38 + Math.random() * 42;
        ctx.fillStyle = 'rgb(' + tom + ',' + (tom + 3) + ',' + (tom + 7) + ')';
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
    // Linha de corrida mais escura no meio
    const gradiente = ctx.createLinearGradient(150, 0, 362, 0);
    gradiente.addColorStop(0, 'rgba(0,0,0,0)');
    gradiente.addColorStop(0.5, 'rgba(0,0,0,0.22)');
    gradiente.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradiente;
    ctx.fillRect(150, 0, 212, 512);
    // Zebras vermelhas e brancas nas bordas (alternam ao longo da pista)
    for (let lado = 0; lado < 2; lado++) {
        const x = lado === 0 ? 0 : 512 - 34;
        ctx.fillStyle = '#c81e1e';
        ctx.fillRect(x, 0, 34, 256);
        ctx.fillStyle = '#f4f4f4';
        ctx.fillRect(x, 256, 34, 256);
    }
    // Linhas brancas das bordas do asfalto
    ctx.fillStyle = '#f8f8f8';
    ctx.fillRect(36, 0, 7, 512);
    ctx.fillRect(512 - 43, 0, 7, 512);
    const textura = new THREE.CanvasTexture(tela);
    textura.wrapS = THREE.RepeatWrapping;
    textura.wrapT = THREE.RepeatWrapping;
    textura.anisotropy = 8;
    textura.colorSpace = THREE.SRGBColorSpace;
    return textura;
}

function criarTexturaGrama() {
    const tela = document.createElement('canvas');
    tela.width = 256;
    tela.height = 256;
    const ctx = tela.getContext('2d');
    // Textura neutra, só com o grão: a cor do chão (grama,
    // areia, asfalto da rua) vem da pista, no material
    ctx.fillStyle = '#c9c9c9';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5200; i++) {
        const tom = 150 + Math.random() * 90;
        ctx.fillStyle = 'rgb(' + tom + ',' + tom + ',' + tom + ')';
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 3);
    }
    const textura = new THREE.CanvasTexture(tela);
    textura.wrapS = THREE.RepeatWrapping;
    textura.wrapT = THREE.RepeatWrapping;
    textura.repeat.set(90, 90);
    textura.colorSpace = THREE.SRGBColorSpace;
    return textura;
}

function criarTexturaArquibancada() {
    const tela = document.createElement('canvas');
    tela.width = 512;
    tela.height = 128;
    const ctx = tela.getContext('2d');
    ctx.fillStyle = '#274b73';
    ctx.fillRect(0, 0, 512, 128);
    const cores = ['#f2f2f2', '#ffd23f', '#ff8000', '#7ec8ff', '#ff6b6b', '#b8bcc2'];
    for (let fileira = 0; fileira < 7; fileira++) {
        for (let i = 0; i < 110; i++) {
            ctx.fillStyle = cores[Math.floor(Math.random() * cores.length)];
            ctx.fillRect(4 + i * 4.6, 8 + fileira * 16, 3, 6);
        }
    }
    const textura = new THREE.CanvasTexture(tela);
    textura.colorSpace = THREE.SRGBColorSpace;
    return textura;
}

function criarTexturaFaixaLargada() {
    const tela = document.createElement('canvas');
    tela.width = 1024;
    tela.height = 128;
    const ctx = tela.getContext('2d');
    ctx.fillStyle = '#082f5f';
    ctx.fillRect(0, 0, 1024, 128);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 52px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(PISTAS[pistaAtualIndice].nome.toUpperCase(), 512, 66);
    const textura = new THREE.CanvasTexture(tela);
    textura.colorSpace = THREE.SRGBColorSpace;
    return textura;
}

// ---------- Pista: traçado com subida e descida ----------

/* Altura relativa da pista numa fração da volta: perfil
   próprio quando a original tem subida marcada (Eau Rouge,
   Casino de Mônaco, curva 1 de Austin, subida dos boxes de
   Interlagos), senão duas ondulações suaves; começa e
   termina no zero, para a reta de chegada ficar plana. */
function alturaRelativaPista(pista, fracao) {
    const perfil = pista.perfilAltura;
    if (!perfil) return (1 - Math.cos(fracao * Math.PI * 4)) / 2;
    for (let i = 1; i < perfil.length; i++) {
        if (fracao <= perfil[i][0]) {
            const antes = perfil[i - 1];
            const depois = perfil[i];
            const parte = (fracao - antes[0]) /
                Math.max(0.0001, depois[0] - antes[0]);
            const suave = (1 - Math.cos(parte * Math.PI)) / 2;
            return antes[1] + (depois[1] - antes[1]) * suave;
        }
    }
    return 0;
}

function criarCurvaPista() {
    // A pista 3D nasce do desenho do circuito: os pontos do
    // traçado viram o caminho no chão, esticado para a volta
    // levar mais de um minuto, e a altura de cada ponto vem
    // do relevo da pista original.
    const pista = PISTAS[pistaAtualIndice];
    const tracado = pista.tracado;
    let perimetro = 0;
    for (let i = 0; i < tracado.length; i++) {
        const a = tracado[i];
        const b = tracado[(i + 1) % tracado.length];
        perimetro += Math.hypot(b[0] - a[0], b[1] - a[1]);
    }
    const comprimentoAlvo = pista.nome.startsWith('Mônaco') ? 4100 : 4600;
    const escala = comprimentoAlvo / perimetro;
    const pontos = tracado.map((pt) => new THREE.Vector3(
        (pt[0] - 0.5) * escala, 0, (pt[1] - 0.5) * escala));
    curvaPista = new THREE.CatmullRomCurve3(pontos, true, 'catmullrom', 0.5);
    comprimentoPista = curvaPista.getLength();
    const amplitude = (pista.relevo || 2) * 2.2;
    amostrasPista = [];
    const total = 900;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (let i = 0; i < total; i++) {
        const u = i / total;
        const ponto = curvaPista.getPointAt(u);
        ponto.y = amplitude * alturaRelativaPista(pista, u);
        const tangente = curvaPista.getTangentAt(u);
        tangente.y = 0;
        tangente.normalize();
        const normal = new THREE.Vector3(-tangente.z, 0, tangente.x);
        amostrasPista.push({ u, ponto, tangente, normal, distancia: u * comprimentoPista });
        minX = Math.min(minX, ponto.x); maxX = Math.max(maxX, ponto.x);
        minZ = Math.min(minZ, ponto.z); maxZ = Math.max(maxZ, ponto.z);
    }
    centroPista = new THREE.Vector3((minX + maxX) / 2, 0, (minZ + maxZ) / 2);
    centroPista.raio = Math.max(maxX - minX, maxZ - minZ) / 2;
    /* Linha de chegada mais para frente (v3.3, pedido do Celso):
       em Baku e em outras pistas ela ficava bem numa curva e a
       grade de 22 carros (uns 170 m atrás da linha) não cabia
       reta. Procura, nos primeiros 600 m depois da linha antiga,
       o ponto onde o trecho da grade inteira (170 m atrás até
       30 m à frente) vira o menos possível: é a reta onde cabem
       os 22 carros. Só a largada/chegada anda; o traçado, o
       relevo, o túnel, a ponte e o cenário ficam onde estavam. */
    deslocamentoLargada = 0;
    let menorVirada = Infinity;
    const rumoEm = (distancia) => {
        let d = distancia % comprimentoPista;
        if (d < 0) d += comprimentoPista;
        const amostra = amostrasPista[Math.floor(d / comprimentoPista * total) % total];
        return Math.atan2(amostra.tangente.z, amostra.tangente.x);
    };
    for (let candidato = 0; candidato <= 600; candidato += 10) {
        let virada = 0;
        let rumoAnterior = rumoEm(candidato - 170);
        for (let d = candidato - 165; d <= candidato + 30; d += 5) {
            const rumo = rumoEm(d);
            let diferenca = rumo - rumoAnterior;
            while (diferenca > Math.PI) diferenca -= Math.PI * 2;
            while (diferenca < -Math.PI) diferenca += Math.PI * 2;
            virada += Math.abs(diferenca);
            rumoAnterior = rumo;
        }
        if (virada < menorVirada) {
            menorVirada = virada;
            deslocamentoLargada = candidato;
        }
    }
}

/* Um lugar está livre para construir? Nenhuma construção pode
   cair em cima de outro trecho da pista que passa perto:
   mede a distância até todos os trechos, não só o do lado. */
function posicaoLivre(x, z, folga) {
    for (let i = 0; i < amostrasPista.length; i += 3) {
        const p = amostrasPista[i].ponto;
        const dx = p.x - x;
        const dz = p.z - z;
        if (dx * dx + dz * dz < folga * folga) return false;
    }
    return true;
}

// Amostra física da pista, na distância do desenho original:
// túnel, ponte e viaduto usam esta, para não saírem do lugar
// quando a linha de chegada anda para frente (v3.3).
function amostraFisicaEm(distancia) {
    const total = amostrasPista.length;
    let d = distancia % comprimentoPista;
    if (d < 0) d += comprimentoPista;
    const posicao = (d / comprimentoPista) * total;
    const i = Math.floor(posicao) % total;
    const j = (i + 1) % total;
    const fracao = posicao - Math.floor(posicao);
    const a = amostrasPista[i];
    const b = amostrasPista[j];
    return {
        ponto: a.ponto.clone().lerp(b.ponto, fracao),
        tangente: a.tangente.clone().lerp(b.tangente, fracao).normalize(),
        normal: a.normal.clone().lerp(b.normal, fracao).normalize()
    };
}

/* Amostra na distância da corrida: o zero é a linha de
   chegada nova, adiantada para a reta onde cabe a grade. */
function amostraEm(distancia) {
    return amostraFisicaEm(distancia + deslocamentoLargada);
}

// Diferença física na pista, dando a volta no traçado: um
// retardatário uma volta atrás no progresso pode estar bem na
// frente no asfalto, e tem de colidir e sair da frente igual.
function diferencaFisicaNaPista(distanciaFrente, distanciaTras) {
    let diferenca = (distanciaFrente - distanciaTras) % comprimentoPista;
    if (diferenca > comprimentoPista / 2) diferenca -= comprimentoPista;
    if (diferenca < -comprimentoPista / 2) diferenca += comprimentoPista;
    return diferenca;
}

// Curvatura aproximada à frente (para adversários e empurrão da curva).
// Conta direta nas amostras, sem clonar vetores: a zona de
// frenagem chama isto muitas vezes por quadro, para todos os carros.
function tangenteEm(distancia) {
    const total = amostrasPista.length;
    let d = (distancia + deslocamentoLargada) % comprimentoPista;
    if (d < 0) d += comprimentoPista;
    const posicao = (d / comprimentoPista) * total;
    const i = Math.floor(posicao) % total;
    const j = (i + 1) % total;
    const fracao = posicao - Math.floor(posicao);
    const a = amostrasPista[i].tangente;
    const b = amostrasPista[j].tangente;
    const x = a.x + (b.x - a.x) * fracao;
    const z = a.z + (b.z - a.z) * fracao;
    const comprimento = Math.hypot(x, z) || 1;
    return { x: x / comprimento, z: z / comprimento };
}

function curvaturaEm(distancia) {
    const a = tangenteEm(distancia);
    const b = tangenteEm(distancia + 55);
    const cruzamento = a.x * b.z - a.z * b.x;
    const angulo = Math.asin(Math.max(-1, Math.min(1, cruzamento)));
    return angulo; // positivo = curva para um lado, negativo = outro
}

// Altura do terreno num ponto do mundo (acompanha a pista de perto)
function alturaTerreno(x, z) {
    // No oito de Suzuka o terreno ao redor da ida fica na
    // altura da ida, mesmo com a volta passando por cima no
    // viaduto: sem isso o terreno subia para a altura da
    // volta e a grama invadia o túnel por dentro.
    const pista = PISTAS[pistaAtualIndice];
    if (pista.viaduto) {
        const distanciaIda = pista.viaduto.ida * comprimentoPista;
        const ida = amostraFisicaEm(distanciaIda);
        const dx = x - ida.ponto.x;
        const dz = z - ida.ponto.z;
        const aoLongo = dx * ida.tangente.x + dz * ida.tangente.z;
        const lateral = dx * ida.normal.x + dz * ida.normal.z;
        if (Math.abs(aoLongo) < 78 && Math.abs(lateral) < 50) {
            return amostraFisicaEm(distanciaIda + aoLongo).ponto.y - 1.15;
        }
    }
    let menorDistancia = Infinity;
    let alturaPista = 0;
    for (let i = 0; i < amostrasPista.length; i += 4) {
        const p = amostrasPista[i].ponto;
        const dx = p.x - x;
        const dz = p.z - z;
        const d2 = dx * dx + dz * dz;
        if (d2 < menorDistancia) {
            menorDistancia = d2;
            alturaPista = p.y;
        }
    }
    const d = Math.sqrt(menorDistancia);
    // Perto da pista o terreno fica sempre abaixo do asfalto:
    // a pista nunca some debaixo da grama.
    if (d < 34) return alturaPista - 1.15;
    const influencia = Math.exp(-Math.pow((d - 36) / 110, 2));
    const ondulacao = Math.sin(x * 0.004) * Math.cos(z * 0.0035) * 7;
    const longe = -2.2 + (alturaPista + 2.2) * influencia + ondulacao * (1 - influencia);
    const mistura = Math.min(1, Math.max(0, (d - 34) / 60));
    return (alturaPista - 1.15) * (1 - mistura) + longe * mistura;
}

// ---------- Construção do cenário ----------

function criarTerreno() {
    const pista = PISTAS[pistaAtualIndice];
    const tamanho = Math.max(2400, centroPista.raio * 2 + 1700);
    const segmentos = 100;
    const geometria = new THREE.PlaneGeometry(tamanho, tamanho, segmentos, segmentos);
    geometria.rotateX(-Math.PI / 2);
    const posicoes = geometria.attributes.position;
    // Centro do terreno no meio do circuito
    const centro = centroPista;
    for (let i = 0; i < posicoes.count; i++) {
        const x = posicoes.getX(i) + centro.x;
        const z = posicoes.getZ(i) + centro.z;
        posicoes.setY(i, alturaTerreno(x, z));
    }
    geometria.computeVertexNormals();
    const texturaChao = criarTexturaGrama();
    const material = new THREE.MeshStandardMaterial({
        map: texturaChao,
        color: new THREE.Color(pista.chao[0]),
        roughness: 1,
        metalness: 0
    });
    const terreno = new THREE.Mesh(geometria, material);
    terreno.position.set(centro.x, 0, centro.z);
    terreno.receiveShadow = true;
    grupoCenario.add(terreno);
}

function criarAsfalto() {
    const total = amostrasPista.length;
    const vertices = [];
    const uvs = [];
    const indices = [];
    const metade = LARGURA_PISTA / 2;
    for (let i = 0; i <= total; i++) {
        const amostra = amostrasPista[i % total];
        const esquerda = amostra.ponto.clone().addScaledVector(amostra.normal, -metade);
        const direita = amostra.ponto.clone().addScaledVector(amostra.normal, metade);
        vertices.push(esquerda.x, esquerda.y + 0.02, esquerda.z);
        vertices.push(direita.x, direita.y + 0.02, direita.z);
        const v = amostra.distancia / 14;
        uvs.push(0, v, 1, v);
        if (i < total) {
            const a = i * 2;
            indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
    }
    const geometria = new THREE.BufferGeometry();
    geometria.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometria.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometria.setIndex(indices);
    geometria.computeVertexNormals();
    const material = new THREE.MeshStandardMaterial({
        map: criarTexturaAsfalto(),
        roughness: 0.94,
        metalness: 0
    });
    const asfalto = new THREE.Mesh(geometria, material);
    asfalto.receiveShadow = true;
    grupoCenario.add(asfalto);

    // Linha de chegada quadriculada
    const tela = document.createElement('canvas');
    tela.width = 256;
    tela.height = 64;
    const ctx = tela.getContext('2d');
    for (let linha = 0; linha < 4; linha++) {
        for (let coluna = 0; coluna < 16; coluna++) {
            ctx.fillStyle = (linha + coluna) % 2 === 0 ? '#111111' : '#ffffff';
            ctx.fillRect(coluna * 16, linha * 16, 16, 16);
        }
    }
    const texturaChegada = new THREE.CanvasTexture(tela);
    texturaChegada.colorSpace = THREE.SRGBColorSpace;
    const chegada = new THREE.Mesh(
        new THREE.PlaneGeometry(LARGURA_PISTA, 3.4),
        new THREE.MeshStandardMaterial({ map: texturaChegada, roughness: 0.9 })
    );
    const amostraChegada = amostraEm(0);
    chegada.position.copy(amostraChegada.ponto).y += 0.05;
    // A faixa fica atravessada na pista, de uma borda à outra:
    // a largura dela segue a direção lateral da pista (normal) e
    // a altura segue o sentido da corrida (tangente). Antes a
    // rotação combinada deixava a faixa deitada no sentido da
    // pista, como uma faixa vertical no meio do asfalto.
    const matrizChegada = new THREE.Matrix4().makeBasis(
        amostraChegada.normal,
        amostraChegada.tangente,
        new THREE.Vector3(0, 1, 0)
    );
    chegada.quaternion.setFromRotationMatrix(matrizChegada);
    chegada.receiveShadow = true;
    grupoCenario.add(chegada);
}

// Faixa de grama colada na pista, na mesma altura do asfalto,
// para o chão nunca ficar flutuando nem afundando perto do carro
function criarFaixaDeGrama() {
    // Área de escape larga, na mesma altura da pista dos dois lados:
    // a pista nunca se perde na grama e dá para voltar do escape.
    const total = amostrasPista.length;
    const vertices = [];
    const uvs = [];
    const indices = [];
    // Em Mônaco a faixa é estreita: logo depois do guard-rail
    // já vem o cais e a marina, como na cidade de verdade
    const metade = PISTAS[pistaAtualIndice].cenario === 'monaco' ? 19 : 30;
    for (let i = 0; i <= total; i++) {
        const amostra = amostrasPista[i % total];
        const esquerda = amostra.ponto.clone().addScaledVector(amostra.normal, -metade);
        const direita = amostra.ponto.clone().addScaledVector(amostra.normal, metade);
        vertices.push(esquerda.x, esquerda.y - 0.06, esquerda.z);
        vertices.push(direita.x, direita.y - 0.06, direita.z);
        const v = amostra.distancia / 12;
        uvs.push(0, v, 5, v);
        if (i < total) {
            const a = i * 2;
            indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
    }
    const geometria = new THREE.BufferGeometry();
    geometria.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometria.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometria.setIndex(indices);
    geometria.computeVertexNormals();
    const textura = criarTexturaGrama();
    textura.repeat.set(1, 1);
    const faixa = new THREE.Mesh(
        geometria,
        new THREE.MeshStandardMaterial({
            map: textura,
            color: new THREE.Color(PISTAS[pistaAtualIndice].chao[1]),
            roughness: 1
        })
    );
    faixa.receiveShadow = true;
    grupoCenario.add(faixa);
}

function criarGuardRails() {
    // Guard-rail contínuo colado nas duas bordas da pista, seguindo
    // o traçado: nada atravessa a pista nem aparece no meio dela.
    const material = new THREE.MeshStandardMaterial({
        color: 0xc7d0d8,
        roughness: 0.42,
        metalness: 0.6,
        side: THREE.DoubleSide
    });
    const materialFaixa = new THREE.MeshStandardMaterial({
        color: 0xd43a2e,
        roughness: 0.55,
        side: THREE.DoubleSide
    });
    for (const lado of [-1, 1]) {
        for (const [alturaBaixo, alturaCima, mat] of [[0.18, 0.78, material], [0.78, 0.98, materialFaixa]]) {
            const total = amostrasPista.length;
            const vertices = [];
            const indices = [];
            for (let i = 0; i <= total; i++) {
                const amostra = amostrasPista[i % total];
                const base = amostra.ponto.clone().addScaledVector(amostra.normal, lado * DISTANCIA_PAREDE);
                vertices.push(base.x, amostra.ponto.y + alturaBaixo, base.z);
                vertices.push(base.x, amostra.ponto.y + alturaCima, base.z);
                if (i < total) {
                    const a = i * 2;
                    indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
                }
            }
            const geometria = new THREE.BufferGeometry();
            geometria.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
            geometria.setIndex(indices);
            geometria.computeVertexNormals();
            const rail = new THREE.Mesh(geometria, mat);
            rail.castShadow = true;
            rail.receiveShadow = true;
            grupoCenario.add(rail);
        }
    }
}

/* Vegetação de cada lugar: pinheiros nas florestas europeias,
   palmeiras na praia, árvores redondas nas outras florestas,
   cactos no deserto e pouca árvore na cidade. Instanciada
   para pesar pouco, sempre longe de qualquer trecho da pista. */
function criarVegetacao() {
    const pista = PISTAS[pistaAtualIndice];
    let tipo = 'redonda';
    if (pista.pinheiros) tipo = 'pinheiro';
    else if (pista.cenario === 'praia' || pista.cenario === 'monaco') tipo = 'palmeira';
    else if (pista.cenario === 'deserto') tipo = 'cacto';
    else if (pista.cenario === 'urbano' || pista.cenario === 'cidade') tipo = 'cidade';
    const total = pista.cenario === 'monaco' ? 190 : tipo === 'cidade' ? 130 : tipo === 'cacto' ? 170 : 460;

    const geometriaTronco = new THREE.CylinderGeometry(0.2, 0.34, 3.2, 6);
    let geometriaCopa;
    let corCopa;
    if (tipo === 'pinheiro') {
        geometriaCopa = new THREE.ConeGeometry(2.1, 8.5, 8);
        corCopa = 0x1e5c33;
    } else if (tipo === 'palmeira') {
        geometriaCopa = new THREE.ConeGeometry(3.4, 1.5, 9);
        corCopa = 0x2e8b47;
    } else if (tipo === 'cacto') {
        geometriaCopa = new THREE.CylinderGeometry(0.42, 0.5, 3.4, 8);
        corCopa = 0x3d7a44;
    } else {
        geometriaCopa = new THREE.SphereGeometry(2.9, 10, 8);
        corCopa = pista.noite ? 0x1d4a2a : 0x2f7a38;
    }
    const materialTronco = new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 1 });
    const materialCopa = new THREE.MeshStandardMaterial({ color: corCopa, roughness: 1 });
    const troncos = new THREE.InstancedMesh(geometriaTronco, materialTronco, total);
    const copas = new THREE.InstancedMesh(geometriaCopa, materialCopa, total);
    const matriz = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const eixoY = new THREE.Vector3(0, 1, 0);
    let colocados = 0;
    let tentativas = 0;
    let semente = 1234567 + pistaAtualIndice * 7919;
    const aleatorio = () => {
        semente = (semente * 1103515245 + 12345) % 2147483648;
        return semente / 2147483648;
    };
    while (colocados < total && tentativas < total * 30) {
        tentativas++;
        const amostra = amostrasPista[Math.floor(aleatorio() * amostrasPista.length)];
        const lado = aleatorio() < 0.5 ? -1 : 1;
        const afastamento = 44 + aleatorio() * 170;
        const posicao = amostra.ponto.clone().addScaledVector(amostra.normal, lado * afastamento);
        posicao.x += (aleatorio() - 0.5) * 44;
        posicao.z += (aleatorio() - 0.5) * 44;
        if (!posicaoLivre(posicao.x, posicao.z, 40)) continue;
        const escala = 0.8 + aleatorio() * 0.9;
        const baseY = alturaTerreno(posicao.x, posicao.z);
        quaternion.setFromAxisAngle(eixoY, aleatorio() * Math.PI * 2);
        const alturaTronco = tipo === 'palmeira' ? 2.6 : 1.6;
        matriz.compose(
            new THREE.Vector3(posicao.x, baseY + alturaTronco * escala, posicao.z),
            quaternion,
            new THREE.Vector3(escala, escala * (tipo === 'palmeira' ? 1.7 : 1), escala)
        );
        troncos.setMatrixAt(colocados, matriz);
        const alturaCopa = tipo === 'pinheiro' ? 6.8
            : tipo === 'palmeira' ? 5.6
            : tipo === 'cacto' ? 1.9 : 5.2;
        matriz.compose(
            new THREE.Vector3(posicao.x, baseY + alturaCopa * escala, posicao.z),
            quaternion,
            new THREE.Vector3(escala, escala, escala)
        );
        copas.setMatrixAt(colocados, matriz);
        colocados++;
    }
    troncos.count = colocados;
    copas.count = colocados;
    copas.castShadow = true;
    grupoCenario.add(troncos);
    grupoCenario.add(copas);
}

/* Prédios nos circuitos de rua e de cidade, sempre com folga
   de qualquer trecho da pista. À noite as janelas acendem. */
function criarPredios() {
    const pista = PISTAS[pistaAtualIndice];
    if (pista.cenario !== 'urbano' && pista.cenario !== 'cidade' && pista.cenario !== 'monaco') return;
    const tela = document.createElement('canvas');
    tela.width = 128;
    tela.height = 256;
    const ctx = tela.getContext('2d');
    const ehMonaco = pista.cenario === 'monaco';
    ctx.fillStyle = pista.noite ? '#141a26' : ehMonaco ? '#e8dcc4' : '#9aa7b4';
    ctx.fillRect(0, 0, 128, 256);
    for (let linha = 0; linha < 16; linha++) {
        for (let coluna = 0; coluna < 6; coluna++) {
            const acesa = pista.noite && Math.random() < 0.55;
            ctx.fillStyle = acesa ? '#ffd98a' : (pista.noite ? '#232e42' : ehMonaco ? '#4a6d8c' : '#5d7a96');
            ctx.fillRect(8 + coluna * 20, 10 + linha * 15, 12, 9);
            if (ehMonaco) {
                // Sacada embaixo de cada janela, como nos prédios
                // de apartamento de Monte Carlo
                ctx.fillStyle = '#b8a888';
                ctx.fillRect(6 + coluna * 20, 20 + linha * 15, 16, 2);
            }
        }
    }
    const textura = new THREE.CanvasTexture(tela);
    textura.colorSpace = THREE.SRGBColorSpace;
    const material = new THREE.MeshStandardMaterial({
        map: textura,
        roughness: 0.85,
        emissive: pista.noite ? 0x554411 : 0x000000,
        emissiveMap: pista.noite ? textura : null
    });
    const total = pista.cenario === 'monaco' ? 220 : 150;
    const predios = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1, 1, 1), material, total);
    const matriz = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    let colocados = 0;
    let tentativas = 0;
    let semente = 555001 + pistaAtualIndice * 104729;
    const aleatorio = () => {
        semente = (semente * 1103515245 + 12345) % 2147483648;
        return semente / 2147483648;
    };
    while (colocados < total && tentativas < total * 30) {
        tentativas++;
        const amostra = amostrasPista[Math.floor(aleatorio() * amostrasPista.length)];
        const lado = aleatorio() < 0.5 ? -1 : 1;
        const afastamento = pista.cenario === 'monaco'
            ? 52 + aleatorio() * 190 : 72 + aleatorio() * 230;
        const posicao = amostra.ponto.clone().addScaledVector(amostra.normal, lado * afastamento);
        posicao.x += (aleatorio() - 0.5) * 60;
        posicao.z += (aleatorio() - 0.5) * 60;
        const largura = pista.cenario === 'monaco'
            ? 18 + aleatorio() * 22 : 22 + aleatorio() * 30;
        const altura = 26 + aleatorio() *
            (pista.cenario === 'cidade' ? 95 : pista.cenario === 'monaco' ? 62 : 55);
        if (!posicaoLivre(posicao.x, posicao.z, 52 + largura / 2)) continue;
        if (pista.cenario === 'monaco') {
            // Orla livre ao sul e a leste: prédio não tampa o
            // mar nem a marina de barcos
            let maxX = -Infinity;
            let maxZ = -Infinity;
            for (const outra of amostrasPista) {
                maxX = Math.max(maxX, outra.ponto.x);
                maxZ = Math.max(maxZ, outra.ponto.z);
            }
            if (posicao.z > maxZ - 170 || posicao.x > maxX - 170) continue;
        }
        quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), aleatorio() * Math.PI);
        matriz.compose(
            new THREE.Vector3(posicao.x, alturaTerreno(posicao.x, posicao.z) + altura / 2, posicao.z),
            quaternion,
            new THREE.Vector3(largura, altura, largura)
        );
        predios.setMatrixAt(colocados, matriz);
        colocados++;
    }
    predios.count = colocados;
    grupoCenario.add(predios);
}

/* Mônaco é cidade à beira-mar: o mar fica ao sul e a leste do
   circuito (fora do traçado), com a marina cheia de barcos e
   iates perto da reta principal e da saída do túnel, como em
   Monte Carlo. Antes o cenário era de praia com pinheiros e
   chão cinza, e parecia um deserto. */
function criarMarMonaco() {
    if (PISTAS[pistaAtualIndice].cenario !== 'monaco') return;
    let maxX = -Infinity;
    let maxZ = -Infinity;
    let minX = Infinity;
    for (const amostra of amostrasPista) {
        maxX = Math.max(maxX, amostra.ponto.x);
        maxZ = Math.max(maxZ, amostra.ponto.z);
        minX = Math.min(minX, amostra.ponto.x);
    }
    const materialMar = new THREE.MeshStandardMaterial({
        color: 0x1a6fae, roughness: 0.25, metalness: 0.35
    });
    // Mar ao sul (atrás da reta principal) e a leste, sempre
    // fora do traçado: começa depois da borda da pista.
    for (const faixa of [
        { x: (minX + maxX) / 2, z: maxZ + 340, largura: 2600, profundidade: 640 },
        { x: maxX + 340, z: maxZ - 300, largura: 640, profundidade: 2600 }
    ]) {
        const mar = new THREE.Mesh(
            new THREE.PlaneGeometry(faixa.largura, faixa.profundidade), materialMar);
        mar.rotation.x = -Math.PI / 2;
        mar.position.set(faixa.x, -0.55, faixa.z);
        grupoCenario.add(mar);
    }
    // Cais da marina ao longo da reta principal
    const materialCais = new THREE.MeshStandardMaterial({ color: 0xb9c0c4, roughness: 0.9 });
    const cais = new THREE.Mesh(new THREE.BoxGeometry(1500, 3, 26), materialCais);
    cais.position.set((minX + maxX) / 2, -0.2, maxZ + 34);
    grupoCenario.add(cais);

    // Barcos e iates ancorados: casco branco, cabine e mastro
    const materialCasco = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.45 });
    const materialCabine = new THREE.MeshStandardMaterial({ color: 0x2c5f8a, roughness: 0.3, metalness: 0.4 });
    const materialMastro = new THREE.MeshStandardMaterial({ color: 0x8d99a5, roughness: 0.5, metalness: 0.6 });
    let semente = 24681357;
    const aleatorio = () => {
        semente = (semente * 1103515245 + 12345) % 2147483648;
        return semente / 2147483648;
    };
    for (let i = 0; i < 46; i++) {
        const barco = new THREE.Group();
        const comprimento = 24 + aleatorio() * 38;
        const larguraBarco = 6.5 + aleatorio() * 4.5;
        const casco = new THREE.Mesh(
            new THREE.BoxGeometry(larguraBarco, 2.6, comprimento), materialCasco);
        casco.position.y = 1.1;
        barco.add(casco);
        const proa = new THREE.Mesh(
            new THREE.ConeGeometry(larguraBarco / 2, comprimento * 0.34, 4), materialCasco);
        proa.rotation.x = Math.PI / 2;
        proa.rotation.y = Math.PI / 4;
        proa.scale.y = 1;
        proa.position.set(0, 1.1, comprimento * 0.66);
        barco.add(proa);
        const cabine = new THREE.Mesh(
            new THREE.BoxGeometry(larguraBarco * 0.78, 4.6, comprimento * 0.42), materialCabine);
        cabine.position.set(0, 4.4, -comprimento * 0.08);
        barco.add(cabine);
        const conves = new THREE.Mesh(
            new THREE.BoxGeometry(larguraBarco * 0.62, 2.2, comprimento * 0.3), materialCasco);
        conves.position.set(0, 7.6, -comprimento * 0.12);
        barco.add(conves);
        if (aleatorio() < 0.55) {
            const mastro = new THREE.Mesh(
                new THREE.CylinderGeometry(0.22, 0.3, 24 + aleatorio() * 12, 6), materialMastro);
            mastro.position.set(0, 14, comprimento * 0.18);
            barco.add(mastro);
        }
        // Fileiras da marina ao sul, alguns a leste
        if (i < 34) {
            barco.position.set(
                minX + 40 + aleatorio() * (maxX - minX - 20),
                -0.35, maxZ + 48 + aleatorio() * 170);
            barco.rotation.y = (aleatorio() - 0.5) * 0.7;
        } else {
            barco.position.set(
                maxX + 48 + aleatorio() * 170,
                -0.35, maxZ - 60 - aleatorio() * 700);
            barco.rotation.y = Math.PI / 2 + (aleatorio() - 0.5) * 0.7;
        }
        grupoCenario.add(barco);
    }
}

function criarMontanhas() {
    const pista = PISTAS[pistaAtualIndice];
    const temMontanha = pista.cenario === 'montanhas' ||
        pista.nome.startsWith('Canadá') || pista.nome.startsWith('Brasil');
    if (!temMontanha) return;
    const comGelo = pista.nome.startsWith('Canadá') ||
        pista.nome.startsWith('Áustria') || pista.nome.startsWith('Bélgica');
    const materialMontanha = new THREE.MeshStandardMaterial({ color: 0x5d7488, roughness: 1, flatShading: true });
    const materialGelo = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, flatShading: true });
    const centro = centroPista;
    for (let i = 0; i < 16; i++) {
        const angulo = (i / 16) * Math.PI * 2 + (i % 3) * 0.12;
        const distancia = centroPista.raio + 950 + (i % 4) * 240;
        const altura = 190 + (i % 5) * 48;
        const raio = 270 + (i % 3) * 90;
        const x = centro.x + Math.cos(angulo) * distancia;
        const z = centro.z + Math.sin(angulo) * distancia;
        const montanha = new THREE.Mesh(new THREE.ConeGeometry(raio, altura, 7), materialMontanha);
        montanha.position.set(x, altura / 2 - 14, z);
        montanha.rotation.y = i * 0.7;
        grupoCenario.add(montanha);
        if (comGelo) {
            const gelo = new THREE.Mesh(new THREE.ConeGeometry(raio * 0.34, altura * 0.34, 7), materialGelo);
            gelo.position.set(x, altura - altura * 0.17 - 14, z);
            gelo.rotation.y = i * 0.7;
            grupoCenario.add(gelo);
        }
    }
}

function criarArquibancadasEPit() {
    const textura = criarTexturaArquibancada();
    const materialTorcida = new THREE.MeshStandardMaterial({ map: textura, roughness: 0.9 });
    const materialEstrutura = new THREE.MeshStandardMaterial({ color: 0x8d99a5, roughness: 0.8 });
    const materialTelhado = new THREE.MeshStandardMaterial({ color: 0x24425f, roughness: 0.7 });

    function arquibancada(distancia, lado) {
        const amostra = amostraEm(distancia);
        const grupo = new THREE.Group();
        const base = new THREE.Mesh(new THREE.BoxGeometry(64, 10, 16), materialEstrutura);
        base.position.y = 5;
        base.castShadow = true;
        base.receiveShadow = true;
        grupo.add(base);
        const torcida = new THREE.Mesh(new THREE.PlaneGeometry(62, 8.6), materialTorcida);
        torcida.position.set(0, 5.6, lado > 0 ? -8.06 : 8.06);
        if (lado > 0) torcida.rotation.y = Math.PI;
        grupo.add(torcida);
        const telhado = new THREE.Mesh(new THREE.BoxGeometry(68, 0.7, 20), materialTelhado);
        telhado.position.y = 11.4;
        telhado.castShadow = true;
        grupo.add(telhado);
        const posicao = amostra.ponto.clone().addScaledVector(amostra.normal, lado * 82);
        if (!posicaoLivre(posicao.x, posicao.z, 60)) return;
        grupo.position.set(posicao.x, alturaTerreno(posicao.x, posicao.z), posicao.z);
        grupo.rotation.y = Math.atan2(amostra.tangente.x, amostra.tangente.z) + Math.PI / 2;
        grupoCenario.add(grupo);
    }
    // Perto da chegada não vai arquibancada: naquele ponto o outro
    // trecho da pista passa logo atrás e a ponta caía no meio dela.
    arquibancada(150, 1);
    arquibancada(comprimentoPista * 0.46, -1);

    // Prédio dos boxes ao longo da reta principal, curto e afastado:
    // a ponta dele não entra na pista nem na área de escape
    const amostra = amostraEm(comprimentoPista - 30);
    const predio = new THREE.Mesh(
        new THREE.BoxGeometry(110, 13, 20),
        new THREE.MeshStandardMaterial({ color: 0xd8dee5, roughness: 0.75 })
    );
    const posicao = amostra.ponto.clone().addScaledVector(amostra.normal, -115);
    if (!posicaoLivre(posicao.x, posicao.z, 78)) return;
    predio.position.set(posicao.x, alturaTerreno(posicao.x, posicao.z) + 6.5, posicao.z);
    predio.rotation.y = Math.atan2(amostra.tangente.x, amostra.tangente.z) + Math.PI / 2;
    predio.castShadow = true;
    predio.receiveShadow = true;
    grupoCenario.add(predio);
    // Faixa de vidro do prédio dos boxes, virada para a pista
    const vidro = new THREE.Mesh(
        new THREE.PlaneGeometry(106, 4.2),
        new THREE.MeshStandardMaterial({ color: 0x2c5f8a, roughness: 0.18, metalness: 0.55 })
    );
    const posicaoVidro = posicao.clone().addScaledVector(amostra.normal, 10.15);
    vidro.position.set(posicaoVidro.x, predio.position.y + 2.2, posicaoVidro.z);
    vidro.rotation.y = Math.atan2(amostra.normal.x, amostra.normal.z);
    grupoCenario.add(vidro);
}

function criarPorticoLargada() {
    const amostra = amostraEm(6);
    const grupo = new THREE.Group();
    const materialPilar = new THREE.MeshStandardMaterial({ color: 0x39434e, roughness: 0.55, metalness: 0.5 });
    for (const lado of [-1, 1]) {
        const pilar = new THREE.Mesh(new THREE.BoxGeometry(0.8, 8.6, 0.8), materialPilar);
        pilar.position.set(lado * (DISTANCIA_PAREDE + 0.9), 4.3, 0);
        pilar.castShadow = true;
        grupo.add(pilar);
    }
    const viga = new THREE.Mesh(new THREE.BoxGeometry(DISTANCIA_PAREDE * 2 + 2.6, 1.9, 0.7), materialPilar);
    viga.position.y = 8.2;
    viga.castShadow = true;
    grupo.add(viga);
    const faixa = new THREE.Mesh(
        new THREE.PlaneGeometry(DISTANCIA_PAREDE * 2 + 2.4, 1.75),
        new THREE.MeshStandardMaterial({ map: criarTexturaFaixaLargada(), roughness: 0.7 })
    );
    faixa.position.set(0, 8.2, 0.38);
    grupo.add(faixa);
    const faixaVerso = faixa.clone();
    faixaVerso.position.z = -0.38;
    faixaVerso.rotation.y = Math.PI;
    grupo.add(faixaVerso);
    // Luzes de largada embaixo da viga
    for (let i = 0; i < 5; i++) {
        const luz = new THREE.Mesh(
            new THREE.SphereGeometry(0.3, 14, 12),
            new THREE.MeshStandardMaterial({ color: 0x330000, emissive: 0xff2211, emissiveIntensity: 0.85 })
        );
        luz.position.set(-2.4 + i * 1.2, 6.9, 0.3);
        grupo.add(luz);
    }
    grupo.position.copy(amostra.ponto);
    grupo.rotation.y = Math.atan2(amostra.tangente.x, amostra.tangente.z);
    grupoCenario.add(grupo);
}

function criarNuvens() {
    if (PISTAS[pistaAtualIndice].noite) return;
    const material = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.82
    });
    let semente = 987654;
    const aleatorio = () => {
        semente = (semente * 1103515245 + 12345) % 2147483648;
        return semente / 2147483648;
    };
    for (let i = 0; i < 26; i++) {
        const nuvem = new THREE.Group();
        const bolhas = 3 + Math.floor(aleatorio() * 3);
        for (let b = 0; b < bolhas; b++) {
            const esfera = new THREE.Mesh(new THREE.SphereGeometry(16 + aleatorio() * 22, 12, 10), material);
            esfera.position.set(b * 24 - bolhas * 11, aleatorio() * 7, (aleatorio() - 0.5) * 18);
            esfera.scale.y = 0.42;
            nuvem.add(esfera);
        }
        nuvem.position.set(
            centroPista.x + (aleatorio() - 0.5) * (centroPista.raio * 2 + 900),
            240 + aleatorio() * 130,
            centroPista.z + (aleatorio() - 0.5) * (centroPista.raio * 2 + 900)
        );
        grupoCenario.add(nuvem);
    }
}

/* Túnel onde o circuito original tem: o de Mônaco, longo e
   iluminado por dentro, com as luzes passando no teto, e o
   viaduto de Miami. A boca do túnel é um arco de concreto e
   por cima vai a montanha, sem encostar em outro trecho. */
function criarTunel() {
    const pista = PISTAS[pistaAtualIndice];
    if (!pista.tunel) return;
    const inicio = pista.tunel.inicio * comprimentoPista;
    const fim = pista.tunel.fim * comprimentoPista;
    const passo = 9;
    const pontosArco = 13;
    const raio = 15.5;
    const alturaArco = 9.5;
    const vertices = [];
    const indices = [];
    let fileiras = 0;
    for (let d = inicio; d <= fim; d += passo) {
        const amostra = amostraFisicaEm(d);
        for (let i = 0; i < pontosArco; i++) {
            const angulo = (i / (pontosArco - 1)) * Math.PI;
            const lateral = Math.cos(angulo) * raio;
            const altura = Math.sin(angulo) * alturaArco;
            const posicao = amostra.ponto.clone()
                .addScaledVector(amostra.normal, lateral);
            vertices.push(posicao.x, amostra.ponto.y + altura, posicao.z);
        }
        if (fileiras > 0) {
            const base = (fileiras - 1) * pontosArco;
            for (let i = 0; i < pontosArco - 1; i++) {
                indices.push(base + i, base + i + pontosArco, base + i + 1);
                indices.push(base + i + 1, base + i + pontosArco, base + i + pontosArco + 1);
            }
        }
        fileiras++;
    }
    const geometria = new THREE.BufferGeometry();
    geometria.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometria.setIndex(indices);
    geometria.computeVertexNormals();
    const tunel = new THREE.Mesh(geometria, new THREE.MeshStandardMaterial({
        color: 0x8d9299,
        roughness: 0.95,
        side: THREE.DoubleSide
    }));
    tunel.receiveShadow = true;
    grupoCenario.add(tunel);

    // Luzes do teto do túnel, passando uma atrás da outra
    const totalLuzes = Math.floor((fim - inicio) / 22);
    const luzes = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1.6, 0.14, 0.5),
        new THREE.MeshStandardMaterial({
            color: 0x332200, emissive: 0xffd98a, emissiveIntensity: 2.4
        }),
        Math.max(1, totalLuzes)
    );
    const matriz = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    for (let i = 0; i < totalLuzes; i++) {
        const amostra = amostraFisicaEm(inicio + 11 + i * 22);
        quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0),
            Math.atan2(amostra.tangente.x, amostra.tangente.z));
        matriz.compose(
            new THREE.Vector3(amostra.ponto.x, amostra.ponto.y + alturaArco - 0.35, amostra.ponto.z),
            quaternion,
            new THREE.Vector3(1, 1, 1)
        );
        luzes.setMatrixAt(i, matriz);
    }
    luzes.count = totalLuzes;
    grupoCenario.add(luzes);

    // Bocas do túnel e a montanha por cima
    const materialBoca = new THREE.MeshStandardMaterial({ color: 0x6d747c, roughness: 0.9 });
    const materialMontanhaTunel = new THREE.MeshStandardMaterial({
        color: pista.nome.startsWith('Mônaco') ? 0x7a7f72 : 0x8d99a5,
        roughness: 1,
        flatShading: true
    });
    for (const d of [inicio, fim]) {
        const amostra = amostraFisicaEm(d);
        const boca = new THREE.Mesh(
            new THREE.TorusGeometry(raio * 0.82, 1.5, 8, 20, Math.PI), materialBoca);
        boca.position.set(amostra.ponto.x, amostra.ponto.y + 0.4, amostra.ponto.z);
        boca.scale.y = alturaArco / (raio * 0.82);
        boca.rotation.y = Math.atan2(amostra.tangente.x, amostra.tangente.z);
        boca.castShadow = true;
        grupoCenario.add(boca);
    }
    // Pedras dos lados das bocas do túnel, fora da pista:
    // por cima do túnel não vai nada, para a montanha não
    // aparecer dentro dele nas curvas
    for (const d of [inicio - 6, fim + 6]) {
        const amostra = amostraFisicaEm(d);
        for (const lado of [-1, 1]) {
            const posicao = amostra.ponto.clone()
                .addScaledVector(amostra.normal, lado * 27);
            const pedra = new THREE.Mesh(
                new THREE.SphereGeometry(17, 10, 8), materialMontanhaTunel);
            pedra.position.set(posicao.x, amostra.ponto.y + 3, posicao.z);
            pedra.scale.set(1.1, 0.75, 1.1);
            pedra.castShadow = true;
            grupoCenario.add(pedra);
        }
    }
}

/* Ponte sobre a pista onde o original tem: a Anderson de
   Singapura e o hotel sobre a pista em Abu Dhabi. O oito de
   Suzuka é o viaduto próprio, logo abaixo. */
function criarPonte() {
    const pista = PISTAS[pistaAtualIndice];
    if (!pista.ponte) return;
    const meio = ((pista.ponte.inicio + pista.ponte.fim) / 2) * comprimentoPista;
    const amostra = amostraFisicaEm(meio);
    const grupo = new THREE.Group();
    const ehHotel = pista.nome.startsWith('Abu Dhabi');
    const material = new THREE.MeshStandardMaterial({
        color: ehHotel ? 0xd8cfc0 : 0x7d8894,
        roughness: 0.8
    });
    const alturaLivre = 10.5;
    const tabuleiro = new THREE.Mesh(
        new THREE.BoxGeometry(58, ehHotel ? 13 : 2.2, ehHotel ? 30 : 15), material);
    tabuleiro.position.y = alturaLivre + (ehHotel ? 6.5 : 1.1);
    tabuleiro.castShadow = true;
    grupo.add(tabuleiro);
    if (ehHotel) {
        const vidro = new THREE.Mesh(
            new THREE.BoxGeometry(58.4, 8, 30.4),
            new THREE.MeshStandardMaterial({
                color: 0x2c5f8a, roughness: 0.2, metalness: 0.5,
                emissive: 0x223a55, emissiveIntensity: 0.7
            }));
        vidro.position.y = alturaLivre + 7;
        grupo.add(vidro);
    }
    for (const lado of [-1, 1]) {
        const pilar = new THREE.Mesh(
            new THREE.BoxGeometry(3.2, alturaLivre + 2, 12), material);
        pilar.position.set(lado * 24, (alturaLivre + 2) / 2 - 1, 0);
        pilar.castShadow = true;
        grupo.add(pilar);
    }
    grupo.position.copy(amostra.ponto);
    grupo.rotation.y = Math.atan2(amostra.tangente.x, amostra.tangente.z) + Math.PI / 2;
    grupoCenario.add(grupo);
}

/* O oito de Suzuka: a ida passa por dentro, num túnel curto
   de concreto, e a volta passa por cima, pelo viaduto. O
   relevo da pista já põe a volta uns 8 m acima da ida no
   cruzamento; aqui entram as paredes e o teto do túnel na
   ida, e as vigas de borda, as travessas e os pilares do
   viaduto na volta. Nada fica no meio de nenhum dos dois
   asfaltos: as paredes do túnel ficam fora do guard-rail da
   ida e os pilares, fora da pista da ida. */
function criarViadutoDoOito() {
    const pista = PISTAS[pistaAtualIndice];
    if (!pista.viaduto) return;
    const distanciaIda = pista.viaduto.ida * comprimentoPista;
    const distanciaVolta = pista.viaduto.volta * comprimentoPista;
    const ida = amostraFisicaEm(distanciaIda);
    const volta = amostraFisicaEm(distanciaVolta);
    // Altura entre os dois asfaltos no cruzamento e o teto do
    // túnel, um fio abaixo do asfalto de cima
    const alturaEntre = volta.ponto.y - ida.ponto.y;
    const tetoTunel = alturaEntre - 1.85;
    const materialConcreto = new THREE.MeshStandardMaterial({
        color: 0x8d9299, roughness: 0.95
    });
    const materialParede = new THREE.MeshStandardMaterial({
        color: 0x6d747c, roughness: 0.95
    });
    const materialViga = new THREE.MeshStandardMaterial({
        color: 0x7d8894, roughness: 0.85
    });

    // Túnel da ida: paredes dos dois lados, teto, bocas com
    // pórtico de concreto e luzes no teto, como o de Mônaco
    const grupoTunel = new THREE.Group();
    const comprimentoTunel = 78;
    for (const lado of [-1, 1]) {
        const parede = new THREE.Mesh(
            new THREE.BoxGeometry(1.4, tetoTunel + 0.6, comprimentoTunel),
            materialParede);
        parede.position.set(lado * 19.6, (tetoTunel - 0.6) / 2, 0);
        parede.castShadow = true;
        parede.receiveShadow = true;
        grupoTunel.add(parede);
        // Faixa escura na parede, na altura do guard-rail
        const faixa = new THREE.Mesh(
            new THREE.BoxGeometry(0.16, 0.55, comprimentoTunel),
            new THREE.MeshStandardMaterial({ color: 0x2e343b, roughness: 0.9 }));
        faixa.position.set(lado * 18.82, 1.05, 0);
        grupoTunel.add(faixa);
    }
    const teto = new THREE.Mesh(
        new THREE.BoxGeometry(40.6, 1.6, comprimentoTunel), materialConcreto);
    teto.position.y = tetoTunel + 0.8;
    teto.castShadow = true;
    teto.receiveShadow = true;
    grupoTunel.add(teto);
    for (const ponta of [-1, 1]) {
        const vigaBoca = new THREE.Mesh(
            new THREE.BoxGeometry(41.6, 2, 2), materialConcreto);
        vigaBoca.position.set(0, tetoTunel + 0.75, ponta * (comprimentoTunel / 2));
        vigaBoca.castShadow = true;
        grupoTunel.add(vigaBoca);
        for (const lado of [-1, 1]) {
            const pilarBoca = new THREE.Mesh(
                new THREE.BoxGeometry(2.4, tetoTunel + 1.6, 2), materialConcreto);
            pilarBoca.position.set(lado * 19.6,
                (tetoTunel + 1.6) / 2 - 0.6, ponta * (comprimentoTunel / 2));
            pilarBoca.castShadow = true;
            grupoTunel.add(pilarBoca);
        }
    }
    const materialLuzTunel = new THREE.MeshStandardMaterial({
        color: 0x332200, emissive: 0xffd98a, emissiveIntensity: 2.4
    });
    for (let i = -2; i <= 2; i++) {
        const luz = new THREE.Mesh(
            new THREE.BoxGeometry(2.2, 0.12, 0.6), materialLuzTunel);
        luz.position.set(0, tetoTunel - 0.08, i * 15);
        grupoTunel.add(luz);
    }
    grupoTunel.position.copy(ida.ponto);
    grupoTunel.rotation.y = Math.atan2(ida.tangente.x, ida.tangente.z);
    grupoCenario.add(grupoTunel);

    // Viaduto da volta: vigas de borda acompanhando a pista de
    // cima dos dois lados, travessas e pilares fora da ida
    for (const lado of [-1, 1]) {
        for (let deslocamento = -84; deslocamento < 84; deslocamento += 14) {
            const amostra = amostraFisicaEm(distanciaVolta + deslocamento + 7);
            const posicao = amostra.ponto.clone()
                .addScaledVector(amostra.normal, lado * 28.6);
            const viga = new THREE.Mesh(
                new THREE.BoxGeometry(1.8, 1.6, 14.6), materialViga);
            viga.position.set(posicao.x, amostra.ponto.y - 0.9, posicao.z);
            viga.rotation.y = Math.atan2(amostra.tangente.x, amostra.tangente.z);
            viga.castShadow = true;
            grupoCenario.add(viga);
        }
    }
    for (const deslocamento of [-92, -52, 52, 92]) {
        const amostra = amostraFisicaEm(distanciaVolta + deslocamento);
        const travessa = new THREE.Mesh(
            new THREE.BoxGeometry(20, 1.4, 2.2), materialViga);
        travessa.position.set(amostra.ponto.x, amostra.ponto.y - 1.55, amostra.ponto.z);
        travessa.rotation.y = Math.atan2(amostra.tangente.x, amostra.tangente.z);
        travessa.castShadow = true;
        grupoCenario.add(travessa);
        for (const lado of [-1, 1]) {
            const posicao = amostra.ponto.clone()
                .addScaledVector(amostra.normal, lado * 8.5);
            const topoPilar = amostra.ponto.y - 1.7;
            const basePilar = ida.ponto.y - 1.2;
            const pilar = new THREE.Mesh(
                new THREE.BoxGeometry(2.6, topoPilar - basePilar, 2.6),
                materialConcreto);
            pilar.position.set(posicao.x, (topoPilar + basePilar) / 2, posicao.z);
            pilar.rotation.y = Math.atan2(amostra.tangente.x, amostra.tangente.z);
            pilar.castShadow = true;
            grupoCenario.add(pilar);
        }
    }
}

/* Holofotes nas pistas de noite: postes com luz acesa dos
   dois lados, como em Singapura, Las Vegas e Lusail. */
function criarHolofotes() {
    if (!PISTAS[pistaAtualIndice].noite) return;
    const total = 90;
    const postes = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.22, 0.3, 17, 6),
        new THREE.MeshStandardMaterial({ color: 0x39434e, roughness: 0.6, metalness: 0.5 }),
        total
    );
    const lampadas = new THREE.InstancedMesh(
        new THREE.BoxGeometry(2.6, 0.7, 0.5),
        new THREE.MeshStandardMaterial({
            color: 0x333322, emissive: 0xfff2cc, emissiveIntensity: 3
        }),
        total
    );
    const matriz = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    for (let i = 0; i < total; i++) {
        const distancia = (i / total) * comprimentoPista;
        const amostra = amostraEm(distancia);
        const lado = i % 2 === 0 ? -1 : 1;
        const posicao = amostra.ponto.clone()
            .addScaledVector(amostra.normal, lado * (DISTANCIA_PAREDE + 5));
        matriz.compose(
            new THREE.Vector3(posicao.x, amostra.ponto.y + 8.5, posicao.z),
            new THREE.Quaternion(),
            new THREE.Vector3(1, 1, 1)
        );
        postes.setMatrixAt(i, matriz);
        quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0),
            Math.atan2(amostra.tangente.x, amostra.tangente.z));
        matriz.compose(
            new THREE.Vector3(posicao.x, amostra.ponto.y + 17.2, posicao.z),
            quaternion,
            new THREE.Vector3(1, 1, 1)
        );
        lampadas.setMatrixAt(i, matriz);
    }
    grupoCenario.add(postes);
    grupoCenario.add(lampadas);
}

/* Monta o cenário da pista escolhida, tirando o da anterior:
   céu, neblina e luz do lugar (noite com holofotes, entardecer
   em Abu Dhabi), terreno, asfalto, vegetação, prédios,
   montanhas, arquibancadas, pórtico, túnel e ponte. */
function criarCenarioPista() {
    const pista = PISTAS[pistaAtualIndice];
    if (grupoCenario) {
        cena.remove(grupoCenario);
        grupoCenario.traverse((objeto) => {
            if (objeto.geometry) objeto.geometry.dispose();
            if (objeto.material) {
                const materiais = Array.isArray(objeto.material)
                    ? objeto.material : [objeto.material];
                materiais.forEach((material) => {
                    if (material.map) material.map.dispose();
                    material.dispose();
                });
            }
        });
    }
    grupoCenario = new THREE.Group();
    cena.add(grupoCenario);
    criarCurvaPista();
    criarMapaPista();

    cena.background = new THREE.Color(pista.ceu[0]);
    cena.fog = new THREE.Fog(new THREE.Color(pista.ceu[1]),
        pista.noite ? 420 : 620, pista.noite ? 2100 : 3200);
    if (pista.noite) {
        luzAmbiente.intensity = 0.55;
        sol.intensity = 0.85;
        sol.color.set(0xbfd4ff);
    } else if (pista.entardecer) {
        luzAmbiente.intensity = 0.8;
        sol.intensity = 2.0;
        sol.color.set(0xffc98a);
    } else {
        luzAmbiente.intensity = 0.95;
        sol.intensity = 2.5;
        sol.color.set(0xfff2d8);
    }

    criarTerreno();
    criarFaixaDeGrama();
    criarAsfalto();
    criarGuardRails();
    criarVegetacao();
    criarPredios();
    criarMarMonaco();
    criarMontanhas();
    criarArquibancadasEPit();
    criarPorticoLargada();
    criarTunel();
    criarPonte();
    criarViadutoDoOito();
    criarHolofotes();
    criarNuvens();
}

// ---------- Carros de Fórmula 1 em 3D ----------

function materialCarro(cor) {
    return new THREE.MeshStandardMaterial({
        color: cor,
        roughness: 0.32,
        metalness: 0.25
    });
}

function criarPneu(raio, largura, corAro) {
    const grupo = new THREE.Group();
    const pneu = new THREE.Mesh(
        new THREE.CylinderGeometry(raio, raio, largura, 26),
        new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.95 })
    );
    pneu.rotation.z = Math.PI / 2;
    pneu.castShadow = true;
    grupo.add(pneu);
    const aro = new THREE.Mesh(
        new THREE.CylinderGeometry(raio * 0.52, raio * 0.52, largura + 0.02, 18),
        new THREE.MeshStandardMaterial({ color: corAro, roughness: 0.4, metalness: 0.4 })
    );
    aro.rotation.z = Math.PI / 2;
    grupo.add(aro);
    // Raios do aro e uma faixa colorida no pneu: sem eles a roda
    // girando parece parada, porque o pneu liso não mostra o giro
    const materialRaio = new THREE.MeshStandardMaterial({
        color: 0x2b2f36, roughness: 0.45, metalness: 0.5
    });
    for (let i = 0; i < 3; i++) {
        const raioAro = new THREE.Mesh(
            new THREE.BoxGeometry(largura + 0.04, raio * 1.02, raio * 0.2),
            materialRaio
        );
        raioAro.rotation.x = i * Math.PI / 3;
        grupo.add(raioAro);
    }
    const faixa = new THREE.Mesh(
        new THREE.BoxGeometry(largura + 0.015, raio * 0.3, raio * 0.34),
        new THREE.MeshStandardMaterial({ color: corAro, roughness: 0.6 })
    );
    faixa.position.y = raio * 0.88;
    grupo.add(faixa);
    return grupo;
}

// Carro completo dos adversários (visto por trás e de lado)
function criarCarroF1(equipe) {
    const carro = new THREE.Group();
    const corPrincipal = materialCarro(equipe.cor);
    const corDetalhe = materialCarro(equipe.cor2);
    const preto = new THREE.MeshStandardMaterial({ color: 0x16191e, roughness: 0.7 });

    function caixa(largura, altura, comprimento, material, x, y, z) {
        const peca = new THREE.Mesh(new THREE.BoxGeometry(largura, altura, comprimento), material);
        peca.position.set(x, y, z);
        peca.castShadow = true;
        carro.add(peca);
        return peca;
    }

    caixa(1.9, 0.1, 5.3, preto, 0, 0.14, 0);                    // assoalho
    caixa(0.62, 0.42, 2.5, corPrincipal, 0, 0.48, -0.5);       // monocoque
    caixa(0.34, 0.3, 1.9, corPrincipal, 0, 0.42, 1.75);        // bico
    caixa(2.0, 0.09, 0.55, corDetalhe, 0, 0.16, 2.62);         // asa dianteira
    caixa(0.55, 0.5, 1.7, corPrincipal, -0.58, 0.42, -0.75);   // sidepod esquerdo
    caixa(0.55, 0.5, 1.7, corPrincipal, 0.58, 0.42, -0.75);    // sidepod direito
    caixa(0.4, 0.62, 1.9, corPrincipal, 0, 0.78, -1.35);       // capa do motor
    caixa(0.06, 0.55, 1.5, corDetalhe, 0, 1.02, -1.7);         // barbatana
    caixa(0.16, 0.75, 0.5, preto, 0, 0.75, -2.45);             // suporte da asa traseira
    caixa(1.05, 0.1, 0.5, corDetalhe, 0, 1.12, -2.5);          // asa traseira
    caixa(0.07, 0.55, 0.62, corPrincipal, -0.52, 0.92, -2.5);  // lateral da asa
    caixa(0.07, 0.55, 0.62, corPrincipal, 0.52, 0.92, -2.5);

    // Luz vermelha de chuva atrás
    const luzChuva = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.3, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x330000, emissive: 0xff1111, emissiveIntensity: 1.4 })
    );
    luzChuva.position.set(0, 0.62, -2.68);
    carro.add(luzChuva);

    // Halo e capacete do piloto: braços curvos dos lados até o pilar central
    for (const lado of [-1, 1]) {
        const caminho = new THREE.CatmullRomCurve3([
            new THREE.Vector3(lado * 0.34, 0.92, -0.62),
            new THREE.Vector3(lado * 0.46, 0.98, -0.1),
            new THREE.Vector3(lado * 0.32, 0.94, 0.38),
            new THREE.Vector3(0, 0.84, 0.68)
        ]);
        const bracoHalo = new THREE.Mesh(new THREE.TubeGeometry(caminho, 16, 0.045, 8), preto);
        bracoHalo.castShadow = true;
        carro.add(bracoHalo);
    }
    const pilar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.5, 8), preto);
    pilar.position.set(0, 0.62, 0.78);
    pilar.rotation.x = 0.45;
    carro.add(pilar);
    const capacete = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 18, 14),
        materialCarro(equipe.cor2)
    );
    capacete.position.set(0, 0.82, -0.42);
    capacete.castShadow = true;
    carro.add(capacete);

    // Rodas
    const rodas = [];
    const posicoesRodas = [
        [-0.92, 0.36, 1.85, 0.36, 0.42],
        [0.92, 0.36, 1.85, 0.36, 0.42],
        [-0.92, 0.4, -1.85, 0.4, 0.48],
        [0.92, 0.4, -1.85, 0.4, 0.48]
    ];
    for (const [x, y, z, raio, largura] of posicoesRodas) {
        const roda = criarPneu(raio, largura, equipe.cor2);
        roda.position.set(x, y, z);
        carro.add(roda);
        rodas.push(roda);
    }
    carro.userData.rodas = rodas;
    return carro;
}

// Cockpit do jogador: só o cockpit e a frente, igual ao F1 Cockpit
// atual - carenagem dos lados, halo em volta da cabeça, volante
// retangular com luvas, retrovisores, bico e asa dianteira.
// Nada de bastão: o pilar do halo é fino e a carenagem enche a tela.
function criarCockpit() {
    grupoCockpit = new THREE.Group();
    retrovisores = [];
    const equipe = EQUIPES[equipeJogadorIndice];
    const corPrincipal = materialCarro(equipe.cor);
    const corDetalhe = materialCarro(equipe.cor2);
    const preto = new THREE.MeshStandardMaterial({ color: 0x16191e, roughness: 0.65 });
    const carbono = new THREE.MeshStandardMaterial({ color: 0x22262c, roughness: 0.5, metalness: 0.3 });

    function caixa(largura, altura, comprimento, material, x, y, z, rotX, rotY) {
        const peca = new THREE.Mesh(new THREE.BoxGeometry(largura, altura, comprimento), material);
        peca.position.set(x, y, z);
        if (rotX) peca.rotation.x = rotX;
        if (rotY) peca.rotation.y = rotY;
        peca.castShadow = true;
        grupoCockpit.add(peca);
        return peca;
    }
    function tubo(pontos, raio, material) {
        const caminho = new THREE.CatmullRomCurve3(
            pontos.map((pt) => new THREE.Vector3(pt[0], pt[1], pt[2]))
        );
        const peca = new THREE.Mesh(new THREE.TubeGeometry(caminho, 24, raio, 10), material);
        peca.castShadow = true;
        grupoCockpit.add(peca);
        return peca;
    }

    // Carenagem dos lados do cockpit (ombros do carro), igual ao jogo atual
    for (const lado of [-1, 1]) {
        caixa(0.58, 0.36, 2.0, corPrincipal, lado * 0.55, 0.45, -0.02, 0, lado * -0.07);
        caixa(0.5, 0.1, 1.7, corDetalhe, lado * 0.55, 0.62, -0.02, 0, lado * -0.07);
        // Apoio de cabeça dos lados
        caixa(0.14, 0.3, 0.5, preto, lado * 0.5, 0.98, -0.58);
        // Entrada de ar escura do sidepod, igual ao cockpit atual
        caixa(0.42, 0.24, 0.08, preto, lado * 0.56, 0.5, 0.94, 0, lado * -0.07);
        // Defletor em pé na frente do sidepod
        caixa(0.04, 0.42, 0.5, corDetalhe, lado * 0.78, 0.42, 0.92, 0, lado * 0.22);
        // Retrovisor com haste, na altura dos olhos e virado mais
        // para dentro, para o piloto enxergar quem vem atrás. O
        // vidro não é só um desenho escuro: cada espelho recebe a
        // imagem de uma camerazinha olhando para trás do carro,
        // então os adversários aparecem de verdade no retrovisor.
        tubo([[lado * 0.5, 0.82, 0.3], [lado * 0.64, 0.96, 0.38]], 0.022, preto);
        caixa(0.34, 0.19, 0.06, corPrincipal, lado * 0.76, 1.0, 0.4, 0, lado * 0.42);
        const alvoReflexo = new THREE.WebGLRenderTarget(384, 192, { samples: 2 });
        alvoReflexo.texture.colorSpace = THREE.SRGBColorSpace;
        // Espelho inverte esquerda e direita, igual ao de verdade
        alvoReflexo.texture.wrapS = THREE.RepeatWrapping;
        alvoReflexo.texture.repeat.x = -1;
        const espelho = new THREE.Mesh(
            new THREE.PlaneGeometry(0.29, 0.145),
            new THREE.MeshBasicMaterial({ map: alvoReflexo.texture, toneMapped: false })
        );
        espelho.position.set(lado * 0.746, 1.0, 0.368);
        espelho.rotation.y = Math.PI + lado * 0.42;
        grupoCockpit.add(espelho);
        retrovisores.push({
            lado,
            espelho,
            alvoReflexo,
            cameraReflexo: new THREE.PerspectiveCamera(36, 2, 0.1, 700)
        });
    }

    // Painel/carenagem na frente do volante
    caixa(0.94, 0.24, 0.72, carbono, 0, 0.62, 0.56, -0.16);
    caixa(0.88, 0.06, 0.55, corPrincipal, 0, 0.7, 0.58, -0.16);

    // Bico largo afunilando até a asa, como no jogo atual
    const bico = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.34, 2.0, 14), corPrincipal);
    bico.rotation.x = Math.PI / 2;
    bico.scale.set(1.45, 1, 0.72);
    bico.position.set(0, 0.5, 1.78);
    bico.castShadow = true;
    grupoCockpit.add(bico);
    caixa(0.16, 0.06, 1.9, corDetalhe, 0, 0.65, 1.78, 0.045);

    // Asa dianteira larga, com aba e laterais
    caixa(2.3, 0.07, 0.52, corDetalhe, 0, 0.2, 2.86);
    caixa(2.1, 0.06, 0.34, corPrincipal, 0, 0.34, 2.7, -0.28);
    for (const lado of [-1, 1]) {
        caixa(0.06, 0.34, 0.58, corDetalhe, lado * 1.12, 0.34, 2.84);
    }

    // Rodas dianteiras à vista, como num F1 de verdade: pneu
    // largo dos dois lados do bico, com os braços de suspensão
    // ligando no carro. Elas viram junto com o volante e giram
    // com a velocidade (atualizado em posicionarCarros).
    rodasDianteiras = [];
    for (const lado of [-1, 1]) {
        // Braços de suspensão (triângulos de cima e de baixo)
        tubo([[lado * 0.3, 0.6, 1.6], [lado * 0.76, 0.52, 2.05]], 0.028, preto);
        tubo([[lado * 0.3, 0.6, 2.42], [lado * 0.76, 0.52, 2.05]], 0.028, preto);
        tubo([[lado * 0.32, 0.3, 1.68], [lado * 0.76, 0.28, 2.05]], 0.028, preto);
        tubo([[lado * 0.32, 0.3, 2.36], [lado * 0.76, 0.28, 2.05]], 0.028, preto);
        // Tirante da direção, atrás da roda
        tubo([[lado * 0.34, 0.44, 1.8], [lado * 0.78, 0.42, 1.9]], 0.02, preto);
        // Pivô da direção: a roda vira em volta deste ponto e o
        // pneu gira dentro dele, igual ao carro de verdade
        const pivo = new THREE.Group();
        pivo.position.set(lado * 0.98, 0.38, 2.05);
        const roda = criarPneu(0.38, 0.44, equipe.cor2);
        pivo.add(roda);
        grupoCockpit.add(pivo);
        rodasDianteiras.push({ pivo, roda });
    }

    // Halo em volta da cabeça: braços curvos dos lados convergindo
    // para o pilar central fino na frente, igual ao carro de verdade
    for (const lado of [-1, 1]) {
        tubo([
            [lado * 0.42, 1.14, -0.62],
            [lado * 0.6, 1.2, -0.08],
            [lado * 0.47, 1.16, 0.5],
            [lado * 0.17, 1.07, 0.9],
            [0, 1.03, 1.04]
        ], 0.03, preto);
    }
    tubo([[0, 1.03, 1.04], [0, 0.78, 1.22], [0, 0.58, 1.38]], 0.028, preto);

    // Volante retangular grande, com telinha, botões e luvas
    volante = new THREE.Group();
    const corpoVolante = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.055), carbono);
    volante.add(corpoVolante);
    // Aro retangular do volante
    const aroMaterial = new THREE.MeshStandardMaterial({ color: 0x1c1f24, roughness: 0.55 });
    function pecaVolante(largura, altura, x, y, rotZ) {
        const peca = new THREE.Mesh(new THREE.BoxGeometry(largura, altura, 0.06), aroMaterial);
        peca.position.set(x, y, 0);
        if (rotZ) peca.rotation.z = rotZ;
        volante.add(peca);
        return peca;
    }
    pecaVolante(0.64, 0.09, 0, 0.19);
    // Filete da cor da equipe no topo do aro, igual ao jogo atual
    const filete = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.095, 0.065),
        materialCarro(equipe.cor)
    );
    filete.position.set(0, 0.19, 0);
    volante.add(filete);
    pecaVolante(0.56, 0.08, 0, -0.19);
    // Borboletas de troca de marcha atrás do volante
    for (const lado of [-1, 1]) {
        const borboleta = new THREE.Mesh(
            new THREE.BoxGeometry(0.07, 0.3, 0.025),
            new THREE.MeshStandardMaterial({ color: 0x39424f, roughness: 0.5, metalness: 0.4 })
        );
        borboleta.position.set(lado * 0.3, 0.1, 0.07);
        borboleta.rotation.z = lado * -0.3;
        volante.add(borboleta);
    }
    pecaVolante(0.09, 0.4, -0.31, 0, 0.1);
    pecaVolante(0.09, 0.4, 0.31, 0, -0.1);

    const tela = document.createElement('canvas');
    tela.width = 256;
    tela.height = 144;
    contextoTelaVolante = tela.getContext('2d');
    texturaTelaVolante = new THREE.CanvasTexture(tela);
    texturaTelaVolante.colorSpace = THREE.SRGBColorSpace;
    telaVolante = new THREE.Mesh(
        new THREE.PlaneGeometry(0.36, 0.2),
        new THREE.MeshBasicMaterial({ map: texturaTelaVolante })
    );
    telaVolante.position.z = -0.032;
    telaVolante.rotation.y = Math.PI;
    volante.add(telaVolante);

    const coresBotoes = [0xff3333, 0x33dd66, 0xffcc00, 0x3388ff, 0xff8000, 0xffffff];
    coresBotoes.forEach((cor, i) => {
        const botao = new THREE.Mesh(
            new THREE.CylinderGeometry(0.022, 0.022, 0.02, 12),
            new THREE.MeshStandardMaterial({ color: cor, roughness: 0.4 })
        );
        const lado = i < 3 ? -1 : 1;
        botao.position.set(lado * 0.27, 0.09 - (i % 3) * 0.09, -0.035);
        botao.rotation.x = Math.PI / 2;
        volante.add(botao);
    });

    // Só as mãos com luva segurando as laterais do volante, sem
    // os braços. Ficam dentro do grupo do volante, então giram
    // junto com ele, igual ao piloto virando de verdade.
    for (const lado of [-1, 1]) {
        // Punho da luva
        const punho = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), materialCarro(equipe.cor));
        punho.position.set(lado * 0.355, -0.04, -0.12);
        volante.add(punho);
        // Mão fechada no aro do volante
        const luva = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), materialCarro(equipe.cor));
        luva.position.set(lado * 0.34, -0.01, -0.02);
        luva.scale.set(0.95, 1.4, 1.15);
        luva.castShadow = true;
        volante.add(luva);
        // Polegar por dentro do aro
        const polegar = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), materialCarro(equipe.cor));
        polegar.position.set(lado * 0.27, 0.06, -0.03);
        polegar.scale.set(1, 1.7, 1);
        volante.add(polegar);
    }

    volante.position.set(0, 0.74, 0.28);
    volante.rotation.x = 0.2;
    grupoCockpit.add(volante);

    // Só a parte de cima do capacete do piloto, aparecendo
    // embaixo no meio da tela, sem tampar o painel nem o volante:
    // é a calota do capacete, nas cores da equipe, com a faixa
    // do meio e a beirada escura da viseira.
    const calota = new THREE.Mesh(
        new THREE.SphereGeometry(0.27, 28, 14, 0, Math.PI * 2, 0, 1.0),
        materialCarro(equipe.cor)
    );
    calota.position.set(0, 0.68, -0.34);
    calota.scale.set(0.85, 1, 1);
    calota.castShadow = true;
    grupoCockpit.add(calota);
    for (const phiCentro of [Math.PI / 2, Math.PI * 1.5]) {
        const faixaCapacete = new THREE.Mesh(
            new THREE.SphereGeometry(0.275, 10, 12, phiCentro - 0.17, 0.34, 0, 1.0),
            materialCarro(equipe.cor2)
        );
        faixaCapacete.position.copy(calota.position);
        faixaCapacete.scale.copy(calota.scale);
        grupoCockpit.add(faixaCapacete);
    }
    const beiradaViseira = new THREE.Mesh(
        new THREE.SphereGeometry(0.273, 28, 6, 0, Math.PI * 2, 0.86, 0.14),
        preto
    );
    beiradaViseira.position.copy(calota.position);
    beiradaViseira.scale.copy(calota.scale);
    grupoCockpit.add(beiradaViseira);

    cena.add(grupoCockpit);
}

function desenharTelaVolante(velocidadeKmh, marcha) {
    const ctx = contextoTelaVolante;
    if (!ctx) return;
    ctx.fillStyle = '#0a1420';
    ctx.fillRect(0, 0, 256, 144);
    // Luzes de troca de marcha: enchem dentro de cada marcha
    // e na sexta marcha acendem TODAS, como o Celso pediu
    // (v3.2). Antes era um ciclo de 55 km/h: a 300 km/h só
    // metade das luzes ficava acesa, parecendo painel quebrado.
    let luzesAcesas;
    if (marcha >= 6) {
        luzesAcesas = 12;
    } else {
        const inicioMarcha = TETO_MARCHA_KMH[marcha - 1];
        const fimMarcha = TETO_MARCHA_KMH[marcha];
        const fracaoMarcha = Math.max(0, Math.min(1,
            (velocidadeKmh - inicioMarcha) / (fimMarcha - inicioMarcha)));
        luzesAcesas = Math.min(12, Math.round(2 + fracaoMarcha * 10));
    }
    for (let i = 0; i < 12; i++) {
        ctx.fillStyle = i < luzesAcesas
            ? (i < 5 ? '#2ee66b' : i < 9 ? '#ff2e2e' : '#3b8bff')
            : '#26313d';
        ctx.beginPath();
        ctx.arc(28 + i * 18.2, 20, 7, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 64px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(String(marcha), 128, 96);
    ctx.font = 'bold 30px Arial';
    ctx.fillStyle = '#ffd23f';
    ctx.fillText(velocidadeKmh + ' km/h', 128, 132);
    texturaTelaVolante.needsUpdate = true;
}

// ---------- Montagem da cena ----------

function iniciarCena() {
    cena = new THREE.Scene();
    cena.background = new THREE.Color(0x87bfe8);
    cena.fog = new THREE.Fog(0xa8cdea, 520, 2900);

    camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.08, 4200);

    renderizador = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderizador.setSize(window.innerWidth, window.innerHeight);
    renderizador.setPixelRatio(proporcaoPixels);
    renderizador.shadowMap.enabled = true;
    renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
    renderizador.toneMapping = THREE.ACESFilmicToneMapping;
    renderizador.toneMappingExposure = 1.12;
    renderizador.outputColorSpace = THREE.SRGBColorSpace;
    document.getElementById('tela-jogo').appendChild(renderizador.domElement);

    luzAmbiente = new THREE.HemisphereLight(0xcfe8ff, 0x3d6b35, 0.95);
    cena.add(luzAmbiente);

    sol = new THREE.DirectionalLight(0xfff2d8, 2.5);
    sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048);
    sol.shadow.camera.left = -95;
    sol.shadow.camera.right = 95;
    sol.shadow.camera.top = 95;
    sol.shadow.camera.bottom = -95;
    sol.shadow.camera.near = 10;
    sol.shadow.camera.far = 520;
    sol.shadow.bias = -0.0006;
    cena.add(sol);
    cena.add(sol.target);

    criarCenarioPista();
    criarCockpit();
    criarAdversarios();
    prepararGrade();

    ajustarCampoDeVisao();
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        ajustarCampoDeVisao();
        camera.updateProjectionMatrix();
        renderizador.setSize(window.innerWidth, window.innerHeight);
    });
}

// Em pé o campo de visão abre mais, para o cockpit caber na tela
function ajustarCampoDeVisao() {
    const proporcao = window.innerWidth / window.innerHeight;
    camera.fov = proporcao < 0.8 ? 88 : proporcao < 1.2 ? 76 : 68;
    if (grupoCockpit) grupoCockpit.scale.setScalar(proporcao < 0.8 ? 0.8 : 1);
    camera.updateProjectionMatrix();
}

function nomeExibicaoJogador() {
    return nomeJogador.trim() || 'Você';
}

/* Os 22 pilotos: o jogador ocupa o lugar do primeiro piloto
   da equipe escolhida; os outros 21 são os adversários. */
function listaPilotos() {
    const pilotos = [];
    EQUIPES.forEach((equipe, equipeIndice) => {
        equipe.pilotos.forEach((nome, slot) => {
            pilotos.push({
                id: pilotos.length,
                nome: equipeIndice === equipeJogadorIndice && slot === 0 ? nomeExibicaoJogador() : nome,
                nomeReal: nome,
                equipeIndice,
                slot,
                ehJogador: equipeIndice === equipeJogadorIndice && slot === 0
            });
        });
    });
    return pilotos;
}

function criarAdversarios() {
    for (const adversario of adversarios) cena.remove(adversario.carro);
    adversarios = [];
    const pilotos = listaPilotos().filter((piloto) => !piloto.ehJogador);
    pilotos.forEach((piloto, i) => {
        const equipe = EQUIPES[piloto.equipeIndice];
        const carro = criarCarroF1(equipe);
        // Sombra só no corpo do carro, para 21 carros não pesarem
        carro.traverse((objeto) => {
            if (objeto.isMesh) objeto.castShadow = false;
        });
        cena.add(carro);
        adversarios.push({
            piloto,
            nome: piloto.nome,
            equipe,
            carro,
            distancia: 0,
            distanciaTotal: 0,
            desvio: 0,
            desvioAlvo: 0,
            desvioLargada: 0,
            velocidade: 0,
            // Ritmo próprio entre 285 e 298 km/h: de
            // 5% a 0,7% abaixo dos 300 km/h do jogador
            // nas seis marchas, como o Celso pediu (v3.1)
            velocidadeMaxima: (285 + ((i * 11) % 21) / 20 * 13) / 3.6,
            trocaFaixaEm: 0,
            agressividade: 0.80 + (i % 5) * 0.12,
            faseRitmo: i * 1.37,
            alvoDisputa: null,
            ladoDisputa: 0,
            disputaAte: 0,
            proximaDisputaEm: 0,
            defesaAlvo: 0,
            defesaAte: 0,
            proximaDefesaEm: 0,
            faixaAtual: 0,
            tempoDerrapagem: 0,
            derrapagemLonga: false,
            tetoMarchaDerrapagemAte: 0,
            fatorSubida: 1,
            emContato: false
        });
    });
}

/* Troca o cockpit de equipe, tirando o anterior da cena */
function recriarCockpit() {
    if (grupoCockpit) {
        cena.remove(grupoCockpit);
        grupoCockpit.traverse((objeto) => {
            if (objeto.geometry) objeto.geometry.dispose();
            if (objeto.material) objeto.material.dispose();
        });
        retrovisores.forEach((retrovisor) => retrovisor.alvoReflexo.dispose());
    }
    criarCockpit();
}

/* Grade de largada: 22 carros em fileiras de dois atrás da
   linha, na ordem da classificação (ou do ritmo, na corrida
   avulsa sem qualify). Na largada todos seguram a posição. */
function prepararGrade() {
    const pilotos = listaPilotos();
    if (!gradeOrdem || gradeOrdem.length !== pilotos.length) {
        const adversariosPorRitmo = adversarios.slice()
            .sort((a, b) => b.velocidadeMaxima - a.velocidadeMaxima)
            .map((adversario) => adversario.piloto.id);
        const pilotoJogadorPadrao = pilotos.find((piloto) => piloto.ehJogador);
        adversariosPorRitmo.splice(10, 0, pilotoJogadorPadrao.id);
        gradeOrdem = adversariosPorRitmo;
    }
    jogador.velocidade = 0;
    jogador.direcao = 0;
    jogador.angulo = 0;
    jogador.volta = 1;
    jogador.voltasCompletadas = 0;
    jogador.cruzouLargada = false;
    jogador.faixaAtual = 0;
    jogador.tempoDerrapagem = 0;
    jogador.derrapagemLonga = false;
    jogador.tetoMarchaDerrapagemAte = 0;
    jogador.fatorSubida = 1;
    jogador.emContato = false;
    jogador.encostadoParede = false;
    tempoVoltaAtual = 0;
    melhorVolta = 0;
    melhorVoltaQualify = 0;
    tempoCorrida = 0;

    const slotDoPiloto = {};
    gradeOrdem.forEach((id, slot) => { slotDoPiloto[id] = slot; });
    function posicaoGrade(slot) {
        const fileira = Math.floor(slot / 2);
        return {
            distanciaTotal: -20 - fileira * 13,
            desvio: (slot % 2 === 0 ? -1 : 1) * 3.4
        };
    }
    const pilotoJogador = pilotos.find((piloto) => piloto.ehJogador);
    const gradeJogador = posicaoGrade(slotDoPiloto[pilotoJogador.id]);
    if (sessao.etapa === 'qualify' && !MODO_FOTO) {
        // Qualify igual ao F1 Cockpit atual: o jogador anda
        // sozinho na pista, largando antes da linha para ver
        // as 6 luzes; os adversários ficam guardados fora da
        // pista e o tempo deles sai no fim, pelo ritmo de
        // cada um. Na corrida todos aparecem na grade.
        jogador.distanciaTotal = -20;
        jogador.desvio = 0;
    } else {
        jogador.distanciaTotal = gradeJogador.distanciaTotal;
        jogador.desvio = gradeJogador.desvio;
    }
    jogador.distancia = ((jogador.distanciaTotal % comprimentoPista) + comprimentoPista) % comprimentoPista;

    adversarios.forEach((adversario, i) => {
        const grade = posicaoGrade(slotDoPiloto[adversario.piloto.id]);
        adversario.distanciaTotal = grade.distanciaTotal;
        adversario.distancia = ((grade.distanciaTotal % comprimentoPista) + comprimentoPista) % comprimentoPista;
        adversario.desvio = grade.desvio;
        adversario.desvioAlvo = grade.desvio;
        adversario.desvioLargada = grade.desvio;
        adversario.velocidade = 0;
        adversario.trocaFaixaEm = 8 + i * 0.7;
        adversario.alvoDisputa = null;
        adversario.ladoDisputa = 0;
        adversario.disputaAte = 0;
        adversario.proximaDisputaEm = 7.5 + i * 0.22;
        adversario.defesaAlvo = grade.desvio;
        adversario.defesaAte = 0;
        adversario.proximaDefesaEm = 2 + i * 0.4;
        adversario.faixaAtual = 0;
        adversario.tempoDerrapagem = 0;
        adversario.derrapagemLonga = false;
        adversario.tetoMarchaDerrapagemAte = 0;
        adversario.fatorSubida = 1;
        adversario.carro.visible = sessao.etapa !== 'qualify' || MODO_FOTO;
    });

    if (MODO_FOTO) {
        // Foto: já em velocidade, com carros atrás para os
        // retrovisores e o pelotão à frente. Com ?fracao=0.38
        // a foto sai naquele ponto da volta (ex.: boca do túnel).
        const parametros = new URLSearchParams(window.location.search);
        const fracao = parseFloat(parametros.get('fracao') || '0');
        if (fracao > 0) {
            jogador.distanciaTotal = fracao * comprimentoPista;
            jogador.distancia = jogador.distanciaTotal;
        }
        jogador.velocidade = VELOCIDADE_MAXIMA * 0.82;
        adversarios.forEach((adversario, i) => {
            adversario.velocidade = adversario.velocidadeMaxima * 0.8;
            adversario.distanciaTotal = jogador.distanciaTotal +
                (i < 8 ? -12 - i * 11 : 24 + (i - 8) * 14);
            adversario.distancia = ((adversario.distanciaTotal % comprimentoPista) + comprimentoPista) % comprimentoPista;
            adversario.desvio = (i % 2 === 0 ? -1 : 1) * 3.2;
        });
    }
    posicionarCarros(0);
}

/* Classificação pelo progresso total na corrida */
function classificacaoAtual() {
    const pilotos = listaPilotos();
    const pilotoJogador = pilotos.find((piloto) => piloto.ehJogador);
    const linhas = [{
        piloto: pilotoJogador,
        nome: nomeExibicaoJogador(),
        equipe: EQUIPES[equipeJogadorIndice],
        distanciaTotal: jogador.distanciaTotal,
        ehJogador: true
    }];
    for (const adversario of adversarios) {
        linhas.push({
            piloto: adversario.piloto,
            nome: adversario.nome,
            equipe: adversario.equipe,
            distanciaTotal: adversario.distanciaTotal,
            ehJogador: false
        });
    }
    linhas.sort((a, b) => b.distanciaTotal - a.distanciaTotal);
    return linhas;
}

function posicaoJogador() {
    let posicao = 1;
    for (const adversario of adversarios) {
        if (adversario.distanciaTotal > jogador.distanciaTotal) posicao++;
    }
    return posicao;
}

/* ---------- Campeonato pelas 23 pistas ---------- */

function carregarDadosSalvos() {
    try {
        recordesPistas = JSON.parse(localStorage.getItem('f1_cockpit_3d_recordes') || '{}');
        campeonato = JSON.parse(localStorage.getItem('f1_cockpit_3d_campeonato') || 'null');
        const escolhas = JSON.parse(localStorage.getItem('f1_cockpit_3d_escolhas') || '{}');
        if (Number.isInteger(escolhas.pista)) pistaAtualIndice = Math.min(22, Math.max(0, escolhas.pista));
        if (Number.isInteger(escolhas.equipe)) equipeJogadorIndice = Math.min(10, Math.max(0, escolhas.equipe));
        if (Number.isInteger(escolhas.voltas)) voltasCorrida = Math.min(12, Math.max(3, escolhas.voltas));
        if (typeof escolhas.nome === 'string') nomeJogador = escolhas.nome.slice(0, 20);
    } catch (erro) {
        recordesPistas = {};
        campeonato = null;
    }
    const parametros = new URLSearchParams(window.location.search);
    if (parametros.has('pista')) {
        pistaAtualIndice = Math.min(22, Math.max(0, parseInt(parametros.get('pista'), 10) || 0));
    }
}

function salvarEscolhas() {
    try {
        localStorage.setItem('f1_cockpit_3d_escolhas', JSON.stringify({
            pista: pistaAtualIndice,
            equipe: equipeJogadorIndice,
            voltas: voltasCorrida,
            nome: nomeJogador
        }));
    } catch (erro) { /* sem guardar, o jogo continua */ }
}

function salvarCampeonato() {
    try {
        localStorage.setItem('f1_cockpit_3d_campeonato', JSON.stringify(campeonato));
    } catch (erro) { /* sem guardar, o jogo continua */ }
}

function novoCampeonato() {
    campeonato = {
        proximaPista: 0,
        pontos: new Array(22).fill(0),
        vitorias: new Array(22).fill(0),
        vencedores: new Array(PISTAS.length).fill(null),
        equipeJogador: equipeJogadorIndice
    };
    salvarCampeonato();
}

function campeonatoEncerrado() {
    return campeonato && campeonato.proximaPista >= PISTAS.length;
}

// ---------- Posição dos carros e da câmera ----------

const vetorTemporario = new THREE.Vector3();

function posicionarGrupoNaPista(grupo, distancia, desvio, inclinacaoExtra) {
    const amostra = amostraEm(distancia);
    const posicao = amostra.ponto.clone().addScaledVector(amostra.normal, desvio);
    // Inclinação da subida/descida medida entre os eixos das
    // rodas (dianteiro a 2,05 m, traseiro a 1,85 m), com a
    // altura do grupo calculada para os pneus encostarem no
    // asfalto. Antes a inclinação vinha de um alvo 18 m à
    // frente: no topo da subida e no fundo da descida o carro
    // empinava antes da hora e parecia flutuar, torto em
    // relação à pista debaixo dele.
    const alturaFrente = amostraEm(distancia + 2.05).ponto.y + 0.02;
    const alturaTras = amostraEm(distancia - 1.85).ponto.y + 0.02;
    const senoInclinacao = Math.max(-1, Math.min(1,
        (alturaFrente - alturaTras) / 3.9));
    posicao.y = alturaFrente - 2.05 * senoInclinacao;
    grupo.position.copy(posicao);
    vetorTemporario.copy(posicao).addScaledVector(amostra.tangente, 18);
    vetorTemporario.y = posicao.y + 18 * senoInclinacao;
    grupo.lookAt(vetorTemporario);
    if (inclinacaoExtra) grupo.rotateZ(inclinacaoExtra);
    return amostra;
}

function posicionarCarros(tempo) {
    // Cockpit do jogador assentado no asfalto, sem balanço de
    // lado: a pista não tem inclinação lateral, então o carro
    // fica reto sobre ela (o balanço antigo deixava o cockpit
    // torto na tela ao virar).
    posicionarGrupoNaPista(
        grupoCockpit,
        jogador.distancia,
        jogador.desvio,
        0
    );
    // O bico e a câmera apontam para o rumo de verdade do
    // carro, o ângulo inteiro em relação à pista. Antes o
    // desenho girava só um fio (no máximo uns 9 graus) e o
    // cockpit acompanhava o desenho da pista: parecia que o
    // carro fazia a curva sozinho, sem o jogador virar. Agora,
    // sem apertar o botão, o bico continua reto e é a pista
    // que curva e vai embora para o lado; quem faz a curva é
    // o jogador, segurando o botão para o lado dela. Como o
    // deslocamento lateral é o seno inteiro desse ângulo, o
    // carro anda exatamente para onde o bico aponta, sem
    // andar de lado nem parecer torto sobre a pista.
    grupoCockpit.rotateY(-jogador.angulo);
    // Volante girando para o mesmo lado do botão: no cockpit o
    // eixo X local aponta para a esquerda da tela, então o sinal
    // é positivo para o topo do volante ir para a direita ao
    // apertar o botão da direita (antes girava ao contrário).
    // Giro de até uns 77 graus: mais que isso o volante ficava
    // deitado de lado na tela e o carro parecia torto.
    volante.rotation.z = jogador.direcao * 1.35;

    // Rodas dianteiras virando junto com o volante e girando com
    // a velocidade: botão da direita, rodas apontam para a
    // direita da tela (no cockpit o eixo X local aponta para a
    // esquerda, por isso o sinal negativo no giro da direção).
    const giroRoda = jogador.velocidade * tempo / 0.38;
    for (const { pivo, roda } of rodasDianteiras) {
        pivo.rotation.y = -jogador.direcao * 0.42;
        roda.rotation.x += giroRoda;
    }

    // Câmera presa nos olhos do piloto, dentro do cockpit:
    // posição e inclinação saem do próprio carro, então o
    // cockpit fica sempre alinhado na tela e quem sobe, desce
    // e vira é a pista lá fora, como de dentro de verdade.
    // Antes a câmera era calculada separada, com inclinação
    // própria tirada de 44 m à frente e sem acompanhar o giro
    // do carro: nas curvas e nas ladeiras o cockpit aparecia
    // torto e flutuando em relação à pista.
    grupoCockpit.updateMatrixWorld(true);
    const posicaoOlhos = new THREE.Vector3(0, 1.34, -0.98)
        .applyMatrix4(grupoCockpit.matrixWorld);
    camera.position.copy(posicaoOlhos);
    // Eixos do carro: a câmera olha para a frente dele (+Z do
    // cockpit), com o mesmo "para cima" dele. No cockpit o
    // eixo X aponta para a esquerda da tela, por isso a
    // direita da câmera é o X invertido.
    // Normalizados: em pé o cockpit é desenhado menor (escala
    // 0,8) e eixo com escala entortaria a câmera.
    const eixoX = new THREE.Vector3().setFromMatrixColumn(grupoCockpit.matrixWorld, 0).normalize();
    const eixoY = new THREE.Vector3().setFromMatrixColumn(grupoCockpit.matrixWorld, 1).normalize();
    const eixoZ = new THREE.Vector3().setFromMatrixColumn(grupoCockpit.matrixWorld, 2).normalize();
    const matrizCamera = new THREE.Matrix4().makeBasis(
        eixoX.negate(), eixoY, eixoZ.negate());
    camera.quaternion.setFromRotationMatrix(matrizCamera);
    // Olhar um fio para baixo, para a pista e o bico, igual ao
    // enquadramento aprovado na reta.
    camera.rotateX(-0.02);

    // Sol acompanha o jogador para a sombra ficar sempre perto
    sol.position.copy(posicaoOlhos).add(new THREE.Vector3(160, 230, 90));
    sol.target.position.copy(posicaoOlhos);

    // Adversários
    for (const adversario of adversarios) {
        posicionarGrupoNaPista(adversario.carro, adversario.distancia, adversario.desvio, 0);
        const giro = adversario.velocidade * tempo / 0.38;
        adversario.carro.userData.rodas.forEach((roda) => {
            roda.rotation.x += giro;
        });
    }
}

// ---------- Reflexo dos retrovisores ----------

const vetorDirecaoReflexo = new THREE.Vector3();
const vetorAlvoReflexo = new THREE.Vector3();
const quaternionCockpit = new THREE.Quaternion();

// Cada retrovisor é uma camerazinha no vidro do espelho olhando
// para trás do carro, desenhada numa imagem pequena (384x192).
// Atualiza um espelho por quadro, alternando os dois, para o
// reflexo não pesar no tablet; na foto os dois atualizam sempre.
function atualizarRetrovisores() {
    if (!renderizador || !grupoCockpit || retrovisores.length === 0) return;
    const atualizarTodos = MODO_FOTO || quadroRetrovisor < 2;
    const indices = atualizarTodos ? [0, 1] : [quadroRetrovisor % retrovisores.length];
    quadroRetrovisor++;

    grupoCockpit.updateMatrixWorld(true);
    grupoCockpit.getWorldQuaternion(quaternionCockpit);
    const cockpitVisivel = grupoCockpit.visible;
    const sombraAutomatica = renderizador.shadowMap.autoUpdate;
    // O próprio cockpit não entra no reflexo, e a sombra já
    // desenhada na tela principal é reaproveitada aqui.
    grupoCockpit.visible = false;
    renderizador.shadowMap.autoUpdate = false;
    try {
        for (const indice of indices) {
            const retrovisor = retrovisores[indice];
            retrovisor.espelho.getWorldPosition(retrovisor.cameraReflexo.position);
            // Olha para trás e um fio para o lado do espelho, com
            // zoom de retrovisor de verdade: quem vem atrás aparece
            // grande o bastante para enxergar, não um pontinho.
            vetorDirecaoReflexo
                .set(retrovisor.lado * 0.12, -0.08, -1)
                .normalize()
                .applyQuaternion(quaternionCockpit);
            retrovisor.cameraReflexo.up
                .set(0, 1, 0)
                .applyQuaternion(quaternionCockpit);
            vetorAlvoReflexo
                .copy(retrovisor.cameraReflexo.position)
                .add(vetorDirecaoReflexo);
            retrovisor.cameraReflexo.lookAt(vetorAlvoReflexo);
            renderizador.setRenderTarget(retrovisor.alvoReflexo);
            renderizador.render(cena, retrovisor.cameraReflexo);
        }
    } finally {
        renderizador.setRenderTarget(null);
        renderizador.shadowMap.autoUpdate = sombraAutomatica;
        grupoCockpit.visible = cockpitVisivel;
    }
}

// ---------- Andamento da corrida de teste ----------

function marchaDaVelocidade(velocidadeKmh) {
    // Seis marchas: passou do teto de uma, entra a seguinte.
    // No teto exato ainda é a marcha dele (250 km/h = 5ª,
    // 300 km/h = 6ª), igual ao teto das punições.
    let marcha = 1;
    for (let i = 1; i < TETO_MARCHA_KMH.length - 1; i++) {
        if (velocidadeKmh > TETO_MARCHA_KMH[i]) marcha = i + 1;
    }
    return Math.min(6, marcha);
}

/* Velocidade-alvo igual ao F1 Cockpit atual: lá o carro NÃO
   freia sozinho para a curva. A aceleração é automática até
   o teto e a velocidade só cai com punição de marcha (meio
   do carro na faixa lateral 4ª, fora inteiro 2ª), derrapagem
   (leve um pouco, longa cai para a 5ª), botão FREIO, batida, parede
   e um pouco na subida. A freada automática de curva que o
   3D tinha inventado segurava o carro a uns 165 km/h na
   curva fechada - dentro da pista, sem sair, a marcha caía
   para a 3ª como se tivesse saído inteiro. Saiu: dentro do
   asfalto, sem punição, a marcha não cai sozinha. Quem não
   vira sai da pista e aí sim sofre a punição, como no F1. */
/* Subida com perda GRADUAL, igual para todos os carros
   (v3.2, pedido do Celso): enquanto o carro está subindo,
   o teto de velocidade vai baixando aos poucos, segundo a
   segundo, até terminar a subida - nunca de uma vez. O
   teto final da subida é o mesmo de antes (a inclinação
   vezes 1,5), só que o fator de cada carro caminha até ele
   devagar (constante de tempo de 2,8s subindo), e a
   velocidade desce atrás dele também devagar (ver a taxa
   de 1,6 nas atualizações). Na descida e no plano o fator
   volta para 1, também aos poucos, e o carro recupera a
   velocidade acelerando como sempre. */
function fatorSubidaGradual(carro, inclinacao, passo) {
    const alvo = Math.max(0.35, 1 - Math.max(0, inclinacao) * 1.5);
    const constanteTempo = alvo < carro.fatorSubida ? 2.8 : 1.6;
    carro.fatorSubida += (alvo - carro.fatorSubida) *
        (1 - Math.exp(-passo / constanteTempo));
    return carro.fatorSubida;
}

function velocidadeAlvoNaPista(distancia, tetoBase, fatorSubida) {
    // Só a subida pesa, e pesando aos poucos (v3.2)
    return tetoBase * fatorSubida;
}

function atualizarJogador(passo) {
    // Direção imediata: apertou o botão, o volante e o bico
    // respondem na hora, sem aquele atraso de suavização que
    // fazia o carro demorar para começar a virar (e para parar
    // de virar ao soltar). A força máxima da direção é a mesma.
    const alvoDirecao = (teclas.direita ? 1 : 0) - (teclas.esquerda ? 1 : 0);
    jogador.direcao += (alvoDirecao - jogador.direcao) *
        (1 - Math.exp(-passo * 24));

    // Aceleração automática, freio no botão, subida pesando um pouco
    const amostra = amostraEm(jogador.distancia);
    const amostraFrente = amostraEm(jogador.distancia + 30);
    const inclinacao = (amostraFrente.ponto.y - amostra.ponto.y) / 30;
    // Igual ao F1 Cockpit atual: sem freada automática de
    // curva (ver velocidadeAlvoNaPista). Dentro da pista, sem
    // punição, a marcha não cai sozinha.
    let velocidadeAlvo = velocidadeAlvoNaPista(
        jogador.distancia, VELOCIDADE_MAXIMA,
        fatorSubidaGradual(jogador, inclinacao, passo));

    // Punição por marcha igual ao F1 Cockpit atual, pelo meio do
    // carro, que é o limite que dá para enxergar de dentro do
    // cockpit: meio do carro em cima da faixa lateral (a zebra
    // da beira da pista) cai para a 4ª marcha; saiu inteiro da
    // pista cai para a 2ª. Dentro do asfalto, sem punição.
    const meioFora = Math.abs(jogador.desvio);
    const faixaAgora = meioFora >= LARGURA_PISTA / 2 + 1.4 ? 2 : meioFora >= LARGURA_PISTA / 2 - 1.4 ? 1 : 0;
    if (faixaAgora !== jogador.faixaAtual) {
        if (faixaAgora === 1) {
            // No qualify, passar na grama soma +0,2s no tempo
            // da volta, uma vez por saída, igual ao jogo atual
            if (sessao.etapa === 'qualify' && jogador.cruzouLargada) {
                tempoVoltaAtual += 0.2;
                mostrarMensagem('Grama no qualify: +0,2s e caiu para a 4ª marcha');
            } else {
                mostrarMensagem('Meio do carro na faixa lateral: caiu para a 4ª marcha');
            }
        }
        if (faixaAgora === 2) mostrarMensagem('Saiu inteiro da pista: caiu para a 2ª marcha');
        jogador.faixaAtual = faixaAgora;
    }
    let tetoMarcha = faixaAgora === 2 ? 2 : faixaAgora === 1 ? 4 : 6;

    // Derrapagem pelo tempo segurando o botão em curva forte,
    // igual ao F1 Cockpit atual e igual para todos: só um
    // toque é derrapagem leve (perde 4,5% ao soltar, sem
    // baixar marcha); segurar por cerca de meio segundo é
    // derrapagem longa (perde 9% e cai para o teto da 5ª
    // marcha, segurando esse teto por mais 0,8s depois de
    // soltar). Voltou a pedido do Celso: com a freada
    // automática fora, o jogo ficou rápido e a longa segura
    // quem exagera no volante na curva. Desta vez os
    // adversários sofrem a mesma penalidade (ver
    // atualizarAdversarios), para ninguém ter marcha a mais.
    // Só conta com o carro já dentro da curva e virando para o
    // lado dela: antes a curva era medida 25 m à frente e
    // qualquer direção contava, então vinha penalidade ainda
    // na reta ou ao corrigir o carro, sem sair da pista.
    const curvaturaAgora = curvaturaEm(jogador.distancia);
    const curvaForte = Math.abs(curvaturaAgora) > 0.45 &&
        alvoDirecao === Math.sign(curvaturaAgora);
    const segurandoDirecao = alvoDirecao !== 0 && jogador.velocidade > 52;
    if (segurandoDirecao && curvaForte) {
        jogador.tempoDerrapagem += passo;
        if (jogador.tempoDerrapagem >= 0.55 && !jogador.derrapagemLonga) {
            jogador.derrapagemLonga = true;
            jogador.velocidade *= 0.91;
            mostrarMensagem('Derrapagem longa! Caiu para a 5ª marcha');
        }
    } else if (alvoDirecao === 0) {
        // A derrapagem leve só cobra ao soltar o botão, uma vez
        // por toque. Antes cobrava também quando a curva só
        // enfraquecia um instante com o dedo ainda no botão, e
        // numa sequência de curvas cobrava várias vezes seguidas,
        // derrubando a velocidade sem o jogador soltar nada.
        if (jogador.tempoDerrapagem >= 0.12 && !jogador.derrapagemLonga) {
            jogador.velocidade *= 0.955;
            mostrarMensagem('Derrapagem leve: perdeu um pouco de velocidade');
        }
        if (jogador.derrapagemLonga) {
            jogador.tetoMarchaDerrapagemAte = tempoCorrida + 0.8;
        }
        jogador.tempoDerrapagem = 0;
        jogador.derrapagemLonga = false;
    }
    // Segurando o botão numa curva que enfraqueceu: o tempo da
    // derrapagem só pausa, sem cobrar nem zerar a contagem.
    // O teto da 5ª da longa vale enquanto derrapa e por mais
    // 0,8s depois de soltar; punição mais forte (faixa lateral
    // 4ª, fora inteiro 2ª) continua vencendo pelo Math.min.
    if (jogador.derrapagemLonga || tempoCorrida < jogador.tetoMarchaDerrapagemAte) {
        tetoMarcha = Math.min(tetoMarcha, 5);
    }
    velocidadeAlvo = Math.min(velocidadeAlvo, TETO_MARCHA_KMH[tetoMarcha] / 3.6);
    if (teclas.freio) {
        jogador.velocidade = Math.max(0, jogador.velocidade - 34 * passo);
    } else if (jogador.velocidade < velocidadeAlvo) {
        // Aceleração igual à dos adversários: a vantagem do
        // jogador é só o teto de 300 km/h nas seis marchas
        jogador.velocidade = Math.min(velocidadeAlvo, jogador.velocidade + 12.5 * passo);
    } else {
        // Com punição de marcha a velocidade cai logo para o
        // teto da marcha, para a queda aparecer no painel na
        // hora. Sem punição, quem segura o teto é só a
        // subida, e aí a perda é gradual (v3.2): no máximo
        // 1,6 m/s², uns 6 km/h por segundo, diminuindo
        // enquanto a subida dura, nunca de repente.
        const taxaFreada = tetoMarcha < 6 ? 26 : 1.6;
        jogador.velocidade = Math.max(velocidadeAlvo,
            jogador.velocidade - taxaFreada * passo);
    }
    if (jogador.velocidade < 0) jogador.velocidade = 0;

    // Batida na traseira: perde 45% de velocidade (o Celso
    // pediu 45% na v2.8), uma vez por
    // encostada, sem punição de marcha. Mesma penalidade
    // para os adversários quando eles batem em alguém.
    let encostadoAgora = false;
    for (const adversario of (sessao.etapa === 'qualify' ? [] : adversarios)) {
        // Distância física no asfalto, não o progresso da corrida:
        // retardatário na frente colide igual a qualquer outro.
        const diferenca = diferencaFisicaNaPista(adversario.distancia, jogador.distancia);
        if (diferenca > -5.6 && diferenca < 6.2 && Math.abs(adversario.desvio - jogador.desvio) < 1.9) {
            encostadoAgora = true;
            if (diferenca > 0 && !jogador.emContato && jogador.velocidade > adversario.velocidade) {
                jogador.velocidade *= 0.55;
                mostrarMensagem('Batida: perdeu velocidade, sem baixar marcha');
            }
            if (diferenca > -1 && jogador.velocidade > adversario.velocidade) {
                // Fecha o espaço sem atravessar: quanto menor o
                // vão até a traseira dele, menor a aproximação.
                const aproximacao = Math.max(0, diferenca - 5.6) * 3;
                jogador.velocidade = Math.min(jogador.velocidade, adversario.velocidade + aproximacao);
            }
            // Carro sólido também de lado: empurra para fora do
            // outro em vez de atravessar a carroceria dele.
            if (Math.abs(diferenca) <= 5.6) {
                const lado = jogador.desvio >= adversario.desvio ? 1 : -1;
                jogador.desvio = adversario.desvio + lado * 1.9;
            }
        }
    }
    jogador.emContato = encostadoAgora;

    // Direção de verdade, igual a dirigir: apertar o botão vira
    // o bico do carro e ele anda para onde o bico aponta. Sem
    // virar, o bico continua reto enquanto a pista curva, e o
    // carro vai para fora da curva - quem faz a curva é o
    // piloto, segurando o botão para o lado dela, como no F1.
    // O ângulo é em relação à pista: a pista girando debaixo
    // do carro muda esse ângulo, e só o botão do jogador gira
    // o bico de volta. O deslocamento lateral é o seno
    // inteiro do ângulo (antes era só 30%, com um empurrão
    // lateral direto do botão: o carro seguia o desenho da
    // pista e parecia fazer a curva sozinho). Sem empurrão
    // extra da curva: sair para fora já é o efeito natural de
    // não virar, e empurrar também seria contar duas vezes.
    const curvaturaLocal = curvaturaEm(jogador.distancia - 27);
    // Segurando o botão, o bico vira para o lado dele até um
    // ângulo de direção; soltando, o volante centra e o bico
    // volta a acompanhar a pista, então um toque muda de
    // faixa e o carro firma. A pista girando debaixo do carro
    // empurra o ângulo para o lado de fora da curva: numa
    // curva forte, segurar o botão é o que mantém o bico
    // acompanhando a curva, e soltar é sair reto para fora.
    // É o jogador quem faz a curva, como no F1 Cockpit atual.
    // Na v2.6 o empurrão da curva ficou bem mais forte (era
    // velocidade/200, virou velocidade/105) e o bico vira
    // mais ao segurar o botão (0,24 virou 0,34): antes o
    // empurrão era fraco demais e a curva parecia ser feita
    // sozinha, sem o Celso virar o volante. Agora, sem
    // apertar nada, o bico segue reto, a pista curva para o
    // lado e o carro sai do asfalto em pouco mais de um
    // segundo na curva forte, sofrendo a punição; segurando
    // o botão para o lado da curva, o bico vence o empurrão
    // e acompanha até a curva mais fechada a 300 km/h.
    // Conferido em simulação nas 23 pistas: sem virar, sai
    // em todas; dirigindo com toques, completa a volta em
    // todas sem sair.
    const anguloAlvo = jogador.direcao * 0.34;
    jogador.angulo += ((anguloAlvo - jogador.angulo) * 2.6 -
        curvaturaLocal * jogador.velocidade / 105) * passo;
    jogador.angulo = Math.max(-0.42, Math.min(0.42, jogador.angulo));
    const velocidadeLateral = Math.sin(jogador.angulo) * jogador.velocidade;
    jogador.desvio += velocidadeLateral * passo;
    // Parede sólida: bateu no guard-rail, não atravessa e
    // perde TODA a velocidade, uma vez por batida. Depois ele
    // recomeça do zero, saindo da grama (fora inteiro continua
    // valendo o teto da 2ª marcha até voltar para a pista).
    // Enquanto o bico ainda aponta para a parede, a velocidade
    // fica zerada; virar para o lado contrário aponta o bico
    // para dentro e o carro recomeça a sair na hora. Encostado,
    // o bico também volta a acompanhar a pista aos poucos,
    // para não ficar preso apontando para a parede.
    if (jogador.desvio > LIMITE_DESVIO || jogador.desvio < -LIMITE_DESVIO) {
        const ladoParede = jogador.desvio > 0 ? 1 : -1;
        jogador.desvio = ladoParede * LIMITE_DESVIO;
        if (velocidadeLateral * ladoParede > 0) {
            if (!jogador.encostadoParede) {
                mostrarMensagem('Bateu na parede: perdeu toda a velocidade');
            }
            jogador.encostadoParede = true;
            jogador.velocidade = 0;
            jogador.angulo -= ladoParede * 0.9 * passo;
        } else if (velocidadeLateral * ladoParede < 0) {
            jogador.encostadoParede = false;
        }
    } else if (Math.abs(jogador.desvio) < LIMITE_DESVIO - 0.5) {
        jogador.encostadoParede = false;
    }

    // Ao longo da pista ele anda só a parte da velocidade que
    // aponta para a frente dela: virado de lado, avança menos
    // no traçado, como um carro de verdade.
    const avancoNaPista = Math.cos(jogador.angulo) * jogador.velocidade * passo;
    jogador.distancia += avancoNaPista;
    jogador.distanciaTotal += avancoNaPista;
    if (jogador.distancia >= comprimentoPista) {
        jogador.distancia -= comprimentoPista;
        if (!jogador.cruzouLargada) {
            // Primeira passagem pela linha: começa a volta 1
            jogador.cruzouLargada = true;
            tempoVoltaAtual = 0;
        } else {
            jogador.voltasCompletadas++;
            if (tempoVoltaAtual > 20 &&
                    (melhorVolta === 0 || tempoVoltaAtual < melhorVolta)) {
                melhorVolta = tempoVoltaAtual;
            }
            tempoVoltaAtual = 0;
            jogador.volta = jogador.voltasCompletadas + 1;
            if (sessao.etapa === 'qualify' &&
                    jogador.voltasCompletadas >= VOLTAS_QUALIFY) {
                encerrarQualify();
                return;
            }
            if (sessao.etapa === 'corrida' &&
                    jogador.voltasCompletadas >= voltasCorrida) {
                encerrarCorrida();
                return;
            }
            mostrarMensagem(sessao.etapa === 'qualify'
                ? 'Qualify · volta ' + jogador.volta + ' de ' + VOLTAS_QUALIFY
                : 'Volta ' + jogador.volta + ' de ' + voltasCorrida +
                    ' · você está em ' + posicaoJogador() + 'º');
        }
    }
    if (jogador.cruzouLargada) tempoVoltaAtual += passo;
}

// O lado escolhido para atacar precisa estar livre de verdade:
// nenhum outro carro encostado naquela faixa, nem o jogador.
function ladoLivreParaDisputa(atacante, defensor, lado) {
    const faixaAlvo = defensor.desvio + lado * 3.25;
    if (Math.abs(faixaAlvo) > 7.8) return false;
    const carros = adversarios.filter((outro) => outro !== atacante);
    carros.push(jogador);
    for (const outro of carros) {
        const diferenca = diferencaFisicaNaPista(outro.distancia, atacante.distancia);
        if (diferenca > -10 && diferenca < 22 &&
                Math.abs(outro.desvio - faixaAlvo) < 2.35) {
            return false;
        }
    }
    return true;
}

// Adversários competindo entre eles, como no F1 Cockpit atual:
// quem vem mais rápido atrás ataca pelo lado livre, anda lado a
// lado e ultrapassa; quem está na frente fecha um fio para o
// lado de quem ataca. Ninguém ataca nem defende contra o
// jogador, mas a disputa entre eles às vezes fecha a passagem
// na frente dele, e quem disputa não sai da frente dele.
function prepararDisputaAdversario(adversario, tempoCorrida) {
    if (adversario.alvoDisputa) {
        const diferenca = diferencaFisicaNaPista(
            adversario.alvoDisputa.distancia, adversario.distancia);
        if (diferenca < -7 || diferenca > 60 || tempoCorrida > adversario.disputaAte) {
            adversario.alvoDisputa = null;
            adversario.ladoDisputa = 0;
            adversario.proximaDisputaEm = tempoCorrida + 1.8 +
                (1.3 - adversario.agressividade) * 1.6;
        } else {
            return {
                atacando: true,
                defendendo: false,
                alvoCarro: adversario.alvoDisputa,
                diferenca,
                desvioAlvo: Math.max(-7.8, Math.min(7.8,
                    adversario.alvoDisputa.desvio + adversario.ladoDisputa * 3.25))
            };
        }
    }

    if (tempoCorrida >= adversario.proximaDisputaEm) {
        let defensor = null;
        let menorDiferenca = Infinity;
        for (const outro of adversarios) {
            if (outro === adversario) continue;
            const diferenca = diferencaFisicaNaPista(outro.distancia, adversario.distancia);
            const vemMaisRapido = adversario.velocidadeMaxima > outro.velocidadeMaxima + 0.2 ||
                adversario.velocidade > outro.velocidade + 1.0;
            if (diferenca > 6 && diferenca < 52 &&
                    Math.abs(outro.desvio - adversario.desvio) < 6.4 &&
                    vemMaisRapido && diferenca < menorDiferenca) {
                defensor = outro;
                menorDiferenca = diferenca;
            }
        }
        if (defensor) {
            const lados = adversario.desvio >= defensor.desvio ? [1, -1] : [-1, 1];
            const lado = lados.find((candidato) =>
                ladoLivreParaDisputa(adversario, defensor, candidato));
            if (lado) {
                adversario.alvoDisputa = defensor;
                adversario.ladoDisputa = lado;
                adversario.disputaAte = tempoCorrida + 9;
                return {
                    atacando: true,
                    defendendo: false,
                    alvoCarro: defensor,
                    diferenca: menorDiferenca,
                    desvioAlvo: Math.max(-7.8, Math.min(7.8,
                        defensor.desvio + lado * 3.25))
                };
            }
            adversario.proximaDisputaEm = tempoCorrida + 0.8;
        }
    }

    // Defesa só entre adversários: fecha para o lado de quem vem
    // atacando, deixando sempre um espaço para passar.
    if (tempoCorrida < adversario.defesaAte) {
        return {
            atacando: false,
            defendendo: true,
            alvoCarro: null,
            diferenca: 0,
            desvioAlvo: adversario.defesaAlvo
        };
    }
    if (tempoCorrida >= adversario.proximaDefesaEm) {
        for (const outro of adversarios) {
            if (outro === adversario) continue;
            const diferenca = diferencaFisicaNaPista(adversario.distancia, outro.distancia);
            const atacandoEste = outro.alvoDisputa === adversario;
            if (diferenca > 6 && diferenca < 42 && atacandoEste) {
                const ladoAtaque = outro.desvio >= adversario.desvio ? 1 : -1;
                adversario.defesaAlvo = Math.max(-6.9, Math.min(6.9,
                    adversario.desvio + ladoAtaque * 1.15));
                adversario.defesaAte = tempoCorrida + 2.3;
                adversario.proximaDefesaEm = tempoCorrida + 5.5;
                return {
                    atacando: false,
                    defendendo: true,
                    alvoCarro: null,
                    diferenca: 0,
                    desvioAlvo: adversario.defesaAlvo
                };
            }
        }
    }

    return { atacando: false, defendendo: false, alvoCarro: null, diferenca: 0, desvioAlvo: null };
}

function atualizarAdversarios(passo, tempoCorrida) {
    // No qualify o jogador anda sozinho, igual ao F1 Cockpit
    if (sessao.etapa === 'qualify') return;
    // Na largada todos seguram a posição da grade por uns
    // segundos, sem abrir para a lateral da pista: antes eles
    // espalhavam na largada e a corrida ficava muito fácil.
    const segurandoLargada = tempoCorrida < 7;
    for (const adversario of adversarios) {
        const disputa = segurandoLargada
            ? { desvioAlvo: null, atacando: false, diferenca: 0, alvoCarro: null }
            : prepararDisputaAdversario(adversario, tempoCorrida);
        // Sem freada automática de curva, igual ao jogador e
        // ao F1 Cockpit atual: só a subida pesa um pouco
        const amostraAdv = amostraEm(adversario.distancia);
        const amostraAdvFrente = amostraEm(adversario.distancia + 30);
        const inclinacaoAdv = (amostraAdvFrente.ponto.y - amostraAdv.ponto.y) / 30;
        // Ritmo oscilando um fio, cada um no seu tempo, para a
        // disputa entre eles não ficar travada sempre igual. O
        // teto continua abaixo do carro do jogador.
        const oscilacaoRitmo = 1 +
            Math.sin(tempoCorrida * 0.23 + adversario.faseRitmo) * 0.0045 +
            Math.sin(tempoCorrida * 0.071 + adversario.faseRitmo * 2.1) * 0.003;
        const tetoRitmo = Math.min(298 / 3.6,
            adversario.velocidadeMaxima * oscilacaoRitmo);
        let velocidadeAlvo = velocidadeAlvoNaPista(
            adversario.distancia, tetoRitmo,
            fatorSubidaGradual(adversario, inclinacaoAdv, passo));
        // Vácuo pequeno só na disputa entre eles: ajuda quem vem
        // atrás a encostar e andar lado a lado, sem passar do
        // teto combinado nem virar defesa contra o jogador.
        if (disputa.atacando && disputa.diferenca > 7 && disputa.diferenca < 45 &&
                Math.abs(disputa.alvoCarro.desvio - adversario.desvio) < 3.0) {
            const vacuo = Math.min(0.9, (45 - disputa.diferenca) / 45 * 0.9) *
                adversario.agressividade;
            const tetoDisputa = (298 / 3.6) * adversario.fatorSubida;
            velocidadeAlvo = Math.min(tetoDisputa, velocidadeAlvo + vacuo);
        }
        // Mesmas marchas do jogador: meio do carro na faixa
        // lateral cai para a 4ª, fora inteiro cai para a 2ª,
        // com o mesmo teto de velocidade de cada marcha.
        const meioForaAdv = Math.abs(adversario.desvio);
        adversario.faixaAtual = meioForaAdv >= LARGURA_PISTA / 2 + 1.4 ? 2
            : meioForaAdv >= LARGURA_PISTA / 2 - 1.4 ? 1 : 0;
        let tetoMarchaAdv = adversario.faixaAtual === 2 ? 2
            : adversario.faixaAtual === 1 ? 4 : 6;
        // Mesma derrapagem do jogador, leve e longa: em curva
        // forte por pouco tempo perde 4,5% ao sair da curva,
        // sem baixar marcha; ficando cerca de meio segundo na
        // curva forte é derrapagem longa, perde 9% e cai para
        // o teto da 5ª marcha, segurando esse teto por mais
        // 0,8s depois de sair da curva. Mesma penalidade para
        // todos, como o Celso pediu.
        const naCurvaForteAdv = Math.abs(curvaturaEm(adversario.distancia)) > 0.45;
        if (naCurvaForteAdv) {
            if (adversario.velocidade > 52) {
                adversario.tempoDerrapagem += passo;
                if (adversario.tempoDerrapagem >= 0.55 && !adversario.derrapagemLonga) {
                    adversario.derrapagemLonga = true;
                    adversario.velocidade *= 0.91;
                }
            }
        } else {
            if (adversario.tempoDerrapagem >= 0.12 && !adversario.derrapagemLonga) {
                adversario.velocidade *= 0.955;
            }
            if (adversario.derrapagemLonga) {
                adversario.tetoMarchaDerrapagemAte = tempoCorrida + 0.8;
            }
            adversario.tempoDerrapagem = 0;
            adversario.derrapagemLonga = false;
        }
        if (adversario.derrapagemLonga ||
                tempoCorrida < adversario.tetoMarchaDerrapagemAte) {
            tetoMarchaAdv = Math.min(tetoMarchaAdv, 5);
        }
        velocidadeAlvo = Math.min(velocidadeAlvo,
            TETO_MARCHA_KMH[tetoMarchaAdv] / 3.6);
        // Alvo antes do trânsito: serve para a perda gradual
        // da subida valer só para a subida. Segurando atrás
        // de outro carro, a freada continua firme como antes.
        const velocidadeAlvoSemTransito = velocidadeAlvo;
        // Não atravessa o carro da frente (nem o jogador)
        for (const outro of adversarios) {
            if (outro === adversario) continue;
            const diferenca = diferencaFisicaNaPista(outro.distancia, adversario.distancia);
            if (diferenca > 0 && diferenca < 11 && Math.abs(outro.desvio - adversario.desvio) < 2.35) {
                velocidadeAlvo = Math.min(velocidadeAlvo, outro.velocidade);
            }
        }
        const diferencaJogador = diferencaFisicaNaPista(jogador.distancia, adversario.distancia);
        if (diferencaJogador > 0 && diferencaJogador < 11 && Math.abs(jogador.desvio - adversario.desvio) < 2.35) {
            velocidadeAlvo = Math.min(velocidadeAlvo, jogador.velocidade);
        }
        // Mesma aceleração e mesma freada do jogador: 12,5
        // acelerando; na subida, perda gradual de no máximo
        // 1,6 m/s² igual à dele (v3.2); 6,5 segurando atrás
        // de outro carro e 26 quando é punição de marcha
        // caindo para o teto da marcha.
        if (adversario.velocidade < velocidadeAlvo) {
            adversario.velocidade = Math.min(velocidadeAlvo, adversario.velocidade + 12.5 * passo);
        } else {
            const taxaFreadaAdv = tetoMarchaAdv < 6 ? 26
                : velocidadeAlvo < velocidadeAlvoSemTransito - 0.01 ? 6.5 : 1.6;
            adversario.velocidade = Math.max(velocidadeAlvo,
                adversario.velocidade - taxaFreadaAdv * passo);
        }
        // Sólido também para eles: ninguém atravessa o carro da
        // frente, nem o jogador, nem um retardatário.
        const carrosNaFrente = adversarios.filter((outro) => outro !== adversario);
        carrosNaFrente.push(jogador);
        let encostadoAgoraAdv = false;
        for (const outro of carrosNaFrente) {
            const diferenca = diferencaFisicaNaPista(outro.distancia, adversario.distancia);
            // Mesma penalidade de batida do jogador: quem bate
            // na traseira perde 45% de velocidade, uma vez por
            // encostada, sem baixar marcha. Quem foi batido
            // não perde nada.
            if (diferenca > -5.6 && diferenca < 6.2 && Math.abs(outro.desvio - adversario.desvio) < 1.9) {
                encostadoAgoraAdv = true;
                if (diferenca > 0 && !adversario.emContato && adversario.velocidade > outro.velocidade) {
                    adversario.velocidade *= 0.55;
                }
            }
            if (diferenca > 0 && diferenca < 11 && Math.abs(outro.desvio - adversario.desvio) < 2.35) {
                const aproximacao = Math.max(0, diferenca - 5.6) * 3;
                adversario.velocidade = Math.min(adversario.velocidade, outro.velocidade + aproximacao);
            }
        }
        adversario.emContato = encostadoAgoraAdv;
        // Na disputa, o alvo é a faixa livre ao lado do defensor;
        // defendendo, fecha só um fio. Fora de disputa, troca de
        // faixa de vez em quando, sem sair da pista nem zigzaguear
        // no meio de uma ultrapassagem.
        let ritmoLateral = 0.55;
        if (disputa.desvioAlvo !== null) {
            adversario.desvioAlvo = disputa.desvioAlvo;
            ritmoLateral = disputa.atacando ? 1.7 : 1.2;
            adversario.trocaFaixaEm = Math.max(adversario.trocaFaixaEm, tempoCorrida + 1);
        } else if (!segurandoLargada && tempoCorrida > adversario.trocaFaixaEm) {
            adversario.desvioAlvo = (Math.random() * 2 - 1) * 7.0;
            adversario.trocaFaixaEm = tempoCorrida + 3 + Math.random() * 6;
        }
        // Ninguém sai da frente do jogador (v3.0, a pedido do
        // Celso): nem disputando, nem lento, nem vários bem
        // mais lentos em fila dupla. Cada adversário segue na
        // sua faixa/disputa, e o jogador ultrapassa pelo
        // espaço livre. Ninguém defende posição contra ele:
        // o fechamento é só efeito da disputa entre eles.
        if (segurandoLargada) {
            adversario.desvioAlvo = adversario.desvioLargada;
            ritmoLateral = 0.3;
        }
        adversario.desvioAlvo = Math.max(-8.4, Math.min(8.4, adversario.desvioAlvo));
        adversario.desvio += (adversario.desvioAlvo - adversario.desvio) *
            Math.min(1, passo * ritmoLateral);
        adversario.distancia += adversario.velocidade * passo;
        adversario.distanciaTotal += adversario.velocidade * passo;
        if (adversario.distancia >= comprimentoPista) adversario.distancia -= comprimentoPista;
    }

    // Lado a lado na disputa, os carros continuam sólidos: se
    // encostarem de lado, cada um abre um fio em vez de um
    // atravessar a carroceria do outro. Duas passadas, porque
    // com a disputa mais forte um empurrão pode encostar o
    // carro em outro do lado.
    for (let passada = 0; passada < 2; passada++)
    for (let i = 0; i < adversarios.length; i++) {
        for (let j = i + 1; j < adversarios.length; j++) {
            const a = adversarios[i];
            const b = adversarios[j];
            const diferenca = diferencaFisicaNaPista(a.distancia, b.distancia);
            const separacao = a.desvio - b.desvio;
            if (Math.abs(diferenca) < 5.6 && Math.abs(separacao) < 2.15) {
                const lado = separacao >= 0 ? 1 : -1;
                const empurrao = (2.15 - Math.abs(separacao)) / 2;
                a.desvio = Math.max(-8.4, Math.min(8.4, a.desvio + lado * empurrao));
                b.desvio = Math.max(-8.4, Math.min(8.4, b.desvio - lado * empurrao));
            }
        }
        // Contra o jogador, quem abre é o adversário.
        const adversario = adversarios[i];
        const diferencaJogador = diferencaFisicaNaPista(
            adversario.distancia, jogador.distancia);
        const separacaoJogador = adversario.desvio - jogador.desvio;
        if (Math.abs(diferencaJogador) < 5.6 && Math.abs(separacaoJogador) < 2.2) {
            const lado = separacaoJogador >= 0 ? 1 : -1;
            adversario.desvio = Math.max(-8.4, Math.min(8.4,
                jogador.desvio + lado * 2.2));
        }
    }
}

// ---------- Mapa da pista ----------

// O mapa é desenhado do traçado de verdade da pista, com um
// pontinho para cada carro: adversários na cor da equipe e o
// jogador amarelo, maior, com borda vermelha.
function criarMapaPista() {
    const tela = document.getElementById('mapa-pista');
    if (!tela) return;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const amostra of amostrasPista) {
        minX = Math.min(minX, amostra.ponto.x);
        maxX = Math.max(maxX, amostra.ponto.x);
        minZ = Math.min(minZ, amostra.ponto.z);
        maxZ = Math.max(maxZ, amostra.ponto.z);
    }
    const margem = 12;
    const escala = Math.min(
        (tela.width - margem * 2) / (maxX - minX),
        (tela.height - margem * 2) / (maxZ - minZ)
    );
    mapaPista = {
        contexto: tela.getContext('2d'),
        largura: tela.width,
        altura: tela.height,
        minX, minZ, escala, margem,
        deslocX: (tela.width - (maxX - minX) * escala) / 2,
        deslocY: (tela.height - (maxZ - minZ) * escala) / 2
    };
}

function pontoNoMapa(ponto) {
    return [
        mapaPista.deslocX + (ponto.x - mapaPista.minX) * mapaPista.escala,
        mapaPista.deslocY + (ponto.z - mapaPista.minZ) * mapaPista.escala
    ];
}

function desenharMapaPista() {
    if (!mapaPista) return;
    const ctx = mapaPista.contexto;
    ctx.clearRect(0, 0, mapaPista.largura, mapaPista.altura);
    // Traçado da pista
    ctx.beginPath();
    amostrasPista.forEach((amostra, i) => {
        const [x, y] = pontoNoMapa(amostra.ponto);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.strokeStyle = '#3a4149';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // Linha de chegada marcada no mapa
    const [chegadaX, chegadaY] = pontoNoMapa(amostraEm(0).ponto);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(chegadaX - 3, chegadaY - 3, 6, 6);
    // Adversários na cor de cada equipe (no qualify, só o
    // jogador aparece no mapa, igual ao F1 Cockpit atual)
    for (const adversario of (sessao.etapa === 'qualify' ? [] : adversarios)) {
        const amostra = amostraEm(adversario.distancia);
        const ponto = amostra.ponto.clone().addScaledVector(amostra.normal, adversario.desvio);
        const [x, y] = pontoNoMapa(ponto);
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#' + adversario.equipe.cor.toString(16).padStart(6, '0');
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.lineWidth = 1;
        ctx.stroke();
    }
    // Jogador amarelo, maior, com borda vermelha
    const amostraJogador = amostraEm(jogador.distancia);
    const pontoJogador = amostraJogador.ponto.clone()
        .addScaledVector(amostraJogador.normal, jogador.desvio);
    const [jogadorX, jogadorY] = pontoNoMapa(pontoJogador);
    ctx.beginPath();
    ctx.arc(jogadorX, jogadorY, 4.6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd23f';
    ctx.fill();
    ctx.strokeStyle = '#d40000';
    ctx.lineWidth = 2;
    ctx.stroke();
}

// ---------- Painel, FPS e som ----------

let tempoPainel = 0;
function mostrarMensagem(texto) {
    const elemento = document.getElementById('mensagem-corrida');
    if (elemento) elemento.textContent = texto;
    mensagemAte = tempoCorrida + 2.6;
}
function formatarTempoPainel(tempo) {
    const minutos = Math.floor(tempo / 60);
    const segundos = tempo - minutos * 60;
    return minutos + ':' + (segundos < 10 ? '0' : '') + segundos.toFixed(1);
}

function atualizarPainel(passo) {
    tempoPainel += passo;
    if (tempoPainel < 0.12) return;
    tempoPainel = 0;
    const velocidadeKmh = Math.round(jogador.velocidade * 3.6);
    const marcha = marchaDaVelocidade(velocidadeKmh);
    document.getElementById('velocidade').textContent = velocidadeKmh;
    document.getElementById('marcha').textContent = marcha + 'ª';
    const posicao = posicaoJogador();
    // Painel igual ao do F1 Cockpit atual: equipe, posição e
    // volta, tempo da volta e da sessão, e o recorde da pista.
    document.getElementById('posicao').textContent = sessao.etapa === 'qualify'
        ? 'QUALIFY · volta ' + Math.min(jogador.volta, VOLTAS_QUALIFY) + ' de ' + VOLTAS_QUALIFY
        : posicao + 'º · volta ' + Math.min(jogador.volta, voltasCorrida) + ' de ' + voltasCorrida;
    document.getElementById('tempo-volta').textContent =
        'volta ' + formatarTempoPainel(tempoVoltaAtual) + ' · ' +
        formatarTempoPainel(tempoCorrida);
    const recordeGuardado = recordesPistas[pistaAtualIndice] || 0;
    const recordeMostrar = recordeGuardado > 0 && (melhorVolta === 0 || recordeGuardado < melhorVolta)
        ? recordeGuardado : melhorVolta;
    document.getElementById('recorde-volta').textContent = recordeMostrar > 0
        ? 'recorde ' + formatarTempoPainel(recordeMostrar)
        : 'recorde —';
    desenharTelaVolante(velocidadeKmh, marcha);
    desenharMapaPista();
    // Igual ao F1 Cockpit atual: depois da 1ª volta completa
    // do qualify aparece o botão para encerrar e ver a lista
    const botaoEncerrar = document.getElementById('botao-encerrar-qualify-pista');
    if (botaoEncerrar) {
        botaoEncerrar.classList.toggle('oculto',
            !(sessao.etapa === 'qualify' && jogador.voltasCompletadas >= 1 &&
              faseSessao === 'correndo'));
    }
    if (tempoCorrida > mensagemAte) {
        const elemento = document.getElementById('mensagem-corrida');
        if (elemento && elemento.textContent) elemento.textContent = '';
    }
}

function atualizarFps(passo) {
    quadrosContados++;
    tempoFps += passo;
    tempoQualidade += passo;
    if (tempoFps >= 0.5) {
        fpsAtual = Math.round(quadrosContados / tempoFps);
        quadrosContados = 0;
        tempoFps = 0;
        document.getElementById('painel-fps').textContent = 'FPS ' + fpsAtual;
    }
    // Se estiver pesado, diminui a resolução aos poucos para fluir
    if (tempoQualidade >= 2.5) {
        tempoQualidade = 0;
        if (fpsAtual > 0 && fpsAtual < 27 && proporcaoPixels > 1) {
            proporcaoPixels = Math.max(1, proporcaoPixels - 0.25);
            renderizador.setPixelRatio(proporcaoPixels);
        }
    }
}

function iniciarSomMotor() {
    try {
        if (!audioContexto) {
            const AudioCtor = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtor) return;
            audioContexto = new AudioCtor();
            audioOscilador = audioContexto.createOscillator();
            audioOscilador.type = 'sawtooth';
            const filtro = audioContexto.createBiquadFilter();
            filtro.type = 'lowpass';
            filtro.frequency.value = 900;
            audioGanho = audioContexto.createGain();
            audioGanho.gain.value = 0;
            audioOscilador.connect(filtro);
            filtro.connect(audioGanho);
            audioGanho.connect(audioContexto.destination);
            audioOscilador.start();
        }
        if (audioContexto.state === 'suspended') audioContexto.resume();
    } catch (erro) {
        audioContexto = null;
    }
}

function atualizarSomMotor() {
    if (!audioContexto || !audioOscilador) return;
    const fracao = jogador.velocidade / VELOCIDADE_MAXIMA;
    audioOscilador.frequency.value = 55 + fracao * 265;
    audioGanho.gain.value = correndo && !pausado ? 0.028 + fracao * 0.03 : 0;
}

// ---------- Laço principal (pelo relógio, não pela tela) ----------

let acumulador = 0;
const PASSO_FIXO = 1 / 60;

function laco(agora) {
    requestAnimationFrame(laco);
    if (!relogioAnterior) relogioAnterior = agora;
    let passoQuadro = (agora - relogioAnterior) / 1000;
    relogioAnterior = agora;
    if (passoQuadro > 0.1) passoQuadro = 0.1;

    if (correndo && !pausado && faseSessao === 'contagem') {
        atualizarContagem(passoQuadro);
        posicionarCarros(0);
        atualizarPainel(passoQuadro);
    } else if (correndo && !pausado && faseSessao === 'correndo') {
        acumulador += passoQuadro;
        while (acumulador >= PASSO_FIXO && faseSessao === 'correndo') {
            tempoCorrida += PASSO_FIXO;
            atualizarJogador(PASSO_FIXO);
            if (faseSessao === 'correndo') {
                atualizarAdversarios(PASSO_FIXO, tempoCorrida);
            }
            acumulador -= PASSO_FIXO;
        }
        posicionarCarros(passoQuadro);
        atualizarPainel(passoQuadro);
        atualizarFps(passoQuadro);
        atualizarSomMotor();
    } else {
        posicionarCarros(0);
    }
    if (correndo && !pausado && faseSessao !== 'contagem') atualizarRetrovisores();
    renderizador.render(cena, camera);
}

// ---------- Controles ----------

const limparBotoesControle = [];

function ligarBotao(id, propriedade) {
    const botao = document.getElementById(id);
    // Cada dedo é contado pelo seu ponteiro: tirar o dedo do
    // botão solta de verdade, mesmo levantando fora dele ou
    // escorregando para fora. Antes um toque podia ficar preso
    // (o FREIO principalmente) e a velocidade ia caindo até
    // zerar mesmo já sem dedo nenhum nos botões.
    const dedos = new Set();
    const atualizar = () => {
        teclas[propriedade] = dedos.size > 0;
        botao.classList.toggle('pressionado', dedos.size > 0);
    };
    const apertar = (evento) => {
        evento.preventDefault();
        dedos.add(evento.pointerId);
        // Sem captura: escorregar o dedo para fora do botão
        // conta como soltar, igual a tirar o dedo dele
        if (botao.hasPointerCapture &&
                botao.hasPointerCapture(evento.pointerId)) {
            botao.releasePointerCapture(evento.pointerId);
        }
        atualizar();
    };
    const soltar = (evento) => {
        if (!dedos.has(evento.pointerId)) return;
        evento.preventDefault();
        dedos.delete(evento.pointerId);
        atualizar();
    };
    botao.addEventListener('pointerdown', apertar);
    botao.addEventListener('pointerup', soltar);
    botao.addEventListener('pointerleave', soltar);
    botao.addEventListener('pointercancel', soltar);
    // Levantou o dedo em qualquer lugar da tela: solta também
    window.addEventListener('pointerup', soltar);
    window.addEventListener('pointercancel', soltar);
    botao.addEventListener('contextmenu', (evento) => evento.preventDefault());
    limparBotoesControle.push(() => {
        dedos.clear();
        atualizar();
    });
}

// Nenhum botão fica preso se a tela perder o foco ou apagar
function limparControles() {
    limparBotoesControle.forEach((limpar) => limpar());
    teclas.esquerda = false;
    teclas.direita = false;
    teclas.freio = false;
}

function mostrarCorrida() {
    document.getElementById('tela-inicial').classList.add('oculto');
    document.getElementById('tela-pausa').classList.add('oculto');
    document.getElementById('tela-resultado').classList.add('oculto');
    document.getElementById('tela-leia-me').classList.add('oculto');
    document.getElementById('painel-corrida').classList.remove('oculto');
    document.getElementById('mapa-pista').classList.remove('oculto');
    document.getElementById('controles').classList.remove('oculto');
    document.getElementById('botao-pausar').classList.remove('oculto');
    document.getElementById('equipe-jogador').textContent =
        EQUIPES[equipeJogadorIndice].nome.toUpperCase();
    document.getElementById('equipe-jogador').style.color =
        '#' + EQUIPES[equipeJogadorIndice].cor.toString(16).padStart(6, '0');
    document.getElementById('painel-info').style.borderColor =
        '#' + EQUIPES[equipeJogadorIndice].cor.toString(16).padStart(6, '0');
}

function esconderCorrida() {
    document.getElementById('painel-corrida').classList.add('oculto');
    document.getElementById('mapa-pista').classList.add('oculto');
    document.getElementById('controles').classList.add('oculto');
    document.getElementById('botao-pausar').classList.add('oculto');
    document.getElementById('botao-encerrar-qualify-pista').classList.add('oculto');
    document.getElementById('luzes-largada').classList.add('oculto');
}

function voltarAoMenu() {
    correndo = false;
    pausado = false;
    faseSessao = 'menu';
    atualizarSomMotor();
    esconderCorrida();
    document.getElementById('tela-pausa').classList.add('oculto');
    document.getElementById('tela-resultado').classList.add('oculto');
    document.getElementById('tela-inicial').classList.remove('oculto');
    atualizarTelaInicial();
}

/* Largada com as 6 luzes: acendem uma a uma e apagam juntas */
function largar() {
    mostrarCorrida();
    prepararGrade();
    correndo = true;
    pausado = false;
    faseSessao = 'contagem';
    tempoContagem = 0;
    const luzes = document.getElementById('luzes-largada');
    luzes.classList.remove('oculto');
    luzes.querySelectorAll('span').forEach((luz) => {
        luz.classList.remove('acesa', 'verde');
    });
    mostrarMensagem(PISTAS[pistaAtualIndice].nome +
        (sessao.etapa === 'qualify'
            ? ' · QUALIFY · ' + VOLTAS_QUALIFY + ' voltas'
            : ' · ' + voltasCorrida + ' voltas'));
    iniciarSomMotor();
}

function atualizarContagem(passo) {
    tempoContagem += passo;
    const luzes = document.querySelectorAll('#luzes-largada span');
    const acesas = Math.min(6, Math.floor(tempoContagem / 0.65));
    luzes.forEach((luz, i) => {
        luz.classList.toggle('acesa', i < acesas);
    });
    if (tempoContagem >= 0.65 * 6 + 0.55) {
        luzes.forEach((luz) => {
            luz.classList.remove('acesa');
            luz.classList.add('verde');
        });
        faseSessao = 'correndo';
        tempoCorrida = 0;
        setTimeout(() => {
            document.getElementById('luzes-largada').classList.add('oculto');
        }, 650);
    }
}

/* Qualify igual ao F1 Cockpit atual: 3 voltas sozinho na
   pista, posição real conquistada sem limite de lugar. O
   tempo de cada adversário sai do ritmo dele no mesmo
   cálculo do jogo atual (o melhor gira perto do tempo de
   uma volta boa do jogador, o mais lento um pouco atrás),
   então a pole é possível mas disputada, e uma volta fraca
   joga o jogador para o meio do pelotão. A lista sai em
   tela cheia e a corrida larga dessa ordem. */
function encerrarQualify() {
    if (faseSessao === 'fim') return;
    faseSessao = 'fim';
    correndo = false;
    atualizarSomMotor();
    melhorVoltaQualify = melhorVolta;
    const pilotos = listaPilotos();
    // Referência do ritmo nas seis marchas (300 km/h): a
    // volta boa do jogador ficou um pouco mais lenta, então
    // a referência acompanhou para o melhor adversário
    // continuar um fio atrás e a pole seguir disputada
    const referencia = comprimentoPista / 70.5;
    const tempos = pilotos.map((piloto) => {
        if (piloto.ehJogador) {
            return {
                piloto,
                tempo: melhorVoltaQualify > 0 ? melhorVoltaQualify : referencia * 1.2
            };
        }
        const adversario = adversarios.find((adv) => adv.piloto.id === piloto.id);
        const ritmoKmh = adversario ? adversario.velocidadeMaxima * 3.6 : 291.5;
        const parteHabilidade = Math.min(1, Math.max(0, (ritmoKmh - 285) / 13));
        const fator = 0.888 - parteHabilidade * 0.058 +
            (Math.random() - 0.5) * 0.012;
        return { piloto, tempo: referencia * fator };
    });
    tempos.sort((a, b) => a.tempo - b.tempo);
    gradeOrdem = tempos.map((linha) => linha.piloto.id);
    const posicao = tempos.findIndex((linha) => linha.piloto.ehJogador) + 1;
    const linhas = tempos.map((linha, i) => ({
        posicao: i + 1,
        nome: linha.piloto.ehJogador ? nomeExibicaoJogador() : linha.piloto.nome,
        equipe: EQUIPES[linha.piloto.equipeIndice],
        detalhe: formatarTempoPainel(linha.tempo),
        ehJogador: linha.piloto.ehJogador
    }));
    mostrarResultado(
        'Classificação do qualify',
        PISTAS[pistaAtualIndice].nome + ' · você larga em ' + posicao + 'º de 22' +
            (posicao === 1 ? ' · 🏆 POLE POSITION!' : '') +
            ' · seu tempo ' + formatarTempoPainel(tempos[posicao - 1].tempo) +
            ' · corrida de ' + voltasCorrida + ' voltas',
        linhas,
        [{
            texto: '🏁 Iniciar a corrida',
            acao: () => {
                sessao.etapa = 'corrida';
                largar();
            }
        }, {
            texto: 'Menu principal',
            secundario: true,
            acao: voltarAoMenu
        }]
    );
}

/* Fim da corrida: sai da tela do jogo e abre a classificação
   em tela cheia, com os pontos de cada um. */
function encerrarCorrida() {
    if (faseSessao === 'fim') return;
    faseSessao = 'fim';
    correndo = false;
    atualizarSomMotor();

    // Recorde da pista só conta na corrida
    let recordeNovo = false;
    if (melhorVolta > 0) {
        const guardado = recordesPistas[pistaAtualIndice] || 0;
        if (guardado === 0 || melhorVolta < guardado) {
            recordesPistas[pistaAtualIndice] = melhorVolta;
            recordeNovo = guardado > 0;
            try {
                localStorage.setItem('f1_cockpit_3d_recordes',
                    JSON.stringify(recordesPistas));
            } catch (erro) { /* sem guardar, o jogo continua */ }
        }
    }

    const classificacao = classificacaoAtual();
    const posicao = classificacao.findIndex((linha) => linha.ehJogador) + 1;
    const pontosJogador = PONTOS[posicao - 1] || 0;

    let textoCampeonato = '';
    if (sessao.tipo === 'campeonato' && campeonato) {
        classificacao.forEach((linha, i) => {
            campeonato.pontos[linha.piloto.id] += PONTOS[i] || 0;
            if (i === 0) campeonato.vitorias[linha.piloto.id]++;
        });
        campeonato.vencedores[pistaAtualIndice] = {
            nome: classificacao[0].ehJogador ? nomeExibicaoJogador() : classificacao[0].nome,
            equipe: classificacao[0].equipe.nome
        };
        campeonato.proximaPista = pistaAtualIndice + 1;
        salvarCampeonato();
        textoCampeonato = campeonatoEncerrado()
            ? ' Fim do campeonato!'
            : ' Próxima pista: ' + PISTAS[campeonato.proximaPista].nome + '.';
    }

    const linhas = classificacao.map((linha, i) => ({
        posicao: i + 1,
        nome: linha.ehJogador ? nomeExibicaoJogador() : linha.nome,
        equipe: linha.equipe,
        detalhe: (PONTOS[i] || 0) + ' pts',
        ehJogador: linha.ehJogador
    }));

    const botoes = [];
    if (sessao.tipo === 'campeonato' && campeonato && !campeonatoEncerrado()) {
        botoes.push({
            texto: 'Próxima pista · ' + PISTAS[campeonato.proximaPista].nome,
            acao: () => {
                pistaAtualIndice = campeonato.proximaPista;
                salvarEscolhas();
                criarCenarioPista();
                sessao.etapa = 'qualify';
                gradeOrdem = [];
                largar();
            }
        });
    }
    if (sessao.tipo === 'campeonato') {
        botoes.push({
            texto: 'Tabela do campeonato',
            secundario: true,
            acao: () => mostrarTabelaCampeonato()
        });
    } else {
        botoes.push({
            texto: 'Correr de novo',
            acao: () => {
                sessao.etapa = 'corrida';
                largar();
            }
        });
    }
    botoes.push({
        texto: 'Menu principal',
        secundario: true,
        acao: voltarAoMenu
    });

    mostrarResultado(
        'Classificação da corrida',
        (posicao === 1 ? '🏆 Você venceu! ' : '') +
            PISTAS[pistaAtualIndice].nome + ' · você terminou em ' + posicao +
            'º de 22 · ' + pontosJogador + ' pontos' +
            (melhorVolta > 0
                ? ' · melhor volta ' + formatarTempoPainel(melhorVolta) +
                    (recordeNovo ? ' · recorde novo da pista!' : '')
                : '') + textoCampeonato,
        linhas,
        botoes
    );
}

function mostrarResultado(titulo, texto, linhas, botoes) {
    esconderCorrida();
    document.getElementById('tela-inicial').classList.add('oculto');
    document.getElementById('tela-pausa').classList.add('oculto');
    document.getElementById('titulo-resultado').textContent = titulo;
    document.getElementById('texto-resultado').textContent = texto;
    const lista = document.getElementById('lista-resultado');
    lista.innerHTML = '';
    linhas.forEach((linha) => {
        const elemento = document.createElement('div');
        elemento.className = 'linha-resultado' + (linha.ehJogador ? ' linha-jogador' : '');
        const medalha = linha.posicao === 1 ? '🥇'
            : linha.posicao === 2 ? '🥈'
            : linha.posicao === 3 ? '🥉' : '';
        elemento.innerHTML =
            '<span class="posicao-linha">' + medalha + linha.posicao + 'º</span>' +
            '<span class="cor-linha" style="background-color:#' +
                linha.equipe.cor.toString(16).padStart(6, '0') + '"></span>' +
            '<span class="nome-linha"></span>' +
            '<span class="detalhe-linha"></span>';
        elemento.querySelector('.nome-linha').textContent =
            linha.nome + ' · ' + linha.equipe.nome;
        elemento.querySelector('.detalhe-linha').textContent = linha.detalhe;
        lista.appendChild(elemento);
    });
    const areaBotoes = document.getElementById('botoes-resultado');
    areaBotoes.innerHTML = '';
    botoes.forEach((botao) => {
        const elemento = document.createElement('button');
        elemento.type = 'button';
        elemento.className = botao.secundario ? 'botao-secundario' : 'botao-principal';
        elemento.textContent = botao.texto;
        elemento.addEventListener('click', botao.acao);
        areaBotoes.appendChild(elemento);
    });
    document.getElementById('tela-resultado').classList.remove('oculto');
}

/* Tabela do campeonato: pilotos, equipes e quem venceu
   cada pista já feita. */
function mostrarTabelaCampeonato() {
    if (!campeonato) {
        mostrarResultado(
            'Tabela do campeonato',
            'Nenhum campeonato em andamento. Toque em Campeonato para começar pelas 23 pistas.',
            [],
            [{ texto: 'Voltar ao menu principal', acao: voltarAoMenu }]
        );
        return;
    }
    const pilotos = listaPilotos();
    const ordemPilotos = pilotos.slice().sort((a, b) =>
        campeonato.pontos[b.id] - campeonato.pontos[a.id] ||
        campeonato.vitorias[b.id] - campeonato.vitorias[a.id]);
    const linhas = ordemPilotos.map((piloto, i) => ({
        posicao: i + 1,
        nome: piloto.ehJogador ? nomeExibicaoJogador() : piloto.nome,
        equipe: EQUIPES[piloto.equipeIndice],
        detalhe: campeonato.pontos[piloto.id] + ' pts · ' +
            campeonato.vitorias[piloto.id] + ' vit.',
        ehJogador: piloto.ehJogador
    }));

    // Equipes e pistas entram depois dos pilotos, na mesma lista
    const equipesOrdem = EQUIPES.map((equipe, indice) => {
        const daEquipe = pilotos.filter((piloto) => piloto.equipeIndice === indice);
        return {
            equipe,
            pontos: daEquipe.reduce((soma, piloto) => soma + campeonato.pontos[piloto.id], 0),
            vitorias: daEquipe.reduce((soma, piloto) => soma + campeonato.vitorias[piloto.id], 0),
            ehJogador: indice === equipeJogadorIndice
        };
    }).sort((a, b) => b.pontos - a.pontos || b.vitorias - a.vitorias);

    const feitas = Math.min(campeonato.proximaPista, PISTAS.length);
    const botoes = [];
    if (!campeonatoEncerrado()) {
        botoes.push({
            texto: (feitas === 0 ? 'Começar · ' : 'Continuar · ') +
                PISTAS[feitas].nome,
            acao: () => {
                pistaAtualIndice = feitas;
                salvarEscolhas();
                criarCenarioPista();
                sessao = { tipo: 'campeonato', etapa: 'qualify' };
                gradeOrdem = [];
                largar();
            }
        });
    }
    botoes.push({
        texto: '🏆 Novo campeonato · 23 pistas',
        secundario: feitas > 0,
        acao: () => {
            novoCampeonato();
            pistaAtualIndice = 0;
            salvarEscolhas();
            criarCenarioPista();
            sessao = { tipo: 'campeonato', etapa: 'qualify' };
            gradeOrdem = [];
            largar();
        }
    });
    botoes.push({
        texto: 'Menu principal',
        secundario: true,
        acao: voltarAoMenu
    });

    mostrarResultado(
        'Tabela do campeonato',
        feitas + ' de 23 pistas feitas' +
            (campeonatoEncerrado()
                ? ' · campeonato encerrado'
                : ' · próxima: ' + PISTAS[feitas].nome),
        linhas,
        botoes
    );

    const lista = document.getElementById('lista-resultado');
    const tituloEquipes = document.createElement('div');
    tituloEquipes.className = 'titulo-lista';
    tituloEquipes.textContent = 'Campeonato por equipes';
    lista.appendChild(tituloEquipes);
    equipesOrdem.forEach((linha, i) => {
        const elemento = document.createElement('div');
        elemento.className = 'linha-resultado' + (linha.ehJogador ? ' linha-jogador' : '');
        elemento.innerHTML =
            '<span class="posicao-linha">' + (i + 1) + 'º</span>' +
            '<span class="cor-linha" style="background-color:#' +
                linha.equipe.cor.toString(16).padStart(6, '0') + '"></span>' +
            '<span class="nome-linha"></span>' +
            '<span class="detalhe-linha"></span>';
        elemento.querySelector('.nome-linha').textContent = linha.equipe.nome;
        elemento.querySelector('.detalhe-linha').textContent =
            linha.pontos + ' pts · ' + linha.vitorias + ' vit.';
        lista.appendChild(elemento);
    });
    const tituloPistas = document.createElement('div');
    tituloPistas.className = 'titulo-lista';
    tituloPistas.textContent = 'Pistas do campeonato';
    lista.appendChild(tituloPistas);
    PISTAS.forEach((pista, i) => {
        const vencedor = campeonato.vencedores[i];
        const elemento = document.createElement('div');
        elemento.className = 'linha-resultado';
        elemento.innerHTML =
            '<span class="posicao-linha">' + (i + 1) + '</span>' +
            '<span class="nome-linha"></span>' +
            '<span class="detalhe-linha"></span>';
        elemento.querySelector('.nome-linha').textContent = pista.nome;
        elemento.querySelector('.detalhe-linha').textContent = vencedor
            ? '🏆 ' + (vencedor.nome === 'Você' ? nomeExibicaoJogador() : vencedor.nome) + ' (' + vencedor.equipe + ')'
            : (i < feitas ? '✓ feita' : '');
        lista.appendChild(elemento);
    });
}

/* ---------- Página inicial ---------- */

function desenharMapaEscolha() {
    const tela = document.getElementById('mapa-escolha');
    const ctx = tela.getContext('2d');
    const tracado = PISTAS[pistaAtualIndice].tracado;
    ctx.clearRect(0, 0, tela.width, tela.height);
    ctx.beginPath();
    tracado.forEach((ponto, i) => {
        const x = 10 + ponto[0] * (tela.width - 20);
        const y = 8 + ponto[1] * (tela.height - 16);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 7;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.strokeStyle = '#3a4149';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(8 + tracado[0][0] * (tela.width - 20),
        6 + tracado[0][1] * (tela.height - 16), 5, 5);
}

function atualizarTelaInicial() {
    const equipe = EQUIPES[equipeJogadorIndice];
    document.getElementById('nome-equipe').textContent = equipe.nome;
    document.getElementById('pilotos-equipe').textContent =
        nomeExibicaoJogador() + ' e ' + equipe.pilotos[1];
    const campoNome = document.getElementById('nome-jogador');
    if (document.activeElement !== campoNome) campoNome.value = nomeJogador;
    document.getElementById('cor-equipe').style.backgroundColor =
        '#' + equipe.cor.toString(16).padStart(6, '0');
    const pista = PISTAS[pistaAtualIndice];
    document.getElementById('nome-pista').textContent = pista.nome;
    document.getElementById('descricao-pista').textContent =
        pista.descricao + ' · ' + (pistaAtualIndice + 1) + ' de 23' +
        (pista.tunel ? ' · ' + pista.tunel.nome : '') +
        (pista.ponte ? ' · ' + pista.ponte.nome : '') +
        (pista.viaduto ? ' · ' + pista.viaduto.nome : '');
    document.getElementById('texto-voltas').textContent = voltasCorrida + ' voltas';
    desenharMapaEscolha();
    const texto = document.getElementById('texto-campeonato');
    const botao = document.getElementById('botao-campeonato');
    if (campeonato && !campeonatoEncerrado() && campeonato.proximaPista > 0) {
        texto.textContent = 'Campeonato em andamento: ' +
            campeonato.proximaPista + ' de 23 pistas · próxima: ' +
            PISTAS[campeonato.proximaPista].nome;
        botao.textContent = '🏆 Continuar o campeonato';
    } else if (campeonatoEncerrado()) {
        texto.textContent = 'Campeonato encerrado. Veja a tabela ou comece outro.';
        botao.textContent = '🏆 Novo campeonato · 23 pistas';
    } else {
        texto.textContent = '';
        botao.textContent = '🏆 Campeonato · 23 pistas';
    }
}

function trocarPista(delta) {
    pistaAtualIndice = (pistaAtualIndice + delta + PISTAS.length) % PISTAS.length;
    salvarEscolhas();
    criarCenarioPista();
    gradeOrdem = [];
    prepararGrade();
    atualizarTelaInicial();
}

function trocarEquipe(delta) {
    equipeJogadorIndice = (equipeJogadorIndice + delta + EQUIPES.length) % EQUIPES.length;
    salvarEscolhas();
    recriarCockpit();
    criarAdversarios();
    gradeOrdem = [];
    prepararGrade();
    atualizarTelaInicial();
}

function iniciarJogo() {
    carregarDadosSalvos();
    try {
        iniciarCena();
    } catch (erro) {
        document.getElementById('aviso-webgl').classList.remove('oculto');
        return;
    }
    ligarBotao('botao-esquerda', 'esquerda');
    ligarBotao('botao-direita', 'direita');
    ligarBotao('botao-freio', 'freio');
    atualizarTelaInicial();

    document.getElementById('nome-jogador').addEventListener('input', (evento) => {
        nomeJogador = evento.target.value.slice(0, 20);
        salvarEscolhas();
        atualizarTelaInicial();
    });
    document.getElementById('pista-anterior').addEventListener('click', () => trocarPista(-1));
    document.getElementById('pista-seguinte').addEventListener('click', () => trocarPista(1));
    document.getElementById('equipe-anterior').addEventListener('click', () => trocarEquipe(-1));
    document.getElementById('equipe-seguinte').addEventListener('click', () => trocarEquipe(1));
    document.getElementById('voltas-menos').addEventListener('click', () => {
        voltasCorrida = Math.max(3, voltasCorrida - 1);
        salvarEscolhas();
        atualizarTelaInicial();
    });
    document.getElementById('voltas-mais').addEventListener('click', () => {
        voltasCorrida = Math.min(12, voltasCorrida + 1);
        salvarEscolhas();
        atualizarTelaInicial();
    });

    document.getElementById('botao-qualify').addEventListener('click', () => {
        sessao = { tipo: 'avulsa', etapa: 'qualify' };
        gradeOrdem = [];
        largar();
    });
    document.getElementById('botao-corrida').addEventListener('click', () => {
        sessao = { tipo: 'avulsa', etapa: 'corrida' };
        gradeOrdem = [];
        largar();
    });
    document.getElementById('botao-campeonato').addEventListener('click', () => {
        if (!campeonato || campeonatoEncerrado()) novoCampeonato();
        pistaAtualIndice = campeonato.proximaPista;
        salvarEscolhas();
        criarCenarioPista();
        sessao = { tipo: 'campeonato', etapa: 'qualify' };
        gradeOrdem = [];
        largar();
    });
    document.getElementById('botao-tabela').addEventListener('click', mostrarTabelaCampeonato);
    document.getElementById('botao-leia-me').addEventListener('click', () => {
        document.getElementById('tela-leia-me').classList.remove('oculto');
    });
    document.getElementById('botao-fechar-leia-me').addEventListener('click', () => {
        document.getElementById('tela-leia-me').classList.add('oculto');
    });

    document.getElementById('botao-pausar').addEventListener('click', () => {
        pausado = true;
        document.getElementById('botao-encerrar-qualify').classList.toggle(
            'oculto', sessao.etapa !== 'qualify');
        document.getElementById('tela-pausa').classList.remove('oculto');
        atualizarSomMotor();
    });
    document.getElementById('botao-continuar').addEventListener('click', () => {
        pausado = false;
        document.getElementById('tela-pausa').classList.add('oculto');
        iniciarSomMotor();
    });
    document.getElementById('botao-encerrar-qualify').addEventListener('click', () => {
        pausado = false;
        document.getElementById('tela-pausa').classList.add('oculto');
        encerrarQualify();
    });
    document.getElementById('botao-encerrar-qualify-pista').addEventListener('click', () => {
        if (sessao.etapa === 'qualify' && jogador.voltasCompletadas >= 1) {
            encerrarQualify();
        }
    });
    document.getElementById('botao-reiniciar').addEventListener('click', () => {
        pausado = false;
        document.getElementById('tela-pausa').classList.add('oculto');
        largar();
    });
    document.getElementById('botao-menu-pausa').addEventListener('click', voltarAoMenu);

    window.addEventListener('keydown', (evento) => {
        if (evento.target && evento.target.id === 'nome-jogador') return;
        if (evento.key === 'ArrowLeft') teclas.esquerda = true;
        if (evento.key === 'ArrowRight') teclas.direita = true;
        if (evento.key === 'ArrowDown') teclas.freio = true;
        if (evento.key.startsWith('Arrow')) evento.preventDefault();
    });
    window.addEventListener('keyup', (evento) => {
        if (evento.target && evento.target.id === 'nome-jogador') return;
        if (evento.key === 'ArrowLeft') teclas.esquerda = false;
        if (evento.key === 'ArrowRight') teclas.direita = false;
        if (evento.key === 'ArrowDown') teclas.freio = false;
    });
    window.addEventListener('blur', limparControles);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) limparControles();
        if (document.hidden && correndo && !pausado && faseSessao === 'correndo') {
            pausado = true;
            document.getElementById('tela-pausa').classList.remove('oculto');
            atualizarSomMotor();
        }
    });

    // Gancho para conferir o jogo nos testes
    window.__f1_3d = {
        PISTAS, EQUIPES, jogador,
        get adversarios() { return adversarios; },
        get comprimentoPista() { return comprimentoPista; },
        get pistaAtualIndice() { return pistaAtualIndice; },
        trocarPista, largar, encerrarQualify, encerrarCorrida,
        atualizarJogador, atualizarAdversarios, teclas, prepararGrade,
        classificacaoAtual, curvaturaEm, amostraEm,
        get faseSessao() { return faseSessao; },
        set sessao(valor) { sessao = valor; },
        get sessao() { return sessao; }
    };

    if (MODO_FOTO) {
        sessao = { tipo: 'avulsa', etapa: 'corrida' };
        mostrarCorrida();
        correndo = true;
        pausado = false;
        faseSessao = 'foto';
        atualizarPainel(1);
    }
    requestAnimationFrame(laco);
}

if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
}

iniciarJogo();

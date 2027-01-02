// GT Challenge 3D v2.7 — o GT Challenge com os carros inteiros em 3D.
// Jogo novo, ao lado do GT Challenge atual, que fica como está.
// Regras do GT: 12 pistas, 24 carros (2 de cada um dos 12 modelos),
// qualify sozinho de 3 voltas, justo e sem limite de posição:
// volta boa pode dar a pole e volta lenta larga atrás,
// corrida de 3 a 12 voltas (6 é o padrão), todos os 24 pontuam
// (48 até 7), campeonato pelas 12 pistas, pódio e fogos no fim.
// Cada modelo é uma equipe com os seus 2 pilotos: além do
// placar de pilotos, há o campeonato por equipes, somando os
// pontos dos dois pilotos de cada equipe.
// Punições iguais para jogador e adversários, punido é quem bate:
// batida na traseira -5 pontos de velocidade, retomada em 8s;
// toque na lateral -3, retomada em 5s; derrapagem segurando a
// direção mais de 1,5s na curva -3, retomada em 3s, com som grave
// contínuo até soltar o botão. O carro do jogador é um pouco mais
// rápido que os adversários e ganha vácuo atrás de outro carro.
// A lógica anda pelo relógio, em passos fixos de 1/60s, para a
// velocidade ser a mesma em qualquer tela.

'use strict';

// ===== Constantes do GT =====
const LARGURA_PISTA = 15;              // metros de asfalto: cabem 6 carros lado a lado
const LIMITE_LATERAL = 6.35;           // adversários dentro da pista
const TOQUE_LATERAL = 5.95;            // encostou na faixa lateral
const BORDA_ASFALTO = 6.55;            // rodas começam a sair do asfalto
const LIMITE_ESCAPE = 11.4;            // fim da área de escape do jogador
const TOTAL_CARROS = 24;
const VOLTAS_QUALIFY = 3;
const VOLTAS_MINIMAS = 3;
const VOLTAS_MAXIMAS = 12;
const VOLTAS_PADRAO = 6;
const PONTOS = [48, 44, 40, 37, 34, 31, 29, 27, 25, 23, 21, 20,
                18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7];
// Velocidade em pontos, como no GT. Na 1.9 todos os carros
// ficaram um pouco mais rápidos, na mesma proporção (+12%):
// máxima do jogador 23,07, vácuo até 23,57, adversários de
// 21,62 a 22,31. A diferença entre o jogador e os adversários
// continua a mesma de antes, só acompanhou o aumento.
const VELOCIDADE_MAXIMA = 23.07;
const VACUO_JOGADOR = 0.50;
const VACUO_ADVERSARIO = 0.34;
const TETO_ADVERSARIO = 22.31;
const PERDA_BATIDA = 5;
const TEMPO_RECUPERACAO_BATIDA = 8;
const PERDA_LATERAL = 3;
const TEMPO_RECUPERACAO_LATERAL = 5;
const PERDA_DERRAPAGEM = 3;
const TEMPO_RECUPERACAO_DERRAPAGEM = 3;
const TEMPO_DIRECAO_CURVA = 1.5;
const MODO_FOTO = /[?&]foto=1/.test(window.location.search);

// 12 modelos, 2 carros de cada um: cada modelo é uma equipe.
// O jogador escolhe o modelo (a equipe dele) e ocupa o
// primeiro carro; o segundo é o companheiro de equipe.
const MODELOS = [
    { cor: '#e00',    nome: 'Ferrari' },
    { cor: '#c0c6ce', nome: 'Porsche' },
    { cor: '#ffd400', nome: 'Lamborghini' },
    { cor: '#1450c8', nome: 'Bugatti' },
    { cor: '#ff6a00', nome: 'McLaren' },
    { cor: '#0b6b3a', nome: 'Aston Martin' },
    { cor: '#262a30', nome: 'Ford GT' },
    { cor: '#f2ede2', nome: 'Camaro' },
    { cor: '#6a2a91', nome: 'Maserati' },
    { cor: '#0066d6', nome: 'Corvette' },
    { cor: '#123f7b', nome: 'Mustang Shelby' },
    { cor: '#c9932f', nome: 'Maverick' }
];

const NOMES_PILOTOS = [
    'Enzo Romano', 'Matteo Ricci',
    'Hans Weber', 'Lukas Fischer',
    'Marco Bianchi', 'Alessandro Conti',
    'Pierre Dubois', 'Julien Moreau',
    'Jack Thompson', 'Oliver Bennett',
    'James Whitmore', 'Henry Clarke',
    'Mike Sullivan', 'Ryan Mitchell',
    'Ethan Carter', 'Lucas Meyer',
    'Luca Moretti', 'Francesco Greco',
    'Tyler Brooks', 'Austin Reed',
    'Cole Harrington', 'Chase Donovan',
    'Frank Delgado', 'Victor Ramos'
];

// As 12 pistas: as 8 do GT com o mesmo desenho de circuito e
// 4 novas (Vulcão Negro, Vale das Cachoeiras, Chapada Dourada
// e Baía da Lua). O traçado
// vira a pista 3D e o minimapa, então a curva que ele vê no mapa
// é a curva que ele dirige. Na v1.6 os cantos das pistas com
// curva fechada demais foram abertos (raio mínimo de uns 55m em
// todas) e a escala acompanhou, para a volta continuar do mesmo
// tamanho e no mesmo tempo. Na v2.3 as duas últimas, Chapada
// Dourada e Baía da Lua, ganharam traçado novo bem mais aberto
// (raio mínimo de uns 82-86m, volta do mesmo tamanho): com a
// direção como estava, as curvas delas eram impossíveis de
// fazer sem sair da pista, mesmo virando certo. Na v2.4 a
// pista 9, Vulcão Negro, virou um oval de verdade: duas retas
// longas de uns 540m e duas curvas longas de raio bem aberto
// (uns 234m), volta do mesmo tamanho das outras. O cenário
// de vulcão e pedra escura continua o mesmo.
const PISTAS = [
    {
        nome: 'Autódromo do Lago', escala: 945, descricao: 'Manhã nas montanhas',
        cenario: 'montanhas', ceu: 0x8ec9ec, chao: 0x1a7a1a, noite: false,
        tracado: [[0.38, 0.86], [0.68, 0.88], [0.88, 0.72], [0.82, 0.45], [0.62, 0.38], [0.66, 0.16], [0.42, 0.10], [0.18, 0.24], [0.28, 0.48], [0.12, 0.68]]
    },
    {
        nome: 'Costa Azul', escala: 1035, descricao: 'Praia e palmeiras',
        cenario: 'praia', ceu: 0x9fdcf5, chao: 0xe8d9a0, noite: false,
        tracado: [[0.206, 0.802], [0.484, 0.862], [0.792, 0.744], [0.85, 0.498], [0.672, 0.366], [0.682, 0.162], [0.43, 0.144], [0.256, 0.336], [0.34, 0.508], [0.168, 0.598]]
    },
    {
        nome: 'Deserto Dourado', escala: 1110, descricao: 'Pôr do sol e cactos',
        cenario: 'deserto', ceu: 0xf2a65a, chao: 0xc98d4b, noite: false,
        desenho: 'oval'
    },
    {
        nome: 'Serra Nevada', escala: 1154, descricao: 'Neve e pinheiros',
        cenario: 'neve', ceu: 0xd7e4ee, chao: 0xf4f8fb, noite: false,
        tracado: [[0.209, 0.812], [0.513, 0.825], [0.746, 0.683], [0.701, 0.51], [0.769, 0.31], [0.587, 0.203], [0.347, 0.277], [0.193, 0.264], [0.195, 0.472], [0.122, 0.663]]
    },
    {
        nome: 'Cidade Neon', escala: 645, descricao: 'Corrida noturna',
        cenario: 'cidade', ceu: 0x0a1738, chao: 0x1c2430, noite: true,
        tracado: [[0.14, 0.86], [0.86, 0.86], [0.86, 0.58], [0.64, 0.58], [0.64, 0.34], [0.86, 0.34], [0.86, 0.14], [0.18, 0.14], [0.18, 0.42], [0.38, 0.42], [0.38, 0.66], [0.14, 0.66]]
    },
    {
        nome: 'Floresta Verde', escala: 935, descricao: 'Árvores dos dois lados',
        cenario: 'floresta', ceu: 0xa5d8f2, chao: 0x145c14, noite: false,
        tracado: [[0.236, 0.846], [0.604, 0.858], [0.836, 0.678], [0.736, 0.458], [0.832, 0.232], [0.588, 0.132], [0.362, 0.266], [0.176, 0.202], [0.146, 0.426], [0.298, 0.578], [0.166, 0.704]]
    },
    {
        nome: 'Vale do Rio', escala: 1069, descricao: 'Rio e colinas verdes',
        cenario: 'rio', ceu: 0xa8dcf5, chao: 0x2e7d32, noite: false,
        tracado: [[0.202, 0.756], [0.469, 0.87], [0.778, 0.787], [0.852, 0.55], [0.714, 0.396], [0.714, 0.19], [0.475, 0.139], [0.3, 0.3], [0.351, 0.47], [0.185, 0.542]]
    },
    {
        nome: 'Porto do Farol', escala: 1067, descricao: 'Farol e mar ao entardecer',
        cenario: 'farol', ceu: 0xf0b27a, chao: 0x6b7c8c, noite: false,
        tracado: [[0.239, 0.813], [0.559, 0.841], [0.805, 0.669], [0.74, 0.491], [0.808, 0.289], [0.603, 0.168], [0.349, 0.238], [0.176, 0.223], [0.201, 0.439], [0.3, 0.629]]
    },
    {
        nome: 'Vulcão Negro', descricao: 'Oval ao entardecer, vulcão e pedra escura',
        cenario: 'vulcao', ceu: 0xe8906a, chao: 0x4a4038, noite: false,
        desenho: 'oval-retas'
    },
    {
        nome: 'Vale das Cachoeiras', escala: 987, descricao: 'Cachoeira e mata verde',
        cenario: 'cachoeiras', ceu: 0xa5dcf2, chao: 0x1e6b2e, noite: false,
        tracado: [[0.19, 0.808], [0.48, 0.864], [0.754, 0.768], [0.694, 0.562], [0.816, 0.358], [0.62, 0.178], [0.384, 0.268], [0.192, 0.182], [0.128, 0.388], [0.264, 0.536], [0.158, 0.648]]
    },
    {
        nome: 'Chapada Dourada', escala: 969, descricao: 'Cerrado dourado e curvas rápidas',
        cenario: 'cerrado', ceu: 0xbfe3f2, chao: 0xb59a4e, noite: false,
        tracado: [[0.22, 0.86], [0.54, 0.90], [0.82, 0.80], [0.92, 0.58], [0.84, 0.32], [0.63, 0.16], [0.45, 0.18], [0.29, 0.11], [0.13, 0.27], [0.12, 0.55], [0.18, 0.72]]
    },
    {
        nome: 'Baía da Lua', escala: 997, descricao: 'Marina à noite, prédios e mar',
        cenario: 'baia', ceu: 0x10204a, chao: 0x24303c, noite: true,
        tracado: [[0.28, 0.86], [0.62, 0.88], [0.85, 0.74], [0.90, 0.50], [0.80, 0.28], [0.78, 0.14], [0.55, 0.09], [0.33, 0.14], [0.17, 0.32], [0.18, 0.56], [0.17, 0.71]]
    }
];

// ===== Estado =====
let cena, camera, renderizador, sol, luzAmbiente;
let grupoCenario = null;
let amostras = [];            // pontos da pista: posição, direção, curvatura
let comprimentoPista = 0;
let pistaIndice = 0;          // pista escolhida no menu
let pistaAtual = 0;           // pista da sessão
let modeloJogador = 0;
let nomeJogador = '';
let voltasCorrida = VOLTAS_PADRAO;
let modoJogo = 'avulsa';      // avulsa ou campeonato
let etapa = 'menu';           // menu, qualify, grade, corrida, resultado, tabela
let fase = 'menu';            // menu, contagem, correndo, fim
let pilotos = [];
let gradeOrdem = [];
let campeonato = null;
let tempoContagem = 0;
let tempoSessao = 0;
let tempoVoltaAtual = 0;
let melhorVoltaSessao = 0;
let melhorVoltaQualify = 0;
let voltasCompletasJogador = 0;
let progressoAnteriorJogador = 0;
let resultadoAplicado = false;
let pausado = false;
let mensagemAte = 0;
let tempoPainel = 0;
const teclas = { esquerda: false, direita: false, freio: false };
let direcaoSegurada = 0;      // tempo segurando direção na curva (derrapagem)
let derrapando = false;
let direcaoSuaveJogador = 0; // botão chegando na direção, sem atraso

// FPS e qualidade automática para não pesar no tablet.
let quadrosContados = 0;
let tempoFps = 0;
let fpsAtual = 0;
let proporcaoPixels = Math.min(window.devicePixelRatio || 1, 2);
let tempoQualidade = 0;

function elemento(id) { return document.getElementById(id); }
function limitar(valor, minimo, maximo) {
    return Math.max(minimo, Math.min(maximo, valor));
}
function nomeExibicaoJogador() {
    return nomeJogador.trim() ? nomeJogador.trim() : 'Você';
}
function formatarTempo(tempo) {
    if (!tempo || tempo <= 0) return '-';
    const minutos = Math.floor(tempo / 60);
    const segundos = tempo - minutos * 60;
    return minutos + ':' + (segundos < 10 ? '0' : '') + segundos.toFixed(1);
}
function mostrarMensagem(texto) {
    const caixa = elemento('mensagem-central');
    caixa.textContent = texto;
    caixa.classList.remove('oculto');
    mensagemAte = performance.now() + 2600;
}

// ===== Traçado da pista =====
// O desenho do GT (0 a 1) vira metros: pista de uns 860m de lado,
// volta de uns 2,4 km, uns 40 segundos por volta no ritmo do GT.
function pontosDoTracado(pista) {
    const escala = pista.escala || 860;
    if (pista.desenho === 'oval-retas') {
        // Oval de verdade: duas retas longas de uns 540m e duas
        // curvas longas de raio bem aberto, uns 234m. A volta
        // fica com uns 2.550m, do mesmo tamanho das outras
        // pistas. A largada fica no meio de uma das retas.
        const meiaReta = 270;
        const raio = 234;
        const pontos = [];
        // Meia reta de baixo, da largada até o começo da curva.
        for (let i = 0; i < 10; i++) {
            pontos.push(new THREE.Vector3(i / 10 * meiaReta, 0, raio));
        }
        // Curva longa da direita, meia volta inteira.
        for (let i = 0; i < 28; i++) {
            const angulo = i / 28 * Math.PI;
            pontos.push(new THREE.Vector3(
                meiaReta + Math.sin(angulo) * raio, 0,
                Math.cos(angulo) * raio));
        }
        // Reta longa de cima, inteira.
        for (let i = 0; i < 20; i++) {
            pontos.push(new THREE.Vector3(
                meiaReta - i / 20 * meiaReta * 2, 0, -raio));
        }
        // Curva longa da esquerda, meia volta inteira.
        for (let i = 0; i < 28; i++) {
            const angulo = i / 28 * Math.PI;
            pontos.push(new THREE.Vector3(
                -meiaReta - Math.sin(angulo) * raio, 0,
                -Math.cos(angulo) * raio));
        }
        // Outra meia reta de baixo, de volta até a largada.
        for (let i = 0; i < 10; i++) {
            pontos.push(new THREE.Vector3(
                -meiaReta + i / 10 * meiaReta, 0, raio));
        }
        return pontos;
    }
    if (pista.desenho === 'oval') {
        const pontos = [];
        for (let i = 0; i < 48; i++) {
            const angulo = Math.PI / 2 - i * Math.PI * 2 / 48;
            pontos.push(new THREE.Vector3(
                Math.cos(angulo) * 0.39 * escala, 0,
                -Math.sin(angulo) * 0.34 * escala));
        }
        return pontos;
    }
    return pista.tracado.map(function (p) {
        return new THREE.Vector3((p[0] - 0.5) * escala, 0, (0.5 - p[1]) * escala);
    });
}

function prepararAmostras(pista) {
    const curva = new THREE.CatmullRomCurve3(pontosDoTracado(pista), true, 'catmullrom', 0.5);
    comprimentoPista = curva.getLength();
    const total = 720;
    amostras = [];
    for (let i = 0; i < total; i++) {
        const u = i / total;
        const posicao = curva.getPointAt(u);
        const direcao = curva.getTangentAt(u);
        direcao.y = 0;
        direcao.normalize();
        amostras.push({ posicao: posicao, direcao: direcao, curvatura: 0 });
    }
    // Curvatura de cada trecho, suavizada: positiva é curva para
    // a direita, negativa para a esquerda.
    const bruta = [];
    for (let i = 0; i < total; i++) {
        const antes = amostras[(i + total - 8) % total].direcao;
        const depois = amostras[(i + 8) % total].direcao;
        const cruzadoY = antes.z * depois.x - antes.x * depois.z;
        const ponto = antes.x * depois.x + antes.z * depois.z;
        const angulo = Math.atan2(-cruzadoY, ponto);
        bruta.push(angulo / (16 * comprimentoPista / total));
    }
    for (let i = 0; i < total; i++) {
        let soma = 0;
        for (let j = -14; j <= 14; j++) {
            soma += bruta[(i + j + total) % total];
        }
        amostras[i].curvatura = soma / 29;
    }
}

function amostraEm(distancia) {
    const total = amostras.length;
    const volta = ((distancia % comprimentoPista) + comprimentoPista) % comprimentoPista;
    const posicao = volta / comprimentoPista * total;
    const i = Math.floor(posicao) % total;
    const proximo = (i + 1) % total;
    const fracao = posicao - Math.floor(posicao);
    const a = amostras[i];
    const b = amostras[proximo];
    return {
        x: a.posicao.x + (b.posicao.x - a.posicao.x) * fracao,
        z: a.posicao.z + (b.posicao.z - a.posicao.z) * fracao,
        dx: a.direcao.x + (b.direcao.x - a.direcao.x) * fracao,
        dz: a.direcao.z + (b.direcao.z - a.direcao.z) * fracao,
        curvatura: a.curvatura + (b.curvatura - a.curvatura) * fracao
    };
}

function curvaturaEm(distancia) {
    return amostraEm(distancia).curvatura;
}

// Distância física no circuito, contando a volta: o retardatário
// uma volta atrás, mas bem na frente no asfalto, fica a poucos
// metros e aparece na pista.
function distanciaNaPista(frente, tras) {
    let distancia = (frente - tras) % comprimentoPista;
    if (distancia > comprimentoPista / 2) distancia -= comprimentoPista;
    if (distancia < -comprimentoPista / 2) distancia += comprimentoPista;
    return distancia;
}

// Faixa positiva é para a direita de quem dirige.
function posicaoNoMundo(distancia, faixa) {
    const a = amostraEm(distancia);
    const tamanho = Math.hypot(a.dx, a.dz) || 1;
    const dx = a.dx / tamanho;
    const dz = a.dz / tamanho;
    return {
        x: a.x - dz * faixa,
        z: a.z + dx * faixa,
        dx: dx,
        dz: dz,
        curvatura: a.curvatura
    };
}

// ===== Cenário =====
function texturaAsfalto() {
    const tela = document.createElement('canvas');
    tela.width = 128;
    tela.height = 128;
    const c = tela.getContext('2d');
    c.fillStyle = '#33383e';
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 900; i++) {
        c.fillStyle = Math.random() > 0.5 ? '#3d434a' : '#2b3036';
        c.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
    }
    const textura = new THREE.CanvasTexture(tela);
    textura.wrapS = THREE.RepeatWrapping;
    textura.wrapT = THREE.RepeatWrapping;
    return textura;
}

function texturaPredio() {
    const tela = document.createElement('canvas');
    tela.width = 128;
    tela.height = 256;
    const c = tela.getContext('2d');
    c.fillStyle = '#141c2c';
    c.fillRect(0, 0, 128, 256);
    const cores = ['#ffd76a', '#9fe8ff', '#ff7ad9', '#ffffff'];
    for (let y = 10; y < 240; y += 22) {
        for (let x = 10; x < 112; x += 20) {
            if (Math.random() > 0.35) {
                c.fillStyle = cores[Math.floor(Math.random() * cores.length)];
                c.fillRect(x, y, 12, 14);
            }
        }
    }
    return new THREE.CanvasTexture(tela);
}

function faixaDaPista(largura, altura, material, deslocamento) {
    // Fita contínua acompanhando o traçado inteiro.
    const total = amostras.length;
    const posicoes = [];
    const uvs = [];
    const indices = [];
    for (let i = 0; i <= total; i++) {
        const a = amostras[i % total];
        const dx = a.direcao.x;
        const dz = a.direcao.z;
        const centro = (deslocamento || 0);
        const esquerda = centro - largura / 2;
        const direita = centro + largura / 2;
        posicoes.push(a.posicao.x - dz * esquerda, altura, a.posicao.z + dx * esquerda);
        posicoes.push(a.posicao.x - dz * direita, altura, a.posicao.z + dx * direita);
        const v = i * comprimentoPista / total / 12;
        uvs.push(0, v, 1, v);
        if (i < total) {
            const b = i * 2;
            indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        }
    }
    const geometria = new THREE.BufferGeometry();
    geometria.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
    geometria.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometria.setIndex(indices);
    geometria.computeVertexNormals();
    const malha = new THREE.Mesh(geometria, material);
    malha.receiveShadow = true;
    return malha;
}

function zebras() {
    // Zebras vermelhas e brancas bem estreitinhas dos DOIS
    // lados da pista, em trechos curtos alternados: estreita e
    // trocando de cor mais seguido, dá impressão de mais
    // velocidade passando. O material é dos dois lados (DoubleSide):
    // sem isso, a fita de um lado fica desenhada de costas para a
    // câmera e some, parecendo que só tem faixa de um lado só.
    const grupo = new THREE.Group();
    const vermelho = new THREE.MeshLambertMaterial({
        color: 0xd81f26, side: THREE.DoubleSide
    });
    const branco = new THREE.MeshLambertMaterial({
        color: 0xf5f5f5, side: THREE.DoubleSide
    });
    [-1, 1].forEach(function (lado) {
        for (let trecho = 0; trecho < 180; trecho++) {
            const inicio = trecho * comprimentoPista / 180;
            const fim = (trecho + 1) * comprimentoPista / 180;
            const posicoes = [];
            const indices = [];
            const passos = 8;
            for (let i = 0; i <= passos; i++) {
                const distancia = inicio + (fim - inicio) * i / passos;
                const dentro = posicaoNoMundo(distancia, lado * (LARGURA_PISTA / 2));
                const fora = posicaoNoMundo(distancia, lado * (LARGURA_PISTA / 2 + 0.4));
                posicoes.push(dentro.x, 0.03, dentro.z, fora.x, 0.03, fora.z);
                if (i < passos) {
                    const b = i * 2;
                    indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
                }
            }
            const geometria = new THREE.BufferGeometry();
            geometria.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
            geometria.setIndex(indices);
            geometria.computeVertexNormals();
            const malha = new THREE.Mesh(geometria, trecho % 2 ? vermelho : branco);
            malha.receiveShadow = true;
            grupo.add(malha);
        }
    });
    return grupo;
}

function linhaDeChegada() {
    const tela = document.createElement('canvas');
    tela.width = 128;
    tela.height = 32;
    const c = tela.getContext('2d');
    for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 16; x++) {
            c.fillStyle = (x + y) % 2 ? '#111' : '#fff';
            c.fillRect(x * 8, y * 8, 8, 8);
        }
    }
    const material = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(tela) });
    const faixa = new THREE.Mesh(new THREE.PlaneGeometry(LARGURA_PISTA, 3), material);
    const a = posicaoNoMundo(0, 0);
    faixa.rotation.x = -Math.PI / 2;
    faixa.rotation.z = Math.atan2(a.dx, a.dz);
    faixa.position.set(a.x, 0.05, a.z);
    return faixa;
}

function porticoLargada(pista) {
    const grupo = new THREE.Group();
    const material = new THREE.MeshLambertMaterial({ color: 0x1450c8 });
    [-1, 1].forEach(function (lado) {
        const coluna = new THREE.Mesh(new THREE.BoxGeometry(0.7, 8, 0.7), material);
        const p = posicaoNoMundo(0, lado * (LARGURA_PISTA / 2 + 1.6));
        coluna.position.set(p.x, 4, p.z);
        coluna.castShadow = true;
        grupo.add(coluna);
    });
    const tela = document.createElement('canvas');
    tela.width = 1024;
    tela.height = 128;
    const c = tela.getContext('2d');
    c.fillStyle = '#071d3a';
    c.fillRect(0, 0, 1024, 128);
    c.fillStyle = '#d81f26';
    c.fillRect(0, 104, 1024, 24);
    c.fillStyle = '#ffffff';
    c.font = 'bold 58px Arial';
    c.textAlign = 'center';
    c.fillText(pista.nome.toUpperCase() + '  ·  CHEGADA', 512, 76);
    const placa = new THREE.Mesh(
        new THREE.BoxGeometry(LARGURA_PISTA + 3.4, 2.1, 0.35),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(tela) }));
    const centro = posicaoNoMundo(0, 0);
    placa.position.set(centro.x, 7.4, centro.z);
    placa.rotation.y = Math.atan2(centro.dx, centro.dz);
    grupo.add(placa);
    return grupo;
}

function longeDaPista(x, z, folga) {
    for (let i = 0; i < amostras.length; i += 6) {
        const a = amostras[i].posicao;
        const dx = a.x - x;
        const dz = a.z - z;
        if (dx * dx + dz * dz < folga * folga) return false;
    }
    return true;
}

// Distância do centro de um objeto do cenário até o meio da
// pista, medindo contra a pista inteira: um prédio colocado ao
// lado de um trecho pode cair no meio de outro trecho que passa
// perto, e a quina dele entra no asfalto se a conta for só pelo
// centro. Quem coloca soma o tamanho do objeto a esta distância.
function distanciaDoMeioDaPista(x, z) {
    let menor = 99999;
    for (let i = 0; i < amostras.length; i += 3) {
        const a = amostras[i].posicao;
        const distancia = Math.hypot(a.x - x, a.z - z);
        if (distancia < menor) menor = distancia;
    }
    return menor;
}

function arvore(cenario) {
    const grupo = new THREE.Group();
    if (cenario === 'deserto') {
        const verde = new THREE.MeshLambertMaterial({ color: 0x2e7d32 });
        const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 3.4, 7), verde);
        tronco.position.y = 1.7;
        grupo.add(tronco);
        [-1, 1].forEach(function (lado) {
            const braco = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 1.5, 7), verde);
            braco.position.set(lado * 0.75, 2.4, 0);
            braco.rotation.z = -lado * 0.5;
            grupo.add(braco);
        });
        return grupo;
    }
    const tronco = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.34, 2.6, 7),
        new THREE.MeshLambertMaterial({ color: 0x6b4a2b }));
    tronco.position.y = 1.3;
    tronco.castShadow = true;
    grupo.add(tronco);
    if (cenario === 'praia' || cenario === 'farol' || cenario === 'baia') {
        const verde = new THREE.MeshLambertMaterial({ color: 0x1e9e4a, side: THREE.DoubleSide });
        for (let i = 0; i < 7; i++) {
            const folha = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.7), verde);
            const angulo = i / 7 * Math.PI * 2;
            folha.position.set(Math.cos(angulo) * 1.72, 3.12, Math.sin(angulo) * 1.72);
            folha.rotation.y = -angulo;
            folha.rotation.z = -0.3;
            grupo.add(folha);
        }
        tronco.rotation.z = 0.14;
        // O tronco inclinado termina bem no meio das folhas:
        // sem este deslocamento, a copa ficava fora do tronco.
        tronco.position.set(0.27, 1.7, 0);
        tronco.scale.y = 1.5;
        return grupo;
    }
    if (cenario === 'neve' || cenario === 'montanhas' || cenario === 'vulcao') {
        const verde = new THREE.MeshLambertMaterial({ color: cenario === 'neve' ? 0x1d5c46 : (cenario === 'vulcao' ? 0x24402c : 0x145c2e) });
        for (let i = 0; i < 3; i++) {
            const cone = new THREE.Mesh(new THREE.ConeGeometry(1.9 - i * 0.45, 2.6, 8), verde);
            cone.position.y = 3 + i * 1.5;
            cone.castShadow = true;
            grupo.add(cone);
        }
        if (cenario === 'neve') {
            const neve = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.1, 8),
                new THREE.MeshLambertMaterial({ color: 0xffffff }));
            neve.position.y = 6.6;
            grupo.add(neve);
        }
        return grupo;
    }
    if (cenario === 'cerrado') {
        // Árvore torta do cerrado, copa achatada.
        // O tronco torto inclina para o lado da copa e o topo
        // entra nela: antes inclinava para o lado contrário e
        // a copa ficava fora do tronco.
        tronco.rotation.z = -0.5;
        tronco.position.set(0.55, 1.45, 0);
        tronco.scale.y = 1.2;
        const copaTorta = new THREE.Mesh(new THREE.SphereGeometry(2.3, 10, 7),
            new THREE.MeshLambertMaterial({ color: 0x5c7a26 }));
        copaTorta.scale.y = 0.45;
        copaTorta.position.set(1.3, 3.6, 0);
        copaTorta.castShadow = true;
        grupo.add(copaTorta);
        return grupo;
    }
    const copa = new THREE.Mesh(new THREE.SphereGeometry(2.1, 10, 8),
        new THREE.MeshLambertMaterial({ color: 0x1e7a2e }));
    copa.position.y = 4.1;
    copa.castShadow = true;
    grupo.add(copa);
    const copa2 = new THREE.Mesh(new THREE.SphereGeometry(1.45, 9, 7),
        new THREE.MeshLambertMaterial({ color: 0x2a9440 }));
    copa2.position.set(0.75, 3.5, 0.3);
    grupo.add(copa2);
    return grupo;
}

function criarCenario(pista) {
    if (grupoCenario) {
        cena.remove(grupoCenario);
    }
    prepararAmostras(pista);
    grupoCenario = new THREE.Group();
    cena.background = new THREE.Color(pista.ceu);
    cena.fog = new THREE.Fog(pista.ceu, 260, 1150);
    luzAmbiente.intensity = pista.noite ? 0.55 : 0.85;
    sol.intensity = pista.noite ? 0.35 : 1.15;
    sol.color.set(pista.cenario === 'deserto' || pista.cenario === 'farol' || pista.cenario === 'vulcao' ? 0xffc98a : 0xffffff);

    const chao = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600),
        new THREE.MeshLambertMaterial({ color: pista.chao }));
    chao.rotation.x = -Math.PI / 2;
    chao.position.y = -0.08;
    chao.receiveShadow = true;
    grupoCenario.add(chao);

    if (pista.cenario === 'praia' || pista.cenario === 'farol' || pista.cenario === 'rio' ||
            pista.cenario === 'cachoeiras' || pista.cenario === 'baia') {
        const agua = new THREE.Mesh(new THREE.PlaneGeometry(2600, 900),
            new THREE.MeshLambertMaterial({ color: 0x1a7fc4 }));
        agua.rotation.x = -Math.PI / 2;
        agua.position.set(0, -0.04, -950);
        grupoCenario.add(agua);
    }

    const asfalto = faixaDaPista(LARGURA_PISTA, 0.02,
        new THREE.MeshLambertMaterial({ map: texturaAsfalto() }), 0);
    grupoCenario.add(asfalto);
    grupoCenario.add(zebras());
    grupoCenario.add(linhaDeChegada());
    grupoCenario.add(porticoLargada(pista));

    // Cenário dos dois lados, sempre longe de qualquer trecho da
    // pista para nada ficar no meio do asfalto.
    let semente = pistaAtual * 977 + 12345;
    function aleatorio() {
        semente = (semente * 1103515245 + 12345) % 2147483648;
        return semente / 2147483648;
    }
    const texturaPredios = (pista.cenario === 'cidade' || pista.cenario === 'baia') ? texturaPredio() : null;
    for (let i = 0; i < 260; i++) {
        const distancia = aleatorio() * comprimentoPista;
        const lado = aleatorio() > 0.5 ? 1 : -1;
        const afastamento = (pista.cenario === 'cidade' || pista.cenario === 'baia' ? 30 : 15) + aleatorio() * 85;
        // O tamanho do objeto entra na conta: prédio grande ao
        // lado de um trecho pode cair com a quina no meio de
        // outro trecho (era o prédio no meio da Baía da Lua).
        // Só entra se a quina ou a copa ficar fora do asfalto e
        // da zebra, com uma folga, medindo contra a pista toda.
        // Se não couber, tenta mais longe do mesmo lado.
        let objeto;
        let raioObjeto;
        let alturaObjeto = 0;
        if (pista.cenario === 'cidade' || (pista.cenario === 'baia' && aleatorio() > 0.35)) {
            const altura = 18 + aleatorio() * 46;
            const largura = 13 + aleatorio() * 10;
            const profundidade = 13 + aleatorio() * 10;
            objeto = new THREE.Mesh(new THREE.BoxGeometry(largura, altura, profundidade),
                new THREE.MeshBasicMaterial({ map: texturaPredios }));
            objeto.rotation.y = aleatorio() * Math.PI;
            raioObjeto = Math.hypot(largura, profundidade) / 2;
            alturaObjeto = altura / 2;
        } else {
            objeto = arvore(pista.cenario);
            const escala = 0.9 + aleatorio() * 1.5;
            objeto.scale.set(escala, escala, escala);
            objeto.rotation.y = aleatorio() * Math.PI * 2;
            raioObjeto = 3.4 * escala;
        }
        let colocado = false;
        [0, 30, 65].forEach(function (extra) {
            if (colocado) return;
            const p = posicaoNoMundo(distancia, lado * (afastamento + extra));
            if (distanciaDoMeioDaPista(p.x, p.z) <
                    LARGURA_PISTA / 2 + 1.1 + raioObjeto + 2) return;
            objeto.position.set(p.x, alturaObjeto, p.z);
            colocado = true;
        });
        if (colocado) grupoCenario.add(objeto);
    }

    // Postes de luz na Cidade Neon e arquibancadas na chegada.
    if (pista.noite) {
        const materialPoste = new THREE.MeshLambertMaterial({ color: 0x39424e });
        const materialLuz = new THREE.MeshBasicMaterial({ color: 0xfff2b0 });
        for (let d = 0; d < comprimentoPista; d += 55) {
            [-1, 1].forEach(function (lado) {
                const p = posicaoNoMundo(d, lado * (LARGURA_PISTA / 2 + 2.2));
                const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7.5, 6), materialPoste);
                poste.position.set(p.x, 3.75, p.z);
                grupoCenario.add(poste);
                const luz = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), materialLuz);
                luz.position.set(p.x, 7.6, p.z);
                grupoCenario.add(luz);
            });
        }
    }
    [-1, 1].forEach(function (lado) {
        // Arquibancada tem 46m de frente: a conta é pelo tamanho
        // dela contra a pista inteira, tentando mais longe se o
        // primeiro lugar encostar em outro trecho.
        let p = null;
        [38, 50, 64].forEach(function (afastamento) {
            if (p) return;
            const tentativa = posicaoNoMundo(35, lado * afastamento);
            if (distanciaDoMeioDaPista(tentativa.x, tentativa.z) >=
                    LARGURA_PISTA / 2 + 1.1 + 24.5 + 2) {
                p = tentativa;
            }
        });
        if (!p) return;
        const arquibancada = new THREE.Group();
        for (let degrau = 0; degrau < 5; degrau++) {
            const caixa = new THREE.Mesh(new THREE.BoxGeometry(46, 1.6, 3.2),
                new THREE.MeshLambertMaterial({ color: degrau % 2 ? 0x1450c8 : 0xd7dee6 }));
            // Degrau baixo perto da pista e os altos cada vez
            // mais longe dela: a arquibancada olha para a pista,
            // não de costas (na primeira pista ela estava ao
            // contrário, com a parte alta encostada na pista).
            caixa.position.set(0, 1 + degrau * 1.6, -degrau * 3.1 * lado);
            arquibancada.add(caixa);
        }
        arquibancada.position.set(p.x, 0, p.z);
        arquibancada.rotation.y = Math.atan2(p.dx, p.dz) + Math.PI / 2;
        grupoCenario.add(arquibancada);
    });

    // Montanhas ao fundo, com gelo na Serra Nevada e no Lago.
    if (pista.cenario === 'montanhas' || pista.cenario === 'neve' || pista.cenario === 'rio' ||
            pista.cenario === 'vulcao' || pista.cenario === 'cachoeiras') {
        for (let i = 0; i < 14; i++) {
            const angulo = i / 14 * Math.PI * 2 + aleatorio() * 0.3;
            const raio = 920 + aleatorio() * 240;
            const altura = 110 + aleatorio() * 120;
            const montanha = new THREE.Mesh(new THREE.ConeGeometry(190 + aleatorio() * 120, altura, 7),
                new THREE.MeshLambertMaterial({ color: pista.cenario === 'neve' ? 0x8fa8bc : (pista.cenario === 'vulcao' ? 0x3c3630 : 0x4a6b52) }));
            montanha.position.set(Math.cos(angulo) * raio, altura / 2 - 4, Math.sin(angulo) * raio);
            grupoCenario.add(montanha);
            if (pista.cenario === 'neve' || pista.cenario === 'montanhas' || pista.cenario === 'rio') {
                const gelo = new THREE.Mesh(new THREE.ConeGeometry(52, altura * 0.32, 7),
                    new THREE.MeshLambertMaterial({ color: 0xffffff }));
                gelo.position.set(montanha.position.x, altura - altura * 0.16 - 4, montanha.position.z);
                grupoCenario.add(gelo);
            }
        }
    }

    // Marcos das pistas novas, sempre longe de qualquer trecho.
    function lugarDoMarco(afastamento, folga) {
        // Procura dos dois lados, cada vez mais longe, e fica com o
        // lugar mais afastado de qualquer trecho da pista.
        let melhor = null;
        let melhorDistancia = 0;
        let adequado = null;
        [afastamento, -afastamento, afastamento * 1.5, -afastamento * 1.5,
         afastamento * 2, -afastamento * 2,
         afastamento * 2.8, -afastamento * 2.8].forEach(function (lado) {
            for (let d = 0; d < comprimentoPista; d += 25) {
                const p = posicaoNoMundo(d, lado);
                let distancia = 9999;
                for (let i = 0; i < amostras.length; i += 6) {
                    const a = amostras[i].posicao;
                    distancia = Math.min(distancia,
                        Math.hypot(a.x - p.x, a.z - p.z));
                }
                if (distancia > melhorDistancia) {
                    melhorDistancia = distancia;
                    melhor = p;
                }
                // Perto o bastante para aparecer, longe o bastante
                // para não encostar na pista.
                if (!adequado && distancia >= folga && distancia <= folga + 80) {
                    adequado = p;
                }
            }
        });
        return adequado || (melhorDistancia >= folga ? melhor : null);
    }
    if (pista.cenario === 'vulcao') {
        // Cone de 95m de raio: o centro fica a pelo menos 115m
        // do meio de qualquer trecho, para a base não encostar
        // no asfalto.
        const lugar = lugarDoMarco(-150, 115);
        if (lugar) {
            const vulcao = new THREE.Group();
            // Topo achatado de cratera (15m de raio), mesma base
            // de 95m e mesma altura de antes: a lava da cratera
            // encosta na boca do vulcão, sem ficar flutuando
            // por cima da ponta do cone.
            const cone = new THREE.Mesh(new THREE.CylinderGeometry(15, 95, 105, 24),
                new THREE.MeshLambertMaterial({ color: 0x33291f }));
            cone.position.y = 48;
            vulcao.add(cone);
            const lava = new THREE.Mesh(new THREE.CylinderGeometry(15, 16, 5, 24),
                new THREE.MeshBasicMaterial({ color: 0xff5a00 }));
            lava.position.y = 100;
            vulcao.add(lava);
            // Lava escorrendo colada na encosta, do mesmo lado
            // de antes (direção 28, 62): sai da borda da cratera
            // (raio 16m, altura 99m) e desce acompanhando a
            // inclinação do cone até a base (raio 92m, altura
            // 0), sem flutuar fora da pedra. Antes a caixa
            // ficava a uns 24m fora da encosta, no ar.
            const ladoLava = new THREE.Vector2(28, 62).normalize();
            const sobeLava = new THREE.Vector3(
                -0.606 * ladoLava.x, 0.795, -0.606 * ladoLava.y);
            const foraLava = new THREE.Vector3(
                0.795 * ladoLava.x, 0.606, 0.795 * ladoLava.y);
            const ladoRio = new THREE.Vector3(ladoLava.y, 0, -ladoLava.x);
            const rioLava = new THREE.Mesh(new THREE.BoxGeometry(7, 124, 2),
                new THREE.MeshBasicMaterial({ color: 0xff7a1a }));
            rioLava.quaternion.setFromRotationMatrix(
                new THREE.Matrix4().makeBasis(ladoRio, sobeLava, foraLava));
            // Centro no meio da encosta, meio enterrado na
            // pedra (0,4m para fora da superfície), para a
            // lava parecer escorrendo sobre ela.
            rioLava.position.set(54.2 * ladoLava.x, 49.7, 54.2 * ladoLava.y);
            vulcao.add(rioLava);
            vulcao.position.set(lugar.x, 0, lugar.z);
            grupoCenario.add(vulcao);
        }
    }
    if (pista.cenario === 'cachoeiras') {
        // Pedra, queda e laguinho ocupam uns 64m a partir do
        // centro: folga de 82m contra qualquer trecho.
        const lugar = lugarDoMarco(-105, 82);
        if (lugar) {
            const queda = new THREE.Group();
            const pedra = new THREE.Mesh(new THREE.BoxGeometry(70, 62, 26),
                new THREE.MeshLambertMaterial({ color: 0x5c6b5a }));
            pedra.position.y = 28;
            queda.add(pedra);
            const aguaQueda = new THREE.Mesh(new THREE.PlaneGeometry(17, 58),
                new THREE.MeshBasicMaterial({ color: 0xcfefff, side: THREE.DoubleSide }));
            aguaQueda.position.set(0, 29, 13.5);
            queda.add(aguaQueda);
            const lago = new THREE.Mesh(new THREE.CircleGeometry(30, 20),
                new THREE.MeshLambertMaterial({ color: 0x1a7fc4 }));
            lago.rotation.x = -Math.PI / 2;
            lago.position.set(0, 0.05, 34);
            queda.add(lago);
            queda.position.set(lugar.x, 0, lugar.z);
            queda.rotation.y = Math.atan2(lugar.dx, lugar.dz);
            grupoCenario.add(queda);
        }
    }
    if (pista.cenario === 'cerrado') {
        for (let i = 0; i < 7; i++) {
            const angulo = i / 7 * Math.PI * 2 + aleatorio() * 0.4;
            const raio = 1000 + aleatorio() * 280;
            const altura = 48 + aleatorio() * 42;
            const chapada = new THREE.Mesh(
                new THREE.CylinderGeometry(120 + aleatorio() * 80, 155 + aleatorio() * 85, altura, 9),
                new THREE.MeshLambertMaterial({ color: 0x9a6234 }));
            chapada.position.set(Math.cos(angulo) * raio, altura / 2 - 3, Math.sin(angulo) * raio);
            grupoCenario.add(chapada);
        }
    }

    // Farol do Porto do Farol.
    if (pista.cenario === 'farol') {
        const farol = new THREE.Group();
        for (let i = 0; i < 5; i++) {
            const parte = new THREE.Mesh(new THREE.CylinderGeometry(3.4 - i * 0.3, 3.7 - i * 0.3, 6, 12),
                new THREE.MeshLambertMaterial({ color: i % 2 ? 0xd81f26 : 0xffffff }));
            parte.position.y = 3 + i * 6;
            farol.add(parte);
        }
        const lampada = new THREE.Mesh(new THREE.SphereGeometry(2.1, 10, 8),
            new THREE.MeshBasicMaterial({ color: 0xfff2b0 }));
        lampada.position.y = 32;
        farol.add(lampada);
        let colocado = false;
        for (let d = 0; d < comprimentoPista && !colocado; d += 25) {
            const p = posicaoNoMundo(d, -95);
            if (longeDaPista(p.x, p.z, 55)) {
                farol.position.set(p.x, 0, p.z);
                colocado = true;
            }
        }
        if (colocado) grupoCenario.add(farol);
    }

    cena.add(grupoCenario);
}

// ===== Carro GT inteiro =====
// Carroceria desenhada pelo perfil de verdade de um GT: bico baixo,
// capô comprido, cabine recuada, para-lamas largos, entrada de ar
// lateral, difusor e aerofólio com placas laterais. Cada modelo muda
// um fio a altura da cabine, o aerofólio e as faixas.
const materiaisCarro = {};
const geometriasCarro = {};

function materialCarro(cor, metal, aspereza) {
    const chave = cor + '|' + metal + '|' + aspereza;
    if (!materiaisCarro[chave]) {
        materiaisCarro[chave] = new THREE.MeshStandardMaterial({
            color: new THREE.Color(cor),
            metalness: metal,
            roughness: aspereza
        });
    }
    return materiaisCarro[chave];
}

function caixaCarro(largura, altura, comprimento) {
    const chave = 'caixa|' + largura + '|' + altura + '|' + comprimento;
    if (!geometriasCarro[chave]) {
        geometriasCarro[chave] = new THREE.BoxGeometry(largura, altura, comprimento);
    }
    return geometriasCarro[chave];
}

// Perfil lateral do carro (frente para +x no desenho) extrudado na
// largura, com as quinas chanfradas: é o que tira o aspecto de caixa.
function perfilCarro(pontos, largura, chanfro) {
    const chave = 'perfil|' + largura + '|' + chanfro + '|' +
        pontos.map(function (p) { return p[0] + ',' + p[1]; }).join(';');
    if (geometriasCarro[chave]) return geometriasCarro[chave];
    const desenho = new THREE.Shape();
    desenho.moveTo(pontos[0][0], pontos[0][1]);
    for (let i = 1; i < pontos.length; i++) {
        desenho.lineTo(pontos[i][0], pontos[i][1]);
    }
    desenho.closePath();
    const profundidade = Math.max(0.1, largura - chanfro * 2);
    const geometria = new THREE.ExtrudeGeometry(desenho, {
        depth: profundidade,
        bevelEnabled: true,
        bevelThickness: chanfro,
        bevelSize: chanfro * 0.85,
        bevelSegments: 2,
        steps: 1
    });
    geometria.translate(0, 0, -profundidade / 2);
    geometria.rotateY(-Math.PI / 2);
    geometria.computeVertexNormals();
    geometriasCarro[chave] = geometria;
    return geometria;
}

function pecaCarro(grupo, geometria, material, x, y, z, sombra) {
    const peca = new THREE.Mesh(geometria, material);
    peca.position.set(x, y, z);
    if (sombra) peca.castShadow = true;
    grupo.add(peca);
    return peca;
}

function criarCarroGT(modeloIndice) {
    const modelo = MODELOS[modeloIndice];
    const grupo = new THREE.Group();
    // O corpo fica num grupo próprio: ele inclina um fio na curva e
    // no freio (suspensão), sem nunca girar junto com a direção.
    const corpoGrupo = new THREE.Group();
    grupo.add(corpoGrupo);
    const pintura = materialCarro(modelo.cor, 0.72, 0.28);
    const carbono = materialCarro('#101216', 0.25, 0.55);
    const pretoFosco = materialCarro('#0d0f12', 0.2, 0.72);
    const vidro = materialCarro('#0e1a26', 0.9, 0.12);
    const cromado = materialCarro('#d7dbe0', 0.95, 0.18);
    const tipo = modeloIndice % 4;
    const alturaCabine = [1.3, 1.24, 1.34, 1.27][tipo];
    const alturaAerofolio = [1.08, 1.18, 1.0, 1.24][tipo];

    // Carroceria principal pelo perfil: bico baixo e afilado, capô
    // subindo devagar, traseira alta e cortada, como GT de verdade.
    pecaCarro(corpoGrupo, perfilCarro([
        [2.52, 0.3], [2.46, 0.46], [2.12, 0.58], [1.45, 0.7],
        [0.55, 0.8], [-0.75, 0.86], [-1.85, 0.88], [-2.34, 0.84],
        [-2.42, 0.62], [-2.38, 0.3], [-2.1, 0.18], [2.05, 0.16]
    ], 1.86, 0.13), pintura, 0, 0, 0, true);
    // Ombros largos sobre as rodas traseiras.
    pecaCarro(corpoGrupo, perfilCarro([
        [0.35, 0.72], [-0.7, 0.9], [-1.85, 0.94], [-2.36, 0.86],
        [-2.4, 0.58], [-2.3, 0.42], [0.2, 0.5]
    ], 1.98, 0.1), pintura, 0, 0, 0, true);
    // Cabine de vidro recuada, com o teto pintado por cima.
    pecaCarro(corpoGrupo, perfilCarro([
        [1.12, 0.8], [0.58, alturaCabine - 0.16], [0.02, alturaCabine],
        [-0.78, alturaCabine - 0.03], [-1.34, 1.02], [-1.62, 0.84]
    ], 1.34, 0.12), vidro, 0, 0, 0, true);
    pecaCarro(corpoGrupo, perfilCarro([
        [0.42, alturaCabine - 0.04], [-0.05, alturaCabine + 0.035],
        [-0.72, alturaCabine + 0.02], [-1.05, alturaCabine - 0.14]
    ] , 1.22, 0.07), pintura, 0, 0, 0, false);
    // Coluna central e friso da janela.
    [-1, 1].forEach(function (lado) {
        const coluna = pecaCarro(corpoGrupo, caixaCarro(0.05, 0.42, 0.09),
            pintura, lado * 0.68, 1.02, -0.52, false);
        coluna.rotation.x = 0.28;
    });

    // Faixas de corrida no capô, teto e tampa traseira.
    const corFaixa = modeloIndice % 3 === 0 ? '#f5f5f5'
        : (modeloIndice % 3 === 1 ? '#14181d' : '#ffd400');
    const materialFaixa = materialCarro(corFaixa, 0.55, 0.35);
    [-0.3, 0.3].forEach(function (x) {
        const faixaCapo = pecaCarro(corpoGrupo, caixaCarro(0.3, 0.035, 1.85),
            materialFaixa, x, 0.745, 1.32, false);
        faixaCapo.rotation.x = 0.105;
        const faixaTeto = pecaCarro(corpoGrupo, caixaCarro(0.28, 0.035, 1.15),
            materialFaixa, x * 0.92, alturaCabine + 0.065, -0.34, false);
        faixaTeto.rotation.x = -0.02;
        pecaCarro(corpoGrupo, caixaCarro(0.3, 0.035, 0.95),
            materialFaixa, x, 0.915, -1.88, false);
    });
    // Saídas de ar do capô.
    [-0.58, 0.58].forEach(function (x) {
        for (let i = 0; i < 3; i++) {
            const saida = pecaCarro(corpoGrupo, caixaCarro(0.34, 0.025, 0.09),
                pretoFosco, x, 0.71 - i * 0.018, 1.72 - i * 0.17, false);
            saida.rotation.x = 0.12;
        }
    });

    // Frente: grade larga, faróis afilados com luz diurna, splitter
    // de carbono e aletinhas nos cantos.
    const grade = pecaCarro(corpoGrupo, caixaCarro(1.34, 0.26, 0.1),
        pretoFosco, 0, 0.34, 2.58, false);
    grade.rotation.x = -0.12;
    pecaCarro(corpoGrupo, caixaCarro(1.98, 0.07, 0.52), carbono, 0, 0.13, 2.5, false);
    [-1, 1].forEach(function (lado) {
        const farol = pecaCarro(corpoGrupo, caixaCarro(0.52, 0.13, 0.3),
            materialCarro('#cfe4f2', 0.9, 0.1), lado * 0.64, 0.56, 2.46, false);
        farol.rotation.y = -lado * 0.32;
        farol.rotation.x = -0.1;
        const luzDiurna = pecaCarro(corpoGrupo, caixaCarro(0.46, 0.045, 0.06),
            new THREE.MeshBasicMaterial({ color: 0xeaf6ff }),
            lado * 0.64, 0.6, 2.62, false);
        luzDiurna.rotation.y = -lado * 0.32;
        const aleta = pecaCarro(corpoGrupo, caixaCarro(0.3, 0.035, 0.24),
            carbono, lado * 0.94, 0.3, 2.42, false);
        aleta.rotation.z = lado * 0.18;
        const entradaFrente = pecaCarro(corpoGrupo, caixaCarro(0.34, 0.2, 0.08),
            pretoFosco, lado * 0.78, 0.3, 2.56, false);
        entradaFrente.rotation.y = -lado * 0.18;
    });

    // Laterais: entrada de ar atrás da porta, saiote de carbono,
    // vinco da porta, maçaneta e retrovisor no braço.
    [-1, 1].forEach(function (lado) {
        const entrada = pecaCarro(corpoGrupo, perfilCarro([
            [0.18, 0.78], [-0.55, 0.84], [-1.05, 0.72], [-0.95, 0.44],
            [-0.2, 0.42], [0.12, 0.56]
        ], 0.08, 0.03), pretoFosco, lado * 0.94, 0, -0.55, false);
        entrada.rotation.y = 0;
        pecaCarro(corpoGrupo, caixaCarro(0.1, 0.14, 2.15), carbono,
            lado * 0.93, 0.2, -0.05, false);
        const vinco = pecaCarro(corpoGrupo, caixaCarro(0.03, 0.035, 1.55),
            pretoFosco, lado * 0.945, 0.66, 0.42, false);
        vinco.rotation.x = -0.05;
        pecaCarro(corpoGrupo, caixaCarro(0.04, 0.045, 0.24), carbono,
            lado * 0.95, 0.78, -0.08, false);
        const bracoEspelho = pecaCarro(corpoGrupo, caixaCarro(0.24, 0.05, 0.06),
            carbono, lado * 0.82, 1.0, 0.72, false);
        bracoEspelho.rotation.z = lado * 0.22;
        const espelho = pecaCarro(corpoGrupo, caixaCarro(0.1, 0.17, 0.3),
            pintura, lado * 0.97, 1.05, 0.72, false);
        espelho.rotation.y = lado * 0.15;
        pecaCarro(corpoGrupo, caixaCarro(0.04, 0.13, 0.24), vidro,
            lado * 0.97, 1.05, 0.56, false);
    });

    // Para-lamas musculosos e arcos escuros em volta das rodas.
    const geometriaParalama = new THREE.SphereGeometry(1, 14, 10);
    const geometriaArco = new THREE.TorusGeometry(0.45, 0.06, 8, 18, Math.PI);
    [-1, 1].forEach(function (lado) {
        [[1.58, 0.62], [-1.58, 0.68]].forEach(function (posicao) {
            const paralama = pecaCarro(corpoGrupo, geometriaParalama, pintura,
                lado * 0.84, posicao[1], posicao[0], true);
            paralama.scale.set(0.24, 0.3, 0.68);
            const arco = pecaCarro(corpoGrupo, geometriaArco, pretoFosco,
                lado * 0.95, 0.4, posicao[0], false);
            arco.rotation.y = Math.PI / 2;
        });
    });

    // Traseira: barra de lanternas, difusor com aletas, escapamentos
    // e placa. Aerofólio com pescoço de cisne e placas laterais.
    pecaCarro(corpoGrupo, caixaCarro(1.62, 0.13, 0.08),
        new THREE.MeshBasicMaterial({ color: 0xd81f2e }), 0, 0.72, -2.56, false);
    pecaCarro(corpoGrupo, caixaCarro(1.7, 0.26, 0.1), pretoFosco, 0, 0.4, -2.52, false);
    pecaCarro(corpoGrupo, caixaCarro(0.62, 0.2, 0.05),
        materialCarro('#e8e8e8', 0.3, 0.5), 0, 0.57, -2.58, false);
    for (let i = 0; i < 5; i++) {
        const aleta = pecaCarro(corpoGrupo, caixaCarro(0.045, 0.17, 0.4),
            carbono, -0.64 + i * 0.32, 0.2, -2.5, false);
        aleta.rotation.x = 0.32;
    }
    const geometriaEscape = new THREE.CylinderGeometry(0.065, 0.065, 0.22, 12);
    [-0.52, 0.52].forEach(function (x) {
        const escape = pecaCarro(corpoGrupo, geometriaEscape, cromado, x, 0.34, -2.6, false);
        escape.rotation.x = Math.PI / 2;
        const boca = pecaCarro(corpoGrupo, new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12),
            pretoFosco, x, 0.34, -2.71, false);
        boca.rotation.x = Math.PI / 2;
    });
    [-0.42, 0.42].forEach(function (x) {
        const pescoco = pecaCarro(corpoGrupo,
            caixaCarro(0.09, alturaAerofolio - 0.72, 0.34), carbono,
            x, (alturaAerofolio + 0.78) / 2, -2.08, false);
        pescoco.rotation.x = 0.34;
    });
    const asa = pecaCarro(corpoGrupo, caixaCarro(1.98, 0.07, 0.52), carbono,
        0, alturaAerofolio, -2.3, true);
    asa.rotation.x = -0.16;
    const abaAsa = pecaCarro(corpoGrupo, caixaCarro(1.98, 0.16, 0.045), carbono,
        0, alturaAerofolio + 0.05, -2.54, false);
    abaAsa.rotation.x = -0.16;
    [-1, 1].forEach(function (lado) {
        const placa = pecaCarro(corpoGrupo, caixaCarro(0.05, 0.34, 0.66), carbono,
            lado * 0.99, alturaAerofolio - 0.02, -2.3, false);
        placa.rotation.x = -0.08;
    });

    // Rodas: pivô de direção separado do giro. Quem vira na curva é
    // só a roda da frente; o corpo continua alinhado com a pista.
    // Traseiras mais largas e um fio maiores, como GT de verdade.
    const rodas = [];
    const rodasFrente = [];
    const materialPneu = materialCarro('#0b0d0f', 0.05, 0.92);
    const materialAro = materialCarro('#2b2f36', 0.9, 0.3);
    const materialDisco = materialCarro('#9aa0a8', 0.9, 0.35);
    const materialPinca = materialCarro('#c81e28', 0.4, 0.4);
    [[-0.96, 1.58, true], [0.96, 1.58, true], [-0.97, -1.58, false], [0.97, -1.58, false]]
        .forEach(function (posicao) {
            const frente = posicao[2];
            const raio = frente ? 0.37 : 0.39;
            const larguraPneu = frente ? 0.3 : 0.37;
            const pivo = new THREE.Group();
            pivo.position.set(posicao[0], raio, posicao[1]);
            const giro = new THREE.Group();
            pivo.add(giro);
            const pneu = pecaCarro(giro,
                new THREE.CylinderGeometry(raio, raio, larguraPneu, 24),
                materialPneu, 0, 0, 0, true);
            pneu.rotation.z = Math.PI / 2;
            // Ombro arredondado do pneu.
            [-1, 1].forEach(function (ladoPneu) {
                const ombro = pecaCarro(giro,
                    new THREE.TorusGeometry(raio - 0.045, 0.05, 8, 24),
                    materialPneu, ladoPneu * (larguraPneu / 2 - 0.02), 0, 0, false);
                ombro.rotation.y = Math.PI / 2;
            });
            const disco = pecaCarro(giro,
                new THREE.CylinderGeometry(0.19, 0.19, larguraPneu * 0.5, 18),
                materialDisco, 0, 0, 0, false);
            disco.rotation.z = Math.PI / 2;
            const aro = pecaCarro(giro,
                new THREE.CylinderGeometry(0.235, 0.235, larguraPneu + 0.02, 18),
                materialAro, 0, 0, 0, false);
            aro.rotation.z = Math.PI / 2;
            // Cinco raios duplos e cubo: o giro aparece de verdade.
            for (let raioAro = 0; raioAro < 5; raioAro++) {
                const angulo = raioAro * Math.PI * 2 / 5;
                [-0.055, 0.055].forEach(function (desvio) {
                    const raioMesh = pecaCarro(giro,
                        caixaCarro(larguraPneu + 0.05, 0.055, 0.42),
                        cromado, 0, Math.sin(angulo + desvio) * 0.1,
                        Math.cos(angulo + desvio) * 0.1, false);
                    raioMesh.rotation.x = -(angulo + desvio);
                });
            }
            const cubo = pecaCarro(giro,
                new THREE.CylinderGeometry(0.075, 0.075, larguraPneu + 0.07, 12),
                materialAro, 0, 0, 0, false);
            cubo.rotation.z = Math.PI / 2;
            grupo.add(pivo);
            rodas.push(giro);
            if (frente) rodasFrente.push(pivo);
            // Pinça do freio parada atrás do disco (não gira junto).
            pecaCarro(pivo, caixaCarro(larguraPneu * 0.7, 0.16, 0.1),
                materialPinca, 0, 0.1, -0.15, false);
        });
    grupo.userData.rodas = rodas;
    grupo.userData.rodasFrente = rodasFrente;
    grupo.userData.corpo = corpoGrupo;
    return grupo;
}

// ===== Pilotos e sessão =====
function criarPilotos() {
    pilotos.forEach(function (piloto) {
        if (piloto.grupo) cena.remove(piloto.grupo);
    });
    pilotos = [];
    for (let modelo = 0; modelo < 12; modelo++) {
        for (let carro = 0; carro < 2; carro++) {
            const id = modelo * 2 + carro;
            const ehJogador = modelo === modeloJogador && carro === 0;
            const grupo = criarCarroGT(modelo);
            cena.add(grupo);
            pilotos.push({
                id: id,
                modelo: modelo,
                nome: ehJogador ? nomeExibicaoJogador() : NOMES_PILOTOS[id],
                ehJogador: ehJogador,
                grupo: grupo,
                progresso: 0,
                faixa: 0,
                faixaAlvo: 0,
                velocidade: 0,
                // Ritmo dos adversários: 21,62 a 22,31, um fio
                // abaixo do jogador, espalhado de verdade.
                ritmo: ehJogador ? VELOCIDADE_MAXIMA
                    : 21.62 + (id * 37 % 24) / 23 * 0.69,
                estilo: id % 3,           // agressivo, equilibrado, conservador
                oscilacao: Math.random() * Math.PI * 2,
                perda: 0,                 // pontos de velocidade perdidos
                tempoRecuperacao: 0,
                recuperacaoTotal: 1,
                tocandoLateral: false,
                contatoCom: -1,
                tempoContato: 0,
                erroAte: 0,
                proximoErro: 6 + Math.random() * 18,
                terminou: false,
                tempoFinal: 0,
                giroRodas: 0,
                direcaoVisual: 0,
                rumo: 0,                  // rumo do jogador em relação à pista
                foraDaPista: false,
                faixaAnterior: 0,
                velocidadeAnterior: 0,
                inclinacaoLateral: 0,
                inclinacaoFrente: 0,
                escorregamentoVisual: 0
            });
        }
    }
}

function jogador() {
    return pilotos.find(function (p) { return p.ehJogador; });
}

function classificacaoAtual() {
    return pilotos.slice().sort(function (a, b) {
        return b.progresso - a.progresso;
    });
}

function posicaoDoJogador() {
    const ordem = classificacaoAtual();
    return ordem.findIndex(function (p) { return p.ehJogador; }) + 1;
}

function aplicarPunicao(piloto, perda, tempoRecuperacao) {
    // A punição maior manda: não soma duas ao mesmo tempo.
    if (perda >= piloto.perda) {
        piloto.perda = perda;
        piloto.tempoRecuperacao = tempoRecuperacao;
        piloto.recuperacaoTotal = tempoRecuperacao;
    }
}

function tetoVelocidade(piloto) {
    let teto = piloto.ritmo - piloto.perda;
    // Vácuo atrás de outro carro, perto e na mesma faixa.
    for (let i = 0; i < pilotos.length; i++) {
        const outro = pilotos[i];
        if (outro === piloto) continue;
        const distancia = distanciaNaPista(outro.progresso, piloto.progresso);
        if (distancia > 4 && distancia < 22 && Math.abs(outro.faixa - piloto.faixa) < 2.1) {
            teto += piloto.ehJogador ? VACUO_JOGADOR : VACUO_ADVERSARIO;
            break;
        }
    }
    if (!piloto.ehJogador) teto = Math.min(teto, TETO_ADVERSARIO - piloto.perda);
    return Math.max(4, teto);
}

function prepararSessao(novaEtapa) {
    etapa = novaEtapa;
    fase = 'contagem';
    tempoContagem = 3.6;
    tempoSessao = 0;
    tempoVoltaAtual = 0;
    melhorVoltaSessao = 0;
    voltasCompletasJogador = 0;
    resultadoAplicado = false;
    pausado = false;
    direcaoSegurada = 0;
    derrapando = false;
    direcaoSuaveJogador = 0;
    criarCenario(PISTAS[pistaAtual]);
    criarPilotos();
    const eu = jogador();
    if (etapa === 'qualify') {
        melhorVoltaQualify = 0;
        pilotos.forEach(function (piloto) {
            piloto.grupo.visible = piloto.ehJogador;
            piloto.progresso = -30;
            piloto.faixa = 0;
            piloto.velocidade = 0;
        });
        eu.progresso = -30;
    } else {
        // Grade na ordem do qualify, duas colunas dentro da pista.
        gradeOrdem.forEach(function (id, posicao) {
            const piloto = pilotos[id];
            piloto.grupo.visible = true;
            piloto.progresso = -14 - Math.floor(posicao / 2) * 10;
            piloto.faixa = posicao % 2 === 0 ? -2.3 : 2.3;
            piloto.faixaAlvo = piloto.faixa;
            piloto.velocidade = 0;
        });
    }
    progressoAnteriorJogador = eu.progresso;
    posicionarCarros(0);
    mostrarTela(null);
    elemento('painel-informacoes').classList.remove('oculto');
    elemento('velocimetro').classList.remove('oculto');
    elemento('fps').classList.remove('oculto');
    elemento('controles-topo').classList.remove('oculto');
    elemento('controles-direcao').classList.remove('oculto');
    elemento('botao-encerrar-qualify').classList.add('oculto');
    elemento('painel-modelo').textContent = MODELOS[modeloJogador].nome.toUpperCase();
    elemento('botao-pausar').textContent = 'Pausar';
    iniciarSomMotor();
}

function iniciarQualify() {
    prepararSessao('qualify');
    mostrarMensagem('Qualify: 3 voltas sozinho. Boa volta!');
}

function encerrarQualify() {
    if (etapa !== 'qualify' || voltasCompletasJogador < 1) return;
    pararSomMotor();
    const tempoJogador = melhorVoltaQualify || tempoVoltaAtual || 60;
    // Tempos dos adversários pelo ritmo de cada um, sem olhar a
    // volta do jogador. A referência é a volta de uns 40s do GT.
    const tempos = pilotos.map(function (piloto) {
        if (piloto.ehJogador) return { id: piloto.id, tempo: tempoJogador };
        const fator = VELOCIDADE_MAXIMA / piloto.ritmo;
        const variacao = 0.995 + ((piloto.id * 53) % 17) / 17 * 0.02;
        return { id: piloto.id, tempo: comprimentoPista / (22.68 * 3.45) * fator * variacao };
    });
    tempos.sort(function (a, b) { return a.tempo - b.tempo; });
    // Qualify justo, sem limite de posição: vale o tempo de
    // verdade da volta dele contra o ritmo de cada adversário.
    // Volta boa pode dar a pole; volta lenta, os outros passam
    // na frente e ele larga atrás. Ninguém ganha nem perde
    // posição de presente.
    gradeOrdem = tempos.map(function (t) { return t.id; });
    etapa = 'grade';
    fase = 'menu';
    const posicao = gradeOrdem.findIndex(function (id) { return pilotos[id].ehJogador; }) + 1;
    elemento('texto-grade').textContent =
        PISTAS[pistaAtual].nome + ' · seu melhor tempo ' + formatarTempo(tempoJogador) +
        ' · você larga em ' + posicao + 'º' +
        (posicao === 1 ? ' · pole position!' : '') +
        ' · corrida de ' + voltasCorrida + ' voltas';
    elemento('lista-grade').innerHTML = tempos.map(function (registro, i) {
        const piloto = pilotos[registro.id];
        return linhaLista(i + 1, piloto, formatarTempo(registro.tempo));
    }).join('');
    elemento('botao-largar').textContent = '🏁 Iniciar a corrida · ' + voltasCorrida + ' voltas';
    esconderControlesCorrida();
    mostrarTela('tela-grade');
}

function linhaLista(posicao, piloto, detalhe) {
    const medalha = posicao === 1 ? '🥇 ' : posicao === 2 ? '🥈 ' : posicao === 3 ? '🥉 ' : '';
    return '<div class="linha-lista' + (piloto.ehJogador ? ' jogador' : '') + '">' +
        '<span class="posicao">' + posicao + 'º</span>' +
        '<span class="amostra-cor" style="background:' + MODELOS[piloto.modelo].cor + '"></span>' +
        '<span class="nome-piloto">' + medalha + piloto.nome +
        ' <small>(' + MODELOS[piloto.modelo].nome + ')</small></span>' +
        '<span class="detalhe-piloto">' + detalhe + '</span></div>';
}

function esconderControlesCorrida() {
    elemento('painel-informacoes').classList.add('oculto');
    elemento('velocimetro').classList.add('oculto');
    elemento('fps').classList.add('oculto');
    elemento('controles-topo').classList.add('oculto');
    elemento('controles-direcao').classList.add('oculto');
    elemento('contagem').classList.add('oculto');
    elemento('mensagem-central').classList.add('oculto');
}

function mostrarTela(id) {
    ['tela-menu', 'tela-grade', 'tela-resultado', 'tela-tabela', 'tela-leia-me']
        .forEach(function (tela) {
            elemento(tela).classList.toggle('oculto', tela !== id);
        });
    elemento('minimapa').style.display = id ? 'none' : 'block';
}

// ===== Direção e física =====
function atualizarJogador(passo) {
    const eu = jogador();
    const curvatura = curvaturaEm(eu.progresso);
    const curvaturaFrente = curvaturaEm(eu.progresso + 12);
    const direcao = (teclas.direita ? 1 : 0) - (teclas.esquerda ? 1 : 0);
    const velocidadeMs = eu.velocidade * 3.45;
    const foraDoAsfalto = Math.max(0, Math.abs(eu.faixa) - BORDA_ASFALTO);

    // Direção como estava antes da v2.0, com uma ajuda bem
    // pouquinha na curva (v2.2): apertar o botão aponta o bico
    // para o lado dele e, soltando, o volante centra e o carro
    // firma, sem atravessar a pista. A ajuda é só de 15% no giro
    // da pista — ela só ajuda a manter o rumo na curva, não
    // puxa o carro para dentro da pista nem para o meio dela:
    // a faixa continua onde o jogador colocar. Sem virar numa
    // curva forte, o carro passa direto, sai da pista e perde
    // velocidade; quem faz a curva continua sendo o jogador,
    // segurando o botão para o lado dela. Fora do asfalto a
    // direção responde um fio menos, sem impedir a volta.
    direcaoSuaveJogador += (direcao - direcaoSuaveJogador) *
        Math.min(1, passo * 14);
    if (direcao === 0 && Math.abs(direcaoSuaveJogador) < 0.01) {
        direcaoSuaveJogador = 0;
    }
    const denominador = Math.max(0.55, 1 - curvatura * eu.faixa);
    const rumoAlvo = direcaoSuaveJogador *
        (foraDoAsfalto > 0 ? 0.19 : 0.24);
    const centraVolante = foraDoAsfalto > 0 ? 2.4 : 3.0;
    // 0,85 é a ajudinha: a pista girando empurra o rumo para
    // fora da curva a 85% do giro inteiro. Nada aqui mexe na
    // faixa do carro — manter dentro da pista é com o jogador.
    const giroDaPista = curvatura * velocidadeMs * 0.85 *
        Math.cos(eu.rumo) / denominador;
    eu.rumo += ((rumoAlvo - eu.rumo) * centraVolante - giroDaPista) * passo;
    eu.rumo = limitar(eu.rumo, -0.42, 0.42);
    eu.faixa += velocidadeMs * Math.sin(eu.rumo) * passo;
    // Rodas da frente viram rápido, mas sem pular de um quadro
    // para o outro (era uma das causas da roda tremendo).
    const mudancaDirecao = (direcao * 0.5 - eu.direcaoVisual) *
        Math.min(1, passo * 12);
    eu.direcaoVisual += limitar(mudancaDirecao, -4 * passo, 4 * passo);

    // Derrapagem: segurar a direção para o lado da curva forte por
    // mais de 1,5s. Som grave contínuo até soltar o botão.
    const virandoParaCurva = direcao !== 0 &&
        Math.sign(direcao) === Math.sign(curvaturaFrente)
        && Math.abs(curvaturaFrente) > 0.0045 && eu.velocidade > 9;
    if (virandoParaCurva) {
        direcaoSegurada += passo;
        if (direcaoSegurada > TEMPO_DIRECAO_CURVA && !derrapando) {
            derrapando = true;
            aplicarPunicao(eu, PERDA_DERRAPAGEM, TEMPO_RECUPERACAO_DERRAPAGEM);
        }
    } else {
        direcaoSegurada = 0;
        if (direcao === 0) derrapando = false;
    }
    atualizarSomDerrapagem(derrapando && direcao !== 0);

    // Lateral da pista: encostou, perde 3 pontos uma vez por toque.
    if (Math.abs(eu.faixa) > TOQUE_LATERAL) {
        if (!eu.tocandoLateral && eu.velocidade > 6) {
            aplicarPunicao(eu, PERDA_LATERAL, TEMPO_RECUPERACAO_LATERAL);
            mostrarMensagem('Tocou na lateral: perdeu velocidade');
        }
        eu.tocandoLateral = true;
    } else if (Math.abs(eu.faixa) < TOQUE_LATERAL - 0.5) {
        eu.tocandoLateral = false;
    }

    // Saiu do asfalto, perde velocidade de verdade: com as rodas
    // fora o teto já cai e, com o carro todo fora, fica bem mais
    // lento até voltar para a pista. A área de escape tem fim;
    // encostando nela, o carro raspa, perde mais velocidade e o
    // rumo volta a acompanhar a pista para poder retornar.
    const foraAgora = Math.max(0, Math.abs(eu.faixa) - BORDA_ASFALTO);
    if (foraAgora > 0.35 && !eu.foraDaPista && eu.velocidade > 6) {
        mostrarMensagem('Saiu da pista: perdendo velocidade');
    }
    eu.foraDaPista = foraAgora > 0.35;
    if (Math.abs(eu.faixa) >= LIMITE_ESCAPE) {
        eu.faixa = limitar(eu.faixa, -LIMITE_ESCAPE, LIMITE_ESCAPE);
        if (Math.sign(eu.rumo) === Math.sign(eu.faixa)) {
            // Raspando no fim do escape: não atravessa, o rumo
            // volta a acompanhar a pista e a velocidade fica no
            // teto de fora da pista, sem travar o carro lá.
            eu.rumo -= Math.sign(eu.rumo) *
                Math.min(Math.abs(eu.rumo), 1.8 * passo);
            eu.velocidade = Math.min(eu.velocidade, 9.52);
        }
    }

    let teto = tetoVelocidade(eu);
    if (foraAgora > 0) {
        teto = Math.min(teto, Math.max(9.52, 18.48 - foraAgora * 4.7));
    }
    if (teclas.freio) {
        eu.velocidade = Math.max(0, eu.velocidade - 14.56 * passo);
    } else if (eu.velocidade < teto) {
        const aceleracao = 5.38 * (foraAgora > 0 ? 0.45 : 1);
        eu.velocidade = Math.min(teto,
            eu.velocidade + aceleracao * passo * (1 - eu.velocidade / 33.6));
    } else {
        eu.velocidade = Math.max(teto,
            eu.velocidade - (foraAgora > 0 ? 7.28 : 7.84) * passo);
    }
    eu.progresso += eu.velocidade * 3.45 * Math.cos(eu.rumo) /
        denominador * passo;
}

function atualizarAdversario(piloto, passo) {
    const curvaturaFrente = curvaturaEm(piloto.progresso + 45);
    // Linha de corrida: abre antes da curva e fecha no meio dela,
    // cada um com seu jeito e um erro de vez em quando.
    let alvo = limitar(-curvaturaFrente * 260, -4.4, 4.4);
    alvo += Math.sin(tempoSessao * 0.35 + piloto.oscilacao) * 0.7;
    piloto.proximoErro -= passo;
    if (piloto.proximoErro <= 0) {
        piloto.erroAte = tempoSessao + 0.8 + Math.random() * 0.9;
        piloto.proximoErro = 9 + Math.random() * 22;
    }
    if (tempoSessao < piloto.erroAte) {
        alvo += (piloto.id % 2 ? 1 : -1) * 1.7;
    }
    // Disputa: carro mais lento logo à frente, escolhe o lado
    // livre e tenta passar, como uma pessoa disputando.
    let carroFrente = null;
    let distanciaFrente = 999;
    pilotos.forEach(function (outro) {
        if (outro === piloto) return;
        const distancia = distanciaNaPista(outro.progresso, piloto.progresso);
        if (distancia > 0 && distancia < distanciaFrente) {
            distanciaFrente = distancia;
            carroFrente = outro;
        }
    });
    if (carroFrente && distanciaFrente < 34 && Math.abs(carroFrente.faixa - piloto.faixa) < 2.4) {
        const agressividade = piloto.estilo === 0 ? 1 : piloto.estilo === 1 ? 0.75 : 0.5;
        if (carroFrente.velocidade < piloto.velocidade + 0.25 * agressividade) {
            const lado = carroFrente.faixa > 0 ? -1 : 1;
            alvo = limitar(carroFrente.faixa + lado * 2.6, -5.3, 5.3);
        }
    }
    // Largada ordenada: segura a faixa da grade e espalha devagar.
    if (etapa === 'corrida' && tempoSessao < 7) {
        const mistura = limitar((tempoSessao - 2.5) / 4.5, 0, 1);
        alvo = piloto.faixaAlvo + (alvo - piloto.faixaAlvo) * mistura;
    }
    piloto.faixaAlvo = alvo;
    const velocidadeLateral = 2.1 + (piloto.estilo === 0 ? 0.7 : 0);
    const diferenca = alvo - piloto.faixa;
    piloto.faixa += limitar(diferenca, -velocidadeLateral * passo, velocidadeLateral * passo);
    // A curva empurra os adversários igual ao jogador.
    const velocidadeMs = piloto.velocidade * 3.45;
    piloto.faixa -= curvaturaEm(piloto.progresso + 12) * velocidadeMs * velocidadeMs * 0.038 * passo;
    const direcaoAlvo = limitar(diferenca * 0.26, -0.5, 0.5);
    // Direção visual suave e com limite de giro por passo: quando
    // o alvo muda de lado de repente (disputa, erro, contato), a
    // roda acompanha sem tremer nem pular.
    const mudancaDirecao = (direcaoAlvo - piloto.direcaoVisual) *
        Math.min(1, passo * 5);
    piloto.direcaoVisual += limitar(mudancaDirecao, -2.2 * passo, 2.2 * passo);

    // Lateral igual para todos.
    if (Math.abs(piloto.faixa) > TOQUE_LATERAL) {
        if (!piloto.tocandoLateral && piloto.velocidade > 6) {
            aplicarPunicao(piloto, PERDA_LATERAL, TEMPO_RECUPERACAO_LATERAL);
        }
        piloto.tocandoLateral = true;
    } else if (Math.abs(piloto.faixa) < TOQUE_LATERAL - 0.5) {
        piloto.tocandoLateral = false;
    }
    piloto.faixa = limitar(piloto.faixa, -LIMITE_LATERAL, LIMITE_LATERAL);

    // Ritmo oscilando um fio, como pessoa: ninguém anda travado
    // no mesmo número a corrida inteira.
    const ritmoMomento = piloto.ritmo + Math.sin(tempoSessao * 0.22 + piloto.oscilacao * 3) * 0.10;
    let teto = tetoVelocidade(piloto);
    teto = Math.min(teto, ritmoMomento - piloto.perda +
        (teto > piloto.ritmo - piloto.perda ? VACUO_ADVERSARIO : 0));
    if (piloto.velocidade < teto) {
        piloto.velocidade = Math.min(teto, piloto.velocidade + 5.10 * passo * (1 - piloto.velocidade / 33.6));
    } else {
        piloto.velocidade = Math.max(teto, piloto.velocidade - 7.84 * passo);
    }
    piloto.progresso += piloto.velocidade * 3.45 * passo;
}

function resolverContatos() {
    // Batida: quem bate atrás perde 5 pontos, uma vez por
    // encostada, fica atrás e não atravessa. Quem foi batido
    // não perde nada nem é empurrado. Vale nos dois sentidos.
    for (let i = 0; i < pilotos.length; i++) {
        for (let j = 0; j < pilotos.length; j++) {
            if (i === j) continue;
            const tras = pilotos[i];
            const frente = pilotos[j];
            if (etapa === 'qualify' && (!tras.ehJogador || !frente.ehJogador)) continue;
            const distancia = distanciaNaPista(frente.progresso, tras.progresso);
            if (distancia > 0 && distancia < 5.6 && Math.abs(frente.faixa - tras.faixa) < 1.85) {
                if (tempoSessao - tras.tempoContato > 2.2) {
                    if (tras.velocidade > 5) {
                        aplicarPunicao(tras, PERDA_BATIDA, TEMPO_RECUPERACAO_BATIDA);
                        if (tras.ehJogador) {
                            mostrarMensagem('Bateu: perdeu 5 pontos de velocidade');
                        }
                    }
                    tras.contatoCom = frente.id;
                    tras.tempoContato = tempoSessao;
                }
                // Fica atrás, sem passar por cima: só passa abrindo
                // espaço ao lado.
                if (distancia < 5.5 && Math.abs(frente.faixa - tras.faixa) < 1.55) {
                    tras.progresso = frente.progresso - 5.5;
                    tras.velocidade = Math.min(tras.velocidade, frente.velocidade);
                }
            }
        }
    }
    // Toque de lado: separa as carrocerias sem punir ninguém.
    for (let i = 0; i < pilotos.length; i++) {
        for (let j = i + 1; j < pilotos.length; j++) {
            const a = pilotos[i];
            const b = pilotos[j];
            const distancia = Math.abs(distanciaNaPista(a.progresso, b.progresso));
            const lateral = b.faixa - a.faixa;
            if (distancia < 4.4 && Math.abs(lateral) < 1.92 && Math.abs(lateral) > 0.01) {
                const empurrao = (1.92 - Math.abs(lateral)) / 2 * Math.sign(lateral);
                const limiteA = a.ehJogador ? LIMITE_ESCAPE : LIMITE_LATERAL;
                const limiteB = b.ehJogador ? LIMITE_ESCAPE : LIMITE_LATERAL;
                a.faixa = limitar(a.faixa - empurrao, -limiteA, limiteA);
                b.faixa = limitar(b.faixa + empurrao, -limiteB, limiteB);
            }
        }
    }
}

function recuperarPunicoes(passo) {
    pilotos.forEach(function (piloto) {
        if (piloto.perda > 0 && piloto.tempoRecuperacao > 0) {
            const perdaInicial = piloto.perda;
            piloto.tempoRecuperacao -= passo;
            piloto.perda = Math.max(0, perdaInicial -
                perdaInicial / Math.max(0.001, piloto.tempoRecuperacao + passo) * passo);
            if (piloto.tempoRecuperacao <= 0) piloto.perda = 0;
        }
    });
}

// ===== Posição dos carros e câmera =====
function posicionarCarros(passo) {
    pilotos.forEach(function (piloto) {
        const p = posicaoNoMundo(piloto.progresso, piloto.faixa);
        piloto.grupo.position.set(p.x, 0.02, p.z);
        // O corpo não gira junto com o botão: as rodas da frente
        // viram na hora e o corpo acompanha o rumo de verdade do
        // carro. Sem virar numa curva, ele continua apontando reto
        // enquanto a pista curva para o lado.
        const velocidadeLateral = passo > 0
            ? (piloto.faixa - piloto.faixaAnterior) / passo : 0;
        const velocidadeFrente = Math.max(6, piloto.velocidade * 3.45);
        const escorregamentoAlvo = limitar(
            Math.atan2(velocidadeLateral, velocidadeFrente) * 0.35, -0.07, 0.07);
        // Suaviza o escorregamento: um empurrão de contato muda a
        // faixa num passo só e não pode fazer o carro (e as rodas)
        // tremerem de um lado para o outro.
        piloto.escorregamentoVisual += (escorregamentoAlvo -
            piloto.escorregamentoVisual) * Math.min(1, passo * 6);
        piloto.grupo.rotation.y = Math.atan2(p.dx, p.dz) -
            (piloto.ehJogador ? piloto.rumo : piloto.escorregamentoVisual);
        piloto.faixaAnterior = piloto.faixa;
        // Suspensão: o corpo inclina um fio para fora da curva e
        // mergulha/levanta um fio no freio e na aceleração.
        const aceleracao = passo > 0
            ? (piloto.velocidade - piloto.velocidadeAnterior) / passo : 0;
        piloto.velocidadeAnterior = piloto.velocidade;
        const alvoLateral = limitar(-p.curvatura * velocidadeFrente * 0.55, -0.045, 0.045);
        const alvoFrente = limitar(-aceleracao * 0.006, -0.03, 0.035);
        const suavidade = Math.min(1, passo * 6);
        piloto.inclinacaoLateral += (alvoLateral - piloto.inclinacaoLateral) * suavidade;
        piloto.inclinacaoFrente += (alvoFrente - piloto.inclinacaoFrente) * suavidade;
        const corpo = piloto.grupo.userData.corpo;
        corpo.rotation.z = piloto.inclinacaoLateral;
        corpo.rotation.x = piloto.inclinacaoFrente;
        corpo.position.y = -Math.abs(piloto.inclinacaoLateral) * 0.25;
        // Giro visual da roda: em velocidade de corrida a roda de
        // verdade dá quase 30 voltas por segundo e, desenhada
        // assim, os raios tremem e parecem andar para trás. O
        // giro desenhado satura num ritmo que a tela acompanha
        // (a velocidade do carro não muda) e volta a zero a cada
        // volta completa, para o número não crescer sem limite e
        // perder precisão depois de minutos de corrida.
        const giroReal = piloto.velocidade * 3.45 * passo / 0.38;
        const giroVisual = 0.48 * Math.tanh(giroReal / 0.48);
        piloto.giroRodas = (piloto.giroRodas + giroVisual) % (Math.PI * 2);
        piloto.grupo.userData.rodas.forEach(function (roda) {
            roda.rotation.x = piloto.giroRodas;
        });
        piloto.grupo.userData.rodasFrente.forEach(function (pivo) {
            pivo.rotation.y = -piloto.direcaoVisual;
        });
    });
    // Câmera atrás do carro inteiro do jogador, vendo ele todo e
    // a pista à frente. Em pé, um pouco mais longe e mais alta.
    const eu = jogador();
    if (!eu) return;
    const emPe = window.innerHeight > window.innerWidth;
    const atras = emPe ? 16 : 13.8;
    const altura = emPe ? 6.2 : 5.3;
    const posicaoJogador = posicaoNoMundo(eu.progresso, eu.faixa);
    const anguloRumo = Math.atan2(posicaoJogador.dx, posicaoJogador.dz) - eu.rumo;
    const rumoX = Math.sin(anguloRumo);
    const rumoZ = Math.cos(anguloRumo);
    camera.position.set(posicaoJogador.x - rumoX * atras, altura,
        posicaoJogador.z - rumoZ * atras);
    camera.lookAt(posicaoJogador.x + rumoX * 22, 1.1,
        posicaoJogador.z + rumoZ * 22);
    // Sol acompanha o jogador para a sombra ficar certa.
    const centro = posicaoNoMundo(eu.progresso, 0);
    sol.position.set(centro.x + 90, 150, centro.z + 60);
    sol.target.position.set(centro.x, 0, centro.z);
    sol.target.updateMatrixWorld();
}

// ===== Minimapa =====
function desenharMinimapa() {
    const tela = elemento('minimapa');
    const c = tela.getContext('2d');
    c.clearRect(0, 0, tela.width, tela.height);
    if (!amostras.length) return;
    let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
    amostras.forEach(function (a) {
        minX = Math.min(minX, a.posicao.x);
        maxX = Math.max(maxX, a.posicao.x);
        minZ = Math.min(minZ, a.posicao.z);
        maxZ = Math.max(maxZ, a.posicao.z);
    });
    const escala = Math.min(146 / (maxX - minX), 146 / (maxZ - minZ));
    function ponto(x, z) {
        return [85 + (x - (minX + maxX) / 2) * escala,
                85 + (z - (minZ + maxZ) / 2) * escala];
    }
    c.beginPath();
    amostras.forEach(function (a, i) {
        const p = ponto(a.posicao.x, a.posicao.z);
        if (i === 0) c.moveTo(p[0], p[1]);
        else c.lineTo(p[0], p[1]);
    });
    c.closePath();
    c.strokeStyle = 'rgba(255,255,255,0.9)';
    c.lineWidth = 5;
    c.lineJoin = 'round';
    c.stroke();
    c.strokeStyle = '#1450c8';
    c.lineWidth = 2.5;
    c.stroke();
    const chegada = ponto(amostras[0].posicao.x, amostras[0].posicao.z);
    c.fillStyle = '#ffffff';
    c.fillRect(chegada[0] - 4, chegada[1] - 2, 8, 4);
    pilotos.forEach(function (piloto) {
        if (etapa === 'qualify' && !piloto.ehJogador) return;
        const mundo = posicaoNoMundo(piloto.progresso, piloto.faixa);
        const p = ponto(mundo.x, mundo.z);
        c.beginPath();
        c.arc(p[0], p[1], piloto.ehJogador ? 6 : 3.6, 0, Math.PI * 2);
        c.fillStyle = piloto.ehJogador ? '#ffd400' : MODELOS[piloto.modelo].cor;
        c.fill();
        if (piloto.ehJogador) {
            c.strokeStyle = '#d81f26';
            c.lineWidth = 2.5;
            c.stroke();
        }
    });
}

function atualizarPainel() {
    const eu = jogador();
    if (!eu) return;
    if (etapa === 'qualify') {
        elemento('painel-posicao').textContent = 'Qualify sozinho';
        elemento('painel-volta').textContent =
            'Volta ' + Math.min(voltasCompletasJogador + 1, VOLTAS_QUALIFY) + ' de ' + VOLTAS_QUALIFY;
        elemento('painel-melhor').textContent = 'Melhor volta ' + formatarTempo(melhorVoltaQualify);
        elemento('botao-encerrar-qualify').classList.toggle('oculto', voltasCompletasJogador < 1);
    } else {
        elemento('painel-posicao').textContent = 'Posição ' + posicaoDoJogador() + 'º de 24';
        elemento('painel-volta').textContent =
            'Volta ' + Math.min(voltasCompletasJogador + 1, voltasCorrida) + ' de ' + voltasCorrida;
        elemento('painel-melhor').textContent = 'Melhor volta ' + formatarTempo(melhorVoltaSessao);
    }
    elemento('painel-tempo').textContent = 'Tempo ' + formatarTempo(tempoVoltaAtual);
    elemento('velocidade').textContent = Math.round(eu.velocidade * 14);
    if (mensagemAte && performance.now() > mensagemAte) {
        elemento('mensagem-central').classList.add('oculto');
        mensagemAte = 0;
    }
}

// ===== Som =====
let audioContexto = null;
let somMotor = null;
let somDerrapagem = null;

function garantirAudio() {
    if (!audioContexto) {
        const Contexto = window.AudioContext || window.webkitAudioContext;
        if (Contexto) audioContexto = new Contexto();
    }
    if (audioContexto && audioContexto.state === 'suspended') {
        audioContexto.resume();
    }
    return audioContexto;
}

function iniciarSomMotor() {
    const contexto = garantirAudio();
    if (!contexto || somMotor) return;
    const oscilador = contexto.createOscillator();
    oscilador.type = 'sawtooth';
    oscilador.frequency.value = 70;
    const filtro = contexto.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = 650;
    const ganho = contexto.createGain();
    ganho.gain.value = 0.045;
    oscilador.connect(filtro);
    filtro.connect(ganho);
    ganho.connect(contexto.destination);
    oscilador.start();
    somMotor = { oscilador: oscilador, ganho: ganho };
}

function atualizarSomMotor() {
    if (!somMotor) return;
    const eu = jogador();
    const velocidade = eu ? eu.velocidade : 0;
    somMotor.oscilador.frequency.value = 62 + velocidade * 7.5;
}

function pararSomMotor() {
    if (somMotor) {
        try { somMotor.oscilador.stop(); } catch (e) { /* já parou */ }
        somMotor = null;
    }
    atualizarSomDerrapagem(false);
}

function atualizarSomDerrapagem(ligado) {
    const contexto = audioContexto;
    if (!contexto) return;
    if (ligado && !somDerrapagem) {
        // Som grave contínuo, tipo "ihhhhhr", até soltar o botão.
        const oscilador = contexto.createOscillator();
        oscilador.type = 'sawtooth';
        oscilador.frequency.value = 54;
        const filtro = contexto.createBiquadFilter();
        filtro.type = 'lowpass';
        filtro.frequency.value = 320;
        const ganho = contexto.createGain();
        ganho.gain.value = 0.09;
        oscilador.connect(filtro);
        filtro.connect(ganho);
        ganho.connect(contexto.destination);
        oscilador.start();
        somDerrapagem = { oscilador: oscilador, ganho: ganho };
    } else if (!ligado && somDerrapagem) {
        try { somDerrapagem.oscilador.stop(); } catch (e) { /* já parou */ }
        somDerrapagem = null;
    }
}

function somFogos() {
    const contexto = garantirAudio();
    if (!contexto) return;
    for (let i = 0; i < 7; i++) {
        const inicio = contexto.currentTime + i * 0.45 + Math.random() * 0.2;
        const oscilador = contexto.createOscillator();
        oscilador.type = 'triangle';
        oscilador.frequency.setValueAtTime(180 + Math.random() * 160, inicio);
        oscilador.frequency.exponentialRampToValueAtTime(45, inicio + 0.35);
        const ganho = contexto.createGain();
        ganho.gain.setValueAtTime(0.12, inicio);
        ganho.gain.exponentialRampToValueAtTime(0.001, inicio + 0.4);
        oscilador.connect(ganho);
        ganho.connect(contexto.destination);
        oscilador.start(inicio);
        oscilador.stop(inicio + 0.45);
    }
}

// ===== Fim da corrida e campeonato =====
function verificarVoltasJogador() {
    const eu = jogador();
    const voltaAnterior = Math.floor(progressoAnteriorJogador / comprimentoPista);
    const voltaAgora = Math.floor(eu.progresso / comprimentoPista);
    if (voltaAgora > voltaAnterior && eu.progresso > 0) {
        voltasCompletasJogador = voltaAgora;
        if (tempoVoltaAtual > 5) {
            if (!melhorVoltaSessao || tempoVoltaAtual < melhorVoltaSessao) {
                melhorVoltaSessao = tempoVoltaAtual;
            }
            if (etapa === 'qualify' &&
                (!melhorVoltaQualify || tempoVoltaAtual < melhorVoltaQualify)) {
                melhorVoltaQualify = tempoVoltaAtual;
            }
        }
        tempoVoltaAtual = 0;
        const totalVoltas = etapa === 'qualify' ? VOLTAS_QUALIFY : voltasCorrida;
        if (voltasCompletasJogador >= totalVoltas) {
            if (etapa === 'qualify') {
                mostrarMensagem('Qualify terminado!');
                encerrarQualify();
            } else if (!eu.terminou) {
                eu.terminou = true;
                eu.tempoFinal = tempoSessao;
                mostrarMensagem('Você terminou em ' + posicaoDoJogador() + 'º!');
            }
        } else {
            mostrarMensagem('Volta ' + (voltasCompletasJogador + 1) + ' de ' + totalVoltas);
        }
    }
    progressoAnteriorJogador = eu.progresso;
}

function verificarFimCorrida() {
    if (etapa !== 'corrida' || fase !== 'correndo') return;
    const distanciaTotal = voltasCorrida * comprimentoPista;
    pilotos.forEach(function (piloto) {
        if (!piloto.terminou && piloto.progresso >= distanciaTotal) {
            piloto.terminou = true;
            piloto.tempoFinal = tempoSessao;
        }
    });
    const eu = jogador();
    // Cruzou a linha de chegada, a corrida acaba na hora: sai
    // da tela da pista e abre a classificação, com os 24 na
    // ordem em que estão naquele momento, sem esperar os
    // adversários de trás cruzarem também.
    if (eu.terminou) {
        fase = 'fim';
        mostrarResultado();
    }
}

function mostrarResultado() {
    pararSomMotor();
    etapa = 'resultado';
    const ordem = classificacaoAtual();
    const posicaoJogador = ordem.findIndex(function (p) { return p.ehJogador; }) + 1;
    if (modoJogo === 'campeonato' && campeonato && !resultadoAplicado) {
        resultadoAplicado = true;
        ordem.forEach(function (piloto, i) {
            campeonato.pontos[piloto.id] = (campeonato.pontos[piloto.id] || 0) + PONTOS[i];
        });
        campeonato.vencedores[pistaAtual] = ordem[0].id;
        campeonato.feitas[pistaAtual] = true;
        campeonato.proximaPista = Math.min(pistaAtual + 1, PISTAS.length - 1);
        campeonato.encerrado = pistaAtual >= PISTAS.length - 1;
        salvarCampeonato();
    }
    let textoEquipe = '';
    if (modoJogo === 'campeonato' && campeonato) {
        const equipes = classificacaoEquipes();
        const posicaoEquipe = equipes.findIndex(function (e) {
            return e.modelo === campeonato.modelo;
        }) + 1;
        textoEquipe = ' Sua equipe, ' + nomeEquipe(campeonato.modelo) +
            ', está em ' + posicaoEquipe + 'º no campeonato por equipes, com ' +
            equipes[posicaoEquipe - 1].pontos + ' pontos.';
    }
    elemento('texto-resultado').textContent =
        PISTAS[pistaAtual].nome + ' · você terminou em ' + posicaoJogador + 'º' +
        (modoJogo === 'campeonato'
            ? ' e somou ' + PONTOS[posicaoJogador - 1] + ' pontos no campeonato.'
            : ' e somaria ' + PONTOS[posicaoJogador - 1] + ' pontos.') +
        textoEquipe;
    elemento('podio-corrida').innerHTML = htmlPodio(ordem.slice(0, 3));
    elemento('lista-resultado').innerHTML = ordem.map(function (piloto, i) {
        return linhaLista(i + 1, piloto, PONTOS[i] + ' pontos');
    }).join('');
    const botaoProxima = elemento('botao-proxima-pista');
    if (modoJogo === 'campeonato' && campeonato && !campeonato.encerrado) {
        botaoProxima.textContent = 'Próxima pista: ' + PISTAS[campeonato.proximaPista].nome;
        botaoProxima.classList.remove('oculto');
    } else if (modoJogo === 'campeonato' && campeonato && campeonato.encerrado) {
        botaoProxima.textContent = '🏆 Ver o campeão';
        botaoProxima.classList.remove('oculto');
    } else {
        botaoProxima.textContent = 'Correr de novo nesta pista';
        botaoProxima.classList.remove('oculto');
    }
    esconderControlesCorrida();
    mostrarTela('tela-resultado');
}

function htmlPodio(tres) {
    const ordemVisual = [tres[1], tres[0], tres[2]];
    const classes = ['segundo', 'primeiro', 'terceiro'];
    const medalhas = ['🥈', '🥇', '🥉'];
    return ordemVisual.map(function (piloto, i) {
        if (!piloto) return '';
        return '<div class="lugar-podio ' + classes[i] + '">' +
            '<span class="medalha">' + medalhas[i] + '</span>' +
            '<span class="carro-podio" style="background:' + MODELOS[piloto.modelo].cor + '"></span>' +
            piloto.nome + '<br><small>' + MODELOS[piloto.modelo].nome + '</small></div>';
    }).join('');
}

// ===== Campeonato guardado no aparelho =====
function carregarDados() {
    try {
        nomeJogador = localStorage.getItem('gt_challenge_3d_nome') || '';
        modeloJogador = limitar(parseInt(localStorage.getItem('gt_challenge_3d_modelo') || '0', 10) || 0, 0, 11);
        pistaIndice = limitar(parseInt(localStorage.getItem('gt_challenge_3d_pista') || '0', 10) || 0, 0, PISTAS.length - 1);
        voltasCorrida = limitar(parseInt(localStorage.getItem('gt_challenge_3d_voltas') || '6', 10) || 6,
            VOLTAS_MINIMAS, VOLTAS_MAXIMAS);
        const salvo = localStorage.getItem('gt_challenge_3d_campeonato');
        campeonato = salvo ? JSON.parse(salvo) : null;
        if (campeonato && (!campeonato.pontos || campeonato.proximaPista === undefined)) {
            campeonato = null;
        }
        if (campeonato) {
            // Campeonato começado nas 8 pistas continua e ganha as
            // 4 novas no fim; encerrado fica encerrado e o próximo
            // campeonato já passa pelas 12.
            campeonato.vencedores = campeonato.vencedores || {};
            campeonato.feitas = campeonato.feitas || {};
            campeonato.proximaPista = limitar(campeonato.proximaPista, 0, PISTAS.length - 1);
        }
    } catch (e) {
        campeonato = null;
    }
}

function salvarEscolhas() {
    try {
        localStorage.setItem('gt_challenge_3d_nome', nomeJogador);
        localStorage.setItem('gt_challenge_3d_modelo', String(modeloJogador));
        localStorage.setItem('gt_challenge_3d_pista', String(pistaIndice));
        localStorage.setItem('gt_challenge_3d_voltas', String(voltasCorrida));
    } catch (e) { /* sem armazenamento, o jogo continua */ }
}

function salvarCampeonato() {
    try {
        if (campeonato) {
            localStorage.setItem('gt_challenge_3d_campeonato', JSON.stringify(campeonato));
        }
    } catch (e) { /* sem armazenamento, o jogo continua */ }
}

function novoCampeonato() {
    campeonato = {
        pontos: {},
        vencedores: {},
        feitas: {},
        proximaPista: 0,
        encerrado: false,
        modelo: modeloJogador,
        nome: nomeExibicaoJogador()
    };
    salvarCampeonato();
}

function nomePilotoCampeonato(id) {
    if (campeonato && id === campeonato.modelo * 2) {
        return campeonato.nome || nomeExibicaoJogador();
    }
    if (id === modeloJogador * 2) return nomeExibicaoJogador();
    return NOMES_PILOTOS[id];
}

function nomeEquipe(modelo) {
    return 'Equipe ' + MODELOS[modelo].nome;
}

// Campeonato por equipes: soma os pontos dos 2 pilotos de
// cada modelo. Sai dos pontos já guardados do campeonato,
// então campeonato começado antes já entra com as equipes
// pontuadas, sem perder nada. Empate: mais vitórias da
// equipe na frente.
function classificacaoEquipes() {
    const equipes = MODELOS.map(function (modelo, i) {
        return {
            modelo: i,
            pontos: (campeonato.pontos[i * 2] || 0) +
                (campeonato.pontos[i * 2 + 1] || 0),
            vitorias: 0
        };
    });
    Object.keys(campeonato.vencedores || {}).forEach(function (pista) {
        const vencedor = campeonato.vencedores[pista];
        if (vencedor !== undefined) {
            equipes[Math.floor(vencedor / 2)].vitorias++;
        }
    });
    equipes.sort(function (a, b) {
        return b.pontos - a.pontos || b.vitorias - a.vitorias ||
            a.modelo - b.modelo;
    });
    return equipes;
}

function linhaEquipe(posicao, equipe) {
    const medalha = posicao === 1 ? '🥇 ' : posicao === 2 ? '🥈 ' : posicao === 3 ? '🥉 ' : '';
    const minha = campeonato && equipe.modelo === campeonato.modelo;
    const pilotosEquipe = nomePilotoCampeonato(equipe.modelo * 2) + ' e ' +
        nomePilotoCampeonato(equipe.modelo * 2 + 1);
    const vitorias = equipe.vitorias
        ? ' · ' + equipe.vitorias + (equipe.vitorias === 1 ? ' vitória' : ' vitórias')
        : '';
    return '<div class="linha-lista' + (minha ? ' jogador' : '') + '">' +
        '<span class="posicao">' + posicao + 'º</span>' +
        '<span class="amostra-cor" style="background:' + MODELOS[equipe.modelo].cor + '"></span>' +
        '<span class="nome-piloto">' + medalha + nomeEquipe(equipe.modelo) +
        ' <small>(' + pilotosEquipe + ')</small></span>' +
        '<span class="detalhe-piloto">' + equipe.pontos + ' pontos' + vitorias + '</span></div>';
}

function mostrarTabela() {
    etapa = 'tabela';
    pararSomMotor();
    esconderControlesCorrida();
    if (!campeonato) {
        elemento('texto-tabela').textContent =
            'Ainda não há campeonato começado. Comece um campeonato novo para pontuar nas 12 pistas.';
        elemento('podio-campeonato').innerHTML = '';
        elemento('lista-tabela').innerHTML = '';
        elemento('lista-equipes').innerHTML = '';
        elemento('lista-pistas-campeonato').innerHTML = '';
        elemento('botao-continuar-campeonato').classList.add('oculto');
        elemento('fogos').classList.add('oculto');
        mostrarTela('tela-tabela');
        return;
    }
    const ordem = [];
    for (let id = 0; id < TOTAL_CARROS; id++) {
        ordem.push({ id: id, pontos: campeonato.pontos[id] || 0 });
    }
    ordem.sort(function (a, b) { return b.pontos - a.pontos; });
    const posicaoJogador = ordem.findIndex(function (r) {
        return r.id === campeonato.modelo * 2;
    }) + 1;
    const equipes = classificacaoEquipes();
    const posicaoEquipe = equipes.findIndex(function (e) {
        return e.modelo === campeonato.modelo;
    }) + 1;
    elemento('texto-tabela').textContent = campeonato.encerrado
        ? 'Campeonato encerrado! Campeão: ' + nomePilotoCampeonato(ordem[0].id) +
          ' · você terminou em ' + posicaoJogador + 'º. Equipe campeã: ' +
          nomeEquipe(equipes[0].modelo) + ' · a sua equipe terminou em ' +
          posicaoEquipe + 'º.'
        : 'Próxima pista: ' + PISTAS[campeonato.proximaPista].nome +
          ' · você está em ' + posicaoJogador + 'º no campeonato de pilotos' +
          ' e a sua equipe em ' + posicaoEquipe + 'º no de equipes.';
    elemento('podio-campeonato').innerHTML = campeonato.encerrado
        ? htmlPodio(ordem.slice(0, 3).map(function (r) {
            return {
                nome: nomePilotoCampeonato(r.id),
                modelo: Math.floor(r.id / 2)
            };
        }))
        : '';
    elemento('lista-tabela').innerHTML = ordem.map(function (registro, i) {
        const piloto = {
            nome: nomePilotoCampeonato(registro.id),
            modelo: Math.floor(registro.id / 2),
            ehJogador: registro.id === campeonato.modelo * 2
        };
        return linhaLista(i + 1, piloto, registro.pontos + ' pontos');
    }).join('');
    elemento('lista-equipes').innerHTML = equipes.map(function (equipe, i) {
        return linhaEquipe(i + 1, equipe);
    }).join('');
    elemento('lista-pistas-campeonato').innerHTML = PISTAS.map(function (pista, i) {
        const vencedor = campeonato.vencedores[i];
        const detalhe = campeonato.feitas[i]
            ? '✓ feita' + (vencedor !== undefined
                ? ' · 🏆 ' + nomePilotoCampeonato(vencedor) : '')
            : 'a correr';
        return '<div class="linha-lista"><span class="posicao">' + (i + 1) + '</span>' +
            '<span class="nome-piloto">' + pista.nome + '</span>' +
            '<span class="detalhe-piloto">' + detalhe + '</span></div>';
    }).join('');
    elemento('botao-continuar-campeonato').classList.toggle('oculto', campeonato.encerrado);
    elemento('fogos').classList.toggle('oculto', !campeonato.encerrado);
    mostrarTela('tela-tabela');
    if (campeonato.encerrado) {
        iniciarFogos();
        somFogos();
    }
}

// Fogos do pódio do campeonato.
let fogosAtivos = false;
function iniciarFogos() {
    const tela = elemento('fogos');
    tela.width = window.innerWidth;
    tela.height = window.innerHeight;
    const c = tela.getContext('2d');
    const particulas = [];
    const cores = ['#ffd400', '#d81f26', '#3d8fd1', '#ffffff', '#2a9440'];
    fogosAtivos = true;
    let quadros = 0;
    function explodir() {
        const x = Math.random() * tela.width;
        const y = Math.random() * tela.height * 0.45 + 40;
        const cor = cores[Math.floor(Math.random() * cores.length)];
        for (let i = 0; i < 42; i++) {
            const angulo = Math.random() * Math.PI * 2;
            const forca = 1.5 + Math.random() * 4;
            particulas.push({
                x: x, y: y,
                vx: Math.cos(angulo) * forca,
                vy: Math.sin(angulo) * forca,
                vida: 55 + Math.random() * 35,
                cor: cor
            });
        }
    }
    function desenhar() {
        if (!fogosAtivos || elemento('tela-tabela').classList.contains('oculto')) {
            fogosAtivos = false;
            c.clearRect(0, 0, tela.width, tela.height);
            return;
        }
        quadros++;
        if (quadros % 28 === 0) explodir();
        c.clearRect(0, 0, tela.width, tela.height);
        for (let i = particulas.length - 1; i >= 0; i--) {
            const p = particulas[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.045;
            p.vida--;
            if (p.vida <= 0) {
                particulas.splice(i, 1);
                continue;
            }
            c.globalAlpha = Math.min(1, p.vida / 35);
            c.fillStyle = p.cor;
            c.beginPath();
            c.arc(p.x, p.y, 3, 0, Math.PI * 2);
            c.fill();
        }
        c.globalAlpha = 1;
        requestAnimationFrame(desenhar);
    }
    explodir();
    desenhar();
}

// ===== Menu =====
function desenharCarroCartao(tela, modeloIndice) {
    const c = tela.getContext('2d');
    const cor = MODELOS[modeloIndice].cor;
    c.clearRect(0, 0, tela.width, tela.height);
    // Carro GT de lado, inteiro, na cor metálica do modelo.
    const degrade = c.createLinearGradient(0, 8, 0, 58);
    degrade.addColorStop(0, '#ffffff');
    degrade.addColorStop(0.35, cor);
    degrade.addColorStop(1, cor);
    c.fillStyle = degrade;
    c.beginPath();
    c.moveTo(8, 46);
    c.lineTo(26, 34);
    c.lineTo(58, 30);
    c.lineTo(82, 16);
    c.lineTo(118, 16);
    c.lineTo(140, 30);
    c.lineTo(172, 36);
    c.lineTo(176, 48);
    c.lineTo(160, 50);
    c.arc(142, 50, 15, 0, Math.PI, true);
    c.lineTo(64, 50);
    c.arc(46, 50, 15, 0, Math.PI, true);
    c.lineTo(8, 50);
    c.closePath();
    c.fill();
    c.fillStyle = '#101c28';
    c.beginPath();
    c.moveTo(86, 20);
    c.lineTo(114, 20);
    c.lineTo(130, 30);
    c.lineTo(72, 30);
    c.closePath();
    c.fill();
    c.fillStyle = '#14181d';
    c.fillRect(2, 12, 34, 6);
    c.fillRect(14, 18, 6, 16);
    [46, 142].forEach(function (x) {
        c.fillStyle = '#0c0e10';
        c.beginPath();
        c.arc(x, 50, 14, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#c8ccd2';
        c.beginPath();
        c.arc(x, 50, 7, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#14181d';
        c.lineWidth = 2;
        for (let raio = 0; raio < 5; raio++) {
            const angulo = raio * Math.PI * 2 / 5;
            c.beginPath();
            c.moveTo(x, 50);
            c.lineTo(x + Math.cos(angulo) * 6, 50 + Math.sin(angulo) * 6);
            c.stroke();
        }
    });
}

function desenharPistaCartao(tela, pista) {
    const c = tela.getContext('2d');
    c.clearRect(0, 0, tela.width, tela.height);
    c.strokeStyle = '#ffffff';
    c.lineWidth = 9;
    c.lineJoin = 'round';
    c.beginPath();
    if (pista.desenho === 'oval-retas') {
        // Duas retas e duas curvas, igual ao traçado da pista.
        c.moveTo(39, 43);
        c.lineTo(101, 43);
        c.arc(101, 70, 27, -Math.PI / 2, Math.PI / 2);
        c.lineTo(39, 97);
        c.arc(39, 70, 27, Math.PI / 2, Math.PI * 1.5);
        c.closePath();
    } else if (pista.desenho === 'oval') {
        c.ellipse(70, 70, 54, 46, 0, 0, Math.PI * 2);
    } else {
        pista.tracado.forEach(function (p, i) {
            const x = 12 + p[0] * 116;
            const y = 12 + p[1] * 116;
            if (i === 0) c.moveTo(x, y);
            else c.lineTo(x, y);
        });
        c.closePath();
    }
    c.stroke();
    c.strokeStyle = '#1450c8';
    c.lineWidth = 5;
    c.stroke();
}

function montarMenu() {
    elemento('nome-jogador').value = nomeJogador;
    const gradeCarros = elemento('grade-carros');
    gradeCarros.innerHTML = '';
    MODELOS.forEach(function (modelo, i) {
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'cartao-carro' + (i === modeloJogador ? ' selecionado' : '');
        const tela = document.createElement('canvas');
        tela.width = 184;
        tela.height = 68;
        tela.className = 'desenho-carro';
        desenharCarroCartao(tela, i);
        botao.appendChild(tela);
        botao.appendChild(document.createTextNode(modelo.nome));
        botao.addEventListener('click', function () {
            modeloJogador = i;
            salvarEscolhas();
            montarMenu();
        });
        gradeCarros.appendChild(botao);
    });
    elemento('carro-escolhido').textContent = 'Seu carro: ' + MODELOS[modeloJogador].nome +
        ' · sua equipe: ' + nomeEquipe(modeloJogador) +
        ' (você e ' + NOMES_PILOTOS[modeloJogador * 2 + 1] + ')';

    const gradePistas = elemento('grade-pistas');
    gradePistas.innerHTML = '';
    PISTAS.forEach(function (pista, i) {
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'cartao-pista' + (i === pistaIndice ? ' selecionado' : '');
        const tela = document.createElement('canvas');
        tela.width = 140;
        tela.height = 140;
        desenharPistaCartao(tela, pista);
        botao.appendChild(tela);
        botao.appendChild(document.createTextNode(pista.nome));
        const descricao = document.createElement('small');
        descricao.textContent = pista.descricao;
        botao.appendChild(descricao);
        botao.addEventListener('click', function () {
            pistaIndice = i;
            salvarEscolhas();
            montarMenu();
            mostrarPistaNoFundo(i);
        });
        gradePistas.appendChild(botao);
    });
    elemento('pista-escolhida').textContent =
        'Pista: ' + PISTAS[pistaIndice].nome + ' — ' + PISTAS[pistaIndice].descricao;

    const gradeVoltas = elemento('grade-voltas');
    gradeVoltas.innerHTML = '';
    for (let voltas = VOLTAS_MINIMAS; voltas <= VOLTAS_MAXIMAS; voltas++) {
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'botao-voltas' + (voltas === voltasCorrida ? ' selecionado' : '');
        botao.textContent = voltas;
        botao.addEventListener('click', function () {
            voltasCorrida = voltas;
            salvarEscolhas();
            montarMenu();
        });
        gradeVoltas.appendChild(botao);
    }
    elemento('voltas-escolhidas').textContent = 'Corrida de ' + voltasCorrida + ' voltas';

    const caixa = elemento('caixa-campeonato');
    if (campeonato && !campeonato.encerrado) {
        caixa.textContent = 'Campeonato em andamento: próxima pista é ' +
            PISTAS[campeonato.proximaPista].nome + '. O botão do campeonato continua de onde parou.';
        elemento('botao-campeonato').textContent =
            'Continuar campeonato — ' + PISTAS[campeonato.proximaPista].nome;
    } else if (campeonato && campeonato.encerrado) {
        caixa.textContent = 'O último campeonato terminou. O botão do campeonato começa um novo.';
        elemento('botao-campeonato').textContent = 'Campeonato novo — 12 pistas';
    } else {
        caixa.textContent = '';
        elemento('botao-campeonato').textContent = 'Campeonato — 12 pistas';
    }
}

function mostrarPistaNoFundo(indice) {
    pistaAtual = indice;
    criarCenario(PISTAS[indice]);
    criarPilotos();
    pilotos.forEach(function (piloto, i) {
        piloto.progresso = -14 - Math.floor(i / 2) * 10;
        piloto.faixa = i % 2 === 0 ? -2.3 : 2.3;
        piloto.grupo.visible = true;
    });
    posicionarCarros(0);
}

function voltarAoMenu() {
    pararSomMotor();
    etapa = 'menu';
    fase = 'menu';
    pausado = false;
    esconderControlesCorrida();
    montarMenu();
    mostrarTela('tela-menu');
    mostrarPistaNoFundo(pistaIndice);
}

// ===== Laço principal, pelo relógio =====
const PASSO_FIXO = 1 / 60;
let acumulador = 0;
let relogioAnterior = 0;

function passoFisica(passo) {
    if (fase === 'contagem') {
        tempoContagem -= passo;
        const caixa = elemento('contagem');
        if (tempoContagem > 0.6) {
            caixa.textContent = Math.ceil(tempoContagem - 0.6);
            caixa.classList.remove('oculto');
        } else if (tempoContagem > 0) {
            caixa.textContent = 'VAI!';
            caixa.classList.remove('oculto');
        } else {
            caixa.classList.add('oculto');
            fase = 'correndo';
        }
        posicionarCarros(0);
        return;
    }
    if (fase !== 'correndo' || pausado) return;
    tempoSessao += passo;
    tempoVoltaAtual += passo;
    recuperarPunicoes(passo);
    atualizarJogador(passo);
    if (etapa === 'corrida') {
        pilotos.forEach(function (piloto) {
            if (!piloto.ehJogador) atualizarAdversario(piloto, passo);
        });
        resolverContatos();
    }
    verificarVoltasJogador();
    verificarFimCorrida();
    posicionarCarros(passo);
    atualizarSomMotor();
}

function laco(agora) {
    requestAnimationFrame(laco);
    if (!relogioAnterior) relogioAnterior = agora;
    let decorrido = (agora - relogioAnterior) / 1000;
    relogioAnterior = agora;
    decorrido = Math.min(decorrido, 0.12);
    acumulador += decorrido;
    let passos = 0;
    while (acumulador >= PASSO_FIXO && passos < 5) {
        passoFisica(PASSO_FIXO);
        acumulador -= PASSO_FIXO;
        passos++;
    }
    if (passos === 5) acumulador = 0;

    tempoPainel += decorrido;
    if (tempoPainel > 0.12 && (etapa === 'qualify' || etapa === 'corrida')) {
        tempoPainel = 0;
        atualizarPainel();
        desenharMinimapa();
    }
    // FPS na tela e resolução que diminui sozinha se pesar.
    quadrosContados++;
    tempoFps += decorrido;
    tempoQualidade += decorrido;
    if (tempoFps >= 0.5) {
        fpsAtual = Math.round(quadrosContados / tempoFps);
        quadrosContados = 0;
        tempoFps = 0;
        elemento('fps').textContent = 'FPS ' + fpsAtual;
    }
    if (tempoQualidade > 2.5) {
        tempoQualidade = 0;
        if (fpsAtual > 0 && fpsAtual < 27 && proporcaoPixels > 0.75) {
            proporcaoPixels = Math.max(0.75, proporcaoPixels - 0.25);
            renderizador.setPixelRatio(proporcaoPixels);
        }
    }
    renderizador.render(cena, camera);
}

// ===== Controles =====
function ligarBotao(id, propriedade) {
    const botao = elemento(id);
    function apertar(evento) {
        evento.preventDefault();
        garantirAudio();
        teclas[propriedade] = true;
        botao.classList.add('pressionado');
    }
    function soltar(evento) {
        evento.preventDefault();
        teclas[propriedade] = false;
        botao.classList.remove('pressionado');
        if (propriedade !== 'freio' && !teclas.esquerda && !teclas.direita) {
            derrapando = false;
            atualizarSomDerrapagem(false);
        }
    }
    botao.addEventListener('pointerdown', apertar);
    botao.addEventListener('pointerup', soltar);
    botao.addEventListener('pointerleave', soltar);
    botao.addEventListener('pointercancel', soltar);
    botao.addEventListener('contextmenu', function (e) { e.preventDefault(); });
}

function ligarControles() {
    ligarBotao('botao-esquerda', 'esquerda');
    ligarBotao('botao-direita', 'direita');
    ligarBotao('botao-freio', 'freio');
    window.addEventListener('keydown', function (evento) {
        if (evento.key === 'ArrowLeft') teclas.esquerda = true;
        if (evento.key === 'ArrowRight') teclas.direita = true;
        if (evento.key === 'ArrowDown') teclas.freio = true;
        if (evento.key.indexOf('Arrow') === 0) evento.preventDefault();
        garantirAudio();
    });
    window.addEventListener('keyup', function (evento) {
        if (evento.key === 'ArrowLeft') teclas.esquerda = false;
        if (evento.key === 'ArrowRight') teclas.direita = false;
        if (evento.key === 'ArrowDown') teclas.freio = false;
        if (!teclas.esquerda && !teclas.direita) {
            derrapando = false;
            atualizarSomDerrapagem(false);
        }
    });
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) pararSomMotor();
    });

    elemento('nome-jogador').addEventListener('input', function (evento) {
        nomeJogador = evento.target.value;
        salvarEscolhas();
    });
    elemento('botao-corrida-avulsa').addEventListener('click', function () {
        garantirAudio();
        modoJogo = 'avulsa';
        pistaAtual = pistaIndice;
        iniciarQualify();
    });
    elemento('botao-campeonato').addEventListener('click', function () {
        garantirAudio();
        modoJogo = 'campeonato';
        if (!campeonato || campeonato.encerrado) {
            novoCampeonato();
        }
        pistaAtual = campeonato.proximaPista;
        pistaIndice = pistaAtual;
        salvarEscolhas();
        iniciarQualify();
    });
    elemento('botao-tabela').addEventListener('click', mostrarTabela);
    elemento('botao-leia-me').addEventListener('click', function () {
        mostrarTela('tela-leia-me');
    });
    elemento('botao-fechar-leia-me').addEventListener('click', voltarAoMenu);
    elemento('botao-largar').addEventListener('click', function () {
        garantirAudio();
        prepararSessao('corrida');
        mostrarMensagem('Corrida de ' + voltasCorrida + ' voltas. Boa corrida!');
    });
    elemento('botao-grade-menu').addEventListener('click', voltarAoMenu);
    elemento('botao-encerrar-qualify').addEventListener('click', encerrarQualify);
    elemento('botao-pausar').addEventListener('click', function () {
        pausado = !pausado;
        elemento('botao-pausar').textContent = pausado ? 'Continuar' : 'Pausar';
        if (pausado) pararSomMotor();
        else iniciarSomMotor();
    });
    elemento('botao-menu').addEventListener('click', voltarAoMenu);
    elemento('botao-proxima-pista').addEventListener('click', function () {
        garantirAudio();
        if (modoJogo === 'campeonato' && campeonato && campeonato.encerrado) {
            mostrarTabela();
            return;
        }
        if (modoJogo === 'campeonato' && campeonato) {
            pistaAtual = campeonato.proximaPista;
            pistaIndice = pistaAtual;
        }
        salvarEscolhas();
        iniciarQualify();
    });
    elemento('botao-resultado-tabela').addEventListener('click', mostrarTabela);
    elemento('botao-resultado-menu').addEventListener('click', voltarAoMenu);
    elemento('botao-continuar-campeonato').addEventListener('click', function () {
        garantirAudio();
        if (!campeonato || campeonato.encerrado) return;
        modoJogo = 'campeonato';
        pistaAtual = campeonato.proximaPista;
        pistaIndice = pistaAtual;
        salvarEscolhas();
        iniciarQualify();
    });
    elemento('botao-novo-campeonato').addEventListener('click', function () {
        garantirAudio();
        modoJogo = 'campeonato';
        novoCampeonato();
        pistaAtual = 0;
        pistaIndice = 0;
        salvarEscolhas();
        iniciarQualify();
    });
    elemento('botao-fechar-tabela').addEventListener('click', voltarAoMenu);
    window.addEventListener('resize', ajustarTela);
    window.addEventListener('contextmenu', function (e) { e.preventDefault(); });
}

function ajustarTela() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.fov = window.innerHeight > window.innerWidth ? 68 : 58;
    camera.updateProjectionMatrix();
    renderizador.setSize(window.innerWidth, window.innerHeight);
    if (pilotos.length) posicionarCarros(0);
}

// ===== Atualização pelo GitHub Pages, igual ao GT Challenge =====
// O botão lê o versao.json publicado na pasta projeto-gt-challenge-3d
// e, havendo versão nova, baixa o GT-Challenge-3D.apk da mesma pasta
// e instala por cima, preservando campeonato, nome e escolhas.
// No APK quem busca e baixa é o Android (ponte AndroidAtualizacao);
// no navegador, fetch e download normais. No Windows o botão fica
// escondido (shim.js): lá atualiza extraindo o ZIP novo por cima.
const VERSAO_ATUAL = "2.7";
const CODIGO_ATUAL = 18;
const ENDERECO_ATUALIZACAO =
    "https://celsotavares68.github.io/modelos/projeto-gt-challenge-3d/";
let atualizacaoDisponivel = null;
let baixandoAtualizacao = false;

function mostrarTextoAtualizacao(texto) {
    document.getElementById('texto-atualizacao').textContent = texto;
}

function compararVersoes(a, b) {
    const partesA = String(a || "0").split('.').map(n => parseInt(n, 10) || 0);
    const partesB = String(b || "0").split('.').map(n => parseInt(n, 10) || 0);
    const total = Math.max(partesA.length, partesB.length);
    for (let i = 0; i < total; i++) {
        const diferenca = (partesA[i] || 0) - (partesB[i] || 0);
        if (diferenca !== 0) return diferenca;
    }
    return 0;
}

let resolverVerificacaoAndroid = null;
window.aoReceberVersaoAtualizacao = function (textoJson, enderecoBase) {
    if (!resolverVerificacaoAndroid) return;
    const resolver = resolverVerificacaoAndroid;
    resolverVerificacaoAndroid = null;
    try {
        resolver({ dados: JSON.parse(textoJson), enderecoBase: enderecoBase });
    } catch (erro) {
        resolver({ erro: "resposta-invalida" });
    }
};
window.aoFalharVerificacaoAtualizacao = function (motivo) {
    if (!resolverVerificacaoAndroid) return;
    const resolver = resolverVerificacaoAndroid;
    resolverVerificacaoAndroid = null;
    resolver({ erro: String(motivo || "rede") });
};

function buscarVersaoPublicada() {
    // No APK, quem busca é o Android: a página do jogo abre
    // como arquivo local (file://) e o fetch dela pode ser
    // barrado mesmo com internet. No navegador, fetch normal.
    if (window.AndroidAtualizacao &&
        typeof window.AndroidAtualizacao.verificarVersao === "function") {
        return new Promise((resolve) => {
            resolverVerificacaoAndroid = resolve;
            try {
                window.AndroidAtualizacao.verificarVersao();
            } catch (erro) {
                resolverVerificacaoAndroid = null;
                resolve({ erro: "rede" });
            }
            setTimeout(() => {
                if (resolverVerificacaoAndroid) {
                    resolverVerificacaoAndroid = null;
                    resolve({ erro: "rede" });
                }
            }, 30000);
        });
    }
    return fetch(
        ENDERECO_ATUALIZACAO + "versao.json?agora=" + Date.now(),
        { cache: "no-store" }
    ).then(async (resposta) => {
        if (resposta.status === 404) return { erro: "nao-publicado" };
        if (!resposta.ok) return { erro: "rede" };
        return {
            dados: await resposta.json(),
            enderecoBase: ENDERECO_ATUALIZACAO
        };
    }).catch(() => ({ erro: "rede" }));
}

async function verificarAtualizacao() {
    const botao = document.getElementById('botao-atualizacao');
    if (baixandoAtualizacao) return;
    if (atualizacaoDisponivel) {
        baixarAtualizacao();
        return;
    }
    botao.disabled = true;
    mostrarTextoAtualizacao("Verificando atualização...");
    try {
        const resultado = await buscarVersaoPublicada();
        if (!resultado.dados) {
            mostrarTextoAtualizacao(resultado.erro === "nao-publicado"
                ? "O arquivo de atualização ainda não apareceu no GitHub. Publique o ZIP completo na pasta projeto-gt-challenge-3d (com versao.json e GT-Challenge-3D.apk), espere um minutinho e tente de novo."
                : "Não consegui verificar agora. Confira a internet e tente de novo.");
            return;
        }
        const dados = resultado.dados;
        const codigoNovo = parseInt(dados.codigo, 10) || 0;
        const versaoNova = String(dados.versao || "");
        const temNova = codigoNovo > CODIGO_ATUAL ||
            (codigoNovo === 0 && compararVersoes(versaoNova, VERSAO_ATUAL) > 0);
        if (!temNova) {
            mostrarTextoAtualizacao(
                "Você já está na versão mais nova (v" + VERSAO_ATUAL + ")."
            );
            return;
        }
        const nomeApk = String(dados.apk || "GT-Challenge-3D.apk")
            .split('/').pop();
        atualizacaoDisponivel = {
            versao: versaoNova || "nova",
            enderecoApk: (resultado.enderecoBase || ENDERECO_ATUALIZACAO) + nomeApk,
            notas: String(dados.notas || "")
        };
        botao.textContent =
            "Baixar e instalar a v" + atualizacaoDisponivel.versao;
        mostrarTextoAtualizacao(
            "Tem atualização nova: v" + atualizacaoDisponivel.versao + "." +
            (atualizacaoDisponivel.notas
                ? " " + atualizacaoDisponivel.notas
                : "") +
            " Toque no botão para baixar e instalar por cima, sem perder o campeonato."
        );
    } catch (erro) {
        mostrarTextoAtualizacao(
            "Não consegui verificar agora. Confira a internet e tente de novo."
        );
    } finally {
        botao.disabled = false;
    }
}

function baixarAtualizacao() {
    if (!atualizacaoDisponivel || baixandoAtualizacao) return;
    const enderecoApk = atualizacaoDisponivel.enderecoApk;
    // No APK, a ponte do Android baixa o arquivo e abre a
    // instalação. No navegador (ou se a ponte falhar), abre o
    // endereço do APK e o próprio navegador baixa o arquivo.
    if (window.AndroidAtualizacao &&
        typeof window.AndroidAtualizacao.baixarEInstalar === "function") {
        baixandoAtualizacao = true;
        document.getElementById('botao-atualizacao').disabled = true;
        mostrarTextoAtualizacao("Baixando a atualização...");
        try {
            window.AndroidAtualizacao.baixarEInstalar(enderecoApk);
            return;
        } catch (erro) {
            baixandoAtualizacao = false;
            document.getElementById('botao-atualizacao').disabled = false;
        }
    }
    mostrarTextoAtualizacao(
        "Baixando pelo navegador. Quando terminar, toque no arquivo baixado para instalar por cima."
    );
    window.open(enderecoApk, "_blank");
}

// Avisos vindos da ponte do Android durante o download.
window.aoProgressoAtualizacao = function (porcentagem) {
    mostrarTextoAtualizacao(
        "Baixando a atualização... " + porcentagem + "%"
    );
};
window.aoPedirPermissaoAtualizacao = function () {
    baixandoAtualizacao = false;
    document.getElementById('botao-atualizacao').disabled = false;
    mostrarTextoAtualizacao(
        "O Android pediu permissão para instalar. Autorize o GT Challenge 3D " +
        "na tela que abriu e volte: a instalação continua sozinha."
    );
};
window.aoAbrirInstalacaoAtualizacao = function () {
    baixandoAtualizacao = false;
    document.getElementById('botao-atualizacao').disabled = false;
    mostrarTextoAtualizacao(
        "Download pronto. Confirme a instalação na tela do Android; " +
        "o campeonato e as escolhas continuam salvos."
    );
};
window.aoFalharAtualizacao = function () {
    baixandoAtualizacao = false;
    const botao = document.getElementById('botao-atualizacao');
    botao.disabled = false;
    if (atualizacaoDisponivel) {
        mostrarTextoAtualizacao(
            "O download pelo jogo falhou. Toque de novo para baixar pelo navegador."
        );
        // Na próxima tentativa, vai direto pelo navegador.
        const enderecoApk = atualizacaoDisponivel.enderecoApk;
        botao.onclick = function () {
            mostrarTextoAtualizacao(
                "Baixando pelo navegador. Quando terminar, toque no arquivo baixado para instalar por cima."
            );
            window.open(enderecoApk, "_blank");
        };
    }
};

document.getElementById('botao-atualizacao')
    .addEventListener('click', verificarAtualizacao);

// ===== Início =====
function iniciarCena() {
    cena = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 3000);
    renderizador = new THREE.WebGLRenderer({ antialias: true });
    renderizador.setPixelRatio(proporcaoPixels);
    renderizador.setSize(window.innerWidth, window.innerHeight);
    renderizador.shadowMap.enabled = true;
    renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
    elemento('area-3d').appendChild(renderizador.domElement);
    luzAmbiente = new THREE.HemisphereLight(0xffffff, 0x445566, 0.85);
    cena.add(luzAmbiente);
    sol = new THREE.DirectionalLight(0xffffff, 1.15);
    sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024);
    sol.shadow.camera.left = -70;
    sol.shadow.camera.right = 70;
    sol.shadow.camera.top = 70;
    sol.shadow.camera.bottom = -70;
    sol.shadow.camera.far = 420;
    cena.add(sol);
    cena.add(sol.target);
    ajustarTela();
}

carregarDados();
iniciarCena();
ligarControles();
montarMenu();
mostrarTela('tela-menu');
mostrarPistaNoFundo(pistaIndice);
requestAnimationFrame(laco);

// Modo foto: entra direto na corrida, no meio do pelotão, para
// conferir o desenho sem precisar dirigir.
if (MODO_FOTO) {
    modoJogo = 'avulsa';
    const pistaFoto = /[?&]pista=(\d+)/.exec(window.location.search);
    if (pistaFoto) pistaIndice = limitar(parseInt(pistaFoto[1], 10) || 0, 0, PISTAS.length - 1);
    pistaAtual = pistaIndice;
    gradeOrdem = pilotos.map(function (p) { return p.id; });
    prepararSessao('corrida');
    fase = 'correndo';
    tempoSessao = 12;
    pilotos.forEach(function (piloto, i) {
        piloto.progresso = 438 - Math.floor(i / 2) * 13 + (i % 2) * 5;
        piloto.faixa = [-4.4, -2.2, 0, 2.2, 4.4][i % 5];
        piloto.velocidade = 20.72;
    });
    pilotos.forEach(function (piloto) {
        if (!piloto.ehJogador && piloto.progresso > 382 && piloto.progresso < 406) {
            piloto.progresso -= 34;
        }
    });
    const eu = jogador();
    eu.progresso = 406;
    eu.faixa = 0.6;
    eu.velocidade = 21.73;
    eu.rumo = 0;
    progressoAnteriorJogador = eu.progresso;
    posicionarCarros(0);
    atualizarPainel();
    desenharMinimapa();
}

// GT Challenge v1.35 — campeonato de carros GT baseado no Mini Enduro.
// 8 pistas, 24 carros (2 de cada um dos 12 modelos), qualify sozinho valendo a
// melhor volta, corrida de 3 a 12 voltas à escolha do jogador
// (6 é o padrão) e pontos por circuito.
// Os carros, os controles, o botão de freio e o relógio em passos
// fixos de 1/60s vêm do Mini Enduro v1.32. Na v1.1 a pista ficou
// estreita para caber no máximo 4 carros lado a lado, a volta
// dura uns 40 segundos no ritmo normal e as curvas fecharam um
// pouco mais, como pedido. Na v1.2 as curvas fecharam mais e
// jogam os carros mais para os lados, quem fica para trás desce
// devagar até sair da tela como no Enduro e o jogador larga
// sempre entre 8º e 12º no qualify. Na v1.3 saíram as punições:
// encostar num carro da frente só dá uma empurrada nele, sem
// punir ninguém. Na v1.4 tocar na lateral voltou a tirar um
// pouco de velocidade, bem leve, bem menos que no Enduro. Na
// v1.5 a punição da lateral aumentou, entre a leve da v1.4 e
// a do Enduro, e a caixa invisível na frente dos carros ficou
// um pouco maior que a de 3mm do Enduro, para um carro não
// ficar em cima do outro. Na v1.6 a corrida diminuiu de
// 10 para 6 voltas; o qualify continua com 3 voltas. Na v1.7
// a corrida ficou mais competitiva: ritmos mais próximos do
// jogador, disputa de posição entre os adversários, vácuo atrás
// de outro carro, pista mais larga para caberem 6 carros lado a
// lado, punição maior ao tocar na lateral e curvas um pouco
// mais difíceis. Na v1.8 os adversários agem como o jogador:
// sentem o mesmo empurrão da curva, encostam na mesma lateral,
// sofrem a mesma perda de velocidade e retomam do mesmo jeito.
// Cada piloto tem estilo e ritmo próprios e erra de vez em
// quando, como uma pessoa disputando a corrida. Na v1.9 a
// ultrapassagem ficou viável sem ficar fácil: ritmo dos
// adversários um pouco abaixo da máxima do jogador, sem bônus
// de fuga para quem está na frente e vácuo do jogador um
// pouco mais forte. E no fim da corrida ninguém some: os
// carros continuam andando até todos os 18 passarem pela
// chegada; só então aparece o resultado. Na v1.10 a caixa
// invisível na frente dos carros aumentou mais um pouco,
// para não ficarem colados demais, e a chegada mudou: a
// câmera para na faixa quadriculada e todos os carros,
// inclusive o do jogador, vão embora pela pista até
// passarem todos os 18, sem ninguém passar por cima dele.
// Na v1.11 os prédios da Cidade Neon pararam de pular:
// altura e janelas de cada prédio ficam presas ao prédio,
// não à posição dele na tela. Na v1.12 os postes de luz
// da pista noturna continuam até o fim da tela: descem
// até sair por baixo, como os carros, seguem enfileirados
// até o horizonte, sem sumir num certo ponto, e nas curvas
// os dois lados continuam, sem um lado sair pela lateral.
// Na v1.13 esse deslize na borda saiu: ele fechava os
// postes para dentro da pista nas curvas e fazia a fila
// piscar; agora cada poste segue a projeção da pista,
// fora dela, e sai da tela andando, como poste de verdade.
// Na v1.14 o eixo da pista e dos carros ficou alinhado pelo
// ponto de contato com o asfalto: nas curvas ninguém sai da
// pista. E na Cidade Neon, que é iluminada, os carros
// aparecem com a cor deles, sem silhueta preta. Na v1.15 os
// postes voltaram ao desenho do início, como ele pediu:
// do jeito novo o carro passava por cima dos postes. Na
// v1.16 o jogador escreve o nome dele no menu (fica salvo
// no aparelho) e os 17 adversários têm nome e sobrenome
// estrangeiros na grade, no resultado e nas tabelas. Na
// v1.17 os três primeiros carros aparecem no pódio com o
// nome dos pilotos no fim de cada corrida; no fim do último
// circuito, o pódio do campeonato vem com fogos no fundo.
// Na v1.18 cada circuito ganhou desenho próprio no minimapa
// do canto superior direito, com os 18 carros em tempo real
// e o jogador em destaque; as curvas do jogo acompanham o
// desenho de cada pista. O Deserto Dourado é o circuito
// oval, com duas curvas largas e retas longas. O logo novo
// do GT Challenge, diferente do Enduro, vai na tela, no
// ícone do aplicativo, no manifest e na aba do site. E o
// campeonato cresceu para 8 pistas, com Vale do Rio e Porto
// do Farol, cada uma com cenário e desenho próprios. Na
// v1.19 a posição do qualify deixou de ser sorteada entre
// 8º e 12º: os tempos dos adversários são programados pela
// pista e pela habilidade de cada piloto, sem olhar a volta
// do jogador. Se ele for bem, larga na frente; se for mal,
// larga lá atrás. Na v1.20 entraram Corvette, Mustang Shelby
// e Maverick, desenhados de traseira como na prévia aprovada:
// agora são 24 carros, 12 modelos com 2 carros de cada um,
// nomes estrangeiros para os novos pilotos e pontos para
// todos os 24, de 48 para o vencedor até 7 para o último.
// Todos os carros ganharam pintura metálica, com degradê e
// brilho na carroceria. Na v1.21 o jogador escolhe no menu
// quantas voltas tem a corrida, de 3 a 12; a escolha fica
// salva no aparelho e vale para a corrida avulsa e para o
// campeonato. O qualify continua com 3 voltas. Na v1.22 a
// corrida ficou mais difícil de um jeito justo: ritmo dos
// adversários mais perto do jogador, menos erros e curva
// segurada um pouco melhor, sem bônus de fuga e sem ninguém
// passar da máxima dele. E os retardatários voltaram a
// aparecer na pista: desenho, vácuo, batida e disputa medem
// a distância física no circuito, então quem está uma volta
// atrás aparece na frente quando o jogador alcança ele de
// novo, igual já aparecia no minimapa. Na v1.23 a caixa
// invisível na frente dos carros aumentou de novo, para
// parecer que a frente deles é um pouco mais longa: quem
// vem atrás enxerga e abre mais cedo, sem ficar preso.
// E nenhum carro passa por cima do outro: vale uma
// separação física entre todos os pares, que diminui
// conforme o carro de trás abre para o lado, para a
// ultrapassagem continuar possível sem sobreposição.
// Batendo atrás de outro carro, o jogador fica atrás dele:
// não empurra, não atravessa e não ganha a posição na
// batida; segura atrás até abrir espaço ao lado para passar.
// Na v1.24 bater atrás de outro carro tira um pouco de
// velocidade de quem bateu, sem empurrar o da frente, e a
// penalidade ao raspar na lateral aumentou um pouco. A
// largada também ficou alinhada em todas as pistas: a faixa
// do jogador na grade leva em conta a curva do trecho da
// largada, então ele não começa fora da pista nem pula para
// dentro quando a corrida começa. Na v1.25 a largada ficou
// ordenada: os carros seguram a faixa da grade nos primeiros
// segundos e vão se espalhando devagar, como numa corrida de
// verdade, sem o pulo para os lados logo no VAI. E o carro do
// jogador ficou um pouco mais rápido que os adversários de um
// jeito perceptível: o ritmo deles baixou um fio e o teto com
// disputa e vácuo também, sem deixar a corrida fácil. Na
// v1.26 clicar para começar uma nova corrida volta ao menu
// principal, para alterar nome, carro, pista e voltas antes
// de largar de novo; no campeonato a próxima pista já fica
// selecionada e o botão do menu continua o campeonato.
// Na v1.27 o botão de voltar ao menu principal voltou a ficar
// visível na tela de resultado, ao lado de começar nova corrida.
// Na v1.28 o comprimento do carro do jogador ficou alinhado
// com o desenho: quem está ao lado dele aparece na mesma
// altura e no mesmo tamanho, então a posição só muda quando
// a ultrapassagem realmente acontece, sem o carro parecer
// comprido demais. E bater atrás de outro carro agora tira
// uns 3 pontos de velocidade de quem bateu. Na v1.29 bater
// ou tocar na lateral tira uns 3 pontos e a velocidade leva
// 5 segundos para retomar o que perdeu. Nas curvas, segurar
// a direção por mais de meio segundo faz derrapar, tira uns
// 3 pontos com som de derrapagem, mas a retomada é rápida.
// As caixas invisíveis diminuíram um pouco, mantendo uma
// distância confortável, sem passar por cima nem colar.
// Na v1.30 a derrapagem só vem depois de segurar a direção
// por 1 segundo e meio na curva, sem aviso na tela. O som
// é o da aceleração mais lento e esticado, e continua até
// soltar o botão de direção. E no qualify o jogador larga
// sempre de 5º para baixo, nunca entre 1º e 4º: o
// desempenho manda dentro dessa faixa. Na v1.31 o menu ganhou
// o botão de verificar atualização: ele lê o versao.json
// publicado no GitHub Pages e, havendo versão nova, baixa o
// GT-Challenge.apk da mesma pasta e abre a instalação do
// Android por cima, preservando campeonato, nome e escolhas.
// Na v1.32 quem bate na traseira é quem perde os 3 pontos:
// o carro da frente não perde velocidade por ter sido batido
// (a caixa invisível dele não freia por causa de quem vem
// atrás ou acabou de passar encostado). Na v1.33 a
// conferência de atualização no APK é feita pelo Android,
// sem depender do fetch da página local (file://), e a
// mensagem separa arquivo ainda não publicado de falta de
// internet. Na v1.35 o som da derrapagem ficou um pouco
// mais lento e grave, o áudio do jogo aumentou um pouco e
// o som da vitória saiu. Na v1.36 o som da derrapagem vai
// ficando cada vez mais lento enquanto o botão de direção
// continua segurado, e só para quando solta o botão. Na
// v1.38 o som da derrapagem é grave, mas dura igual ao
// agudo de antes: começa depois de segurar a direção por
// mais de 1 segundo e meio na curva, fica contínuo no
// mesmo ritmo e só para quando solta o botão. Na v1.39
// bater num adversário tira 5 pontos de quem bateu e a
// retomada leva 8 segundos; o toque na lateral continua
// tirando 3 pontos com retomada de 5 segundos; e a
// derrapagem tira 3 pontos com retomada de 3 segundos.
// Na v1.40 a comemoração do pódio do campeonato ganhou
// som dos fogos de artifício, junto de cada estouro no fundo.

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 400;
canvas.height = 500;

// Impede o menu de contexto (clique direito ou segurar o dedo)
window.addEventListener('contextmenu', function (e) {
    e.preventDefault();
}, false);

// Impede gestos de zoom e rolagem acidental no jogo
window.addEventListener('touchstart', function (e) {
    // Só o canvas do jogo: os desenhos dos cartões do menu também
    // são canvas, e bloquear o toque neles impedia trocar de carro.
    if (e.target === canvas) {
        e.preventDefault();
    }
}, { passive: false });

// --- MODELOS E PILOTOS ---
// 12 modelos, 2 carros de cada um: 24 no total. O jogador escolhe o
// modelo e ocupa o primeiro carro dele; o segundo continua sendo
// pilotado pelo computador, como companheiro de equipe.
const MODELOS = [
    { cor: "#E00",    nome: "Ferrari" },
    { cor: "#c0c6ce", nome: "Porsche" },
    { cor: "#ffd400", nome: "Lamborghini" },
    { cor: "#1450c8", nome: "Bugatti" },
    { cor: "#ff6a00", nome: "McLaren" },
    { cor: "#0b6b3a", nome: "Aston Martin" },
    { cor: "#262a30", nome: "Ford GT" },
    { cor: "#f2ede2", nome: "Camaro" },
    { cor: "#6a2a91", nome: "Maserati" },
    { cor: "#0066d6", nome: "Corvette" },
    { cor: "#123f7b", nome: "Mustang Shelby" },
    { cor: "#c9932f", nome: "Maverick" }
];

// Nome e sobrenome estrangeiros de cada um dos 24 carros, dois
// por modelo, sempre no mesmo carro. O jogador ocupa o primeiro
// carro do modelo escolhido e entra com o nome que ele escrever
// no menu; os outros 23 aparecem com estes nomes. A habilidade
// de cada um é sorteada no começo de cada campeonato/corrida,
// para o resultado não ser sempre o mesmo.
const NOMES_PILOTOS = [
    "Enzo Romano", "Matteo Ricci",
    "Hans Weber", "Lukas Fischer",
    "Marco Bianchi", "Alessandro Conti",
    "Pierre Dubois", "Julien Moreau",
    "Jack Thompson", "Oliver Bennett",
    "James Whitmore", "Henry Clarke",
    "Mike Sullivan", "Ryan Mitchell",
    "Ethan Carter", "Lucas Meyer",
    "Luca Moretti", "Francesco Greco",
    "Tyler Brooks", "Austin Reed",
    "Cole Harrington", "Chase Donovan",
    "Frank Delgado", "Victor Ramos"
];

// --- AS 6 PISTAS ---
// Cada pista tem imagem própria (céu, chão e cenário), tamanho de
// volta, força das curvas e desenho próprio do circuito. O
// minimapa usa esse desenho e as curvas da corrida acompanham
// o mesmo traçado, volta após volta.
const PISTAS = [
    {
        nome: "Autódromo do Lago",
        descricao: "Manhã nas montanhas",
        cenario: "montanhas",
        ceu: ["#3d8fd1", "#bfe6f7"],
        chao: "#1a7a1a",
        noite: false,
        volta: 47000,
        tracado: [[0.38, 0.86], [0.68, 0.88], [0.88, 0.72], [0.82, 0.45], [0.62, 0.38], [0.66, 0.16], [0.42, 0.10], [0.18, 0.24], [0.28, 0.48], [0.12, 0.68]],
        curvas: 1.65
    },
    {
        nome: "Costa Azul",
        descricao: "Praia e palmeiras",
        cenario: "praia",
        ceu: ["#2f9fd8", "#d8f4ff"],
        chao: "#e8d9a0",
        noite: false,
        volta: 46000,
        tracado: [[0.18, 0.82], [0.48, 0.88], [0.82, 0.76], [0.88, 0.48], [0.64, 0.38], [0.72, 0.14], [0.42, 0.12], [0.22, 0.34], [0.38, 0.52], [0.14, 0.58]],
        curvas: 1.32
    },
    {
        nome: "Deserto Dourado",
        descricao: "Pôr do sol e cactos",
        cenario: "deserto",
        ceu: ["#3a2a6b", "#ff8c42"],
        chao: "#c98d4b",
        noite: false,
        volta: 49000,
        desenho: "oval",
        curvas: 1.52
    },
    {
        nome: "Serra Nevada",
        descricao: "Neve e pinheiros",
        cenario: "neve",
        ceu: ["#aebfd0", "#eef3f7"],
        chao: "#f4f8fb",
        noite: false,
        volta: 47000,
        tracado: [[0.16, 0.84], [0.52, 0.86], [0.84, 0.68], [0.62, 0.52], [0.86, 0.30], [0.58, 0.14], [0.34, 0.34], [0.14, 0.18], [0.24, 0.50], [0.08, 0.66]],
        curvas: 1.86
    },
    {
        nome: "Cidade Neon",
        descricao: "Corrida noturna",
        cenario: "cidade",
        ceu: ["#050d2b", "#16295e"],
        chao: "#1c2430",
        noite: true,
        volta: 45000,
        tracado: [[0.14, 0.86], [0.86, 0.86], [0.86, 0.58], [0.64, 0.58], [0.64, 0.34], [0.86, 0.34], [0.86, 0.14], [0.18, 0.14], [0.18, 0.42], [0.38, 0.42], [0.38, 0.66], [0.14, 0.66]],
        curvas: 2.07
    },
    {
        nome: "Floresta Verde",
        descricao: "Árvores dos dois lados",
        cenario: "floresta",
        ceu: ["#4aa3dd", "#d6f0fb"],
        chao: "#145c14",
        noite: false,
        volta: 50000,
        tracado: [[0.20, 0.86], [0.62, 0.88], [0.88, 0.68], [0.70, 0.46], [0.88, 0.22], [0.58, 0.10], [0.36, 0.30], [0.16, 0.16], [0.12, 0.44], [0.34, 0.58], [0.14, 0.70]],
        curvas: 1.79
    },
    {
        nome: "Vale do Rio",
        descricao: "Rio e colinas verdes",
        cenario: "rio",
        ceu: ["#3a9ad9", "#dff5ff"],
        chao: "#2e7d32",
        noite: false,
        volta: 48000,
        tracado: [[0.16, 0.78], [0.46, 0.90], [0.82, 0.82], [0.90, 0.52], [0.66, 0.42], [0.78, 0.16], [0.46, 0.10], [0.24, 0.30], [0.42, 0.50], [0.14, 0.50]],
        curvas: 1.70
    },
    {
        nome: "Porto do Farol",
        descricao: "Farol e mar ao entardecer",
        cenario: "farol",
        ceu: ["#2b4c7e", "#f2a65a"],
        chao: "#6b7c8c",
        noite: false,
        volta: 46000,
        tracado: [[0.14, 0.84], [0.58, 0.88], [0.88, 0.66], [0.68, 0.50], [0.88, 0.28], [0.60, 0.12], [0.34, 0.28], [0.14, 0.16], [0.18, 0.46], [0.36, 0.62]],
        curvas: 1.94
    }
];

// --- TRAÇADO E MINIMAPA DE CADA CIRCUITO ---
// O desenho de cada pista vira 720 pontos igualmente espaçados
// pela volta. Desses pontos saem o minimapa e a curva que o
// jogo sente em cada trecho: reta no desenho é reta na corrida,
// curva fechada no desenho é curva fechada na corrida. O
// Deserto Dourado é um oval de verdade, com duas curvas largas
// ligadas por retas longas. Tudo é calculado uma vez e fica
// guardado na pista, para o minimapa ser leve no celular.
const PONTOS_TRACADO = 720;

function pontoCatmullRom(p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    return {
        x: 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t +
            (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
            (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        y: 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t +
            (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
            (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
    };
}

function prepararTracado(pista) {
    if (pista.mapaPreparado) return pista.mapaPreparado;

    // Pontos densos do desenho: elipse exata no oval e curva
    // suave passando pelos pontos de controle nas outras pistas.
    const densos = [];
    if (pista.desenho === "oval") {
        for (let i = 0; i < 1440; i++) {
            const angulo = Math.PI / 2 - i * Math.PI * 2 / 1440;
            densos.push({
                x: 0.5 + Math.cos(angulo) * 0.39,
                y: 0.5 + Math.sin(angulo) * 0.34
            });
        }
    } else {
        const controle = pista.tracado;
        for (let i = 0; i < controle.length; i++) {
            const p0 = controle[(i + controle.length - 1) % controle.length];
            const p1 = controle[i];
            const p2 = controle[(i + 1) % controle.length];
            const p3 = controle[(i + 2) % controle.length];
            for (let j = 0; j < 80; j++) {
                densos.push(pontoCatmullRom(p0, p1, p2, p3, j / 80));
            }
        }
    }

    // Reamostra pelo comprimento: cada ponto do minimapa vale a
    // mesma distância de corrida, então o pontinho anda na mesma
    // velocidade em qualquer trecho do desenho.
    const trechos = [];
    let comprimento = 0;
    for (let i = 0; i < densos.length; i++) {
        const a = densos[i];
        const b = densos[(i + 1) % densos.length];
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        trechos.push(d);
        comprimento += d;
    }
    const pontos = [];
    let indice = 0;
    let acumulado = 0;
    for (let i = 0; i < PONTOS_TRACADO; i++) {
        const alvo = comprimento * i / PONTOS_TRACADO;
        while (acumulado + trechos[indice] < alvo) {
            acumulado += trechos[indice];
            indice = (indice + 1) % densos.length;
        }
        const a = densos[indice];
        const b = densos[(indice + 1) % densos.length];
        const fracao = trechos[indice] > 0
            ? (alvo - acumulado) / trechos[indice] : 0;
        pontos.push({
            x: a.x + (b.x - a.x) * fracao,
            y: a.y + (b.y - a.y) * fracao
        });
    }

    // Curvatura de cada trecho, medida pela mudança de direção
    // do desenho e suavizada para a curva abrir e fechar sem
    // tranco. O sinal é invertido porque, no desenho da pista
    // em 3D, curva para a esquerda é roadCurve positivo.
    const curvaturaBruta = [];
    for (let i = 0; i < PONTOS_TRACADO; i++) {
        const antes = pontos[(i + PONTOS_TRACADO - 10) % PONTOS_TRACADO];
        const aqui = pontos[i];
        const depois = pontos[(i + 10) % PONTOS_TRACADO];
        const direcaoAntes = Math.atan2(aqui.y - antes.y, aqui.x - antes.x);
        const direcaoDepois = Math.atan2(depois.y - aqui.y, depois.x - aqui.x);
        let diferenca = direcaoDepois - direcaoAntes;
        while (diferenca > Math.PI) diferenca -= Math.PI * 2;
        while (diferenca < -Math.PI) diferenca += Math.PI * 2;
        curvaturaBruta.push(diferenca / (10 / PONTOS_TRACADO));
    }
    const curvas = [];
    const raioSuavizacao = 24;
    for (let i = 0; i < PONTOS_TRACADO; i++) {
        let soma = 0;
        for (let j = -raioSuavizacao; j <= raioSuavizacao; j++) {
            soma += curvaturaBruta[(i + j + PONTOS_TRACADO) % PONTOS_TRACADO];
        }
        const curvatura = soma / (raioSuavizacao * 2 + 1);
        const forca = Math.min(82 * pista.curvas,
            17.5 * Math.sqrt(Math.abs(curvatura)) * pista.curvas / 1.65);
        curvas.push(curvatura === 0 ? 0 : -Math.sign(curvatura) * forca);
    }

    pista.mapaPreparado = { pontos: pontos, curvas: curvas };
    return pista.mapaPreparado;
}

function fracaoDaVolta(pista, progresso) {
    const volta = ((progresso % pista.volta) + pista.volta) % pista.volta;
    return volta / pista.volta;
}

// Distância física entre dois carros no circuito, contando
// a volta: quem está uma volta atrás, mas bem na frente no
// asfalto, fica a poucos metros — é o retardatário que o
// jogador alcançou de novo. Sem isso ele sumia da pista
// (a conta antiga via uma volta inteira de distância),
// embora continuasse aparecendo no minimapa. A posição na
// corrida continua pelo progresso total, sem mudar.
function distanciaNaPista(pista, progressoOutro, progressoBase) {
    let distancia = (progressoOutro - progressoBase) % pista.volta;
    if (distancia > pista.volta / 2) distancia -= pista.volta;
    if (distancia < -pista.volta / 2) distancia += pista.volta;
    return distancia;
}

function pontoNoTracado(pista, progresso, lane) {
    const mapa = prepararTracado(pista);
    const posicao = fracaoDaVolta(pista, progresso) * PONTOS_TRACADO;
    const i = Math.floor(posicao) % PONTOS_TRACADO;
    const proximo = (i + 1) % PONTOS_TRACADO;
    const fracao = posicao - Math.floor(posicao);
    const a = mapa.pontos[i];
    const b = mapa.pontos[proximo];
    const x = a.x + (b.x - a.x) * fracao;
    const y = a.y + (b.y - a.y) * fracao;
    const antes = mapa.pontos[(i + PONTOS_TRACADO - 4) % PONTOS_TRACADO];
    const depois = mapa.pontos[(i + 4) % PONTOS_TRACADO];
    let tangenteX = depois.x - antes.x;
    let tangenteY = depois.y - antes.y;
    const tamanho = Math.hypot(tangenteX, tangenteY) || 1;
    tangenteX /= tamanho;
    tangenteY /= tamanho;
    // Desloca um fio para o lado da faixa em que o carro está,
    // para carros lado a lado não virarem um pontinho só.
    const lado = (lane || 0) * 0.012;
    return {
        x: x - tangenteY * lado,
        y: y + tangenteX * lado
    };
}

function curvaNoProgresso(pista, progresso) {
    const mapa = prepararTracado(pista);
    const posicao = fracaoDaVolta(pista, progresso) * PONTOS_TRACADO;
    const i = Math.floor(posicao) % PONTOS_TRACADO;
    const proximo = (i + 1) % PONTOS_TRACADO;
    const fracao = posicao - Math.floor(posicao);
    return mapa.curvas[i] + (mapa.curvas[proximo] - mapa.curvas[i]) * fracao;
}

// Pontos por posição em cada circuito: todos os 24 pontuam,
// do primeiro ao último, para ninguém sair de mãos vazias.
// A escala cresceu junto com a grade: 48 para o vencedor,
// descendo até 7 para o 24º colocado.
const PONTOS = [48, 44, 40, 37, 34, 31, 29, 27, 25, 23, 21, 20,
                18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7];
const VOLTAS_MINIMAS = 3;
const VOLTAS_MAXIMAS = 12;
const VOLTAS_PADRAO = 6;
const VOLTAS_QUALIFY = 3;
const TOTAL_CARROS = 24;
// Máxima do jogador um pouco acima do ritmo dos adversários
// (19,53 a 20,20): ele é um fio mais veloz que eles, e no
// vácuo ganha mais 0,45 para completar a ultrapassagem.
const VELOCIDADE_MAXIMA = 20.25;

// Largura da pista no desenho: 280, dois carros a mais que os
// 200 da v1.1 a v1.6. Na altura do jogador a pista tem uns
// 318px e cada carro uns 46px: cabem 6 carros lado a lado
// (276px), o sétimo (322px) já não cabe.
const LARGURA_PISTA = 280;
// O carro do jogador é desenhado em y = 440 e a base dele
// (onde o pneu encosta no asfalto) fica em y = 455,7. É
// nessa altura que a faixa dele é medida: ali a meia-pista
// tem 171,6px. Medir pelo meio do carro desalinhava o eixo
// nas curvas e parecia que ele tinha saído da pista.
const MEIA_PISTA_JOGADOR = 171.6;

// Regras iguais para jogador e adversários: mesmo limite onde o
// pneu encosta na faixa lateral, mesma perda ao raspar nela e
// mesma aceleração na retomada. Ninguém corre com regra própria.
// 0,82 e não 0,86: com 0,86 a carroceria passava uns
// pixels para fora do asfalto na altura do jogador. Com
// 0,82 o carro inteiro cabe dentro da pista, encostando
// na faixa lateral sem sair dela.
const LIMITE_LATERAL = 0.82;
// Batida atrás de outro carro: quem bate perde 5 pontos
// de velocidade, uma vez por encostada, sem empurrar o da
// frente, e leva 8 segundos (480 quadros) para retomar o
// que perdeu. Toque na lateral continua como estava:
// perde 3 pontos e leva 5 segundos (300 quadros) para
// retomar. Vale igual para jogador e adversários.
const PERDA_BATIDA = 5;
const TEMPO_RECUPERACAO_BATIDA = 480;
const PERDA_LATERAL = 3;
const TEMPO_RECUPERACAO_LATERAL = 300;
// Derrapagem do jogador: nas curvas, segurar a direção por
// mais de 1 segundo e meio (90 quadros) tira uns 3 pontos,
// com som de derrapagem até soltar o botão e sem aviso na
// tela. A retomada do que perdeu leva 3 segundos
// (180 quadros).
const PERDA_DERRAPAGEM = 3;
const TEMPO_RECUPERACAO_DERRAPAGEM = 180;
const TEMPO_DIRECAO_CURVA = 90;
const CURVA_DERRAPAGEM = 30;

// --- ESTADO DO JOGO ---
let telaAtual = "menu";        // menu, qualify, grade, corrida, resultado, tabela
let modoJogo = "avulsa";       // avulsa ou campeonato
let modeloJogador = 0;         // índice em MODELOS
let nomeJogador = "";          // nome escrito no menu, salvo no aparelho
let voltasCorrida = VOLTAS_PADRAO; // voltas escolhidas no menu, salvas
let pistaEscolhida = 0;        // índice em PISTAS (corrida avulsa)
let pistaAtual = 0;            // pista da sessão em andamento
let novoCampeonatoPendente = false; // novo campeonato aguardando o menu
let pilotos = [];              // os 24 carros da sessão
let gradeLargada = [];         // pilotos ordenados pelo qualify
let pausado = false;
let contagemLargada = 0;       // quadros restantes do 3, 2, 1
let avisoTexto = "";
let avisoInicio = -9999;

// Carro do jogador (mesmos números do Mini Enduro)
let playerX = 0;
let speed = 0;
let roadCurve = 0;
let targetCurve = 0;
let curveTimer = 0;
let mountainOffset = 0;
let touchingEdge = false;
let wasTouchingEdge = false;
let edgeRecovery = false;
let jogadorNoVacuo = false;
let tempoDirecaoCurva = 0;
let derrapouNestaSegurada = false;
let gameTick = 0;

// Sessão (qualify ou corrida)
let progressoJogador = 0;      // distância total percorrida
let tempoSessao = 0;           // quadros desde a largada
let voltaAtual = 1;
let inicioVolta = 0;           // quadro em que a volta começou
let melhorVolta = 0;           // melhor volta da sessão, em quadros
let ultimaVolta = 0;
let sessaoTerminada = false;
// Câmera da chegada: quando o jogador cruza a linha, ela para
// na faixa quadriculada e só os carros continuam andando.
let cameraNaChegada = false;
let progressoCamera = 0;
let playerXCamera = 0;
let roadCurveCamera = 0;

const keys = { ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false };

// --- CAMPEONATO SALVO ---
// Fica guardado no aparelho: pontos de cada piloto, pistas já
// feitas, próxima pista e o modelo escolhido para o campeonato.
let campeonato = null;

function carregarCampeonato() {
    try {
        const salvo = localStorage.getItem('gt_challenge_campeonato');
        campeonato = salvo ? JSON.parse(salvo) : null;
    } catch (e) {
        campeonato = null;
    }
    if (campeonato && (!campeonato.pontos || campeonato.proximaPista === undefined)) {
        campeonato = null;
    }
    return campeonato;
}

function salvarCampeonato() {
    try {
        if (campeonato) {
            localStorage.setItem('gt_challenge_campeonato', JSON.stringify(campeonato));
        } else {
            localStorage.removeItem('gt_challenge_campeonato');
        }
    } catch (e) { /* sem espaço: o jogo continua sem salvar */ }
}

// --- NOME DO JOGADOR SALVO ---
// O nome escrito no menu fica guardado no aparelho e aparece na
// grade, no resultado e nas tabelas. Sem nome escrito, aparece
// "Você", como antes.
function nomeDoJogador() {
    return nomeJogador || "Você";
}

function carregarNomeJogador() {
    try {
        nomeJogador = (localStorage.getItem('gt_challenge_nome_jogador') || "")
            .trim().slice(0, 30);
    } catch (e) {
        nomeJogador = "";
    }
    return nomeJogador;
}

function salvarNomeJogador(nome) {
    nomeJogador = String(nome || "").trim().slice(0, 30);
    try {
        if (nomeJogador) {
            localStorage.setItem('gt_challenge_nome_jogador', nomeJogador);
        } else {
            localStorage.removeItem('gt_challenge_nome_jogador');
        }
    } catch (e) { /* sem espaço: o nome vale nesta abertura */ }
    const jogador = pilotoJogador();
    if (jogador) jogador.nome = nomeDoJogador();
}

// --- VOLTAS DA CORRIDA ESCOLHIDAS ---
// De 3 a 12 voltas, escolhidas no menu e salvas no aparelho.
// Vale para a corrida avulsa e para cada corrida do
// campeonato. O qualify continua sempre com 3 voltas.
function carregarVoltasCorrida() {
    try {
        const salvas = parseInt(localStorage.getItem('gt_challenge_voltas'), 10);
        if (salvas >= VOLTAS_MINIMAS && salvas <= VOLTAS_MAXIMAS) {
            voltasCorrida = salvas;
        }
    } catch (e) { /* fica o padrão de 6 voltas */ }
    return voltasCorrida;
}

function escolherVoltasCorrida(voltas) {
    voltasCorrida = Math.max(VOLTAS_MINIMAS,
        Math.min(VOLTAS_MAXIMAS, Math.round(voltas) || VOLTAS_PADRAO));
    try {
        localStorage.setItem('gt_challenge_voltas', String(voltasCorrida));
    } catch (e) { /* sem espaço: vale nesta abertura */ }
    atualizarMenu();
}

function campeonatoEmAndamento() {
    return campeonato && campeonato.proximaPista < PISTAS.length;
}

function campeonatoTerminado() {
    return campeonato && campeonato.proximaPista >= PISTAS.length;
}

// --- SOM (mesmo motor e batida do Mini Enduro) ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playEngineSound() {
    if (audioCtx.state !== 'running' || speed <= 0) return;
    let osc = audioCtx.createOscillator();
    let gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 60 + (speed * 8);
    gain.gain.value = 0.017;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
}

function playCrashSound() {
    if (audioCtx.state !== 'running') return;
    let osc = audioCtx.createOscillator();
    let gain = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, audioCtx.currentTime + 0.2);
    gain.gain.setValueAtTime(0.11, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.2);
}

// Som da derrapagem: grave, tipo "ihhhhhr", com o chiado
// do pneu arrastando, mas durando igual ao som agudo de
// antes. Começa quando derrapa, depois de segurar a
// direção por mais de 1 segundo e meio na curva, fica
// contínuo no mesmo ritmo, sem desacelerar nem sumir, e
// só para quando solta o botão de direção.
let somDerrapagem = null;

function iniciarSomDerrapagem() {
    if (somDerrapagem || audioCtx.state !== 'running') return;
    const agora = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const filtro = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    // Grave e firme: cerca de 70 Hz na velocidade máxima,
    // sem rampa para cima ou para baixo enquanto segura.
    osc.frequency.setValueAtTime(28 + (speed * 2.1), agora);
    filtro.type = 'lowpass';
    filtro.frequency.value = 340;
    gain.gain.setValueAtTime(0.0001, agora);
    gain.gain.exponentialRampToValueAtTime(0.049, agora + 0.12);
    osc.connect(filtro);
    filtro.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();

    // Chiado grave do pneu arrastando, em laço contínuo e
    // sempre na mesma velocidade até soltar o botão.
    const duracaoRuido = 2;
    const buffer = audioCtx.createBuffer(
        1, audioCtx.sampleRate * duracaoRuido, audioCtx.sampleRate);
    const dados = buffer.getChannelData(0);
    for (let i = 0; i < dados.length; i++) {
        dados[i] = Math.random() * 2 - 1;
    }
    const ruido = audioCtx.createBufferSource();
    const filtroRuido = audioCtx.createBiquadFilter();
    const gainRuido = audioCtx.createGain();
    ruido.buffer = buffer;
    ruido.loop = true;
    filtroRuido.type = 'lowpass';
    filtroRuido.frequency.value = 520;
    gainRuido.gain.setValueAtTime(0.0001, agora);
    gainRuido.gain.exponentialRampToValueAtTime(0.028, agora + 0.12);
    ruido.connect(filtroRuido);
    filtroRuido.connect(gainRuido);
    gainRuido.connect(audioCtx.destination);
    ruido.start();
    somDerrapagem = { osc: osc, gain: gain, ruido: ruido, gainRuido: gainRuido };
}

function pararSomDerrapagem() {
    if (!somDerrapagem) return;
    const agora = audioCtx.currentTime;
    const som = somDerrapagem;
    somDerrapagem = null;
    try {
        som.gain.gain.cancelScheduledValues(agora);
        som.gain.gain.setValueAtTime(
            Math.max(som.gain.gain.value, 0.0001), agora);
        som.gain.gain.exponentialRampToValueAtTime(0.0001, agora + 0.08);
        som.osc.stop(agora + 0.1);
        som.gainRuido.gain.cancelScheduledValues(agora);
        som.gainRuido.gain.setValueAtTime(
            Math.max(som.gainRuido.gain.value, 0.0001), agora);
        som.gainRuido.gain.exponentialRampToValueAtTime(0.0001, agora + 0.08);
        som.ruido.stop(agora + 0.1);
    } catch (e) { /* já tinha parado */ }
}

// Recuperação depois de batida, toque lateral ou
// derrapagem: o teto de velocidade sobe aos poucos, do
// ponto da perda até retomar os pontos no tempo de cada
// penalidade. Enquanto continua encostado na lateral, o
// relógio da recuperação fica parado.
function iniciarRecuperacao(piloto, velocidadeApos, perda, duracao) {
    if (!piloto) return;
    piloto.recuperacaoDuracao = duracao || TEMPO_RECUPERACAO_BATIDA;
    piloto.recuperacaoTimer = piloto.recuperacaoDuracao;
    piloto.recuperacaoBase = velocidadeApos;
    piloto.recuperacaoPerda = perda || PERDA_BATIDA;
}

function tetoRecuperacao(piloto, avancar) {
    if (!piloto || !piloto.recuperacaoTimer) return Infinity;
    if (avancar) piloto.recuperacaoTimer--;
    const duracao = piloto.recuperacaoDuracao ||
        TEMPO_RECUPERACAO_BATIDA;
    const decorrido = duracao - piloto.recuperacaoTimer;
    return piloto.recuperacaoBase +
        piloto.recuperacaoPerda * (decorrido / duracao);
}

// --- TEMPO ---
function formatarTempo(quadros) {
    if (!quadros || quadros < 0) return "-";
    const segundos = quadros / 60;
    const minutos = Math.floor(segundos / 60);
    const resto = segundos - minutos * 60;
    return minutos + ":" + (resto < 10 ? "0" : "") + resto.toFixed(1);
}

function mostrarAviso(texto) {
    avisoTexto = texto;
    avisoInicio = gameTick;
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
                 larg: 0.50, ombro: -0.07, tetoY: -0.46, tetoLarg: 0.135, cabine: "gota",    asa: "labio",    esc: "quad",           pneu: 0.15, difusor: 0.15, vidro: 0.78, arredondado: true },
    // Corvette (v1.20): azul, baixo e largo, asa traseira, painel
    // preto, lanternas quadradas duplas e quatro saídas no centro
    "#0066d6": { marca: "Corvette",    corpo: "#0066d6", escuro: "#063a75", luz: "corvette",
                 larg: 0.50, ombro: -0.08, tetoY: -0.46, tetoLarg: 0.16, cabine: "gota",     asa: "corvette", esc: "quad-centro",    pneu: 0.17, difusor: 0.18, vidro: 0.82, painelPreto: true },
    // Mustang Shelby (v1.20): azul escuro com faixas brancas,
    // painel preto e três barras verticais de cada lado
    "#123f7b": { marca: "Shelby",      corpo: "#123f7b", escuro: "#081f42", luz: "shelby",
                 larg: 0.50, ombro: -0.05, tetoY: -0.46, tetoLarg: 0.15, cabine: "muscle",   asa: "ducktail", esc: "dual",           pneu: 0.17, difusor: 0.16, faixas: true, faixaCor: "#f4f6f8", vidro: 0.8, painelPreto: true },
    // Maverick (v1.20): dourado clássico, teto escuro, lanternas
    // retangulares triplas e para-choque cromado
    "#c9932f": { marca: "Maverick",    corpo: "#c9932f", escuro: "#7a5514", luz: "maverick",
                 larg: 0.50, ombro: -0.03, tetoY: -0.52, tetoLarg: 0.17, cabine: "muscle",   asa: "nenhuma",  esc: "dual",           pneu: 0.16, difusor: 0.12, vidro: 0.78, tetoCor: "#3a2410", painelEscuro: true, parachoqueCromado: true }
};

// Pintura metálica de todos os carros: degradê vertical com a
// cor clara no alto, a cor do modelo no meio e o tom escuro
// embaixo, mais uma faixa de brilho atravessando a carroceria.
function clarearCor(cor, quanto) {
    const numero = parseInt(cor.slice(1), 16);
    const r = (numero >> 16) & 255;
    const g = (numero >> 8) & 255;
    const b = numero & 255;
    const mistura = canal => Math.round(canal + (255 - canal) * quanto);
    return "rgb(" + mistura(r) + "," + mistura(g) + "," + mistura(b) + ")";
}

function pinturaMetalica(c, carro, tetoY, baseY) {
    const degradê = c.createLinearGradient(0, tetoY, 0, baseY);
    degradê.addColorStop(0, clarearCor(carro.corpo, 0.55));
    degradê.addColorStop(0.28, carro.corpo);
    degradê.addColorStop(0.58, carro.corpo);
    degradê.addColorStop(0.82, carro.escuro);
    degradê.addColorStop(1, carro.corpo);
    return degradê;
}

function drawLuxuryCarShape(c, scale, color, nightMode = false, hasFog = false) {
    let s = scale * 1.2;
    if (s < 0.02 || s > 30) return;

    let w = 45 * s;
    let h = 22 * s;

    const carro = CARROS_LUXO[color] || CARROS_LUXO["#E00"];

    // Cidade Neon é iluminada: o carro aparece com a cor
    // dele também à noite, sem virar silhueta preta. O
    // feixe de luz e as lanternas acesas continuam.
    let bodyColor = carro.corpo;
    let darkColor = carro.escuro;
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

    // Carroceria: ombros e largura de cada modelo, com a
    // pintura metálica em degradê de todos os carros.
    c.fillStyle = pinturaMetalica(c, carro, tetoY, h * 0.72);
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
    c.fillStyle = carro.tetoCor || pinturaMetalica(c, carro, tetoY, ombroY + h * 0.08);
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
    {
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
        // Brilho metálico atravessando a carroceria em diagonal.
        const brilho = c.createLinearGradient(-w * L, ombroY, w * L, h * 0.68);
        brilho.addColorStop(0, "rgba(255, 255, 255, 0)");
        brilho.addColorStop(0.38, "rgba(255, 255, 255, 0.30)");
        brilho.addColorStop(0.52, "rgba(255, 255, 255, 0.05)");
        brilho.addColorStop(0.72, "rgba(255, 255, 255, 0.18)");
        brilho.addColorStop(1, "rgba(255, 255, 255, 0)");
        c.fillStyle = brilho;
        c.fillRect(-w * L, ombroY + h * 0.04, w * L * 2, h * 0.62);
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

    // Painel traseiro preto do Corvette e do Mustang Shelby;
    // no Maverick o painel é marrom escuro, como na prévia.
    if (carro.painelPreto || carro.painelEscuro) {
        c.fillStyle = carro.painelPreto ? "#101318" : "#5d3d12";
        c.beginPath();
        c.roundRect(-w * 0.45, h * 0.08, w * 0.90, h * 0.38, Math.max(2 * s, 1));
        c.fill();
    }

    // Asa / lábio / ducktail de cada modelo
    c.fillStyle = darkColor;
    if (carro.asa === "corvette") {       // Corvette: asa larga e baixa
        c.fillStyle = "#101318";
        c.fillRect(-w * 0.47, ombroY - h * 0.10, w * 0.94, h * 0.07);
        c.fillRect(-w * 0.36, ombroY - h * 0.04, w * 0.05, h * 0.10);
        c.fillRect(w * 0.31, ombroY - h * 0.04, w * 0.05, h * 0.10);
    } else if (carro.asa === "alta") {           // Lamborghini: asa alta e grossa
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
    {
        c.fillStyle = "#9aa0a8";
        const escY = difY + h * carro.difusor * 0.5;
        const escR = Math.max(1.4 * s, 0.6);
        const circulo = (ex, ey, r) => { c.beginPath(); c.arc(ex, ey, r, 0, Math.PI * 2); c.fill(); };
        if (carro.esc === "quad-centro") {       // Corvette: quatro no centro
            [-w * 0.15, -w * 0.05, w * 0.05, w * 0.15].forEach(ex => circulo(ex, escY, escR * 1.05));
        } else if (carro.esc === "quad") {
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

    // Para-choque cromado do Maverick, atravessando a traseira.
    if (carro.parachoqueCromado) {
        const cromado = c.createLinearGradient(0, h * 0.52, 0, h * 0.66);
        cromado.addColorStop(0, "#f7f9fa");
        cromado.addColorStop(0.5, "#aeb6bd");
        cromado.addColorStop(1, "#eef1f3");
        c.fillStyle = cromado;
        c.beginPath();
        c.roundRect(-w * 0.48, h * 0.54, w * 0.96, h * 0.09, Math.max(2 * s, 1));
        c.fill();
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
    } else if (carro.luz === "corvette") {    // Corvette: quadradas duplas inclinadas
        [-1, 1].forEach(lado => {
            [-0.34, -0.18].forEach(deslocamento => {
                const cx = lado * w * Math.abs(deslocamento);
                c.beginPath();
                c.moveTo(cx - w * 0.055, ly + h * 0.08);
                c.lineTo(cx - w * 0.035, ly - h * 0.09);
                c.lineTo(cx + w * 0.06, ly - h * 0.06);
                c.lineTo(cx + w * 0.045, ly + h * 0.10);
                c.closePath();
                c.fill();
            });
        });
    } else if (carro.luz === "shelby") {      // Shelby: três barras verticais
        [-1, 1].forEach(lado => {
            [0.22, 0.32, 0.42].forEach(posicao => {
                const cx = lado * w * posicao;
                c.beginPath();
                c.roundRect(cx - w * 0.032, ly - h * 0.13, w * 0.064, h * 0.27, Math.max(1.5 * s, 0.6));
                c.fill();
            });
        });
    } else if (carro.luz === "maverick") {    // Maverick: retangulares triplas
        [-1, 1].forEach(lado => {
            [0.24, 0.34, 0.44].forEach(posicao => {
                const cx = lado * w * posicao;
                c.fillRect(cx - w * 0.04, ly - h * 0.08, w * 0.08, h * 0.16);
            });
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
    if (s > 0.55) {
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
    if (x + b.right < 0 || x + b.left > 400 || y + b.bottom < 55 || y + b.top > 500) return;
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
    [[false, false], [true, false]].forEach(([night, fog]) => {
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


// --- MONTAGEM DOS 24 CARROS ---
// Dois carros de cada modelo. O jogador ocupa o primeiro carro do
// modelo escolhido; os outros 23 são do computador, cada um com
// habilidade própria (ritmo de corrida e de qualify).
function montarPilotos(modeloDoJogador) {
    const lista = [];
    for (let m = 0; m < MODELOS.length; m++) {
        for (let carro = 0; carro < 2; carro++) {
            const ehJogador = (m === modeloDoJogador && carro === 0);
            const habilidade = 0.80 + Math.random() * 0.20; // 0,80 a 1,00
            // Estilo de cada piloto, como pessoas diferentes na
            // pista: uns atacam mais e tiram menos o pé na curva,
            // outros são constantes e precisos; o ritmo também
            // oscila de um jeito próprio ao longo da volta.
            const agressividade = Math.max(0, Math.min(1,
                habilidade * 0.35 + Math.random() * 0.65 - 0.12));
            const precisao = Math.max(0, Math.min(1,
                habilidade * 0.70 + Math.random() * 0.40 - 0.05));
            const estilo = agressividade > 0.68 ? "agressivo"
                : (agressividade < 0.38 ? "conservador" : "equilibrado");
            lista.push({
                id: m * 2 + carro,
                modelo: m,
                cor: MODELOS[m].cor,
                nomeModelo: MODELOS[m].nome,
                nome: ehJogador ? nomeDoJogador() : NOMES_PILOTOS[m * 2 + carro],
                jogador: ehJogador,
                habilidade: habilidade,
                // Ritmo de corrida perto do jogador, mas abaixo
                // da máxima dele de um jeito perceptível: de
                // 19,38 a 20,05, contra 20,25 dele (20,70 no
                // vácuo). Na v1.22 ia até 20,20 e parecia a
                // mesma velocidade do jogador; na v1.21 ia de
                // 19,24 a 20,0 e ficou fácil demais. Agora o
                // mais rápido deles fica um fio visível abaixo
                // dele, sem bônus de fuga.
                ritmo: 16.70 + habilidade * 3.35,
                estilo: estilo,
                agressividade: agressividade,
                precisao: precisao,
                variacaoRitmo: 0.10 + agressividade * 0.25,
                faseRitmo: Math.random() * Math.PI * 2,
                frequenciaRitmo: 1900 + Math.random() * 1600,
                lane: 0,
                laneAlvo: 0,
                faixaLargada: 0,
                laneVel: 0,
                progresso: 0,
                velocidade: 0,
                tempoQualify: 0,
                tempoChegada: 0,
                terminou: false,
                encostadoAtras: false,
                protegidoDe: -1,
                protegidoTimer: 0,
                disputando: false,
                ultrapassandoTimer: 0,
                ultrapassagemAlvo: -1,
                noVacuo: false,
                tocandoLateral: false,
                recuperacaoTimer: 0,
                recuperacaoDuracao: 0,
                recuperacaoBase: 0,
                recuperacaoPerda: 0,
                erroTimer: 0,
                erroCooldown: 600 + Math.floor(Math.random() * 1200),
                erroDirecao: 1
            });
        }
    }
    return lista;
}

function pilotoJogador() {
    return pilotos.find(p => p.jogador);
}

// --- QUALIFY ---
// O jogador corre sozinho 3 voltas e vale a melhor. Os tempos dos
// outros 23 vêm por programação, mas não são montados em volta da
// volta dele: cada um nasce do tamanho e das curvas da pista e da
// habilidade do piloto, com uma variaçãozinha própria daquela
// sessão. Assim a posição é consequência do desempenho dentro da
// faixa dele: sempre de 5º para baixo, nunca entre 1º e 4º.
// Volta boa larga em 5º, com quatro adversários na frente; volta
// ruim larga lá atrás. A velocidade média
// de referência cai um pouco nas pistas de curvas mais fortes,
// porque nelas todo mundo perde mais tempo segurando o carro.
function temposQualifyComputador() {
    const pista = PISTAS[pistaAtual];
    const velocidadeBase = 19.95 - (pista.curvas - 1.32) * 0.48;
    pilotos.filter(p => !p.jogador).forEach(p => {
        const variacao = (Math.random() * 0.30) - 0.15;
        const velocidadeMedia = velocidadeBase +
            (p.habilidade - 0.90) * 5.5 + variacao;
        p.tempoQualify = Math.round(pista.volta / velocidadeMedia);
    });
}

function comecarQualify() {
    const pista = PISTAS[pistaAtual];
    pilotos = montarPilotos(modeloJogador);
    gradeLargada = [];
    reiniciarSessao();
    telaAtual = "qualify";
    mostrarTela(null);
    document.getElementById('botao-encerrar-qualify').classList.add('oculto');
    mostrarAviso("QUALIFY");
}

function terminarQualify() {
    const jogador = pilotoJogador();
    jogador.tempoQualify = melhorVolta > 0 ? melhorVolta : ultimaVolta;
    temposQualifyComputador();
    // O jogador larga sempre de 5º para baixo, nunca entre 1º
    // e 4º. Se a volta dele colocaria ele entre os quatro
    // primeiros, os quatro adversários mais rápidos ficam um
    // fio à frente dele, na ordem deles. Volta mais fraca cai
    // naturalmente para trás, sem ajuste nenhum.
    if (jogador.tempoQualify > 0) {
        const adversarios = pilotos.filter(p => !p.jogador)
            .sort((a, b) => a.tempoQualify - b.tempoQualify);
        const naFrente = adversarios
            .filter(p => p.tempoQualify < jogador.tempoQualify).length;
        if (naFrente < 4) {
            const folgas = [72, 48, 28, 12];
            for (let i = 0; i < 4; i++) {
                adversarios[i].tempoQualify = Math.max(1,
                    jogador.tempoQualify - folgas[i]);
            }
        }
    }
    gradeLargada = pilotos.slice().sort((a, b) => a.tempoQualify - b.tempoQualify);
    const posicao = gradeLargada.indexOf(jogador) + 1;
    telaAtual = "grade";
    document.getElementById('botao-encerrar-qualify').classList.add('oculto');
    document.getElementById('titulo-grade').textContent =
        PISTAS[pistaAtual].nome + " — grade de largada";
    document.getElementById('texto-grade').textContent =
        "Melhor volta de " + jogador.nome + ": " +
        formatarTempo(jogador.tempoQualify) + ". " + jogador.nome +
        " larga em " + posicao + "º de " + TOTAL_CARROS + ".";
    preencherLista('lista-grade', gradeLargada.map((p, i) => ({
        posicao: i + 1,
        piloto: p,
        valor: formatarTempo(p.tempoQualify)
    })));
    mostrarTela('tela-grade');
}

// --- CORRIDA ---
// A grade vira distância: quem largou na frente começa na frente,
// com um espaço entre cada carro, alternando os lados da pista
// como numa largada de verdade.
function comecarCorrida() {
    reiniciarSessao();
    gradeLargada.forEach((p, i) => {
        p.progresso = -i * 240;
        p.lane = (i % 2 === 0) ? -0.38 : 0.38;
        p.laneAlvo = p.lane;
        p.faixaLargada = p.lane;
        p.laneVel = 0;
        p.velocidade = 0;
        p.tempoChegada = 0;
        p.terminou = false;
        p.encostadoAtras = false;
        p.protegidoDe = -1;
        p.protegidoTimer = 0;
        p.disputando = false;
        p.ultrapassandoTimer = 0;
        p.ultrapassagemAlvo = -1;
        p.noVacuo = false;
        p.tocandoLateral = false;
        p.recuperacaoTimer = 0;
        p.recuperacaoDuracao = 0;
        p.recuperacaoBase = 0;
        p.recuperacaoPerda = 0;
        p.erroTimer = 0;
        p.erroCooldown = 600 + Math.floor(Math.random() * 1200);
    });
    const jogador = pilotoJogador();
    progressoJogador = jogador.progresso;
    targetCurve = curvaNoProgresso(PISTAS[pistaAtual], progressoJogador + 1600);
    roadCurve = curvaNoProgresso(PISTAS[pistaAtual], progressoJogador);
    // Posição da grade já levando em conta a curva do trecho
    // da largada: sem isso, numa pista cuja largada fica em
    // curva (como o Porto do Farol), o jogador aparecia fora
    // da pista na contagem e pulava para dentro ao começar.
    playerX = (jogador.lane * MEIA_PISTA_JOGADOR +
        1.382 * roadCurve) / 1.226;
    avisoTexto = "";
    contagemLargada = 180;        // 3 segundos de contagem
    telaAtual = "corrida";
    mostrarTela(null);
}

function reiniciarSessao() {
    playerX = 0;
    speed = 0;
    roadCurve = 0;
    targetCurve = 0;
    curveTimer = 0;
    mountainOffset = 0;
    touchingEdge = false;
    wasTouchingEdge = false;
    edgeRecovery = false;
    jogadorNoVacuo = false;
    tempoDirecaoCurva = 0;
    derrapouNestaSegurada = false;
    pararSomDerrapagem();
    progressoJogador = 0;
    tempoSessao = 0;
    voltaAtual = 1;
    inicioVolta = 0;
    melhorVolta = 0;
    ultimaVolta = 0;
    sessaoTerminada = false;
    cameraNaChegada = false;
    progressoCamera = 0;
    playerXCamera = 0;
    roadCurveCamera = 0;
    contagemLargada = 0;
    pausado = false;
    targetCurve = curvaNoProgresso(PISTAS[pistaAtual], 1600);
    roadCurve = curvaNoProgresso(PISTAS[pistaAtual], 0);
    // Começa no meio da pista mesmo se a largada fica em
    // curva: a faixa zero leva em conta a curva do trecho.
    // Na corrida, comecarCorrida troca pela faixa da grade.
    playerX = (1.382 * roadCurve) / 1.226;
    document.getElementById('botao-pausar').textContent = "Pausar";
    atualizarPainel();
}

// Posição do jogador na corrida: quem já terminou fica na frente
// pela ordem de chegada; os outros, pela distância percorrida.
function posicaoJogador() {
    if (telaAtual !== "corrida") return 0;
    const jogador = pilotoJogador();
    let posicao = 1;
    pilotos.forEach(p => {
        if (p.jogador) return;
        if (p.terminou && (!jogador.terminou ||
            p.tempoChegada < jogador.tempoChegada)) posicao++;
        else if (!p.terminou && !jogador.terminou &&
            p.progresso > progressoJogador) posicao++;
    });
    return posicao;
}

function classificacaoCorrida() {
    const total = PISTAS[pistaAtual].volta * voltasCorrida;
    return pilotos.slice().sort((a, b) => {
        const pa = a.jogador ? progressoJogador : a.progresso;
        const pb = b.jogador ? progressoJogador : b.progresso;
        // Quem terminou primeiro fica na frente; quem não terminou
        // é classificado pela distância, como na corrida de verdade.
        const ta = a.tempoChegada || (tempoSessao + Math.max(0, total - pa) / Math.max(1, a.ritmo || 17));
        const tb = b.tempoChegada || (tempoSessao + Math.max(0, total - pb) / Math.max(1, b.ritmo || 17));
        return ta - tb;
    });
}

function terminarCorrida() {
    sessaoTerminada = true;
    const classificacao = classificacaoCorrida();
    const jogador = pilotoJogador();
    const posicao = classificacao.indexOf(jogador) + 1;
    const pontosJogador = PONTOS[posicao - 1] || 0;

    let texto = jogador.nome + " terminou em " + posicao + "º";
    if (modoJogo === "campeonato") {
        // Soma os pontos de todo mundo e avança para a próxima pista.
        classificacao.forEach((p, i) => {
            const pontos = PONTOS[i] || 0;
            campeonato.pontos[p.id] = (campeonato.pontos[p.id] || 0) + pontos;
        });
        campeonato.resultados[pistaAtual] = posicao;
        campeonato.proximaPista = pistaAtual + 1;
        salvarCampeonato();
        texto += pontosJogador > 0
            ? " e somou " + pontosJogador + " pontos no campeonato."
            : " e não pontuou nesta pista.";
    } else {
        texto += pontosJogador > 0
            ? " — valeria " + pontosJogador + " pontos no campeonato."
            : ".";
    }
    texto += " Melhor volta: " + formatarTempo(melhorVolta) + ".";

    telaAtual = "resultado";
    document.getElementById('titulo-resultado').textContent =
        PISTAS[pistaAtual].nome + " — resultado";
    document.getElementById('texto-resultado').textContent = texto;
    const itensResultado = classificacao.map((p, i) => ({
        posicao: i + 1,
        piloto: p,
        valor: (PONTOS[i] || 0) + " pts"
    }));
    preencherPodio('podio-corrida', itensResultado);
    preencherLista('lista-resultado', itensResultado);

    const botaoProxima = document.getElementById('botao-proxima-pista');
    const botaoVoltarMenu = document.getElementById('botao-voltar-menu');
    if (modoJogo === "campeonato" && campeonatoTerminado()) {
        botaoProxima.textContent = "Ver o campeão";
    } else {
        // Começar outra corrida passa pelo menu principal, para
        // dar tempo de alterar as escolhas antes de largar.
        botaoProxima.textContent = "Começar nova corrida";
    }
    // O botão de voltar ao menu principal fica sempre visível
    // no resultado, além do botão de começar nova corrida.
    botaoVoltarMenu.classList.remove('oculto');
    botaoProxima.classList.remove('oculto');
    mostrarTela('tela-resultado');
    atualizarMenu();
}

// --- PÓDIO E FOGOS ---
// No fim de cada corrida, os três primeiros carros aparecem no
// pódio com o nome de cada piloto. No fim do último circuito,
// o pódio é o do campeonato e os fogos ficam no fundo da tela.
function preencherPodio(id, itens) {
    const podio = document.getElementById(id);
    const tresPrimeiros = itens.slice(0, 3);
    podio.innerHTML = "";
    podio.classList.toggle('oculto', tresPrimeiros.length === 0);
    if (tresPrimeiros.length === 0) return;

    const medalhas = ["🥇", "🥈", "🥉"];
    // Na tela o segundo fica à esquerda, o vencedor no meio e
    // mais alto, e o terceiro à direita, como pódio de verdade.
    [1, 0, 2].forEach(indice => {
        const item = tresPrimeiros[indice];
        if (!item) return;
        const posicao = indice + 1;

        const lugar = document.createElement('div');
        lugar.className = 'lugar-podio posicao-' + posicao +
            (item.piloto.jogador ? ' jogador' : '');

        const medalha = document.createElement('span');
        medalha.className = 'medalha-podio';
        medalha.textContent = medalhas[indice];

        const desenho = document.createElement('canvas');
        desenho.className = 'carro-podio';
        desenho.width = 120;
        desenho.height = 70;
        desenho.setAttribute('aria-label', item.piloto.nomeModelo);
        const contexto = desenho.getContext('2d');
        contexto.translate(60, 40);
        drawLuxuryCarShape(contexto, 1.45, item.piloto.cor, false, false);

        const nome = document.createElement('span');
        nome.className = 'nome-podio';
        nome.textContent = item.piloto.nome;

        const detalhe = document.createElement('span');
        detalhe.className = 'detalhe-podio';
        detalhe.textContent = item.piloto.nomeModelo + " • " + item.valor;

        const base = document.createElement('div');
        base.className = 'base-podio';
        base.textContent = posicao + "º";

        lugar.appendChild(medalha);
        lugar.appendChild(desenho);
        lugar.appendChild(nome);
        lugar.appendChild(detalhe);
        lugar.appendChild(base);
        podio.appendChild(lugar);
    });
}

let fogosAnimacao = 0;
let fogosParticulas = [];
let fogosUltimoEstouro = 0;
let fogosUltimoQuadro = 0;
let fogosTimersSom = [];

// Som de um fogo de artifício estourando: o estrondo grave
// da explosão e os estalinhos caindo depois, feito na hora
// pelo próprio jogo, sem arquivo de áudio.
function tocarSomFogo() {
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
    }
    if (audioCtx.state !== 'running') return;
    const agora = audioCtx.currentTime;

    // Estrondo: ruído curto com o filtro fechando rápido.
    const duracao = 0.75;
    const buffer = audioCtx.createBuffer(
        1, audioCtx.sampleRate * duracao, audioCtx.sampleRate);
    const dados = buffer.getChannelData(0);
    for (let i = 0; i < dados.length; i++) {
        dados[i] = (Math.random() * 2 - 1) *
            Math.pow(1 - i / dados.length, 1.6);
    }
    const explosao = audioCtx.createBufferSource();
    const filtro = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    explosao.buffer = buffer;
    filtro.type = 'lowpass';
    filtro.frequency.setValueAtTime(1900, agora);
    filtro.frequency.exponentialRampToValueAtTime(130, agora + 0.55);
    gain.gain.setValueAtTime(0.20, agora);
    gain.gain.exponentialRampToValueAtTime(0.001, agora + duracao);
    explosao.connect(filtro);
    filtro.connect(gain);
    gain.connect(audioCtx.destination);
    explosao.start();

    // O baque grave por baixo do estrondo.
    const baque = audioCtx.createOscillator();
    const gainBaque = audioCtx.createGain();
    baque.type = 'sine';
    baque.frequency.setValueAtTime(95, agora);
    baque.frequency.exponentialRampToValueAtTime(36, agora + 0.45);
    gainBaque.gain.setValueAtTime(0.16, agora);
    gainBaque.gain.exponentialRampToValueAtTime(0.001, agora + 0.5);
    baque.connect(gainBaque);
    gainBaque.connect(audioCtx.destination);
    baque.start();
    baque.stop(agora + 0.55);

    // Estalinhos das faíscas caindo, depois do estrondo.
    for (let i = 0; i < 7; i++) {
        const inicio = agora + 0.18 + Math.random() * 0.65;
        const estalo = audioCtx.createBufferSource();
        const filtroEstalo = audioCtx.createBiquadFilter();
        const gainEstalo = audioCtx.createGain();
        estalo.buffer = buffer;
        filtroEstalo.type = 'highpass';
        filtroEstalo.frequency.value = 2600;
        gainEstalo.gain.setValueAtTime(0.035, inicio);
        gainEstalo.gain.exponentialRampToValueAtTime(
            0.001, inicio + 0.045);
        estalo.connect(filtroEstalo);
        filtroEstalo.connect(gainEstalo);
        gainEstalo.connect(audioCtx.destination);
        estalo.start(inicio, Math.random() * 0.3, 0.06);
    }
}

function pararFogos() {
    if (fogosAnimacao) cancelAnimationFrame(fogosAnimacao);
    fogosAnimacao = 0;
    fogosTimersSom.forEach(timer => clearTimeout(timer));
    fogosTimersSom = [];
    fogosParticulas = [];
    const canvasFogos = document.getElementById('fogos-campeonato');
    if (canvasFogos) canvasFogos.classList.add('oculto');
}

function estourarFogo(largura, altura, comSom) {
    if (comSom !== false) tocarSomFogo();
    const cores = ["#ffd94d", "#ffffff", "#5ee06e", "#ff5a5a", "#6ec6ff"];
    const centroX = largura * (0.16 + Math.random() * 0.68);
    const centroY = altura * (0.08 + Math.random() * 0.46);
    const cor = cores[Math.floor(Math.random() * cores.length)];
    const quantidade = 34;
    for (let i = 0; i < quantidade; i++) {
        const angulo = (Math.PI * 2 * i) / quantidade;
        const forca = 0.55 + Math.random() * 1.15;
        const distancia = 8 + Math.random() * 34;
        fogosParticulas.push({
            x: centroX + Math.cos(angulo) * distancia,
            y: centroY + Math.sin(angulo) * distancia,
            vx: Math.cos(angulo) * forca,
            vy: Math.sin(angulo) * forca,
            vida: 1,
            cor: cor
        });
    }
    // Mantém o efeito leve mesmo num aparelho mais fraco.
    if (fogosParticulas.length > 150) {
        fogosParticulas.splice(0, fogosParticulas.length - 150);
    }
}

function desenharFogos(agora) {
    const canvasFogos = document.getElementById('fogos-campeonato');
    const tela = document.getElementById('tela-tabela');
    if (!canvasFogos || tela.classList.contains('oculto') ||
        !campeonatoTerminado()) {
        pararFogos();
        return;
    }

    const contexto = canvasFogos.getContext('2d');
    const largura = canvasFogos.width;
    const altura = canvasFogos.height;
    const passo = Math.min(2, Math.max(0.4,
        (agora - fogosUltimoQuadro) / 16.7 || 1));
    fogosUltimoQuadro = agora;
    if (agora - fogosUltimoEstouro > 560) {
        estourarFogo(largura, altura);
        fogosUltimoEstouro = agora;
    }

    contexto.clearRect(0, 0, largura, altura);
    fogosParticulas = fogosParticulas.filter(particula => {
        particula.x += particula.vx * passo;
        particula.y += particula.vy * passo;
        particula.vy += 0.018 * passo;
        particula.vx *= 0.992;
        particula.vida -= 0.009 * passo;
        if (particula.vida <= 0) return false;
        contexto.globalAlpha = Math.max(0, particula.vida);
        contexto.fillStyle = particula.cor;
        contexto.beginPath();
        contexto.arc(particula.x, particula.y, 2.4, 0, Math.PI * 2);
        contexto.fill();
        return true;
    });
    contexto.globalAlpha = 1;
    fogosAnimacao = requestAnimationFrame(desenharFogos);
}

function iniciarFogos() {
    const canvasFogos = document.getElementById('fogos-campeonato');
    if (!canvasFogos || !campeonatoTerminado()) {
        pararFogos();
        return;
    }
    const largura = Math.max(280, canvasFogos.clientWidth || 360);
    canvasFogos.width = Math.round(largura);
    canvasFogos.height = 430;
    canvasFogos.classList.remove('oculto');
    fogosParticulas = [];
    fogosUltimoEstouro = 0;
    fogosUltimoQuadro = 0;

    // Quem prefere menos movimento vê os fogos parados no fundo.
    if (window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const contexto = canvasFogos.getContext('2d');
        contexto.clearRect(0, 0, canvasFogos.width, canvasFogos.height);
        for (let i = 0; i < 4; i++) {
            estourarFogo(canvasFogos.width, canvasFogos.height, false);
        }
        // Mesmo com os fogos parados, a comemoração tem som:
        // alguns estouros espaçados ao abrir o pódio.
        for (let i = 0; i < 4; i++) {
            fogosTimersSom.push(setTimeout(tocarSomFogo, i * 560));
        }
        fogosParticulas.forEach(particula => {
            contexto.globalAlpha = 0.85;
            contexto.fillStyle = particula.cor;
            contexto.beginPath();
            contexto.arc(particula.x, particula.y, 2.4, 0, Math.PI * 2);
            contexto.fill();
        });
        contexto.globalAlpha = 1;
        fogosParticulas = [];
        return;
    }

    for (let i = 0; i < 3; i++) {
        estourarFogo(canvasFogos.width, canvasFogos.height, i === 0);
        if (i > 0) {
            fogosTimersSom.push(setTimeout(tocarSomFogo, i * 280));
        }
    }
    fogosUltimoEstouro = performance.now();
    if (fogosAnimacao) cancelAnimationFrame(fogosAnimacao);
    fogosAnimacao = requestAnimationFrame(desenharFogos);
}

// --- TABELA DO CAMPEONATO ---
function classificacaoCampeonato() {
    if (!campeonato) return [];
    const base = montarPilotos(campeonato.modelo);
    // Os nomes do computador são os mesmos da montagem; os pontos
    // guardados são por carro (id), então a tabela continua certa
    // mesmo fechando e abrindo o jogo.
    return base
        .map(p => ({ piloto: p, pontos: campeonato.pontos[p.id] || 0 }))
        .sort((a, b) => b.pontos - a.pontos);
}

function mostrarTabela() {
    telaAtual = "tabela";
    const titulo = document.getElementById('titulo-tabela');
    const texto = document.getElementById('texto-tabela');
    const botaoContinuar = document.getElementById('botao-continuar-campeonato');

    if (!campeonato) {
        titulo.textContent = "Campeonato";
        texto.textContent = "Nenhum campeonato começado ainda. " +
            "São 8 pistas, com pontos em cada uma — quem somar mais é o campeão.";
        preencherPodio('podio-campeonato', []);
        preencherLista('lista-tabela', []);
        botaoContinuar.classList.add('oculto');
    } else if (campeonatoTerminado()) {
        const classificacao = classificacaoCampeonato();
        const campeao = classificacao[0].piloto;
        titulo.textContent = "🏆 Campeão: " + campeao.nome;
        texto.textContent = campeao.jogador
            ? campeao.nome + " venceu o campeonato com o " +
              campeao.nomeModelo + "! " +
              classificacao[0].pontos + " pontos nas 8 pistas."
            : campeao.nome + " (" + campeao.nomeModelo + ") venceu o campeonato com " +
              classificacao[0].pontos + " pontos.";
        const itensCampeonato = classificacao.map((item, i) => ({
            posicao: i + 1,
            piloto: item.piloto,
            valor: item.pontos + " pts"
        }));
        preencherPodio('podio-campeonato', itensCampeonato);
        preencherLista('lista-tabela', itensCampeonato);
        botaoContinuar.classList.add('oculto');
    } else {
        const feitas = campeonato.proximaPista;
        titulo.textContent = "Campeonato — " + feitas + " de " + PISTAS.length + " pistas";
        texto.textContent = "Próxima pista: " + PISTAS[campeonato.proximaPista].nome +
            ". Todos os 24 pontuam em cada corrida.";
        preencherPodio('podio-campeonato', []);
        preencherLista('lista-tabela', classificacaoCampeonato().map((item, i) => ({
            posicao: i + 1,
            piloto: item.piloto,
            valor: item.pontos + " pts"
        })));
        botaoContinuar.textContent =
            "Menu — continuar: " + PISTAS[campeonato.proximaPista].nome;
        botaoContinuar.classList.remove('oculto');
    }
    mostrarTela('tela-tabela');
    if (campeonatoTerminado()) iniciarFogos();
    else pararFogos();
}

function novoCampeonato() {
    campeonato = {
        modelo: modeloJogador,
        pontos: {},
        resultados: {},
        proximaPista: 0
    };
    salvarCampeonato();
    modoJogo = "campeonato";
    pistaAtual = 0;
    comecarQualify();
}

function continuarCampeonato() {
    if (!campeonatoEmAndamento()) return;
    modoJogo = "campeonato";
    modeloJogador = campeonato.modelo;
    pistaAtual = campeonato.proximaPista;
    comecarQualify();
}



// --- ANDAMENTO DO JOGO (passos fixos de 1/60s, igual ao Enduro) ---
const PASSO_MS = 1000 / 60;
let ultimoQuadroMs = null;
let acumuladorMs = 0;

function update(agoraMs) {
    requestAnimationFrame(update);
    if (pausado) { ultimoQuadroMs = null; acumuladorMs = 0; return; }
    if (typeof agoraMs !== 'number') return;
    if (ultimoQuadroMs === null) ultimoQuadroMs = agoraMs;
    let dtMs = agoraMs - ultimoQuadroMs;
    ultimoQuadroMs = agoraMs;
    if (dtMs < 0) dtMs = 0;
    if (dtMs > 250) dtMs = 250;
    acumuladorMs += dtMs;
    let passos = 0;
    while (acumuladorMs >= PASSO_MS && passos < 5) {
        acumuladorMs -= PASSO_MS;
        passos++;
        passoJogo(acumuladorMs < PASSO_MS);
    }
    if (passos >= 5 && acumuladorMs >= PASSO_MS) acumuladorMs = 0;
}

function passoJogo(desenharQuadro) {
    gameTick++;
    const emSessao = (telaAtual === "qualify" || telaAtual === "corrida");
    if (emSessao && !sessaoTerminada) {
        if (contagemLargada > 0) {
            contagemLargada--;
            if (contagemLargada === 0) mostrarAviso("VAI!");
        } else {
            tempoSessao++;
            andarJogador();
            if (telaAtual === "corrida") {
                andarComputador();
                separarCarros();
            }
            conferirVoltas();
            if (gameTick % 4 === 0) playEngineSound();
        }
        atualizarPainel();
    }
    if (desenharQuadro) desenhar();
}

// Carro do jogador: mesma direção e freio do Mini Enduro.
// Tocar na lateral tira velocidade numa punição entre a leve
// da v1.4 e a do Enduro. Batendo atrás de outro carro, ele
// fica atrás: não empurra nem atravessa o da frente para
// ganhar a posição; segura atrás até abrir ao lado.
function andarJogador() {
    const pista = PISTAS[pistaAtual];
    const piloto = pilotoJogador();

    // Depois que o jogador passa pela chegada, o carro dele
    // continua indo embora pela pista, na mesma faixa em que
    // cruzou a linha. Quem para é só a câmera, na faixa
    // quadriculada: os outros carros vêm, cruzam a linha e
    // vão embora também, até todos os 24 passarem. O ritmo
    // dele alivia só um fio, sem parar no meio da pista.
    if (piloto && piloto.terminou) {
        pararSomDerrapagem();
        if (speed > 15) speed = Math.max(speed - 0.01, 15);
        progressoJogador += speed;
        piloto.progresso = progressoJogador;
        piloto.lane = laneJogador();
        jogadorNoVacuo = false;
        return;
    }

    // A curva ficou um pouco mais difícil na v1.7: a força de
    // cada pista subiu uns 10% e ela joga o carro um fio mais
    // para o lado, sem voltar ao ponto de não dar para segurar.
    playerX -= (roadCurve * 0.0215) * (speed / VELOCIDADE_MAXIMA);
    if (keys.ArrowLeft) playerX -= 1.9;
    if (keys.ArrowRight) playerX += 1.9;

    // Derrapagem: na curva, segurar a direção por mais de
    // 1 segundo e meio tira uns 3 pontos de velocidade, uma
    // vez por segurada, sem aviso na tela. O som da
    // derrapagem continua até soltar o botão de direção.
    // Soltou a direção (ou a curva acabou), o som para e a
    // próxima segurada conta de novo. A retomada do que
    // perdeu leva 3 segundos.
    const segurandoDirecao = keys.ArrowLeft !== keys.ArrowRight;
    if (segurandoDirecao && Math.abs(roadCurve) >= CURVA_DERRAPAGEM &&
        speed > 5) {
        tempoDirecaoCurva++;
        if (tempoDirecaoCurva > TEMPO_DIRECAO_CURVA) {
            if (!derrapouNestaSegurada) {
                speed = Math.max(0, speed - PERDA_DERRAPAGEM);
                iniciarRecuperacao(piloto, speed,
                    PERDA_DERRAPAGEM,
                    TEMPO_RECUPERACAO_DERRAPAGEM);
                derrapouNestaSegurada = true;
            }
            iniciarSomDerrapagem();
        }
    } else {
        tempoDirecaoCurva = 0;
        derrapouNestaSegurada = false;
        pararSomDerrapagem();
    }

    // Limite onde o pneu encosta na faixa lateral, com a pista
    // para 6 carros: meia-largura de 171,6px na base do carro.
    const limite = LIMITE_LATERAL;
    // Conversão para a faixa medida na base do carro
    // (y = 455,7): centro e alcance no mesmo eixo da pista
    // desenhada nessa altura, também nas curvas.
    const centro = (1.382 * roadCurve) / 1.226;
    const alcance = (limite * MEIA_PISTA_JOGADOR) / 1.226;
    // A lateral impede sair da pista. O toque nela tira uns
    // 3 pontos de velocidade, uma vez por toque, e a retomada
    // do que perdeu leva 5 segundos.
    let tocandoLateral = false;
    if (playerX > centro + alcance) {
        playerX = centro + alcance;
        tocandoLateral = true;
    }
    if (playerX < centro - alcance) {
        playerX = centro - alcance;
        tocandoLateral = true;
    }

    // Contato de lado: encostando num carro ao lado, o
    // jogador é empurrado de volta para o espaço dele, sem
    // entrar por cima do outro ao fechar a ultrapassagem.
    if (telaAtual === "corrida") {
        pilotos.forEach(outro => {
            if (outro.jogador) return;
            const distancia = distanciaNaPista(pista,
                outro.progresso, progressoJogador);
            const laneAtual = laneJogador();
            const diferenca = laneAtual - outro.lane;
            if (Math.abs(distancia) < 290 &&
                Math.abs(diferenca) < 0.36) {
                const lado = diferenca === 0
                    ? (laneAtual >= 0 ? 1 : -1)
                    : Math.sign(diferenca);
                const alvo = Math.max(-LIMITE_LATERAL,
                    Math.min(LIMITE_LATERAL,
                        outro.lane + lado * 0.36));
                const correcao = Math.max(-0.02,
                    Math.min(0.02, alvo - laneAtual));
                playerX += correcao *
                    MEIA_PISTA_JOGADOR / 1.226;
            }
        });
    }

    // Vácuo: colado atrás de outro carro, na mesma faixa, o
    // jogador ganha um empurrãozinho para tentar passar. Vale
    // só na corrida e só enquanto estiver atrás dele.
    jogadorNoVacuo = false;
    if (telaAtual === "corrida" && speed > 12) {
        const laneAtual = laneJogador();
        jogadorNoVacuo = pilotos.some(p => {
            if (p.jogador) return false;
            const distancia = distanciaNaPista(pista, p.progresso, progressoJogador);
            return distancia > 150 && distancia < 900 &&
                Math.abs(p.lane - laneAtual) < 0.24;
        });
    }

    // Toque novo na lateral: perde uns 3 pontos na hora.
    // Continuar encostado não perde de novo nem retoma; só
    // depois de sair é que os 5 segundos de retomada andam.
    if (tocandoLateral && !wasTouchingEdge && speed > 5) {
        speed = Math.max(0, speed - PERDA_LATERAL);
        iniciarRecuperacao(piloto, speed, PERDA_LATERAL,
            TEMPO_RECUPERACAO_LATERAL);
    }
    wasTouchingEdge = tocandoLateral;
    touchingEdge = tocandoLateral;

    const freando = keys.ArrowDown;
    if (freando) {
        speed = Math.max(speed - 0.15, 0);
        tetoRecuperacao(piloto, !tocandoLateral);
    } else if (tocandoLateral) {
        const tetoLateral = (piloto && piloto.recuperacaoTimer)
            ? piloto.recuperacaoBase : 9;
        const accel = (speed < 5) ? 0.02 : 0.06;
        speed = Math.min(speed + accel, tetoLateral);
    } else {
        const accel = ((speed < 5) ? 0.02 : 0.06) +
            (jogadorNoVacuo ? 0.03 : 0);
        const maxima = Math.min(
            VELOCIDADE_MAXIMA + (jogadorNoVacuo ? 0.45 : 0),
            tetoRecuperacao(piloto, true));
        speed = Math.min(speed + accel, maxima);
    }

    // Curvas da pista: acompanham o desenho do circuito no
    // minimapa. O alvo é a curva um pouco à frente do carro,
    // para ela abrir e fechar no mesmo lugar em toda volta.
    targetCurve = curvaNoProgresso(pista, progressoJogador + 1600);
    roadCurve += (targetCurve - roadCurve) * 0.018;
    mountainOffset -= roadCurve * 0.008 * (Math.max(speed, 0) / VELOCIDADE_MAXIMA);

    // Batida atrás de outro carro: o jogador segura atrás
    // dele, sem empurrar e sem atravessar para ganhar a
    // posição. A folga de contato acompanha a separação
    // física dos carros: na mesma faixa ela é comprida,
    // como uma frente mais longa, e vai diminuindo conforme
    // ele abre para o lado. Só passa com espaço ao lado,
    // sem o desenho de um carro cobrir o outro.
    let avancoJogador = speed;
    if (telaAtual === "corrida") {
        const laneAtual = laneJogador();
        let carroFrente = null;
        let menorMargem = Infinity;
        let menorDistancia = 0;
        let menorFolga = 0;
        pilotos.forEach(outro => {
            if (outro.jogador) return;
            const distancia = distanciaNaPista(pista, outro.progresso, progressoJogador);
            const folga = distanciaMinimaCarros(
                Math.abs(outro.lane - laneAtual));
            if (distancia > 0 && folga > 0 &&
                distancia < folga + 320 &&
                distancia - folga < menorMargem) {
                menorMargem = distancia - folga;
                menorDistancia = distancia;
                menorFolga = folga;
                carroFrente = outro;
            }
        });
        if (carroFrente) {
            const velocidadeAntes = speed;
            const margemBatida = menorDistancia - menorFolga;
            // O teto só segura bem perto do encostar: antes ele
            // freava o carro aos poucos de longe e a batida
            // nunca chegava, então não se sentia perda nenhuma.
            const tetoBatida = carroFrente.velocidade +
                Math.max(0, margemBatida) / 12;
            speed = Math.min(speed, tetoBatida);
            // Batida de verdade: encostou atrás do outro carro.
            // Quem bate perde 5 pontos de velocidade, uma vez
            // por encostada (continuar atrás dele não perde de
            // novo; só perde outra vez se afastar e encostar
            // outra vez), e o carro da frente não é empurrado.
            if (piloto && margemBatida > 30) {
                piloto.encostadoAtras = false;
            }
            if (piloto && margemBatida <= 6 && velocidadeAntes > 5 &&
                (!piloto.encostadoAtras ||
                 velocidadeAntes > carroFrente.velocidade + 0.2)) {
                speed = Math.max(0,
                    Math.min(speed, carroFrente.velocidade) -
                    PERDA_BATIDA);
                iniciarRecuperacao(piloto, speed, PERDA_BATIDA,
                    TEMPO_RECUPERACAO_BATIDA);
                piloto.encostadoAtras = true;
                // Quem foi batido não perde velocidade por
                // causa da batida: por 3 segundos a caixa e a
                // separação não freiam o carro da frente por
                // causa do jogador que bateu nele.
                carroFrente.protegidoDe = piloto.id;
                carroFrente.protegidoTimer = 180;
            }
            avancoJogador = Math.min(speed,
                Math.max(0, menorDistancia - menorFolga) +
                Math.min(speed, carroFrente.velocidade));
            if (menorDistancia <= menorFolga) {
                avancoJogador = Math.min(speed, carroFrente.velocidade);
            }
        }
    }

    if (piloto && telaAtual === "corrida" &&
        !pilotos.some(outro => !outro.jogador &&
            distanciaNaPista(pista, outro.progresso,
                progressoJogador) > 0 &&
            distanciaNaPista(pista, outro.progresso,
                progressoJogador) < 390)) {
        piloto.encostadoAtras = false;
    }
    progressoJogador += avancoJogador;
    const jogador = pilotoJogador();
    if (jogador) {
        jogador.progresso = progressoJogador;
        jogador.lane = laneJogador();
    }
}

function laneJogador() {
    // Faixa medida na base do carro, no eixo da pista
    // desenhada nessa altura (ver MEIA_PISTA_JOGADOR).
    return (1.226 * playerX - 1.382 * roadCurve) / MEIA_PISTA_JOGADOR;
}

// Eixo da pista numa altura da tela: a mesma conta para
// asfalto, postes, faixa de chegada e carros, para nada
// sair do eixo nas curvas. p = 0 no horizonte e cresce
// conforme desce a tela (p = 1 na altura do jogador).
function centroPista(p, playerXBase, roadCurveBase) {
    return (200 - playerXBase * 0.05) +
        (roadCurveBase * p * p) - (playerXBase * p);
}

function larguraPista(p) {
    return 14 + p * LARGURA_PISTA;
}

// Caixa invisível na frente de cada carro, maior que a de
// 3mm do Enduro, aumentada nas v1.10 e v1.23 e diminuída um
// pouco na v1.29 para os carros não parecerem compridos
// demais: quem vem atrás enxerga o carro da frente, abre
// para ultrapassar e, se não der para abrir, segura o ritmo
// mantendo uma distância confortável, sem colar. Vale para
// todos, inclusive atrás do jogador, também depois que ele
// cruza a chegada.
const CAIXA_FRENTE = 760;       // folga que se procura manter
const CAIXA_ALCANCE = 1320;     // onde começa a enxergar/abrir
const CAIXA_LATERAL = 0.37;     // largura da caixa, em faixas
const CAIXA_DESVIO = 0.48;      // quanto abre para passar ao lado

// Separação física entre os carros, para nenhum passar por
// cima do outro nem no desenho nem na conta: na mesma faixa
// os centros ficam a pelo menos 270 de distância, um espaço
// de batida traseira onde os desenhos só encostam sem
// parecer bater num fantasma nem o carro parecer comprido
// demais. A folga diminui em curva conforme o carro de
// trás abre para o lado, até zerar com 0,34 de faixa de
// separação lateral, quando já dá para passar ao lado.
const CARRO_COMPRIMENTO = 270;
const CARRO_LARGURA = 0.34;

function distanciaMinimaCarros(separacaoLateral) {
    if (separacaoLateral >= CARRO_LARGURA) return 0;
    const razao = separacaoLateral / CARRO_LARGURA;
    return CARRO_COMPRIMENTO * Math.sqrt(1 - razao * razao);
}

// Depois que todos andaram, confere par por par: quem ficou
// perto demais do carro da frente segura atrás dele, na
// folga da separação física, e quem está ao lado perto
// demais abre um fio para o lado. Vale entre adversários e
// atrás do jogador, também depois da chegada. O jogador
// atrás de um adversário é segurado na batida, em
// andarJogador, com a mesma folga.
function separarCarros() {
    const pista = PISTAS[pistaAtual];
    for (let repeticao = 0; repeticao < 2; repeticao++) {
        pilotos.forEach(p => {
            if (p.jogador) return;
            pilotos.forEach(outro => {
                if (outro === p) return;
                const progressoOutro = outro.jogador
                    ? progressoJogador : outro.progresso;
                const laneOutro = outro.jogador
                    ? laneJogador() : outro.lane;
                const distancia = distanciaNaPista(pista,
                    progressoOutro, p.progresso);
                let diferencaLane = p.lane - laneOutro;
                // Ao lado e perto demais: abre um fio para o
                // lado livre, sem sair da pista. Só quando os
                // carros estão de fato lado a lado: na grade,
                // quem está na mesma faixa fica a 480 de
                // distância e não pode ser empurrado de lado,
                // senão o pelotão pula se espalhando no VAI.
                if (Math.abs(distancia) < 290 &&
                    Math.abs(diferencaLane) < CARRO_LARGURA) {
                    const lado = diferencaLane === 0
                        ? (p.id % 2 === 0 ? 1 : -1)
                        : Math.sign(diferencaLane);
                    const empurrao = Math.min(0.016,
                        (0.36 - Math.abs(diferencaLane)) * 0.3);
                    p.lane = Math.max(-LIMITE_LATERAL,
                        Math.min(LIMITE_LATERAL,
                            p.lane + lado * empurrao));
                    diferencaLane = p.lane - laneOutro;
                }
                // Atrás e dentro da folga: segura atrás, sem
                // entrar no espaço do carro da frente.
                const minima = distanciaMinimaCarros(
                    Math.abs(diferencaLane));
                if (distancia > 0 && distancia < minima) {
                    p.progresso -= (minima - distancia);
                    const velocidadeOutro = outro.jogador
                        ? speed : outro.velocidade;
                    // Quem foi batido e acabou atrás de quem
                    // bateu não perde de novo por isso.
                    const protegido = p.protegidoTimer > 0 &&
                        p.protegidoDe === outro.id;
                    if (protegido) {
                        // Sem perda nem teto por causa de quem
                        // bateu nele; só a separação física vale.
                    } else if (!p.encostadoAtras && p.velocidade > 5 &&
                        p.velocidade > velocidadeOutro + 0.2) {
                        // Mesma batida do jogador: quem vem atrás
                        // e encosta mais rápido perde 5
                        // pontos, uma vez por encostada. O carro
                        // da frente não perde nada.
                        p.velocidade = Math.max(0,
                            Math.min(p.velocidade, velocidadeOutro) -
                            PERDA_BATIDA);
                        iniciarRecuperacao(p, p.velocidade, PERDA_BATIDA,
                            TEMPO_RECUPERACAO_BATIDA);
                        p.encostadoAtras = true;
                        if (!outro.jogador) {
                            outro.protegidoDe = p.id;
                            outro.protegidoTimer = 180;
                        }
                    } else {
                        p.velocidade = Math.min(p.velocidade,
                            velocidadeOutro);
                    }
                }
            });
        });
    }
}

// Carros do computador: cada um anda no seu ritmo, muda de faixa
// para ultrapassar quem está na frente e respeita a caixa de
// espaço na frente do outro carro, como no Enduro. Ninguém
// persegue o jogador: o ritmo é do piloto, não da posição dele.
function andarComputador() {
    const pista = PISTAS[pistaAtual];
    const total = pista.volta * voltasCorrida;

    pilotos.forEach(p => {
        if (p.jogador) return;
        if (p.protegidoTimer > 0) p.protegidoTimer--;
        // Quem já passou pela chegada continua andando, sem
        // sumir da tela, até todos os 24 cruzarem a linha.

        // Cada adversário sente a curva do trecho onde ele
        // está no desenho do circuito, igual ao jogador sente
        // a do trecho dele.
        const curvaPiloto = curvaNoProgresso(pista, p.progresso);

        // Aceleração da largada e ritmo de corrida, com uma
        // variação leve ao longo da volta.
        const variacao = Math.sin(p.progresso / p.frequenciaRitmo +
            p.faseRitmo) * p.variacaoRitmo;
        let alvo = p.ritmo + variacao;
        // Na curva forte cada um tira o pé do seu jeito, como o
        // jogador precisa fazer para segurar o carro: quanto
        // mais fechada, menor a velocidade que a direção vence
        // contra o empurrão. O conservador alivia antes; o
        // agressivo tenta manter um pouco mais e se expõe.
        const limiteCurva = 1780 / Math.max(1, Math.abs(curvaPiloto)) *
            (0.96 + p.agressividade * 0.12);
        alvo = Math.min(alvo, limiteCurva);

        // Pressão perto do jogador, sem perseguir e sem bônus
        // de fuga: quem está logo na frente quase não ganha
        // nada (na v1.8 ganhava 0,30 e escapava), para a
        // ultrapassagem ser viável; quem vem logo atrás
        // aperta um pouco para continuar na briga. Longe
        // dele, vale só o ritmo próprio do piloto.
        const distanciaJogador = distanciaNaPista(pista, p.progresso, progressoJogador);
        if (Math.abs(roadCurve) < 45 && speed > 12) {
            if (distanciaJogador > 0 && distanciaJogador < 1800) {
                alvo += 0.08 * (1 - distanciaJogador / 1800);
            } else if (distanciaJogador < 0 && distanciaJogador > -1800) {
                alvo += 0.12 * (1 + distanciaJogador / 1800);
            }
        }

        // Carro logo à frente na mesma faixa: segura o ritmo e
        // abre para ultrapassar pelo lado com espaço.
        let frente = null;
        let menorDistancia = Infinity;
        pilotos.forEach(outro => {
            if (outro === p) return;
            const distancia = distanciaNaPista(pista,
                outro.jogador ? progressoJogador : outro.progresso, p.progresso);
            const laneOutro = outro.jogador ? laneJogador() : outro.lane;
            if (distancia > 0 && distancia < CAIXA_ALCANCE &&
                Math.abs(laneOutro - p.lane) < CAIXA_LATERAL && distancia < menorDistancia) {
                menorDistancia = distancia;
                frente = { piloto: outro, lane: laneOutro, distancia: distancia };
            }
        });

        p.disputando = false;
        p.noVacuo = false;
        if (frente) {
            const velocidadeFrente = frente.piloto.jogador ? speed : frente.piloto.velocidade;
            // Disputa de posição: se o ritmo dele é melhor que o
            // do carro da frente, ele não fica na fila — abre
            // para ultrapassar e ganha o vácuo enquanto estiver
            // colado atrás, na mesma faixa.
            const ritmoFrente = frente.piloto.jogador
                ? VELOCIDADE_MAXIMA : frente.piloto.ritmo;
            p.disputando = p.ritmo > ritmoFrente + 0.02 ||
                frente.piloto.jogador;
            p.noVacuo = menorDistancia > 150 && menorDistancia < 900 &&
                Math.abs(frente.lane - p.lane) < 0.20 && p.velocidade > 12;
            if (p.noVacuo) alvo += 0.45;
            if (p.disputando) {
                alvo += 0.22;
                // Quem abriu para passar mantém o embalo até
                // completar ao lado, sem ficar preso na fila.
                p.ultrapassandoTimer = 360;
                p.ultrapassagemAlvo = frente.piloto.id;
            }
            // Respeita a caixa: chegando nela, o ritmo iguala o
            // do carro da frente; dentro dela, segura um pouco
            // mais, para a folga voltar a abrir sem freada seca.
            // A caixa segura o ritmo perto do carro da frente,
            // sem frear muito abaixo dele: quem acabou de ser
            // passado encostado não pode perder velocidade só
            // porque o outro entrou na caixa dele. E quem foi
            // batido não é freado por causa de quem bateu.
            const tetoCaixa = Math.max(velocidadeFrente - 0.4,
                velocidadeFrente +
                (menorDistancia - CAIXA_FRENTE) / 80 +
                ((p.disputando || p.noVacuo) ? 0.65 : 0));
            if (!(p.protegidoTimer > 0 &&
                  p.protegidoDe === frente.piloto.id)) {
                alvo = Math.min(alvo, Math.max(tetoCaixa, 8));
            }
            // Abre para o lado livre, sem cruzar por cima do outro
            // e sem entrar na caixa de um terceiro carro.
            const lados = (p.lane >= frente.lane) ? [1, -1] : [-1, 1];
            let abriu = false;
            for (const lado of lados) {
                for (const desvio of [CAIXA_DESVIO, 0.68]) {
                    const destino = Math.max(-0.78, Math.min(0.78, frente.lane + lado * desvio));
                    if (Math.abs(destino - frente.lane) < CAIXA_LATERAL) continue;
                    const ocupado = pilotos.some(outro => {
                        if (outro === p || outro === frente.piloto) return false;
                        const distOutro = distanciaNaPista(pista,
                            outro.jogador ? progressoJogador : outro.progresso, p.progresso);
                        const laneOutro = outro.jogador ? laneJogador() : outro.lane;
                        return distOutro > -520 && distOutro < 620 &&
                            Math.abs(laneOutro - destino) < 0.36;
                    });
                    if (!ocupado) {
                        p.laneAlvo = destino;
                        abriu = true;
                        break;
                    }
                }
                if (abriu) break;
            }
        } else if (p.ultrapassandoTimer > 0) {
            const alvoPassagem = pilotos.find(outro =>
                outro.id === p.ultrapassagemAlvo);
            if (alvoPassagem) {
                const distanciaAlvo = distanciaNaPista(pista,
                    alvoPassagem.jogador ? progressoJogador : alvoPassagem.progresso,
                    p.progresso);
                const laneAlvo = alvoPassagem.jogador
                    ? laneJogador() : alvoPassagem.lane;
                if (distanciaAlvo > -260 && distanciaAlvo < 900 &&
                    Math.abs(laneAlvo - p.lane) >= 0.32) {
                    p.disputando = true;
                    alvo += 0.28;
                }
                if (distanciaAlvo <= -260) {
                    p.ultrapassandoTimer = 0;
                    p.ultrapassagemAlvo = -1;
                }
            }
            if (p.ultrapassandoTimer > 0) p.ultrapassandoTimer--;
        } else if (Math.random() < 0.002) {
            // De vez em quando escolhe outra faixa, como um piloto
            // procurando o melhor caminho.
            p.laneAlvo = (Math.random() - 0.5) * 1.5;
        }

        // Mesmo disputando e no vácuo, o adversário não chega
        // na máxima do jogador: o teto deles é 20,05, contra
        // 20,25 dele, para o fio a mais do jogador aparecer
        // na reta sem a corrida ficar fácil.
        alvo = Math.min(alvo, 20.05);

        // Erro humano de vez em quando, principalmente na curva
        // forte: por um instante o piloto corrige tarde e deixa
        // o carro abrir para fora, como acontece com o jogador.
        // Quem é mais preciso erra menos e por menos tempo; quem
        // é mais agressivo se expõe um pouco mais. Depois do
        // erro ele volta a corrigir e retoma como todo mundo.
        if (p.erroCooldown > 0) p.erroCooldown--;
        if (p.erroTimer > 0) {
            p.erroTimer--;
        } else if (p.erroCooldown <= 0 && p.velocidade > 14 &&
                   Math.abs(curvaPiloto) > 52) {
            const chanceErro = 0.00030 +
                (1 - p.precisao) * 0.00060 +
                p.agressividade * 0.00018;
            if (Math.random() < chanceErro) {
                p.erroTimer = Math.round(34 +
                    (1 - p.precisao) * 42 + Math.random() * 18);
                p.erroDirecao = curvaPiloto > 0 ? -1 : 1;
                p.erroCooldown = 900 + Math.floor(Math.random() * 1500);
            }
        }
        const errando = p.erroTimer > 0;

        // A curva joga o carro para o lado de fora com a mesma
        // força que joga o jogador (o empurrão dele, convertido
        // para faixas). O alvo não anda junto: o piloto precisa
        // corrigir na direção, igual ao jogador nas setas.
        const empurraoCurva = curvaPiloto * 0.00015361 *
            (Math.max(p.velocidade, 0) / VELOCIDADE_MAXIMA);
        p.lane -= empurraoCurva;

        // Direção de cada piloto: precisão e estilo mudam a
        // rapidez da correção, sem passar da direção do jogador
        // (1,9 por quadro, uns 0,0136 de faixa). Errando, a
        // correção fica fraca e o alvo abre para fora da curva.
        // Sem errar, ele aponta um pouco para dentro da curva,
        // antecipando o empurrão, como quem pilota corrigindo.
        // Largada ordenada: nos primeiros segundos cada um
        // segura a faixa da grade e o destino vai abrindo
        // devagar, em rampa suave, até liberar a disputa de
        // faixa por volta dos 10 segundos. Sem isso, no VAI
        // todo mundo abria de uma vez para ultrapassar e o
        // pelotão dava um pulo se espalhando na pista.
        let fatorLargada = 1;
        if (tempoSessao < 600) {
            const rampa = Math.max(0, Math.min(1,
                (tempoSessao - 180) / 420));
            fatorLargada = rampa * rampa * (3 - 2 * rampa);
        }
        const destinoFaixa = p.faixaLargada +
            (p.laneAlvo - p.faixaLargada) * fatorLargada;
        // A antecipação da curva acompanha a velocidade: em
        // baixa velocidade ela quase não empurra, então mirar
        // para dentro da curva só faria o carro sair da faixa
        // da grade logo na largada.
        const alvoDirecao = errando
            ? p.erroDirecao * 0.92
            : Math.max(-0.78, Math.min(0.78,
                destinoFaixa + curvaPiloto * 0.0022 *
                (Math.max(p.velocidade, 0) / VELOCIDADE_MAXIMA)));
        let forcaFaixa = 0.0078 + p.precisao * 0.0038 +
            (p.disputando ? 0.0022 : 0);
        if (errando) forcaFaixa *= 0.22;
        const limiteFaixa = Math.min(0.0136,
            0.0122 + p.precisao * 0.0014) *
            (0.30 + 0.70 * fatorLargada);
        p.laneVel += ((alvoDirecao - p.lane) * forcaFaixa - p.laneVel * 0.09);
        p.laneVel = Math.max(-limiteFaixa, Math.min(limiteFaixa, p.laneVel));
        p.lane += p.laneVel;

        // Mesma lateral do jogador: o limite é o mesmo e o
        // toque novo tira os mesmos 3 pontos, com a mesma
        // retomada de 5 segundos depois de sair dela.
        const estavaNaLateral = p.tocandoLateral;
        p.tocandoLateral = false;
        if (p.lane > LIMITE_LATERAL) {
            p.lane = LIMITE_LATERAL;
            p.tocandoLateral = true;
        }
        if (p.lane < -LIMITE_LATERAL) {
            p.lane = -LIMITE_LATERAL;
            p.tocandoLateral = true;
        }

        if (p.tocandoLateral && !estavaNaLateral &&
            p.velocidade > 5) {
            p.velocidade = Math.max(0, p.velocidade - PERDA_LATERAL);
            iniciarRecuperacao(p, p.velocidade, PERDA_LATERAL,
                TEMPO_RECUPERACAO_LATERAL);
        }
        if (!p.tocandoLateral) {
            alvo = Math.min(alvo, tetoRecuperacao(p, true));
        }
        if (p.tocandoLateral) {
            const tetoLateral = p.recuperacaoTimer
                ? p.recuperacaoBase : 9;
            const accel = (p.velocidade < 5) ? 0.02 : 0.06;
            p.velocidade = Math.min(p.velocidade + accel, tetoLateral);
        } else if (p.velocidade < alvo) {
            const accel = ((p.velocidade < 5) ? 0.02 : 0.06) +
                (p.noVacuo ? 0.025 : 0);
            p.velocidade = Math.min(p.velocidade + accel, alvo);
        } else {
            p.velocidade = Math.max(p.velocidade - 0.15, alvo);
        }
        p.progresso += p.velocidade;
        // Afastou do carro da frente: a próxima encostada
        // conta como batida nova.
        if (!frente || menorDistancia > 390) {
            p.encostadoAtras = false;
        }

        if (p.progresso >= total && !p.terminou) {
            p.terminou = true;
            p.tempoChegada = tempoSessao;
            conferirTodosChegaram();
        }
    });

}

// Todos os 24 já passaram pela chegada? Só então a corrida
// termina e o resultado aparece. Enquanto falta alguém, os
// carros continuam andando normalmente, sem sumir da tela.
function conferirTodosChegaram() {
    if (telaAtual !== "corrida" || sessaoTerminada) return false;
    if (pilotos.every(p => p.terminou)) {
        terminarCorrida();
        return true;
    }
    return false;
}

function quantosChegaram() {
    return pilotos.filter(p => p.terminou).length;
}

// Voltas do jogador: qualify de 3 voltas valendo a melhor;
// corrida com as voltas escolhidas no menu (3 a 12).
// A primeira volta começa na largada.
function conferirVoltas() {
    const pista = PISTAS[pistaAtual];
    const totalVoltas = (telaAtual === "qualify") ? VOLTAS_QUALIFY : voltasCorrida;
    const volta = Math.floor(progressoJogador / pista.volta) + 1;

    if (volta > voltaAtual) {
        ultimaVolta = tempoSessao - inicioVolta;
        inicioVolta = tempoSessao;
        if (melhorVolta === 0 || ultimaVolta < melhorVolta) {
            melhorVolta = ultimaVolta;
        }
        voltaAtual = volta;
        if (volta > totalVoltas) {
            if (telaAtual === "qualify") {
                terminarQualify();
            } else {
                const jogador = pilotoJogador();
                if (!jogador.terminou) {
                    jogador.tempoChegada = tempoSessao;
                    jogador.terminou = true;
                    // A câmera para um fio antes da linha, para a
                    // faixa quadriculada ficar parada na tela e
                    // todos os carros irem embora por ela.
                    cameraNaChegada = true;
                    progressoCamera = pista.volta * voltasCorrida - 170;
                    playerXCamera = playerX;
                    roadCurveCamera = roadCurve;
                    // Os carros continuam andando até todos os
                    // 24 passarem pela chegada; o resultado só
                    // aparece quando o último cruzar a linha.
                    if (!conferirTodosChegaram()) {
                        mostrarAviso("CHEGADA!");
                    }
                }
            }
            return;
        }
        mostrarAviso(volta === totalVoltas ? "ÚLTIMA VOLTA" : "VOLTA " + volta);
        if (telaAtual === "qualify" && volta >= 2) {
            document.getElementById('botao-encerrar-qualify').classList.remove('oculto');
        }
    }
}

// --- PAINEL DE INFORMAÇÕES ---
const infoEls = {};
const infoUltimo = {};
function setInfo(id, valor) {
    const el = infoEls[id] || (infoEls[id] = document.getElementById(id));
    const texto = String(valor);
    if (infoUltimo[id] !== texto) {
        infoUltimo[id] = texto;
        el.textContent = texto;
    }
}

function atualizarPainel() {
    const totalVoltas = (telaAtual === "qualify") ? VOLTAS_QUALIFY : voltasCorrida;
    if (telaAtual === "corrida") {
        const jogador = pilotoJogador();
        if (jogador && jogador.terminou) {
            setInfo('info-posicao', posicaoJogador() + "º • " +
                quantosChegaram() + "/" + TOTAL_CARROS);
        } else {
            setInfo('info-posicao', posicaoJogador() + "º/" + TOTAL_CARROS);
        }
    } else if (telaAtual === "qualify") {
        setInfo('info-posicao', "QUALIFY");
    } else {
        setInfo('info-posicao', "-");
    }
    if (telaAtual === "qualify" || telaAtual === "corrida") {
        setInfo('info-volta', Math.min(voltaAtual, totalVoltas) + "/" + totalVoltas);
        setInfo('info-tempo', formatarTempo(tempoSessao));
        setInfo('info-melhor-volta', melhorVolta > 0 ? formatarTempo(melhorVolta) : "-");
    } else {
        setInfo('info-volta', "-");
        setInfo('info-tempo', "0:00.0");
        setInfo('info-melhor-volta', "-");
    }
}



// --- DESENHO ---
// Cada pista tem o seu visual próprio e fixo durante toda a
// corrida: nada de fases do dia mudando no meio, como no Enduro.
function painelArredondado(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

// Céu, chão e cenário de cada pista. Serve tanto para a corrida
// (400x400) quanto para a imagenzinha do cartão da pista no menu.
function desenharCenario(c, pista, largura, altura, deslocamento) {
    const horizonte = altura / 2;
    const escala = largura / 400;

    let g = c.createLinearGradient(0, 0, 0, horizonte);
    g.addColorStop(0, pista.ceu[0]);
    g.addColorStop(1, pista.ceu[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, largura, horizonte);

    if (pista.noite) {
        c.fillStyle = "rgba(255,255,255,0.85)";
        for (let i = 0; i < 70; i++) {
            const sx = (((Math.sin(i * 127.1) * 43758.5) % 1) + 1) % 1 * largura;
            const sy = (((Math.sin(i * 311.7) * 12543.8) % 1) + 1) % 1 * horizonte * 0.8;
            c.fillRect(sx, sy, (i % 5 === 0) ? 2 : 1.2, (i % 5 === 0) ? 2 : 1.2);
        }
        c.fillStyle = "#eef3ff";
        c.beginPath();
        c.arc(largura * 0.85, horizonte * 0.35, 15 * escala, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "rgba(238, 243, 255, 0.35)";
        c.beginPath();
        c.arc(largura * 0.85, horizonte * 0.35, 24 * escala, 0, Math.PI * 2);
        c.fill();
    } else if (pista.cenario === "deserto") {
        c.fillStyle = "#ffd27a";
        c.beginPath();
        c.arc(largura * 0.86, horizonte * 0.72, 24 * escala, 0, Math.PI * 2);
        c.fill();
    } else if (pista.cenario !== "neve") {
        c.fillStyle = "#fff3b0";
        c.beginPath();
        c.arc(largura * 0.85, horizonte * 0.35, 17 * escala, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "rgba(255,255,255,0.75)";
        for (let i = 0; i < 5; i++) {
            const voltaNuvem = largura + 120 * escala;
            const cx = (((i * 113 * escala + deslocamento * 0.35) % voltaNuvem) + voltaNuvem) % voltaNuvem - 60 * escala;
            const cy = horizonte * (0.25 + (i % 3) * 0.14);
            c.beginPath();
            c.ellipse(cx, cy, 34 * escala, 10 * escala, 0, 0, Math.PI * 2);
            c.ellipse(cx + 24 * escala, cy + 3 * escala, 26 * escala, 8 * escala, 0, 0, Math.PI * 2);
            c.ellipse(cx - 25 * escala, cy + 4 * escala, 24 * escala, 7 * escala, 0, 0, Math.PI * 2);
            c.fill();
        }
    }

    // Silhuetas do cenário, repetindo e andando ao contrário da
    // curva, como as montanhas do Enduro.
    const passo = 100 * escala;
    // O deslocamento anda sem voltar ao zero; aqui ele é
    // repartido em blocos de 100 para a silhueta deslizar
    // suave e cada prédio guardar a sua identidade (altura
    // e janelas próprias) enquanto atravessa a tela.
    const blocoBase = Math.floor(deslocamento / 100);
    const restoDeslocamento = deslocamento - blocoBase * 100;
    for (let i = -3; i < largura / passo + 3; i++) {
        const bx = i * passo + restoDeslocamento * escala + passo / 2;
        desenharSilhueta(c, pista, bx, horizonte, escala, i - blocoBase);
    }

    let gg = c.createLinearGradient(0, horizonte, 0, altura);
    gg.addColorStop(0, pista.chao);
    gg.addColorStop(1, pista.noite ? "#000000" : "rgba(0,0,0,0.35)");
    c.fillStyle = pista.chao;
    c.fillRect(0, horizonte, largura, altura - horizonte);
    c.fillStyle = gg;
    c.fillRect(0, horizonte, largura, altura - horizonte);
    c.fillStyle = pista.noite ? "rgba(120,160,255,0.35)" : "rgba(255,255,255,0.45)";
    c.fillRect(0, horizonte - 1, largura, 1.5);
}

function desenharSilhueta(c, pista, bx, horizonte, escala, indice) {
    const s = escala;
    if (pista.cenario === "montanhas" || pista.cenario === "neve") {
        c.fillStyle = pista.cenario === "neve" ? "#8fa5b8" : "#55606e";
        c.beginPath();
        c.moveTo(bx - 70 * s, horizonte);
        c.lineTo(bx, horizonte - 70 * s);
        c.lineTo(bx + 70 * s, horizonte);
        c.closePath();
        c.fill();
        c.fillStyle = "rgba(255,255,255,0.16)";
        c.beginPath();
        c.moveTo(bx - 70 * s, horizonte);
        c.lineTo(bx, horizonte - 70 * s);
        c.lineTo(bx, horizonte);
        c.closePath();
        c.fill();
        c.fillStyle = "white";
        c.beginPath();
        c.moveTo(bx, horizonte - 70 * s);
        c.lineTo(bx - 25 * s, horizonte - 45 * s);
        c.lineTo(bx - 12 * s, horizonte - 51 * s);
        c.lineTo(bx - 4 * s, horizonte - 42 * s);
        c.lineTo(bx + 7 * s, horizonte - 50 * s);
        c.lineTo(bx + 15 * s, horizonte - 43 * s);
        c.lineTo(bx + 25 * s, horizonte - 55 * s);
        c.closePath();
        c.fill();
        if (pista.cenario === "neve") {
            desenharPinheiro(c, bx - 52 * s, horizonte, s);
            desenharPinheiro(c, bx + 55 * s, horizonte, s * 0.8);
        }
    } else if (pista.cenario === "praia") {
        // Mar ao fundo e palmeiras na beira da pista
        c.fillStyle = "#1a7fc4";
        c.fillRect(bx - 50 * s, horizonte - 16 * s, 100 * s, 16 * s);
        c.strokeStyle = "#7a5a34";
        c.lineWidth = 4 * s;
        c.beginPath();
        c.moveTo(bx, horizonte);
        c.quadraticCurveTo(bx + 6 * s, horizonte - 34 * s, bx + 14 * s, horizonte - 52 * s);
        c.stroke();
        c.strokeStyle = "#1a7a1a";
        c.lineWidth = 3 * s;
        for (let f = 0; f < 5; f++) {
            const angulo = Math.PI * (0.05 + f * 0.22);
            c.beginPath();
            c.moveTo(bx + 14 * s, horizonte - 52 * s);
            c.quadraticCurveTo(
                bx + 14 * s + Math.cos(angulo) * 22 * s,
                horizonte - 52 * s - Math.sin(angulo) * 18 * s,
                bx + 14 * s + Math.cos(angulo) * 34 * s,
                horizonte - 52 * s - Math.sin(angulo) * 8 * s + 8 * s);
            c.stroke();
        }
    } else if (pista.cenario === "deserto") {
        c.fillStyle = "#b57a3e";
        c.beginPath();
        c.moveTo(bx - 75 * s, horizonte);
        c.quadraticCurveTo(bx, horizonte - 42 * s, bx + 75 * s, horizonte);
        c.closePath();
        c.fill();
        // Cacto
        c.fillStyle = "#2e7d32";
        const cx = bx + 34 * s;
        c.fillRect(cx - 3 * s, horizonte - 34 * s, 6 * s, 34 * s);
        c.fillRect(cx - 13 * s, horizonte - 26 * s, 5 * s, 13 * s);
        c.fillRect(cx - 13 * s, horizonte - 26 * s, 10 * s, 5 * s);
        c.fillRect(cx + 8 * s, horizonte - 30 * s, 5 * s, 15 * s);
        c.fillRect(cx + 3 * s, horizonte - 20 * s, 10 * s, 5 * s);
    } else if (pista.cenario === "cidade") {
        // Prédios com janelas acesas. Altura e janelas vêm
        // do índice do prédio, nunca da posição na tela:
        // sorteando pela posição, elas mudavam a cada quadro
        // e os prédios pulavam como num terremoto.
        const sorteioPredio = Math.sin(indice * 127.1) * 43758.5453;
        const alturaPredio = (52 + (sorteioPredio - Math.floor(sorteioPredio)) * 58) * s;
        c.fillStyle = "#0d1526";
        c.fillRect(bx - 38 * s, horizonte - alturaPredio, 76 * s, alturaPredio);
        c.fillStyle = "#ffd94d";
        for (let janela = 0; janela < 14; janela++) {
            const jx = bx - 30 * s + (janela % 4) * 17 * s;
            const jy = horizonte - alturaPredio + 8 * s + Math.floor(janela / 4) * 16 * s;
            if (((janela * 7 + indice * 31) % 3 + 3) % 3 !== 0) {
                c.fillRect(jx, jy, 7 * s, 9 * s);
            }
        }
        c.fillStyle = "#ff2a6a";
        c.fillRect(bx - 38 * s, horizonte - alturaPredio - 3 * s, 76 * s, 3 * s);
    } else if (pista.cenario === "rio") {
        // Colinas verdes, faixa do rio e árvores do vale.
        c.fillStyle = "#2f6b3a";
        c.beginPath();
        c.moveTo(bx - 75 * s, horizonte);
        c.quadraticCurveTo(bx - 25 * s, horizonte - 52 * s, bx + 25 * s, horizonte);
        c.quadraticCurveTo(bx + 55 * s, horizonte - 34 * s, bx + 85 * s, horizonte);
        c.closePath();
        c.fill();
        c.fillStyle = "#2f9fd8";
        c.fillRect(bx - 50 * s, horizonte - 13 * s, 100 * s, 13 * s);
        c.fillStyle = "rgba(255,255,255,0.55)";
        c.fillRect(bx - 38 * s, horizonte - 9 * s, 34 * s, 2 * s);
        c.fillRect(bx + 8 * s, horizonte - 5 * s, 28 * s, 2 * s);
        desenharArvore(c, bx - 34 * s, horizonte, s * 0.9);
        desenharArvore(c, bx + 42 * s, horizonte, s * 1.1);
    } else if (pista.cenario === "farol") {
        // Mar, pedras e o farol listrado do porto.
        c.fillStyle = "#1d6fa5";
        c.fillRect(bx - 50 * s, horizonte - 18 * s, 100 * s, 18 * s);
        c.fillStyle = "rgba(255,255,255,0.6)";
        c.fillRect(bx - 42 * s, horizonte - 13 * s, 30 * s, 2 * s);
        c.fillRect(bx + 6 * s, horizonte - 7 * s, 34 * s, 2 * s);
        c.fillStyle = "#4b5866";
        c.beginPath();
        c.moveTo(bx - 58 * s, horizonte);
        c.lineTo(bx - 28 * s, horizonte - 18 * s);
        c.lineTo(bx + 2 * s, horizonte);
        c.closePath();
        c.fill();
        const fx = bx + 30 * s;
        c.fillStyle = "#f4f6f8";
        c.fillRect(fx - 9 * s, horizonte - 74 * s, 18 * s, 74 * s);
        c.fillStyle = "#d40000";
        c.fillRect(fx - 9 * s, horizonte - 58 * s, 18 * s, 13 * s);
        c.fillRect(fx - 9 * s, horizonte - 32 * s, 18 * s, 13 * s);
        c.fillStyle = "#16295e";
        c.fillRect(fx - 12 * s, horizonte - 84 * s, 24 * s, 11 * s);
        c.fillStyle = "#ffd94d";
        c.beginPath();
        c.arc(fx, horizonte - 78 * s, 5 * s, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "rgba(255, 217, 77, 0.28)";
        c.beginPath();
        c.moveTo(fx, horizonte - 78 * s);
        c.lineTo(fx - 62 * s, horizonte - 58 * s);
        c.lineTo(fx - 62 * s, horizonte - 38 * s);
        c.closePath();
        c.fill();
    } else if (pista.cenario === "floresta") {
        desenharArvore(c, bx - 30 * s, horizonte, s);
        desenharArvore(c, bx + 26 * s, horizonte, s * 1.25);
        desenharArvore(c, bx + 58 * s, horizonte, s * 0.85);
    }
}

function desenharPinheiro(c, x, base, s) {
    c.fillStyle = "#5a4030";
    c.fillRect(x - 2 * s, base - 8 * s, 4 * s, 8 * s);
    c.fillStyle = "#145c3a";
    for (let camada = 0; camada < 3; camada++) {
        const largura = (26 - camada * 6) * s;
        const topo = base - (18 + camada * 13) * s;
        c.beginPath();
        c.moveTo(x - largura / 2, topo + 16 * s);
        c.lineTo(x, topo);
        c.lineTo(x + largura / 2, topo + 16 * s);
        c.closePath();
        c.fill();
    }
}

function desenharArvore(c, x, base, s) {
    c.fillStyle = "#5a4030";
    c.fillRect(x - 3 * s, base - 26 * s, 6 * s, 26 * s);
    c.fillStyle = "#1a7a1a";
    c.beginPath();
    c.arc(x, base - 42 * s, 21 * s, 0, Math.PI * 2);
    c.arc(x - 15 * s, base - 30 * s, 14 * s, 0, Math.PI * 2);
    c.arc(x + 15 * s, base - 30 * s, 14 * s, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.14)";
    c.beginPath();
    c.arc(x - 7 * s, base - 48 * s, 12 * s, 0, Math.PI * 2);
    c.fill();
}

function desenhar() {
    const pista = PISTAS[(telaAtual === "menu" || telaAtual === "tabela")
        ? pistaEscolhida : pistaAtual];
    // Na chegada a câmera fica parada na faixa quadriculada:
    // pista, postes e linha não andam mais; só os carros vão.
    const progressoDesenho = cameraNaChegada ? progressoCamera : progressoJogador;
    const playerXDesenho = cameraNaChegada ? playerXCamera : playerX;
    const roadCurveDesenho = cameraNaChegada ? roadCurveCamera : roadCurve;
    desenharCenario(ctx, pista, 400, 500, mountainOffset);

    // Pista mais larga, para no máximo 6 carros lado a lado.
    for (let i = 250; i < 500; i += 4) {
        const p = (i - 250) / 175;
        const x = centroPista(p, playerXDesenho, roadCurveDesenho);
        const w = larguraPista(p);
        const faixa = Math.sin(i * 0.5 + progressoDesenho * 0.2) > 0;

        let asfalto1 = pista.noite ? "#171a20" : "#333";
        let asfalto2 = pista.noite ? "#1f232b" : "#3d3d3d";
        if (pista.cenario === "neve") {
            asfalto1 = "#5a6672";
            asfalto2 = "#66727e";
        }
        ctx.fillStyle = faixa ? asfalto1 : asfalto2;
        ctx.fillRect(x - w / 2, i, w, 4);

        ctx.fillStyle = faixa
            ? (pista.noite ? "#600" : "red")
            : (pista.noite ? "#888" : "white");
        ctx.fillRect(x - w / 2 - 10 * p, i, 10 * p, 4);
        ctx.fillRect(x + w / 2, i, 10 * p, 4);
    }

    // Pista noturna iluminada: postes de luz dos dois lados,
    // com o brilho caindo no asfalto, como num circuito urbano.
    if (pista.noite) {
        const espacamento = 900;
        const primeiro = espacamento - (progressoDesenho % espacamento);
        for (let z = primeiro; z < 4000; z += espacamento) {
            const p = 1 - z / 4000;
            const y = 250 + p * 175;
            const x = (200 - playerXDesenho * 0.05) + (roadCurveDesenho * p * p) - (playerXDesenho * p);
            const w = 14 + p * LARGURA_PISTA;
            [-1, 1].forEach(lado => {
                const px = x + lado * (w / 2 + 30 * p);
                const alturaPoste = 96 * p;
                // Poça de luz no chão
                ctx.fillStyle = "rgba(255, 214, 120, 0.07)";
                ctx.beginPath();
                ctx.ellipse(px - lado * w * 0.14, y, w * 0.16, 8 * p, 0, 0, Math.PI * 2);
                ctx.fill();
                // Poste e braço sobre a pista
                ctx.strokeStyle = "#2c3646";
                ctx.lineWidth = Math.max(1, 4 * p);
                ctx.beginPath();
                ctx.moveTo(px, y);
                ctx.lineTo(px, y - alturaPoste);
                ctx.lineTo(px - lado * 26 * p, y - alturaPoste);
                ctx.stroke();
                // Lâmpada acesa com brilho
                const lx = px - lado * 26 * p;
                const ly = y - alturaPoste;
                const brilho = ctx.createRadialGradient(lx, ly, 0, lx, ly, 34 * p);
                brilho.addColorStop(0, "rgba(255, 236, 170, 0.95)");
                brilho.addColorStop(0.35, "rgba(255, 214, 120, 0.45)");
                brilho.addColorStop(1, "rgba(255, 214, 120, 0)");
                ctx.fillStyle = brilho;
                ctx.beginPath();
                ctx.arc(lx, ly, 34 * p, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = "#fff6d8";
                ctx.beginPath();
                ctx.arc(lx, ly, Math.max(1.2, 4.5 * p), 0, Math.PI * 2);
                ctx.fill();
            });
        }
    }

    // Linha de chegada quadriculada, quando está à vista
    if (telaAtual === "qualify" || telaAtual === "corrida") {
        const falta = pista.volta - (progressoDesenho % pista.volta);
        if (falta < 4000 && progressoDesenho > 100) {
            const p = 1 - falta / 4000;
            const y = 250 + p * 175;
            const x = centroPista(p, playerXDesenho, roadCurveDesenho);
            const w = larguraPista(p);
            const quadrados = 10;
            const tamanho = w / quadrados;
            for (let i = 0; i < quadrados; i++) {
                ctx.fillStyle = (i % 2 === 0) ? "#fff" : "#000";
                ctx.fillRect(x - w / 2 + i * tamanho, y, tamanho, Math.max(2, 9 * p));
            }
        }
    }

    // Carros da corrida, do mais longe para o mais perto. Quem
    // está atrás do jogador continua no jogo e volta a aparecer
    // se ele perder velocidade, como no Enduro. O corte atrás vai
    // até z = -3000, quando o carro já desceu inteiro para fora
    // da tela (na v1.1 cortava em -1100, com ele ainda visível,
    // e parecia sumir de repente em vez de descer devagar).
    if (telaAtual === "corrida" && cameraNaChegada) {
        // Câmera parada na chegada: todos os carros, inclusive
        // o do jogador, são desenhados pela distância até a
        // faixa e vão embora pela pista, do mais longe para o
        // mais perto, sem ninguém passar por cima de ninguém.
        pilotos
            .map(p => ({ piloto: p, z: distanciaNaPista(pista, p.progresso, progressoCamera) }))
            .filter(item => item.z > -3000 && item.z < 4000)
            .sort((a, b) => b.z - a.z)
            .forEach(item => desenharCarroCorrida(item, pista,
                playerXDesenho, roadCurveDesenho));
    } else if (telaAtual === "corrida") {
        const visiveis = pilotos
            .filter(p => !p.jogador)
            .map(p => ({ piloto: p, z: distanciaNaPista(pista, p.progresso, progressoJogador) }))
            .filter(item => item.z > -3000 && item.z < 4000)
            .sort((a, b) => b.z - a.z);
        const atras = visiveis.filter(item => item.z > 0);
        const aoLado = visiveis.filter(item => item.z <= 0);
        atras.forEach(item => desenharCarroCorrida(item, pista));
        desenharCarroJogador(pista);
        aoLado.forEach(item => desenharCarroCorrida(item, pista));
    } else {
        desenharCarroJogador(pista);
    }

    desenharMinimapa(pista);
    desenharAviso();
    desenharContagem();
}


// Minimapa no canto superior direito: o desenho próprio de
// cada circuito, com um pontinho para cada carro andando em
// tempo real. O jogador é o ponto amarelo maior, com borda
// vermelha. O fundo do mapa é pré-desenhado uma vez por pista;
// a cada quadro só entram os pontinhos, para ficar leve.
function fundoMinimapa(pista) {
    if (pista.minimapaFundo) return pista.minimapaFundo;
    const mapa = prepararTracado(pista);
    const fundo = document.createElement('canvas');
    fundo.width = 208;
    fundo.height = 172;
    const c = fundo.getContext('2d');
    c.scale(2, 2);
    painelArredondadoEm(c, 0.5, 0.5, 103, 85, 9);
    c.fillStyle = "rgba(6, 17, 36, 0.82)";
    c.fill();
    c.strokeStyle = "rgba(157, 184, 214, 0.75)";
    c.lineWidth = 1;
    c.stroke();

    c.fillStyle = "#9db8d6";
    c.font = "bold 7px Arial";
    c.textAlign = "left";
    c.textBaseline = "top";
    c.fillText("MAPA", 7, 5);

    const caminho = () => {
        c.beginPath();
        mapa.pontos.forEach((ponto, i) => {
            const x = 8 + ponto.x * 88;
            const y = 15 + ponto.y * 64;
            if (i === 0) c.moveTo(x, y);
            else c.lineTo(x, y);
        });
        c.closePath();
    };
    c.lineJoin = "round";
    c.lineCap = "round";
    caminho();
    c.strokeStyle = "rgba(0, 0, 0, 0.85)";
    c.lineWidth = 6;
    c.stroke();
    caminho();
    c.strokeStyle = "#e8eef5";
    c.lineWidth = 3.4;
    c.stroke();
    caminho();
    c.strokeStyle = "#31435f";
    c.lineWidth = 1.2;
    c.stroke();

    // Faixa de largada/chegada no começo do desenho.
    const largada = mapa.pontos[0];
    const seguinte = mapa.pontos[6];
    let tangenteX = seguinte.x - largada.x;
    let tangenteY = seguinte.y - largada.y;
    const tamanho = Math.hypot(tangenteX, tangenteY) || 1;
    tangenteX /= tamanho;
    tangenteY /= tamanho;
    const lx = 8 + largada.x * 88;
    const ly = 15 + largada.y * 64;
    c.strokeStyle = "#ffd94d";
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(lx + tangenteY * 4, ly - tangenteX * 4);
    c.lineTo(lx - tangenteY * 4, ly + tangenteX * 4);
    c.stroke();

    pista.minimapaFundo = fundo;
    return fundo;
}

function painelArredondadoEm(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
}

function desenharMinimapa(pista) {
    if (telaAtual !== "qualify" && telaAtual !== "corrida") return;
    const xMapa = 288;
    const yMapa = 8;
    ctx.save();
    ctx.drawImage(fundoMinimapa(pista), xMapa, yMapa, 104, 86);

    const desenharPonto = (piloto) => {
        const progresso = piloto.jogador ? progressoJogador : piloto.progresso;
        const lane = piloto.jogador ? laneJogador() : piloto.lane;
        const ponto = pontoNoTracado(pista, progresso, lane);
        const x = xMapa + 8 + ponto.x * 88;
        const y = yMapa + 15 + ponto.y * 64;
        ctx.beginPath();
        ctx.arc(x, y, piloto.jogador ? 4.2 : 2.3, 0, Math.PI * 2);
        ctx.fillStyle = piloto.jogador ? "#ffd94d" : piloto.cor;
        ctx.fill();
        ctx.strokeStyle = piloto.jogador ? "#d40000" : "rgba(255,255,255,0.9)";
        ctx.lineWidth = piloto.jogador ? 1.8 : 0.8;
        ctx.stroke();
    };

    if (telaAtual === "corrida") {
        pilotos.filter(p => !p.jogador).forEach(desenharPonto);
    }
    const jogador = pilotoJogador();
    if (jogador) desenharPonto(jogador);
    ctx.restore();
}

function desenharCarroCorrida(item, pista, playerXBase, roadCurveBase) {
    const px = (playerXBase === undefined) ? playerX : playerXBase;
    const curva = (roadCurveBase === undefined) ? roadCurve : roadCurveBase;
    const p = 1 - item.z / 4000;
    // O centro desce 190 * p, e não 175 * p como a pista:
    // assim quem está exatamente ao lado do jogador (z = 0)
    // aparece na mesma altura dele (y = 440), com o mesmo
    // tamanho e a base do pneu na mesma linha. Antes o
    // adversário ao lado era desenhado 15px acima, então a
    // posição mudava antes de a ultrapassagem realmente
    // acontecer e o carro do jogador parecia comprido demais.
    const y = 250 + p * 190;
    // O eixo é conferido na base do carro, onde o pneu
    // encosta no asfalto (uns 15,7 * p abaixo do centro do
    // desenho), e não no meio dele: nas curvas o eixo da
    // pista anda entre uma altura e outra, e medir pelo
    // meio jogava o carro para fora da pista no desenho.
    // Na altura do jogador a meia-pista da base é a mesma
    // MEIA_PISTA_JOGADOR dele, para a faixa bater.
    const pBase = p * 1.1754;
    const roadWidth = larguraPista(pBase);
    const x = centroPista(pBase, px, curva) +
        (item.piloto.lane * roadWidth * 0.5);
    drawLuxuryCar(x, y, p * 0.85, item.piloto.cor, item.piloto.jogador,
        pista.noite, false);
}

function desenharCarroJogador(pista) {
    drawLuxuryCar(200, 440, 0.85, MODELOS[modeloJogador].cor, true, pista.noite, false);
}

function desenharAviso() {
    const decorrido = gameTick - avisoInicio;
    const duracao = 170;
    if (!avisoTexto || decorrido < 0 || decorrido >= duracao) return;
    let alpha = 1;
    if (decorrido < 12) alpha = decorrido / 12;
    else if (decorrido > duracao - 40) alpha = (duracao - decorrido) / 40;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(200, 185);
    let g = ctx.createLinearGradient(0, -34, 0, 34);
    g.addColorStop(0, "rgba(18, 41, 77, 0.88)");
    g.addColorStop(1, "rgba(8, 20, 38, 0.88)");
    ctx.fillStyle = g;
    painelArredondado(-105, -34, 210, 68, 16);
    ctx.fill();
    ctx.strokeStyle = "rgba(140, 180, 230, 0.65)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#d40000";
    ctx.fillRect(-105, 28, 210, 4);
    ctx.textAlign = "center";
    ctx.font = "italic bold 30px Arial";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(avisoTexto, 0, 11);
    ctx.textAlign = "left";
    ctx.restore();
}

function desenharContagem() {
    if (contagemLargada <= 0) return;
    const numero = Math.ceil(contagemLargada / 60);
    ctx.save();
    ctx.textAlign = "center";
    for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(160 + i * 40, 140, 15, 0, Math.PI * 2);
        ctx.fillStyle = (3 - i >= numero) ? "#d40000" : "rgba(255,255,255,0.22)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.6)";
        ctx.lineWidth = 2;
        ctx.stroke();
    }
    ctx.font = "italic bold 54px Arial";
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(0,0,0,0.7)";
    ctx.shadowBlur = 10;
    ctx.fillText(String(numero), 200, 225);
    ctx.textAlign = "left";
    ctx.restore();
}



// --- TELAS E MENU ---
function mostrarTela(id) {
    if (id !== 'tela-tabela') pararFogos();
    ["tela-menu", "tela-grade", "tela-resultado", "tela-tabela"].forEach(tela => {
        document.getElementById(tela).classList.toggle('oculto', tela !== id);
    });
}

function preencherLista(id, itens) {
    const lista = document.getElementById(id);
    lista.innerHTML = "";
    itens.forEach(item => {
        const linha = document.createElement('div');
        linha.className = 'linha-resultado' + (item.piloto.jogador ? ' jogador' : '');

        const posicao = document.createElement('span');
        posicao.className = 'posicao-resultado';
        posicao.textContent = item.posicao + "º";

        const cor = document.createElement('span');
        cor.className = 'cor-resultado';
        cor.style.background = CARROS_LUXO[item.piloto.cor].corpo;

        const nome = document.createElement('span');
        nome.className = 'nome-resultado';
        nome.textContent = item.piloto.nome;

        const modelo = document.createElement('span');
        modelo.className = 'modelo-resultado';
        modelo.textContent = item.piloto.nomeModelo;

        const valor = document.createElement('span');
        valor.className = 'valor-resultado';
        valor.textContent = item.valor;

        linha.appendChild(posicao);
        linha.appendChild(cor);
        linha.appendChild(nome);
        linha.appendChild(modelo);
        linha.appendChild(valor);
        lista.appendChild(linha);
    });
}

function montarMenu() {
    const gradeCarros = document.getElementById('grade-carros');
    gradeCarros.innerHTML = "";
    MODELOS.forEach((modelo, indice) => {
        const cartao = document.createElement('button');
        cartao.type = 'button';
        cartao.className = 'cartao-carro';
        cartao.dataset.modelo = indice;
        cartao.setAttribute('aria-label', 'Escolher ' + modelo.nome);

        const desenho = document.createElement('canvas');
        desenho.width = 120;
        desenho.height = 70;
        const c = desenho.getContext('2d');
        c.translate(60, 42);
        drawLuxuryCarShape(c, 1.55, modelo.cor, false, false);

        const nome = document.createElement('span');
        nome.className = 'nome-carro';
        nome.textContent = modelo.nome;

        const selo = document.createElement('span');
        selo.className = 'selo-seu-carro invisivel';
        selo.textContent = '✓ SEU CARRO';

        cartao.appendChild(desenho);
        cartao.appendChild(nome);
        cartao.appendChild(selo);
        cartao.addEventListener('click', () => {
            modeloJogador = indice;
            try { localStorage.setItem('gt_challenge_carro', String(indice)); } catch (e) {}
            atualizarMenu();
        });
        gradeCarros.appendChild(cartao);
    });

    const gradePistas = document.getElementById('grade-pistas');
    gradePistas.innerHTML = "";
    PISTAS.forEach((pista, indice) => {
        const cartao = document.createElement('button');
        cartao.type = 'button';
        cartao.className = 'cartao-pista';
        cartao.dataset.pista = indice;
        cartao.setAttribute('aria-label', 'Escolher pista ' + pista.nome);

        const desenho = document.createElement('canvas');
        desenho.width = 200;
        desenho.height = 110;
        desenharMiniaturaPista(desenho.getContext('2d'), pista);

        const nome = document.createElement('span');
        nome.className = 'nome-pista';
        nome.textContent = (indice + 1) + ". " + pista.nome;

        const descricao = document.createElement('span');
        descricao.className = 'descricao-pista';
        descricao.textContent = pista.descricao;

        const selo = document.createElement('span');
        selo.className = 'selo-feita oculto';
        selo.textContent = "feita ✓";

        cartao.appendChild(desenho);
        cartao.appendChild(nome);
        cartao.appendChild(descricao);
        cartao.appendChild(selo);
        cartao.addEventListener('click', () => {
            pistaEscolhida = indice;
            atualizarMenu();
        });
        gradePistas.appendChild(cartao);
    });

    const gradeVoltas = document.getElementById('grade-voltas');
    gradeVoltas.innerHTML = "";
    for (let voltas = VOLTAS_MINIMAS; voltas <= VOLTAS_MAXIMAS; voltas++) {
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'botao-voltas';
        botao.dataset.voltas = voltas;
        botao.textContent = voltas;
        botao.setAttribute('aria-label', 'Corrida de ' + voltas + ' voltas');
        botao.addEventListener('click', () => escolherVoltasCorrida(voltas));
        gradeVoltas.appendChild(botao);
    }
    atualizarMenu();
}

// Imagenzinha de cada pista no menu: o mesmo cenário da corrida,
// com a pista estreita desenhada por cima.
function desenharMiniaturaPista(c, pista) {
    desenharCenario(c, pista, 200, 110, 30);
    c.fillStyle = pista.cenario === "neve" ? "#5a6672" : "#333";
    c.beginPath();
    c.moveTo(92, 55);
    c.lineTo(108, 55);
    c.lineTo(146, 110);
    c.lineTo(54, 110);
    c.closePath();
    c.fill();
    c.strokeStyle = "red";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(92, 55);
    c.lineTo(54, 110);
    c.moveTo(108, 55);
    c.lineTo(146, 110);
    c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.85)";
    c.lineWidth = 2;
    c.setLineDash([6, 6]);
    c.beginPath();
    c.moveTo(100, 56);
    c.lineTo(100, 110);
    c.stroke();
    c.setLineDash([]);
    if (pista.noite) {
        // Luzes dos postes na imagenzinha da pista noturna
        for (let i = 0; i < 4; i++) {
            const t = i / 3;
            const y = 58 + t * 48;
            const metade = 9 + t * 37;
            [-1, 1].forEach(lado => {
                const x = 100 + lado * (metade + 7);
                const brilho = c.createRadialGradient(x, y - 8, 0, x, y - 8, 13);
                brilho.addColorStop(0, "rgba(255, 236, 170, 0.95)");
                brilho.addColorStop(1, "rgba(255, 214, 120, 0)");
                c.fillStyle = brilho;
                c.beginPath();
                c.arc(x, y - 8, 13, 0, Math.PI * 2);
                c.fill();
                c.strokeStyle = "#2c3646";
                c.lineWidth = 2;
                c.beginPath();
                c.moveTo(x, y + 4);
                c.lineTo(x, y - 8);
                c.stroke();
            });
        }
    }

    // O desenho próprio do circuito no canto da imagenzinha,
    // para reconhecer o traçado já na escolha da pista.
    const mapa = prepararTracado(pista);
    c.save();
    c.fillStyle = "rgba(6, 17, 36, 0.78)";
    c.strokeStyle = "rgba(157, 184, 214, 0.8)";
    c.lineWidth = 1;
    painelArredondadoEm(c, 132, 6, 62, 52, 7);
    c.fill();
    c.stroke();
    c.beginPath();
    mapa.pontos.forEach((ponto, i) => {
        const x = 137 + ponto.x * 52;
        const y = 10 + ponto.y * 44;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
    });
    c.closePath();
    c.lineJoin = "round";
    c.strokeStyle = "#e8eef5";
    c.lineWidth = 2.4;
    c.stroke();
    c.restore();
}

function atualizarMenu() {
    document.querySelectorAll('.cartao-carro').forEach(cartao => {
        const escolhido = Number(cartao.dataset.modelo) === modeloJogador;
        cartao.classList.toggle('selecionado', escolhido);
        cartao.setAttribute('aria-pressed', escolhido ? 'true' : 'false');
        cartao.querySelector('.selo-seu-carro')
            .classList.toggle('invisivel', !escolhido);
    });
    document.getElementById('carro-escolhido').textContent =
        'Toque num carro para trocar. Seu carro: ' +
        MODELOS[modeloJogador].nome + ' ✓';
    document.querySelectorAll('.cartao-pista').forEach(cartao => {
        const indice = Number(cartao.dataset.pista);
        const escolhida = indice === pistaEscolhida;
        cartao.classList.toggle('selecionado', escolhida);
        cartao.setAttribute('aria-pressed', escolhida ? 'true' : 'false');
        const feita = campeonato && campeonato.resultados &&
            campeonato.resultados[indice] !== undefined;
        cartao.querySelector('.selo-feita').classList.toggle('oculto', !feita);
    });

    document.querySelectorAll('.botao-voltas').forEach(botao => {
        const escolhidas = Number(botao.dataset.voltas) === voltasCorrida;
        botao.classList.toggle('selecionado', escolhidas);
        botao.setAttribute('aria-pressed', escolhidas ? 'true' : 'false');
    });
    document.getElementById('voltas-escolhidas').textContent =
        'Toque no número de voltas. Corrida de ' + voltasCorrida +
        ' voltas ✓ (o qualify continua com 3 voltas)';
    document.getElementById('texto-introducao').textContent =
        '8 pistas, 24 carros e ' + voltasCorrida + ' voltas por corrida. ' +
        'Antes de cada corrida você disputa o qualify sozinho ' +
        'para largar na frente. Todos os 24 pontuam em cada ' +
        'circuito: 48 pontos para o vencedor, até 7 para o último.';
    document.getElementById('botao-largar').textContent =
        'Largar — ' + voltasCorrida + ' voltas';

    const caixa = document.getElementById('caixa-campeonato');
    const botaoCampeonato = document.getElementById('botao-campeonato');
    if (novoCampeonatoPendente) {
        caixa.textContent = "Campeonato novo pronto para começar. " +
            "Faça as alterações que quiser acima e depois toque " +
            "no botão para começar pela primeira pista: " +
            PISTAS[0].nome + ".";
        botaoCampeonato.textContent = "Começar campeonato novo — 8 pistas";
    } else if (campeonatoEmAndamento()) {
        const classificacao = classificacaoCampeonato();
        const posicao = classificacao.findIndex(item => item.piloto.jogador) + 1;
        caixa.textContent = "Campeonato em andamento: " + campeonato.proximaPista +
            " de " + PISTAS.length + " pistas feitas. " + nomeDoJogador() +
            " está em " + posicao +
            "º com " + (campeonato.pontos[campeonato.modelo * 2] || 0) +
            " pontos. Próxima: " + PISTAS[campeonato.proximaPista].nome +
            ". Carro deste campeonato: " +
            MODELOS[campeonato.modelo].nome + ".";
        botaoCampeonato.textContent =
            "Continuar campeonato: " + PISTAS[campeonato.proximaPista].nome;
    } else if (campeonatoTerminado()) {
        const campeao = classificacaoCampeonato()[0].piloto;
        caixa.textContent = "Campeonato terminado — campeão: " + campeao.nome +
            " (" + campeao.nomeModelo + "). Comece um novo quando quiser.";
        botaoCampeonato.textContent = "Campeonato novo — 8 pistas";
    } else {
        caixa.textContent = "Nenhum campeonato em andamento. " +
            "O campeonato passa pelas 8 pistas na ordem, somando os pontos.";
        botaoCampeonato.textContent = "Campeonato — 8 pistas";
    }
    document.getElementById('botao-corrida-avulsa').textContent =
        "Corrida em " + PISTAS[pistaEscolhida].nome;
}

function voltarAoMenu() {
    pararSomDerrapagem();
    telaAtual = "menu";
    sessaoTerminada = false;
    contagemLargada = 0;
    speed = 0;
    document.getElementById('botao-encerrar-qualify').classList.add('oculto');
    atualizarMenu();
    atualizarPainel();
    mostrarTela('tela-menu');
    document.getElementById('tela-menu').scrollTop = 0;
}

// --- CONTROLES ---
function setupMobileControls() {
    const ids = {
        'mobileLeft': 'ArrowLeft',
        'mobileBrake': 'ArrowDown',
        'mobileRight': 'ArrowRight'
    };
    Object.keys(ids).forEach(id => {
        const btn = document.getElementById(id);
        const press = (e) => {
            e.preventDefault();
            keys[ids[id]] = true;
            if (audioCtx.state === 'suspended') audioCtx.resume();
        };
        const release = (e) => {
            e.preventDefault();
            keys[ids[id]] = false;
        };
        btn.addEventListener('touchstart', press, { passive: false });
        btn.addEventListener('touchend', release, { passive: false });
        btn.addEventListener('touchcancel', release, { passive: false });
        btn.addEventListener('mousedown', press);
        btn.addEventListener('mouseup', release);
        btn.addEventListener('mouseleave', release);
    });
}

window.addEventListener('keydown', (e) => {
    // Digitando o nome no menu, as setas são do campo de texto.
    if (e.target && e.target.id === 'nome-jogador') return;
    if (keys.hasOwnProperty(e.code)) {
        keys[e.code] = true;
        e.preventDefault();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
});
window.addEventListener('keyup', (e) => {
    if (e.target && e.target.id === 'nome-jogador') return;
    if (keys.hasOwnProperty(e.code)) {
        keys[e.code] = false;
        e.preventDefault();
    }
});
window.addEventListener('blur', () => {
    Object.keys(keys).forEach(tecla => { keys[tecla] = false; });
});

document.getElementById('botao-pausar').addEventListener('click', () => {
    if (telaAtual !== "qualify" && telaAtual !== "corrida") return;
    pausado = !pausado;
    document.getElementById('botao-pausar').textContent = pausado ? "Continuar" : "Pausar";
    if (pausado) { pararSomDerrapagem(); mostrarAviso("PAUSADO"); }
});

document.getElementById('botao-menu').addEventListener('click', voltarAoMenu);

document.getElementById('botao-encerrar-qualify').addEventListener('click', () => {
    if (telaAtual === "qualify" && melhorVolta > 0) terminarQualify();
});

document.getElementById('botao-corrida-avulsa').addEventListener('click', () => {
    novoCampeonatoPendente = false;
    modoJogo = "avulsa";
    pistaAtual = pistaEscolhida;
    comecarQualify();
});

document.getElementById('botao-campeonato').addEventListener('click', () => {
    if (novoCampeonatoPendente) {
        if (campeonatoEmAndamento() &&
            !confirm("Começar um campeonato novo apaga os pontos do atual. Continuar?")) {
            return;
        }
        novoCampeonatoPendente = false;
        novoCampeonato();
    } else if (campeonatoEmAndamento()) {
        continuarCampeonato();
    } else {
        novoCampeonato();
    }
});

document.getElementById('botao-tabela').addEventListener('click', mostrarTabela);
document.getElementById('botao-fechar-tabela').addEventListener('click', voltarAoMenu);
document.getElementById('botao-continuar-campeonato').addEventListener('click', () => {
    novoCampeonatoPendente = false;
    if (campeonatoEmAndamento()) pistaEscolhida = campeonato.proximaPista;
    voltarAoMenu();
});

document.getElementById('botao-novo-campeonato').addEventListener('click', () => {
    // Primeiro volta ao menu para alterar as escolhas; o
    // campeonato novo só começa no botão do menu principal.
    novoCampeonatoPendente = true;
    pistaEscolhida = 0;
    voltarAoMenu();
});

document.getElementById('botao-largar').addEventListener('click', comecarCorrida);

document.getElementById('botao-proxima-pista').addEventListener('click', () => {
    if (modoJogo === "campeonato" && campeonatoTerminado()) {
        mostrarTabela();
        return;
    }
    // Nova corrida começa pelo menu principal: no campeonato a
    // próxima pista já fica selecionada; na avulsa, a pista que
    // acabou de correr. Aí ele altera o que quiser e larga.
    novoCampeonatoPendente = false;
    pistaEscolhida = (modoJogo === "campeonato" && campeonatoEmAndamento())
        ? campeonato.proximaPista
        : pistaAtual;
    voltarAoMenu();
});

document.getElementById('botao-voltar-menu').addEventListener('click', voltarAoMenu);


// --- ATUALIZAÇÃO PELO GITHUB PAGES ---
const VERSAO_ATUAL = "1.40";
const CODIGO_ATUAL = 41;
const ENDERECO_ATUALIZACAO =
    "https://celsotavares68.github.io/modelos/projeto-gt-challenge/";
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
                ? "O arquivo de atualização ainda não apareceu no GitHub. Publique o ZIP completo na pasta projeto-gt-challenge (com versao.json e GT-Challenge.apk), espere um minutinho e tente de novo."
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
        const nomeApk = String(dados.apk || "GT-Challenge.apk")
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
        "O Android pediu permissão para instalar. Autorize o GT Challenge " +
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

// --- ABERTURA ---
carregarCampeonato();
carregarNomeJogador();
carregarVoltasCorrida();
const campoNomeJogador = document.getElementById('nome-jogador');
campoNomeJogador.value = nomeJogador;
campoNomeJogador.addEventListener('input', () => {
    salvarNomeJogador(campoNomeJogador.value);
    atualizarMenu();
});
campoNomeJogador.addEventListener('change', () => {
    campoNomeJogador.value = nomeJogador;
});
try {
    const carroSalvo = parseInt(localStorage.getItem('gt_challenge_carro'), 10);
    if (carroSalvo >= 0 && carroSalvo < MODELOS.length) modeloJogador = carroSalvo;
} catch (e) {}
if (campeonatoEmAndamento()) {
    pistaEscolhida = campeonato.proximaPista;
}
pilotos = montarPilotos(modeloJogador);
setupMobileControls();
montarMenu();
mostrarTela('tela-menu');
atualizarPainel();
requestAnimationFrame(update);

// Acesso para conferência automática do jogo (não aparece na tela).
window.GT = {
    get tela() { return telaAtual; },
    get pilotos() { return pilotos; },
    get grade() { return gradeLargada; },
    get campeonato() { return campeonato; },
    get posicao() { return posicaoJogador(); },
    get volta() { return voltaAtual; },
    get progresso() { return progressoJogador; },
    get velocidade() { return speed; },
    get vacuo() { return jogadorNoVacuo; },
    get tempoDirecaoCurva() { return tempoDirecaoCurva; },
    get derrapou() { return derrapouNestaSegurada; },
    get somDerrapagem() { return !!somDerrapagem; },
    get chegaram() { return quantosChegaram(); },
    get cameraNaChegada() { return cameraNaChegada; },
    get progressoCamera() { return progressoCamera; },
    caixa: { frente: CAIXA_FRENTE, alcance: CAIXA_ALCANCE, lateral: CAIXA_LATERAL, desvio: CAIXA_DESVIO },
    get lane() { return laneJogador(); },
    get curva() { return roadCurve; },
    get modelo() { return modeloJogador; },
    get nomeJogador() { return nomeDoJogador(); },
    get voltasCorrida() { return voltasCorrida; },
    escolherVoltas: escolherVoltasCorrida,
    nomesPilotos: NOMES_PILOTOS,
    teclas: keys,
    escolherCarro: (i) => { modeloJogador = i; atualizarMenu(); },
    escolherPista: (i) => { pistaEscolhida = i; atualizarMenu(); },
    corridaAvulsa: () => { modoJogo = "avulsa"; pistaAtual = pistaEscolhida; comecarQualify(); },
    novoCampeonato: novoCampeonato,
    encerrarQualify: () => { if (melhorVolta > 0) terminarQualify(); },
    largar: comecarCorrida,
    acelerar: (progresso) => { progressoJogador = progresso; },
    definirMelhorVolta: (quadros) => { melhorVolta = quadros; },
    pistas: PISTAS,
    prepararTracado: prepararTracado,
    pontoNoTracado: pontoNoTracado,
    curvaNoProgresso: curvaNoProgresso,
    distanciaNaPista: distanciaNaPista,
    modelos: MODELOS,
    versaoAtual: VERSAO_ATUAL,
    codigoAtual: CODIGO_ATUAL,
    verificarAtualizacao: verificarAtualizacao,
    desenharMiniatura: desenharMiniaturaPista,
    desenharCarro: drawLuxuryCarShape,
    simular: (quadros, desenharNoFim = true) => { for (let i = 0; i < quadros; i++) passoJogo(false); if (desenharNoFim) desenhar(); atualizarPainel(); }
};

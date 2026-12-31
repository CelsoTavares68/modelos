'use strict';

/* F1 Cockpit v1.61 - Formula 1 vista de dentro do carro.
   As 23 pistas oficiais da Formula 1 em 2026, com o tracado de cada
   circuito no mapa, as curvas da corrida seguindo esse desenho e o
   paisagem igual a do GT Challenge, em silhueta no horizonte. Pista com 6 faixas, 22 carros (2 de cada uma
   das 11 equipes), qualify de 3 voltas com a posicao real conquistada
   (pode ser pole), corrida de 3 a 12 voltas conforme a escolha, pontuacao oficial da Formula 1
   (so os 10 primeiros), podio e campeonato pelas 23 pistas. Cada equipe tem a sua
   pintura e o seu cockpit de Formula 1: volante de corrida com tela,
   borboletas, bico e asa dianteira a vista, sem desenho de
   rodas no carro do jogador (rodas so nos cards de escolha
   e nos carros dos adversarios). O vidro da frente voltou na v1.31,
   mais curto na tela em pe, com os retrovisores laterais na
   mesma altura da tela deitada. Na v1.33 o painel de tempo de
   volta e classificacao fica um pouco abaixo do retrovisor
   direito em todas as telas, mais visivel, e o recorde de
   melhor volta da pista vale so na corrida, nao no qualify.
   Na v1.34 o retrovisor alto fica dentro do vidro da frente,
   sem aumentar a altura do vidro, e o painel abaixo do
   retrovisor direito e flexivel: ele mede os textos e cresce
   para a esquerda, para o cronometro da volta caber dentro.
   Na v1.35 os adversarios ficaram um pouco mais rapidos:
   habilidade de 0,885 a 0,96 da velocidade maxima do jogador
   (antes 0,86 a 0,935), ele continua o mais rapido.
   Na v1.36 o qualify ficou mais disputado (tempos dos
   adversarios bem mais perto do tempo do jogador, sem pole
   garantida) e, nas curvas fortes, passar de 90 graus
   com o volante faz o carro derrapar: som, escorregada
   para fora da curva e velocidade segurada enquanto o
   volante ficar virado; soltando a direcao, a derrapada
   para. Na v1.37 saiu o fechar a porta dos adversarios,
   que deixava a ultrapassagem impossivel. Na v1.38 a
   derrapada vale ao passar de 90 graus, nao ao chegar
   exatamente aos 90. Na v1.39 os adversarios disputam
   posicao entre si: quem vem mais rapido atras de outro
   adversario escolhe o lado livre, encosta, anda lado a
   lado e ultrapassa; o da frente pode apertar um pouco
   para o lado do ataque, sem fechar a porta. Isso vale
   so entre adversarios: contra o jogador nao ha defesa,
   como ficou na v1.37. Na v1.40 saiu a faixa branca entre
   a paisagem e a pista (o chao encosta no horizonte), o
   movimento da paisagem ficou igual ao do Enduro (curva
   para a direita, imagem para a esquerda, e vice-versa,
   na mesma velocidade do Enduro) e no qualify colocar
   roda na grama soma 0,2 segundo no tempo da volta,
   uma vez por saida. Na v1.41 a paisagem de fundo anda
   de verdade ao contrario da curva (o coeficiente da
   v1.40 era fraco para as curvas daqui e parecia parada)
   e o horizonte encostou na pista, sem a faixa branca
   separando o fundo da pista; o botao de atualizar
   aponta para a pasta publicada projeto-gt-cockpit.
   Na v1.42, quando o qualify acaba o jogo ja vai direto
   para a corrida, com os carros na grade: a contagem das
   luzes so comeca quando o jogador clica em qualquer
   botao (setas, FREIO, Pausar ou tecla no computador).
   Quando a corrida acaba, o jogo fecha no resultado como
   era antes. Na v1.43 todas as 23 pistas ganharam o
   marco caracteristico da
   pista original no horizonte (lago, pagode, roda-gigante,
   estadio, porto, touro, hangar, dunas, curva
   inclinada antiga, castelo, cobertura, Marina Bay, torre
   de observacao, esfera, refletores, hotel e os demais),
   deslizando com a paisagem ao contrario da curva, e
   subidas e descidas onde a pista original tem: perfil
   proprio nas pistas com subida marcada e relevo quase
   zero nas planas. Na v1.45 sairam os tuneis de Suzuka
   e de Monaco, que ficaram estranhos. Na v1.46 a
   derrapagem vale para todos os carros: nas curvas
   fortes eles escorregam um pouco para fora, mudando
   de faixa levemente enquanto continuam derrapando,
   e perdem um pouco mais de velocidade (o jogador,
   9% em vez de 6%). Na v1.47 as curvas puxam um pouco
   mais os carros para fora, para dar o efeito de
   derrapando, sem exagerar: o empurrao da curva no
   jogador subiu um pouco e a escorregada de todos os
   carros na derrapagem ficou um pouco maior.
   Na v1.48 o botao de atualizar aponta para a pasta
   real publicada no GitHub, projeto-gt-cockpit (a
   outra pasta nao existe la), no site
   e no Android. Na v1.49 saiu a punicao por batida:
   bater na traseira nao baixa mais para a 3a marcha,
   o carro so perde um pouco de velocidade, igual a
   derrapagem (9%, recuperando aos poucos), para o
   jogador e para os adversarios. So quem bate perde.
   Tambem na v1.49 o carro mais lento a frente do
   jogador sai da frente, abrindo caminho para ele
   ultrapassar sem precisar enxergar o lado de dentro
   da cabine: comeca a abrir de longe, para o lado
   contrario ao do jogador, sem atravessar por cima de
   outro carro que esteja ao lado. Na v1.50, quando os
   carros a frente estao bem mais lentos que o jogador,
   eles se organizam no minimo em fila dupla, todos do
   mesmo lado da pista, deixando o outro lado livre como
   passagem para ultrapassar. Na v1.51 saiu a ponte de
   trelica (os triangulos) da paisagem do Canada. Na
   v1.52 a paisagem do Canada ganhou montanhas igual
   as do Enduro, em duas camadas andando ao contrario
   da curva, com gelo branco no pico. Na v1.53 a
   paisagem ficou limpa: sairam todos os monumentos
   dos circuitos (ponte, ilhas, estadio, castelo,
   esfera e os demais marcos), que atropelavam as
   arvores e as montanhas e deixavam o fundo bugado.
   Ficam o ceu, as arvores, as montanhas e o resto
   da paisagem de cada cenario. Na v1.54, quando o
   qualify acaba, o jogo sai da tela da pista e abre
   a lista de classificacao do qualify, com os 22
   pilotos, as equipes e os tempos, e um botao para
   iniciar a corrida; ao clicar nele, os carros ja
   aparecem na grade e comeca a contagem das luzes. Na
   v1.55 a aceleracao ficou um pouco mais lenta, para
   as marchas nao trocarem tao rapido, e na derrapagem
   a marcha cai para a 5a, para todos os carros. A
   derrapagem ficou mais longa: continua um pouco
   depois de soltar a direcao. Na v1.56 a derrapagem
   leve (so um toque no botao) perde metade da
   velocidade de antes e nao baixa a marcha; a longa
   e pelo tempo segurando o botao (segurar um pouco
   mais), perde os 9% e cai para a 5a marcha. E a
   roda na grama so conta quando o meio do carro
   estiver em cima da faixa lateral, para o jogador
   enxergar o limite, sem adivinhar onde estao as
   rodas. Na v1.57 da para sentir as subidas e
   descidas: o relevo ficou mais marcado na tela, o
   horizonte acompanha a inclinacao da pista a frente
   (subindo, a pista sobe na tela; descendo, ela cai) e
   o carro perde um pouco de velocidade na subida e
   recupera mais rapido na descida, igual para todos,
   sem passar da velocidade maxima. E nos circuitos
   europeus as arvores da paisagem sao pinheiros,
   como nas florestas de la. Na v1.58 a subida e a
   descida aparecem mais no grafico da pista, como
   de dentro do cockpit: da para ver a ladeira
   chegando de longe e a pista caindo na descida,
   com a face da subida um pouco mais escura e a
   da descida um pouco mais clara. E so o desenho:
   velocidade, marchas e punicoes nao mudaram. Na
   v1.59 a pagina inicial ficou limpa: sairam as
   descricoes do inicio e do final, e no lugar da
   descricao do final entrou a tabela do campeonato
   por equipes (pontos dos 2 pilotos somados). Na
   tabela do campeonato, ao lado do nome de cada
   pista ja feita aparece quem venceu aquela corrida.
   Na v1.60, ao acabar a corrida a tela do jogo fecha
   e abre a tela de classificacao da corrida, com os
   22 pilotos em ordem, as equipes e os pontos, igual
   a classificacao do qualify; no fim do campeonato,
   depois dela vem o podio do campeonato com os fogos.
   Na v1.61 as descricoes e instrucoes que ficavam na
   pagina inicial ganharam um botao Leia-me: a pagina
   continua limpa e os textos abrem numa tela propria,
   com botao para voltar ao menu principal.
   Aceleracao automatica, setas uma de cada lado e FREIO no meio. */

const tela = document.getElementById('jogo');
let ctx = tela.getContext('2d');
const menu = document.getElementById('menu');
const painel = document.getElementById('painel');
const telaLeiaMe = document.getElementById('leia-me');
const controles = document.getElementById('controles');
const botaoPausar = document.getElementById('pausar');
const botaoQualify = document.getElementById('encerrar-qualify');
const campoNome = document.getElementById('nome');
const campoCarro = document.getElementById('carro');
const campoPista = document.getElementById('pista');
const campoVoltas = document.getElementById('voltas');
const textoRecorde = document.getElementById('recorde');
const textoCabine = document.getElementById('descricao-cabine');
const textoCampeonato = document.getElementById('estado-campeonato');
const tabelaEquipesMenu = document.getElementById('tabela-equipes');
const botaoCampeonato = document.getElementById('campeonato');

/* versao atual e endereco da atualizacao, igual ao GT Challenge:
   o botao le o versao.json publicado e baixa o F1-Cockpit.apk
   da mesma pasta, instalando por cima sem perder o campeonato */
const VERSAO_ATUAL = '1.61';
const CODIGO_ATUAL = 62;
const ENDERECO_ATUALIZACAO =
    'https://celsotavares68.github.io/modelos/projeto-gt-cockpit/';

/* ---------- as 11 equipes da Formula 1 em 2026 ----------
   Cada equipe tem a sua pintura (cor, cor escura e cor de detalhe)
   e os seus 2 pilotos reais. O jogador ocupa o lugar do primeiro
   piloto da equipe escolhida; o outro e o companheiro dele. */
const MODELOS = [
    { nome: 'McLaren', cor: '#f47600', escura: '#a34e00', detalhe: '#1c2f5e', sigla: 'Mc',
      pilotos: ['Lando Norris', 'Oscar Piastri'],
      cabine: { painel: '#14161a', filete: '#f47600', volante: 'f1', mostrador: 'digital',
        cambio: 'borboleta', tela: '#ffb37d', luva: '#f47600', capo: 'liso',
        descricao: 'McLaren laranja-papaia, com Norris e Piastri. Cockpit de Fórmula 1: volante de corrida com tela e borboletas, bico e asa dianteira à vista.' } },
    { nome: 'Ferrari', cor: '#d92b2b', escura: '#8f1414', detalhe: '#ffd75e', sigla: 'F',
      pilotos: ['Charles Leclerc', 'Lewis Hamilton'],
      cabine: { painel: '#1c1c20', filete: '#d92b2b', volante: 'f1', mostrador: 'digital',
        cambio: 'borboleta', tela: '#ffd75e', luva: '#d92b2b', capo: 'liso',
        descricao: 'Ferrari vermelha, com Leclerc e Hamilton. Cockpit de Fórmula 1: volante de corrida com tela e borboletas, bico e asa dianteira à vista.' } },
    { nome: 'Red Bull', cor: '#1b2a6b', escura: '#0d1638', detalhe: '#e1062c', sigla: 'RB',
      pilotos: ['Max Verstappen', 'Isack Hadjar'],
      cabine: { painel: '#101a3d', filete: '#ffd75e', volante: 'f1', mostrador: 'digital',
        cambio: 'borboleta', tela: '#ffd75e', luva: '#1b2a6b', capo: 'liso',
        descricao: 'Red Bull azul-marinho com vermelho e amarelo, Verstappen e Hadjar. Cockpit de Fórmula 1: volante de corrida com tela e borboletas, bico e asa dianteira à vista.' } },
    { nome: 'Mercedes', cor: '#b8c4cc', escura: '#2a343c', detalhe: '#27f4d2', sigla: 'M',
      pilotos: ['George Russell', 'Kimi Antonelli'],
      cabine: { painel: '#12262b', filete: '#27f4d2', volante: 'f1', mostrador: 'digital',
        cambio: 'borboleta', tela: '#9ff5e6', luva: '#27f4d2', capo: 'liso',
        descricao: 'Mercedes prata e verde-água, com Russell e Antonelli. Cockpit de Fórmula 1: volante de corrida com tela e borboletas, bico e asa dianteira à vista.' } },
    { nome: 'Aston Martin', cor: '#177a4c', escura: '#0b4a2c', detalhe: '#c9f73a', sigla: 'AM',
      pilotos: ['Fernando Alonso', 'Lance Stroll'],
      cabine: { painel: '#10241a', filete: '#c9f73a', volante: 'f1', mostrador: 'digital',
        cambio: 'borboleta', tela: '#c9f73a', luva: '#177a4c', capo: 'liso',
        descricao: 'Aston Martin verde com verde-limão, Alonso e Stroll. Cockpit de Fórmula 1: volante de corrida com tela e borboletas, bico e asa dianteira à vista.' } },
    { nome: 'Williams', cor: '#1868db', escura: '#0b3a7d', detalhe: '#ffffff', sigla: 'W',
      pilotos: ['Alex Albon', 'Carlos Sainz'],
      cabine: { painel: '#0f2447', filete: '#7db8f0', volante: 'f1', mostrador: 'digital',
        cambio: 'borboleta', tela: '#bfe0ff', luva: '#1868db', capo: 'liso',
        descricao: 'Williams azul, com Albon e Sainz. Cockpit de Fórmula 1: volante de corrida com tela e borboletas, bico e asa dianteira à vista.' } },
    { nome: 'Racing Bulls', cor: '#4d7dd1', escura: '#274a85', detalhe: '#ffffff', sigla: 'RBu',
      pilotos: ['Liam Lawson', 'Arvid Lindblad'],
      cabine: { painel: '#16263f', filete: '#ffffff', volante: 'f1', mostrador: 'digital',
        cambio: 'borboleta', tela: '#bfe0ff', luva: '#4d7dd1', capo: 'liso',
        descricao: 'Racing Bulls azul e branca, com Lawson e Lindblad. Cockpit de Fórmula 1: volante de corrida com tela e borboletas, bico e asa dianteira à vista.' } },
    { nome: 'Alpine', cor: '#f25ca2', escura: '#a82c68', detalhe: '#2b6fd6', sigla: 'A',
      pilotos: ['Pierre Gasly', 'Franco Colapinto'],
      cabine: { painel: '#2b1626', filete: '#f25ca2', volante: 'f1', mostrador: 'digital',
        cambio: 'borboleta', tela: '#ffc2dc', luva: '#f25ca2', capo: 'liso',
        descricao: 'Alpine rosa e azul, com Gasly e Colapinto. Cockpit de Fórmula 1: volante de corrida com tela e borboletas, bico e asa dianteira à vista.' } },
    { nome: 'Haas', cor: '#e8edf2', escura: '#8b95a1', detalhe: '#d92b2b', sigla: 'H',
      pilotos: ['Esteban Ocon', 'Oliver Bearman'],
      cabine: { painel: '#26292f', filete: '#d92b2b', volante: 'f1', mostrador: 'digital',
        cambio: 'borboleta', tela: '#ffd75e', luva: '#e8edf2', capo: 'liso',
        descricao: 'Haas branca, preta e vermelha, com Ocon e Bearman. Cockpit de Fórmula 1: volante de corrida com tela e borboletas, bico e asa dianteira à vista.' } },
    { nome: 'Audi', cor: '#c9ced6', escura: '#6d7885', detalhe: '#e1062c', sigla: 'Au',
      pilotos: ['Nico Hülkenberg', 'Gabriel Bortoleto'],
      cabine: { painel: '#1c1f24', filete: '#e1062c', volante: 'f1', mostrador: 'digital',
        cambio: 'borboleta', tela: '#ffb3c2', luva: '#c9ced6', capo: 'liso',
        descricao: 'Audi prata e vermelha, com Hülkenberg e o brasileiro Bortoleto. Cockpit de Fórmula 1: volante de corrida com tela e borboletas, bico e asa dianteira à vista.' } },
    { nome: 'Cadillac', cor: '#262a30', escura: '#0e1013', detalhe: '#c9a35f', sigla: 'Ca',
      pilotos: ['Sergio Pérez', 'Valtteri Bottas'],
      cabine: { painel: '#191d24', filete: '#c9a35f', volante: 'f1', mostrador: 'digital',
        cambio: 'borboleta', tela: '#e8d9b0', luva: '#262a30', capo: 'liso',
        descricao: 'Cadillac preta e dourada, a equipe nova, com Pérez e Bottas. Cockpit de Fórmula 1: volante de corrida com tela e borboletas, bico e asa dianteira à vista.' } }
];

/* os 22 pilotos reais de 2026, na ordem das equipes acima */
const NOMES_PILOTOS = MODELOS.flatMap((equipe) => equipe.pilotos);

/* As 23 pistas oficiais da Formula 1 em 2026, na ordem do
   calendario (Bahrein e Arabia Saudita canceladas; Sepang voltou).
   Nos circuitos europeus (pinheiros: true) as arvores da
   paisagem sao pinheiros, como nas florestas de la (v1.57).
   O tracado e o desenho de cada circuito: ele aparece no mapa e
   as curvas da corrida sao tiradas dele, curva a curva. O primeiro
   trecho e a reta de largada/chegada. */
const PISTAS = [
    { nome: 'Austrália · Albert Park', descricao: 'Melbourne · parque e lago', cenario: 'floresta',
      ceu: ['#3d8fd1', '#cdeefb'], longe: '#5d8fc4', chao: ['#3f9e4d', '#379145'], noite: false, relevo: 1.5,
      tracado: [[0.18, 0.78], [0.55, 0.85], [0.82, 0.78], [0.90, 0.62], [0.79, 0.50], [0.86, 0.34], [0.72, 0.20], [0.48, 0.16], [0.30, 0.24], [0.35, 0.40], [0.18, 0.48], [0.10, 0.63]] },
    { nome: 'China · Xangai', descricao: 'Curva caracol e reta longa', cenario: 'urbano',
      ceu: ['#7fa8c9', '#e3eef5'], longe: '#6d8aa8', chao: ['#4d9e57', '#43904c'], noite: false, relevo: 0.4,
      tracado: [[0.30, 0.22], [0.62, 0.16], [0.80, 0.26], [0.78, 0.42], [0.62, 0.40], [0.58, 0.56], [0.72, 0.68], [0.88, 0.79], [0.77, 0.90], [0.52, 0.86], [0.40, 0.72], [0.18, 0.78], [0.12, 0.58], [0.24, 0.44], [0.16, 0.30]] },
    { nome: 'Japão · Suzuka', descricao: 'O circuito em forma de oito', cenario: 'floresta',
      ceu: ['#4aa3dd', '#d6f0fb'], longe: '#3d7a52', chao: ['#2e7d32', '#276b2b'], noite: false, relevo: 5,
      perfilAltura: [[0,0],[0.20,0.60],[0.45,1],[0.70,0.50],[0.90,0.20],[1,0]],
      tracado: [[0.57, 0.93], [0.43, 0.93], [0.33, 0.88], [0.30, 0.76], [0.40, 0.64], [0.50, 0.50], [0.63, 0.35], [0.70, 0.22], [0.67, 0.12], [0.57, 0.07], [0.43, 0.07], [0.33, 0.12], [0.30, 0.24], [0.38, 0.36], [0.51, 0.51], [0.64, 0.65], [0.70, 0.79], [0.67, 0.89]] },
    { nome: 'Miami · Hard Rock', descricao: 'Em volta do estádio', cenario: 'praia',
      ceu: ['#2f9fd8', '#d8f4ff'], longe: '#7db8d8', chao: ['#57a86b', '#4c9860'], noite: false, relevo: 0.4,
      tracado: [[0.12, 0.62], [0.38, 0.78], [0.66, 0.66], [0.88, 0.78], [0.92, 0.56], [0.74, 0.44], [0.82, 0.26], [0.62, 0.18], [0.44, 0.30], [0.28, 0.14], [0.14, 0.28], [0.22, 0.46], [0.08, 0.50]] },
    { nome: 'Canadá · Gilles Villeneuve', descricao: 'Ilha no rio, muro dos campeões', cenario: 'rio',
      ceu: ['#3a9ad9', '#dff5ff'], longe: '#5d9e6e', chao: ['#3f9e4d', '#379145'], noite: false, relevo: 0.4,
      tracado: [[0.08, 0.66], [0.36, 0.74], [0.64, 0.64], [0.88, 0.70], [0.94, 0.54], [0.80, 0.44], [0.88, 0.30], [0.68, 0.24], [0.48, 0.34], [0.30, 0.22], [0.12, 0.32], [0.22, 0.48], [0.06, 0.54]] },
    { nome: 'Mônaco · Monte Carlo', descricao: 'Ruas estreitas e o grampo', cenario: 'praia', pinheiros: true,
      ceu: ['#2f9fd8', '#e2f6ff'], longe: '#8a7a68', chao: ['#8c9299', '#7d848c'], noite: false, relevo: 7,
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
      ceu: ['#2b4c7e', '#f2a65a'], longe: '#4a5a74', chao: ['#6b7c8c', '#5d6d7d'], noite: false, relevo: 0.4,
      tracado: [[0.14, 0.78], [0.46, 0.86], [0.76, 0.76], [0.88, 0.56], [0.70, 0.46], [0.82, 0.30], [0.62, 0.20], [0.46, 0.32], [0.30, 0.18], [0.14, 0.32], [0.26, 0.50], [0.10, 0.62]] }
];

/* pontuacao oficial da Formula 1: so os 10 primeiros pontuam,
   25 para o vencedor ate 1 para o decimo; do 11o em diante, zero */
const PONTOS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1,
                0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const VOLTAS_MINIMAS = 3;
const VOLTAS_MAXIMAS = 12;
const VOLTAS_PADRAO = 6;
const VOLTAS_QUALIFY = 3;
const TOTAL_CARROS = 22;
const TAMANHO_TRECHO = 200;
/* relevo mais marcado na tela (v1.57): o perfil de altura
   de cada pista e desenhado com o dobro da altura, para
   sentir a subida e a descida de dentro do carro - antes
   a inclinacao era tao suave que quase nao se percebia.
   As pistas planas continuam planas (relevo quase zero) */
const AMPLIFICACAO_RELEVO = 2;
/* exagero so no desenho (v1.58, pedido do Celso): a
   altura da pista em relacao ao carro e desenhada
   2,3 vezes maior, para ver a subida chegando e a
   descida caindo de dentro do cockpit. A fisica
   (velocidade na subida, marchas, punicoes) usa a
   altura de verdade e nao muda nada */
const EXAGERO_VISUAL_RELEVO = 2.3;
/* camera mais baixa so no desenho (v1.58): sentado
   baixo no cockpit, a face da subida enche mais a
   tela e a descida cai mais, igual a vista de dentro
   do carro de verdade */
const ALTURA_CAMERA_VISUAL = 650;
/* pista bem larga, igual ao GT Challenge: cabem 6 faixas da mesma
   largura, lado a lado (o carro da frente ocupa 1/6 da pista) */
const LARGURA_PISTA = 6000;
const ALTURA_CAMERA = 1180;
const PROFUNDIDADE_CAMERA = 0.84;
/* trechos desenhados a frente (v1.58): de 90 para
   125, para a ladeira aparecer de mais longe */
const TRECHOS_DESENHADOS = 125;
const VELOCIDADE_MAXIMA = 12400;
const PERDA_LATERAL = 3 / 20.25;
/* derrapagem leve x longa (v1.56, desenho do Celso): so um
   toque no botao e leve e perde metade da velocidade de
   antes (4,5% em vez de 9%), sem baixar a marcha; segurar
   o botao um pouco mais (passar de 0,35 segundo derrapando,
   uns 0,5 segundo de botao apertado no total) e longa:
   perde os 9% de antes e a marcha cai para a 5a */
const PERDA_DERRAPAGEM_LEVE = 0.045;
const PERDA_DERRAPAGEM_LONGA = 0.09;
const TEMPO_PARA_DERRAPAGEM_LONGA = 0.35;
/* as arvores e objetos do cenario ficam nesta distancia do centro
   da pista (a mesma usada no desenho). Zonas de saida (v1.16,
   limite refeito na v1.56 a pedido do Celso): a roda na grama
   so conta quando o MEIO do carro estiver em cima da faixa
   lateral (a zebra, que comeca na beira da pista, em 1),
   porque de dentro da cabine nao da para enxergar onde e o
   limite das rodas - o meio do carro sobre a faixa da para
   ver. Antes disso nao pune; com o meio sobre a faixa baixa
   para a 4a marcha; saiu inteiro, passando das arvores,
   baixa para a 2a marcha */
const POSICAO_ARVORES = 1.55;
function saiuInteiroDaPista(x) {
    return Math.abs(x) > POSICAO_ARVORES;
}
function rodaNaGrama(x) {
    return Math.abs(x) >= 1 && !saiuInteiroDaPista(x);
}

let largura = 0;
let altura = 0;
let trechos = [];
let comprimentoPista = 0;
let pilotos = [];
let estado = 'menu';
let estadoAntesPausa = 'corrida';
let modoJogo = 'avulsa';
let modeloJogador = 0;
let pistaAtual = 0;
let voltasCorrida = VOLTAS_PADRAO;
let posicao = 0;
let deslocamentoPaisagem = 0;
/* horizonte subindo e descendo com a inclinacao da pista
   a frente (v1.57): calculado a cada quadro no desenho */
let deslocamentoVerticalPaisagem = 0;
let jogadorX = 0;
let velocidade = 0;
let volta = 1;
let progressoJogador = 0;
let proximaLinhaDeChegada = 0;
let tempoSessao = 0;
let tempoVolta = 0;
let melhorVoltaQualify = 0;
/* recorde de melhor volta de cada pista, guardado no aparelho:
   vale so na corrida, nao no qualify (v1.33); ao bater o
   recorde, o placar de volta/tempo pisca (v1.29).
   Na v1.30 a volta ficou mais longa (minimo de 1 minuto), entao
   os recordes recomecam numa chave nova, sem apagar o campeonato */
let recordeVoltaPista = 0;
let piscaRecorde = 0;
let novoRecordeNaSessao = false;
let cruzouLinhaLargada = false;
let voltasQualifyFeitas = 0;
let posicaoGrade = 22;
let contagem = 0;
/* largada: 6 luzes na faixa suspensa acendem uma a uma e apagam todas
   juntas para largar (qualify e corrida) */
const TEMPO_LUZES_LARGADA = 3.9;
let luzesAcesas = 0;
let volante = 0;
let marcha = 1;
let marchaAnterior = 1;
let trocaMarcha = 0;
let tremida = 0;
let mensagem = '';
let mensagemTempo = 0;
let ultrapassagens = 0;
let perdaVelocidade = 0;
let taxaRecuperacao = 0;
let tocandoLateral = false;
let foraDaPista = false;
let rodaForaDaPista = false;
/* punicao de tempo do qualify (v1.40): roda na grama soma
   0,2s no tempo da volta, uma vez por saida da pista */
let punicaoQualifyNestaSaida = false;
let punicaoTempoQualifyVolta = 0;
let tetoMarcha = 1;
let tetoForaDaPista = 1;
let recuperacaoTeto = 0;
let esperaTeto = 0;
let esperaBatida = 0;
let velocidadeLateralJogador = 0;
let tempoDirecaoCurva = 0;
let derrapando = false;
let tempoDerrapagemRestante = 0;
let tempoDerrapagemAtual = 0;
let derrapagemLonga = false;
let sinalDerrapagem = 1;
let fogos = [];
let ultimoTempo = 0;
let acumulador = 0;
const teclas = { esquerda: false, direita: false, freio: false };

function limitar(valor, minimo, maximo) {
    return Math.max(minimo, Math.min(maximo, valor));
}
/* as voltas da corrida sao as escolhidas no menu (3 a 12); nenhum
   valor guardado pode encurtar a corrida para 1 volta */
function voltasEscolhidas(valor) {
    const numero = Math.round(Number(valor));
    if (!numero) return VOLTAS_PADRAO;
    return limitar(numero, VOLTAS_MINIMAS, VOLTAS_MAXIMAS);
}
function interpolar(a, b, parte) {
    return a + (b - a) * parte;
}
function aumentar(inicio, acrescimo, maximo) {
    let resultado = inicio + acrescimo;
    while (resultado >= maximo) resultado -= maximo;
    while (resultado < 0) resultado += maximo;
    return resultado;
}
function sobrepoe(x1, largura1, x2, largura2) {
    return Math.abs(x1 - x2) < (largura1 + largura2) / 2;
}
function nomeDoJogador() {
    return campoNome.value.trim() || 'Você';
}
function formatarTempo(segundos) {
    const minutos = Math.floor(segundos / 60);
    const resto = Math.floor(segundos % 60);
    const decimos = Math.floor((segundos % 1) * 10);
    return minutos + ':' + String(resto).padStart(2, '0') + '.' + decimos;
}
function lerRecordeVolta(indicePista) {
    const valor = Number(localStorage.getItem(
        'gt_cockpit_recorde_volta_60s_' + indicePista) || 0);
    return valor > 0 ? valor : 0;
}
/* confere a volta que acabou de fechar contra o recorde guardado
   da pista: batendo, guarda o novo recorde e manda o placar
   piscar. Devolve true quando foi recorde novo. So na corrida:
   no qualify a volta nao conta para o recorde da pista. */
function conferirRecordeVolta(tempoDaVolta) {
    if (estado !== 'corrida') return false;
    if (!tempoDaVolta || tempoDaVolta <= 0) return false;
    if (!recordeVoltaPista || tempoDaVolta < recordeVoltaPista) {
        recordeVoltaPista = tempoDaVolta;
        localStorage.setItem('gt_cockpit_recorde_volta_60s_' + pistaAtual,
            String(tempoDaVolta));
        piscaRecorde = 3;
        novoRecordeNaSessao = true;
        return true;
    }
    return false;
}
function lerCampeonato() {
    try {
        const dados = JSON.parse(localStorage.getItem('gt_cockpit_campeonato') || 'null');
        if (dados && Array.isArray(dados.pontos) &&
            dados.pontos.length >= TOTAL_CARROS) {
            /* campeonato comecado com os 24 carros do GT continua:
               ficam os 22 primeiros lugares, a pista e os pontos */
            dados.pontos = dados.pontos.slice(0, TOTAL_CARROS);
            dados.vitorias = (dados.vitorias || []).slice(0, TOTAL_CARROS);
            while (dados.vitorias.length < TOTAL_CARROS) dados.vitorias.push(0);
            dados.modelo = limitar(Number(dados.modelo) || 0, 0, MODELOS.length - 1);
            /* vencedor de cada pista do campeonato (v1.59):
               campeonato comecado antes nao tem os vencedores
               das pistas ja feitas guardados, entao elas ficam
               sem nome; das proximas em diante fica guardado */
            if (!Array.isArray(dados.vencedores)) dados.vencedores = [];
            dados.vencedores = dados.vencedores.slice(0, PISTAS.length)
                .map((id) => (Number.isInteger(id) && id >= 0 &&
                    id < TOTAL_CARROS ? id : null));
            while (dados.vencedores.length < PISTAS.length) {
                dados.vencedores.push(null);
            }
            return dados;
        }
    } catch (erro) { /* campeonato novo */ }
    return null;
}
function campeonatoEncerrado(campeonato) {
    if (!campeonato) return true;
    if (campeonato.proximaPista >= PISTAS.length) return true;
    /* campeonato da versao de 8 pistas ja encerrado continua
       encerrado; um em andamento segue da onde estava */
    return !campeonato.pistasF1 && campeonato.proximaPista >= 8;
}
function guardarCampeonato(campeonato) {
    localStorage.setItem('gt_cockpit_campeonato', JSON.stringify(campeonato));
}
function novoCampeonato() {
    const campeonato = {
        modelo: modeloJogador, nome: nomeDoJogador(), proximaPista: 0,
        pistasF1: true,
        voltas: voltasEscolhidas(voltasCorrida),
        pontos: new Array(TOTAL_CARROS).fill(0),
        vitorias: new Array(TOTAL_CARROS).fill(0),
        vencedores: new Array(PISTAS.length).fill(null)
    };
    guardarCampeonato(campeonato);
    return campeonato;
}

/* ---------- pista: cada circuito com o seu desenho de curvas ---------- */
function ultimoY() {
    return trechos.length === 0 ? 0 : trechos[trechos.length - 1].p2.mundo.y;
}
function adicionarTrecho(curva, y) {
    const n = trechos.length;
    trechos.push({
        indice: n, curva: curva,
        p1: { mundo: { x: 0, y: ultimoY(), z: n * TAMANHO_TRECHO }, camera: {}, tela: {} },
        p2: { mundo: { x: 0, y: y, z: (n + 1) * TAMANHO_TRECHO }, camera: {}, tela: {} },
        cor: Math.floor(n / 3) % 2, recorte: 0
    });
}
function adicionarPista(entrar, manter, sair, curva, alturaFinal) {
    const yInicial = ultimoY();
    const yFinal = yInicial + alturaFinal * TAMANHO_TRECHO;
    const total = entrar + manter + sair;
    for (let n = 0; n < entrar; n++) {
        adicionarTrecho(curva * (n / entrar), interpolar(yInicial, yFinal, n / total));
    }
    for (let n = 0; n < manter; n++) {
        adicionarTrecho(curva, interpolar(yInicial, yFinal, (entrar + n) / total));
    }
    for (let n = 0; n < sair; n++) {
        adicionarTrecho(curva * (1 - n / sair), interpolar(yInicial, yFinal, (entrar + manter + n) / total));
    }
}
/* A pista da corrida nasce do desenho do circuito: cada trecho
   do tracado vira reta do tamanho dele e cada canto do desenho
   vira a curva daquele lugar, para o lado e com a forca do
   desenho. Assim o mapa e a corrida mostram a mesma pista. */
function medidasDoTracado(pista) {
    if (pista._medidas) return pista._medidas;
    const pontos = pista.tracado;
    const comprimentos = [];
    let perimetro = 0;
    for (let i = 0; i < pontos.length; i++) {
        const a = pontos[i];
        const b = pontos[(i + 1) % pontos.length];
        const comprimento = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.01;
        comprimentos.push(comprimento);
        perimetro += comprimento;
    }
    pista._medidas = { comprimentos: comprimentos, perimetro: perimetro };
    return pista._medidas;
}
/* altura relativa da pista numa fracao da volta: perfil
   proprio quando a original tem subida marcada, senao duas
   ondulacoes suaves; comeca e termina no zero */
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

function construirPista(indicePista) {
    const pista = PISTAS[indicePista];
    const pontos = pista.tracado;
    const medidas = medidasDoTracado(pista);
    /* pista comprida: cada volta leva no minimo 1 minuto, mesmo
       andando o tempo todo na velocidade maxima (3750 trechos de
       200 = 750000, que na velocidade maxima da 60,5 segundos) */
    const totalTrechos = 3750;
    const trechosPorAresta = medidas.comprimentos.map((comprimento) =>
        Math.max(28, Math.round(comprimento / medidas.perimetro * totalTrechos)));
    const somaTrechos = trechosPorAresta.reduce((a, b) => a + b, 0);
    const curvas = new Array(somaTrechos).fill(0);
    let inicioAresta = 0;
    const inicios = trechosPorAresta.map((quantidade) => {
        const inicio = inicioAresta;
        inicioAresta += quantidade;
        return inicio;
    });
    /* cada canto do desenho vira uma curva centrada nele */
    for (let i = 0; i < pontos.length; i++) {
        const anterior = pontos[(i + pontos.length - 1) % pontos.length];
        const canto = pontos[i];
        const seguinte = pontos[(i + 1) % pontos.length];
        const v1x = canto[0] - anterior[0];
        const v1y = canto[1] - anterior[1];
        const v2x = seguinte[0] - canto[0];
        const v2y = seguinte[1] - canto[1];
        const cruzado = v1x * v2y - v1y * v2x;
        const escalar = v1x * v2x + v1y * v2y;
        const angulo = Math.atan2(cruzado, escalar);
        if (Math.abs(angulo) < 0.06) continue;
        const forca = Math.sign(angulo) *
            Math.min(5.6, 0.7 + Math.abs(angulo) * 2.7);
        const centro = inicios[i];
        const janela = Math.round(limitar(
            Math.min(trechosPorAresta[(i + pontos.length - 1) % pontos.length],
                trechosPorAresta[i]) * 0.62, 30, 110));
        for (let d = -janela; d <= janela; d++) {
            const indice = ((centro + d) % somaTrechos + somaTrechos) % somaTrechos;
            const perfil = 1 - Math.abs(d) / (janela + 1);
            curvas[indice] += forca * perfil * perfil;
        }
    }
    trechos = [];
    const relevo = (pista.relevo || 2) * TAMANHO_TRECHO *
        AMPLIFICACAO_RELEVO;
    for (let n = 0; n < somaTrechos; n++) {
        const fracao = n / somaTrechos;
        const fracaoSeguinte = (n + 1) / somaTrechos;
        /* subidas e descidas onde a pista original tem (v1.43):
           perfil de altura proprio nas pistas com subida de
           verdade (Eau Rouge, Casino, curva 1 de Austin, subida
           dos boxes de Interlagos e as demais), relevo quase
           zero nas planas e sempre plano na reta de chegada,
           sem acumular altura nem vira ladeira na chegada */
        const y = relevo * alturaRelativaPista(pista, fracao);
        const ySeguinte = relevo *
            alturaRelativaPista(pista, fracaoSeguinte);
        trechos.push({
            indice: n, curva: limitar(curvas[n], -6, 6),
            p1: { mundo: { x: 0, y: y, z: n * TAMANHO_TRECHO }, camera: {}, tela: {} },
            p2: { mundo: { x: 0, y: ySeguinte, z: (n + 1) * TAMANHO_TRECHO }, camera: {}, tela: {} },
            cor: Math.floor(n / 3) % 2, recorte: 0
        });
    }
    comprimentoPista = trechos.length * TAMANHO_TRECHO;
}
function trechoEm(z) {
    const indice = Math.floor(z / TAMANHO_TRECHO) % trechos.length;
    return trechos[(indice + trechos.length) % trechos.length];
}
/* altura da pista num ponto qualquer da volta, interpolando
   entre o comeco e o fim do trecho (v1.57) */
function alturaPistaEm(z) {
    const trecho = trechoEm(z);
    const parte = (((z % TAMANHO_TRECHO) + TAMANHO_TRECHO) %
        TAMANHO_TRECHO) / TAMANHO_TRECHO;
    return interpolar(trecho.p1.mundo.y, trecho.p2.mundo.y, parte);
}
/* inclinacao da pista num ponto: quanto ela sobe (positivo)
   ou desce (negativo) por unidade andada, medido um pouco
   antes e um pouco depois do carro para nao tremer (v1.57) */
function inclinacaoPistaEm(z) {
    return (alturaPistaEm(z + 600) - alturaPistaEm(z - 600)) / 1200;
}

/* ---------- os 22 pilotos ---------- */
function criarPilotos() {
    pilotos = [];
    for (let i = 0; i < TOTAL_CARROS; i++) {
        const modelo = Math.floor(i / 2);
        const ehJogador = modelo === modeloJogador && i % 2 === 0;
        pilotos.push({
            id: i, modelo: modelo, ehJogador: ehJogador,
            nome: ehJogador ? nomeDoJogador() : NOMES_PILOTOS[i],
            habilidade: 0.885 + Math.random() * 0.075,
            estilo: ['agressivo', 'equilibrado', 'conservador'][i % 3],
            faixa: 0, faixaAlvo: 0, progresso: 0, velocidadeAtual: 0,
            passou: false, encostou: false, grade: 0,
            tetoMarcha: 1, recuperacaoTeto: 0, esperaTeto: 0,
            esperaBatida: 0, perdaBatida: 0, saindoDaFrente: false,
            tocandoLateral: false, foraDaPista: false,
            derrapando: false, tempoDerrapagemRestante: 0,
            tempoDerrapagemAtual: 0, derrapagemLonga: false,
            sinalDerrapagem: 1,
            tempoSaindoInteiro: 0, ladoSaindoInteiro: 1, tetoForaDaPista: 1,
            rodaForaDaPista: false,
            /* disputa entre adversarios (v1.39): ataque a outro
               adversario e defesa leve contra esse ataque */
            disputaAlvoId: -1, disputaLado: 0, disputaTempo: 0,
            disputaEspera: (i % 5) * 0.7,
            defesaTempo: 0, defesaEspera: 0, defesaFaixaAlvo: 0
        });
    }
}
function pilotoJogador() {
    return pilotos.find((piloto) => piloto.ehJogador);
}
function posicaoNaCorrida() {
    let lugar = 1;
    for (const piloto of pilotos) {
        if (!piloto.ehJogador && piloto.progresso > progressoJogador) lugar++;
    }
    return lugar;
}

/* ---------- fluxo: menu, qualify, grade, corrida, resultado ---------- */
function salvarEscolhas() {
    localStorage.setItem('gt_cockpit_nome', campoNome.value.trim());
    localStorage.setItem('gt_cockpit_carro', String(modeloJogador));
    localStorage.setItem('gt_cockpit_pista', String(campoPista.value));
    localStorage.setItem('gt_cockpit_voltas', String(voltasCorrida));
}
function esconderTudo() {
    menu.classList.add('escondido');
    painel.classList.add('escondido');
    telaLeiaMe.classList.add('escondido');
    controles.classList.add('escondido');
    botaoPausar.classList.add('escondido');
    botaoQualify.classList.add('escondido');
}
function mostrarControles() {
    controles.classList.remove('escondido');
    botaoPausar.classList.remove('escondido');
    botaoPausar.textContent = '⏸ Pausar';
}
function prepararSessao(modo) {
    modoJogo = modo;
    modeloJogador = Number(campoCarro.value);
    voltasCorrida = voltasEscolhidas(campoVoltas.value);
    if (modo === 'campeonato') {
        let campeonato = lerCampeonato();
        if (!campeonato || campeonatoEncerrado(campeonato)) {
            campeonato = novoCampeonato();
        }
        modeloJogador = campeonato.modelo;
        campoCarro.value = String(modeloJogador);
        voltasCorrida = voltasEscolhidas(campeonato.voltas || voltasCorrida);
        campoVoltas.value = String(voltasCorrida);
        pistaAtual = campeonato.proximaPista;
    } else {
        pistaAtual = Number(campoPista.value);
    }
    salvarEscolhas();
    criarPilotos();
    iniciarQualify();
}
function reiniciarCarro() {
    posicao = 0;
    jogadorX = 0;
    velocidade = 0;
    volta = 1;
    progressoJogador = 0;
    /* a proxima volta so conta ao cruzar a linha de novo, depois
       de percorrer a pista inteira */
    proximaLinhaDeChegada = comprimentoPista;
    tempoSessao = 0;
    tempoVolta = 0;
    recordeVoltaPista = lerRecordeVolta(pistaAtual);
    piscaRecorde = 0;
    novoRecordeNaSessao = false;
    cruzouLinhaLargada = false;
    volante = 0;
    marcha = 1;
    marchaAnterior = 1;
    ultrapassagens = 0;
    perdaVelocidade = 0;
    taxaRecuperacao = 0;
    tocandoLateral = false;
    foraDaPista = false;
    rodaForaDaPista = false;
    punicaoQualifyNestaSaida = false;
    punicaoTempoQualifyVolta = 0;
    tetoMarcha = 1;
    tetoForaDaPista = 1;
    recuperacaoTeto = 0;
    esperaTeto = 0;
    esperaBatida = 0;
    tempoDirecaoCurva = 0;
    derrapando = false;
    tempoDerrapagemRestante = 0;
    tempoDerrapagemAtual = 0;
    derrapagemLonga = false;
    fogos = [];
}
function iniciarQualify() {
    construirPista(pistaAtual);
    reiniciarCarro();
    /* largar antes da faixa suspensa, igual a corrida, para
       enxergar as 6 luzes nela (a primeira volta so fecha
       ao cruzar a linha de novo, depois da pista inteira) */
    progressoJogador = -9500;
    posicao = comprimentoPista + progressoJogador;
    melhorVoltaQualify = 0;
    voltasQualifyFeitas = 0;
    for (const piloto of pilotos) {
        piloto.progresso = -999999;
        piloto.velocidadeAtual = 0;
    }
    estado = 'contagem';
    estadoAntesPausa = 'qualify';
    contagem = TEMPO_LUZES_LARGADA;
    luzesAcesas = 0;
    mensagem = 'QUALIFY · ' + PISTAS[pistaAtual].nome;
    mensagemTempo = 2.4;
    esconderTudo();
    mostrarControles();
    iniciarSom();
}
function encerrarQualify() {
    pararSom();
    /* Posicao real conquistada no qualify, sem limite de 5o lugar:
       cada adversario tem o seu tempo de volta conforme a habilidade
       dele, e a grade sai ordenada pelo tempo de todos os 22.
       Volta muito boa pode dar a pole position.
       Na v1.36 o qualify ficou mais disputado: os tempos dos
       adversarios ficaram bem mais perto do tempo do jogador
       (o melhor deles gira em torno de 1:01, o mais lento em
       torno de 1:05,5), entao a pole nao vem garantida e uma
       volta fraca joga o jogador para o meio do pelotao. */
    const referencia = comprimentoPista / 10150;
    for (const piloto of pilotos) {
        if (piloto.ehJogador) {
            piloto.tempoQualify = melhorVoltaQualify || referencia * 1.2;
        } else {
            const parteHabilidade = limitar(
                (piloto.habilidade - 0.885) / 0.075, 0, 1);
            const fator = 0.888 - parteHabilidade * 0.058 +
                (Math.random() - 0.5) * 0.012;
            piloto.tempoQualify = referencia * fator;
        }
    }
    const grade = pilotos.slice()
        .sort((a, b) => a.tempoQualify - b.tempoQualify);
    grade.forEach((piloto, indice) => { piloto.grade = indice + 1; });
    posicaoGrade = pilotoJogador().grade;
    /* qualify acabou (v1.54): sai da tela do jogo e abre a
       lista de classificacao, com um botao para iniciar a
       corrida; so ao clicar nele os carros aparecem na
       grade e comeca a contagem das luzes */
    mostrarClassificacaoQualify(grade);
}
function mostrarClassificacaoQualify(grade) {
    estado = 'grade';
    mensagem = '';
    mensagemTempo = 0;
    for (const nome of Object.keys(teclas)) teclas[nome] = false;
    const jogador = pilotoJogador();
    const linhas = grade.map((piloto, indice) => ({
        texto: (indice + 1) + 'º · ' + piloto.nome,
        valor: MODELOS[piloto.modelo].nome + ' · ' +
            formatarTempo(piloto.tempoQualify),
        jogador: piloto.ehJogador,
        podio: indice < 3
    }));
    esconderTudo();
    mostrarPainel('Classificação do qualify',
        PISTAS[pistaAtual].nome + ' · você larga em ' +
            posicaoGrade + 'º de 22 · seu tempo ' +
            formatarTempo(jogador.tempoQualify) +
            ' · corrida de ' + voltasCorrida + ' voltas',
        linhas, '🏁 Iniciar a corrida',
        () => iniciarCorrida(false),
        { somenteBotaoPrincipal: true, painelQualify: true });
}
function iniciarCorrida(aguardarBotao) {
    voltasCorrida = voltasEscolhidas(voltasCorrida);
    construirPista(pistaAtual);
    reiniciarCarro();
    /* na largada todos os carros ficam antes da faixa de luzes:
       o pole logo antes dela e os demais atras, na ordem da grade.
       A primeira volta so fecha ao cruzar a faixa de novo, depois
       de percorrer a pista inteira (proximaLinhaDeChegada continua
       em comprimentoPista, com o progresso inicial negativo) */
    progressoJogador = -(9500 + (posicaoGrade - 1) * 950);
    posicao = comprimentoPista + progressoJogador;
    for (const piloto of pilotos) {
        piloto.progresso = -(9500 + (piloto.grade - 1) * 950);
        piloto.faixa = piloto.grade % 2 === 0 ? 0.5 : -0.5;
        piloto.faixaAlvo = piloto.faixa;
        piloto.velocidadeAtual = 0;
        piloto.passou = piloto.progresso < progressoJogador;
        piloto.encostou = false;
        piloto.tetoMarcha = 1;
        piloto.recuperacaoTeto = 0;
        piloto.esperaTeto = 0;
        piloto.esperaBatida = 0;
        piloto.perdaBatida = 0;
        piloto.saindoDaFrente = false;
        piloto.tocandoLateral = false;
        piloto.foraDaPista = false;
        piloto.rodaForaDaPista = false;
        piloto.derrapando = false;
        piloto.tempoDerrapagemRestante = 0;
        piloto.tempoDerrapagemAtual = 0;
        piloto.derrapagemLonga = false;
        piloto.tetoForaDaPista = 1;
        piloto.tempoSaindoInteiro = 0;
        piloto.disputaAlvoId = -1;
        piloto.disputaLado = 0;
        piloto.disputaTempo = 0;
        piloto.disputaEspera = (piloto.id % 5) * 0.7;
        piloto.defesaTempo = 0;
        piloto.defesaEspera = 0;
        piloto.defesaFaixaAlvo = piloto.faixa;
    }
    jogadorX = posicaoGrade % 2 === 0 ? 0.5 : -0.5;
    estadoAntesPausa = 'corrida';
    contagem = TEMPO_LUZES_LARGADA;
    luzesAcesas = 0;
    esconderTudo();
    mostrarControles();
    if (aguardarBotao) {
        /* vindo do qualify (v1.42): ja esta na grade da corrida,
           esperando; a contagem so comeca ao clicar em qualquer
           botao, para o jogador largar quando estiver pronto */
        estado = 'aguardando';
        mensagem = 'Você larga em ' + posicaoGrade +
            'º de 22 · toque em qualquer botão para a contagem';
        mensagemTempo = 999;
        pararSom();
    } else {
        estado = 'contagem';
        mensagem = PISTAS[pistaAtual].nome + ' · ' + voltasCorrida + ' voltas';
        mensagemTempo = 2.4;
        iniciarSom();
    }
}
/* qualquer botao comeca a contagem das luzes da corrida:
   setas, FREIO, Pausar ou qualquer tecla no computador */
function comecarContagemCorrida() {
    if (estado !== 'aguardando') return false;
    estado = 'contagem';
    contagem = TEMPO_LUZES_LARGADA;
    luzesAcesas = 0;
    mensagem = PISTAS[pistaAtual].nome + ' · ' + voltasCorrida + ' voltas';
    mensagemTempo = 2.4;
    iniciarSom();
    return true;
}
function classificacaoFinal() {
    const lista = pilotos.slice().sort((a, b) => {
        const progressoA = a.ehJogador ? progressoJogador : a.progresso;
        const progressoB = b.ehJogador ? progressoJogador : b.progresso;
        return progressoB - progressoA;
    });
    lista.forEach((piloto, indice) => { piloto.posicaoFinal = indice + 1; });
    return lista;
}
function terminarCorrida() {
    estado = 'fim';
    pararSom();
    /* corrida acabou (v1.60): fecha a tela do jogo e abre
       a tela de classificacao da corrida, sem o cockpit
       nem a pista atras do painel */
    mensagem = '';
    mensagemTempo = 0;
    for (const nome of Object.keys(teclas)) teclas[nome] = false;
    const lista = classificacaoFinal();
    const jogador = pilotoJogador();
    const lugar = jogador.posicaoFinal;
    const chave = 'gt_cockpit_melhor_f1_60s_' + pistaAtual;
    const melhor = Number(localStorage.getItem(chave) || 0);
    if (!melhor || tempoSessao < melhor) {
        localStorage.setItem(chave, String(Math.round(tempoSessao)));
    }
    const titulo = 'Classificação da corrida';
    let texto = (lugar === 1 ? '🏆 Você venceu! · ' : '') +
        PISTAS[pistaAtual].nome + ' · você terminou em ' + lugar + 'º de 22 · ' +
        PONTOS[lugar - 1] + ' pontos · tempo ' + formatarTempo(tempoSessao) +
        ' · ' + ultrapassagens + ' ultrapassagens' +
        (novoRecordeNaSessao
            ? ' · 🏆 novo recorde de volta da pista: ' +
                formatarTempo(recordeVoltaPista)
            : (recordeVoltaPista
                ? ' · recorde de volta da pista: ' +
                    formatarTempo(recordeVoltaPista)
                : ''));
    let textoBotao = 'Correr de novo';
    let acaoBotao = () => prepararSessao('avulsa');
    if (modoJogo === 'campeonato') {
        const campeonato = lerCampeonato() || novoCampeonato();
        for (const piloto of lista) {
            campeonato.pontos[piloto.id] += PONTOS[piloto.posicaoFinal - 1];
            if (piloto.posicaoFinal === 1) campeonato.vitorias[piloto.id]++;
        }
        if (!Array.isArray(campeonato.vencedores)) {
            campeonato.vencedores = new Array(PISTAS.length).fill(null);
        }
        campeonato.vencedores[pistaAtual] = lista[0].id;
        campeonato.proximaPista = pistaAtual + 1;
        guardarCampeonato(campeonato);
        if (campeonato.proximaPista >= PISTAS.length) {
            const tabela = tabelaCampeonato(campeonato);
            const campeao = tabela[0];
            const textoPodio = 'Campeão: ' + campeao.nome + ' (' +
                MODELOS[campeao.modelo].nome +
                ') · você terminou em ' +
                tabela.find((piloto) => piloto.ehJogador).posicaoTabela +
                'º no campeonato';
            texto += ' · ' + textoPodio;
            /* primeiro a classificacao desta corrida; o podio
               do campeonato, com os fogos, vem no botao */
            textoBotao = '🏆 Ver pódio do campeonato';
            acaoBotao = () => {
                lancarFogos();
                tocarFogos();
                esconderTudo();
                mostrarPainel('🏆 Pódio do campeonato', textoPodio,
                    linhasPodio(tabela), 'Novo campeonato',
                    () => { novoCampeonato(); prepararSessao('campeonato'); });
            };
            esconderTudo();
            mostrarPainel(titulo, texto, linhasPodio(lista),
                textoBotao, acaoBotao, { classificacaoCorrida: true });
            atualizarMenu();
            return;
        }
        texto += ' · próxima pista: ' + PISTAS[campeonato.proximaPista].nome;
        textoBotao = 'Próxima pista · ' + PISTAS[campeonato.proximaPista].nome;
        acaoBotao = () => prepararSessao('campeonato');
    }
    esconderTudo();
    mostrarPainel(titulo, texto, linhasPodio(lista), textoBotao, acaoBotao,
        { classificacaoCorrida: true });
    atualizarMenu();
}
function linhasPodio(lista) {
    const medalhas = ['🥇', '🥈', '🥉'];
    return lista.map((piloto, indice) => ({
        texto: (medalhas[indice] ? medalhas[indice] + ' ' : '') +
            (indice + 1) + 'º · ' + piloto.nome,
        valor: MODELOS[piloto.modelo].nome + ' · ' +
            (piloto.pontosTabela !== undefined
                ? piloto.pontosTabela + ' pts'
                : PONTOS[indice] + ' pts'),
        jogador: piloto.ehJogador,
        podio: indice < 3
    }));
}
function tabelaCampeonato(campeonato) {
    const lista = [];
    for (let i = 0; i < TOTAL_CARROS; i++) {
        const modelo = Math.floor(i / 2);
        const ehJogador = modelo === campeonato.modelo && i % 2 === 0;
        lista.push({
            id: i, modelo: modelo, ehJogador: ehJogador,
            nome: ehJogador ? (campeonato.nome || nomeDoJogador()) : NOMES_PILOTOS[i],
            pontosTabela: campeonato.pontos[i],
            vitorias: campeonato.vitorias[i] || 0
        });
    }
    lista.sort((a, b) => b.pontosTabela - a.pontosTabela || b.vitorias - a.vitorias);
    lista.forEach((piloto, indice) => { piloto.posicaoTabela = indice + 1; });
    return lista;
}
/* nome de quem venceu uma pista do campeonato, para
   aparecer ao lado do nome da pista na tabela */
function nomeVencedorPista(campeonato, indicePista) {
    const id = campeonato.vencedores
        ? campeonato.vencedores[indicePista] : null;
    if (!Number.isInteger(id) || id < 0 || id >= TOTAL_CARROS) return '';
    const modelo = Math.floor(id / 2);
    const ehJogador = modelo === campeonato.modelo && id % 2 === 0;
    const nome = ehJogador
        ? (campeonato.nome || nomeDoJogador()) : NOMES_PILOTOS[id];
    return nome + ' (' + MODELOS[modelo].nome + ')';
}
/* campeonato por equipes: pontos e vitorias dos 2 pilotos
   de cada equipe somados, da maior para a menor */
function tabelaEquipes(campeonato) {
    const lista = MODELOS.map((equipe, modelo) => ({
        modelo: modelo,
        nome: equipe.nome,
        cor: equipe.cor,
        pontos: campeonato
            ? campeonato.pontos[modelo * 2] +
                campeonato.pontos[modelo * 2 + 1] : 0,
        vitorias: campeonato
            ? (campeonato.vitorias[modelo * 2] || 0) +
                (campeonato.vitorias[modelo * 2 + 1] || 0) : 0,
        ehJogador: campeonato
            ? modelo === campeonato.modelo : modelo === modeloJogador
    }));
    lista.sort((a, b) => b.pontos - a.pontos ||
        b.vitorias - a.vitorias || a.modelo - b.modelo);
    lista.forEach((equipe, indice) => { equipe.posicao = indice + 1; });
    return lista;
}
/* tabela por equipes no final da pagina inicial, no lugar
   da descricao que saiu (v1.59) */
function desenharTabelaEquipesMenu(campeonato) {
    if (!tabelaEquipesMenu) return;
    tabelaEquipesMenu.innerHTML = '';
    const cabecalho = document.createElement('div');
    cabecalho.className = 'linha-equipe linha-cabecalho-equipes';
    const tituloEquipe = document.createElement('span');
    tituloEquipe.textContent = 'Equipe';
    const tituloPontos = document.createElement('span');
    tituloPontos.textContent = 'Vitórias · Pontos';
    cabecalho.appendChild(tituloEquipe);
    cabecalho.appendChild(tituloPontos);
    tabelaEquipesMenu.appendChild(cabecalho);
    for (const equipe of tabelaEquipes(campeonato)) {
        const linha = document.createElement('div');
        linha.className = 'linha-equipe' +
            (equipe.ehJogador ? ' linha-jogador' : '');
        const esquerda = document.createElement('span');
        esquerda.className = 'nome-equipe-tabela';
        const marca = document.createElement('span');
        marca.className = 'marca-cor-equipe';
        marca.style.background = equipe.cor;
        const nome = document.createElement('span');
        nome.textContent = equipe.posicao + 'º · ' + equipe.nome;
        esquerda.appendChild(marca);
        esquerda.appendChild(nome);
        const direita = document.createElement('span');
        direita.textContent = equipe.vitorias +
            (equipe.vitorias === 1 ? ' vitória · ' : ' vitórias · ') +
            equipe.pontos + ' pts';
        linha.appendChild(esquerda);
        linha.appendChild(direita);
        tabelaEquipesMenu.appendChild(linha);
    }
}
let acaoPainel = null;
function mostrarPainel(titulo, texto, linhas, textoBotao, acao, opcoes) {
    const somenteBotaoPrincipal = !!(opcoes && opcoes.somenteBotaoPrincipal);
    painel.classList.toggle('painel-qualify',
        !!(opcoes && opcoes.painelQualify));
    painel.classList.toggle('painel-corrida',
        !!(opcoes && opcoes.classificacaoCorrida));
    document.getElementById('titulo-painel').textContent = titulo;
    document.getElementById('texto-painel').textContent = texto;
    const lista = document.getElementById('lista-painel');
    lista.innerHTML = '';
    for (const linha of linhas) {
        const div = document.createElement('div');
        div.className = 'linha-lista' + (linha.jogador ? ' linha-jogador' : '') +
            (linha.podio ? ' linha-podio' : '');
        const esquerda = document.createElement('span');
        esquerda.textContent = linha.texto;
        const direita = document.createElement('span');
        direita.textContent = linha.valor;
        div.appendChild(esquerda);
        div.appendChild(direita);
        lista.appendChild(div);
    }
    const botao = document.getElementById('botao-principal-painel');
    botao.textContent = textoBotao;
    acaoPainel = acao;
    document.getElementById('botao-tabela-painel').classList.toggle(
        'escondido', somenteBotaoPrincipal || !lerCampeonato());
    document.getElementById('voltar-menu').classList.toggle(
        'escondido', somenteBotaoPrincipal);
    painel.classList.remove('escondido');
}
function mostrarTabela() {
    const campeonato = lerCampeonato();
    esconderTudo();
    if (!campeonato) {
        mostrarPainel('Tabela do campeonato',
            'Nenhum campeonato em andamento. Toque em Campeonato para começar pelas 23 pistas.',
            [], 'Voltar ao menu principal', voltarAoMenu);
        return;
    }
    const feitas = Math.min(campeonato.proximaPista, PISTAS.length);
    const linhasPistas = PISTAS.map((pista, indice) => {
        const vencedor = indice < feitas
            ? nomeVencedorPista(campeonato, indice) : '';
        return {
            texto: (indice < feitas ? '✓ ' : '') + (indice + 1) + '. ' +
                pista.nome + (vencedor ? ' · 🏆 ' + vencedor : ''),
            valor: indice < feitas ? 'feita'
                : (indice === feitas ? 'próxima' : '')
        };
    });
    const tabela = tabelaCampeonato(campeonato);
    mostrarPainel('Tabela do campeonato',
        feitas + ' de 23 pistas feitas' +
            (!campeonatoEncerrado(campeonato) ? ' · próxima: ' + PISTAS[feitas].nome : ' · campeonato encerrado'),
        linhasPistas.concat(linhasPodio(tabela)),
        !campeonatoEncerrado(campeonato) ? 'Continuar · ' + PISTAS[feitas].nome : 'Novo campeonato',
        () => {
            if (campeonatoEncerrado(campeonato)) novoCampeonato();
            prepararSessao('campeonato');
        });
}
/* Leia-me (v1.61): descricoes e instrucoes do jogo,
   fora da pagina inicial limpa */
function mostrarLeiaMe() {
    esconderTudo();
    telaLeiaMe.classList.remove('escondido');
    telaLeiaMe.scrollTop = 0;
}
function voltarAoMenu() {
    estado = 'menu';
    pararSom();
    esconderTudo();
    menu.classList.remove('escondido');
    atualizarMenu();
}
function atualizarMenu() {
    modeloJogador = Number(campoCarro.value);
    marcarGradesMenu();
    textoCabine.textContent = MODELOS[modeloJogador].cabine.descricao;
    const campeonato = lerCampeonato();
    if (campeonato && !campeonatoEncerrado(campeonato)) {
        const tabela = tabelaCampeonato(campeonato);
        const jogador = tabela.find((piloto) => piloto.ehJogador);
        textoCampeonato.textContent = 'Campeonato em andamento: ' +
            campeonato.proximaPista + ' de 23 pistas · você está em ' +
            jogador.posicaoTabela + 'º com ' + jogador.pontosTabela +
            ' pontos · próxima: ' + PISTAS[campeonato.proximaPista].nome;
        botaoCampeonato.textContent = '🏆 Continuar campeonato · ' +
            PISTAS[campeonato.proximaPista].nome;
    } else if (campeonato) {
        textoCampeonato.textContent = 'Campeonato encerrado. Toque em Campeonato para começar outro.';
        botaoCampeonato.textContent = '🏆 Novo campeonato · 23 pistas';
    } else {
        textoCampeonato.textContent = '';
        botaoCampeonato.textContent = '🏆 Campeonato · 23 pistas';
    }
    const melhor = Number(localStorage.getItem('gt_cockpit_melhor_f1_60s_' + campoPista.value) || 0);
    const recordeVolta = lerRecordeVolta(Number(campoPista.value));
    const partesRecorde = [];
    if (recordeVolta) {
        partesRecorde.push('🏆 Recorde de melhor volta em ' +
            PISTAS[Number(campoPista.value)].nome + ': ' +
            formatarTempo(recordeVolta));
    }
    if (melhor) {
        partesRecorde.push('Seu melhor tempo de corrida nessa pista: ' +
            formatarTempo(melhor));
    }
    textoRecorde.textContent = partesRecorde.join(' · ');
    desenharTabelaEquipesMenu(campeonato);
}

/* ---------- sons gerados, sem arquivo ---------- */
let audio = null;
let oscilador = null;
let ganhoMotor = null;
let filtroMotor = null;
let osciladorDerrapagem = null;
let ganhoDerrapagem = null;

function iniciarSom() {
    try {
        if (!audio) {
            audio = new (window.AudioContext || window.webkitAudioContext)();
            oscilador = audio.createOscillator();
            oscilador.type = 'sawtooth';
            filtroMotor = audio.createBiquadFilter();
            filtroMotor.type = 'lowpass';
            filtroMotor.frequency.value = 700;
            ganhoMotor = audio.createGain();
            ganhoMotor.gain.value = 0;
            oscilador.connect(filtroMotor).connect(ganhoMotor).connect(audio.destination);
            oscilador.start();
            osciladorDerrapagem = audio.createOscillator();
            osciladorDerrapagem.type = 'sawtooth';
            osciladorDerrapagem.frequency.value = 72;
            ganhoDerrapagem = audio.createGain();
            ganhoDerrapagem.gain.value = 0;
            const filtro = audio.createBiquadFilter();
            filtro.type = 'bandpass';
            filtro.frequency.value = 320;
            osciladorDerrapagem.connect(filtro).connect(ganhoDerrapagem).connect(audio.destination);
            osciladorDerrapagem.start();
        }
        if (audio.state === 'suspended') audio.resume();
    } catch (erro) {
        audio = null;
    }
}
function atualizarSom(rpm) {
    if (!audio || !oscilador) return;
    const ligado = estado === 'corrida' || estado === 'qualify' ||
        estado === 'contagem' || estado === 'aguardando';
    oscilador.frequency.value = 55 + rpm * 0.045;
    filtroMotor.frequency.value = 500 + rpm * 0.35;
    ganhoMotor.gain.value = ligado ? 0.035 + (velocidade / VELOCIDADE_MAXIMA) * 0.05 : 0;
    ganhoDerrapagem.gain.value = derrapando && ligado ? 0.055 : 0;
}
function pararSom() {
    if (ganhoMotor) ganhoMotor.gain.value = 0;
    if (ganhoDerrapagem) ganhoDerrapagem.gain.value = 0;
}
/* bipe de cada luz da faixa; ao apagar todas, um bipe mais
   alto e um pouco mais longo, marcando a largada */
function tocarBipeLuz(apagaram) {
    try {
        if (!audio) return;
        const fonte = audio.createOscillator();
        const ganho = audio.createGain();
        fonte.type = 'sine';
        fonte.frequency.value = apagaram ? 880 : 440;
        ganho.gain.setValueAtTime(0.10, audio.currentTime);
        ganho.gain.exponentialRampToValueAtTime(0.001,
            audio.currentTime + (apagaram ? 0.45 : 0.18));
        fonte.connect(ganho).connect(audio.destination);
        fonte.start();
        fonte.stop(audio.currentTime + (apagaram ? 0.5 : 0.2));
    } catch (erro) { /* sem som, as luzes continuam */ }
}
/* saiu do jogo (trocou de aplicativo, minimizou ou bloqueou a
   tela): o som desliga na hora e so volta ao retornar */
function desligarSomAoSair() {
    pararSom();
    if (audio && audio.state === 'running') audio.suspend();
}
function religarSomAoVoltar() {
    if (estado === 'corrida' || estado === 'qualify' ||
            estado === 'contagem' || estado === 'aguardando') {
        iniciarSom();
    }
}
function tocarFogos() {
    try {
        iniciarSom();
        if (!audio) return;
        for (let i = 0; i < 7; i++) {
            const inicio = audio.currentTime + i * 0.45;
            const fonte = audio.createOscillator();
            const ganho = audio.createGain();
            fonte.type = 'sine';
            fonte.frequency.setValueAtTime(90, inicio);
            fonte.frequency.exponentialRampToValueAtTime(38, inicio + 0.35);
            ganho.gain.setValueAtTime(0.16, inicio);
            ganho.gain.exponentialRampToValueAtTime(0.001, inicio + 0.4);
            fonte.connect(ganho).connect(audio.destination);
            fonte.start(inicio);
            fonte.stop(inicio + 0.45);
        }
    } catch (erro) { /* sem som, a comemoracao continua */ }
}
function lancarFogos() {
    fogos = [];
    const cores = ['#ffd94d', '#ffffff', '#5ee06e', '#ff5a5a', '#6ec6ff'];
    for (let explosao = 0; explosao < 9; explosao++) {
        const centroX = 0.12 + Math.random() * 0.76;
        const centroY = 0.10 + Math.random() * 0.35;
        for (let i = 0; i < 26; i++) {
            const angulo = Math.PI * 2 * i / 26;
            fogos.push({
                x: centroX, y: centroY,
                vx: Math.cos(angulo) * (0.05 + Math.random() * 0.08),
                vy: Math.sin(angulo) * (0.05 + Math.random() * 0.08),
                vida: 1.6 + explosao * 0.35, cor: cores[explosao % cores.length]
            });
        }
    }
}

/* ---------- marcha e giro do motor ---------- */
const LIMITES_MARCHA = [0, 0.14, 0.28, 0.44, 0.62, 0.82, 1.01];
function calcularMarchaRpm() {
    const parte = velocidade / VELOCIDADE_MAXIMA;
    let nova = 1;
    for (let i = 1; i <= 6; i++) {
        if (parte >= LIMITES_MARCHA[i - 1] && parte < LIMITES_MARCHA[i]) nova = i;
    }
    if (parte >= 0.82) nova = 6;
    if (nova !== marcha) {
        marchaAnterior = marcha;
        marcha = nova;
        trocaMarcha = 1;
    }
    const inicio = LIMITES_MARCHA[marcha - 1];
    const fim = LIMITES_MARCHA[marcha];
    const dentro = limitar((parte - inicio) / Math.max(0.01, fim - inicio), 0, 1);
    return 1800 + dentro * 6200;
}
function aplicarPunicao(perda, segundosRecuperacao) {
    perdaVelocidade = Math.max(perdaVelocidade, perda);
    taxaRecuperacao = perda / segundosRecuperacao;
}
/* punicao por marcha (v1.12): a velocidade cai ate caber na marcha
   indicada e so volta a subir conforme o teto se recupera -
   o meio do carro sobre a faixa lateral (roda na grama)
   baixa para a 4a, saiu inteiro (passando das arvores)
   baixa para a 2a. Bater na traseira nao baixa marcha
   desde a v1.49: so perde um pouco de velocidade, igual
   a derrapagem longa. Antes do meio chegar na faixa
   lateral nao pune, e batida lateral tambem nao */
function aplicarPunicaoMarcha(marchaAlvo, recuperacao, texto, espera) {
    tetoMarcha = Math.min(tetoMarcha, LIMITES_MARCHA[marchaAlvo] - 0.01);
    recuperacaoTeto = Math.max(recuperacaoTeto, recuperacao);
    esperaTeto = Math.max(esperaTeto, espera || 0);
    mensagem = texto;
    mensagemTempo = 1.4;
}
/* punicao de tempo so no qualify (v1.40): colocar roda na
   grama soma 0,2 segundo no tempo da volta que esta sendo
   feita, uma vez por saida (sair inteiro na mesma saida
   nao soma de novo). Na corrida nao ha essa punicao */
function aplicarPunicaoTempoQualify() {
    if (estado !== 'qualify' || punicaoQualifyNestaSaida) return false;
    punicaoQualifyNestaSaida = true;
    punicaoTempoQualifyVolta += 0.2;
    if (cruzouLinhaLargada) tempoVolta += 0.2;
    return true;
}
/* as mesmas penalidades de marcha valem para os adversarios:
   o meio do carro sobre a faixa lateral (roda na grama)
   baixa para a 4a, saiu inteiro (passando das arvores)
   baixa para a 2a. Bater na traseira nao baixa marcha
   desde a v1.49: so perde um pouco de velocidade, igual
   a derrapagem longa. Antes do meio chegar na faixa
   lateral nao pune, e batida lateral tambem nao */
function aplicarPunicaoMarchaPiloto(piloto, marchaAlvo, recuperacao, espera) {
    piloto.tetoMarcha = Math.min(piloto.tetoMarcha,
        LIMITES_MARCHA[marchaAlvo] - 0.01);
    piloto.recuperacaoTeto = Math.max(piloto.recuperacaoTeto, recuperacao);
    piloto.esperaTeto = Math.max(piloto.esperaTeto, espera || 0);
}

/* marcha em que o carro esta, pela velocidade do momento */
function marchaPelaVelocidade(parteVelocidade) {
    let atual = 1;
    for (let i = 1; i <= 6; i++) {
        if (parteVelocidade >= LIMITES_MARCHA[i - 1] &&
            parteVelocidade < LIMITES_MARCHA[i]) atual = i;
    }
    if (parteVelocidade >= LIMITES_MARCHA[5]) atual = 6;
    return atual;
}
/* sair inteiro da pista, passando das arvores, baixa
   direto para a 2a marcha */
function marchaAposSairInteiro(parteVelocidade) {
    return 2;
}

/* ---------- atualizacao pelo relogio, passos fixos ---------- */
function atualizar(dt) {
    if (fogos.length) {
        for (const particula of fogos) {
            particula.x += particula.vx * dt;
            particula.y += particula.vy * dt + 0.018 * dt;
            particula.vida -= dt;
        }
        fogos = fogos.filter((particula) => particula.vida > 0);
    }
    if (estado === 'aguardando') {
        /* na grade, esperando qualquer botao para a contagem:
           os carros ficam parados e o motor em marcha lenta */
        volante *= 0.9;
        atualizarSom(3200 + Math.sin(performance.now() / 90) * 900);
        return;
    }
    if (estado === 'contagem') {
        contagem -= dt;
        volante *= 0.9;
        if (mensagemTempo > 0) mensagemTempo -= dt;
        /* as 6 luzes da faixa acendem uma a uma, a cada 0,6s;
           com as 6 acesas, espera um instante e apagam todas
           juntas: apagou, largou */
        const decorridoLuzes = TEMPO_LUZES_LARGADA - contagem;
        const acesasAgora = contagem <= 0 ? 0 :
            Math.max(0, Math.min(6,
                Math.floor((decorridoLuzes - 0.2) / 0.6) + 1));
        if (acesasAgora > luzesAcesas) tocarBipeLuz(false);
        luzesAcesas = acesasAgora;
        if (contagem <= 0) {
            estado = estadoAntesPausa;
            tocarBipeLuz(true);
            mensagem = estado === 'qualify' ? 'QUALIFY · volta 1 de 3' : 'LARGADA!';
            mensagemTempo = 1.4;
        }
        atualizarSom(3200 + Math.sin(performance.now() / 90) * 900);
        return;
    }
    if (estado !== 'qualify' && estado !== 'corrida') return;

    tempoSessao += dt;
    tempoVolta += dt;
    if (piscaRecorde > 0) piscaRecorde = Math.max(0, piscaRecorde - dt);
    if (mensagemTempo > 0) mensagemTempo -= dt;
    if (trocaMarcha > 0) trocaMarcha = Math.max(0, trocaMarcha - dt * 3.2);
    if (perdaVelocidade > 0) {
        perdaVelocidade = Math.max(0, perdaVelocidade - taxaRecuperacao * dt);
    }
    if (esperaBatida > 0) esperaBatida = Math.max(0, esperaBatida - dt);

    const trechoJogador = trechoEm(posicao);
    /* inclinacao onde o carro esta (v1.57): na subida ele
       perde um pouco de velocidade e acelera mais devagar;
       na descida acelera mais rapido, sem passar da
       velocidade maxima. Vale igual para os adversarios */
    const inclinacaoJogador = inclinacaoPistaEm(posicao);
    const direcao = (teclas.direita ? 1 : 0) - (teclas.esquerda ? 1 : 0);
    volante += (direcao * 2.15 - volante) * Math.min(1, dt * 9);
    const parteVelocidade = velocidade / VELOCIDADE_MAXIMA;

    /* derrapada na curva (v1.36, correcao v1.38): passar de
       90 graus com o volante numa curva forte faz o carro
       derrapar - som da derrapagem, escorregada para fora
       da curva e perda de velocidade enquanto o volante
       ficar alem dos 90 graus (leve ou longa, v1.56). Chegar exatamente
       aos 90 nao derrapa. Soltando a direcao (o volante
       volta para 90 graus ou menos), a derrapada para e a
       velocidade se recupera. Em reta ou curva fraca nao
       derrapa. */
    const anguloVolante = Math.abs(volante) * 180 / Math.PI;
    const derrapandoAgora = anguloVolante > 90 &&
        Math.abs(trechoJogador.curva) > 2.2 && parteVelocidade > 0.45;
    if (derrapandoAgora && !derrapando && mensagemTempo <= 0) {
        mensagem = 'Derrapou! Passou de 90°';
        mensagemTempo = 1;
    }
    /* derrapagem leve x longa (v1.56, desenho do Celso):
       o que caracteriza e o tempo segurando o botao. So
       um toque e leve: perde metade da velocidade de
       antes (4,5%) e nao baixa a marcha. Segurar um
       pouco mais (passar de 0,35 segundo derrapando) e
       longa: perde os 9% e a marcha cai para a 5a. A
       longa continua por mais 0,8 segundo depois de
       soltar a direcao (v1.55), escorregando para o
       mesmo lado; a leve firma logo, em 0,2 segundo */
    if (derrapandoAgora) {
        tempoDerrapagemAtual += dt;
        sinalDerrapagem = Math.sign(trechoJogador.curva) || 1;
        if (!derrapagemLonga &&
                tempoDerrapagemAtual > TEMPO_PARA_DERRAPAGEM_LONGA) {
            derrapagemLonga = true;
            mensagem = 'Derrapagem longa! Caiu para a 5ª marcha';
            mensagemTempo = 1;
        }
        tempoDerrapagemRestante = derrapagemLonga ? 0.8 : 0.2;
    } else if (tempoDerrapagemRestante > 0) {
        tempoDerrapagemRestante = Math.max(0,
            tempoDerrapagemRestante - dt);
        if (tempoDerrapagemRestante <= 0) {
            tempoDerrapagemAtual = 0;
            derrapagemLonga = false;
        }
    } else {
        tempoDerrapagemAtual = 0;
        derrapagemLonga = false;
    }
    derrapando = derrapandoAgora || tempoDerrapagemRestante > 0;
    if (derrapando) {
        tempoDirecaoCurva += dt;
        perdaVelocidade = Math.max(perdaVelocidade,
            derrapagemLonga ? PERDA_DERRAPAGEM_LONGA
                : PERDA_DERRAPAGEM_LEVE);
        taxaRecuperacao = Math.max(taxaRecuperacao, 0.05);
        if (derrapagemLonga) {
            /* na derrapagem longa a marcha cai para a 5a
               (v1.55): o teto fica no fim da 5a enquanto
               continuar derrapando, e se recupera aos
               poucos quando a derrapada para. Se ja estiver
               em punicao mais forte (4a na grama, 2a fora
               inteiro), vale a mais forte. Na leve a marcha
               nao diminui (v1.56) */
            tetoMarcha = Math.min(tetoMarcha,
                LIMITES_MARCHA[5] - 0.01);
            recuperacaoTeto = Math.max(recuperacaoTeto, 0.12);
        }
        tremida = Math.max(tremida, 0.25);
    } else {
        tempoDirecaoCurva = 0;
    }

    const jogadorXAntes = jogadorX;
    jogadorX += direcao * dt * 2.1 * (0.35 + parteVelocidade);
    /* a curva puxa o carro para fora (v1.47: puxa mais,
       para dar o efeito de derrapando) */
    jogadorX -= trechoJogador.curva * parteVelocidade * dt * 0.40;
    if (derrapando) {
        /* escorrega para fora da curva enquanto derrapa,
           mudando de faixa (v1.46; v1.47 escorrega mais) */
        jogadorX -= sinalDerrapagem * dt * 0.80 *
            parteVelocidade;
    }
    jogadorX = limitar(jogadorX, -2.4, 2.4);
    velocidadeLateralJogador = (jogadorX - jogadorXAntes) / dt;

    /* punicoes por marcha, uma vez por saida/batida (v1.16):
       antes do meio do carro chegar na faixa lateral nao
       pune; meio sobre a faixa (roda na grama, v1.56) baixa
       para a 4a; saiu inteiro passando das arvores, para a 2a */
    const saiuDaPista = saiuInteiroDaPista(jogadorX);
    const rodaGrama = rodaNaGrama(jogadorX);
    if (rodaGrama && !rodaForaDaPista && !foraDaPista &&
            parteVelocidade > 0.15) {
        rodaForaDaPista = true;
        const puniuTempoRoda = aplicarPunicaoTempoQualify();
        aplicarPunicaoMarcha(4, 0.12,
            puniuTempoRoda
                ? 'Uma roda na grama! 4ª marcha e +0,2s no qualify'
                : 'Uma roda na grama! Baixou para a 4ª marcha', 1);
        tremida = Math.max(tremida, 0.4);
    }
    if (saiuDaPista && !foraDaPista && parteVelocidade > 0.15) {
        foraDaPista = true;
        rodaForaDaPista = true;
        /* saiu inteiro, passando das arvores: direto para a 2a */
        const marchaAlvoFora = marchaAposSairInteiro(parteVelocidade);
        tetoForaDaPista = LIMITES_MARCHA[marchaAlvoFora] - 0.01;
        const puniuTempoFora = aplicarPunicaoTempoQualify();
        aplicarPunicaoMarcha(marchaAlvoFora, 0.12,
            puniuTempoFora
                ? 'Saiu inteiro da pista! 2ª marcha e +0,2s no qualify'
                : 'Saiu inteiro da pista! Baixou para a 2ª marcha', 1);
        tremida = Math.max(tremida, 0.55);
    }
    if (!saiuDaPista && !rodaGrama) {
        foraDaPista = false;
        rodaForaDaPista = false;
        punicaoQualifyNestaSaida = false;
    }
    if (saiuDaPista) {
        /* fora inteiro da pista o teto fica na 2a marcha
           ate voltar para dentro das arvores */
        tetoMarcha = Math.min(tetoMarcha, tetoForaDaPista);
        tremida = Math.max(tremida, 0.35);
    } else if (rodaGrama) {
        /* com o meio do carro sobre a faixa lateral o
           teto fica na 4a marcha;
           voltando de inteiro, recupera so ate a 4a */
        const tetoRoda = LIMITES_MARCHA[4] - 0.01;
        if (tetoMarcha < tetoRoda && foraDaPista) {
            tetoMarcha = Math.min(tetoRoda,
                tetoMarcha + recuperacaoTeto * dt);
        } else {
            tetoMarcha = Math.min(tetoMarcha, tetoRoda);
        }
        tremida = Math.max(tremida, 0.25);
    } else if (esperaTeto > 0) {
        esperaTeto = Math.max(0, esperaTeto - dt);
    } else if (tetoMarcha < 1) {
        tetoMarcha = Math.min(1, tetoMarcha + recuperacaoTeto * dt);
        if (tetoMarcha >= 1) recuperacaoTeto = 0;
    }
    /* aceleracao automatica, igual ao GT Challenge, respeitando
       o teto da marcha da punicao enquanto ele se recupera.
       Na v1.55 ela ficou um pouco mais lenta (0,5 para 0,40),
       a pedido do Celso, para as marchas nao trocarem tao
       rapido: as 6 marchas levavam uns 2 segundos, agora
       levam uns 2,6 segundos. A velocidade maxima nao muda */
    const velocidadeMaximaAtual = VELOCIDADE_MAXIMA *
        Math.min(1 - perdaVelocidade, tetoMarcha) *
        limitar(1 - inclinacaoJogador * 0.55, 0.92, 1);
    velocidade += VELOCIDADE_MAXIMA * dt * 0.40 *
        (1 - parteVelocidade * 0.45) *
        limitar(1 - inclinacaoJogador * 3, 0.8, 1.2);
    if (teclas.freio) velocidade -= VELOCIDADE_MAXIMA * dt * 0.85;
    if (velocidade > velocidadeMaximaAtual) {
        velocidade = Math.max(velocidadeMaximaAtual,
            velocidade - VELOCIDADE_MAXIMA * dt * 1.1);
    }
    velocidade = limitar(velocidade, 0, VELOCIDADE_MAXIMA);

    const avanco = velocidade * dt;
    /* movimento da paisagem igual ao do Enduro: curva para
       a direita, imagem para a esquerda; curva para a
       esquerda, imagem para a direita, proporcional a curva
       e a velocidade, parada na reta. Na v1.40 o coeficiente
       (0,11) era fraco para as curvas daqui (a maioria fica
       perto de 1) e a paisagem parecia parada; na v1.41 ele
       subiu para 0,30, com a curva contada ate 2,5 para a
       imagem nao disparar nas curvas mais fortes */
    const curvaPaisagem = limitar(trechoJogador.curva, -2.5, 2.5);
    deslocamentoPaisagem -= curvaPaisagem * 0.30 *
        parteVelocidade * Math.min(2, dt * 60);
    posicao = aumentar(posicao, avanco, comprimentoPista);
    progressoJogador += avanco;
    /* o tempo da volta comeca a contar ao cruzar a linha de
       largada: a volta do recorde e a pista inteira, sem o
       trecho da grade ate a linha */
    if (!cruzouLinhaLargada && progressoJogador >= 0) {
        cruzouLinhaLargada = true;
        /* punicao de tempo do qualify antes da linha entra
           no tempo da volta que comeca agora */
        tempoVolta = punicaoTempoQualifyVolta;
    }
    /* conta a volta a cada cruzamento da linha de chegada:
       qualify so termina na 3a volta e a corrida so termina
       depois da ultima volta escolhida no menu */
    while (progressoJogador >= proximaLinhaDeChegada) {
        proximaLinhaDeChegada += comprimentoPista;
        if (estado === 'qualify') {
            voltasQualifyFeitas++;
            if (!melhorVoltaQualify || tempoVolta < melhorVoltaQualify) {
                melhorVoltaQualify = tempoVolta;
            }
            /* no qualify nao ha recorde da pista: ele vale so
               na corrida. O tempo da volta ja traz os +0,2s
               de cada saida para a grama (v1.40) */
            tempoVolta = 0;
            punicaoTempoQualifyVolta = 0;
            if (voltasQualifyFeitas >= VOLTAS_QUALIFY) {
                encerrarQualify();
                return;
            }
            botaoQualify.classList.remove('escondido');
            mensagem = 'Volta ' + (voltasQualifyFeitas + 1) + ' de ' +
                VOLTAS_QUALIFY + ' · melhor ' +
                formatarTempo(melhorVoltaQualify);
            mensagemTempo = 2;
        } else {
            volta++;
            const bateuRecordeCorrida = conferirRecordeVolta(tempoVolta);
            tempoVolta = 0;
            if (volta > voltasCorrida) {
                terminarCorrida();
                return;
            }
            mensagem = bateuRecordeCorrida
                ? '🏆 NOVO RECORDE DA PISTA! ' +
                    formatarTempo(recordeVoltaPista)
                : (volta === voltasCorrida
                    ? 'ÚLTIMA VOLTA!'
                    : 'VOLTA ' + volta + ' DE ' + voltasCorrida);
            mensagemTempo = bateuRecordeCorrida ? 2.6 : 1.6;
        }
    }

    if (estado === 'corrida') atualizarAdversarios(dt);
    tremida = Math.max(0, tremida - dt * 2.4);
    atualizarSom(calcularMarchaRpm());
}

function parteVelocidadeBatida() {
    return velocidade / VELOCIDADE_MAXIMA;
}

/* ---------- disputa de posicao entre adversarios (v1.39) ----------
   So entre adversarios: quem vem mais rapido atras de outro
   adversario escolhe o lado livre, encosta, anda lado a lado
   e ultrapassa. O da frente pode apertar um pouco para o lado
   do ataque, uma vez, sem fechar a porta. Contra o jogador
   nao ha ataque nem defesa novos: o fechar a porta contra ele
   saiu na v1.37 porque deixava a ultrapassagem impossivel. */
function bonusRitmoDisputa(piloto) {
    return piloto.estilo === 'agressivo' ? 0.012
        : piloto.estilo === 'conservador' ? 0.006 : 0.009;
}
function ladoLivreDisputa(atacante, defensor) {
    let melhorLado = 0;
    let melhorPontuacao = 3;
    for (const lado of [-1, 1]) {
        const faixaCandidata = limitar(
            defensor.faixa + lado * 0.62, -0.82, 0.82);
        /* sem espaco para caber ao lado do defensor, nao ataca */
        if (Math.abs(faixaCandidata - defensor.faixa) < 0.5) continue;
        let pontuacao = Math.abs(faixaCandidata) * 0.3;
        if (Math.sign(atacante.faixa - defensor.faixa) === lado) {
            pontuacao -= 0.5;
        }
        for (const outro of pilotos) {
            if (outro === atacante || outro === defensor) continue;
            const progressoOutro = outro.ehJogador
                ? progressoJogador : outro.progresso;
            const faixaOutro = outro.ehJogador ? jogadorX : outro.faixa;
            const distancia = progressoOutro - atacante.progresso;
            if (distancia > -1200 && distancia < 3800 &&
                    Math.abs(faixaOutro - faixaCandidata) < 0.42) {
                pontuacao += outro.ehJogador ? 3 : 2;
            }
        }
        if (pontuacao < melhorPontuacao) {
            melhorPontuacao = pontuacao;
            melhorLado = lado;
        }
    }
    return melhorLado;
}
function encerrarDisputa(piloto, espera) {
    piloto.disputaAlvoId = -1;
    piloto.disputaLado = 0;
    piloto.disputaTempo = 0;
    piloto.disputaEspera = espera;
}
function atualizarDisputaEntreAdversarios(piloto, dt) {
    if (piloto.disputaAlvoId === undefined) piloto.disputaAlvoId = -1;
    if (piloto.disputaTempo === undefined) piloto.disputaTempo = 0;
    if (piloto.disputaEspera === undefined) piloto.disputaEspera = 0;
    if (piloto.defesaTempo === undefined) piloto.defesaTempo = 0;
    if (piloto.defesaEspera === undefined) piloto.defesaEspera = 0;
    piloto.velocidadeFaixaDisputa = 0.5;
    piloto.disputaEspera = Math.max(0, piloto.disputaEspera - dt);
    piloto.defesaEspera = Math.max(0, piloto.defesaEspera - dt);
    const podeDisputar = tempoSessao >= 4 && piloto.tetoMarcha >= 1 &&
        !piloto.foraDaPista && !piloto.rodaForaDaPista;

    /* defesa leve: so contra ataque de outro adversario, uma
       vez, apertando um pouco para o lado do ataque e deixando
       sempre espaco para o outro passar */
    if (piloto.defesaTempo > 0) {
        piloto.defesaTempo = Math.max(0, piloto.defesaTempo - dt);
        const atacanteAoLado = pilotos.some((outro) =>
            !outro.ehJogador && outro.disputaAlvoId === piloto.id &&
            outro.disputaTempo > 0 &&
            outro.progresso - piloto.progresso > -800);
        if (atacanteAoLado) {
            /* ja esta lado a lado: segura a faixa, sem espremer */
            piloto.defesaTempo = 0;
            piloto.faixaAlvo = piloto.faixa;
        } else {
            piloto.faixaAlvo = piloto.defesaFaixaAlvo;
            piloto.velocidadeFaixaDisputa = 0.65;
        }
    } else if (podeDisputar && piloto.defesaEspera <= 0) {
        for (const atacante of pilotos) {
            if (atacante.ehJogador || atacante === piloto) continue;
            const distancia = atacante.progresso - piloto.progresso;
            if (atacante.disputaAlvoId === piloto.id &&
                    atacante.disputaTempo > 0 &&
                    distancia < -900 && distancia > -2800) {
                const lado = atacante.disputaLado;
                const faixaAtaque = limitar(
                    piloto.faixa + lado * 0.62, -0.82, 0.82);
                let faixaDefesa = piloto.faixa + lado * 0.16;
                faixaDefesa = lado > 0
                    ? Math.min(faixaDefesa, faixaAtaque - 0.48)
                    : Math.max(faixaDefesa, faixaAtaque + 0.48);
                faixaDefesa = limitar(faixaDefesa, -0.82, 0.82);
                faixaDefesa = lado > 0
                    ? Math.max(piloto.faixa, faixaDefesa)
                    : Math.min(piloto.faixa, faixaDefesa);
                piloto.defesaFaixaAlvo = faixaDefesa;
                piloto.defesaTempo = 1.2;
                piloto.defesaEspera = 8;
                piloto.faixaAlvo = faixaDefesa;
                piloto.velocidadeFaixaDisputa = 0.65;
                break;
            }
        }
    }

    /* ataque em andamento: mantem o lado escolhido ate passar,
       desistir pelo tempo ou perder o contato */
    if (piloto.disputaTempo > 0) {
        const defensor = pilotos.find(
            (outro) => outro.id === piloto.disputaAlvoId);
        if (!defensor || defensor.ehJogador || !podeDisputar) {
            encerrarDisputa(piloto, 4);
            return 0;
        }
        const distancia = defensor.progresso - piloto.progresso;
        piloto.disputaTempo -= dt;
        if (distancia < -1100) {
            /* passou: o ultrapassado pode tentar responder logo,
               e os dois trocam de posicao disputando */
            defensor.disputaEspera = Math.min(
                defensor.disputaEspera || 0, 4.5);
            encerrarDisputa(piloto, 9 + (piloto.id % 5));
            return 0;
        }
        if (piloto.disputaTempo <= 0 || distancia > 6500 ||
                distancia < -1800) {
            encerrarDisputa(piloto, 4);
            return 0;
        }
        piloto.faixaAlvo = Math.abs(distancia) < 900
            ? piloto.faixa
            : limitar(defensor.faixa + piloto.disputaLado * 0.62,
                -0.82, 0.82);
        piloto.velocidadeFaixaDisputa = 0.65;
        return bonusRitmoDisputa(piloto);
    }

    /* comecar um ataque: adversario a frente, ritmo para encostar
       e lado livre para passar; perto do jogador nao comeca,
       para a disputa nao espremer quem esta dirigindo */
    if (!podeDisputar || piloto.disputaEspera > 0 ||
            piloto.defesaTempo > 0) return 0;
    if (Math.abs(progressoJogador - piloto.progresso) < 1800 &&
            Math.abs(jogadorX - piloto.faixa) < 0.8) return 0;
    let defensor = null;
    let menorDistancia = Infinity;
    for (const outro of pilotos) {
        if (outro.ehJogador || outro === piloto) continue;
        if (outro.tetoMarcha < 1 || outro.foraDaPista) continue;
        const distancia = outro.progresso - piloto.progresso;
        const diferencaFaixa = Math.abs(outro.faixa - piloto.faixa);
        const alcance = distancia >= 2000 && distancia <= 4200 ||
            distancia >= 800 && distancia < 2000 && diferencaFaixa >= 0.5;
        if (!alcance || diferencaFaixa >= 0.58) continue;
        const temRitmo = piloto.habilidade + bonusRitmoDisputa(piloto) >=
                outro.habilidade - 0.012 ||
            piloto.velocidadeAtual > outro.velocidadeAtual + 120;
        if (temRitmo && distancia < menorDistancia) {
            menorDistancia = distancia;
            defensor = outro;
        }
    }
    if (!defensor) return 0;
    let chance = piloto.estilo === 'agressivo' ? 0.2
        : piloto.estilo === 'conservador' ? 0.06 : 0.12;
    /* bem mais rapido que o da frente, decide atacar mais cedo */
    if (piloto.habilidade >= defensor.habilidade + 0.02) chance *= 3;
    if (Math.random() >= dt * chance) return 0;
    const lado = ladoLivreDisputa(piloto, defensor);
    if (!lado) {
        piloto.disputaEspera = 1.2;
        return 0;
    }
    piloto.disputaAlvoId = defensor.id;
    piloto.disputaLado = lado;
    piloto.disputaTempo = 7;
    piloto.faixaAlvo = limitar(
        defensor.faixa + lado * 0.62, -0.82, 0.82);
    piloto.velocidadeFaixaDisputa = 0.65;
    return bonusRitmoDisputa(piloto);
}
function atualizarAdversarios(dt) {
    for (const piloto of pilotos) {
        if (piloto.ehJogador) continue;
        /* ritmo proprio, com oscilacao humana e estilo de pilotagem */
        const oscilacao = Math.sin(tempoSessao * 0.35 + piloto.id * 1.7) * 0.012;
        let alvo = VELOCIDADE_MAXIMA * (piloto.habilidade + oscilacao);
        if (piloto.tetoMarcha === undefined) piloto.tetoMarcha = 1;
        if (piloto.esperaBatida > 0) {
            piloto.esperaBatida = Math.max(0, piloto.esperaBatida - dt);
        }
        /* perda de velocidade da batida (v1.49) recuperando
           aos poucos, na mesma taxa da derrapagem do jogador */
        if (piloto.perdaBatida > 0) {
            piloto.perdaBatida = Math.max(0,
                piloto.perdaBatida - 0.05 * dt);
        }
        const partePiloto = piloto.velocidadeAtual / VELOCIDADE_MAXIMA;
        /* derrapagem de todos os carros (v1.46): nas curvas
           fortes o adversario tambem derrapa, escorregando
           um pouco para fora da curva, mudando de faixa
           levemente enquanto continua derrapando, e perde
           um pouco mais de velocidade, igual ao jogador */
        const trechoPiloto = trechoEm(piloto.progresso);
        const derrapandoPilotoAgora =
            Math.abs(trechoPiloto.curva) > 2.2 && partePiloto > 0.45;
        /* derrapagem leve x longa (v1.56), igual ao jogador:
           o tempo derrapando na curva forte caracteriza -
           so um toque de curva e leve (metade da perda, sem
           baixar a marcha); segurar mais tempo e longa (9%
           e 5a marcha, continuando 0,8 segundo depois) */
        if (derrapandoPilotoAgora) {
            piloto.tempoDerrapagemAtual =
                (piloto.tempoDerrapagemAtual || 0) + dt;
            piloto.sinalDerrapagem =
                Math.sign(trechoPiloto.curva) || 1;
            if (piloto.tempoDerrapagemAtual >
                    TEMPO_PARA_DERRAPAGEM_LONGA) {
                piloto.derrapagemLonga = true;
            }
            piloto.tempoDerrapagemRestante =
                piloto.derrapagemLonga ? 0.8 : 0.2;
        } else if ((piloto.tempoDerrapagemRestante || 0) > 0) {
            piloto.tempoDerrapagemRestante = Math.max(0,
                piloto.tempoDerrapagemRestante - dt);
            if (piloto.tempoDerrapagemRestante <= 0) {
                piloto.tempoDerrapagemAtual = 0;
                piloto.derrapagemLonga = false;
            }
        } else {
            piloto.tempoDerrapagemAtual = 0;
            piloto.derrapagemLonga = false;
        }
        piloto.derrapando = derrapandoPilotoAgora ||
            (piloto.tempoDerrapagemRestante || 0) > 0;
        if (piloto.derrapando && piloto.derrapagemLonga) {
            /* na derrapagem longa a marcha cai para a 5a
               (v1.55), igual ao jogador: teto no fim da 5a
               enquanto continuar derrapando */
            piloto.tetoMarcha = Math.min(piloto.tetoMarcha,
                LIMITES_MARCHA[5] - 0.01);
            piloto.recuperacaoTeto = Math.max(
                piloto.recuperacaoTeto, 0.12);
        }
        /* igual ao jogador (v1.16, limite v1.56): antes do
           meio do carro chegar na faixa lateral nao pune;
           meio sobre a faixa baixa para a 4a; saiu inteiro,
           passando das arvores, baixa para a 2a */
        const foraPiloto = saiuInteiroDaPista(piloto.faixa);
        const rodaPiloto = rodaNaGrama(piloto.faixa);
        if (rodaPiloto && !piloto.rodaForaDaPista &&
                !piloto.foraDaPista && partePiloto > 0.15) {
            piloto.rodaForaDaPista = true;
            aplicarPunicaoMarchaPiloto(piloto, 4, 0.12, 1);
        }
        if (foraPiloto && !piloto.foraDaPista && partePiloto > 0.15) {
            piloto.foraDaPista = true;
            piloto.rodaForaDaPista = true;
            /* igual ao jogador: saiu inteiro, direto para a 2a */
            const marchaAlvoFora = marchaAposSairInteiro(partePiloto);
            piloto.tetoForaDaPista = LIMITES_MARCHA[marchaAlvoFora] - 0.01;
            aplicarPunicaoMarchaPiloto(piloto, marchaAlvoFora, 0.12, 1);
            piloto.tempoSaindoInteiro = 0;
            piloto.faixaAlvo = piloto.faixa > 0 ? 0.55 : -0.55;
        }
        if (!foraPiloto && !rodaPiloto) {
            piloto.foraDaPista = false;
            piloto.rodaForaDaPista = false;
        }
        if (foraPiloto) {
            piloto.tetoMarcha = Math.min(piloto.tetoMarcha,
                piloto.tetoForaDaPista === undefined
                    ? 1 : piloto.tetoForaDaPista);
        } else if (rodaPiloto) {
            const tetoRodaPiloto = LIMITES_MARCHA[4] - 0.01;
            if (piloto.tetoMarcha < tetoRodaPiloto &&
                    piloto.foraDaPista) {
                piloto.tetoMarcha = Math.min(tetoRodaPiloto,
                    piloto.tetoMarcha + piloto.recuperacaoTeto * dt);
            } else {
                piloto.tetoMarcha = Math.min(piloto.tetoMarcha,
                    tetoRodaPiloto);
            }
        } else if (piloto.esperaTeto > 0) {
            piloto.esperaTeto = Math.max(0, piloto.esperaTeto - dt);
        } else if (piloto.tetoMarcha < 1) {
            piloto.tetoMarcha = Math.min(1,
                piloto.tetoMarcha + piloto.recuperacaoTeto * dt);
            if (piloto.tetoMarcha >= 1) piloto.recuperacaoTeto = 0;
        }
        /* disputa entre adversarios (v1.39): um folego a mais de
           ritmo durante o ataque, ainda abaixo da velocidade
           maxima do jogador */
        alvo += VELOCIDADE_MAXIMA *
            atualizarDisputaEntreAdversarios(piloto, dt);
        /* subida e descida igual ao jogador (v1.57): na
           subida o ritmo cai um pouco; na descida ele
           acelera mais rapido, sem passar do ritmo dele */
        const inclinacaoPiloto = inclinacaoPistaEm(piloto.progresso);
        alvo *= limitar(1 - inclinacaoPiloto * 0.55, 0.92, 1);
        /* caixa invisivel na frente: nao passa por cima de quem vai adiante */
        for (const outro of pilotos) {
            if (outro === piloto) continue;
            const progressoOutro = outro.ehJogador ? progressoJogador : outro.progresso;
            const faixaOutro = outro.ehJogador ? jogadorX : outro.faixa;
            const distancia = progressoOutro - piloto.progresso;
            const velocidadeOutroBatida = outro.ehJogador
                ? velocidade : outro.velocidadeAtual;
            const bateuAtras = distancia > 500 && distancia < 950 &&
                sobrepoe(piloto.faixa, 0.32, faixaOutro, 0.32) &&
                piloto.velocidadeAtual > velocidadeOutroBatida + 500;
            /* batida lateral nao pune (v1.17). Bater na
               traseira de quem vai na frente nao baixa
               marcha desde a v1.49: so perde um pouco de
               velocidade, igual a derrapagem (9%), uma vez
               por encostada e so quem bate */
            if (bateuAtras && piloto.esperaBatida <= 0) {
                piloto.esperaBatida = 2.5;
                piloto.perdaBatida = Math.max(piloto.perdaBatida, 0.09);
            }
            if (distancia > 0 && distancia < 3000 &&
                Math.abs(faixaOutro - piloto.faixa) <
                    (piloto.disputaTempo > 0 ? 0.42 : 0.34)) {
                const velocidadeOutro = outro.ehJogador ? velocidade : outro.velocidadeAtual;
                const ehAlvoDisputa = !outro.ehJogador &&
                    outro.id === piloto.disputaAlvoId &&
                    piloto.disputaTempo > 0;
                if (ehAlvoDisputa) {
                    /* atacando: continua encostando enquanto sai
                       para o lado escolhido; so segura de verdade
                       bem perto e ainda atras do defensor, para
                       nao passar por cima dele */
                    alvo = Math.min(alvo, distancia < 1600 &&
                            Math.abs(faixaOutro - piloto.faixa) < 0.42
                        ? velocidadeOutro * 0.985 +
                            Math.max(0, distancia - 1000) * 0.25
                        : velocidadeOutro + (distancia - 1150) * 0.45);
                    piloto.faixaAlvo = limitar(
                        faixaOutro + piloto.disputaLado * 0.62,
                        -0.82, 0.82);
                } else {
                    alvo = Math.min(alvo, velocidadeOutro * 0.99 +
                        Math.max(0, distancia - 1500) * 0.35);
                    /* ao desviar pode encostar na lateral (sem
                       punicao) e ate sair inteiro */
                    const limiteDesvio = piloto.estilo === 'agressivo' ? 0.92 : 0.84;
                    piloto.faixaAlvo = limitar(
                        piloto.faixa + (piloto.faixa >= faixaOutro ? 0.55 : -0.55),
                        -limiteDesvio, limiteDesvio);
                }
                /* de vez em quando o agressivo abre demais ao
                   desviar e sai inteiro, passando das arvores,
                   sofrendo a mesma punicao do jogador; durante
                   uma disputa entre adversarios, nao */
                if (piloto.estilo === 'agressivo' && !ehAlvoDisputa &&
                    !piloto.tempoSaindoInteiro &&
                    Math.random() < dt * 0.025) {
                    piloto.tempoSaindoInteiro = 2.6;
                    piloto.ladoSaindoInteiro =
                        piloto.faixa >= faixaOutro ? 1 : -1;
                }
            }
        }
        if (piloto.tempoSaindoInteiro > 0) {
            piloto.tempoSaindoInteiro = Math.max(0,
                piloto.tempoSaindoInteiro - dt);
            piloto.faixaAlvo = piloto.ladoSaindoInteiro *
                (POSICAO_ARVORES + 0.18);
        } else if (piloto.disputaTempo > 0) {
            /* mantem o lado do ataque ate concluir a ultrapassagem */
            const defensor = pilotos.find(
                (outro) => outro.id === piloto.disputaAlvoId);
            if (defensor) {
                piloto.faixaAlvo =
                    Math.abs(defensor.progresso - piloto.progresso) < 900
                        ? piloto.faixa
                        : limitar(defensor.faixa +
                            piloto.disputaLado * 0.62, -0.82, 0.82);
            }
        } else if (piloto.defesaTempo > 0) {
            piloto.faixaAlvo = piloto.defesaFaixaAlvo;
        }
        if ((piloto.disputaTempo > 0 || piloto.defesaTempo > 0) &&
                piloto.tempoSaindoInteiro <= 0) {
            /* nao atravessa por cima de um terceiro carro que ja
               esta ao lado no caminho da troca de faixa */
            for (const outro of pilotos) {
                if (outro === piloto) continue;
                const progressoOutro = outro.ehJogador
                    ? progressoJogador : outro.progresso;
                const faixaOutro = outro.ehJogador
                    ? jogadorX : outro.faixa;
                const entreFaixas =
                    (faixaOutro - piloto.faixa) *
                        (faixaOutro - piloto.faixaAlvo) <= 0;
                if (Math.abs(progressoOutro - piloto.progresso) < 850 &&
                        entreFaixas &&
                        Math.abs(faixaOutro - piloto.faixa) < 0.5) {
                    piloto.faixaAlvo = piloto.faixa;
                    break;
                }
            }
        }
        /* carro lento sai da frente (v1.49): de dentro da
           cabine nao da para enxergar bem o lado, entao o
           adversario mais lento a frente, com o jogador
           chegando atras, abre caminho de longe para o
           lado contrario ao do jogador, facilitando a
           ultrapassagem sem o jogador precisar adivinhar
           onde ele esta. Nao atravessa por cima de outro
           carro ao lado: se o lado estiver ocupado, abre
           para o outro; se os dois estiverem, segura a
           faixa. Na largada (primeiros segundos) nao abre,
           para a grade nao se espalhar de uma vez. */
        piloto.saindoDaFrente = false;
        const distanciaJogador = piloto.progresso - progressoJogador;
        const faixaJogador = limitar(jogadorX, -0.82, 0.82);
        /* bem mais lento que o jogador (v1.50): pelo ritmo
           proprio do carro ou pela velocidade do momento */
        const bemMaisLento = piloto.habilidade <= 0.925 ||
            velocidade > piloto.velocidadeAtual + 850;
        const jogadorChegando = tempoSessao >= 6 &&
            distanciaJogador > -600 &&
            distanciaJogador < (bemMaisLento ? 9000 : 6500) &&
            velocidade > piloto.velocidadeAtual + 120 &&
            velocidade > VELOCIDADE_MAXIMA * 0.45 &&
            Math.abs(faixaJogador - piloto.faixa) < 0.85 &&
            !piloto.foraDaPista && piloto.tempoSaindoInteiro <= 0;
        if (jogadorChegando && bemMaisLento) {
            /* fila dupla (v1.50): os bem mais lentos a frente
               se juntam em duas filas do mesmo lado, o lado
               onde a maioria deles ja esta, e o outro lado
               fica livre como passagem. A ordem na fila segue a
               ordem na pista, alternando as duas filas. */
            const lentosAFrente = pilotos.filter((outro) =>
                !outro.ehJogador && !outro.foraDaPista &&
                outro.progresso - progressoJogador > -600 &&
                outro.progresso - progressoJogador < 9000 &&
                (outro.habilidade <= 0.925 ||
                    velocidade > outro.velocidadeAtual + 850))
                .sort((a, b) => a.progresso - b.progresso ||
                    a.id - b.id);
            const posicaoNaFila = lentosAFrente.indexOf(piloto);
            if (posicaoNaFila >= 0) {
                const mediaLentos = lentosAFrente.reduce(
                    (soma, outro) => soma + outro.faixa, 0) /
                    lentosAFrente.length;
                const ladoFila = mediaLentos >= -0.05 ? 1 : -1;
                const filas = [ladoFila * 0.72, ladoFila * 0.34];
                for (const faixaFila of
                        [filas[posicaoNaFila % 2],
                         filas[(posicaoNaFila + 1) % 2]]) {
                    /* nao atravessa por cima de um carro que nao
                       faz parte da fila dupla e ja esta ali */
                    const ocupado = pilotos.some((outro) =>
                        outro !== piloto && !outro.ehJogador &&
                        !lentosAFrente.includes(outro) &&
                        Math.abs(outro.progresso -
                            piloto.progresso) < 1000 &&
                        Math.abs(outro.faixa - faixaFila) < 0.42);
                    if (ocupado) continue;
                    piloto.saindoDaFrente = true;
                    piloto.faixaAlvo = faixaFila;
                    piloto.velocidadeFaixaDisputa = 0.85;
                    break;
                }
            }
        } else if (jogadorChegando) {
            const diferencaFaixa = piloto.faixa - faixaJogador;
            let ladoPreferido = diferencaFaixa > 0.08 ? 1
                : diferencaFaixa < -0.08 ? -1
                : piloto.faixa >= 0 ? 1 : -1;
            for (const lado of [ladoPreferido, -ladoPreferido]) {
                const faixaAbrir = limitar(
                    faixaJogador + lado * 0.72, -0.82, 0.82);
                /* precisa abrir espaco de verdade ao lado do
                   jogador, senao tenta o outro lado */
                if (Math.abs(faixaAbrir - faixaJogador) < 0.55) continue;
                const ladoOcupado = pilotos.some((outro) =>
                    outro !== piloto && !outro.ehJogador &&
                    Math.abs(outro.progresso - piloto.progresso) < 1000 &&
                    Math.abs(outro.faixa - faixaAbrir) < 0.42);
                if (ladoOcupado) continue;
                piloto.saindoDaFrente = true;
                piloto.faixaAlvo = faixaAbrir;
                piloto.velocidadeFaixaDisputa = 0.85;
                break;
            }
        }
        /* derrapagem leve perde metade (4,5%), a longa e a
           batida perdem 9%, sem somar uma com a outra,
           igual ao jogador (v1.56) */
        const perdaPiloto = Math.max(
            piloto.derrapando
                ? (piloto.derrapagemLonga
                    ? PERDA_DERRAPAGEM_LONGA
                    : PERDA_DERRAPAGEM_LEVE)
                : 0,
            piloto.perdaBatida || 0);
        if (perdaPiloto > 0) alvo *= 1 - perdaPiloto;
        alvo = Math.min(alvo, VELOCIDADE_MAXIMA * piloto.tetoMarcha);
        const aceleracao = (piloto.estilo === 'agressivo' ? 5600
            : piloto.estilo === 'conservador' ? 4300 : 5000) *
            limitar(1 - inclinacaoPiloto * 3, 0.8, 1.2);
        piloto.velocidadeAtual += limitar(
            alvo - piloto.velocidadeAtual, -14000 * dt, aceleracao * dt);
        const velocidadeFaixa = piloto.velocidadeFaixaDisputa || 0.5;
        piloto.faixa += limitar(piloto.faixaAlvo - piloto.faixa,
            -dt * velocidadeFaixa, dt * velocidadeFaixa);
        if (piloto.derrapando) {
            /* escorrega para fora da curva enquanto derrapa,
               sem sair da pista so pela derrapagem */
            /* v1.47: a curva puxa mais, escorregada maior
               para o efeito de derrapando aparecer */
            const escorregada = -(piloto.sinalDerrapagem ||
                Math.sign(trechoPiloto.curva)) *
                dt * 0.65 * partePiloto;
            piloto.faixa = limitar(piloto.faixa + escorregada,
                -0.95, 0.95);
            piloto.faixaAlvo = limitar(piloto.faixaAlvo + escorregada,
                -0.9, 0.9);
        }
        if (piloto.disputaTempo <= 0 && piloto.defesaTempo <= 0 &&
                !piloto.saindoDaFrente &&
                Math.random() < dt * 0.05) {
            piloto.faixaAlvo = limitar(piloto.faixaAlvo +
                (Math.random() - 0.5) * 0.8, -0.82, 0.82);
        }
        piloto.progresso += piloto.velocidadeAtual * dt;

        if (!piloto.passou && progressoJogador > piloto.progresso + 500) {
            piloto.passou = true;
            ultrapassagens++;
            mensagem = 'Ultrapassou ' + piloto.nome + '!';
            mensagemTempo = 1.4;
        }
        if (piloto.passou && piloto.progresso > progressoJogador + 500) {
            piloto.passou = false;
        }
        /* bateu na traseira: encostou de verdade no carro da
           frente. Desde a v1.49 nao baixa mais para a 3a
           marcha: o carro so perde um pouco de velocidade,
           igual a derrapagem (9%, recuperando aos poucos).
           Batida lateral nao pune (v1.17), pois de dentro da
           cabine nao da para enxergar bem os adversarios ao lado.
           So quem bate perde, uma vez por encostada. */
        const dzBatida = piloto.progresso - progressoJogador;
        const encostouAtras = dzBatida > 500 && dzBatida < 1450 &&
            sobrepoe(jogadorX, 0.32, piloto.faixa, 0.32) &&
            velocidade > piloto.velocidadeAtual + 250;
        if (encostouAtras && esperaBatida <= 0) {
            esperaBatida = 2.5;
            perdaVelocidade = Math.max(perdaVelocidade, 0.09);
            taxaRecuperacao = Math.max(taxaRecuperacao, 0.05);
            mensagem = 'Bateu na traseira! Perdeu velocidade';
            mensagemTempo = 1.4;
            tremida = Math.max(tremida, 0.7);
        }
        /* chegando atras de um carro sem bater, o seu
           so fica atras dele, reduzindo a velocidade normalmente,
           como numa corrida de verdade, ate abrir espaco ao lado
           para ultrapassar. Nao passa por cima de ninguem. */
        const dz = piloto.progresso - progressoJogador;
        if (dz > -250 && dz < 4200 &&
            sobrepoe(jogadorX, 0.32, piloto.faixa, 0.32)) {
            const folga = Math.max(0, dz - 1400);
            const velocidadeSeguindo =
                Math.max(0, piloto.velocidadeAtual - 110) + folga * 0.55;
            if (velocidade > velocidadeSeguindo) {
                const taxa = VELOCIDADE_MAXIMA * dt *
                    (0.8 + ((velocidade - velocidadeSeguindo) /
                        VELOCIDADE_MAXIMA) * 5);
                velocidade = Math.max(velocidadeSeguindo, velocidade - taxa);
            }
        }
    }
}

/* ---------- desenho da pista ---------- */
function projetar(ponto, cameraX, cameraY, cameraZ) {
    ponto.camera.x = (ponto.mundo.x || 0) - cameraX;
    /* altura exagerada so no desenho (v1.58): cameraY
       vem como altura do jogador + altura da camera */
    ponto.camera.y = ((ponto.mundo.y || 0) -
        (cameraY - ALTURA_CAMERA)) * EXAGERO_VISUAL_RELEVO -
        ALTURA_CAMERA_VISUAL;
    ponto.camera.z = (ponto.mundo.z || 0) - cameraZ;
    ponto.tela.escala = PROFUNDIDADE_CAMERA / Math.max(1, ponto.camera.z);
    ponto.tela.x = Math.round(largura / 2 + ponto.tela.escala * ponto.camera.x * largura / 2);
    ponto.tela.y = Math.round(altura * 0.52 +
        deslocamentoVerticalPaisagem -
        ponto.tela.escala * ponto.camera.y * altura / 2);
    ponto.tela.w = Math.round(ponto.tela.escala * LARGURA_PISTA * largura / 2);
}
function poligono(x1, y1, x2, y2, x3, y3, x4, y4, cor) {
    ctx.fillStyle = cor;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.lineTo(x4, y4);
    ctx.closePath();
    ctx.fill();
}
/* Paisagem igual a do GT Challenge: ceu com sol/lua e nuvens,
   e a silhueta de cada cenario no horizonte deslizando ao
   contrario da curva. Sem arvores nem predios na beira da
   pista e sem monumentos dos circuitos atropelando as
   arvores e as montanhas (v1.53) */
function desenharCeu(pista, deslocamento) {
    /* horizonte na mesma altura da projecao da pista
       (0,52): em 0,53 sobrava a faixa clara do ceu entre
       a paisagem e a pista (v1.41) */
    const horizonte = altura * 0.52 + deslocamentoVerticalPaisagem;
    const escala = Math.max(0.65, Math.min(2.2, largura / 400));
    const gradiente = ctx.createLinearGradient(0, 0, 0, horizonte);
    gradiente.addColorStop(0, pista.ceu[0]);
    gradiente.addColorStop(1, pista.ceu[1]);
    ctx.fillStyle = gradiente;
    ctx.fillRect(0, 0, largura, horizonte + 1);
    /* o chao encosta no horizonte (v1.40): sem a faixa clara
       que ficava entre a paisagem e a pista */
    ctx.fillStyle = pista.chao[0];
    ctx.fillRect(0, horizonte, largura, altura - horizonte);
    if (pista.noite) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        for (let i = 0; i < 70; i++) {
            const sx = (((Math.sin(i * 127.1) * 43758.5) % 1) + 1) % 1 * largura;
            const sy = (((Math.sin(i * 311.7) * 12543.8) % 1) + 1) % 1 * horizonte * 0.8;
            ctx.fillRect(sx, sy, (i % 5 === 0) ? 2 : 1.2, (i % 5 === 0) ? 2 : 1.2);
        }
        /* lua no lado esquerdo: no direito ficava atras do minimapa */
        ctx.fillStyle = '#eef3ff';
        ctx.beginPath();
        ctx.arc(largura * 0.14, horizonte * 0.35, 15 * escala, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(238, 243, 255, 0.35)';
        ctx.beginPath();
        ctx.arc(largura * 0.14, horizonte * 0.35, 24 * escala, 0, Math.PI * 2);
        ctx.fill();
    } else if (pista.cenario === 'deserto' && !pista.entardecer) {
        ctx.fillStyle = '#ffd27a';
        ctx.beginPath();
        ctx.arc(largura * 0.14, horizonte * 0.72, 24 * escala, 0, Math.PI * 2);
        ctx.fill();
    } else if (pista.cenario !== 'neve') {
        const entardecer = pista.entardecer || pista.cenario === 'farol';
        ctx.fillStyle = entardecer ? '#ffdf9e' : '#fff3b0';
        ctx.beginPath();
        ctx.arc(largura * 0.14, horizonte * (entardecer ? 0.72 : 0.35),
            17 * escala, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        for (let i = 0; i < 5; i++) {
            const voltaNuvem = largura + 120 * escala;
            const cx = (((i * 113 * escala + deslocamento * 0.35) % voltaNuvem) +
                voltaNuvem) % voltaNuvem - 60 * escala;
            const cy = horizonte * (0.25 + (i % 3) * 0.14);
            ctx.beginPath();
            ctx.ellipse(cx, cy, 34 * escala, 10 * escala, 0, 0, Math.PI * 2);
            ctx.ellipse(cx + 24 * escala, cy + 3 * escala, 26 * escala, 8 * escala, 0, 0, Math.PI * 2);
            ctx.ellipse(cx - 25 * escala, cy + 4 * escala, 24 * escala, 7 * escala, 0, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    /* faixa de chao distante atras da silhueta (v1.41): sem
       ela o ceu claro do horizonte aparecia entre as arvores
       como uma faixa branca separando o fundo da pista */
    ctx.fillStyle = pista.longe;
    ctx.fillRect(0, horizonte - 16 * escala, largura, 16 * escala + 1);
    /* Canada (v1.52): montanhas igual as do Enduro atras das
       arvores e do rio, com gelo no pico */
    if (pista.cenario === 'rio') {
        desenharMontanhasEnduro(horizonte, escala, deslocamento);
    }
    /* silhuetas repetindo e andando ao contrario da curva, cada
       uma guardando a sua identidade pelo indice, sem pular */
    const passo = 100 * escala;
    const blocoBase = Math.floor(deslocamento / 100);
    const restoDeslocamento = deslocamento - blocoBase * 100;
    for (let i = -3; i < largura / passo + 3; i++) {
        const bx = i * passo + restoDeslocamento * escala + passo / 2;
        desenharSilhuetaPaisagem(pista, bx, horizonte, escala, i - blocoBase);
    }
}
/* montanhas igual as do Enduro (v1.52, paisagem do Canada):
   camada distante mais clara e mais lenta atras, camada da
   frente com luz de um lado, sombra do outro e gelo branco
   recortado no pico, andando ao contrario da curva */
function desenharMontanhasEnduro(horizonte, escala, deslocamento) {
    const s = escala;
    const passo = 100 * s;
    /* camada distante, mais clara e mais lenta */
    const restoFundo = (((deslocamento * 0.45) % 100) + 100) % 100;
    ctx.fillStyle = 'rgba(110,140,175,0.55)';
    for (let i = -3; i < largura / passo + 3; i++) {
        const bx = i * passo + restoFundo * s + passo / 2;
        ctx.beginPath();
        ctx.moveTo(bx - 94 * s, horizonte);
        ctx.lineTo(bx, horizonte - 62 * s);
        ctx.lineTo(bx + 94 * s, horizonte);
        ctx.closePath();
        ctx.fill();
    }
    /* camada da frente, com gelo no pico */
    const restoFrente = ((deslocamento % 100) + 100) % 100;
    for (let i = -3; i < largura / passo + 3; i++) {
        const bx = i * passo + restoFrente * s;
        const pico = horizonte - 84 * s;
        ctx.fillStyle = '#55606e';
        ctx.beginPath();
        ctx.moveTo(bx - 84 * s, horizonte);
        ctx.lineTo(bx, pico);
        ctx.lineTo(bx + 84 * s, horizonte);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.beginPath();
        ctx.moveTo(bx - 84 * s, horizonte);
        ctx.lineTo(bx, pico);
        ctx.lineTo(bx, horizonte);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath();
        ctx.moveTo(bx, pico);
        ctx.lineTo(bx + 84 * s, horizonte);
        ctx.lineTo(bx, horizonte);
        ctx.closePath();
        ctx.fill();
        /* gelo branco no pico, recortado igual ao do Enduro */
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.moveTo(bx, pico);
        ctx.lineTo(bx - 30 * s, pico + 30 * s);
        ctx.lineTo(bx - 14 * s, pico + 23 * s);
        ctx.lineTo(bx - 5 * s, pico + 34 * s);
        ctx.lineTo(bx + 8 * s, pico + 24 * s);
        ctx.lineTo(bx + 18 * s, pico + 32 * s);
        ctx.lineTo(bx + 30 * s, pico + 30 * s);
        ctx.closePath();
        ctx.fill();
    }
}
function desenharArvorePaisagem(x, base, s) {
    ctx.fillStyle = '#5a4030';
    ctx.fillRect(x - 3 * s, base - 26 * s, 6 * s, 26 * s);
    ctx.fillStyle = '#1a7a1a';
    ctx.beginPath();
    ctx.arc(x, base - 42 * s, 21 * s, 0, Math.PI * 2);
    ctx.arc(x - 15 * s, base - 30 * s, 14 * s, 0, Math.PI * 2);
    ctx.arc(x + 15 * s, base - 30 * s, 14 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.arc(x - 7 * s, base - 48 * s, 12 * s, 0, Math.PI * 2);
    ctx.fill();
}
function desenharPinheiroPaisagem(x, base, s) {
    ctx.fillStyle = '#5a4030';
    ctx.fillRect(x - 2 * s, base - 8 * s, 4 * s, 8 * s);
    ctx.fillStyle = '#145c3a';
    for (let camada = 0; camada < 3; camada++) {
        const larguraCamada = (26 - camada * 6) * s;
        const topo = base - (18 + camada * 13) * s;
        ctx.beginPath();
        ctx.moveTo(x - larguraCamada / 2, topo + 16 * s);
        ctx.lineTo(x, topo);
        ctx.lineTo(x + larguraCamada / 2, topo + 16 * s);
        ctx.closePath();
        ctx.fill();
    }
}
function desenharSilhuetaPaisagem(pista, bx, horizonte, escala, indice) {
    const s = escala;
    const cenario = pista.cenario === 'urbano' ? 'cidade' : pista.cenario;
    if (cenario === 'montanhas' || cenario === 'neve') {
        ctx.fillStyle = cenario === 'neve' ? '#8fa5b8' : '#55606e';
        ctx.beginPath();
        ctx.moveTo(bx - 70 * s, horizonte);
        ctx.lineTo(bx, horizonte - 70 * s);
        ctx.lineTo(bx + 70 * s, horizonte);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.beginPath();
        ctx.moveTo(bx - 70 * s, horizonte);
        ctx.lineTo(bx, horizonte - 70 * s);
        ctx.lineTo(bx, horizonte);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.moveTo(bx, horizonte - 70 * s);
        ctx.lineTo(bx - 25 * s, horizonte - 45 * s);
        ctx.lineTo(bx - 12 * s, horizonte - 51 * s);
        ctx.lineTo(bx - 4 * s, horizonte - 42 * s);
        ctx.lineTo(bx + 7 * s, horizonte - 50 * s);
        ctx.lineTo(bx + 15 * s, horizonte - 43 * s);
        ctx.lineTo(bx + 25 * s, horizonte - 55 * s);
        ctx.closePath();
        ctx.fill();
        if (cenario === 'neve') {
            desenharPinheiroPaisagem(bx - 52 * s, horizonte, s);
            desenharPinheiroPaisagem(bx + 55 * s, horizonte, s * 0.8);
        } else if (pista.pinheiros) {
            /* Austria e Spa: pinheiros ao pe da montanha,
               fazendo parte da paisagem (v1.57) */
            desenharPinheiroPaisagem(bx - 54 * s, horizonte, s * 1.15);
            desenharPinheiroPaisagem(bx + 30 * s, horizonte, s * 0.95);
            desenharPinheiroPaisagem(bx + 58 * s, horizonte, s * 1.3);
        }
    } else if (cenario === 'praia' && pista.pinheiros) {
        /* Monaco e Holanda: mar ao fundo e pinheiros na
           beira, no lugar da palmeira (v1.57) */
        ctx.fillStyle = '#1a7fc4';
        ctx.fillRect(bx - 50 * s, horizonte - 16 * s, 100 * s, 16 * s);
        desenharPinheiroPaisagem(bx - 34 * s, horizonte, s * 1.35);
        desenharPinheiroPaisagem(bx + 2 * s, horizonte, s * 1.6);
        desenharPinheiroPaisagem(bx + 38 * s, horizonte, s * 1.2);
    } else if (cenario === 'praia') {
        ctx.fillStyle = '#1a7fc4';
        ctx.fillRect(bx - 50 * s, horizonte - 16 * s, 100 * s, 16 * s);
        ctx.strokeStyle = '#7a5a34';
        ctx.lineWidth = 4 * s;
        ctx.beginPath();
        ctx.moveTo(bx, horizonte);
        ctx.quadraticCurveTo(bx + 6 * s, horizonte - 34 * s, bx + 14 * s, horizonte - 52 * s);
        ctx.stroke();
        ctx.strokeStyle = '#1a7a1a';
        ctx.lineWidth = 3 * s;
        for (let f = 0; f < 5; f++) {
            const angulo = Math.PI * (0.05 + f * 0.22);
            ctx.beginPath();
            ctx.moveTo(bx + 14 * s, horizonte - 52 * s);
            ctx.quadraticCurveTo(
                bx + 14 * s + Math.cos(angulo) * 22 * s,
                horizonte - 52 * s - Math.sin(angulo) * 18 * s,
                bx + 14 * s + Math.cos(angulo) * 34 * s,
                horizonte - 52 * s - Math.sin(angulo) * 8 * s + 8 * s);
            ctx.stroke();
        }
    } else if (cenario === 'deserto') {
        ctx.fillStyle = pista.noite ? '#6d5136' : '#b57a3e';
        ctx.beginPath();
        ctx.moveTo(bx - 75 * s, horizonte);
        ctx.quadraticCurveTo(bx, horizonte - 42 * s, bx + 75 * s, horizonte);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#2e7d32';
        const cx = bx + 34 * s;
        ctx.fillRect(cx - 3 * s, horizonte - 34 * s, 6 * s, 34 * s);
        ctx.fillRect(cx - 13 * s, horizonte - 26 * s, 5 * s, 13 * s);
        ctx.fillRect(cx - 13 * s, horizonte - 26 * s, 10 * s, 5 * s);
        ctx.fillRect(cx + 8 * s, horizonte - 30 * s, 5 * s, 15 * s);
        ctx.fillRect(cx + 3 * s, horizonte - 20 * s, 10 * s, 5 * s);
    } else if (cenario === 'cidade') {
        /* predios da silhueta, igual a Cidade Neon do GT: altura
           e janelas pelo indice, nunca pela posicao na tela */
        const sorteioPredio = Math.sin(indice * 127.1) * 43758.5453;
        const alturaPredio = (52 + (sorteioPredio - Math.floor(sorteioPredio)) * 58) * s;
        ctx.fillStyle = pista.noite ? '#0d1526' : '#5d7086';
        ctx.fillRect(bx - 38 * s, horizonte - alturaPredio, 76 * s, alturaPredio);
        ctx.fillStyle = pista.noite ? '#ffd94d' : 'rgba(255,255,255,0.65)';
        for (let janela = 0; janela < 14; janela++) {
            const jx = bx - 30 * s + (janela % 4) * 17 * s;
            const jy = horizonte - alturaPredio + 8 * s + Math.floor(janela / 4) * 16 * s;
            if (((janela * 7 + indice * 31) % 3 + 3) % 3 !== 0) {
                ctx.fillRect(jx, jy, 7 * s, 9 * s);
            }
        }
        ctx.fillStyle = '#ff2a6a';
        ctx.fillRect(bx - 38 * s, horizonte - alturaPredio - 3 * s, 76 * s, 3 * s);
        if (pista.pinheiros) {
            /* Madring: pinheiros de rua entre os predios,
               na base da silhueta (v1.57) */
            desenharPinheiroPaisagem(bx - 48 * s, horizonte, s * 0.95);
            desenharPinheiroPaisagem(bx + 48 * s, horizonte, s * 1.1);
        }
    } else if (cenario === 'rio') {
        ctx.fillStyle = '#2f6b3a';
        ctx.beginPath();
        ctx.moveTo(bx - 75 * s, horizonte);
        ctx.quadraticCurveTo(bx - 25 * s, horizonte - 52 * s, bx + 25 * s, horizonte);
        ctx.quadraticCurveTo(bx + 55 * s, horizonte - 34 * s, bx + 85 * s, horizonte);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#2f9fd8';
        ctx.fillRect(bx - 50 * s, horizonte - 13 * s, 100 * s, 13 * s);
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fillRect(bx - 38 * s, horizonte - 9 * s, 34 * s, 2 * s);
        ctx.fillRect(bx + 8 * s, horizonte - 5 * s, 28 * s, 2 * s);
        desenharArvorePaisagem(bx - 34 * s, horizonte, s * 0.9);
        desenharArvorePaisagem(bx + 42 * s, horizonte, s * 1.1);
    } else if (cenario === 'farol') {
        ctx.fillStyle = '#1d6fa5';
        ctx.fillRect(bx - 50 * s, horizonte - 18 * s, 100 * s, 18 * s);
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fillRect(bx - 42 * s, horizonte - 13 * s, 30 * s, 2 * s);
        ctx.fillRect(bx + 6 * s, horizonte - 7 * s, 34 * s, 2 * s);
        ctx.fillStyle = '#4b5866';
        ctx.beginPath();
        ctx.moveTo(bx - 58 * s, horizonte);
        ctx.lineTo(bx - 28 * s, horizonte - 18 * s);
        ctx.lineTo(bx + 2 * s, horizonte);
        ctx.closePath();
        ctx.fill();
        const fx = bx + 30 * s;
        ctx.fillStyle = '#f4f6f8';
        ctx.fillRect(fx - 9 * s, horizonte - 74 * s, 18 * s, 74 * s);
        ctx.fillStyle = '#d40000';
        ctx.fillRect(fx - 9 * s, horizonte - 58 * s, 18 * s, 13 * s);
        ctx.fillRect(fx - 9 * s, horizonte - 32 * s, 18 * s, 13 * s);
        ctx.fillStyle = '#16295e';
        ctx.fillRect(fx - 12 * s, horizonte - 84 * s, 24 * s, 11 * s);
        ctx.fillStyle = '#ffd94d';
        ctx.beginPath();
        ctx.arc(fx, horizonte - 78 * s, 5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 217, 77, 0.28)';
        ctx.beginPath();
        ctx.moveTo(fx, horizonte - 78 * s);
        ctx.lineTo(fx - 62 * s, horizonte - 58 * s);
        ctx.lineTo(fx - 62 * s, horizonte - 38 * s);
        ctx.closePath();
        ctx.fill();
    } else if (pista.pinheiros) {
        /* floresta europeia (v1.57): pinheiros altos e
           estreitos, como nas florestas de la - Barcelona,
           Silverstone, Hungaroring e Monza */
        desenharPinheiroPaisagem(bx - 36 * s, horizonte, s * 1.35);
        desenharPinheiroPaisagem(bx - 2 * s, horizonte, s * 1.65);
        desenharPinheiroPaisagem(bx + 32 * s, horizonte, s * 1.2);
        desenharPinheiroPaisagem(bx + 60 * s, horizonte, s * 1.45);
    } else {
        /* floresta: as arvores simples da silhueta do GT */
        desenharArvorePaisagem(bx - 30 * s, horizonte, s);
        desenharArvorePaisagem(bx + 26 * s, horizonte, s * 1.25);
        desenharArvorePaisagem(bx + 58 * s, horizonte, s * 0.85);
    }
}
/* postes de luz a noite, igual a pista noturna do GT Challenge */
function desenharPostesNoite(desenhados) {
    for (let n = desenhados.length - 1; n >= 0; n--) {
        const trecho = desenhados[n];
        if (trecho.indice % 6 !== 0) continue;
        const p = trecho.p1.tela.escala * 900;
        if (p < 0.02) continue;
        for (const lado of [-1, 1]) {
            const px = trecho.p1.tela.x + lado * trecho.p1.tela.w * 1.28;
            const y = trecho.p1.tela.y;
            const alturaPoste = Math.min(altura * 0.42, 150 * p);
            ctx.fillStyle = 'rgba(255, 214, 120, 0.07)';
            ctx.beginPath();
            ctx.ellipse(px - lado * trecho.p1.tela.w * 0.14, y,
                trecho.p1.tela.w * 0.16, Math.max(1, 10 * p), 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#2c3646';
            ctx.lineWidth = Math.max(1, 5 * p);
            ctx.beginPath();
            ctx.moveTo(px, y);
            ctx.lineTo(px, y - alturaPoste);
            ctx.lineTo(px - lado * 34 * p, y - alturaPoste);
            ctx.stroke();
            const lx = px - lado * 34 * p;
            const ly = y - alturaPoste;
            const brilho = ctx.createRadialGradient(lx, ly, 0, lx, ly, 44 * p);
            brilho.addColorStop(0, 'rgba(255, 236, 170, 0.95)');
            brilho.addColorStop(0.35, 'rgba(255, 214, 120, 0.45)');
            brilho.addColorStop(1, 'rgba(255, 214, 120, 0)');
            ctx.fillStyle = brilho;
            ctx.beginPath();
            ctx.arc(lx, ly, 44 * p, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff6d8';
            ctx.beginPath();
            ctx.arc(lx, ly, Math.max(1.2, 5.5 * p), 0, Math.PI * 2);
            ctx.fill();
        }
    }
}
function desenharTrecho(x1, y1, w1, x2, y2, w2, cor, pista, indice,
        inclinacao) {
    ctx.fillStyle = pista.chao[cor];
    ctx.fillRect(0, y2, largura, y1 - y2);
    /* face da ladeira (v1.58): subindo, o chao e a
       pista ficam um pouco mais escuros; descendo, um
       pouco mais claros, para o olho ler a inclinacao
       de longe, igual a luz batendo na ladeira */
    const sombraLadeira = inclinacao > 0.015
        ? 'rgba(0,0,0,' + Math.min(0.28, inclinacao * 2.2) + ')'
        : (inclinacao < -0.015
            ? 'rgba(255,255,255,' +
                Math.min(0.18, -inclinacao * 2.2) + ')'
            : null);
    if (sombraLadeira) {
        ctx.fillStyle = sombraLadeira;
        ctx.fillRect(0, y2, largura, y1 - y2);
    }
    const r1 = w1 / 7;
    const r2 = w2 / 7;
    const corZebra = cor ? '#e8e8e8' : '#d92b2b';
    poligono(x1 - w1 - r1, y1, x1 - w1, y1, x2 - w2, y2, x2 - w2 - r2, y2, corZebra);
    poligono(x1 + w1 + r1, y1, x1 + w1, y1, x2 + w2, y2, x2 + w2 + r2, y2, corZebra);
    poligono(x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2,
        pista.noite ? (cor ? '#3a414d' : '#343b46') : (cor ? '#4b4f57' : '#454a52'));
    if (sombraLadeira) {
        poligono(x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2,
            sombraLadeira);
    }
    if (cor) {
        const faixa1 = w1 / 36;
        const faixa2 = w2 / 36;
        /* cinco linhas tracejadas dividem a pista em 6 faixas iguais,
           igual ao GT Challenge */
        for (const lado of [-2 / 3, -1 / 3, 0, 1 / 3, 2 / 3]) {
            poligono(x1 + lado * w1 - faixa1, y1, x1 + lado * w1 + faixa1, y1,
                x2 + lado * w2 + faixa2, y2, x2 + lado * w2 - faixa2, y2, '#f2f2f2');
        }
    }
}

/* faixa suspensa da chegada, como estava antes (v1.20): um
   portico simples com postes dos dois lados da pista e a faixa
   atravessada por cima, com o nome da pista encima, CHEGADA
   embaixo dele e as 6 luzes de largada em fila embaixo, para
   passar por baixo. Sem placar/colunas: o desenho simples da
   faixa antiga, projetado seguindo a curva da pista para
   aparecer ja de longe e crescer na aproximacao */
function desenharFaixaSuspensaChegada(dz, xCurva, jogadorY) {
    if (dz < 900 || dz > 34000) return;
    const escala = PROFUNDIDADE_CAMERA / dz;
    const x = largura / 2 +
        escala * (0 - (jogadorX * LARGURA_PISTA - xCurva)) * largura / 2;
    const y = altura * 0.52 + deslocamentoVerticalPaisagem -
        escala * ((0 - jogadorY) * EXAGERO_VISUAL_RELEVO -
            ALTURA_CAMERA_VISUAL) * altura / 2;
    const w = escala * LARGURA_PISTA * largura / 2;
    if (w < 6) return;
    const meiaFaixa = w * 1.24;
    const larguraPoste = Math.max(2, w * 0.055);
    const alturaFaixa = Math.max(16, w * 0.46);
    const topoFaixa = y - w * 0.98;
    const baseFaixa = topoFaixa + alturaFaixa;
    /* postes dos dois lados, fora da pista */
    for (const lado of [-1, 1]) {
        const posteX = x + lado * meiaFaixa;
        ctx.fillStyle = '#20262f';
        ctx.fillRect(posteX - larguraPoste / 2, topoFaixa,
            larguraPoste, y - topoFaixa);
        ctx.fillStyle = '#8b95a1';
        ctx.fillRect(posteX - larguraPoste / 2, topoFaixa,
            Math.max(1, larguraPoste * 0.32), y - topoFaixa);
        /* pe do poste */
        ctx.fillStyle = '#14181e';
        ctx.fillRect(posteX - larguraPoste * 0.9, y - larguraPoste * 0.45,
            larguraPoste * 1.8, larguraPoste * 0.45);
        /* mao francesa ligando o poste a faixa */
        ctx.strokeStyle = '#20262f';
        ctx.lineWidth = Math.max(1.5, larguraPoste * 0.42);
        ctx.beginPath();
        ctx.moveTo(posteX, baseFaixa + w * 0.16);
        ctx.lineTo(posteX - lado * w * 0.22, baseFaixa);
        ctx.stroke();
    }
    /* a faixa atravessada por cima da pista */
    const esquerda = x - meiaFaixa - larguraPoste / 2;
    const larguraFaixa = meiaFaixa * 2 + larguraPoste;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(esquerda, baseFaixa, larguraFaixa,
        Math.max(2, alturaFaixa * 0.07));
    ctx.fillStyle = '#0b2a52';
    ctx.fillRect(esquerda, topoFaixa, larguraFaixa, alturaFaixa);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.5, alturaFaixa * 0.045);
    ctx.strokeRect(esquerda, topoFaixa, larguraFaixa, alturaFaixa);
    /* fileiras quadriculadas em cima e embaixo da faixa */
    const quadrado = Math.max(3, alturaFaixa * 0.11);
    const colunas = Math.max(8, Math.round(larguraFaixa / quadrado));
    const larguraQuadrado = larguraFaixa / colunas;
    for (let coluna = 0; coluna < colunas; coluna++) {
        ctx.fillStyle = coluna % 2 ? '#111111' : '#ffffff';
        ctx.fillRect(esquerda + coluna * larguraQuadrado, topoFaixa,
            larguraQuadrado, quadrado);
        ctx.fillStyle = coluna % 2 ? '#ffffff' : '#111111';
        ctx.fillRect(esquerda + coluna * larguraQuadrado,
            baseFaixa - quadrado, larguraQuadrado, quadrado);
    }
    /* nome da pista encima e CHEGADA embaixo dele */
    ctx.fillStyle = '#ffd94d';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const nomePista = PISTAS[pistaAtual].nome.toUpperCase();
    let tamanhoNome = Math.max(6, alturaFaixa * 0.20);
    ctx.font = 'bold ' + Math.round(tamanhoNome) + 'px Arial';
    while (ctx.measureText(nomePista).width > larguraFaixa * 0.94 &&
            tamanhoNome > 5) {
        tamanhoNome -= 0.5;
        ctx.font = 'bold ' + Math.round(tamanhoNome) + 'px Arial';
    }
    ctx.fillText(nomePista, x, topoFaixa + alturaFaixa * 0.27);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold ' + Math.round(alturaFaixa * 0.26) + 'px Arial';
    ctx.fillText('CHEGADA', x, topoFaixa + alturaFaixa * 0.53);
    /* as 6 luzes de largada, em fila embaixo do CHEGADA, na
       propria faixa: acendem uma a uma e apagam todas juntas */
    const raioLuz = Math.min(alturaFaixa * 0.085, larguraFaixa / 16);
    const yLuz = topoFaixa + alturaFaixa * 0.77;
    for (let luz = 0; luz < 6; luz++) {
        const xLuz = x + (luz - 2.5) * larguraFaixa / 12.5;
        const acesa = luz < luzesAcesas;
        ctx.fillStyle = '#2a313c';
        ctx.beginPath();
        ctx.arc(xLuz, yLuz, raioLuz * 1.3, 0, Math.PI * 2);
        ctx.fill();
        if (acesa) {
            ctx.fillStyle = 'rgba(255,45,45,0.35)';
            ctx.beginPath();
            ctx.arc(xLuz, yLuz, raioLuz * 1.7, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = acesa ? '#ff2020' : '#4a1518';
        ctx.beginPath();
        ctx.arc(xLuz, yLuz, raioLuz, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.textBaseline = 'alphabetic';
}
/* ---------- carros de Formula 1: traseira e dianteira ----------
   Traseira (carro da frente na pista): asa traseira alta com
   abas laterais, luz vermelha de chuva no meio, difusor, pneus
   largos a vista, halo e capacete do piloto, pintura da equipe.
   Dianteira (retrovisores): asa dianteira larga, bico no meio,
   pneus dianteiros a vista, bracos de suspensao, halo e capacete.
   Nada de farol, grade, aerofolio de GT nem escapamentos. */
function desenharPneuF1(x, y, larguraPneu, alturaPneu, corAnel) {
    ctx.fillStyle = '#0a0c0f';
    ctx.beginPath();
    ctx.roundRect(x - larguraPneu / 2, y - alturaPneu, larguraPneu, alturaPneu,
        larguraPneu * 0.28);
    ctx.fill();
    /* anel colorido do pneu macio */
    ctx.strokeStyle = corAnel;
    ctx.lineWidth = Math.max(1, larguraPneu * 0.10);
    ctx.beginPath();
    ctx.ellipse(x, y - alturaPneu * 0.42, larguraPneu * 0.30,
        alturaPneu * 0.20, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#39424f';
    ctx.beginPath();
    ctx.ellipse(x, y - alturaPneu * 0.42, larguraPneu * 0.14,
        alturaPneu * 0.10, 0, 0, Math.PI * 2);
    ctx.fill();
}
function desenharHaloCapacete(x, y, w, carro) {
    /* capacete do piloto dentro do halo */
    ctx.fillStyle = carro.detalhe;
    ctx.beginPath();
    ctx.arc(x, y, w * 0.075, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#101c2a';
    ctx.fillRect(x - w * 0.07, y - w * 0.035, w * 0.14, w * 0.028);
    /* halo: arco por cima e pilar no meio */
    ctx.strokeStyle = carro.escura;
    ctx.lineWidth = Math.max(1.5, w * 0.035);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y + w * 0.015, w * 0.16, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y - w * 0.145);
    ctx.lineTo(x, y - w * 0.02);
    ctx.stroke();
    ctx.lineCap = 'butt';
}
function desenharCarroTraseira(x, y, larguraCarro, modelo, nome) {
    const carro = MODELOS[modelo];
    const w = larguraCarro;
    const h = w * 0.48;
    if (w < 4) return;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.54, h * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    /* pneus traseiros largos, a vista */
    desenharPneuF1(x - w * 0.42, y, w * 0.20, h * 0.52, '#e1062c');
    desenharPneuF1(x + w * 0.42, y, w * 0.20, h * 0.52, '#e1062c');
    /* assoalho e difusor */
    ctx.fillStyle = '#14181e';
    ctx.fillRect(x - w * 0.46, y - h * 0.20, w * 0.92, h * 0.20);
    ctx.strokeStyle = 'rgba(255,255,255,0.30)';
    ctx.lineWidth = Math.max(1, w * 0.012);
    for (const fracao of [-0.30, -0.15, 0, 0.15, 0.30]) {
        ctx.beginPath();
        ctx.moveTo(x + fracao * w, y - h * 0.19);
        ctx.lineTo(x + fracao * w * 1.25, y - h * 0.02);
        ctx.stroke();
    }
    /* corpo estreito com a pintura da equipe e faixa de detalhe */
    const corpo = ctx.createLinearGradient(x, y - h, x, y);
    corpo.addColorStop(0, carro.cor);
    corpo.addColorStop(1, carro.escura);
    ctx.fillStyle = corpo;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.30, y - h * 0.18);
    ctx.quadraticCurveTo(x - w * 0.34, y - h * 0.52, x - w * 0.16, y - h * 0.72);
    ctx.lineTo(x - w * 0.05, y - h * 0.86);
    ctx.lineTo(x + w * 0.05, y - h * 0.86);
    ctx.lineTo(x + w * 0.16, y - h * 0.72);
    ctx.quadraticCurveTo(x + w * 0.34, y - h * 0.52, x + w * 0.30, y - h * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = carro.detalhe;
    ctx.fillRect(x - w * 0.045, y - h * 0.86, w * 0.09, h * 0.62);
    /* entrada de ar sobre a cabeca do piloto */
    ctx.fillStyle = carro.escura;
    ctx.beginPath();
    ctx.ellipse(x, y - h * 0.90, w * 0.075, h * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    /* halo e capacete */
    desenharHaloCapacete(x, y - h * 0.68, w, carro);
    /* espelhos */
    ctx.fillStyle = carro.cor;
    ctx.fillRect(x - w * 0.30, y - h * 0.70, w * 0.09, h * 0.07);
    ctx.fillRect(x + w * 0.21, y - h * 0.70, w * 0.09, h * 0.07);
    /* asa traseira alta: abas laterais e dois planos */
    ctx.fillStyle = carro.escura;
    ctx.fillRect(x - w * 0.50, y - h * 1.06, w * 0.07, h * 0.42);
    ctx.fillRect(x + w * 0.43, y - h * 1.06, w * 0.07, h * 0.42);
    ctx.fillStyle = carro.cor;
    ctx.fillRect(x - w * 0.50, y - h * 1.06, w * 1.00, h * 0.13);
    ctx.fillStyle = carro.detalhe;
    ctx.fillRect(x - w * 0.50, y - h * 0.95, w * 1.00, h * 0.045);
    ctx.fillStyle = carro.escura;
    ctx.fillRect(x - w * 0.44, y - h * 0.86, w * 0.88, h * 0.09);
    /* pilar da asa e luz vermelha de chuva piscando no meio */
    ctx.fillStyle = '#14181e';
    ctx.fillRect(x - w * 0.025, y - h * 0.86, w * 0.05, h * 0.30);
    const luzAcesa = Math.floor(tempoSessao * 2.5) % 2 === 0;
    ctx.fillStyle = luzAcesa ? '#ff2222' : '#7d1010';
    if (luzAcesa) {
        ctx.shadowColor = '#ff2222';
        ctx.shadowBlur = w * 0.06;
    }
    ctx.beginPath();
    ctx.roundRect(x - w * 0.045, y - h * 0.60, w * 0.09, h * 0.16, w * 0.03);
    ctx.fill();
    ctx.shadowBlur = 0;
    if (nome && w > 90 && w < 520) {
        ctx.font = 'bold ' + Math.round(Math.min(w * 0.11, 22)) + 'px Arial';
        ctx.textAlign = 'center';
        const larguraNome = ctx.measureText(nome).width + 14;
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(x - larguraNome / 2, y - h * 1.12 - Math.min(w * 0.20, 34),
            larguraNome, Math.min(w * 0.16, 28));
        ctx.fillStyle = '#ffffff';
        ctx.fillText(nome, x, y - h * 1.12 - Math.min(w * 0.085, 13));
    }
}
/* dianteira do carro que vem atras, vista nos retrovisores:
   asa dianteira, bico, pneus a vista, halo e capacete */
function desenharCarroFrente(x, y, larguraCarro, modelo) {
    const carro = MODELOS[modelo];
    const w = larguraCarro;
    const h = w * 0.48;
    if (w < 4) return;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.54, h * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    /* pneus dianteiros a vista */
    desenharPneuF1(x - w * 0.42, y, w * 0.18, h * 0.50, '#e1062c');
    desenharPneuF1(x + w * 0.42, y, w * 0.18, h * 0.50, '#e1062c');
    /* asa dianteira larga, com abas nas pontas */
    ctx.fillStyle = carro.escura;
    ctx.fillRect(x - w * 0.52, y - h * 0.26, w * 1.04, h * 0.10);
    ctx.fillStyle = carro.cor;
    ctx.fillRect(x - w * 0.52, y - h * 0.34, w * 1.04, h * 0.09);
    ctx.fillStyle = carro.detalhe;
    ctx.fillRect(x - w * 0.52, y - h * 0.37, w * 1.04, h * 0.035);
    ctx.fillStyle = carro.escura;
    ctx.fillRect(x - w * 0.52, y - h * 0.44, w * 0.05, h * 0.28);
    ctx.fillRect(x + w * 0.47, y - h * 0.44, w * 0.05, h * 0.28);
    /* bracos de suspensao dos pneus ate o corpo */
    ctx.strokeStyle = '#14181e';
    ctx.lineWidth = Math.max(1.5, w * 0.022);
    for (const lado of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x + lado * w * 0.40, y - h * 0.46);
        ctx.lineTo(x + lado * w * 0.13, y - h * 0.62);
        ctx.moveTo(x + lado * w * 0.40, y - h * 0.30);
        ctx.lineTo(x + lado * w * 0.15, y - h * 0.44);
        ctx.stroke();
    }
    /* bico no meio, descendo ate a asa, com a faixa da equipe */
    const corpo = ctx.createLinearGradient(x, y - h, x, y);
    corpo.addColorStop(0, carro.cor);
    corpo.addColorStop(1, carro.escura);
    ctx.fillStyle = corpo;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.055, y - h * 0.30);
    ctx.lineTo(x - w * 0.13, y - h * 0.66);
    ctx.quadraticCurveTo(x, y - h * 0.74, x + w * 0.13, y - h * 0.66);
    ctx.lineTo(x + w * 0.055, y - h * 0.30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = carro.detalhe;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.028, y - h * 0.30);
    ctx.lineTo(x - w * 0.045, y - h * 0.68);
    ctx.lineTo(x + w * 0.045, y - h * 0.68);
    ctx.lineTo(x + w * 0.028, y - h * 0.30);
    ctx.closePath();
    ctx.fill();
    /* laterais do cockpit e entrada de ar sobre a cabeca */
    ctx.fillStyle = corpo;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.30, y - h * 0.42);
    ctx.quadraticCurveTo(x - w * 0.32, y - h * 0.72, x - w * 0.14, y - h * 0.82);
    ctx.lineTo(x + w * 0.14, y - h * 0.82);
    ctx.quadraticCurveTo(x + w * 0.32, y - h * 0.72, x + w * 0.30, y - h * 0.42);
    ctx.quadraticCurveTo(x, y - h * 0.56, x - w * 0.30, y - h * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = carro.escura;
    ctx.beginPath();
    ctx.ellipse(x, y - h * 0.94, w * 0.075, h * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    /* halo e capacete, espelhos dos lados */
    desenharHaloCapacete(x, y - h * 0.72, w, carro);
    ctx.fillStyle = carro.cor;
    ctx.fillRect(x - w * 0.32, y - h * 0.74, w * 0.09, h * 0.07);
    ctx.fillRect(x + w * 0.23, y - h * 0.74, w * 0.09, h * 0.07);
}
function desenharPista() {
    const pista = PISTAS[pistaAtual];
    const trechoBase = trechoEm(posicao);
    const parteBase = (posicao % TAMANHO_TRECHO) / TAMANHO_TRECHO;
    const jogadorZ = ALTURA_CAMERA * PROFUNDIDADE_CAMERA;
    const trechoJogador = trechoEm(posicao + jogadorZ);
    const parteJogador = ((posicao + jogadorZ) % TAMANHO_TRECHO) / TAMANHO_TRECHO;
    const jogadorY = interpolar(trechoJogador.p1.mundo.y, trechoJogador.p2.mundo.y, parteJogador);
    /* sentir a subida e a descida na tela (v1.57): olhando
       a inclinacao media da pista a frente, o horizonte e
       a pista sobem na tela quando a pista sobe e caem
       quando ela desce, com limite para nao exagerar.
       A paisagem e a pista usam o mesmo deslocamento,
       para o chao continuar encostando no horizonte */
    /* v1.58: olhar mais para a ladeira que vem - metade
       a inclinacao perto do carro, metade a media dos
       proximos 12000, com deslocamento maior e suave
       (sem pular de um quadro para o outro) */
    const inclinacaoAdiante =
        0.5 * inclinacaoPistaEm(posicao + 2500) +
        0.5 * (alturaPistaEm(posicao + 12000) -
            alturaPistaEm(posicao)) / 12000;
    const deslocamentoAlvo = -limitar(
        inclinacaoAdiante * altura * 2.4,
        -altura * 0.075, altura * 0.075);
    deslocamentoVerticalPaisagem +=
        (deslocamentoAlvo - deslocamentoVerticalPaisagem) * 0.12;
    desenharCeu(pista, deslocamentoPaisagem);
    let maxY = altura;
    let x = 0;
    let dx = -(trechoBase.curva * parteBase);
    const desenhados = [];
    for (let n = 0; n < TRECHOS_DESENHADOS; n++) {
        const trecho = trechos[(trechoBase.indice + n) % trechos.length];
        const voltaTrecho = trecho.indice < trechoBase.indice;
        const cameraZ = posicao - (voltaTrecho ? comprimentoPista : 0);
        projetar(trecho.p1, jogadorX * LARGURA_PISTA - x, jogadorY + ALTURA_CAMERA, cameraZ);
        projetar(trecho.p2, jogadorX * LARGURA_PISTA - x - dx, jogadorY + ALTURA_CAMERA, cameraZ);
        x += dx;
        dx += trecho.curva;
        trecho.recorte = maxY;
        if (trecho.p1.camera.z <= PROFUNDIDADE_CAMERA || trecho.p2.tela.y >= trecho.p1.tela.y ||
            trecho.p2.tela.y >= maxY) {
            continue;
        }
        desenharTrecho(trecho.p1.tela.x, trecho.p1.tela.y, trecho.p1.tela.w,
            trecho.p2.tela.x, trecho.p2.tela.y, trecho.p2.tela.w, trecho.cor, pista,
            trecho.indice,
            (trecho.p2.mundo.y - trecho.p1.mundo.y) / TAMANHO_TRECHO);
        desenhados.push(trecho);
        maxY = trecho.p1.tela.y;
    }
    /* sem arvores nem predios na beira da pista: a paisagem e a
       silhueta no horizonte, igual ao GT Challenge. A noite,
       so os postes de luz dos dois lados, como na Cidade Neon */
    if (pista.noite) desenharPostesNoite(desenhados);
    /* a faixa suspensa na pista, como estava antes: aparece ja
       de longe (ate o fundo da grade de largada) e cresce em
       perspectiva na aproximacao, seguindo a curva da pista */
    const distanciaChegada = (comprimentoPista -
        (posicao % comprimentoPista)) % comprimentoPista;
    if (distanciaChegada > 900 && distanciaChegada < 34000) {
        let dxFaixa = -(trechoBase.curva * parteBase);
        let xFaixa = 0;
        const passosFaixa = Math.floor(distanciaChegada / TAMANHO_TRECHO);
        for (let i = 0; i < passosFaixa; i++) {
            xFaixa += dxFaixa;
            dxFaixa += trechos[(trechoBase.indice + i) %
                trechos.length].curva;
        }
        desenharFaixaSuspensaChegada(distanciaChegada, xFaixa, jogadorY);
    }
    if (estado !== 'corrida' && estado !== 'contagem' &&
            estado !== 'aguardando') return;
    const visiveis = [];
    for (const piloto of pilotos) {
        if (piloto.ehJogador) continue;
        let dz = (piloto.progresso % comprimentoPista) - posicao;
        if (dz < -comprimentoPista / 2) dz += comprimentoPista;
        if (dz > comprimentoPista / 2) dz -= comprimentoPista;
        if (dz > 200 && dz < TRECHOS_DESENHADOS * TAMANHO_TRECHO * 0.92) {
            visiveis.push({ piloto: piloto, dz: dz });
        }
    }
    visiveis.sort((a, b) => b.dz - a.dz);
    for (const item of visiveis) {
        const zPiloto = posicao + item.dz;
        const trecho = trechoEm(zPiloto);
        const parte = (zPiloto % TAMANHO_TRECHO) / TAMANHO_TRECHO;
        let dxCurva = -(trechoBase.curva * parteBase);
        let xCurva = 0;
        const passos = Math.min(60, Math.floor(item.dz / TAMANHO_TRECHO));
        for (let i = 0; i < passos; i++) {
            xCurva += dxCurva;
            dxCurva += trechos[(trechoBase.indice + i) % trechos.length].curva;
        }
        const ponto = {
            mundo: {
                x: item.piloto.faixa * LARGURA_PISTA,
                y: interpolar(trecho.p1.mundo.y, trecho.p2.mundo.y, parte),
                z: zPiloto
            },
            camera: {}, tela: {}
        };
        projetar(ponto, jogadorX * LARGURA_PISTA - xCurva, jogadorY + ALTURA_CAMERA, posicao);
        if (ponto.tela.y > trecho.recorte + altura * 0.3) continue;
        desenharCarroTraseira(ponto.tela.x, ponto.tela.y,
            ponto.tela.escala * largura * 1000,
            item.piloto.modelo, item.dz < 5200 ? item.piloto.nome : '');
    }
}
/* minimapa no canto superior direito, desenho proprio de cada pista */
function pontoMinimapa(pista, progresso, caixa) {
    const fracao = ((progresso % comprimentoPista) + comprimentoPista) % comprimentoPista /
        comprimentoPista;
    const pontos = pista.tracado;
    const medidas = medidasDoTracado(pista);
    let restante = fracao * medidas.perimetro;
    let i = 0;
    while (i < pontos.length - 1 && restante > medidas.comprimentos[i]) {
        restante -= medidas.comprimentos[i];
        i++;
    }
    const proximo = (i + 1) % pontos.length;
    const parte = limitar(restante / medidas.comprimentos[i], 0, 1);
    return {
        x: caixa.x + interpolar(pontos[i][0], pontos[proximo][0], parte) * caixa.w,
        y: caixa.y + interpolar(pontos[i][1], pontos[proximo][1], parte) * caixa.h
    };
}
function desenharMinimapa() {
    if (estado === 'menu' || estado === 'fim' || estado === 'grade') return;
    const pista = PISTAS[pistaAtual];
    const emPe = altura > largura;
    const tamanho = Math.min(largura, altura) * (emPe ? 0.34 : 0.30);
    const caixa = { x: largura - tamanho - 12, y: emPe ? 58 : 44,
        w: tamanho, h: tamanho * 0.82 };
    ctx.fillStyle = 'rgba(11,30,58,0.97)';
    ctx.beginPath();
    ctx.roundRect(caixa.x - 8, caixa.y - 8, caixa.w + 16, caixa.h + 16, 14);
    ctx.fill();
    /* desenho do circuito igual ao GT Challenge: contorno escuro,
       faixa branca e o meio escuro, com a linha de chegada
       marcada em amarelo no comeco do desenho */
    const caminhoMapa = () => {
        ctx.beginPath();
        pista.tracado.forEach((ponto, indice) => {
            const x = caixa.x + ponto[0] * caixa.w;
            const y = caixa.y + ponto[1] * caixa.h;
            if (indice === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.closePath();
    };
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    caminhoMapa();
    ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.lineWidth = Math.max(6, tamanho * 0.062);
    ctx.stroke();
    caminhoMapa();
    ctx.strokeStyle = '#e8eef5';
    ctx.lineWidth = Math.max(3.4, tamanho * 0.036);
    ctx.stroke();
    caminhoMapa();
    ctx.strokeStyle = '#31435f';
    ctx.lineWidth = Math.max(1.2, tamanho * 0.013);
    ctx.stroke();
    const largadaMapa = pista.tracado[0];
    const seguinteMapa = pista.tracado[1];
    let tangenteX = seguinteMapa[0] - largadaMapa[0];
    let tangenteY = seguinteMapa[1] - largadaMapa[1];
    const tamanhoTangente = Math.hypot(tangenteX, tangenteY) || 1;
    tangenteX /= tamanhoTangente;
    tangenteY /= tamanhoTangente;
    const chegadaX = caixa.x + largadaMapa[0] * caixa.w;
    const chegadaY = caixa.y + largadaMapa[1] * caixa.h;
    const meiaFaixa = Math.max(4, tamanho * 0.045);
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = Math.max(2.4, tamanho * 0.026);
    ctx.beginPath();
    ctx.moveTo(chegadaX + tangenteY * meiaFaixa, chegadaY - tangenteX * meiaFaixa);
    ctx.lineTo(chegadaX - tangenteY * meiaFaixa, chegadaY + tangenteX * meiaFaixa);
    ctx.stroke();
    /* no quadrinho vai o nome da pista, no lugar de MAPA;
       a letra diminui ate o nome caber na largura do quadrinho */
    ctx.fillStyle = '#cfe2f5';
    let tamanhoNomeMapa = Math.max(7, Math.round(tamanho * 0.07));
    ctx.font = 'bold ' + tamanhoNomeMapa + 'px Arial';
    while (ctx.measureText(pista.nome).width > caixa.w + 12 &&
            tamanhoNomeMapa > 6) {
        tamanhoNomeMapa -= 0.5;
        ctx.font = 'bold ' + tamanhoNomeMapa + 'px Arial';
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 3;
    ctx.fillText(pista.nome, caixa.x - 2, caixa.y - 6);
    ctx.shadowBlur = 0;
    if (estado === 'corrida' || estado === 'contagem' ||
            estado === 'aguardando') {
        /* os outros carros no mapa, igual ao GT Challenge:
           um pontinho na cor de cada carro, com borda branca */
        for (const piloto of pilotos) {
            if (piloto.ehJogador) continue;
            const ponto = pontoMinimapa(pista, piloto.progresso, caixa);
            ctx.fillStyle = MODELOS[piloto.modelo].cor;
            ctx.strokeStyle = 'rgba(255,255,255,0.9)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(ponto.x, ponto.y, Math.max(2.6, tamanho * 0.026),
                0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
    }
    const pontoJogador = pontoMinimapa(pista, progressoJogador, caixa);
    ctx.fillStyle = '#ffd94d';
    ctx.strokeStyle = '#d92b2b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pontoJogador.x, pontoJogador.y, Math.max(4, tamanho * 0.032), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
}

/* ---------- cockpit de Formula 1 de cada equipe ---------- */
/* volante de Formula 1: retangular, tela no meio com marcha e
   velocidade, luzes de giro em cima, botoes e borboletas atras.
   Vira junto com as setas, com as luvas segurando. */
function desenharVolante(x, y, raio, modelo, rpm, kmh) {
    const cabine = modelo.cabine;
    /* borboletas atras do volante, mexendo na troca de marcha */
    const puxada = trocaMarcha * raio * 0.05;
    ctx.fillStyle = '#39424f';
    for (const lado of [-1, 1]) {
        ctx.save();
        ctx.translate(x + lado * raio * 0.82, y - raio * 0.55);
        ctx.rotate(volante * 0.55 + lado * 0.35);
        ctx.beginPath();
        ctx.roundRect(-raio * 0.07, -raio * 0.30 + (lado > 0 ? puxada : 0),
            raio * 0.14, raio * 0.52, raio * 0.06);
        ctx.fill();
        ctx.restore();
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(volante);
    /* aro retangular de corrida */
    ctx.strokeStyle = '#15181d';
    ctx.lineWidth = raio * 0.17;
    ctx.beginPath();
    ctx.roundRect(-raio * 1.12, -raio * 0.78, raio * 2.24, raio * 1.56, raio * 0.34);
    ctx.stroke();
    ctx.strokeStyle = cabine.filete;
    ctx.lineWidth = raio * 0.17;
    ctx.beginPath();
    ctx.moveTo(-raio * 0.14, -raio * 0.78);
    ctx.lineTo(raio * 0.14, -raio * 0.78);
    ctx.stroke();
    /* corpo central do volante */
    const cubo = ctx.createRadialGradient(0, -raio * 0.1, raio * 0.05, 0, 0, raio * 0.95);
    cubo.addColorStop(0, '#2c333e');
    cubo.addColorStop(1, '#101418');
    ctx.fillStyle = cubo;
    ctx.beginPath();
    ctx.roundRect(-raio * 0.82, -raio * 0.62, raio * 1.64, raio * 1.24, raio * 0.22);
    ctx.fill();
    ctx.strokeStyle = cabine.filete;
    ctx.lineWidth = raio * 0.03;
    ctx.stroke();
    /* luzes de giro em cima da tela */
    const segmentos = 15;
    const acesos = Math.round(limitar(rpm / 8500, 0, 1) * segmentos);
    for (let i = 0; i < segmentos; i++) {
        ctx.fillStyle = i < acesos
            ? (i > 11 ? '#ff4444' : i > 8 ? '#ffd75e' : '#51ff7a')
            : 'rgba(255,255,255,0.14)';
        ctx.beginPath();
        ctx.arc(-raio * 0.63 + i * raio * 0.09, -raio * 0.50, raio * 0.032, 0, Math.PI * 2);
        ctx.fill();
    }
    /* tela do volante: marcha bem grande e velocidade */
    ctx.fillStyle = '#05090f';
    ctx.beginPath();
    ctx.roundRect(-raio * 0.42, -raio * 0.40, raio * 0.84, raio * 0.80, raio * 0.08);
    ctx.fill();
    ctx.strokeStyle = cabine.tela;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#51ff7a';
    ctx.font = 'bold ' + Math.round(raio * 0.52) + 'px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(marcha), 0, -raio * 0.10);
    ctx.fillStyle = cabine.tela;
    ctx.font = 'bold ' + Math.round(raio * 0.20) + 'px Arial';
    ctx.fillText(kmh + ' km/h', 0, raio * 0.26);
    ctx.textBaseline = 'alphabetic';
    /* botoes coloridos e rotativos dos lados da tela */
    const coresBotoes = ['#e1062c', '#ffd75e', '#2b6fd6', '#51ff7a', '#f47600', '#e8edf2'];
    for (const lado of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
            ctx.fillStyle = coresBotoes[(i + (lado > 0 ? 3 : 0)) % coresBotoes.length];
            ctx.beginPath();
            ctx.arc(lado * raio * 0.62, -raio * 0.32 + i * raio * 0.30,
                raio * 0.075, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = '#39424f';
        ctx.beginPath();
        ctx.arc(lado * raio * 0.62, raio * 0.42, raio * 0.11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#e8edf2';
        ctx.lineWidth = Math.max(1.5, raio * 0.025);
        ctx.beginPath();
        ctx.moveTo(lado * raio * 0.62, raio * 0.42);
        ctx.lineTo(lado * raio * 0.62 + raio * 0.07, raio * 0.42 - raio * 0.08);
        ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic bold ' + Math.round(raio * 0.20) + 'px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(modelo.sigla, 0, raio * 0.56);
    /* luvas segurando dos dois lados */
    for (const lado of [-1, 1]) {
        const gx = lado * raio * 1.10;
        ctx.fillStyle = cabine.luva;
        ctx.beginPath();
        ctx.ellipse(gx, 0, raio * 0.20, raio * 0.32, lado * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        for (let dedo = 0; dedo < 4; dedo++) {
            ctx.beginPath();
            ctx.ellipse(gx - lado * raio * 0.10, -raio * 0.17 + dedo * raio * 0.11,
                raio * 0.085, raio * 0.05, 0, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    ctx.restore();
}
/* carros vistos em cada retrovisor (v1.12): no do teto, aquele
   grande, aparece a dianteira de todos os carros atras que for
   possivel; nos laterais, so os carros que estao daquele lado.
   A distancia e a fisica na pista, nao a do total da corrida:
   o retardatario ultrapassado esta uma volta atras no total,
   mas logo atras na pista, e tem de aparecer no retrovisor
   (v1.26), igual ao desenho dos carros a frente, que tambem
   mede pela posicao na pista */
function carrosNoEspelho(tipo) {
    const lista = [];
    if (!comprimentoPista) return lista;
    for (const piloto of pilotos) {
        if (piloto.ehJogador) continue;
        /* no qualify os adversarios ficam guardados longe
           (-999999): nao estao na pista, nao entram no espelho */
        if (piloto.progresso < -50000) continue;
        let atras = (progressoJogador - piloto.progresso) %
            comprimentoPista;
        if (atras > comprimentoPista / 2) atras -= comprimentoPista;
        if (atras < -comprimentoPista / 2) atras += comprimentoPista;
        const lado = piloto.faixa - jogadorX;
        if (tipo === 'teto') {
            if (atras > -600 && atras < 14000) {
                lista.push({ piloto: piloto, atras: atras, lado: lado });
            }
        } else if (tipo === 'esquerdo') {
            if (lado < -0.08 && atras > -1200 && atras < 8000) {
                lista.push({ piloto: piloto, atras: atras, lado: lado });
            }
        } else if (tipo === 'direito') {
            if (lado > 0.08 && atras > -1200 && atras < 8000) {
                lista.push({ piloto: piloto, atras: atras, lado: lado });
            }
        }
    }
    /* do mais longe para o mais perto, para o perto ficar por cima */
    lista.sort((a, b) => b.atras - a.atras);
    return lista;
}
function desenharEspelho(x, y, w, h, tipo) {
    ctx.fillStyle = '#101418';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, h * 0.32);
    ctx.fill();
    const vidro = ctx.createLinearGradient(x, y, x, y + h);
    vidro.addColorStop(0, PISTAS[pistaAtual].ceu[0]);
    vidro.addColorStop(0.55, PISTAS[pistaAtual].ceu[1]);
    vidro.addColorStop(0.56, '#454a52');
    vidro.addColorStop(1, '#2c3038');
    ctx.fillStyle = vidro;
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 4, w - 8, h - 8, h * 0.28);
    ctx.fill();
    /* dianteiras de todos os carros daquele espelho, na posicao
       lateral e no tamanho conforme a distancia atras */
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 4, w - 8, h - 8, h * 0.28);
    ctx.clip();
    for (const item of carrosNoEspelho(tipo)) {
        const distancia = Math.max(0, item.atras);
        const tamanho = w * limitar(1500 / (distancia + 1100), 0.07, 0.46);
        const centroX = x + w / 2 + item.lado * w * 0.34;
        const baseY = y + h - 4 - limitar(distancia / 14000, 0, 1) * h * 0.38;
        desenharCarroFrente(centroX, baseY, tamanho, item.piloto.modelo);
    }
    ctx.restore();
}
/* cockpit de Formula 1: vidro da frente (halo) por cima, bico
   no meio, asa dianteira a vista, sem desenho de rodas no
   carro do jogador, laterais do cockpit na pintura da equipe e volante
   com tela. Na tela em pe o vidro e mais curto, para nao ficar
   comprido, e os retrovisores laterais ficam na mesma altura
   da tela deitada (40% da altura). */
function desenharCabine() {
    const modelo = MODELOS[modeloJogador];
    const cabine = modelo.cabine;
    const rpm = calcularMarchaRpm();
    const kmh = Math.round(velocidade / VELOCIDADE_MAXIMA * 330);
    const menor = Math.min(largura, altura);
    const emPe = altura > largura;
    const balanco = -volante * largura * 0.006;

    /* bico no meio, baixo, com a faixa da equipe: da para medir
       o espaco ate o carro da frente sem tampar ninguem */
    const bico = ctx.createLinearGradient(0, altura * 0.68, 0, altura * 0.90);
    bico.addColorStop(0, modelo.cor);
    bico.addColorStop(1, modelo.escura);
    ctx.fillStyle = bico;
    ctx.beginPath();
    ctx.moveTo(largura * 0.472 + balanco, altura * 0.700);
    ctx.quadraticCurveTo(largura * 0.5 + balanco, altura * 0.684,
        largura * 0.528 + balanco, altura * 0.700);
    ctx.lineTo(largura * 0.585, altura * 0.90);
    ctx.lineTo(largura * 0.415, altura * 0.90);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = Math.max(2, menor * 0.004);
    ctx.stroke();
    ctx.fillStyle = modelo.detalhe;
    ctx.beginPath();
    ctx.moveTo(largura * 0.488 + balanco, altura * 0.692);
    ctx.lineTo(largura * 0.512 + balanco, altura * 0.692);
    ctx.lineTo(largura * 0.535, altura * 0.90);
    ctx.lineTo(largura * 0.465, altura * 0.90);
    ctx.closePath();
    ctx.fill();

    /* laterais do cockpit (sidepods) na pintura da equipe */
    for (const lado of [-1, 1]) {
        const lateral = ctx.createLinearGradient(0, altura * 0.78, 0, altura);
        lateral.addColorStop(0, modelo.cor);
        lateral.addColorStop(1, '#0d1015');
        ctx.fillStyle = lateral;
        ctx.beginPath();
        if (lado < 0) {
            ctx.moveTo(0, altura * 0.845);
            ctx.quadraticCurveTo(largura * 0.20, altura * 0.795, largura * 0.415, altura * 0.90);
            ctx.lineTo(largura * 0.415, altura);
            ctx.lineTo(0, altura);
        } else {
            ctx.moveTo(largura, altura * 0.845);
            ctx.quadraticCurveTo(largura * 0.80, altura * 0.795, largura * 0.585, altura * 0.90);
            ctx.lineTo(largura * 0.585, altura);
            ctx.lineTo(largura, altura);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = modelo.detalhe;
        ctx.lineWidth = Math.max(3, menor * 0.007);
        ctx.beginPath();
        if (lado < 0) {
            ctx.moveTo(0, altura * 0.85);
            ctx.quadraticCurveTo(largura * 0.20, altura * 0.80, largura * 0.415, altura * 0.90);
        } else {
            ctx.moveTo(largura, altura * 0.85);
            ctx.quadraticCurveTo(largura * 0.80, altura * 0.80, largura * 0.585, altura * 0.90);
        }
        ctx.stroke();
    }
    /* nome da equipe na lateral esquerda */
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = 'italic bold ' + Math.round(menor * 0.038) + 'px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(modelo.nome.toUpperCase(), largura * 0.035, altura * 0.925);

    /* asa dianteira a vista, de ponta a ponta, desenhada depois
       das laterais para nao ficar escondida atras delas: elemento
       principal escuro, flap na cor da equipe, filete de detalhe
       e abas nas pontas */
    const asaEsq = largura * 0.09 + balanco;
    const asaDir = largura * 0.91 + balanco;
    const asaTopo = altura * 0.850;
    const asaBase = altura * 0.904;
    const asa = ctx.createLinearGradient(0, asaTopo, 0, asaBase);
    asa.addColorStop(0, modelo.escura);
    asa.addColorStop(1, '#0d1015');
    ctx.fillStyle = asa;
    ctx.beginPath();
    ctx.moveTo(asaEsq, asaTopo + altura * 0.010);
    ctx.quadraticCurveTo(largura * 0.5 + balanco, asaTopo - altura * 0.014,
        asaDir, asaTopo + altura * 0.010);
    ctx.lineTo(asaDir, asaBase - altura * 0.008);
    ctx.quadraticCurveTo(largura * 0.5 + balanco, asaBase + altura * 0.010,
        asaEsq, asaBase - altura * 0.008);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = Math.max(2, menor * 0.004);
    ctx.stroke();
    /* flap superior na cor da equipe */
    ctx.fillStyle = modelo.cor;
    ctx.beginPath();
    ctx.moveTo(asaEsq + largura * 0.012, asaTopo + altura * 0.004);
    ctx.quadraticCurveTo(largura * 0.5 + balanco, asaTopo - altura * 0.018,
        asaDir - largura * 0.012, asaTopo + altura * 0.004);
    ctx.lineTo(asaDir - largura * 0.012, asaTopo + altura * 0.020);
    ctx.quadraticCurveTo(largura * 0.5 + balanco, asaTopo - altura * 0.002,
        asaEsq + largura * 0.012, asaTopo + altura * 0.020);
    ctx.closePath();
    ctx.fill();
    /* filete de detalhe atravessando a asa */
    ctx.strokeStyle = modelo.detalhe;
    ctx.lineWidth = Math.max(3, menor * 0.008);
    ctx.beginPath();
    ctx.moveTo(asaEsq + largura * 0.015, altura * 0.886);
    ctx.quadraticCurveTo(largura * 0.5 + balanco, altura * 0.872,
        asaDir - largura * 0.015, altura * 0.886);
    ctx.stroke();
    /* abas nas pontas da asa */
    ctx.fillStyle = modelo.detalhe;
    for (const pontaX of [asaEsq, asaDir]) {
        ctx.beginPath();
        ctx.moveTo(pontaX, altura * 0.830);
        ctx.lineTo(pontaX + (pontaX === asaEsq ? 1 : -1) * largura * 0.016,
            altura * 0.838);
        ctx.lineTo(pontaX + (pontaX === asaEsq ? 1 : -1) * largura * 0.016,
            asaBase);
        ctx.lineTo(pontaX, asaBase);
        ctx.closePath();
        ctx.fill();
    }

    /* vidro da frente (halo) por cima do cockpit: arco e pilar no
       meio, fino. Na tela deitada ele fica como era antes da
       v1.30; na tela em pe o arco comeca bem mais embaixo, para
       o vidro nao ficar comprido, e o pilar tambem encurta. */
    const vidroCurva = altura * (emPe ? 0.48 : 0.30);
    const vidroOmbro = altura * (emPe ? 0.345 : 0.185);
    const vidroTopo = altura * (emPe ? 0.30 : 0.115);
    const vidroPilar = altura * (emPe ? 0.32 : 0.135);
    ctx.strokeStyle = '#14181e';
    ctx.lineWidth = Math.max(7, menor * 0.020);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(largura * 0.055, altura * 0.86);
    ctx.quadraticCurveTo(largura * 0.10, vidroCurva, largura * 0.30, vidroOmbro);
    ctx.quadraticCurveTo(largura * 0.5, vidroTopo, largura * 0.70, vidroOmbro);
    ctx.quadraticCurveTo(largura * 0.90, vidroCurva, largura * 0.945, altura * 0.86);
    ctx.stroke();
    ctx.strokeStyle = modelo.cor;
    ctx.lineWidth = Math.max(3, menor * 0.009);
    ctx.beginPath();
    ctx.moveTo(largura * 0.30, vidroOmbro);
    ctx.quadraticCurveTo(largura * 0.5, vidroTopo, largura * 0.70, vidroOmbro);
    ctx.stroke();
    /* pilar central do vidro ate o bico */
    ctx.strokeStyle = '#14181e';
    ctx.lineWidth = Math.max(6, menor * 0.017);
    ctx.beginPath();
    ctx.moveTo(largura * 0.5, vidroPilar);
    ctx.lineTo(largura * 0.5 + balanco * 0.5, altura * 0.69);
    ctx.stroke();
    ctx.strokeStyle = modelo.detalhe;
    ctx.lineWidth = Math.max(2, menor * 0.006);
    ctx.beginPath();
    ctx.moveTo(largura * 0.5, vidroPilar);
    ctx.lineTo(largura * 0.5 + balanco * 0.5, altura * 0.69);
    ctx.stroke();
    ctx.lineCap = 'butt';

    /* painel de classificacao, volta e tempo: em todas as telas
       ele fica um pouco abaixo do retrovisor direito (v1.33),
       alinhado com a borda direita dele, para ficar mais visivel.
       O painel e flexivel (v1.34): ele mede cada linha ja com a
       letra dela e cresce para a esquerda o quanto precisar,
       para o cronometro da volta nunca ficar fora do painel;
       a altura acompanha as linhas. A ultima linha mostra o
       recorde da pista so na corrida; no qualify mostra o tempo
       da volta atual. Ao bater o recorde, o painel pisca em
       amarelo por alguns segundos */
    /* qualify inclui a contagem das luzes antes dele (e a pausa
       durante ele): o recorde nao aparece em nenhum dos dois */
    const emQualify = estado === 'qualify' ||
        ((estado === 'contagem' || estado === 'pausado') &&
            estadoAntesPausa === 'qualify');
    const piscando = piscaRecorde > 0 &&
        Math.floor(piscaRecorde / 0.25) % 2 === 0;
    const textoPosicao = emQualify
        ? 'QUALIFY ' + Math.min(voltasQualifyFeitas + 1, 3) + '/3'
        : posicaoNaCorrida() + 'º  ·  volta ' +
            Math.min(volta, voltasCorrida) + '/' + voltasCorrida;
    const textoTempo = emQualify && melhorVoltaQualify
        ? 'melhor ' + formatarTempo(melhorVoltaQualify)
        : 'volta ' + formatarTempo(tempoVolta) + ' · ' +
            formatarTempo(tempoSessao);
    /* recorde da pista so na corrida; no qualify, a ultima
       linha mostra o tempo da volta atual */
    const textoUltimaLinha = emQualify
        ? 'volta ' + formatarTempo(tempoVolta)
        : (recordeVoltaPista
            ? 'recorde ' + formatarTempo(recordeVoltaPista)
            : 'recorde —');
    const linhasPainel = [
        { texto: piscaRecorde > 0 ? '🏆 NOVO RECORDE!'
                : modelo.nome.toUpperCase(),
            fonte: Math.round(menor * 0.034), negrito: true,
            cor: piscando ? '#0b1e3a' : cabine.tela },
        { texto: textoPosicao,
            fonte: Math.round(menor * (emPe ? 0.043 : 0.037)),
            negrito: true,
            cor: piscando ? '#0b1e3a' : '#ffffff' },
        { texto: textoTempo,
            fonte: Math.round(menor * 0.037), negrito: false,
            cor: piscando ? '#0b1e3a' : '#9fb2c8' },
        { texto: textoUltimaLinha,
            fonte: Math.round(menor * 0.032), negrito: true,
            cor: piscando ? '#0b1e3a' : '#ffd75e' }
    ];
    const respiroPainel = Math.max(10, menor * 0.028);
    const larguraMinimaPainel = largura * (emPe ? 0.37 : 0.21);
    const larguraMaximaPainel = largura * (emPe ? 0.68 : 0.42);
    let larguraTextoPainel = 0;
    for (const linha of linhasPainel) {
        ctx.font = (linha.negrito ? 'bold ' : '') + linha.fonte +
            'px Arial';
        larguraTextoPainel = Math.max(larguraTextoPainel,
            ctx.measureText(linha.texto).width);
    }
    /* se nem crescendo couber (tela muito estreita), a letra
       diminui um fio, mas o texto continua dentro do painel */
    if (larguraTextoPainel + respiroPainel * 2 >
            larguraMaximaPainel) {
        const encolhe = (larguraMaximaPainel - respiroPainel * 2) /
            larguraTextoPainel;
        larguraTextoPainel = 0;
        for (const linha of linhasPainel) {
            linha.fonte = Math.max(9,
                Math.floor(linha.fonte * encolhe));
            ctx.font = (linha.negrito ? 'bold ' : '') +
                linha.fonte + 'px Arial';
            larguraTextoPainel = Math.max(larguraTextoPainel,
                ctx.measureText(linha.texto).width);
        }
    }
    const telaW = Math.min(larguraMaximaPainel,
        Math.max(larguraMinimaPainel,
            larguraTextoPainel + respiroPainel * 2));
    const alturaLinhasPainel = linhasPainel.reduce(
        (soma, linha) => soma + linha.fonte * 1.28, 0);
    const telaH = Math.max(altura * (emPe ? 0.11 : 0.135),
        alturaLinhasPainel + respiroPainel * 1.1);
    const telaX = largura * 0.988 - telaW;
    const telaY = emPe
        ? altura * 0.40 + largura * 0.11 + altura * 0.012
        : altura * 0.40 + altura * 0.085 + altura * 0.012;
    ctx.fillStyle = piscando ? '#ffd94d' : 'rgba(5,9,15,0.94)';
    ctx.beginPath();
    ctx.roundRect(telaX, telaY, telaW, telaH, 10);
    ctx.fill();
    ctx.strokeStyle = piscaRecorde > 0 ? '#ffd94d' : cabine.tela;
    ctx.lineWidth = piscaRecorde > 0 ? 4 : 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    let linhaY = telaY + (telaH - alturaLinhasPainel) / 2;
    for (const linha of linhasPainel) {
        linhaY += linha.fonte * 1.28;
        ctx.fillStyle = linha.cor;
        ctx.font = (linha.negrito ? 'bold ' : '') + linha.fonte +
            'px Arial';
        ctx.fillText(linha.texto, telaX + telaW / 2,
            linhaY - linha.fonte * 0.28);
    }

    /* volante de F1 no centro, baixo, sem tampar a frente */
    desenharVolante(largura * 0.5, altura * (emPe ? 1.0 : 1.0),
        menor * (emPe ? 0.27 : 0.24), modelo, rpm, kmh);

    if (emPe) {
        /* retrovisor alto dentro do vidro (v1.34): logo abaixo
           do topo do arco (30% da altura), sem aumentar a
           altura do vidro */
        desenharEspelho(largura * 0.35, altura * 0.315,
            largura * 0.30, largura * 0.11, 'teto');
        /* retrovisores laterais na mesma altura da tela deitada:
           40% da altura, igual ao horizontal */
        desenharEspelho(largura * 0.012, altura * 0.40,
            largura * 0.16, largura * 0.11, 'esquerdo');
        desenharEspelho(largura * 0.828, altura * 0.40,
            largura * 0.16, largura * 0.11, 'direito');
    } else {
        /* retrovisor alto dentro do vidro (v1.34): logo abaixo
           do topo do arco (11,5% da altura), sem aumentar a
           altura do vidro */
        desenharEspelho(largura * 0.415, altura * 0.13, largura * 0.17, altura * 0.085, 'teto');
        desenharEspelho(largura * 0.012, altura * 0.40, largura * 0.105, altura * 0.085, 'esquerdo');
        desenharEspelho(largura * 0.883, altura * 0.40, largura * 0.105, altura * 0.085, 'direito');
    }
}
function desenharAvisos() {
    if (mensagemTempo > 0 && mensagem) {
        let fonteMensagem = Math.round(Math.min(largura, altura) * 0.05);
        ctx.font = 'bold ' + fonteMensagem + 'px Arial';
        ctx.textAlign = 'center';
        /* em pe, a mensagem diminui um fio para caber na largura */
        while (ctx.measureText(mensagem).width + 36 > largura - 16 &&
            fonteMensagem > 12) {
            fonteMensagem -= 2;
            ctx.font = 'bold ' + fonteMensagem + 'px Arial';
        }
        const larguraTexto = ctx.measureText(mensagem).width + 36;
        /* na tela deitada a mensagem desce um fio, para nao
           tampar o retrovisor alto dentro do vidro (v1.34) */
        const mensagemY = altura > largura ? altura * 0.17 : altura * 0.235;
        ctx.fillStyle = 'rgba(11,30,58,0.82)';
        ctx.beginPath();
        ctx.roundRect(largura / 2 - larguraTexto / 2, mensagemY, larguraTexto,
            Math.min(largura, altura) * 0.085, 999);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillText(mensagem, largura / 2, mensagemY + Math.min(largura, altura) * 0.058);
    }
    if (estado === 'pausado') {
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(0, 0, largura, altura);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold ' + Math.round(Math.min(largura, altura) * 0.09) + 'px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('⏸ Pausado', largura / 2, altura * 0.45);
    }
    for (const particula of fogos) {
        ctx.globalAlpha = limitar(particula.vida, 0, 1);
        ctx.fillStyle = particula.cor;
        ctx.beginPath();
        ctx.arc(particula.x * largura, particula.y * altura, 3, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
}
function desenhar() {
    ctx.save();
    if (tremida > 0) {
        ctx.translate((Math.random() - 0.5) * tremida * 7, (Math.random() - 0.5) * tremida * 5);
    }
    ctx.translate(largura / 2, altura / 2);
    ctx.rotate(-volante * 0.008);
    ctx.translate(-largura / 2, -altura / 2);
    desenharPista();
    desenharCabine();
    ctx.restore();
    desenharMinimapa();
    desenharAvisos();
}

/* ---------- laco principal e controles ---------- */
function quadro(tempo) {
    requestAnimationFrame(quadro);
    if (!ultimoTempo) ultimoTempo = tempo;
    let dt = (tempo - ultimoTempo) / 1000;
    ultimoTempo = tempo;
    dt = Math.min(dt, 0.1);
    acumulador += dt;
    const passo = 1 / 60;
    while (acumulador >= passo) {
        atualizar(passo);
        acumulador -= passo;
    }
    desenhar();
}
function ajustarTela() {
    const escala = Math.min(window.devicePixelRatio || 1, 2);
    largura = window.innerWidth;
    altura = window.innerHeight;
    tela.width = Math.round(largura * escala);
    tela.height = Math.round(altura * escala);
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
}
function preencherMenu() {
    MODELOS.forEach((modelo, indice) => {
        const opcao = document.createElement('option');
        opcao.value = String(indice);
        opcao.textContent = modelo.nome;
        campoCarro.appendChild(opcao);
    });
    PISTAS.forEach((pista, indice) => {
        const opcao = document.createElement('option');
        opcao.value = String(indice);
        opcao.textContent = pista.nome + ' · ' + pista.descricao;
        campoPista.appendChild(opcao);
    });
    for (let voltas = VOLTAS_MINIMAS; voltas <= VOLTAS_MAXIMAS; voltas++) {
        const opcao = document.createElement('option');
        opcao.value = String(voltas);
        opcao.textContent = voltas + ' voltas';
        campoVoltas.appendChild(opcao);
    }
    campoNome.value = localStorage.getItem('gt_cockpit_nome') || '';
    const carroSalvo = Number(localStorage.getItem('gt_cockpit_carro') || 0);
    if (carroSalvo >= 0 && carroSalvo < MODELOS.length) campoCarro.value = String(carroSalvo);
    const pistaSalva = Number(localStorage.getItem('gt_cockpit_pista') || 0);
    if (pistaSalva >= 0 && pistaSalva < PISTAS.length) campoPista.value = String(pistaSalva);
    const voltasSalvas = Number(localStorage.getItem('gt_cockpit_voltas') || VOLTAS_PADRAO);
    campoVoltas.value = String(limitar(voltasSalvas, VOLTAS_MINIMAS, VOLTAS_MAXIMAS));
    modeloJogador = Number(campoCarro.value);
    pistaAtual = Number(campoPista.value);
    voltasCorrida = voltasEscolhidas(campoVoltas.value);
    montarGradesMenu();
}
/* Tela principal: 1 nome, 2 quadro da equipe, 3 quadro da pista
   e 4 voltas. Cada quadro tem seta para cima e seta para baixo:
   no da equipe aparece a foto do carro com o nome da equipe; no
   da pista, o mapa do circuito com o nome da pista */
function trocarEscolha(campo, total, passo) {
    const atual = Number(campo.value) || 0;
    campo.value = String((atual + passo + total) % total);
    campo.dispatchEvent(new Event('change'));
}
function montarGradesMenu() {
    const gradeVoltas = document.getElementById('grade-voltas');
    if (!gradeVoltas || gradeVoltas.children.length) return;
    document.getElementById('carro-anterior').addEventListener('click', () => {
        trocarEscolha(campoCarro, MODELOS.length, -1);
    });
    document.getElementById('carro-seguinte').addEventListener('click', () => {
        trocarEscolha(campoCarro, MODELOS.length, 1);
    });
    document.getElementById('pista-anterior').addEventListener('click', () => {
        trocarEscolha(campoPista, PISTAS.length, -1);
    });
    document.getElementById('pista-seguinte').addEventListener('click', () => {
        trocarEscolha(campoPista, PISTAS.length, 1);
    });
    for (let voltas = VOLTAS_MINIMAS; voltas <= VOLTAS_MAXIMAS; voltas++) {
        const cartao = document.createElement('button');
        cartao.type = 'button';
        cartao.className = 'cartao-voltas';
        cartao.dataset.voltas = String(voltas);
        cartao.textContent = voltas + ' voltas';
        cartao.addEventListener('click', () => {
            campoVoltas.value = String(voltas);
            campoVoltas.dispatchEvent(new Event('change'));
        });
        gradeVoltas.appendChild(cartao);
    }
}
/* Foto do carro no quadro da equipe: dianteira e traseira do
   carro de Formula 1 nas cores originais da equipe, desenhadas
   pelas mesmas funcoes do jogo */
function desenharFotoCarroEscolhido() {
    const desenho = document.getElementById('foto-carro-escolhido');
    if (!desenho) return;
    const indice = Number(campoCarro.value);
    const equipe = MODELOS[indice];
    const pincel = desenho.getContext('2d');
    const larguraFoto = desenho.width;
    const alturaFoto = desenho.height;
    pincel.clearRect(0, 0, larguraFoto, alturaFoto);
    const fundo = pincel.createLinearGradient(0, 0, 0, alturaFoto);
    fundo.addColorStop(0, '#12294d');
    fundo.addColorStop(0.72, '#0a1a33');
    fundo.addColorStop(0.72, '#1c2733');
    fundo.addColorStop(1, '#121a24');
    pincel.fillStyle = fundo;
    pincel.beginPath();
    pincel.roundRect(2, 2, larguraFoto - 4, alturaFoto - 4, 18);
    pincel.fill();
    pincel.strokeStyle = equipe.cor;
    pincel.lineWidth = 4;
    pincel.stroke();
    pincel.fillStyle = equipe.detalhe;
    pincel.fillRect(14, alturaFoto * 0.72, larguraFoto - 28, 3);
    /* as funcoes do jogo desenham no pincel global: troca por um
       instante para o pincel da foto e devolve em seguida */
    const pincelJogo = ctx;
    ctx = pincel;
    try {
        desenharCarroFrente(larguraFoto * 0.26, alturaFoto * 0.84,
            larguraFoto * 0.42, indice);
        desenharCarroTraseira(larguraFoto * 0.74, alturaFoto * 0.84,
            larguraFoto * 0.42, indice);
    } finally {
        ctx = pincelJogo;
    }
    pincel.fillStyle = '#b9d2ee';
    pincel.font = 'bold 15px Arial';
    pincel.textAlign = 'center';
    pincel.textBaseline = 'bottom';
    pincel.fillText('FRENTE', larguraFoto * 0.26, alturaFoto - 8);
    pincel.fillText('TRASEIRA', larguraFoto * 0.74, alturaFoto - 8);
}
/* Pagina inicial com mapas das pistas, sem desenho de paisagem:
   o mapa grande mostra o tracado da pista escolhida */
function desenharMapaPistaEscolhida() {
    const desenho = document.getElementById('mapa-pista-escolhida');
    if (!desenho) return;
    const pista = PISTAS[Number(campoPista.value)];
    const pincel = desenho.getContext('2d');
    const larguraMapa = desenho.width;
    const alturaMapa = desenho.height;
    pincel.clearRect(0, 0, larguraMapa, alturaMapa);
    pincel.fillStyle = 'rgba(5,13,28,0.72)';
    pincel.beginPath();
    pincel.roundRect(2, 2, larguraMapa - 4, alturaMapa - 4, 18);
    pincel.fill();
    pincel.strokeStyle = 'rgba(125,184,240,0.55)';
    pincel.lineWidth = 2;
    pincel.stroke();
    const caminho = () => {
        pincel.beginPath();
        pista.tracado.forEach((ponto, ordem) => {
            const x = 34 + ponto[0] * (larguraMapa - 68);
            const y = 26 + ponto[1] * (alturaMapa - 52);
            if (ordem === 0) pincel.moveTo(x, y); else pincel.lineTo(x, y);
        });
        pincel.closePath();
    };
    pincel.lineJoin = 'round';
    pincel.lineCap = 'round';
    caminho();
    pincel.strokeStyle = 'rgba(0,0,0,0.9)';
    pincel.lineWidth = 22;
    pincel.stroke();
    caminho();
    pincel.strokeStyle = '#e8eef5';
    pincel.lineWidth = 13;
    pincel.stroke();
    caminho();
    pincel.strokeStyle = '#31435f';
    pincel.lineWidth = 5;
    pincel.stroke();
    const largadaX = 34 + pista.tracado[0][0] * (larguraMapa - 68);
    const largadaY = 26 + pista.tracado[0][1] * (alturaMapa - 52);
    pincel.fillStyle = '#ffd94d';
    pincel.strokeStyle = '#d92b2b';
    pincel.lineWidth = 3;
    pincel.beginPath();
    pincel.arc(largadaX, largadaY, 9, 0, Math.PI * 2);
    pincel.fill();
    pincel.stroke();
    pincel.fillStyle = '#9db8d6';
    pincel.font = 'bold 17px Arial';
    pincel.textAlign = 'left';
    pincel.textBaseline = 'top';
    pincel.fillText(pista.nome, 18, 12);
}
function marcarGradesMenu() {
    document.querySelectorAll('.cartao-voltas').forEach((cartao) => {
        cartao.classList.toggle('selecionado',
            cartao.dataset.voltas === String(campoVoltas.value));
    });
    const escolhido = document.getElementById('carro-escolhido');
    if (escolhido) {
        const equipe = MODELOS[Number(campoCarro.value)];
        escolhido.textContent = equipe.nome +
            ' · ' + equipe.pilotos.join(' e ');
        /* o quadro acompanha as cores originais da equipe */
        const quadro = document.getElementById('quadro-carro');
        if (quadro) {
            quadro.style.borderColor = equipe.cor;
            quadro.style.boxShadow = '0 0 0 1px ' + equipe.detalhe +
                ', 0 4px 16px rgba(0, 0, 0, 0.5)';
        }
    }
    const contadorCarro = document.getElementById('contador-carro');
    if (contadorCarro) {
        contadorCarro.textContent = 'Equipe ' +
            (Number(campoCarro.value) + 1) + ' de ' + MODELOS.length +
            ' · toque nas setas para trocar';
    }
    desenharFotoCarroEscolhido();
    const pistaEscolhida = document.getElementById('pista-escolhida');
    if (pistaEscolhida) {
        const pista = PISTAS[Number(campoPista.value)];
        pistaEscolhida.textContent = pista.nome + ' · ' + pista.descricao;
    }
    const contadorPista = document.getElementById('contador-pista');
    if (contadorPista) {
        contadorPista.textContent = 'Pista ' +
            (Number(campoPista.value) + 1) + ' de ' + PISTAS.length +
            ' · toque nas setas para trocar';
    }
    desenharMapaPistaEscolhida();
    const voltasEscolhidasTexto = document.getElementById('voltas-escolhidas');
    if (voltasEscolhidasTexto) {
        voltasEscolhidasTexto.textContent = 'Corrida de ' + campoVoltas.value + ' voltas';
    }
}
window.addEventListener('resize', ajustarTela);
ajustarTela();
preencherMenu();
construirPista(pistaAtual);
criarPilotos();
atualizarMenu();
requestAnimationFrame(quadro);

document.getElementById('corrida-avulsa').addEventListener('click', () => prepararSessao('avulsa'));
botaoCampeonato.addEventListener('click', () => prepararSessao('campeonato'));
document.getElementById('ver-tabela').addEventListener('click', mostrarTabela);
document.getElementById('abrir-leia-me').addEventListener('click', mostrarLeiaMe);
document.getElementById('fechar-leia-me').addEventListener('click', voltarAoMenu);
document.getElementById('novo-campeonato').addEventListener('click', () => {
    modeloJogador = Number(campoCarro.value);
    voltasCorrida = voltasEscolhidas(campoVoltas.value);
    novoCampeonato();
    atualizarMenu();
    textoCampeonato.textContent = 'Novo campeonato pronto: 23 pistas, começando em ' +
        PISTAS[0].nome + '. Toque em Campeonato para largar.';
});
document.getElementById('botao-principal-painel').addEventListener('click', () => {
    if (acaoPainel) acaoPainel();
});
document.getElementById('botao-tabela-painel').addEventListener('click', mostrarTabela);
document.getElementById('voltar-menu').addEventListener('click', voltarAoMenu);
botaoQualify.addEventListener('click', () => {
    if (estado === 'qualify' && voltasQualifyFeitas >= 1) encerrarQualify();
});
campoCarro.addEventListener('change', atualizarMenu);
campoPista.addEventListener('change', () => {
    pistaAtual = Number(campoPista.value);
    construirPista(pistaAtual);
    atualizarMenu();
});
campoVoltas.addEventListener('change', atualizarMenu);
campoNome.addEventListener('change', salvarEscolhas);

botaoPausar.addEventListener('click', () => {
    if (comecarContagemCorrida()) {
        /* esperando na grade: o Pausar tambem e um botao,
           entao ele comeca a contagem em vez de pausar */
    } else if (estado === 'corrida' || estado === 'qualify') {
        estadoAntesPausa = estado;
        estado = 'pausado';
        botaoPausar.textContent = '▶ Continuar';
        pararSom();
    } else if (estado === 'pausado') {
        estado = estadoAntesPausa;
        botaoPausar.textContent = '⏸ Pausar';
        iniciarSom();
    }
});
const MAPA_TECLAS = { ArrowLeft: 'esquerda', ArrowRight: 'direita', ArrowDown: 'freio' };
window.addEventListener('keydown', (evento) => {
    /* qualquer tecla comeca a contagem esperando na grade */
    comecarContagemCorrida();
    const tecla = MAPA_TECLAS[evento.key];
    if (tecla) {
        teclas[tecla] = true;
        evento.preventDefault();
    }
});
window.addEventListener('keyup', (evento) => {
    const tecla = MAPA_TECLAS[evento.key];
    if (tecla) {
        teclas[tecla] = false;
        evento.preventDefault();
    }
});
window.addEventListener('blur', () => {
    for (const nome of Object.keys(teclas)) teclas[nome] = false;
    desligarSomAoSair();
});
window.addEventListener('focus', religarSomAoVoltar);
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        for (const nome of Object.keys(teclas)) teclas[nome] = false;
        desligarSomAoSair();
    } else {
        religarSomAoVoltar();
    }
});
window.addEventListener('pagehide', desligarSomAoSair);
for (const botao of document.querySelectorAll('.botao-toque')) {
    const nome = botao.dataset.tecla;
    const ligar = (evento) => {
        evento.preventDefault();
        /* qualquer botao comeca a contagem esperando na grade */
        comecarContagemCorrida();
        if (botao.setPointerCapture) {
            try { botao.setPointerCapture(evento.pointerId); } catch (erro) {}
        }
        teclas[nome] = true;
    };
    const desligar = (evento) => { evento.preventDefault(); teclas[nome] = false; };
    botao.addEventListener('pointerdown', ligar);
    botao.addEventListener('pointerup', desligar);
    botao.addEventListener('pointercancel', desligar);
    botao.addEventListener('pointerleave', desligar);
    botao.addEventListener('contextmenu', (evento) => evento.preventDefault());
}
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
}


/* ---------- atualizacao pelo GitHub Pages, igual ao GT ----------
   O botao le o versao.json publicado na pasta projeto-gt-cockpit
   e, havendo versao nova, baixa o F1-Cockpit.apk da mesma pasta
   e abre a instalacao por cima, sem perder campeonato nem
   recordes. No APK quem busca e o Android (ponte
   AndroidAtualizacao, igual a do GT Challenge), porque a pagina
   local pode ter o fetch barrado; no navegador, fetch normal.
   Publicar o ZIP completo primeiro, esperar um minutinho, e so
   depois testar o botao da versao anterior */
let atualizacaoDisponivel = null;
let baixandoAtualizacao = false;
let resolverVerificacaoAndroid = null;
function mostrarTextoAtualizacao(texto) {
    document.getElementById('texto-atualizacao').textContent = texto;
}
function compararVersoes(a, b) {
    const partesA = String(a || '0').split('.').map((n) => parseInt(n, 10) || 0);
    const partesB = String(b || '0').split('.').map((n) => parseInt(n, 10) || 0);
    const total = Math.max(partesA.length, partesB.length);
    for (let i = 0; i < total; i++) {
        const diferenca = (partesA[i] || 0) - (partesB[i] || 0);
        if (diferenca !== 0) return diferenca;
    }
    return 0;
}
window.aoReceberVersaoAtualizacao = function (textoJson, enderecoBase) {
    if (!resolverVerificacaoAndroid) return;
    const resolver = resolverVerificacaoAndroid;
    resolverVerificacaoAndroid = null;
    try {
        resolver({ dados: JSON.parse(textoJson), enderecoBase: enderecoBase });
    } catch (erro) {
        resolver({ erro: 'resposta-invalida' });
    }
};
window.aoFalharVerificacaoAtualizacao = function (motivo) {
    if (!resolverVerificacaoAndroid) return;
    const resolver = resolverVerificacaoAndroid;
    resolverVerificacaoAndroid = null;
    resolver({ erro: String(motivo || 'rede') });
};
function buscarVersaoPublicada() {
    if (window.AndroidAtualizacao &&
            typeof window.AndroidAtualizacao.verificarVersao === 'function') {
        return new Promise((resolve) => {
            resolverVerificacaoAndroid = resolve;
            try {
                window.AndroidAtualizacao.verificarVersao();
            } catch (erro) {
                resolverVerificacaoAndroid = null;
                resolve({ erro: 'rede' });
            }
            setTimeout(() => {
                if (resolverVerificacaoAndroid) {
                    resolverVerificacaoAndroid = null;
                    resolve({ erro: 'rede' });
                }
            }, 30000);
        });
    }
    return fetch(ENDERECO_ATUALIZACAO + 'versao.json?agora=' + Date.now(),
        { cache: 'no-store' }).then(async (resposta) => {
        if (resposta.status === 404) return { erro: 'nao-publicado' };
        if (!resposta.ok) return { erro: 'rede' };
        return { dados: await resposta.json(), enderecoBase: ENDERECO_ATUALIZACAO };
    }).catch(() => ({ erro: 'rede' }));
}
async function verificarAtualizacao() {
    const botao = document.getElementById('botao-atualizacao');
    if (baixandoAtualizacao) return;
    if (atualizacaoDisponivel) {
        baixarAtualizacao();
        return;
    }
    botao.disabled = true;
    mostrarTextoAtualizacao('Verificando atualização...');
    try {
        const resultado = await buscarVersaoPublicada();
        if (!resultado.dados) {
            mostrarTextoAtualizacao(resultado.erro === 'nao-publicado'
                ? 'O arquivo de atualização ainda não apareceu no GitHub. Publique o ZIP completo na pasta projeto-gt-cockpit (com versao.json e F1-Cockpit.apk), espere um minutinho e tente de novo.'
                : 'Não consegui verificar agora. Confira a internet e tente de novo.');
            return;
        }
        const dados = resultado.dados;
        const codigoNovo = parseInt(dados.codigo, 10) || 0;
        const versaoNova = String(dados.versao || '');
        const temNova = codigoNovo > CODIGO_ATUAL ||
            (codigoNovo === 0 && compararVersoes(versaoNova, VERSAO_ATUAL) > 0);
        if (!temNova) {
            mostrarTextoAtualizacao(
                'Você já está na versão mais nova (v' + VERSAO_ATUAL + ').');
            return;
        }
        const nomeApk = String(dados.apk || 'F1-Cockpit.apk').split('/').pop();
        atualizacaoDisponivel = {
            versao: versaoNova || 'nova',
            enderecoApk: (resultado.enderecoBase || ENDERECO_ATUALIZACAO) + nomeApk,
            notas: String(dados.notas || '')
        };
        botao.textContent = 'Baixar e instalar a v' + atualizacaoDisponivel.versao;
        mostrarTextoAtualizacao(
            'Tem atualização nova: v' + atualizacaoDisponivel.versao + '.' +
            (atualizacaoDisponivel.notas ? ' ' + atualizacaoDisponivel.notas : '') +
            ' Toque no botão para baixar e instalar por cima, sem perder o campeonato.');
    } catch (erro) {
        mostrarTextoAtualizacao(
            'Não consegui verificar agora. Confira a internet e tente de novo.');
    } finally {
        botao.disabled = false;
    }
}
function baixarAtualizacao() {
    if (!atualizacaoDisponivel || baixandoAtualizacao) return;
    const enderecoApk = atualizacaoDisponivel.enderecoApk;
    if (window.AndroidAtualizacao &&
            typeof window.AndroidAtualizacao.baixarEInstalar === 'function') {
        baixandoAtualizacao = true;
        document.getElementById('botao-atualizacao').disabled = true;
        mostrarTextoAtualizacao('Baixando a atualização...');
        try {
            window.AndroidAtualizacao.baixarEInstalar(enderecoApk);
            return;
        } catch (erro) {
            baixandoAtualizacao = false;
            document.getElementById('botao-atualizacao').disabled = false;
        }
    }
    mostrarTextoAtualizacao(
        'Baixando pelo navegador. Quando terminar, toque no arquivo baixado para instalar por cima.');
    window.open(enderecoApk, '_blank');
}
window.aoProgressoAtualizacao = function (porcentagem) {
    mostrarTextoAtualizacao('Baixando a atualização... ' + porcentagem + '%');
};
window.aoPedirPermissaoAtualizacao = function () {
    baixandoAtualizacao = false;
    document.getElementById('botao-atualizacao').disabled = false;
    mostrarTextoAtualizacao(
        'O Android pediu permissão para instalar. Autorize o F1 Cockpit ' +
        'na tela que abriu e volte: a instalação continua sozinha.');
};
window.aoAbrirInstalacaoAtualizacao = function () {
    baixandoAtualizacao = false;
    document.getElementById('botao-atualizacao').disabled = false;
    mostrarTextoAtualizacao(
        'Download pronto. Confirme a instalação na tela do Android; ' +
        'o campeonato e os recordes continuam salvos.');
};
window.aoFalharAtualizacao = function () {
    baixandoAtualizacao = false;
    const botao = document.getElementById('botao-atualizacao');
    botao.disabled = false;
    if (atualizacaoDisponivel) {
        mostrarTextoAtualizacao(
            'O download pelo jogo falhou. Toque de novo para baixar pelo navegador.');
        const enderecoApk = atualizacaoDisponivel.enderecoApk;
        botao.onclick = function () {
            mostrarTextoAtualizacao(
                'Baixando pelo navegador. Quando terminar, toque no arquivo baixado para instalar por cima.');
            window.open(enderecoApk, '_blank');
        };
    }
};
document.getElementById('botao-atualizacao')
    .addEventListener('click', verificarAtualizacao);

/* gancho de teste: simula qualify, grade, corrida e campeonato */
window.__gtCockpitTeste = {
    modelos: MODELOS, pistas: PISTAS, pontos: PONTOS,
    estado: () => estado,
    pilotos: () => pilotos,
    prepararSessao: prepararSessao,
    encerrarQualify: encerrarQualify,
    iniciarCorrida: iniciarCorrida,
    comecarContagemCorrida: comecarContagemCorrida,
    mensagem: () => mensagem,
    terminarCorrida: terminarCorrida,
    atualizar: atualizar,
    lerCampeonato: lerCampeonato,
    tabelaEquipes: tabelaEquipes,
    nomeVencedorPista: nomeVencedorPista,
    posicaoGrade: () => posicaoGrade,
    volta: () => volta,
    voltasCorrida: () => voltasCorrida,
    voltasQualifyFeitas: () => voltasQualifyFeitas,
    larguraPista: () => LARGURA_PISTA,
    definirMelhorVolta: (valor) => { melhorVoltaQualify = valor; },
    recordeVoltaPista: () => recordeVoltaPista,
    piscaRecorde: () => piscaRecorde,
    conferirRecordeVolta: conferirRecordeVolta,
    lerRecordeVolta: lerRecordeVolta,
    comprimentoPista: () => comprimentoPista,
    progresso: () => progressoJogador,
    velocidade: () => velocidade,
    derrapando: () => derrapando,
    derrapagemLonga: () => derrapagemLonga,
    perdaVelocidade: () => perdaVelocidade,
    volante: () => volante,
    marcha: () => marcha,
    tetoMarcha: () => tetoMarcha,
    saiuInteiroDaPista: saiuInteiroDaPista,
    rodaNaGrama: rodaNaGrama,
    posicaoArvores: () => POSICAO_ARVORES,
    versaoAtual: () => VERSAO_ATUAL,
    inclinacaoPistaEm: inclinacaoPistaEm,
    alturaPistaEm: alturaPistaEm,
    deslocamentoVertical: () => deslocamentoVerticalPaisagem,
    desenharPista: desenharPista,
    desenharSilhuetaPaisagem: desenharSilhuetaPaisagem,
    definirPosicao: (z) => { posicao = z; },
    codigoAtual: () => CODIGO_ATUAL,
    verificarAtualizacao: verificarAtualizacao,
    marchaAposSairInteiro: marchaAposSairInteiro,
    carrosNoEspelho: carrosNoEspelho,
    definirJogador: (x, v, progresso) => {
        jogadorX = x; velocidade = v; progressoJogador = progresso;
    }
};

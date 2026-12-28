  // --- 1. SETUP DO MOTOR E CENA ---
const game = new Chess();
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x3d7ab8); 

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap; 
document.body.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 0.4)); 
const sun = new THREE.DirectionalLight(0xffffff, 0.8); 
sun.position.set(5, 12, 8); 
sun.castShadow = true;
sun.shadow.mapSize.width = 1024;
sun.shadow.mapSize.height = 1024;
scene.add(sun);

let turn = 'white';
let isAiThinking = false;
let aiPensandoDesde = 0;
let ultimoToqueTabuleiro = 0;
const pieces = []; 
const tiles = [];
const particles = []; 
let selectedPiece = null;
let ultimoLanceCasas = null;
let pecaBrilhandoUltimoLance = null;

// ADICIONADO: Variáveis de Áudio e Placar
const somCaptura = new Audio('vidro-quebrando.mp3');
let placar = { branca: 0, cinza: 0 };
let jogoFinalizado = false;

const turnText = document.getElementById('turn-indicator');
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

function avisarToque(texto) {
    const log = document.getElementById('message-log');
    if (log) log.textContent = texto;
}

// --- 2. INTELIGÊNCIA ARTIFICIAL (DIFICULDADE MANTIDA) ---
const weights = { p: 10, n: 32, b: 33, r: 50, q: 90, k: 900 };

const boardValues = [
    [0,  0,  0,  0,  0,  0,  0,  0],
    [5, 10, 10, -20, -20, 10, 10,  5],
    [5, -5, -10,  0,  0, -10, -5,  5],
    [0,  0,  0, 20, 20,  0,  0,  0],
    [5,  5, 10, 25, 25, 10,  5,  5],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [0,  0,  0,  0,  0,  0,  0,  0]
];

function evaluateBoard(currentBoard) {
    let totalEval = 0;
    for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
            const piece = currentBoard[i][j];
            if (piece) {
                const val = weights[piece.type] + (piece.color === 'w' ? boardValues[7-i][j] : boardValues[i][j]);
                totalEval += (piece.color === 'w' ? val : -val);
            }
        }
    }
    return totalEval;
}

function minimax(gameInstance, depth, alpha, beta, isMaximizing) {
    if (depth === 0) return -evaluateBoard(gameInstance.board());
    const moves = gameInstance.moves();
    if (moves.length === 0) {
        if (gameInstance.in_checkmate()) return isMaximizing ? -9999 : 9999;
        return 0;
    }
    if (isMaximizing) {
        let bestEval = -10000;
        for (const move of moves) {
            gameInstance.move(move);
            bestEval = Math.max(bestEval, minimax(gameInstance, depth - 1, alpha, beta, false));
            gameInstance.undo();
            alpha = Math.max(alpha, bestEval);
            if (beta <= alpha) break;
        }
        return bestEval;
    } else {
        let bestEval = 10000;
        for (const move of moves) {
            gameInstance.move(move);
            bestEval = Math.min(bestEval, minimax(gameInstance, depth - 1, alpha, beta, true));
            gameInstance.undo();
            beta = Math.min(beta, bestEval);
            if (beta <= alpha) break;
        }
        return bestEval;
    }
}

// --- 3. AUXILIARES E PERSISTÊNCIA ---
function toAlgebraic(x, z) {
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
    return files[x] + ranks[z];
}

function fromAlgebraic(s) {
    return { x: s.charCodeAt(0) - 'a'.charCodeAt(0), z: 8 - parseInt(s[1]) };
}

// Faz a cor da própria peça que o ADVERSÁRIO jogou variar entre a cor
// dela e cinza claro, em cada tabuleiro: a minha peça não varia no meu
// tabuleiro, varia no dele — e a dele, no meu. A casa não é marcada.
function minhaCorNoTabuleiro() {
    const modo = document.getElementById('game-mode').value;
    if (modo === 'online') return online.cor || ''; // cor ainda não definida ao entrar: marca e corrige ao definir
    if (modo === 'pve') return 'white';
    return game.turn() === 'w' ? 'white' : 'black'; // local: quem vai jogar agora
}
function limparMarcadoresUltimoLance() {
    if (pecaBrilhandoUltimoLance) {
        pecaBrilhandoUltimoLance.traverse(n => {
            if (n.isMesh) {
                if (n.material.userData.corOriginalUltimoLance) {
                    n.material.color.copy(n.material.userData.corOriginalUltimoLance);
                    delete n.material.userData.corOriginalUltimoLance;
                }
                n.material.emissive = new THREE.Color(0x000000);
                n.material.emissiveIntensity = 0;
            }
        });
        pecaBrilhandoUltimoLance = null;
    }
}

function marcarUltimoLance(lance) {
    limparMarcadoresUltimoLance();
    if (!lance || !/^[a-h][1-8]$/.test(lance.to || '')) {
        ultimoLanceCasas = null;
        return;
    }
    const corJogada = lance.cor || (lance.color === 'w' ? 'white' : lance.color === 'b' ? 'black' : (game.turn() === 'w' ? 'black' : 'white'));
    ultimoLanceCasas = { from: lance.from, to: lance.to, cor: corJogada };
    if (corJogada === minhaCorNoTabuleiro()) return; // minha peça não brilha no meu tabuleiro
    const destino = fromAlgebraic(lance.to);
    const origem = /^[a-h][1-8]$/.test(lance.from || '') ? fromAlgebraic(lance.from) : null;
    // Ao receber/retomar, a peça já está no destino. Durante o movimento
    // local ela ainda está registrada na origem; nos dois casos é ela
    // mesma que varia de cor, nunca o quadrado.
    const peca = pieces.find(p => p.userData.team === corJogada && p.userData.gridX === destino.x && p.userData.gridZ === destino.z)
        || (origem && pieces.find(p => p.userData.team === corJogada && p.userData.gridX === origem.x && p.userData.gridZ === origem.z));
    if (!peca) return;
    pecaBrilhandoUltimoLance = peca;
    peca.traverse(n => {
        if (n.isMesh) {
            n.material.userData.corOriginalUltimoLance = n.material.color.clone();
            n.material.emissive = new THREE.Color(0x000000);
            n.material.emissiveIntensity = 0;
        }
    });
}

function saveGame() {
    if (document.getElementById('game-mode').value === 'online') return; // partida online salva na sala, sem apagar a local
    const gameState = { 
        fen: game.fen(), 
        mode: document.getElementById('game-mode').value,
        placar: placar, // ADICIONADO: Salva o placar
        ultimoLanceCasas: ultimoLanceCasas
    };
    localStorage.setItem('chess3d_save', JSON.stringify(gameState));
}

function loadGame() {
    const saved = localStorage.getItem('chess3d_save');
    if (saved) {
        const data = JSON.parse(saved);
        game.load(data.fen);
        document.getElementById('game-mode').value = data.mode;
        if (data.placar) placar = data.placar; // ADICIONADO: Recupera placar
        ultimoLanceCasas = data.ultimoLanceCasas || null;
    }
    atualizarExibicaoPlacar(); // ADICIONADO: Atualiza UI
    reconstruirPecas();
    updateStatusUI();
}

function reconstruirPecas() {
    selectedPiece = null;
    pieces.forEach(p => scene.remove(p));
    pieces.length = 0;
    const board = game.board();
    const typeMap = { 'p': 'pawn', 'r': 'rook', 'n': 'knight', 'b': 'bishop', 'q': 'queen', 'k': 'king' };
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const square = board[r][c];
            if (square) {
                const color = square.color === 'w' ? 0xeeeeee : 0x666666;
                createPiece(c, r, color, typeMap[square.type], square.color === 'w' ? 'white' : 'black');
            }
        }
    }
    marcarUltimoLance(ultimoLanceCasas);
}

// ADICIONADO: Função para atualizar números na tela
function atualizarExibicaoPlacar() {
    const elBranca = document.getElementById('vitorias-branca');
    const elCinza = document.getElementById('vitorias-cinza');
    if(elBranca) elBranca.innerText = placar.branca;
    if(elCinza) elCinza.innerText = placar.cinza;
}

// --- 4. CRIAÇÃO DAS PEÇAS ---
function createPiece(x, z, color, type, team) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.2 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.18, 16), mat);
    base.castShadow = true;
    group.add(base);

    if (type === 'pawn') {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.28, 0.55, 12), mat);
        body.position.y = 0.3; body.castShadow = true;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), mat);
        head.position.y = 0.7; head.castShadow = true;
        group.add(body, head);
    } else if (type === 'rook') {
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.9, 8), mat);
        tower.position.y = 0.45; tower.castShadow = true;
        const top = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.4), mat);
        top.position.y = 1.0; top.castShadow = true;
        group.add(tower, top);
    } else if (type === 'knight') {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.7, 12), mat);
        body.position.y = 0.35; body.castShadow = true;
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.45, 0.55), mat);
        head.position.set(0, 0.9, 0.1); head.rotation.x = -0.3; head.castShadow = true;
        group.add(body, head);
    } else if (type === 'bishop') {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.22, 1.0, 12), mat);
        body.position.y = 0.5; body.castShadow = true;
        const hat = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.5, 12), mat);
        hat.position.y = 1.2; hat.castShadow = true;
        group.add(body, hat);
    } else if (type === 'queen') {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.35, 1.3, 12), mat);
        body.position.y = 0.65; body.castShadow = true;
        const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.2, 0.25, 12), mat);
        crownBase.position.y = 1.4; crownBase.castShadow = true;
        group.add(body, crownBase);
    } else if (type === 'king') {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.35, 1.5, 12), mat);
        body.position.y = 0.75; body.castShadow = true;
        const cross = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.12), mat);
        cross.position.y = 1.8; cross.castShadow = true;
        group.add(body, cross);
    }

    group.position.set(x - 3.5, 0.1, z - 3.5);
    group.userData = { gridX: x, gridZ: z, team, type, originalColor: color };
    scene.add(group);
    pieces.push(group);
    return group;
}

// --- 5. MOVIMENTAÇÃO E REGRAS ---
function smoothMove(piece, tx, tz, isLegal, callback) {
    if (!piece) { if (callback) callback(); return; }
    const startPos = piece.position.clone();
    const endPos = new THREE.Vector3(tx - 3.5, 0.1, tz - 3.5);
    let t = 0;
    function step() {
        t += 0.08;
        if (t < 1) {
            piece.position.lerpVectors(startPos, endPos, t);
            piece.position.y = 0.1 + Math.sin(t * Math.PI) * 0.5;
            requestAnimationFrame(step);
        } else {
            piece.position.copy(endPos);
            if (isLegal) { piece.userData.gridX = tx; piece.userData.gridZ = tz; }
            if (callback) callback();
        }
    }
    step();
}

function handleSpecialMoves(move) {
    if (move.flags.includes('p')) {
        const p = pieces.find(p => p.userData.gridX === fromAlgebraic(move.to).x && p.userData.gridZ === fromAlgebraic(move.to).z);
        if (p) {
            const { gridX, gridZ, originalColor, team } = p.userData;
            scene.remove(p);
            pieces.splice(pieces.indexOf(p), 1);
            createPiece(gridX, gridZ, originalColor, 'queen', team);
            marcarUltimoLance(ultimoLanceCasas);
        }
    }
    if (move.flags.includes('k') || move.flags.includes('q')) {
        let rookFrom, rookTo;
        if (move.to === 'g1') { rookFrom = 'h1'; rookTo = 'f1'; } 
        else if (move.to === 'c1') { rookFrom = 'a1'; rookTo = 'd1'; } 
        else if (move.to === 'g8') { rookFrom = 'h8'; rookTo = 'f8'; } 
        else if (move.to === 'c8') { rookFrom = 'a8'; rookTo = 'd8'; } 
        const rPos = fromAlgebraic(rookFrom);
        const rook3d = pieces.find(p => p.userData.gridX === rPos.x && p.userData.gridZ === rPos.z);
        if (rook3d) smoothMove(rook3d, fromAlgebraic(rookTo).x, fromAlgebraic(rookTo).z, true);
    }
}

function tryMove(p, tx, tz) {
    if (isAiThinking || jogoFinalizado) return; // ADICIONADO: Trava movimento se jogo acabou
    const move = game.move({ from: toAlgebraic(p.userData.gridX, p.userData.gridZ), to: toAlgebraic(tx, tz), promotion: 'q' });
    if (move) {
        selectedPiece = null;
        marcarUltimoLance(move);
        if (move.captured) {
            somCaptura.play(); // ADICIONADO: Som de captura
            const victim = pieces.find(v => v.userData.gridX === tx && v.userData.gridZ === tz && v !== p);
            if (victim) { createExplosion(victim.position, victim.userData.originalColor); scene.remove(victim); pieces.splice(pieces.indexOf(victim), 1); }
        }
        smoothMove(p, tx, tz, true, () => {
            handleSpecialMoves(move);
            finalizeTurn(p);
        });
    } else {
        avisarToque('Essa peça não pode ir para essa casa. Toque nela de novo e escolha outra casa.');
        smoothMove(p, p.userData.gridX, p.userData.gridZ, false, () => { deselectPiece(p); selectedPiece = null; });
    }
}

function playAiTurn() {
    if (game.game_over() || isAiThinking || jogoFinalizado) return;
    isAiThinking = true;
    aiPensandoDesde = Date.now();
    turnText.innerText = "IA A PENSAR...";
    turnText.style.color = "#ffcc00";

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            const moves = game.moves({ verbose: true });
            let bestMove = null;
            let bestValue = -20000;
            const depth = document.getElementById('difficulty-level').value === 'hard' ? 3 : 2;
            const corIA = game.turn(); // 'w' ou 'b': no online sozinho o PC pode jogar de qualquer cor

            for (const move of moves) {
                game.move(move);
                const bruto = minimax(game, depth - 1, -20000, 20000, corIA === 'w');
                const boardValue = corIA === 'b' ? bruto : -bruto;
                game.undo();
                if (boardValue > bestValue) {
                    bestValue = boardValue;
                    bestMove = move;
                }
            }

            if (!bestMove) { isAiThinking = false; aiPensandoDesde = 0; updateStatusUI(); return; }

            const moveDetails = game.move(bestMove);
            marcarUltimoLance(moveDetails);
            const p3d = pieces.find(p => toAlgebraic(p.userData.gridX, p.userData.gridZ) === moveDetails.from);
            const pos = fromAlgebraic(moveDetails.to);
            if (!p3d) { isAiThinking = false; aiPensandoDesde = 0; reconstruirPecas(); updateStatusUI(); return; }

            if (moveDetails.captured) {
                somCaptura.play(); // ADICIONADO: Som de captura na vez da IA
                const victim = pieces.find(v => v.userData.gridX === pos.x && v.userData.gridZ === pos.z);
                if (victim) { createExplosion(victim.position, victim.userData.originalColor); scene.remove(victim); pieces.splice(pieces.indexOf(victim), 1); }
            }
            
            smoothMove(p3d, pos.x, pos.z, true, () => { 
                handleSpecialMoves(moveDetails);
                finalizeTurn(p3d); 
                isAiThinking = false;
                aiPensandoDesde = 0;
            });
        });
    });
}

// --- 6. INTERAÇÃO E TABULEIRO ---
function createBoard() {
    for (let x = 0; x < 8; x++) {
        for (let z = 0; z < 8; z++) {
            const isBlack = (x + z) % 2 !== 0;
            const tile = new THREE.Mesh(new THREE.BoxGeometry(1, 0.1, 1), new THREE.MeshStandardMaterial({ color: isBlack ? 0x0b3d91 : 0xd7e3f0, roughness: 0.8 }));
            tile.position.set(x - 3.5, -0.05, z - 3.5);
            tile.receiveShadow = true;
            tile.userData = { x, z };
            scene.add(tile);
            tiles.push(tile);
        }
    }
}

function handleInteraction(clientX, clientY) {
    // A vez vem sempre da partida, nunca de uma variável antiga: se ela
    // ficasse desatualizada, o toque numa peça certa era ignorado calado.
    turn = game.turn() === 'w' ? 'white' : 'black';
    if (isAiThinking && aiPensandoDesde && Date.now() - aiPensandoDesde > 20000) {
        // Trava de segurança: o PC nunca pode segurar o tabuleiro para sempre.
        isAiThinking = false;
        aiPensandoDesde = 0;
        updateStatusUI();
    }
    if (isAiThinking) { avisarToque('O PC está pensando… aguarde um instante.'); return; }
    if (game.game_over() || jogoFinalizado) { avisarToque('A partida terminou. Toque em Novo Jogo para jogar outra.'); return; }
    if (document.getElementById('game-mode').value === 'online' && !onlinePodeJogar()) {
        if (!online.estado || !online.cor) {
            avisarToque('Entre numa sala primeiro: toque em Jogar online.');
            document.getElementById('game-mode').value = 'online';
            onlineMostrarPainel(true);
        } else {
            avisarToque('Ainda é a vez do adversário. Assim que ele jogar, o toque libera.');
            if (!online.conectado && !online.solo) onlineAgendarReconexao();
            else if (online.conectado) { onlineEnviar({ tipo: 'pedir-estado' }, false).catch(() => {}); onlineEnviarPresenca(); }
        }
        return;
    }
    mouse.x = (clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const pieceHits = raycaster.intersectObjects(pieces, true);
    const tileHits = raycaster.intersectObjects(tiles);
    // Casa tocada: a casa desenhada ou, se o dedo pegou um fio fora dela,
    // o ponto do plano do tabuleiro — o toque não pode cair no vazio.
    let casaTocada = tileHits.length > 0 ? tileHits[0].object.userData : null;
    if (!casaTocada) {
        const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
        const ponto = new THREE.Vector3();
        if (raycaster.ray.intersectPlane(plano, ponto)) {
            const x = Math.round(ponto.x + 3.5);
            const z = Math.round(ponto.z + 3.5);
            if (x >= 0 && x < 8 && z >= 0 && z < 8) casaTocada = { x, z };
        }
    }
    if (pieceHits.length > 0) {
        let obj = pieceHits[0].object;
        while (obj && obj.parent && !obj.userData.team) obj = obj.parent;
        if (obj && obj.userData.team === turn) {
            if (selectedPiece && selectedPiece !== obj) deselectPiece(selectedPiece);
            selectedPiece = obj;
            selectPiece(selectedPiece);
            avisarToque('Peça selecionada. Agora toque na casa para onde ela vai.');
            return;
        }
        if (selectedPiece && obj && obj.userData.team) {
            tryMove(selectedPiece, obj.userData.gridX, obj.userData.gridZ);
            return;
        }
    }
    if (selectedPiece && casaTocada) {
        tryMove(selectedPiece, casaTocada.x, casaTocada.z);
    } else if (!selectedPiece && casaTocada) {
        const pecaNaCasa = pieces.find(p => p.userData.gridX === casaTocada.x && p.userData.gridZ === casaTocada.z);
        if (pecaNaCasa && pecaNaCasa.userData.team === turn) {
            selectedPiece = pecaNaCasa;
            selectPiece(selectedPiece);
            avisarToque('Peça selecionada. Agora toque na casa para onde ela vai.');
        } else {
            avisarToque(turn === 'white' ? 'Toque numa peça branca para jogar.' : 'Toque numa peça cinza para jogar.');
        }
    }
}

// Um único caminho para dedo e mouse, só no tabuleiro: antes o toque
// disparava touchstart e depois um mousedown de mentira, e toques nos
// painéis também caíam no tabuleiro escondido atrás deles.
function toqueNoTabuleiro(e) {
    if (e.target !== renderer.domElement) return;
    const agora = Date.now();
    if (agora - ultimoToqueTabuleiro < 350) return;
    ultimoToqueTabuleiro = agora;
    handleInteraction(e.clientX, e.clientY);
}
if (window.PointerEvent) {
    renderer.domElement.addEventListener('pointerdown', toqueNoTabuleiro);
} else {
    renderer.domElement.addEventListener('touchstart', (e) => {
        if (e.touches.length > 0) toqueNoTabuleiro({ target: e.target, clientX: e.touches[0].clientX, clientY: e.touches[0].clientY });
    }, { passive: true });
    renderer.domElement.addEventListener('mousedown', toqueNoTabuleiro);
}


// --- Painéis no celular: somem durante a partida, voltam no final ---
// No celular o painel de cima e a faixa de mensagem tampam o
// tabuleiro. Durante a partida eles somem (a telinha de vídeo fica,
// dá para minimizar); no final da partida voltam sozinhos. Um botão
// pequeno escrito "Mostrar painel" fica no canto inferior esquerdo
// para abrir o painel no meio do jogo, se precisar.
let painelManualAberto = false;
function partidaEmAndamento() {
    if (jogoFinalizado || game.game_over()) return false;
    const tabuleiroInicial = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
    if (game.history().length > 0) return true;
    if (game.fen().split(' ')[0] !== tabuleiroInicial) return true;
    // Sala criada e aguardando o adversário ainda mostra os painéis:
    // é a hora de copiar o código. Somem a partir do primeiro lance.
    return false;
}
function atualizarPaineisCelular() {
    const celular = window.matchMedia('(max-width: 650px)').matches;
    const emJogo = partidaEmAndamento();
    if (!emJogo) painelManualAberto = false;
    const esconder = celular && emJogo && !painelManualAberto;
    document.body.classList.toggle('paineis-escondidos', esconder);
    const botao = document.getElementById('painel-mostrar');
    if (botao) {
        botao.hidden = !(celular && emJogo);
        botao.textContent = painelManualAberto ? 'Esconder painel' : 'Mostrar painel';
    }
}
document.getElementById('painel-mostrar').addEventListener('click', () => {
    painelManualAberto = !painelManualAberto;
    atualizarPaineisCelular();
});
window.addEventListener('resize', atualizarPaineisCelular);

function updateStatusUI() {
    const isCheckmate = game.in_checkmate();
    const isGameOver = game.game_over();
    
    if (isGameOver) {
        // ADICIONADO: Lógica de contagem de vitórias
        if (isCheckmate && !jogoFinalizado) {
            jogoFinalizado = true;
            const vencedor = game.turn() === 'w' ? 'cinza' : 'branca';
            if (document.getElementById('game-mode').value !== 'online') {
                placar[vencedor]++;
                atualizarExibicaoPlacar();
                saveGame();
            }

            const nomeVencedor = vencedor === 'branca' ? 'BRANCAS' : 'CINZAS';
            turnText.innerText = `CHECKMATE! ${nomeVencedor} VENCEM`;
            turnText.style.color = "#ff4444";
        } else if (game.in_draw()) {
            jogoFinalizado = true;
            turnText.innerText = "EMPATE!"; 
            turnText.style.color = "#888";
        }
    } else {
        turn = game.turn() === 'w' ? 'white' : 'black';
        const colorName = turn === 'white' ? 'BRANCAS' : 'CINZAS';
        turnText.innerText = game.in_check() ? `XEQUE! VEZ DAS ${colorName}` : `VEZ DAS ${colorName}`;
        turnText.style.color = game.in_check() ? "#ffcc00" : "#fff";
    }
    atualizarPaineisCelular();
}

function finalizeTurn(p) {
    if(p) deselectPiece(p);
    if (document.getElementById('game-mode').value === 'online') {
        onlineAposMeuLance();
        updateStatusUI();
        return;
    }
    saveGame();
    updateStatusUI();
    if (document.getElementById('game-mode').value === 'pve' && game.turn() === 'b' && !jogoFinalizado) {
        setTimeout(playAiTurn, 300);
    }
}

function resetGame() {
    if (document.getElementById('game-mode').value === 'online') { onlineNovoJogo(); return; }
    isAiThinking = false; aiPensandoDesde = 0;
    jogoFinalizado = false; // ADICIONADO: Reseta trava de fim de jogo
    // localStorage.removeItem('chess3d_save'); // Comentado para não zerar placar salvo
    game.reset();
    marcarUltimoLance(null);
    saveGame(); // Salva estado resetado (mantendo placar)
    pieces.forEach(p => scene.remove(p));
    pieces.length = 0;
    const layout = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
    for (let i = 0; i < 8; i++) {
        createPiece(i, 0, 0x666666, layout[i], 'black');
        createPiece(i, 1, 0x666666, 'pawn', 'black');
        createPiece(i, 6, 0xeeeeee, 'pawn', 'white');
        createPiece(i, 7, 0xeeeeee, layout[i], 'white');
    }
    updateStatusUI();
}

document.getElementById('reset-button').addEventListener('click', resetGame);

function onWindowResize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    if (h > w) {
        // Celular em pé: tabuleiro um pouquinho mais para baixo.
        camera.fov = (w < 500) ? 55 : 70;
        camera.position.set(0, (w < 500) ? 17 : 10, 0.01);
        camera.lookAt(0, 0, (w < 500) ? -0.55 : 0);
    } else {
        // PC e tablet com a tela deitada: tabuleiro um pouquinho maior,
        // ainda um pouco mais para baixo para o painel de cima não tampar
        // as peças pretas e as brancas continuarem cabendo embaixo.
        camera.fov = 45;
        camera.position.set(0, 12.0, 10.15);
        camera.lookAt(0, 0, -0.8);
    }
    camera.updateProjectionMatrix();
}
window.addEventListener('resize', onWindowResize);

function selectPiece(p) { 
    p.traverse(n => { if(n.isMesh) { n.material.emissive = new THREE.Color(0x00ffff); n.material.emissiveIntensity = 0.4; } }); 
}
function deselectPiece(p) {
    if(p && p !== pecaBrilhandoUltimoLance) p.traverse(n => { if(n.isMesh) n.material.emissive = new THREE.Color(0x000000); });
}

function createExplosion(pos, color) {
    for (let i = 0; i < 20; i++) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.05), new THREE.MeshStandardMaterial({ color, emissive: color }));
        p.position.copy(pos);
        const vel = new THREE.Vector3((Math.random()-0.5)*0.25, Math.random()*0.4, (Math.random()-0.5)*0.25);
        scene.add(p);
        particles.push({ mesh: p, vel, life: 1.0 });
    }
}

function animate() {
    requestAnimationFrame(animate);
    if (selectedPiece && !isAiThinking && !jogoFinalizado) {
        selectedPiece.position.y = 0.3 + Math.sin(Date.now() * 0.005) * 0.15;
        selectedPiece.rotation.y += 0.01;
    }
    if (pecaBrilhandoUltimoLance) {
        const mistura = (Math.sin(Date.now() * 0.006) + 1) / 2;
        const cinzaClaro = new THREE.Color(0xc7d2df); // cinza claro visível também na peça branca, sem brilho neon
        pecaBrilhandoUltimoLance.traverse(n => {
            if (n.isMesh && n.material.userData.corOriginalUltimoLance) {
                n.material.color.lerpColors(n.material.userData.corOriginalUltimoLance, cinzaClaro, mistura);
            }
        });
    }
    particles.forEach((p, i) => {
        p.mesh.position.add(p.vel);
        p.life -= 0.02;
        p.mesh.material.opacity = p.life;
        p.mesh.material.transparent = true;
        if (p.life <= 0) { scene.remove(p.mesh); particles.splice(i, 1); }
    });
    renderer.render(scene, camera);
}


// --- 7. PARTIDA ONLINE (sala com código, outra rede) ---
// Mesmo caminho do Tradutor de Voz: canal MQTT público sobre WebSocket,
// tópico derivado do código e mensagens cifradas com o código (AES-GCM).
// A partida fica guardada como mensagem retida no canal e também neste
// aparelho: parando os dois, voltam com o mesmo código em "Continuar
// partida" e seguem de onde parou.
const online = {
    codigo: '',
    cor: '',
    meuId: '',
    meuNome: '',
    clientes: [],
    conectado: false,
    estado: null,
    versao: 0,
    acaoPendente: '',
    presencaTimer: null,
    reconexaoTimer: null,
    reconectando: false,
    sairIntencional: false,
    ultimoPedidoEstado: 0,
    adversarioVisto: 0,
    chaveCache: null,
    topico: '',
    placarLocal: null,
    solo: false,
    corrigindoCor: false,
    geracaoConexao: 0
};
const ONLINE_CANAIS = window.__CANAIS_TESTE || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://broker-cn.emqx.io:8084/mqtt'];

function onlineEl(id) { return document.getElementById(id); }
function onlineStatus(texto) {
    const el = onlineEl('online-status');
    if (el) el.textContent = texto;
    const log = document.getElementById('message-log');
    if (log) log.textContent = texto.length > 90 ? texto.slice(0, 90) + '…' : texto;
}
function limparCodigoOnline(c) { return (c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function codigoOnlineValido(c) {
    const l = limparCodigoOnline(c);
    // Salas novas: 4 dígitos. Salas antigas do histórico (ex.: AB3D-EF7H)
    // continuam válidas para entrar e continuar a partida.
    return /^[0-9]{4}$/.test(l) || l.length >= 6;
}
function formatarCodigoOnline(c) {
    const l = limparCodigoOnline(c);
    return l.length === 8 ? l.slice(0, 4) + '-' + l.slice(4) : l;
}
function gerarCodigoOnline() {
    // Código simples de 4 dígitos, inclusive começando com zero.
    const aleatorios = new Uint32Array(1);
    do { crypto.getRandomValues(aleatorios); } while (aleatorios[0] >= 4294960000);
    return String(aleatorios[0] % 10000).padStart(4, '0');
}
function nomeCorOnline(cor) { return cor === 'white' ? 'Brancas' : 'Cinzas'; }
function outraCorOnline(cor) { return cor === 'white' ? 'black' : 'white'; }

function onlineSalvarSessao() {
    try {
        localStorage.setItem('xadrez_online_sessao', JSON.stringify({
            codigo: online.codigo, cor: online.cor, meuId: online.meuId, meuNome: online.meuNome
        }));
        if (online.codigo && online.estado) {
            localStorage.setItem('xadrez_online_partida_' + limparCodigoOnline(online.codigo), JSON.stringify(online.estado));
            onlineRegistrarHistorico(online.codigo, online.cor, online.meuNome, online.estado, Date.now());
        }
    } catch (e) { /* sem armazenamento: a sala continua no canal */ }
}
function onlineLerSessao() {
    try { return JSON.parse(localStorage.getItem('xadrez_online_sessao') || 'null'); } catch (e) { return null; }
}
function onlineLerPartidaLocal(codigo) {
    try { return JSON.parse(localStorage.getItem('xadrez_online_partida_' + limparCodigoOnline(codigo)) || 'null'); } catch (e) { return null; }
}

// Histórico das últimas salas usadas neste aparelho. Cada item guarda o
// código, a cor e os nomes — inclusive o nome do adversário — para tocar
// e continuar a partida sem precisar digitar o código de novo.
const ONLINE_HISTORICO_CHAVE = 'xadrez_online_historico_salas';
const ONLINE_HISTORICO_MAXIMO = 6;

function onlineLerHistorico() {
    try {
        const lista = JSON.parse(localStorage.getItem(ONLINE_HISTORICO_CHAVE) || '[]');
        return Array.isArray(lista) ? lista.filter(item => item && codigoOnlineValido(item.codigo)) : [];
    } catch (e) { return []; }
}
function onlineGravarHistorico(lista) {
    try { localStorage.setItem(ONLINE_HISTORICO_CHAVE, JSON.stringify(lista.slice(0, ONLINE_HISTORICO_MAXIMO))); } catch (e) {}
}
function onlineNomeJogadorEstado(estado, cor) {
    return estado && estado.jogadores && estado.jogadores[cor] && estado.jogadores[cor].nome
        ? String(estado.jogadores[cor].nome).slice(0, 24) : '';
}
function onlineRegistrarHistorico(codigo, cor, meuNome, estado, atualizado) {
    const limpo = limparCodigoOnline(codigo);
    if (!codigoOnlineValido(limpo)) return;
    const lista = onlineLerHistorico();
    const anterior = lista.find(item => limparCodigoOnline(item.codigo) === limpo) || {};
    const corFinal = cor || anterior.cor || '';
    const adversarioCor = corFinal ? outraCorOnline(corFinal) : '';
    const nomeBrancas = estado ? onlineNomeJogadorEstado(estado, 'white') : (anterior.nomeBrancas || '');
    const nomeCinzas = estado ? onlineNomeJogadorEstado(estado, 'black') : (anterior.nomeCinzas || '');
    const adversarioNome = adversarioCor
        ? (corFinal === 'white' ? nomeCinzas : nomeBrancas)
        : (estado ? '' : (anterior.adversarioNome || ''));
    const item = {
        codigo: formatarCodigoOnline(codigo),
        cor: corFinal,
        meuNome: meuNome || anterior.meuNome || (corFinal ? onlineNomeJogadorEstado(estado, corFinal) : ''),
        adversarioNome: adversarioNome,
        nomeBrancas: nomeBrancas,
        nomeCinzas: nomeCinzas,
        ultimoLance: estado ? (estado.ultimoLance || '') : (anterior.ultimoLance || ''),
        finalizada: estado ? !!estado.finalizada : !!anterior.finalizada,
        atualizado: atualizado || (estado && estado.atualizado) || anterior.atualizado || Date.now()
    };
    const novaLista = [item].concat(lista.filter(outro => limparCodigoOnline(outro.codigo) !== limpo));
    novaLista.sort((a, b) => (b.atualizado || 0) - (a.atualizado || 0));
    onlineGravarHistorico(novaLista);
    onlineRenderizarHistorico();
}
function onlineMigrarHistorico() {
    // Aproveita salas guardadas antes de existir a lista (1.2/1.3): a última
    // sessão e as partidas locais já salvam código, cor e nomes dos jogadores.
    const sessao = onlineLerSessao();
    if (sessao && sessao.codigo) {
        onlineRegistrarHistorico(sessao.codigo, sessao.cor, sessao.meuNome,
            onlineLerPartidaLocal(sessao.codigo), 0);
    }
    try {
        const chaves = [];
        for (let i = 0; i < localStorage.length; i++) chaves.push(localStorage.key(i));
        chaves.forEach(chave => {
            if (!chave || chave.indexOf('xadrez_online_partida_') !== 0) return;
            const codigo = chave.slice('xadrez_online_partida_'.length);
            let estado = null;
            try { estado = JSON.parse(localStorage.getItem(chave) || 'null'); } catch (e) {}
            const mesmaSessao = sessao && limparCodigoOnline(sessao.codigo) === limparCodigoOnline(codigo);
            let cor = mesmaSessao ? sessao.cor : '';
            if (!cor && sessao && sessao.meuId && estado && estado.jogadores) {
                if (estado.jogadores.white && estado.jogadores.white.id === sessao.meuId) cor = 'white';
                else if (estado.jogadores.black && estado.jogadores.black.id === sessao.meuId) cor = 'black';
            }
            onlineRegistrarHistorico(codigo, cor,
                mesmaSessao || cor ? (sessao && sessao.meuNome) : '', estado, estado && estado.atualizado);
        });
    } catch (e) { /* a lista nova continua funcionando sem a migração */ }
    onlineRenderizarHistorico();
}
function onlineFormatarDataHistorico(quando) {
    if (!quando) return '';
    try {
        return new Date(quando).toLocaleString('pt-BR', {
            day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
        });
    } catch (e) { return ''; }
}
function onlineRenderizarHistorico() {
    const caixa = onlineEl('online-historico');
    if (!caixa) return;
    caixa.innerHTML = '';
    const lista = onlineLerHistorico();
    if (!lista.length) {
        const vazio = document.createElement('div');
        vazio.className = 'online-historico-vazio';
        vazio.textContent = 'Nenhuma sala guardada ainda. Ao criar ou entrar numa sala, ela aparece aqui para continuar depois.';
        caixa.appendChild(vazio);
        return;
    }
    lista.forEach(item => {
        const linha = document.createElement('div');
        linha.className = 'online-historico-item';

        const usar = document.createElement('button');
        usar.className = 'btn-ui online-historico-usar';
        usar.type = 'button';
        const adversario = item.adversarioNome || (item.cor === 'white' ? item.nomeCinzas : item.cor === 'black' ? item.nomeBrancas : '');
        // Histórico simples, do jeito pedido: só o número da sala e o
        // nome do adversário. Tocar no item continua a partida.
        const titulo = document.createElement('span');
        titulo.textContent = formatarCodigoOnline(item.codigo) +
            (adversario ? ' × ' + adversario : ' — aguardando adversário');
        usar.appendChild(titulo);
        usar.addEventListener('click', () => {
            if (item.meuNome) onlineEl('online-nome').value = item.meuNome;
            onlineEl('online-codigo').value = formatarCodigoOnline(item.codigo);
            onlineEl('online-cor').value = item.cor || '';
            onlineAcao('continuar');
        });

        const apagar = document.createElement('button');
        apagar.className = 'btn-ui online-historico-apagar';
        apagar.type = 'button';
        apagar.textContent = '✕';
        apagar.title = 'Apagar esta sala do histórico';
        apagar.setAttribute('aria-label', 'Apagar sala ' + formatarCodigoOnline(item.codigo) + ' do histórico');
        apagar.addEventListener('click', () => {
            onlineGravarHistorico(onlineLerHistorico().filter(outro =>
                limparCodigoOnline(outro.codigo) !== limparCodigoOnline(item.codigo)));
            try { localStorage.removeItem('xadrez_online_partida_' + limparCodigoOnline(item.codigo)); } catch (e) {}
            const sessao = onlineLerSessao();
            if (sessao && limparCodigoOnline(sessao.codigo) === limparCodigoOnline(item.codigo)) {
                try {
                    localStorage.setItem('xadrez_online_sessao', JSON.stringify({
                        codigo: '', cor: '', meuId: sessao.meuId || online.meuId,
                        meuNome: sessao.meuNome || online.meuNome
                    }));
                } catch (e) {}
            }
            onlineRenderizarHistorico();
            onlineStatus('Sala ' + formatarCodigoOnline(item.codigo) + ' apagada do histórico deste aparelho.');
        });

        linha.appendChild(usar);
        linha.appendChild(apagar);
        caixa.appendChild(linha);
    });
}

async function onlineChave() {
    if (!online.chaveCache) {
        online.chaveCache = (async () => {
            const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(limparCodigoOnline(online.codigo)), 'PBKDF2', false, ['deriveKey']);
            return crypto.subtle.deriveKey(
                { name: 'PBKDF2', salt: new TextEncoder().encode('xadrez-medieval-sala'), iterations: 60000, hash: 'SHA-256' },
                material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
        })();
    }
    return online.chaveCache;
}
async function onlineTopico() {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('xadrez-medieval:' + limparCodigoOnline(online.codigo)));
    return 'celso/xadrez/' + Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}
function bytesParaBase64Online(bytes) { let s = ''; bytes.forEach(b => s += String.fromCharCode(b)); return btoa(s); }
function base64ParaBytesOnline(b64) { return Uint8Array.from(atob(b64), c => c.charCodeAt(0)); }
async function onlineCifrar(obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cifrado = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await onlineChave(), new TextEncoder().encode(JSON.stringify(obj)));
    const junto = new Uint8Array(12 + cifrado.byteLength);
    junto.set(iv); junto.set(new Uint8Array(cifrado), 12);
    return bytesParaBase64Online(junto);
}
async function onlineDecifrar(texto) {
    const junto = base64ParaBytesOnline(texto.trim());
    const claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: junto.slice(0, 12) }, await onlineChave(), junto.slice(12));
    return JSON.parse(new TextDecoder().decode(claro));
}

function mqttPacoteOnline(tipo, corpo) {
    const cabecalho = [tipo];
    let resto = corpo.length;
    do { let b = resto % 128; resto = Math.floor(resto / 128); if (resto > 0) b |= 0x80; cabecalho.push(b); } while (resto > 0);
    return new Uint8Array([...cabecalho, ...corpo]);
}
function mqttTextoOnline(s) { const b = new TextEncoder().encode(s); return [b.length >> 8, b.length & 255, ...b]; }

function onlineConectarCanal(url, geracao) {
    return new Promise(resolve => {
        let ws;
        try { ws = new WebSocket(url, 'mqtt'); } catch (e) { resolve(null); return; }
        ws.binaryType = 'arraybuffer';
        const cliente = { ws, pronto: false, ping: null };
        const limite = setTimeout(() => { try { ws.close(); } catch (e) {} resolve(null); }, 9000);
        ws.onopen = () => {
            const corpo = [...mqttTextoOnline('MQTT'), 4, 2, 0, 30, ...mqttTextoOnline('celso-xadrez-' + online.meuId + '-' + Math.random().toString(36).slice(2, 7))];
            ws.send(mqttPacoteOnline(0x10, corpo));
        };
        let sobra = new Uint8Array(0);
        ws.onmessage = async ev => {
            if (geracao !== online.geracaoConexao) return;
            const recebido = new Uint8Array(ev.data);
            const junto = new Uint8Array(sobra.length + recebido.length);
            junto.set(sobra); junto.set(recebido, sobra.length); sobra = junto;
            while (sobra.length >= 2) {
                const dados = sobra;
                let pos = 1, mult = 1, tamanho = 0, b;
                do { if (pos >= dados.length) return; b = dados[pos++]; tamanho += (b & 127) * mult; mult *= 128; } while (b & 128);
                if (dados.length < pos + tamanho) return;
                sobra = dados.slice(pos + tamanho);
                const tipo = dados[0] >> 4;
                if (tipo === 2) {
                    ws.send(mqttPacoteOnline(0x82, [0, 1, ...mqttTextoOnline(online.topico), 0]));
                } else if (tipo === 9) {
                    clearTimeout(limite);
                    cliente.pronto = true;
                    cliente.ping = setInterval(() => { if (ws.readyState === 1) ws.send(new Uint8Array([0xC0, 0])); }, 25000);
                    resolve(cliente);
                } else if (tipo === 3) {
                    const tamTopico = (dados[pos] << 8) | dados[pos + 1];
                    const payload = new TextDecoder().decode(dados.slice(pos + 2 + tamTopico, pos + tamanho));
                    try { onlineReceber(await onlineDecifrar(payload)); } catch (e) { /* não é da nossa sala */ }
                }
            }
        };
        ws.onerror = () => { clearTimeout(limite); resolve(null); };
        ws.onclose = () => {
            if (cliente.ping) clearInterval(cliente.ping);
            if (geracao !== online.geracaoConexao) return;
            cliente.pronto = false;
            online.clientes = online.clientes.filter(c => c !== cliente);
            if (online.conectado && online.clientes.length === 0) {
                online.conectado = false;
                onlineStatus('🔴 A conexão da sala caiu. Reconectando sozinho — a partida continua salva.');
                onlineAgendarReconexao();
            }
        };
    });
}

async function onlineEnviar(obj, retido) {
    obj.de = online.meuId;
    const payload = await onlineCifrar(obj);
    const corpo = [...mqttTextoOnline(online.topico), ...new TextEncoder().encode(payload)];
    let enviados = 0;
    online.clientes.forEach(c => {
        if (c.pronto && c.ws.readyState === 1) { c.ws.send(mqttPacoteOnline(retido ? 0x31 : 0x30, corpo)); enviados++; }
    });
    return enviados > 0;
}

function onlineEstadoNovo(corCriador) {
    const g = new Chess();
    return {
        tipo: 'estado',
        versao: 1,
        fen: g.fen(),
        placar: { branca: 0, cinza: 0 },
        jogadores: {
            white: { id: corCriador === 'white' ? online.meuId : '', nome: corCriador === 'white' ? online.meuNome : '' },
            black: { id: corCriador === 'black' ? online.meuId : '', nome: corCriador === 'black' ? online.meuNome : '' }
        },
        ultimoLance: '',
        ultimoLanceCasas: null,
        finalizada: false,
        atualizado: Date.now()
    };
}

function onlineCorPeloAssento(estado) {
    // A cor certa é a do assento com o meu id na partida guardada. Se o
    // meu id estiver nos dois assentos (quem criou tocou também em
    // Entrar), vale o das Brancas, que é o de quem criou a sala.
    if (!estado || !estado.jogadores || !online.meuId) return '';
    const brancas = estado.jogadores.white && estado.jogadores.white.id === online.meuId;
    const cinzas = estado.jogadores.black && estado.jogadores.black.id === online.meuId;
    if (brancas) return 'white';
    if (cinzas) return 'black';
    return '';
}

function onlineAplicarEstado(estado, origem) {
    if (!estado || estado.tipo !== 'estado' || !estado.fen) return false;
    // O mesmo lance chega pelos três canais: aplicar só uma vez. Sem isto
    // o tabuleiro era reconstruído repetido e a vez podia travar. Estado
    // de mesma versão, mas mais novo, ainda entra (publicações simultâneas).
    if (online.estado && (estado.versao < online.versao ||
        (estado.versao === online.versao && (estado.atualizado || 0) <= (online.estado.atualizado || 0)))) return false;
    const teste = new Chess();
    if (!teste.load(estado.fen)) return false;
    online.estado = estado;
    online.versao = estado.versao || 0;
    // Correção das cores (1.13): se a partida diz que meu assento é de
    // uma cor e este aparelho se achava da outra, vale o assento. Era
    // assim que os dois aparelhos ficavam de Cinzas na vez das Brancas
    // e nenhum aceitava o toque.
    if (!online.solo && online.cor) {
        const corAssento = onlineCorPeloAssento(estado);
        if (corAssento && corAssento !== online.cor) {
            online.cor = corAssento;
            marcarUltimoLance(estado.ultimoLanceCasas || null);
        }
    }
    isAiThinking = false; aiPensandoDesde = 0;
    game.load(estado.fen);
    ultimoLanceCasas = estado.ultimoLanceCasas || null;
    placar = estado.placar || { branca: 0, cinza: 0 };
    jogoFinalizado = !!estado.finalizada || game.game_over();
    reconstruirPecas();
    atualizarExibicaoPlacar();
    updateStatusUI();
    onlineAtualizarJogadores();
    onlineSalvarSessao();
    if (origem === 'remoto' && estado.ultimoLance) {
        onlineStatus('♟️ Lance recebido: ' + estado.ultimoLance + '. ' + (onlinePodeJogar() ? 'Sua vez!' : 'Aguardando o adversário…'));
    }
    return true;
}

function onlineAtualizarJogadores() {
    const el = onlineEl('online-jogadores');
    if (!el) return;
    const j = online.estado ? online.estado.jogadores : null;
    const nome = cor => {
        const n = j && j[cor] && j[cor].nome ? j[cor].nome : '';
        const eu = online.cor === cor ? ' (você)' : '';
        return (n || '—') + eu;
    };
    el.textContent = 'Brancas: ' + nome('white') + '  ×  Cinzas: ' + nome('black');
    if (typeof videoAtualizarNome === 'function') videoAtualizarNome();
    // Placar lateral mostra os nomes quando houver
    const lados = document.querySelectorAll('.score-side');
    if (lados.length === 2 && j) {
        lados[0].firstChild.textContent = (j.black && j.black.nome ? j.black.nome.toUpperCase() : 'CINZAS') + '\n                ';
        lados[1].firstChild.textContent = (j.white && j.white.nome ? j.white.nome.toUpperCase() : 'BRANCAS') + '\n                ';
    }
}

async function onlinePublicarEstado() {
    if (!online.estado) return false;
    online.estado.versao = (online.estado.versao || 0) + 1;
    online.versao = online.estado.versao;
    online.estado.fen = game.fen();
    online.estado.placar = placar;
    online.estado.atualizado = Date.now();
    onlineSalvarSessao();
    return onlineEnviar(online.estado, true);
}

function onlinePodeJogar() {
    // Na minha vez o toque nunca fica refém da conexão: se ela caiu, o
    // lance é feito, fica salvo neste aparelho e é reenviado ao reconectar.
    if (!online.estado || !online.cor) return false;
    const vez = game.turn() === 'w' ? 'white' : 'black';
    return vez === online.cor && !jogoFinalizado;
}

async function onlineAposMeuLance() {
    if (!online.estado) return;
    const historico = game.history();
    online.estado.ultimoLance = historico.length ? historico[historico.length - 1] : '';
    const historicoDetalhado = game.history({ verbose: true });
    const ultimo = historicoDetalhado.length ? historicoDetalhado[historicoDetalhado.length - 1] : null;
    online.estado.ultimoLanceCasas = ultimo ? { from: ultimo.from, to: ultimo.to, cor: ultimo.color === 'w' ? 'white' : 'black' } : ultimoLanceCasas;
    if (game.in_checkmate() && !online.estado.finalizada) {
        online.estado.finalizada = true;
        const vencedor = game.turn() === 'w' ? 'cinza' : 'branca';
        placar[vencedor]++;
        atualizarExibicaoPlacar();
    }
    if (game.in_draw()) online.estado.finalizada = true;
    jogoFinalizado = !!online.estado.finalizada;
    let ok = false;
    try { ok = await onlinePublicarEstado(); } catch (e) { ok = false; }
    if (!ok && !online.solo) onlineAgendarReconexao();
    if (online.solo && !jogoFinalizado && (game.turn() === 'w' ? 'white' : 'black') !== online.cor) {
        onlineStatus('🤖 Vez do PC…');
        setTimeout(playAiTurn, 350);
        return;
    }
    onlineStatus(ok ? '✅ Lance enviado. Aguardando o adversário…' : '⚠️ Sem conexão agora — o lance ficou salvo aqui; toque em Continuar partida para reenviar.');
}

async function onlineNovoJogo() {
    if (!online.conectado || !online.estado) {
        onlineStatus('Entre na sala primeiro para começar uma partida online nova.');
        return;
    }
    game.reset();
    jogoFinalizado = false;
    online.estado.finalizada = false;
    online.estado.ultimoLance = '';
    online.estado.ultimoLanceCasas = null;
    marcarUltimoLance(null);
    reconstruirPecas();
    updateStatusUI();
    await onlinePublicarEstado();
    onlineStatus('♟️ Partida nova na sala ' + formatarCodigoOnline(online.codigo) + '. Brancas começam.');
}

async function onlineCorrigirCorDuplicada(msg) {
    // Os dois aparelhos se achando da mesma cor: ninguém joga. Um só
    // troca para a outra cor, decidido do mesmo jeito nos dois lados:
    // quem tem o assento da outra cor na partida é quem troca; sem
    // assento claro, troca o id menor. A partida continua da mesma sala.
    if (online.corrigindoCor || online.solo || !online.estado || !online.cor) return;
    if (!msg || msg.cor !== online.cor || !msg.de || msg.de === online.meuId) return;
    const outra = outraCorOnline(online.cor);
    const jogadores = online.estado.jogadores || {};
    const assentoOutra = jogadores[outra] && jogadores[outra].id;
    const assentoMinha = jogadores[online.cor] && jogadores[online.cor].id;
    let euTroco;
    if (assentoOutra === online.meuId) euTroco = true;
    else if (assentoOutra === msg.de) euTroco = false;
    else if (assentoMinha === online.meuId && assentoMinha !== msg.de) euTroco = false;
    else if (assentoMinha === msg.de) euTroco = true;
    else euTroco = online.meuId < msg.de;
    if (!euTroco) return;
    online.corrigindoCor = true;
    try {
        const corAntiga = online.cor;
        online.cor = outra;
        online.estado.jogadores[outra] = { id: online.meuId, nome: online.meuNome };
        if (online.estado.jogadores[corAntiga] && (!online.estado.jogadores[corAntiga].id || online.estado.jogadores[corAntiga].id === online.meuId)) {
            online.estado.jogadores[corAntiga] = { id: msg.de, nome: msg.nome || 'Jogador' };
        }
        marcarUltimoLance(ultimoLanceCasas);
        onlineAtualizarJogadores();
        onlineSalvarSessao();
        await onlinePublicarEstado();
        onlineEnviarPresenca();
        onlineStatus('✅ Cores corrigidas sozinhas: você joga de ' + nomeCorOnline(outra) + '. ' +
            (onlinePodeJogar() ? 'Sua vez!' : 'Aguardando o adversário…'));
    } catch (e) {
        // Se falhar, a próxima presença tenta de novo.
    } finally {
        online.corrigindoCor = false;
    }
}

function onlineReceber(msg) {
    if (!msg || msg.de === online.meuId) return;
    if (msg.tipo === 'pedir-estado') {
        if (online.estado) onlineEnviar(online.estado, false);
        return;
    }
    if (msg.tipo === 'presenca') {
        online.adversarioVisto = Date.now();
        // Se um lance se perdeu no caminho, a presença avisa a versão do
        // adversário e pedimos a partida de novo, sem travar esperando.
        if ((msg.versao || 0) > online.versao && Date.now() - online.ultimoPedidoEstado > 4000) {
            online.ultimoPedidoEstado = Date.now();
            onlineEnviar({ tipo: 'pedir-estado' }, false);
        }
        videoReceberPresenca(msg);
        if (msg.cor && msg.cor === online.cor) onlineCorrigirCorDuplicada(msg);
        if (online.estado && msg.cor && msg.cor !== online.cor && online.estado.jogadores[msg.cor] && msg.nome) {
            online.estado.jogadores[msg.cor].nome = msg.nome;
            onlineAtualizarJogadores();
            onlineSalvarSessao();
        }
        return;
    }
    if (msg.tipo === 'estado') {
        const versaoAntes = online.versao;
        if (onlineAplicarEstado(msg, online.acaoPendente ? 'inicial' : 'remoto') && msg.versao > versaoAntes) {
            online.adversarioVisto = Date.now();
        }
    }
}

function onlineEnviarPresenca() {
    if (online.conectado && online.cor) onlineEnviar({ tipo: 'presenca', cor: online.cor, nome: online.meuNome, versao: online.versao, peerId: videoMeuPeerId(), video: videoConversa.ligado }, false);
}

function onlineAgendarReconexao() {
    if (!online.codigo || !online.cor || online.solo || online.sairIntencional || online.reconectando) return;
    if (online.reconexaoTimer) return;
    online.reconexaoTimer = setTimeout(() => {
        online.reconexaoTimer = null;
        onlineReconectar();
    }, 2500);
}

async function onlineReconectar() {
    if (!online.codigo || !online.cor || online.solo || online.sairIntencional || online.reconectando) return;
    online.reconectando = true;
    const ok = await onlineConectar(online.codigo);
    online.reconectando = false;
    if (online.sairIntencional) return;
    if (ok) {
        onlineStatus('✅ Reconectado à sala. ' + (onlinePodeJogar() ? 'Sua vez!' : 'Aguardando o adversário…'));
        // Reenvia a partida como está aqui: um lance feito sem conexão
        // chega ao adversário agora, sem precisar tocar em nada.
        if (online.estado) { try { await onlineEnviar(online.estado, true); } catch (e) {} }
        onlineEnviarPresenca();
        online.ultimoPedidoEstado = Date.now();
        onlineEnviar({ tipo: 'pedir-estado' }, false);
    } else {
        onlineStatus('🔴 Sem conexão com a sala. Tentando de novo — a partida continua salva.');
        onlineAgendarReconexao();
    }
}

async function onlineConectar(codigo) {
    online.geracaoConexao++;
    const geracao = online.geracaoConexao;
    online.codigo = formatarCodigoOnline(codigo);
    online.chaveCache = null;
    online.topico = await onlineTopico();
    const jaReconectando = online.reconectando;
    online.reconectando = true;
    online.clientes.forEach(c => { try { c.ws.close(); } catch (e) {} });
    online.clientes = [];
    online.conectado = false;
    const resultados = await Promise.all(ONLINE_CANAIS.map(url => onlineConectarCanal(url, geracao)));
    online.reconectando = jaReconectando;
    online.clientes = resultados.filter(Boolean);
    online.conectado = online.clientes.length > 0;
    return online.conectado;
}

function onlinePrepararJogador() {
    const sessao = onlineLerSessao();
    online.meuId = (sessao && sessao.meuId) || ('jogador-' + Math.random().toString(36).slice(2, 12));
    const nomeDigitado = (onlineEl('online-nome').value || '').trim().slice(0, 24);
    online.meuNome = nomeDigitado || (sessao && sessao.meuNome) || 'Jogador';
    onlineEl('online-nome').value = online.meuNome === 'Jogador' && !nomeDigitado ? '' : online.meuNome;
}

async function onlineAcaoInterna(acao) {
    onlinePrepararJogador();
    let codigo = onlineEl('online-codigo').value.trim();
    // Criar sala sempre gera código novo de 4 dígitos se o campo estiver
    // vazio ou com um código antigo; código antigo é só para entrar/continuar.
    const codigoGeradoAutomaticamente = acao === 'criar' &&
        (!limparCodigoOnline(codigo) || limparCodigoOnline(codigo).length >= 6);
    if (codigoGeradoAutomaticamente) {
        codigo = gerarCodigoOnline();
        onlineEl('online-codigo').value = codigo;
    }
    if (!codigoOnlineValido(codigo)) {
        onlineStatus('Digite o código da sala com 4 dígitos (ou o código antigo guardado no histórico), ou toque em Criar sala para gerar um.');
        onlineEl('online-codigo').focus();
        return;
    }
    online.acaoPendente = acao;
    online.sairIntencional = true; // sem reconexão automática no meio da entrada
    if (online.reconexaoTimer) { clearTimeout(online.reconexaoTimer); online.reconexaoTimer = null; }
    let guardada = null;
    let sessao = null;
    // Com só 4 dígitos, um código gerado pode cair numa sala que já existe.
    // Nesse caso o jogo gera outro sozinho, sem apagar a partida de ninguém.
    for (let tentativa = 0; tentativa < 8; tentativa++) {
        online.estado = null;
        online.versao = 0;
        online.cor = ''; // cor da sala anterior não vale nesta entrada
        online.solo = false;
        onlineStatus('🔄 Conectando à sala ' + formatarCodigoOnline(codigo) + '…');
        const ok = await onlineConectar(codigo);
        if (!ok) {
            online.acaoPendente = '';
            onlineStatus('⚠️ Não consegui conectar. Confira a internet e tente de novo.');
            return;
        }
        // Espera a partida guardada (mensagem retida) chegar
        await new Promise(r => setTimeout(r, 1600));
        guardada = online.estado || onlineLerPartidaLocal(codigo);
        sessao = onlineLerSessao();
        const codigoOcupado = acao === 'criar' && guardada && guardada.jogadores &&
            (guardada.jogadores.white.id || guardada.jogadores.black.id) &&
            guardada.jogadores.white.id !== online.meuId &&
            guardada.jogadores.black.id !== online.meuId;
        if (!codigoOcupado || !codigoGeradoAutomaticamente || tentativa === 7) break;
        codigo = gerarCodigoOnline();
        onlineEl('online-codigo').value = codigo;
        onlineStatus('Esse código já estava em uso. Gerei outro código de 4 dígitos…');
    }

    if (acao === 'criar') {
        if (guardada && guardada.jogadores && (guardada.jogadores.white.id || guardada.jogadores.black.id) &&
            guardada.jogadores.white.id !== online.meuId && guardada.jogadores.black.id !== online.meuId) {
            online.acaoPendente = '';
            onlineStatus('⚠️ Esse código já tem uma partida. Use Entrar na sala ou Continuar partida, ou crie com outro código.');
            return;
        }
        online.cor = 'white';
        online.estado = onlineEstadoNovo('white');
        game.reset();
        marcarUltimoLance(null);
        placar = { branca: 0, cinza: 0 };
        jogoFinalizado = false;
        reconstruirPecas();
        atualizarExibicaoPlacar();
        updateStatusUI();
        onlineAtualizarJogadores();
        await onlinePublicarEstado();
        onlineStatus('✅ Sala criada! Código ' + formatarCodigoOnline(online.codigo) + ' — passe para a outra pessoa tocar em Entrar na sala. Você joga de Brancas.');
    } else if (acao === 'entrar') {
        if (!guardada) {
            online.acaoPendente = '';
            onlineStatus('⚠️ Sala não encontrada. Confira o código — quem criou precisa tocar em Criar sala primeiro.');
            return;
        }
        onlineAplicarEstado(guardada, 'inicial');
        if (online.estado.jogadores.white && online.estado.jogadores.white.id === online.meuId) {
            // Quem criou a sala já é das Brancas: tocar em Entrar não
            // pode transformá-lo em Cinzas (os dois ficavam de Cinzas).
            online.cor = 'white';
            online.estado.jogadores.white.nome = online.meuNome;
            await onlinePublicarEstado();
            onlineAtualizarJogadores();
            onlineStatus('✅ Você já está na sala, de Brancas. ' + (onlinePodeJogar() ? 'Sua vez!' : 'Aguardando o adversário…'));
        } else {
        const cinzas = online.estado.jogadores.black;
        if (cinzas.id && cinzas.id !== online.meuId) {
            online.acaoPendente = '';
            onlineStatus('⚠️ As Cinzas já têm jogador nessa sala. Se era você, use Continuar partida.');
            return;
        }
        online.cor = 'black';
        online.estado.jogadores.black = { id: online.meuId, nome: online.meuNome };
        await onlinePublicarEstado();
        onlineAtualizarJogadores();
        onlineStatus('✅ Você entrou! Joga de Cinzas. ' + (onlinePodeJogar() ? 'Sua vez!' : 'Aguardando as Brancas…'));
        }
    } else { // continuar
        if (!guardada) {
            online.acaoPendente = '';
            onlineStatus('⚠️ Nenhuma partida guardada com esse código. Confira o código ou crie uma sala nova.');
            return;
        }
        onlineAplicarEstado(guardada, 'inicial');
        // Primeiro o assento com o meu id; o seletor/histórico só vale
        // continuando de outro aparelho, sem assento meu na partida.
        let cor = onlineCorPeloAssento(online.estado);
        if (!cor) cor = onlineEl('online-cor').value;
        if (!cor && sessao && limparCodigoOnline(sessao.codigo) === limparCodigoOnline(codigo)) cor = sessao.cor;
        if (!cor) {
            online.acaoPendente = '';
            onlineStatus('Escolha acima “Continuar de Brancas” ou “Continuar de Cinzas” e toque em Continuar partida de novo.');
            onlineEl('online-cor').focus();
            return;
        }
        online.cor = cor;
        online.estado.jogadores[cor] = { id: online.meuId, nome: online.meuNome };
        await onlinePublicarEstado();
        onlineAtualizarJogadores();
        onlineStatus('✅ Partida retomada de onde parou! Você joga de ' + nomeCorOnline(cor) + '. ' + (onlinePodeJogar() ? 'Sua vez!' : 'Aguardando o adversário…'));
    }
    online.acaoPendente = '';
    online.sairIntencional = false;
    // A cor só é conhecida agora: refaz a variação da peça do adversário
    // (antes, entrando de Cinzas, a peça branca era tratada como própria).
    marcarUltimoLance(ultimoLanceCasas);
    onlineSalvarSessao();
    onlineEl('online-sair').hidden = false;
    onlineRecolherPainel();
    videoMostrarTelinha();
    videoPrepararPeer();
    onlineEnviarPresenca();
    if (online.presencaTimer) clearInterval(online.presencaTimer);
    online.presencaTimer = setInterval(onlineEnviarPresenca, 15000);
}

async function onlineAcao(acao) {
    try {
        await onlineAcaoInterna(acao);
    } catch (e) {
        // Nunca deixar o jogo mudo e travado: avisa e libera tentar de novo.
        online.acaoPendente = '';
        online.sairIntencional = false;
        onlineStatus('⚠️ Não consegui entrar na sala agora. Confira a internet e toque de novo em Criar sala, Entrar na sala ou Continuar partida.');
    }
}

async function onlineContinuarSozinho() {
    onlinePrepararJogador();
    if (!online.estado) {
        online.cor = onlineEl('online-cor').value || 'white';
        online.estado = onlineEstadoNovo(online.cor);
        game.reset();
        marcarUltimoLance(null);
        placar = { branca: 0, cinza: 0 };
        jogoFinalizado = false;
        reconstruirPecas();
        atualizarExibicaoPlacar();
        updateStatusUI();
    }
    if (!online.cor) online.cor = 'white';
    marcarUltimoLance(ultimoLanceCasas);
    online.solo = true;
    videoDesligar(true);
    const corPC = outraCorOnline(online.cor);
    online.estado.jogadores[corPC] = { id: 'pc', nome: 'PC' };
    onlineAtualizarJogadores();
    onlineSalvarSessao();
    if (online.conectado) await onlinePublicarEstado();
    onlineStatus('🤖 Você continua sozinho contra o PC, de ' + nomeCorOnline(online.cor) + '. ' + (onlinePodeJogar() ? 'Sua vez!' : 'Vez do PC…'));
    onlineRecolherPainel();
    if (!jogoFinalizado && (game.turn() === 'w' ? 'white' : 'black') !== online.cor) setTimeout(playAiTurn, 350);
}

function onlineAtualizarBotao() {
    // Sem campo de ID da sala na tela do jogo: o código só aparece
    // dentro do painel online, ao tocar neste botão.
    onlineEl('online-botao').textContent = '♟️ Jogar online · v1.20';
}

function onlineRecolherPainel() {
    onlineEl('online-panel').hidden = true;
    onlineAtualizarBotao();
    painelManualAberto = false;
    atualizarPaineisCelular();
}

function onlineSair() {
    videoDesligar(true);
    online.sairIntencional = true;
    if (online.reconexaoTimer) { clearTimeout(online.reconexaoTimer); online.reconexaoTimer = null; }
    online.solo = false;
    online.clientes.forEach(c => { try { c.ws.close(); } catch (e) {} });
    online.clientes = [];
    online.conectado = false;
    if (online.presencaTimer) clearInterval(online.presencaTimer);
    onlineEl('online-sair').hidden = true;
    onlineAtualizarBotao();
    onlineRenderizarHistorico();
    onlineStatus('Você saiu da sala. A partida ficou no histórico de salas — toque nela para continuar.');
}

function onlineMostrarPainel(mostrar) {
    if (mostrar) onlineRenderizarHistorico();
    onlineEl('online-panel').hidden = !mostrar;
    onlineEl('difficulty-level').disabled = mostrar;
    if (mostrar && online.placarLocal === null) online.placarLocal = { ...placar };
    if (!mostrar) {
        onlineSair();
        // Volta ao placar/partida locais guardados
        const saved = localStorage.getItem('chess3d_save');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                if (data.fen) game.load(data.fen);
                if (data.placar) placar = data.placar;
                ultimoLanceCasas = data.ultimoLanceCasas || null;
            } catch (e) { /* mantém o tabuleiro atual */ }
        }
        jogoFinalizado = game.game_over();
        reconstruirPecas();
        atualizarExibicaoPlacar();
        updateStatusUI();
        const lados = document.querySelectorAll('.score-side');
        if (lados.length === 2) {
            lados[0].firstChild.textContent = 'CINZAS\n                ';
            lados[1].firstChild.textContent = 'BRANCAS\n                ';
        }
    }
}

// --- 8. VÍDEO DA SALA ONLINE (telinha inferior direita) ---
// Dois amigos distantes jogando e pondo a conversa em dia, se vendo:
// vídeo direto entre os aparelhos (WebRTC via PeerJS, mesmo caminho do
// Tradutor de Voz), com o endereço de vídeo trocado pela presença da
// sala. A telinha só aparece dentro de uma sala online; a câmera e o
// microfone só ligam quando a pessoa toca no botão escrito.
const videoConversa = {
    ligado: false,
    streamLocal: null,
    peer: null,
    chamada: null,
    chamadaPendente: null,
    peerIdAdversario: '',
    nomeAdversario: '',
    videoAdversario: false,
    ultimaTentativa: 0,
    minimizada: false
};
const VIDEO_ICE = { iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'turn:openrelay.metered.ca:80', username: 'openrelayproject', credential: 'openrelayproject' },
    { urls: 'turn:openrelay.metered.ca:443', username: 'openrelayproject', credential: 'openrelayproject' },
    { urls: 'turn:openrelay.metered.ca:443?transport=tcp', username: 'openrelayproject', credential: 'openrelayproject' }
] };

function videoMeuPeerId() {
    return 'celso-xadrez-' + limparCodigoOnline(online.codigo).toLowerCase() + '-' + online.meuId;
}
function videoAviso(texto) {
    const el = onlineEl('video-aviso');
    if (el) el.textContent = texto || '';
}
function videoAtualizarNome() {
    const el = onlineEl('video-nome');
    if (!el) return;
    let nome = videoConversa.nomeAdversario;
    if (!nome && online.estado && online.cor) {
        nome = onlineNomeJogadorEstado(online.estado, outraCorOnline(online.cor));
    }
    el.textContent = '🎥 ' + (nome || 'Vídeo da sala');
}
function videoMostrarTelinha() {
    if (!online.codigo || online.solo) return;
    videoAtualizarNome();
    onlineEl('video-conversa').hidden = videoConversa.minimizada;
    onlineEl('video-abrir').hidden = !videoConversa.minimizada;
}
function videoEsconderTelinha() {
    onlineEl('video-conversa').hidden = true;
    onlineEl('video-abrir').hidden = true;
}
function videoAtualizarBotoes() {
    onlineEl('video-ligar').hidden = videoConversa.ligado;
    onlineEl('video-botoes').hidden = !videoConversa.ligado;
    const stream = videoConversa.streamLocal;
    const mic = stream && stream.getAudioTracks()[0];
    const cam = stream && stream.getVideoTracks()[0];
    onlineEl('video-mudo').textContent = mic && !mic.enabled ? '🔊 Ligar som' : '🎤 Silenciar';
    onlineEl('video-camera').textContent = cam && !cam.enabled ? '📷 Ligar câmera' : '📷 Desligar câmera';
    onlineEl('video-local').classList.toggle('ligado', !!stream);
}
function videoPrepararPeer() {
    if (typeof Peer === 'undefined' || videoConversa.peer || !online.codigo || !online.meuId) return;
    let peer;
    try { peer = new Peer(videoMeuPeerId(), { config: VIDEO_ICE }); } catch (e) { return; }
    videoConversa.peer = peer;
    peer.on('open', () => { if (videoConversa.ligado) videoChamarAdversario(); });
    peer.on('call', chamada => {
        const nome = (chamada.metadata && chamada.metadata.nome) || videoConversa.nomeAdversario;
        if (nome) videoConversa.nomeAdversario = nome;
        videoAtualizarNome();
        if (videoConversa.ligado && videoConversa.streamLocal) {
            videoAtender(chamada);
        } else {
            // O amigo ligou primeiro: a telinha avisa e o botão atende.
            videoConversa.chamadaPendente = chamada;
            videoConversa.minimizada = false;
            videoMostrarTelinha();
            videoAviso('🎥 ' + (nome || 'Seu amigo') + ' ligou o vídeo. Toque em “Ligar vídeo e conversar” para atender e se verem.');
        }
    });
    peer.on('disconnected', () => {
        if (!online.sairIntencional && videoConversa.peer === peer && !peer.destroyed) {
            try { peer.reconnect(); } catch (e) {}
        }
    });
    peer.on('error', err => {
        if (videoConversa.peer !== peer) return;
        if (err && err.type === 'unavailable-id') {
            // Mesmo aparelho reabrindo a sala: tenta de novo em seguida.
            videoConversa.peer = null;
            try { peer.destroy(); } catch (e) {}
            setTimeout(videoPrepararPeer, 3000);
        } else if (err && err.type === 'peer-unavailable') {
            videoConversa.chamada = null;
            if (videoConversa.ligado) {
                videoAviso('🎥 Aguardando seu amigo entrar na sala e ligar o vídeo…');
            }
        }
    });
}
function videoLigarEventosChamada(chamada) {
    videoConversa.chamada = chamada;
    chamada.on('stream', stream => {
        const remoto = onlineEl('video-remoto');
        remoto.srcObject = stream;
        remoto.play().catch(() => {});
        videoAviso('');
        videoAtualizarNome();
    });
    chamada.on('close', () => {
        if (videoConversa.chamada === chamada) videoConversa.chamada = null;
        onlineEl('video-remoto').srcObject = null;
        if (videoConversa.ligado && online.codigo && !online.solo) {
            videoAviso('🎥 O vídeo do seu amigo desligou ou caiu. A partida continua — ele pode ligar de novo na telinha dele.');
        }
    });
    chamada.on('error', () => {
        if (videoConversa.chamada === chamada) videoConversa.chamada = null;
        if (videoConversa.ligado) {
            videoAviso('🎥 O vídeo não passou nesta rede. A partida continua; tentem desligar e ligar o vídeo de novo.');
        }
    });
}
function videoAtender(chamada) {
    videoConversa.chamadaPendente = null;
    try { chamada.answer(videoConversa.streamLocal || undefined); } catch (e) {}
    videoLigarEventosChamada(chamada);
    videoAviso('🎥 Conectando o vídeo…');
}
function videoChamarAdversario() {
    if (!videoConversa.ligado || !videoConversa.streamLocal || videoConversa.chamada) return;
    if (!videoConversa.peerIdAdversario) {
        videoAviso('🎥 Sua câmera está ligada. Assim que seu amigo entrar na sala, o vídeo conecta.');
        return;
    }
    // Um chama o outro, nunca os dois ao mesmo tempo: com os dois
    // vídeos ligados, chama quem tem o id menor (igual nos dois lados).
    // Se só o meu está ligado, eu chamo e a telinha dele avisa.
    if (videoConversa.videoAdversario && online.meuId > videoConversa.idAdversario) return;
    if (Date.now() - videoConversa.ultimaTentativa < 6000) return;
    videoPrepararPeer();
    const peer = videoConversa.peer;
    if (!peer) return;
    if (!peer.open) { setTimeout(videoChamarAdversario, 900); return; }
    videoConversa.ultimaTentativa = Date.now();
    try {
        const chamada = peer.call(videoConversa.peerIdAdversario, videoConversa.streamLocal,
            { metadata: { de: online.meuId, nome: online.meuNome } });
        if (chamada) {
            videoLigarEventosChamada(chamada);
            videoAviso('🎥 Chamando seu amigo no vídeo…');
        }
    } catch (e) { /* a presença tenta de novo */ }
}
function videoPedirPermissaoNativa() {
    return new Promise(resolve => {
        if (!window.AndroidXadrez || !AndroidXadrez.pedirCameraMicrofone) { resolve(true); return; }
        let feito = false;
        window.__xadrezPermissaoMidia = ok => { if (!feito) { feito = true; resolve(!!ok); } };
        setTimeout(() => { if (!feito) { feito = true; resolve(false); } }, 60000);
        try { AndroidXadrez.pedirCameraMicrofone(); }
        catch (e) { if (!feito) { feito = true; resolve(false); } }
    });
}
async function videoPegarCameraEMicrofone() {
    if (videoConversa.streamLocal) return videoConversa.streamLocal;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        const e = new Error('sem-camera'); e.name = 'NotFoundError'; throw e;
    }
    const permitido = await videoPedirPermissaoNativa();
    if (!permitido) { const e = new Error('permissao-negada'); e.name = 'NotAllowedError'; throw e; }
    const audio = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
    const tentativas = [
        { video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: { ideal: 'user' } }, audio },
        { video: true, audio },
        { video: true },
        { audio }
    ];
    let ultimoErro = null;
    for (const pedido of tentativas) {
        try {
            const stream = await navigator.mediaDevices.getUserMedia(pedido);
            videoConversa.streamLocal = stream;
            const local = onlineEl('video-local');
            local.srcObject = stream;
            local.play().catch(() => {});
            return stream;
        } catch (e) {
            ultimoErro = e;
            if (e && e.name === 'NotAllowedError') break;
        }
    }
    throw ultimoErro || new Error('sem-camera');
}
function videoMensagemErro(e) {
    const nome = e && e.name ? e.name : '';
    if (nome === 'NotAllowedError' || nome === 'SecurityError') {
        return '🎥 Câmera/microfone sem permissão. Libere em Configurações do aparelho > Aplicativos > Xadrez Real > Permissões > Câmera e Microfone > Permitir. Depois toque em Ligar vídeo de novo. A partida continua sem vídeo.';
    }
    if (nome === 'NotReadableError' || nome === 'AbortError') {
        return '🎥 A câmera ou o microfone está ocupado por outro aplicativo. Feche o outro aplicativo e toque em Ligar vídeo de novo. A partida continua sem vídeo.';
    }
    return '🎥 Não achei câmera/microfone liberados neste aparelho. Confira as permissões de Câmera e Microfone e toque em Ligar vídeo de novo. A partida continua sem vídeo.';
}
async function videoLigar() {
    try {
        videoAviso('🎥 Abrindo sua câmera e microfone…');
        await videoPegarCameraEMicrofone();
        videoConversa.ligado = true;
        videoAtualizarBotoes();
        videoPrepararPeer();
        if (videoConversa.chamadaPendente) {
            videoAtender(videoConversa.chamadaPendente);
        } else {
            videoChamarAdversario();
        }
        onlineEnviarPresenca();
    } catch (e) {
        videoConversa.ligado = false;
        videoAtualizarBotoes();
        videoAviso(videoMensagemErro(e));
    }
}
function videoDesligar(esconder) {
    videoConversa.ligado = false;
    if (videoConversa.chamada) { try { videoConversa.chamada.close(); } catch (e) {} videoConversa.chamada = null; }
    videoConversa.chamadaPendente = null;
    if (videoConversa.streamLocal) {
        videoConversa.streamLocal.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
        videoConversa.streamLocal = null;
    }
    onlineEl('video-local').srcObject = null;
    onlineEl('video-remoto').srcObject = null;
    videoAtualizarBotoes();
    if (esconder) {
        if (videoConversa.peer) { try { videoConversa.peer.destroy(); } catch (e) {} videoConversa.peer = null; }
        videoConversa.peerIdAdversario = '';
        videoConversa.nomeAdversario = '';
        videoConversa.videoAdversario = false;
        videoConversa.minimizada = false;
        videoEsconderTelinha();
    } else {
        videoAviso('🎥 Vídeo desligado. Toque no botão para ligar e conversar de novo.');
        onlineEnviarPresenca();
    }
}
function videoReceberPresenca(msg) {
    if (!msg || msg.de === online.meuId) return;
    videoConversa.idAdversario = msg.de;
    if (msg.peerId) videoConversa.peerIdAdversario = msg.peerId;
    if (msg.nome) videoConversa.nomeAdversario = msg.nome;
    videoConversa.videoAdversario = !!msg.video;
    videoAtualizarNome();
    if (online.codigo && !online.solo) videoMostrarTelinha();
    if (videoConversa.ligado && !videoConversa.chamada) videoChamarAdversario();
    else if (!videoConversa.ligado && msg.video && !videoConversa.chamadaPendente) {
        videoAviso('🎥 ' + (msg.nome || 'Seu amigo') + ' ligou o vídeo. Toque em “Ligar vídeo e conversar” para se verem.');
    }
}

// Telinha arrastável: segurar na barra do título (onde está o nome)
// e arrastar para onde quiser na tela — celular, tablet ou PC. A
// posição fica guardada neste aparelho para a próxima partida.
function videoTornarArrastavel() {
    const caixa = onlineEl('video-conversa');
    const barra = caixa.querySelector('.video-titulo');
    if (!barra) return;
    barra.style.cursor = 'move';
    barra.style.touchAction = 'none';
    try {
        const salva = JSON.parse(localStorage.getItem('xadrez_video_posicao') || 'null');
        if (salva && isFinite(salva.x) && isFinite(salva.y)) {
            caixa.style.left = salva.x + 'px';
            caixa.style.top = salva.y + 'px';
            caixa.style.right = 'auto';
            caixa.style.bottom = 'auto';
        }
    } catch (e) { /* sem posição guardada: canto inferior direito */ }
    let arrastando = null;
    barra.addEventListener('pointerdown', e => {
        if (e.target.closest('button')) return; // botão minimizar continua botão
        const r = caixa.getBoundingClientRect();
        arrastando = { dx: e.clientX - r.left, dy: e.clientY - r.top };
        try { barra.setPointerCapture(e.pointerId); } catch (err) {}
        e.preventDefault();
    });
    barra.addEventListener('pointermove', e => {
        if (!arrastando) return;
        const largura = caixa.offsetWidth, altura = caixa.offsetHeight;
        // Presa dentro da tela: nunca some para fora do alcance do dedo.
        const x = Math.min(Math.max(0, e.clientX - arrastando.dx), Math.max(0, window.innerWidth - largura));
        const y = Math.min(Math.max(0, e.clientY - arrastando.dy), Math.max(0, window.innerHeight - altura));
        caixa.style.left = x + 'px';
        caixa.style.top = y + 'px';
        caixa.style.right = 'auto';
        caixa.style.bottom = 'auto';
    });
    const soltar = () => {
        if (!arrastando) return;
        arrastando = null;
        try {
            const r = caixa.getBoundingClientRect();
            localStorage.setItem('xadrez_video_posicao', JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top) }));
        } catch (e) { /* posição vale só nesta partida */ }
    };
    barra.addEventListener('pointerup', soltar);
    barra.addEventListener('pointercancel', soltar);
    // Girar o aparelho ou mudar a janela: traz a telinha de volta
    // para dentro da tela, se ela tiver ficado fora.
    window.addEventListener('resize', () => {
        if (caixa.hidden || !caixa.style.left) return;
        const r = caixa.getBoundingClientRect();
        const x = Math.min(Math.max(0, r.left), Math.max(0, window.innerWidth - caixa.offsetWidth));
        const y = Math.min(Math.max(0, r.top), Math.max(0, window.innerHeight - caixa.offsetHeight));
        caixa.style.left = x + 'px';
        caixa.style.top = y + 'px';
    });
}
function videoIniciar() {
    videoTornarArrastavel();
    onlineEl('video-ligar').addEventListener('click', videoLigar);
    onlineEl('video-desligar').addEventListener('click', () => videoDesligar(false));
    onlineEl('video-mudo').addEventListener('click', () => {
        const mic = videoConversa.streamLocal && videoConversa.streamLocal.getAudioTracks()[0];
        if (mic) { mic.enabled = !mic.enabled; videoAtualizarBotoes(); }
    });
    onlineEl('video-camera').addEventListener('click', () => {
        const cam = videoConversa.streamLocal && videoConversa.streamLocal.getVideoTracks()[0];
        if (cam) { cam.enabled = !cam.enabled; videoAtualizarBotoes(); }
    });
    onlineEl('video-minimizar').addEventListener('click', () => {
        videoConversa.minimizada = true;
        videoMostrarTelinha();
    });
    onlineEl('video-abrir').addEventListener('click', () => {
        videoConversa.minimizada = false;
        videoMostrarTelinha();
    });
}

function onlineIniciar() {
    videoIniciar();
    onlineMigrarHistorico();
    const sessao = onlineLerSessao();
    if (sessao) {
        if (sessao.codigo) onlineEl('online-codigo').value = formatarCodigoOnline(sessao.codigo);
        if (sessao.meuNome) onlineEl('online-nome').value = sessao.meuNome;
        if (sessao.cor) onlineEl('online-cor').value = sessao.cor;
    }
    document.getElementById('game-mode').addEventListener('change', e => {
        onlineMostrarPainel(e.target.value === 'online');
    });
    onlineEl('online-botao').addEventListener('click', () => {
        document.getElementById('game-mode').value = 'online';
        onlineMostrarPainel(true);
    });
    onlineEl('online-criar').addEventListener('click', () => onlineAcao('criar'));
    onlineEl('online-entrar').addEventListener('click', () => onlineAcao('entrar'));
    onlineEl('online-continuar').addEventListener('click', () => onlineAcao('continuar'));
    onlineEl('online-sair').addEventListener('click', onlineSair);
    onlineEl('online-solo').addEventListener('click', onlineContinuarSozinho);
    onlineEl('online-fechar').addEventListener('click', onlineRecolherPainel);
    onlineEl('online-copiar').addEventListener('click', async () => {
        const codigo = formatarCodigoOnline(onlineEl('online-codigo').value);
        if (!codigo) { onlineStatus('Crie a sala primeiro para gerar o código.'); return; }
        try {
            await navigator.clipboard.writeText(codigo);
            onlineStatus('📋 Código ' + codigo + ' copiado. Mande para a outra pessoa.');
        } catch (e) {
            onlineEl('online-codigo').select();
            onlineStatus('Código da sala: ' + codigo);
        }
    });
    if (document.getElementById('game-mode').value === 'online') {
        onlineMostrarPainel(true);
        if (sessao && sessao.codigo) onlineAcao('continuar');
    }
}



createBoard();
loadGame();
onlineIniciar();
if (pieces.length === 0) resetGame();
onWindowResize();
animate();
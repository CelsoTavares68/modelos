const edPrincipal = document.getElementById('editor-principal');
const edVersiculos = document.getElementById('editor-versiculos');
const btnNegrito = document.getElementById('btn-negrito');
const btnItalico = document.getElementById('btn-italico');
const botoesTamanho = {
    '3': document.getElementById('btn-tamanho-normal'),
    '5': document.getElementById('btn-tamanho-medio'),
    '7': document.getElementById('btn-tamanho-grande')
};
const container = document.querySelector('.container');
let selecaoSalva = null;
let editorDaSelecao = null;
let ultimoEditor = edPrincipal;
let avisoSalvarMostrado = false;

// Remove só o perigoso de texto colado de outros lugares (scripts e afins),
// mantendo a formatação (negrito, itálico, tamanhos) como estava.
function limparHtml(html) {
    const caixa = document.createElement('div');
    caixa.innerHTML = html || '';
    caixa.querySelectorAll('script, style, iframe, object, embed, link, meta, form')
        .forEach(el => el.remove());
    caixa.querySelectorAll('*').forEach(el => {
        [...el.attributes].forEach(attr => {
            const nome = attr.name.toLowerCase();
            const valor = attr.value.trim().toLowerCase();
            if (nome.startsWith('on') ||
                ((nome === 'href' || nome === 'src') && valor.startsWith('javascript:'))) {
                el.removeAttribute(attr.name);
            }
        });
    });
    return caixa.innerHTML;
}

// Mostra nos botões se negrito/itálico/tamanho estão ligados onde o
// cursor está. O tamanho normal (3) não acende botão nenhum: acendem
// só o médio (5) e o grande (7), igual ao negrito/itálico ligados.
function definirBotoes(negrito, italico, tamanho) {
    if (btnNegrito) {
        btnNegrito.classList.toggle('ativo', !!negrito);
        btnNegrito.setAttribute('aria-pressed', negrito ? 'true' : 'false');
    }
    if (btnItalico) {
        btnItalico.classList.toggle('ativo', !!italico);
        btnItalico.setAttribute('aria-pressed', italico ? 'true' : 'false');
    }
    Object.entries(botoesTamanho).forEach(([valor, btn]) => {
        if (!btn) return;
        const ligado = valor !== '3' && String(tamanho) === valor;
        btn.classList.toggle('ativo', ligado);
        btn.setAttribute('aria-pressed', ligado ? 'true' : 'false');
    });
}

// Tamanho de letra onde o cursor/seleção está: '3' (normal), '5'
// (médio), '7' (grande) ou null (seleção com tamanhos misturados).
function tamanhoAtual() {
    let valor = '';
    try { valor = String(document.queryCommandValue('fontSize') || ''); } catch (e) {}
    if (['3', '5', '7'].includes(valor)) return valor;
    const sel = window.getSelection();
    if (!sel.rangeCount) return '3';
    const range = sel.getRangeAt(0);
    if (!range.collapsed) return null;
    let no = range.startContainer;
    if (no.nodeType !== 1) no = no.parentNode;
    const alvo = (edPrincipal.contains(no) && edPrincipal) ||
                 (edVersiculos.contains(no) && edVersiculos);
    while (no && no !== alvo) {
        if (no.tagName === 'FONT' && ['3', '5', '7'].includes(no.getAttribute('size'))) {
            return no.getAttribute('size');
        }
        no = no.parentNode;
    }
    // Texto antigo colado pode vir com tamanho em px (span): aproxima
    // pelo tamanho calculado (normal ~19px, médio ~24px, grande ~48px).
    let el = range.startContainer;
    if (el.nodeType !== 1) el = el.parentNode;
    if (el && alvo && el !== alvo && window.getComputedStyle) {
        const px = parseFloat(window.getComputedStyle(el).fontSize);
        if (px > 35) return '7';
        if (px > 21) return '5';
    }
    return '3';
}

function estadoFormato(cmd) {
    try { return document.queryCommandState(cmd); } catch (e) { return false; }
}

function atualizarBotoes() {
    const sel = window.getSelection();
    if (!sel.rangeCount) return;
    const no = sel.getRangeAt(0).commonAncestorContainer;
    if (edPrincipal.contains(no) || edVersiculos.contains(no)) {
        definirBotoes(estadoFormato('bold'), estadoFormato('italic'), tamanhoAtual());
    }
}

// Salva a posição do cursor/seleção e em qual editor ela está.
document.addEventListener('selectionchange', () => {
    const sel = window.getSelection();
    if (sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        if (edPrincipal.contains(range.commonAncestorContainer)) {
            selecaoSalva = range.cloneRange();
            editorDaSelecao = edPrincipal;
        } else if (edVersiculos.contains(range.commonAncestorContainer)) {
            selecaoSalva = range.cloneRange();
            editorDaSelecao = edVersiculos;
        }
    }
    atualizarBotoes();
});

[edPrincipal, edVersiculos].forEach(ed => {
    ed.addEventListener('focus', () => { ultimoEditor = ed; atualizarBotoes(); });
});

function toggleVers() {
    container.classList.toggle('mostrando-vers');
}

// Reserva para ligar a formatação quando o navegador não aceita o
// execCommand com o cursor parado (ex.: editor ainda vazio): cria o
// trecho formatado e deixa o cursor dentro dele, para digitar já formatado.
function inserirMarcador(cmd, alvo) {
    const sel = window.getSelection();
    if (!sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    const el = document.createElement(cmd === 'bold' ? 'b' : 'i');
    el.textContent = '\u200B';
    range.insertNode(el);
    const novo = document.createRange();
    novo.setStart(el.firstChild, 1);
    novo.collapse(true);
    sel.removeAllRanges();
    sel.addRange(novo);
    selecaoSalva = novo.cloneRange();
    editorDaSelecao = alvo;
    ultimoEditor = alvo;
}

// Reserva para desligar: tira o cursor de dentro do trecho formatado
// (quando ele está no começo ou no fim dele).
function sairDaFormatacao(cmd, alvo) {
    const sel = window.getSelection();
    if (!sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    const tags = cmd === 'bold' ? ['B', 'STRONG'] : ['I', 'EM'];
    let no = range.startContainer;
    if (no.nodeType !== 1) no = no.parentNode;
    while (no && no !== alvo && !tags.includes(no.tagName)) no = no.parentNode;
    if (!no || no === alvo) return;
    const conteudo = document.createRange();
    conteudo.selectNodeContents(no);
    const novo = document.createRange();
    if (range.compareBoundaryPoints(Range.END_TO_END, conteudo) === 0) {
        novo.setStartAfter(no);
    } else if (range.compareBoundaryPoints(Range.START_TO_START, conteudo) === 0) {
        novo.setStartBefore(no);
    } else {
        return;
    }
    novo.collapse(true);
    sel.removeAllRanges();
    sel.addRange(novo);
    selecaoSalva = novo.cloneRange();
    editorDaSelecao = alvo;
    ultimoEditor = alvo;
}

// Formata no editor onde o cursor/seleção está (principal ou Detalhes).
// Negrito/itálico funcionam como interruptor: com texto selecionado,
// formata/desformata a seleção; sem seleção, liga/desliga para o que
// for digitado a partir daí (tocar de novo volta ao normal).
function prepararSelecao() {
    const alvo = editorDaSelecao || ultimoEditor || edPrincipal;
    alvo.focus();
    const sel = window.getSelection();
    if (selecaoSalva && alvo.contains(selecaoSalva.commonAncestorContainer)) {
        sel.removeAllRanges();
        sel.addRange(selecaoSalva);
    } else if (!sel.rangeCount ||
               !alvo.contains(sel.getRangeAt(0).commonAncestorContainer)) {
        const range = document.createRange();
        range.selectNodeContents(alvo);
        range.collapse(false);
        sel.removeAllRanges();
        sel.addRange(range);
    }
    return { alvo, sel };
}

function formatar(cmd, valor = null) {
    const { alvo, sel } = prepararSelecao();
    const interruptor = (cmd === 'bold' || cmd === 'italic');
    const colapsada = sel.rangeCount > 0 && sel.getRangeAt(0).collapsed;
    const antes = interruptor ? estadoFormato(cmd) : null;
    document.execCommand(cmd, false, valor);
    if (interruptor && colapsada && estadoFormato(cmd) === antes) {
        if (antes) sairDaFormatacao(cmd, alvo);
        else inserirMarcador(cmd, alvo);
    }
    if (interruptor && colapsada) {
        // O botão mostra o estado que acabou de ser ligado/desligado,
        // mantendo o outro como está.
        definirBotoes(
            cmd === 'bold' ? !antes : estadoFormato('bold'),
            cmd === 'italic' ? !antes : estadoFormato('italic'),
            tamanhoAtual());
    } else {
        atualizarBotoes();
    }
    salvar();
}

// Reserva para o tamanho valer para a digitação quando o navegador
// ignora o execCommand com o cursor parado (ex.: editor vazio): cria
// o trecho naquele tamanho e deixa o cursor dentro dele. Serve para
// ligar (5/7), trocar de tamanho e voltar ao normal (3), sem mexer
// no negrito/itálico que estiverem ligados ao redor.
function inserirMarcadorTamanho(valor, alvo) {
    const sel = window.getSelection();
    if (!sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    const el = document.createElement('font');
    el.setAttribute('size', valor);
    el.textContent = '\u200B';
    range.insertNode(el);
    const novo = document.createRange();
    novo.setStart(el.firstChild, 1);
    novo.collapse(true);
    sel.removeAllRanges();
    sel.addRange(novo);
    selecaoSalva = novo.cloneRange();
    editorDaSelecao = alvo;
    ultimoEditor = alvo;
}

// Tamanho de letra como interruptor, igual ao negrito/itálico:
// tocar em médio/grande liga para o que for digitado (ou aplica à
// seleção); tocar no mesmo de novo volta ao normal; trocar direto
// de um para outro também funciona. O botão Normal volta ao normal.
function formatarTamanho(valor) {
    const { alvo, sel } = prepararSelecao();
    const colapsada = sel.rangeCount > 0 && sel.getRangeAt(0).collapsed;
    const atual = tamanhoAtual();
    const destino = (valor !== '3' && atual === valor) ? '3' : valor;
    document.execCommand('fontSize', false, destino);
    if (colapsada && tamanhoAtual() !== destino) {
        inserirMarcadorTamanho(destino, alvo);
    }
    definirBotoes(estadoFormato('bold'), estadoFormato('italic'), destino);
    salvar();
}

// Tocar no botão não pode tirar o cursor do texto nem fechar o teclado
// do tablet: age já no pointerdown (com preventDefault) e ignora o
// clique que vem logo depois. No PC, Enter/Espaço no botão usa o clique.
let ultimoToqueFormato = 0;
function pressionarFormato(evento, cmd) {
    evento.preventDefault();
    ultimoToqueFormato = Date.now();
    formatar(cmd);
}
function clicarFormato(cmd) {
    if (Date.now() - ultimoToqueFormato < 800) return;
    formatar(cmd);
}
function pressionarTamanho(evento, valor) {
    evento.preventDefault();
    ultimoToqueFormato = Date.now();
    formatarTamanho(valor);
}
function clicarTamanho(valor) {
    if (Date.now() - ultimoToqueFormato < 800) return;
    formatarTamanho(valor);
}

function salvar() {
    try {
        localStorage.setItem('db_discurso', limparHtml(edPrincipal.innerHTML));
        localStorage.setItem('db_versiculos', limparHtml(edVersiculos.innerHTML));
        avisoSalvarMostrado = false;
    } catch (e) {
        if (!avisoSalvarMostrado) {
            avisoSalvarMostrado = true;
            alert('Não foi possível salvar o texto neste aparelho (armazenamento cheio ou bloqueado). Copie o texto para não perder.');
        }
    }
}

edPrincipal.oninput = salvar;
edVersiculos.oninput = salvar;

// Carrega na hora (o script fica no fim da página), sem esperar o load.
edPrincipal.innerHTML = limparHtml(localStorage.getItem('db_discurso') || '');
edVersiculos.innerHTML = limparHtml(localStorage.getItem('db_versiculos') || '');

function limparTudo() {
    if (confirm("Deseja apagar tudo?")) {
        edPrincipal.innerHTML = "";
        edVersiculos.innerHTML = "";
        // Apaga só as chaves deste app (antes apagava o armazenamento
        // inteiro do navegador, incluindo dados dos outros apps).
        localStorage.removeItem('db_discurso');
        localStorage.removeItem('db_versiculos');
        selecaoSalva = null;
        editorDaSelecao = null;
        definirBotoes(false, false, '3');
        container.classList.remove('mostrando-vers');
    }
}

function copiarTudo() {
    const texto = "DISCURSO:\n" + edPrincipal.innerText + "\n\nDETALHES:\n" + edVersiculos.innerText;
    const ok = () => alert("Copiado com sucesso!");
    const falhou = () => alert("Não foi possível copiar automaticamente neste aparelho.");
    // No APK, a ponte nativa copia de verdade.
    if (window.AndroidClipboard && AndroidClipboard.copyText) {
        if (AndroidClipboard.copyText(texto)) ok(); else falhou();
        return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(texto).then(ok).catch(() => copiarReserva(texto, ok, falhou));
    } else {
        copiarReserva(texto, ok, falhou);
    }
}

function copiarReserva(texto, ok, falhou) {
    const caixa = document.createElement('textarea');
    caixa.value = texto;
    caixa.style.position = 'fixed';
    caixa.style.opacity = '0';
    document.body.appendChild(caixa);
    caixa.select();
    let deu = false;
    try { deu = document.execCommand('copy'); } catch (e) { deu = false; }
    caixa.remove();
    if (deu) ok(); else falhou();
}

function gerarPDF() {
    // No APK, window.print() não existe no WebView: usa a impressão nativa.
    if (window.AndroidBridge && AndroidBridge.printPage) {
        AndroidBridge.printPage();
    } else {
        window.print();
    }
}

// Ativador do Aplicativo (PWA) — só na web, não dentro do APK.
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('App pronto para instalação!'))
            .catch(err => console.error('Erro no Service Worker:', err));
    });
}

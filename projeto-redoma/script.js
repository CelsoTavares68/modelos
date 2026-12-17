// Agenda Redoma — caderno de anotações por dia, com despertar.
//
// Como funciona o despertar: as linhas da folha são intercaladas,
// com uma letrinha clarinha na margem: D numa linha, C na outra
// (1ª linha D, 2ª C, 3ª D, 4ª C...). Na linha D (despertar), o
// horário escrito toca na hora exata (ex.: "7:00 acordar" toca às
// 7:00). Na linha C (compromisso), o horário escrito é o do
// compromisso e o lembrete toca 1 hora e 15 minutos antes (ex.:
// "14:30 dentista" lembra às 13:15). No aplicativo (APK), um
// alarme do Android toca mesmo com o app fechado e a tela apagada.
// No navegador, o aviso aparece se a página estiver aberta (página
// fechada não tem como despertar).
//
// Os dados continuam no mesmo formato de sempre: uma chave por dia
// ("2026-12-15") com o texto da anotação. Nada foi migrado.

let dataAtual = new Date();
let seguindoHoje = true; // vira a página sozinho quando passa da meia-noite
const textarea = document.getElementById('anotacao');
const campoData = document.getElementById('busca-data');
const displayData = document.getElementById('data-display');
const statusDespertar = document.getElementById('status-despertar');
const btnDespertar = document.getElementById('btn-despertar');
const colunaLetras = document.getElementById('coluna-letras');
const areaEscrita = document.querySelector('.area-escrita');
const ALTURA_LINHA = 34; // pauta da folha, em px (igual ao style.css)

const CHAVE_AVISADOS = 'redoma_avisados';
const ANTECEDENCIA_MS = 75 * 60 * 1000; // lembrete 1h15 antes do compromisso
const TOLERANCIA_D_MS = 2 * 60 * 1000;  // o D toca na hora: tolerância
                                        // curta p/ a verificação pegar
let compromissos = [];       // [{id, quando, lembrar (ms), texto}] compromissos futuros
let permissaoNativa = null;  // {notificacoes, exato} quando roda no APK
let timerSync = null;
let timerAvisoWeb = null;
let assinaturaSync = null;

function obterChaveData(d) {
    const ano = d.getFullYear();
    const mes = ("0" + (d.getMonth() + 1)).slice(-2);
    const dia = ("0" + d.getDate()).slice(-2);
    return `${ano}-${mes}-${dia}`;
}

function guardar(chave, valor) {
    try {
        if (valor === null) localStorage.removeItem(chave);
        else localStorage.setItem(chave, valor);
        return true;
    } catch (e) {
        return false; // armazenamento cheio/bloqueado: avisa no rodapé
    }
}

function carregarPagina(veioDoCalendario = false) {
    const chave = obterChaveData(dataAtual);

    const opcoes = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    const textoFormatado = dataAtual.toLocaleDateString('pt-BR', opcoes);
    displayData.innerText = textoFormatado.charAt(0).toUpperCase() + textoFormatado.slice(1);

    let texto = "";
    try { texto = localStorage.getItem(chave) || ""; } catch (e) { texto = ""; }
    textarea.value = texto;

    if (!veioDoCalendario) {
        campoData.value = chave;
    }
    textarea.scrollTop = 0;
    atualizarLetras();
    seguindoHoje = (chave === obterChaveData(new Date()));
}

// O segredo para o tablet: change + blur
campoData.onchange = function () {
    if (!this.value) return;
    const partes = this.value.split('-').map(Number);
    if (partes.length !== 3 || partes.some(isNaN)) return;
    // Meio-dia para evitar erros de fuso horário brasileiro (GMT-3)
    const nova = new Date(partes[0], partes[1] - 1, partes[2], 12, 0, 0);
    if (isNaN(nova.getTime())) return;
    dataAtual = nova;
    this.blur(); // Fecha o teclado/seletor do Android
    carregarPagina(true);
};

document.getElementById('prevBtn').onclick = () => {
    dataAtual.setDate(dataAtual.getDate() - 1);
    carregarPagina(false);
};

document.getElementById('nextBtn').onclick = () => {
    dataAtual.setDate(dataAtual.getDate() + 1);
    carregarPagina(false);
};

textarea.oninput = () => {
    const chave = obterChaveData(dataAtual);
    // Anotação vazia não fica guardada ocupando espaço nem gerando alarme.
    const ok = guardar(chave, textarea.value === "" ? null : textarea.value);
    if (!ok) {
        statusDespertar.textContent = '⚠️ Não consegui salvar (armazenamento cheio ou bloqueado).';
        return;
    }
    atualizarLetras();
    // Agenda na hora, sem esperar parar de digitar: se ele escrever
    // um compromisso e fechar a agenda em seguida, o lembrete da
    // linha C já tem de estar marcado no aparelho/programa. A
    // sincronização só chama a ponte quando a lista muda.
    clearTimeout(timerSync);
    sincronizarDespertar();
};

// Se ele fechar/minimizar logo depois de escrever, agenda na hora em
// vez de esperar o instante acima (senão o despertar podia não entrar).
function sincronizarAgora() {
    clearTimeout(timerSync);
    sincronizarDespertar();
}
textarea.addEventListener('blur', sincronizarAgora);
document.addEventListener('visibilitychange', function () {
    if (document.hidden) sincronizarAgora();
});
window.addEventListener('pagehide', sincronizarAgora);

/* -------- Letrinhas D/C intercaladas na margem da folha -------- */

// 1ª linha D (despertar, toca na hora), 2ª C (compromisso, lembra
// 1h15 antes), 3ª D, 4ª C... As letras ficam clarinhas na margem,
// alinhadas com a pauta (34px por linha) e acompanham a rolagem.
// Linha comprida que quebra sozinha ocupa mais de uma pauta: a letra
// fica só na primeira pauta dela e a continuação fica sem letra, para
// a letra nunca apontar um tipo diferente do tipo real da linha.
let espelhoLinhas = null;
function linhasVisuaisPorLinha(texto) {
    const linhas = String(texto || '').split('\n');
    if (!textarea.clientWidth || typeof document === 'undefined') {
        return linhas.map(function () { return 1; });
    }
    if (!espelhoLinhas) {
        espelhoLinhas = document.createElement('div');
        espelhoLinhas.setAttribute('aria-hidden', 'true');
        espelhoLinhas.style.cssText =
            'position:absolute;left:-9999px;top:0;visibility:hidden;' +
            'white-space:pre-wrap;overflow-wrap:break-word;padding:0;border:0;';
        document.body.appendChild(espelhoLinhas);
    }
    const estilo = window.getComputedStyle(textarea);
    espelhoLinhas.style.width = textarea.clientWidth + 'px';
    espelhoLinhas.style.fontFamily = estilo.fontFamily;
    espelhoLinhas.style.fontSize = estilo.fontSize;
    espelhoLinhas.style.fontWeight = estilo.fontWeight;
    espelhoLinhas.style.letterSpacing = estilo.letterSpacing;
    espelhoLinhas.style.lineHeight = ALTURA_LINHA + 'px';
    return linhas.map(function (linha) {
        espelhoLinhas.textContent = linha === '' ? ' ' : linha;
        return Math.max(1, Math.round(espelhoLinhas.offsetHeight / ALTURA_LINHA));
    });
}

let assinaturaLetras = '';
function atualizarLetras() {
    if (!colunaLetras) return;
    const linhas = textarea.value.split('\n');
    const porLinha = linhasVisuaisPorLinha(textarea.value);
    const pautasTexto = porLinha.reduce(function (s, n) { return s + n; }, 0);
    const visiveis = Math.ceil((textarea.clientHeight || 340) / ALTURA_LINHA) + 2;
    const totalPautas = Math.max(pautasTexto + 2, visiveis, 20);
    const assinatura = porLinha.join(',') + '|' + totalPautas + '|' + textarea.clientWidth;
    if (assinatura !== assinaturaLetras) {
        assinaturaLetras = assinatura;
        const letras = [];
        porLinha.forEach(function (pautas, indiceLinha) {
            letras.push(indiceLinha % 2 === 0 ? 'D' : 'C');
            for (let i = 1; i < pautas; i++) letras.push('');
        });
        // Linhas vazias depois do texto continuam intercalando D/C,
        // para ele tocar numa delas e já saber o tipo.
        let proximaLinha = linhas.length;
        while (letras.length < totalPautas) {
            letras.push(proximaLinha % 2 === 0 ? 'D' : 'C');
            proximaLinha++;
        }
        colunaLetras.innerHTML = letras.map(function (letra) {
            return '<span>' + (letra || '&nbsp;') + '</span>';
        }).join('');
    }
    colunaLetras.style.transform = 'translateY(' + (-textarea.scrollTop) + 'px)';
}
textarea.addEventListener('scroll', function () {
    if (colunaLetras) {
        colunaLetras.style.transform = 'translateY(' + (-textarea.scrollTop) + 'px)';
    }
});
window.addEventListener('resize', atualizarLetras);

/* -------- Cada linha clicável/tocável -------- */

// Qual linha do texto corresponde à pauta tocada. Se tocar abaixo do
// texto, devolve a linha vazia daquela pauta (pulando linhas), para
// completar com quebras de linha e o cursor cair exatamente ali.
function linhaDaPauta(pauta, porLinha) {
    let acumulado = 0;
    for (let i = 0; i < porLinha.length; i++) {
        if (pauta < acumulado + porLinha[i]) return i;
        acumulado += porLinha[i];
    }
    return porLinha.length + (pauta - acumulado);
}

function inicioDaLinha(texto, indiceLinha) {
    let posicao = 0;
    for (let i = 0; i < indiceLinha; i++) {
        const quebra = texto.indexOf('\n', posicao);
        if (quebra === -1) return texto.length;
        posicao = quebra + 1;
    }
    return posicao;
}

let toqueInicial = null;
if (areaEscrita) {
    areaEscrita.addEventListener('pointerdown', function (e) {
        toqueInicial = { x: e.clientX, y: e.clientY };
    });
    areaEscrita.addEventListener('click', function (e) {
        // Arrastar para selecionar/rolar não é tocar numa linha.
        if (toqueInicial &&
            Math.hypot(e.clientX - toqueInicial.x, e.clientY - toqueInicial.y) > 12) return;
        if (textarea.selectionStart !== textarea.selectionEnd) return;
        const retangulo = textarea.getBoundingClientRect();
        const pauta = Math.floor(
            (e.clientY - retangulo.top + textarea.scrollTop) / ALTURA_LINHA);
        if (pauta < 0) return;
        const porLinha = linhasVisuaisPorLinha(textarea.value);
        const pautasTexto = porLinha.reduce(function (s, n) { return s + n; }, 0);
        const linhaAlvo = linhaDaPauta(pauta, porLinha);
        const rolagem = textarea.scrollTop;
        if (pauta >= pautasTexto) {
            // Tocou numa linha vazia abaixo do texto: completa as
            // quebras que faltam (as linhas puladas ficam guardadas,
            // então a paridade D/C não muda ao salvar/reabrir).
            const linhasAtuais = textarea.value.split('\n').length;
            const quebras = linhaAlvo - (linhasAtuais - 1);
            if (quebras > 0) {
                textarea.value += '\n'.repeat(quebras);
                textarea.dispatchEvent(new Event('input', { bubbles: true }));
            }
            textarea.focus();
            const fim = textarea.value.length;
            textarea.setSelectionRange(fim, fim);
            textarea.scrollTop = rolagem;
            atualizarLetras();
        } else if (e.target !== textarea) {
            // Tocou na letrinha/margem: cursor no começo daquela linha.
            textarea.focus();
            const posicao = inicioDaLinha(textarea.value, linhaAlvo);
            textarea.setSelectionRange(posicao, posicao);
            textarea.scrollTop = rolagem;
        }
        // Tocando dentro do texto, o próprio campo já põe o cursor no
        // ponto tocado; não mexemos para não atrapalhar a seleção.
    });
}

/* ---------------- Despertar ---------------- */

// Acha os horários escritos numa anotação: 14:30, 9h15, às 18h, 7 horas.
function extrairHorarios(texto) {
    const achados = [];
    const vistos = {};
    const linhas = String(texto || '').split('\n');
    const padroes = [
        /(?:^|[^\d])([01]?\d|2[0-3])[:h]([0-5]\d)(?!\d)/g,   // 14:30 ou 9h15
        /(?:às|as)\s+([01]?\d|2[0-3])h(?![\d:])/gi,          // às 18h
        /(?:^|[^\d])([01]?\d|2[0-3])\s*horas?\b/gi           // 7 horas
    ];
    linhas.forEach(function (linha, indiceLinha) {
        // A posição da linha define o tipo: ímpar (1ª, 3ª...) é D
        // (despertar na hora); par (2ª, 4ª...) é C (compromisso).
        const tipo = indiceLinha % 2 === 0 ? 'D' : 'C';
        padroes.forEach(function (re, idx) {
            re.lastIndex = 0;
            let m;
            while ((m = re.exec(linha)) !== null) {
                const hora = parseInt(m[1], 10);
                const minuto = idx === 0 ? parseInt(m[2], 10) : 0;
                const rotulo = ('0' + hora).slice(-2) + ':' + ('0' + minuto).slice(-2);
                // O mesmo horário pode existir numa linha D e numa C:
                // são dois avisos (um na hora, outro 1h15 antes).
                if (vistos[tipo + rotulo]) continue;
                vistos[tipo + rotulo] = true;
                achados.push({
                    hora: hora,
                    minuto: minuto,
                    rotulo: rotulo,
                    tipo: tipo,
                    texto: linha.trim().slice(0, 140)
                });
            }
        });
    });
    achados.sort(function (a, b) { return (a.hora * 60 + a.minuto) - (b.hora * 60 + b.minuto); });
    return achados;
}

// Varre todas as anotações guardadas e monta os avisos futuros.
// "quando" é o horário escrito; "lembrar" é quando toca: na linha D
// é o próprio horário (despertar na hora) e na linha C é 1h15 antes
// (pode cair no dia anterior, ex.: compromisso 00:30 lembra 23:15).
// Horário que já passou fica fora; compromisso de daqui a menos de
// 1h15 entra com o lembrete já vencido, para avisar uma vez só.
function coletarCompromissos(agora) {
    agora = agora || Date.now();
    const lista = [];
    let total = 0;
    try { total = localStorage.length; } catch (e) { total = 0; }
    for (let i = 0; i < total; i++) {
        let chave = null;
        try { chave = localStorage.key(i); } catch (e) { chave = null; }
        if (!chave || !/^\d{4}-\d{2}-\d{2}$/.test(chave)) continue;
        let texto = "";
        try { texto = localStorage.getItem(chave) || ""; } catch (e) { texto = ""; }
        if (!texto) continue;
        const p = chave.split('-').map(Number);
        extrairHorarios(texto).forEach(function (h) {
            const quando = new Date(p[0], p[1] - 1, p[2], h.hora, h.minuto, 0, 0).getTime();
            // D que acabou de passar (até 2 min) ainda entra, para a
            // verificação de 20 em 20 segundos conseguir tocar na
            // hora; D mais antigo que isso não toca.
            if (quando > agora || (h.tipo === 'D' && quando > agora - TOLERANCIA_D_MS)) {
                lista.push({
                    // O C mantém o id de sempre; o D ganha o sufixo,
                    // para o mesmo horário poder existir nos dois.
                    id: chave + 'T' + h.rotulo + (h.tipo === 'D' ? 'D' : ''),
                    quando: quando,
                    lembrar: h.tipo === 'D' ? quando : quando - ANTECEDENCIA_MS,
                    tipo: h.tipo,
                    texto: h.texto
                });
            }
        });
    }
    // Ordena pela hora em que toca (o próximo aviso do rodapé).
    lista.sort(function (a, b) { return (a.lembrar - b.lembrar) || (a.quando - b.quando); });
    return lista;
}

function formatarQuando(quando) {
    const d = new Date(quando);
    const hoje = obterChaveData(new Date());
    const amanha = obterChaveData(new Date(Date.now() + 86400000));
    const chave = obterChaveData(d);
    const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    if (chave === hoje) return 'hoje às ' + hora;
    if (chave === amanha) return 'amanhã às ' + hora;
    return 'em ' + d.toLocaleDateString('pt-BR') + ' às ' + hora;
}

function atualizarStatus() {
    const noApk = typeof window.AndroidAlarms !== 'undefined';
    let precisaBotao = false;
    let aviso = '';

    if (noApk && permissaoNativa) {
        if (!permissaoNativa.notificacoes) {
            precisaBotao = true;
            aviso = ' Para o alarme aparecer, permita as notificações.';
        } else if (!permissaoNativa.exato) {
            precisaBotao = true;
            aviso = ' Para tocar na hora exata, permita os alarmes exatos.';
        }
    } else if (!noApk && 'Notification' in window) {
        if (Notification.permission === 'default') {
            precisaBotao = true;
            aviso = ' Toque em “Ativar despertar” para receber o aviso.';
        } else if (Notification.permission === 'denied') {
            aviso = ' As notificações estão bloqueadas no navegador.';
        }
    }

    btnDespertar.hidden = !precisaBotao;

    // Próximo aviso que ainda vai tocar (quem já tocou não esconde o
    // seguinte). O rodapé confirma o que foi reconhecido, para ele
    // conferir antes de fechar: se não aparecer aqui, não vai tocar.
    const agora = Date.now();
    const jaAvisados = noApk
        ? ((permissaoNativa && permissaoNativa.avisados) || [])
        : avisados();
    const prox = compromissos.find(function (c) {
        if (jaAvisados.indexOf(c.id) !== -1) return false;
        if (c.lembrar > agora) return true;
        if (c.tipo === 'C') return c.quando > agora;
        return agora - c.quando <= TOLERANCIA_D_MS;
    });
    if (prox) {
        const detalhe = prox.texto ? ': ' + prox.texto : '';
        let textoStatus;
        if (prox.tipo === 'D') {
            textoStatus = prox.lembrar > agora
                ? '⏰ Despertar reconhecido — toca ' + formatarQuando(prox.quando) + detalhe + '.'
                : '⏰ Despertar reconhecido — tocando agora' + detalhe + '.';
        } else if (prox.lembrar > agora) {
            textoStatus =
                '⏰ Lembrete reconhecido — toca ' + formatarQuando(prox.lembrar) +
                ', compromisso ' + formatarQuando(prox.quando) + detalhe + '.';
        } else {
            // Compromisso daqui a menos de 1h15: lembra já, uma vez só.
            textoStatus =
                '⏰ Lembrete reconhecido — toca agora, compromisso ' +
                formatarQuando(prox.quando) + detalhe + '.';
        }
        if (noApk && permissaoNativa &&
            typeof permissaoNativa.agendados === 'number' &&
            permissaoNativa.agendados === 0 && !aviso) {
            textoStatus += ' ⚠️ Mas não consegui agendar; confira as permissões.';
        }
        statusDespertar.textContent = textoStatus + aviso;
    } else {
        statusDespertar.textContent =
            '⏰ Escolha uma linha D para despertar na hora ou numa C para ' +
            'lembrar 1h15 antes. Ex.: D 7:00 acordar, C 14:30 dentista.' + aviso;
    }
}

// Agenda tudo de novo a partir das anotações (criar/editar/excluir já
// passa por aqui, então o alarme acompanha a anotação). Se a lista
// não mudou, não cancela e reagenda os mesmos alarmes de novo: isso
// evita mexer num lembrete C que já está marcado para tocar fechado.
function sincronizarDespertar(forcar) {
    compromissos = coletarCompromissos();
    const assinatura = JSON.stringify(compromissos);
    const listaMudou = assinatura !== assinaturaSync;
    if (typeof window.AndroidAlarms === 'undefined') {
        // No navegador: esquece avisos de compromissos que saíram da
        // lista (apagados ou já passados). Se ele apagar e escrever o
        // mesmo compromisso de novo, o lembrete volta a valer.
        const ids = compromissos.map(function (c) { return c.id; });
        const restantes = avisados().filter(function (id) { return ids.indexOf(id) !== -1; });
        guardar(CHAVE_AVISADOS, JSON.stringify(restantes));
        agendarVerificacaoWeb();
    } else if (listaMudou || forcar) {
        try {
            const resposta = window.AndroidAlarms.sincronizar(assinatura);
            permissaoNativa = JSON.parse(resposta || '{}');
        } catch (e) { /* mantém o status anterior */ }
    }
    assinaturaSync = assinatura;
    atualizarStatus();
}

btnDespertar.onclick = function () {
    if (typeof window.AndroidAlarms !== 'undefined') {
        try {
            const resposta = window.AndroidAlarms.pedirPermissoes();
            permissaoNativa = JSON.parse(resposta || '{}');
        } catch (e) { /* ignore */ }
        // O Android pode demorar um instante para aplicar a permissão.
        setTimeout(sincronizarDespertar, 800);
        atualizarStatus();
    } else if ('Notification' in window) {
        Notification.requestPermission().then(function () { atualizarStatus(); });
    }
};

/* Aviso no navegador (página aberta): verifica a cada 20 segundos. */
function avisados() {
    try { return JSON.parse(localStorage.getItem(CHAVE_AVISADOS) || '[]'); }
    catch (e) { return []; }
}

// No site, além da verificação periódica, acorda exatamente na hora
// do próximo lembrete/despertar enquanto a página estiver aberta.
function agendarVerificacaoWeb() {
    clearTimeout(timerAvisoWeb);
    if (typeof window.AndroidAlarms !== 'undefined') return;
    const agora = Date.now();
    const jaAvisados = avisados();
    const prox = compromissos.find(function (c) {
        return jaAvisados.indexOf(c.id) === -1 &&
            (c.lembrar > agora || c.quando > agora ||
             (c.tipo === 'D' && agora - c.quando <= TOLERANCIA_D_MS));
    });
    if (!prox) return;
    const espera = Math.min(
        Math.max(0, prox.lembrar - agora), 2147483647);
    timerAvisoWeb = setTimeout(function () {
        verificarAvisosWeb();
        sincronizarDespertar();
    }, espera);
}

function verificarAvisosWeb() {
    if (typeof window.AndroidAlarms !== 'undefined') return; // no APK/Windows quem toca é o programa
    const agora = Date.now();
    const jaAvisados = avisados();
    let mudou = false;
    // Avisa quando chega a hora do lembrete (1h15 antes), uma vez só.
    // Se o compromisso foi anotado com menos de 1h15 de antecedência,
    // o lembrete já está vencido e avisa na primeira verificação.
    // Compromisso que já passou não avisa (nem entra na lista).
    coletarCompromissos(agora).forEach(function (c) {
        if (c.lembrar <= agora && jaAvisados.indexOf(c.id) === -1) {
            jaAvisados.push(c.id);
            mudou = true;
            const horaCompromisso = new Date(c.quando)
                .toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
            const ehDespertar = c.tipo === 'D';
            if ('Notification' in window && Notification.permission === 'granted') {
                try {
                    new Notification(ehDespertar
                        ? '⏰ Despertar às ' + horaCompromisso + ' — Agenda Redoma'
                        : '⏰ Compromisso às ' + horaCompromisso + ' — Agenda Redoma', {
                        body: c.texto || (ehDespertar
                            ? 'Hora de despertar.'
                            : 'Lembrete de 1h15 antes do compromisso.'),
                        icon: 'icon.png',
                        tag: c.id
                    });
                } catch (e) { /* ignore */ }
            }
            statusDespertar.textContent = ehDespertar
                ? '⏰ Despertar: ' + formatarQuando(c.quando) +
                    (c.texto ? ': ' + c.texto : '')
                : '⏰ Lembrete: compromisso ' + formatarQuando(c.quando) +
                    (c.texto ? ': ' + c.texto : '');
        }
    });
    if (mudou) {
        // Guarda só os avisos recentes para a lista não crescer sem fim.
        guardar(CHAVE_AVISADOS, JSON.stringify(jaAvisados.slice(-60)));
        compromissos = coletarCompromissos();
    }
}

/* ---------------- Relógio e virada do dia ---------------- */

function atualizarRelogio() {
    const relogio = document.getElementById('relogio');
    if (relogio) relogio.innerText = new Date().toLocaleTimeString('pt-BR');

    // Se estava na página de hoje e passou da meia-noite, vira a folha
    // sozinho — antes, anotar depois da meia-noite salvava no dia errado.
    if (seguindoHoje && obterChaveData(dataAtual) !== obterChaveData(new Date())) {
        dataAtual = new Date();
        carregarPagina(false);
        sincronizarDespertar();
    }
}

atualizarRelogio();
setInterval(atualizarRelogio, 1000);
setInterval(verificarAvisosWeb, 20000);

carregarPagina(false);
sincronizarDespertar();

// Exposto para testes automáticos (não muda o uso normal).
window.__redoma = {
    ANTECEDENCIA_MS: ANTECEDENCIA_MS,
    atualizarLetras: atualizarLetras,
    extrairHorarios: extrairHorarios,
    coletarCompromissos: coletarCompromissos,
    sincronizarDespertar: sincronizarDespertar,
    agendarVerificacaoWeb: agendarVerificacaoWeb,
    verificarAvisosWeb: verificarAvisosWeb,
    obterChaveData: obterChaveData,
    linhasVisuaisPorLinha: linhasVisuaisPorLinha,
    linhaDaPauta: linhaDaPauta,
    inicioDaLinha: inicioDaLinha
};

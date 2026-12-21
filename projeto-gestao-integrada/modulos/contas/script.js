let contas = carregarContas();
let idEmEdicao = null;

aplicarTema(temaAtual(), false);
atualizarInterface();

// Lê os lançamentos guardados sem quebrar a abertura se o dado
// estiver corrompido; mantém as mesmas chaves e o mesmo formato.
function carregarContas() {
    let lista = [];
    try {
        const lido = JSON.parse(localStorage.getItem('contas_comercio'));
        if (Array.isArray(lido)) lista = lido;
    } catch (e) { lista = []; }
    const ids = new Set();
    return lista.filter(c => c && typeof c === 'object').map(c => {
        let id = Number(c.id);
        if (!id || ids.has(id)) id = novoId(ids);
        ids.add(id);
        return {
            id,
            descricao: String(c.descricao || ''),
            valor: Number(c.valor) || 0,
            documento: String(c.documento || ''),
            mes: /^\d{4}-(0[1-9]|1[0-2])$/.test(c.mes || '') ? c.mes : '',
            tipo: c.tipo === 'pagar' ? 'pagar' : 'receber',
            // Marca da integração do Gestão Integrada (origem do
            // lançamento gerado), preservada para nunca duplicar.
            integracao: c.integracao || undefined,
            // Data completa do lançamento gerado (ex.: emissão do
            // cupom da venda), preservada junto aos dados.
            data: /^\d{4}-\d{2}-\d{2}$/.test(c.data || '') ? c.data : undefined
        };
    });
}

function novoId(idsExistentes) {
    const ids = idsExistentes || new Set(contas.map(c => c.id));
    let id = Date.now();
    while (ids.has(id)) id++;
    return id;
}

function esc(s) {
    return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// --- TEMA CLARO / ESCURO ---
// A escolha fica guardada em 'contaspagar_tema' junto aos dados
// (no PC, dentro do dados.json; no APK, na memória interna; no
// site, no navegador). Primeira abertura: tema claro.
function temaAtual() {
    try {
        return localStorage.getItem('contaspagar_tema') === 'escuro' ? 'escuro' : 'claro';
    } catch (e) { return 'claro'; }
}

function aplicarTema(tema, guardar) {
    const escuro = tema === 'escuro';
    document.documentElement.classList.toggle('tema-escuro', escuro);
    const btn = document.getElementById('btn-tema');
    if (btn) btn.setAttribute('aria-pressed', escuro ? 'true' : 'false');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', escuro ? '#0f1216' : '#0b2a5b');
    if (guardar) {
        try { localStorage.setItem('contaspagar_tema', escuro ? 'escuro' : 'claro'); } catch (e) {}
    }
}

function alternarTema() {
    aplicarTema(temaAtual() === 'escuro' ? 'claro' : 'escuro', true);
}

// Os botões Receber e Pagar já confirmam a operação: o tipo vem
// do botão clicado ('receber' ou 'pagar', gravado do mesmo jeito
// de sempre). Na edição, clicar num dos botões salva a correção
// já com aquele tipo, permitindo trocar o tipo do lançamento.
function adicionarConta(tipo) {
    const descricao = document.getElementById('descricao').value.trim();
    const valor = parseFloat(document.getElementById('valor').value);
    const documento = document.getElementById('documento').value.trim();
    const mes = document.getElementById('mes_referencia').value;
    tipo = tipo === 'pagar' ? 'pagar' : 'receber';

    if (!descricao || isNaN(valor) || valor <= 0) {
        alert("Preencha a descrição e o valor antes de clicar em Pagar ou Receber.");
        document.getElementById(!descricao ? 'descricao' : 'valor').focus();
        return;
    }
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) {
        alert("Informe o mês de referência.");
        document.getElementById('mes_referencia').focus();
        return;
    }

    if (idEmEdicao !== null) {
        const index = contas.findIndex(c => c.id === idEmEdicao);
        if (index === -1) {
            alert("Esse lançamento não existe mais. Ele pode ter sido excluído.");
            cancelarEdicao();
            atualizarInterface();
            return;
        }
        contas[index] = { ...contas[index], descricao, valor, documento, mes, tipo };
        idEmEdicao = null;
        document.getElementById('btn-cancelar-edicao').style.display = 'none';
    } else {
        contas.push({ id: novoId(), descricao, valor, documento, mes, tipo });
    }

    salvarESincronizar();
    limparFormulario();
}

function cancelarEdicao() {
    idEmEdicao = null;
    document.getElementById('btn-cancelar-edicao').style.display = 'none';
    limparFormulario();
}

// Destaca o botão do tipo atual do lançamento em edição (ou
// nenhum, fora da edição).
function destacarTipoAtual(tipo) {
    document.getElementById('btn-receber').classList.toggle('tipo-atual', tipo === 'receber');
    document.getElementById('btn-pagar').classList.toggle('tipo-atual', tipo === 'pagar');
}

function salvarESincronizar() {
    try {
        localStorage.setItem('contas_comercio', JSON.stringify(contas));
    } catch (e) {
        alert("Não foi possível guardar os lançamentos. Confira o espaço do aparelho e tente de novo.");
    }
    atualizarInterface();
}

function atualizarInterface() {
    const corpoTabela = document.getElementById('lista-corpo');
    const filtroMes = document.getElementById('filtro_mes').value;

    // Saldo Anterior é AUTOMÁTICO, não digitável: é o saldo final
    // acumulado de todos os meses anteriores ao mês filtrado (o
    // saldo de um mês vira o anterior do seguinte). Sem filtro,
    // começa do zero. Valores digitados na v1.0 e guardados em
    // 'saldos_anteriores_por_mes' são ignorados no cálculo (a chave
    // é preservada, sem apagar nada).
    const saldoAnterior = saldoAnteriorAutomatico(filtroMes);
    const campoSaldoAnterior = document.getElementById('saldo-anterior-manual');
    campoSaldoAnterior.value = formatCurrency(saldoAnterior);
    campoSaldoAnterior.readOnly = true;
    campoSaldoAnterior.disabled = true;

    corpoTabela.innerHTML = '';
    let receber = 0, pagar = 0;

    const contasFiltradas = (filtroMes ? contas.filter(c => c.mes === filtroMes) : contas.slice());
    contasFiltradas.sort((a, b) => a.mes.localeCompare(b.mes));

     contasFiltradas.forEach(conta => {
        const linha = document.createElement('tr');
        // Identifica a linha para a integração do Gestão Integrada
        // colocar o botão "Baixar/Pagar" nas notas de entrada.
        linha.dataset.contaId = conta.id;
        const classeCor = conta.tipo === 'receber' ? 'cor-receber' : 'cor-pagar';
        linha.innerHTML = `
            <td>${formatarMes(conta.mes)}</td>
            <td>${esc(conta.descricao)}</td>
            <td>${esc(conta.documento || '-')}</td>
            <td class="${classeCor}">${formatCurrency(conta.valor)}</td>
            <td>${conta.tipo === 'receber' ? 'Entrada' : 'Saída'}</td>
            <td class="no-print">
                <button class="btn-acao" title="Editar" onclick="prepararEdicao(${conta.id})">✏️</button>
                <button class="btn-acao" title="Excluir" onclick="excluirConta(${conta.id})">🗑️</button>
            </td>
        `;
        corpoTabela.appendChild(linha);
        if (conta.tipo === 'receber') receber += Number(conta.valor) || 0; else pagar += Number(conta.valor) || 0;
    });

    document.getElementById('total-receber').innerText = formatCurrency(receber);
    document.getElementById('total-pagar').innerText = formatCurrency(pagar);
    document.getElementById('saldo-total').innerText = formatCurrency((saldoAnterior || 0) + receber - pagar);
}

function limparFiltro() {
    document.getElementById('filtro_mes').value = '';
    atualizarInterface();
}

function formatarMes(mesAno) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mesAno || '')) return "";
    const [ano, mes] = mesAno.split('-');
    return `${mes}/${ano}`;
}

function excluirConta(id) {
    if (confirm("Deseja excluir?")) {
        contas = contas.filter(c => c.id !== id);
        if (idEmEdicao === id) cancelarEdicao();
        salvarESincronizar();
    }
}

function prepararEdicao(id) {
    const conta = contas.find(c => c.id === id);
    if (!conta) {
        alert("Esse lançamento não existe mais. Ele pode ter sido excluído.");
        atualizarInterface();
        return;
    }
    document.getElementById('descricao').value = conta.descricao;
    document.getElementById('valor').value = conta.valor;
    document.getElementById('documento').value = conta.documento;
    document.getElementById('mes_referencia').value = conta.mes;
    idEmEdicao = id;
    destacarTipoAtual(conta.tipo);
    document.getElementById('btn-cancelar-edicao').style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function limparFormulario() {
    document.getElementById('descricao').value = '';
    document.getElementById('valor').value = '';
    document.getElementById('documento').value = '';
    destacarTipoAtual(null);
}

// Relatório em PDF gerado no próprio aparelho (jsPDF embutido,
// funciona offline no site, no APK e no Windows — sem janela nova
// nem pop-up). Sai sempre no claro, mesmo com o tema escuro ligado,
// com os mesmos cartões e a mesma tabela de antes.
function imprimirRelatorio() {
    const filtroMes = document.getElementById('filtro_mes').value;
    const contasFiltradas = (filtroMes ? contas.filter(c => c.mes === filtroMes) : contas.slice())
        .sort((a, b) => a.mes.localeCompare(b.mes));

    // Saldo Anterior automático (mesma conta da tela)
    const saldoAnterior = saldoAnteriorAutomatico(filtroMes);
    const receber = contasFiltradas.filter(c => c.tipo === 'receber').reduce((soma, c) => soma + Number(c.valor || 0), 0);
    const pagar = contasFiltradas.filter(c => c.tipo === 'pagar').reduce((soma, c) => soma + Number(c.valor || 0), 0);
    const saldoPeriodo = (saldoAnterior || 0) + receber - pagar;

    if (!window.jspdf || !window.jspdf.jsPDF) {
        alert('Não foi possível gerar o PDF agora. Feche e abra o aplicativo e tente de novo.');
        return;
    }

    const doc = new window.jspdf.jsPDF();
    const largura = doc.internal.pageSize.getWidth();

    // Cartões de resumo (mesmas cores do padrão azul/cinza)
    const cartoes = [
        ['Saldo Anterior', saldoAnterior, [127, 140, 141]],
        ['Total a Receber', receber, [21, 101, 192]],
        ['Total a Pagar', pagar, [51, 51, 51]],
        ['Saldo do Período', saldoPeriodo, [11, 42, 91]]
    ];
    const margem = 14, espaco = 4;
    const largCartao = (largura - margem * 2 - espaco * 3) / 4;
    cartoes.forEach((cartao, i) => {
        const x = margem + i * (largCartao + espaco);
        doc.setFillColor(cartao[2][0], cartao[2][1], cartao[2][2]);
        doc.roundedRect(x, 14, largCartao, 20, 2, 2, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(9);
        doc.text(cartao[0], x + largCartao / 2, 21, { align: 'center' });
        doc.setFontSize(11);
        doc.setFont(undefined, 'bold');
        doc.text(formatCurrency(cartao[1]), x + largCartao / 2, 29, { align: 'center' });
        doc.setFont(undefined, 'normal');
    });

    doc.autoTable({
        startY: 40,
        head: [['Mês/Ref', 'Descrição', 'Doc/NF', 'Valor', 'Tipo']],
        body: contasFiltradas.map(conta => [
            formatarMes(conta.mes),
            conta.descricao,
            conta.documento || '-',
            formatCurrency(conta.valor),
            conta.tipo === 'receber' ? 'Entrada' : 'Saída'
        ]),
        styles: { fontSize: 10 },
        headStyles: { fillColor: [11, 42, 91], textColor: 255 },
        columnStyles: { 3: { halign: 'right' } }
    });

    const fimTabela = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 40) + 8;
    doc.setTextColor(102, 102, 102);
    doc.setFontSize(9);
    doc.text('Relatório gerado em: ' + new Date().toLocaleString('pt-BR'), margem, fimTabela);

    const nome = filtroMes
        ? 'relatorio-contas-' + filtroMes + '.pdf'
        : 'relatorio-contas-geral.pdf';
    baixarArquivo(doc.output('blob'), nome);
}

// Baixa um arquivo gerado (PDF ou backup). No Windows e no APK, a
// ponte do programa intercepta e salva de verdade (diálogo Salvar /
// pasta Downloads); no site, baixa pelo navegador.
function baixarArquivo(blob, nome) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => { try { URL.revokeObjectURL(a.href); } catch (e) {} }, 4000);
}

// --- BACKUP ---
function exportarBackup() {
    const backup = {
        app: 'Contas a Pagar',
        versao: '1.2',
        exportadoEm: new Date().toISOString(),
        contas: contas,
        saldosAnterioresPorMes: getManualSaldos(),
        tema: temaAtual()
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const hoje = new Date().toISOString().slice(0, 10);
    baixarArquivo(blob, 'contas-a-pagar-backup-' + hoje + '.json');
}

function importarBackup(arquivo) {
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = function () {
        let dados;
        try { dados = JSON.parse(leitor.result); } catch (e) {
            return alert("Esse arquivo não é um backup válido do Contas a Pagar.");
        }
        const lista = dados && (dados.contas || dados.contas_comercio);
        const saldos = dados && (dados.saldosAnterioresPorMes || dados.saldos_anteriores_por_mes);
        if (!Array.isArray(lista) ||
            !lista.every(c => c && typeof c === 'object' && 'descricao' in c && 'valor' in c) ||
            (saldos !== undefined && (typeof saldos !== 'object' || saldos === null || Array.isArray(saldos)))) {
            return alert("Esse arquivo não é um backup válido do Contas a Pagar.");
        }
        if (!confirm("Importar o backup vai SUBSTITUIR os lançamentos atuais.\n\nLançamentos no backup: " + lista.length + "\n\nContinuar?")) return;
        try {
            localStorage.setItem('contas_comercio', JSON.stringify(lista));
            if (saldos !== undefined) {
                localStorage.setItem('saldos_anteriores_por_mes', JSON.stringify(saldos));
            }
        } catch (e) {
            return alert("Não foi possível guardar o backup importado. Confira o espaço do aparelho e tente de novo.");
        }
        contas = carregarContas();
        cancelarEdicao();
        // Tema do backup só entra se vier válido; backup sem tema
        // mantém a preferência atual, sem apagar nada.
        if (dados.tema === 'escuro' || dados.tema === 'claro') {
            aplicarTema(dados.tema, true);
        }
        atualizarInterface();
        alert("Backup importado com sucesso!");
    };
    leitor.onerror = function () { alert("Não foi possível ler o arquivo de backup."); };
    leitor.readAsText(arquivo);
}

/* ----------------- Funções utilitárias ----------------- */

function formatCurrency(valor) {
    // Usa Intl para formato brasileiro com R$
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(valor) || 0);
}

function getManualSaldos() {
    try {
        return JSON.parse(localStorage.getItem('saldos_anteriores_por_mes')) || {};
    } catch (e) {
        return {};
    }
}

function getUniqueMonthsIncluding(mesExtra) {
    const set = new Set(contas.map(c => c.mes).filter(Boolean));
    if (mesExtra) set.add(mesExtra);
    // transforma em array e ordena (YYYY-MM lexicograficamente ordena corretamente)
    const arr = Array.from(set);
    arr.sort();
    return arr;
}

// Saldo Anterior automático de um mês: soma (receber − pagar) de
// todos os lançamentos dos meses anteriores a ele. Mês sem
// lançamentos, virada de ano e edição/exclusão em mês passado se
// refletem sozinhos, porque nada fica gravado — é sempre calculado
// dos lançamentos. Sem filtro (todos os meses), o anterior é zero.
function saldoAnteriorAutomatico(filtroMes) {
    if (!filtroMes) return 0;
    return contas
        .filter(c => c.mes && c.mes < filtroMes)
        .reduce((soma, c) => soma + (c.tipo === 'receber' ? Number(c.valor || 0) : -Number(c.valor || 0)), 0);
}

function computeSaldosPorMes(mesesArray) {
    // Retorna { '2026-01': { previousSaldo, periodSaldo }, ... }
    // sempre pela cadeia automática, sem valor manual.
    const result = {};
    for (const mes of mesesArray) {
        const previousSaldo = saldoAnteriorAutomatico(mes);
        const receber = contas.filter(c => c.mes === mes && c.tipo === 'receber').reduce((s, c) => s + Number(c.valor || 0), 0);
        const pagar = contas.filter(c => c.mes === mes && c.tipo === 'pagar').reduce((s, c) => s + Number(c.valor || 0), 0);
        result[mes] = { previousSaldo, periodSaldo: previousSaldo + receber - pagar };
    }
    return result;
}

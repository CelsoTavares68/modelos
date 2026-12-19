// Gestor Fiscal Pro — Simples Nacional & Fator R (versão 1.1)
// Fator R pela regra oficial: folha dos últimos 12 meses ÷ receita
// bruta (vendas) dos últimos 12 meses; 28% separa Anexo III de Anexo V.
// CHAVE ÚNICA PARA A BASE DE DADOS (a mesma do original: quem já usa
// o site continua com classes, notas e folha guardadas).
const NOME_DB = 'sistema_gestor_fiscal_br';
const CHAVE_TEMA = 'fiscal_tema';

let sequenciaId = 0;
function gerarId() {
    // Date.now() sozinho repete no mesmo milissegundo; a sequência evita.
    return Date.now() * 1000 + (sequenciaId++ % 1000);
}

const CLASSES_PADRAO = [
    { nome: "Anexo I (Comércio)", taxa: 4 },
    { nome: "Anexo II (Indústria)", taxa: 4.5 },
    { nome: "Anexo III (Serviços)", taxa: 6 },
    { nome: "Anexo V (Tecnologia)", taxa: 15.5 }
];

// --- MESES ("AAAA-MM") ---
function mesAtual() {
    const hoje = new Date();
    return hoje.getFullYear() + '-' + String(hoje.getMonth() + 1).padStart(2, '0');
}
function mesValido(mes) {
    return typeof mes === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(mes);
}
// Número absoluto do mês, para comparar e montar a janela de 12 meses.
function numeroMes(mes) {
    const partes = mes.split('-');
    return Number(partes[0]) * 12 + (Number(partes[1]) - 1);
}
function formatarMes(mes) {
    if (!mesValido(mes)) return '—';
    const partes = mes.split('-');
    return partes[1] + '/' + partes[0];
}
const NOMES_MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun',
    'jul', 'ago', 'set', 'out', 'nov', 'dez'];
function nomeMes(mes) {
    if (!mesValido(mes)) return '—';
    const partes = mes.split('-');
    return NOMES_MES[Number(partes[1]) - 1] + '/' + partes[0];
}
// Janela oficial do Fator R: os últimos 12 meses, incluindo o atual.
function dentroDos12Meses(mes) {
    if (!mesValido(mes)) return false;
    const diferenca = numeroMes(mesAtual()) - numeroMes(mes);
    return diferenca >= 0 && diferenca <= 11;
}

// Aviso discreto quando dados da v1.0 (sem mês) são migrados.
let avisoMigracao = '';

// Carrega os dados salvos ou inicia com os Anexos do Simples Nacional.
// Dado corrompido ou incompleto não quebra a abertura: completa o que
// faltar e descarta só o registro inválido.
// Migração da v1.0: nota sem mês conta como mês atual e a folha mensal
// antiga vira a folha do mês atual (campos novos opcionais: nota.mes e
// folhaPorMes; valorFolha continua guardado como espelho do mês atual).
function carregarDados() {
    avisoMigracao = '';
    let lido = null;
    try { lido = JSON.parse(localStorage.getItem(NOME_DB)); } catch (e) { lido = null; }
    if (!lido || typeof lido !== 'object' || Array.isArray(lido)) {
        return { classes: CLASSES_PADRAO.slice(), notas: [], valorFolha: 0, folhaPorMes: {} };
    }
    const classes = Array.isArray(lido.classes)
        ? lido.classes.filter(c => c && typeof c.nome === 'string' && isFinite(Number(c.taxa)))
            .map(c => ({ nome: c.nome, taxa: Number(c.taxa) }))
        : CLASSES_PADRAO.slice();
    const notas = Array.isArray(lido.notas)
        ? lido.notas.filter(n => n && (n.tipo === 'SAIDA' || n.tipo === 'ENTRADA') &&
            isFinite(Number(n.valorBase)) && isFinite(Number(n.valorImposto)) && isFinite(Number(n.totalFinal)))
            .map(n => {
                if (!mesValido(n.mes)) {
                    avisoMigracao = 'Notas antigas sem mês foram contadas no mês atual (' +
                        formatarMes(mesAtual()) + '). Lance as próximas com o mês certo para o Fator R de 12 meses ficar exato.';
                }
                return {
                    id: n.id !== undefined ? n.id : gerarId(),
                    tipo: n.tipo,
                    entidade: String(n.entidade || ''),
                    valorBase: Number(n.valorBase),
                    valorImposto: Number(n.valorImposto),
                    totalFinal: Number(n.totalFinal),
                    classe: String(n.classe || 'Isento'),
                    mes: mesValido(n.mes) ? n.mes : mesAtual(),
                    integracao: n.integracao || undefined
                };
            })
        : [];
    const folha = Number(lido.valorFolha);
    const valorFolha = isFinite(folha) && folha > 0 ? folha : 0;
    const folhaPorMes = {};
    if (lido.folhaPorMes && typeof lido.folhaPorMes === 'object' && !Array.isArray(lido.folhaPorMes)) {
        Object.keys(lido.folhaPorMes).forEach(mes => {
            const valor = Number(lido.folhaPorMes[mes]);
            if (mesValido(mes) && isFinite(valor) && valor > 0) folhaPorMes[mes] = valor;
        });
    }
    if (Object.keys(folhaPorMes).length === 0 && valorFolha > 0) {
        // Folha antiga da v1.0 (um valor só) vira a folha do mês atual.
        folhaPorMes[mesAtual()] = valorFolha;
        if (!avisoMigracao) {
            avisoMigracao = 'A folha antiga foi guardada como folha do mês atual (' +
                formatarMes(mesAtual()) + '). Lance a folha de cada mês para o Fator R de 12 meses ficar exato.';
        }
    }
    return { classes, notas, valorFolha, folhaPorMes };
}

let dados = carregarDados();
// Grava a migração já na primeira abertura, para o mês atribuído às
// notas/folha antigas não mudar se o app ficar meses sem salvar nada.
if (avisoMigracao) {
    try { localStorage.setItem(NOME_DB, JSON.stringify(dados)); } catch (e) {}
}

// --- TEMA CLARO/ESCURO (botão flutuante, igual ao do Dashboard) ---
function temaAtual() {
    try { return localStorage.getItem(CHAVE_TEMA) === 'escuro' ? 'escuro' : 'claro'; }
    catch (e) { return 'claro'; }
}
function aplicarTema(tema, guardar) {
    const escuro = tema === 'escuro';
    document.documentElement.classList.toggle('tema-escuro', escuro);
    const btn = document.getElementById('btn-tema');
    if (btn) btn.setAttribute('aria-pressed', escuro ? 'true' : 'false');
    if (guardar) {
        try { localStorage.setItem(CHAVE_TEMA, escuro ? 'escuro' : 'claro'); } catch (e) {}
    }
}
function alternarTema() {
    aplicarTema(temaAtual() === 'escuro' ? 'claro' : 'escuro', true);
}
aplicarTema(temaAtual(), false);

// --- FUNÇÕES DE PERSISTÊNCIA E INTERFACE ---
function salvar() {
    try {
        localStorage.setItem(NOME_DB, JSON.stringify(dados));
    } catch (e) {
        alert("Não foi possível guardar os dados. Confira o espaço do aparelho e tente de novo.");
    }
    atualizarInterface();
}

function alternarSecao(idAlvo) {
    document.getElementById(idAlvo).classList.toggle('secao-oculta');
}

const formatar = (v) => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

function escaparHTML(texto) {
    return String(texto).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

// --- LÓGICA DO FATOR R (regra oficial: últimos 12 meses) ---
function salvarFolha() {
    const campoMes = document.getElementById('mesFolha');
    const campo = document.getElementById('valorFolha');
    const mes = campoMes.value || mesAtual();
    if (!mesValido(mes)) {
        alert("Informe o mês da folha.");
        campoMes.focus();
        return;
    }
    const bruto = campo.value.trim();
    const valor = bruto === '' ? 0 : parseFloat(bruto);
    if (!isFinite(valor) || valor < 0) {
        alert("Informe um valor de folha válido, maior ou igual a zero.");
        campo.focus();
        return;
    }
    if (!dados.folhaPorMes) dados.folhaPorMes = {};
    if (valor > 0) dados.folhaPorMes[mes] = valor;
    else delete dados.folhaPorMes[mes];
    // Espelho para compatibilidade com a v1.0/backup antigo.
    dados.valorFolha = dados.folhaPorMes[mesAtual()] || 0;
    salvar();
    alert("Folha de " + formatarMes(mes) + " atualizada com sucesso!");
}

// Toque num mês da lista: preenche o formulário para conferir/corrigir.
function corrigirFolha(mes) {
    document.getElementById('mesFolha').value = mes;
    document.getElementById('valorFolha').value =
        (dados.folhaPorMes && dados.folhaPorMes[mes]) || '';
    document.getElementById('valorFolha').focus();
}

function apagarFolha(mes) {
    if (!dados.folhaPorMes || !dados.folhaPorMes[mes]) return;
    if (confirm("Deseja apagar a folha de " + formatarMes(mes) + "?")) {
        delete dados.folhaPorMes[mes];
        dados.valorFolha = dados.folhaPorMes[mesAtual()] || 0;
        salvar();
    }
}

// Acumulados da janela oficial: folha e receita bruta (base das vendas)
// dos últimos 12 meses, incluindo o mês atual. Empresa com menos de
// 12 meses usa o acumulado do período que existir.
function acumuladosFatorR() {
    let folha12 = 0, receita12 = 0;
    const folhaPorMes = dados.folhaPorMes || {};
    Object.keys(folhaPorMes).forEach(mes => {
        if (dentroDos12Meses(mes)) folha12 += Number(folhaPorMes[mes]) || 0;
    });
    dados.notas.forEach(n => {
        if (n.tipo === 'SAIDA' && dentroDos12Meses(n.mes)) receita12 += n.valorBase;
    });
    return { folha12, receita12 };
}

function calcularDicaFatorR() {
    const { folha12, receita12 } = acumuladosFatorR();

    if (receita12 === 0) {
        return "Fator R: sem receita nos últimos 12 meses — lance vendas para calcular";
    }

    const relacao = (folha12 / receita12) * 100;

    // Regra: Se Folha/Receita (12 meses) >= 28%, usa Anexo III (6%),
    // senão Anexo V (15,5%)
    if (relacao >= 28) {
        return `Fator R: ${relacao.toFixed(1)}% (Use Anexo III - Economia detectada!)`;
    } else {
        return `Fator R: ${relacao.toFixed(1)}% (Atenção: Use Anexo V ou aumente o Pró-labore)`;
    }
}

function detalheFatorR() {
    const { folha12, receita12 } = acumuladosFatorR();
    return `Últimos 12 meses — Folha: ${formatar(folha12)} · Receita: ${formatar(receita12)}`;
}

// --- PROCESSAMENTO DE NOTAS ---
function processarNota(e, tipo) {
    e.preventDefault();
    const campoEntidade = document.getElementById(tipo === 'SAIDA' ? 'clienteSaida' : 'fornecedorEntrada');
    const campoValor = document.getElementById(tipo === 'SAIDA' ? 'valorSaida' : 'valorEntrada');
    const campoMes = document.getElementById(tipo === 'SAIDA' ? 'mesSaida' : 'mesEntrada');
    const entidade = campoEntidade.value.trim();
    const valorInput = parseFloat(campoValor.value);
    const mes = (campoMes && campoMes.value) || mesAtual();

    if (!entidade) {
        alert(tipo === 'SAIDA' ? "Informe o cliente." : "Informe o fornecedor.");
        campoEntidade.focus();
        return;
    }
    if (!isFinite(valorInput) || valorInput <= 0) {
        alert("Informe um valor maior que zero.");
        campoValor.focus();
        return;
    }
    if (!mesValido(mes)) {
        alert(tipo === 'SAIDA' ? "Informe o mês da venda." : "Informe o mês da compra.");
        if (campoMes) campoMes.focus();
        return;
    }

    // Captura múltiplos impostos (Checkboxes)
    const containerID = tipo === 'SAIDA' ? 'checkImpostosSaida' : 'checkImpostosEntrada';
    const checkboxes = document.querySelectorAll(`#${containerID} input:checked`);

    let taxaTotal = 0;
    let nomesImpostos = [];

    checkboxes.forEach(cb => {
        const classe = dados.classes[Number(cb.value)];
        if (!classe) return;
        taxaTotal += classe.taxa;
        nomesImpostos.push(classe.nome);
    });

    const valorImposto = valorInput * (taxaTotal / 100);
    const totalFinal = tipo === 'SAIDA' ? valorInput + valorImposto : valorInput;
    const valorBase = tipo === 'SAIDA' ? valorInput : valorInput - valorImposto;

    dados.notas.push({
        id: gerarId(),
        tipo,
        entidade,
        valorBase,
        valorImposto,
        totalFinal,
        classe: nomesImpostos.length > 0 ? nomesImpostos.join(' + ') : 'Isento',
        mes
    });

    e.target.reset();
    salvar();
}

// --- ATUALIZAÇÃO GERAL DA TELA ---
function atualizarInterface() {
    let totalR = 0, totalP = 0, totalI = 0;

    dados.notas.forEach(n => {
        if (n.tipo === 'SAIDA') { totalR += n.totalFinal; totalI += n.valorImposto; }
        else { totalP += n.totalFinal; }
    });

    // Dashboard
    document.getElementById('dashRecebido').innerText = formatar(totalR);
    document.getElementById('dashPago').innerText = formatar(totalP);
    document.getElementById('dashImposto').innerText = formatar(totalI);
    document.getElementById('dashSaldo').innerText = formatar(totalR - totalP);

    // Barra e Dica de Fator R
    const percCarga = totalR > 0 ? (totalI / totalR) * 100 : 0;
    document.getElementById('barraImposto').style.width = Math.min(percCarga, 100) + "%";
    document.getElementById('percentualImposto').innerHTML =
        `Carga: ${percCarga.toFixed(1)}% | <strong>${escaparHTML(calcularDicaFatorR())}</strong>`;
    document.getElementById('detalheFatorR').innerText = detalheFatorR();
    const aviso = document.getElementById('avisoMigracao');
    aviso.innerText = avisoMigracao;
    aviso.style.display = avisoMigracao ? '' : 'none';

    // Renderizar Checkboxes de Impostos (mantendo as marcações atuais;
    // clicar no nome do imposto também marca, pelo label ligado ao campo)
    const renderChecks = (containerID, prefixo) => {
        const marcados = new Set(
            Array.from(document.querySelectorAll(`#${containerID} input:checked`))
                .map(cb => Number(cb.value)));
        return dados.classes.map((c, i) => `
            <div class="check-item">
                <input type="checkbox" value="${i}" id="${prefixo}${i}"${marcados.has(i) ? ' checked' : ''}>
                <label for="${prefixo}${i}">${escaparHTML(c.nome)} (${c.taxa}%)</label>
            </div>
        `).join('');
    };
    document.getElementById('checkImpostosSaida').innerHTML = renderChecks('checkImpostosSaida', 'taxSaida');
    document.getElementById('checkImpostosEntrada').innerHTML = renderChecks('checkImpostosEntrada', 'taxEntrada');

    // Lista de Classes e Tabela
    document.getElementById('listaClasses').innerHTML = dados.classes.map((c, i) =>
        `<li>${escaparHTML(c.nome)}: ${c.taxa}%<button type="button" class="btn-excluir-classe" ` +
        `onclick="apagarClasse(${i})" title="Excluir esta classe">✕</button></li>`).join('');
    // Campos de mês já preenchidos com o mês atual (dá para trocar
    // para lançar nota/folha de mês passado).
    ['mesSaida', 'mesEntrada', 'mesFolha'].forEach(id => {
        const campo = document.getElementById(id);
        if (campo && !campo.value) campo.value = mesAtual();
    });
    const mesFolhaSel = document.getElementById('mesFolha').value || mesAtual();
    document.getElementById('valorFolha').value =
        (dados.folhaPorMes && dados.folhaPorMes[mesFolhaSel]) || '';

    // Folha guardada mês a mês, do mais recente para o mais antigo.
    const mesesFolha = Object.keys(dados.folhaPorMes || {}).sort().reverse();
    document.getElementById('listaFolha').innerHTML = mesesFolha.length === 0
        ? '<li><small>Nenhuma folha lançada ainda.</small></li>'
        : mesesFolha.map(mes =>
            `<li><button type="button" class="mes-folha" onclick="corrigirFolha('${mes}')" ` +
            `title="Toque para corrigir">${nomeMes(mes)}: ${formatar(dados.folhaPorMes[mes])}</button>` +
            `<button type="button" class="btn-excluir-classe" onclick="apagarFolha('${mes}')" ` +
            `title="Apagar a folha deste mês">✕</button></li>`).join('');

    document.getElementById('corpoTabela').innerHTML = dados.notas.map(n => `
        <tr>
            <td class="tag-${n.tipo.toLowerCase()}">${n.tipo}</td>
            <td>${formatarMes(n.mes)}</td>
            <td>${escaparHTML(n.entidade)} <br><small>${escaparHTML(n.classe)}</small></td>
            <td>${formatar(n.valorBase)}</td>
            <td>${formatar(n.valorImposto)}</td>
            <td><strong>${formatar(n.totalFinal)}</strong></td>
            <td><button class="btn-apagar-nota" onclick="apagarNota(${JSON.stringify(n.id)})">X</button></td>
        </tr>
    `).join('');
}

// Eventos de Submissão
document.getElementById('formClasse').addEventListener('submit', (e) => {
    e.preventDefault();
    const campoNome = document.getElementById('nomeClasse');
    const campoTaxa = document.getElementById('taxaClasse');
    const nome = campoNome.value.trim();
    const taxa = parseFloat(campoTaxa.value);
    if (!nome) {
        alert("Informe o nome do anexo/imposto.");
        campoNome.focus();
        return;
    }
    if (!isFinite(taxa) || taxa < 0 || taxa > 100) {
        alert("Informe uma alíquota entre 0 e 100%.");
        campoTaxa.focus();
        return;
    }
    if (dados.classes.some(c => c.nome.trim().toLowerCase() === nome.toLowerCase())) {
        alert("Já existe uma classe com esse nome.");
        campoNome.focus();
        return;
    }
    dados.classes.push({ nome, taxa });
    e.target.reset();
    salvar();
});

// Trocar o mês da folha mostra o valor já guardado naquele mês.
document.getElementById('mesFolha').addEventListener('change', (e) => {
    document.getElementById('valorFolha').value =
        (dados.folhaPorMes && dados.folhaPorMes[e.target.value]) || '';
});

document.getElementById('formEmissao').addEventListener('submit', (e) => processarNota(e, 'SAIDA'));
document.getElementById('formEntrada').addEventListener('submit', (e) => processarNota(e, 'ENTRADA'));

function apagarNota(id) {
    if (confirm("Deseja apagar este registro?")) {
        dados.notas = dados.notas.filter(n => n.id !== id);
        salvar();
    }
}

function apagarClasse(indice) {
    const classe = dados.classes[indice];
    if (!classe) return;
    if (confirm(`Deseja excluir a classe "${classe.nome}"?\n\nAs notas já lançadas não mudam.`)) {
        dados.classes.splice(indice, 1);
        salvar();
    }
}

// --- PDF (gerado no próprio aparelho, offline; sempre no claro) ---
function baixarArquivo(blob, nome) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => { try { URL.revokeObjectURL(a.href); } catch (e) {} }, 4000);
}

document.getElementById('btnPDF').addEventListener('click', () => {
    if (!window.jspdf || !window.jspdf.jsPDF) {
        alert('Não foi possível gerar o PDF agora. Feche e abra o aplicativo e tente de novo.');
        return;
    }
    let totalR = 0, totalP = 0, totalI = 0;
    dados.notas.forEach(n => {
        if (n.tipo === 'SAIDA') { totalR += n.totalFinal; totalI += n.valorImposto; }
        else { totalP += n.totalFinal; }
    });

    const doc = new window.jspdf.jsPDF();
    doc.setFillColor(11, 42, 91);
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 24, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont(undefined, 'bold');
    doc.text("Relatório Fiscal Consolidado", 14, 15);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(10);
    doc.text("Gestor Fiscal Pro", 14, 21);

    doc.setTextColor(40, 40, 40);
    doc.setFontSize(11);
    doc.text(`Total Recebido: ${formatar(totalR)}`, 14, 33);
    doc.text(`Total Pago: ${formatar(totalP)}`, 14, 40);
    doc.text(`Impostos (A Pagar): ${formatar(totalI)}`, 105, 33);
    doc.text(`Saldo Líquido: ${formatar(totalR - totalP)}`, 105, 40);
    doc.setFontSize(10);
    doc.text(calcularDicaFatorR(), 14, 47);
    doc.text(detalheFatorR(), 14, 53);

    doc.autoTable({
        startY: 59,
        head: [['Tipo', 'Mês', 'Entidade', 'Base', 'Imposto', 'Total']],
        body: dados.notas.map(n => [
            n.tipo,
            formatarMes(n.mes),
            `${n.entidade}\n${n.classe}`,
            formatar(n.valorBase),
            formatar(n.valorImposto),
            formatar(n.totalFinal)
        ]),
        styles: { fontSize: 10 },
        headStyles: { fillColor: [11, 42, 91], textColor: 255 },
        columnStyles: { 3: { halign: 'right' }, 4: { halign: 'right' }, 5: { halign: 'right' } }
    });

    const fimTabela = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 59) + 8;
    doc.setTextColor(102, 102, 102);
    doc.setFontSize(9);
    doc.text('Relatório gerado em: ' + new Date().toLocaleString('pt-BR'), 14, fimTabela);

    baixarArquivo(doc.output('blob'), "relatorio_fiscal.pdf");
});

// --- BACKUP ---
function exportarBackup() {
    const backup = {
        app: 'Gestor Fiscal Pro',
        versao: '1.1',
        exportadoEm: new Date().toISOString(),
        dados: dados,
        tema: temaAtual()
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const hoje = new Date().toISOString().slice(0, 10);
    baixarArquivo(blob, 'gestor-fiscal-backup-' + hoje + '.json');
}

function importarBackup(arquivo) {
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = function () {
        let lido;
        try { lido = JSON.parse(leitor.result); } catch (e) {
            return alert("Esse arquivo não é um backup válido do Gestor Fiscal Pro.");
        }
        const bruto = lido && (lido.dados || lido);
        if (!bruto || typeof bruto !== 'object' ||
            !Array.isArray(bruto.classes) || !Array.isArray(bruto.notas)) {
            return alert("Esse arquivo não é um backup válido do Gestor Fiscal Pro.");
        }
        if (!confirm("Importar o backup vai SUBSTITUIR as classes, as notas e a folha atuais.\n\n" +
            "Notas no backup: " + bruto.notas.length + "\n\nContinuar?")) return;
        try {
            localStorage.setItem(NOME_DB, JSON.stringify(bruto));
        } catch (e) {
            return alert("Não foi possível guardar o backup importado. Confira o espaço do aparelho e tente de novo.");
        }
        dados = carregarDados();
        // Grava já migrado (backup antigo sem mês/folhaPorMes).
        try { localStorage.setItem(NOME_DB, JSON.stringify(dados)); } catch (e) {}
        if (lido.tema === 'escuro' || lido.tema === 'claro') {
            aplicarTema(lido.tema, true);
        }
        atualizarInterface();
        alert("Backup importado com sucesso!");
    };
    leitor.onerror = function () { alert("Não foi possível ler o arquivo de backup."); };
    leitor.readAsText(arquivo);
}

document.addEventListener('DOMContentLoaded', () => {
    aplicarTema(temaAtual(), false);
    atualizarInterface();
});
atualizarInterface();

// Site instalável/offline (só no endereço publicado; no programa e no
// APK os arquivos já estão dentro do aparelho).
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
}

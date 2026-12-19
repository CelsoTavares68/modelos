class ContaContabil {
    constructor(id, code, name, tipo, redutora) {
        this.id = id || Date.now().toString() + Math.random().toString(36).substr(2, 5);
        this.code = code;
        this.name = name;
        this.tipo = tipo;
        // Conta redutora (ex.: (-) Depreciação Acumulada): natureza
        // contrária à do grupo, subtrai no Balanço.
        this.redutora = !!redutora || /^\(\-\)/.test(String(name || '').trim());
    }

    get natureza() {
        // Natureza Devedora: 1 (Ativo) e 4 (Despesas)
        // Natureza Credora: 2 (Passivo/PL) e 3 (Receitas)
        // Redutora inverte a natureza do grupo.
        const prefixo = this.code.split('.')[0];
        let nat = (prefixo === '1' || prefixo === '4') ? 'DEVEDORA' : 'CREDORA';
        if (this.redutora) nat = (nat === 'DEVEDORA') ? 'CREDORA' : 'DEVEDORA';
        return nat;
    }

    // Conta analítica (4 níveis, ex.: 1.01.01.001) é a que recebe lançamento.
    get analitica() { return this.code.split('.').length === 4; }
}

class GerenciadorContabil {
    constructor() {
        this.contas = [];
        this.lancamentos = [];
        this.pessoas = [];
        this.abaAtual = 'diario';
        this.carregarDados();
    }

    carregarDados() {
        // Plano de contas: os 42 registros originais (códigos intactos)
        // + pacote essencial de contas novas da versão 1.0.
        const contasPadrao = [
            // 1. ATIVO (Natureza Devedora)
            { id: 'c1', code: '1', name: 'ATIVO', tipo: 'A' },
            { id: 'c2', code: '1.01', name: 'ATIVO CIRCULANTE', tipo: 'A' },
            { id: 'c3', code: '1.01.01', name: 'Disponibilidades', tipo: 'A' },
            { id: 'c4', code: '1.01.01.001', name: 'Caixa Geral', tipo: 'A' },
            { id: 'c5', code: '1.01.01.002', name: 'Bancos Conta Movimento', tipo: 'A' },
            { id: 'c43', code: '1.01.01.003', name: 'Aplicações Financeiras', tipo: 'A' },
            { id: 'c6', code: '1.01.02', name: 'Contas a Receber', tipo: 'A' },
            { id: 'c7', code: '1.01.02.001', name: 'Clientes Nacionais', tipo: 'A' },
            { id: 'c44', code: '1.01.02.002', name: 'Cartões de Crédito a Receber', tipo: 'A' },
            { id: 'c45', code: '1.01.02.003', name: 'Adiantamentos a Fornecedores', tipo: 'A' },
            { id: 'c46', code: '1.01.02.004', name: 'Impostos a Recuperar', tipo: 'A' },
            { id: 'c8', code: '1.01.03', name: 'Estoques', tipo: 'A' },
            { id: 'c9', code: '1.01.03.001', name: 'Mercadorias para Revenda', tipo: 'A' },
            { id: 'c47', code: '1.01.04', name: 'Despesas Antecipadas', tipo: 'A' },
            { id: 'c48', code: '1.01.04.001', name: 'Seguros a Apropriar', tipo: 'A' },
            { id: 'c10', code: '1.02', name: 'ATIVO NÃO CIRCULANTE', tipo: 'A' },
            { id: 'c11', code: '1.02.01', name: 'Imobilizado', tipo: 'A' },
            { id: 'c12', code: '1.02.01.001', name: 'Máquinas e Equipamentos', tipo: 'A' },
            { id: 'c13', code: '1.02.01.002', name: 'Móveis e Utensílios', tipo: 'A' },
            { id: 'c14', code: '1.02.01.003', name: 'Veículos', tipo: 'A' },
            { id: 'c49', code: '1.02.01.004', name: 'Imóveis', tipo: 'A' },
            { id: 'c50', code: '1.02.01.005', name: 'Computadores e Periféricos', tipo: 'A' },
            { id: 'c51', code: '1.02.01.006', name: 'Instalações', tipo: 'A' },
            { id: 'c52', code: '1.02.01.007', name: '(-) Depreciação Acumulada', tipo: 'A', redutora: true },
            { id: 'c53', code: '1.02.02', name: 'Intangível', tipo: 'A' },
            { id: 'c54', code: '1.02.02.001', name: 'Software e Licenças', tipo: 'A' },
            { id: 'c55', code: '1.02.02.002', name: '(-) Amortização Acumulada', tipo: 'A', redutora: true },

            // 2. PASSIVO E PATRIMÔNIO LÍQUIDO (Natureza Credora)
            { id: 'c15', code: '2', name: 'PASSIVO E PATRIMÔNIO LÍQUIDO', tipo: 'P' },
            { id: 'c16', code: '2.01', name: 'PASSIVO CIRCULANTE', tipo: 'P' },
            { id: 'c17', code: '2.01.01', name: 'Obrigações Comerciais', tipo: 'P' },
            { id: 'c18', code: '2.01.01.001', name: 'Fornecedores Nacionais', tipo: 'P' },
            { id: 'c19', code: '2.01.02', name: 'Obrigações Trabalhistas', tipo: 'P' },
            { id: 'c20', code: '2.01.02.001', name: 'Salários a Pagar', tipo: 'P' },
            { id: 'c21', code: '2.01.02.002', name: 'FGTS/INSS a Recolher', tipo: 'P' },
            { id: 'c56', code: '2.01.02.003', name: 'Férias a Pagar', tipo: 'P' },
            { id: 'c57', code: '2.01.02.004', name: '13º Salário a Pagar', tipo: 'P' },
            { id: 'c58', code: '2.01.02.005', name: 'Pró-Labore a Pagar', tipo: 'P' },
            { id: 'c22', code: '2.01.03', name: 'Obrigações Tributárias', tipo: 'P' },
            { id: 'c23', code: '2.01.03.001', name: 'Simples Nacional a Recolher', tipo: 'P' },
            { id: 'c59', code: '2.01.04', name: 'Empréstimos e Financiamentos', tipo: 'P' },
            { id: 'c60', code: '2.01.04.001', name: 'Empréstimos Bancários', tipo: 'P' },
            { id: 'c61', code: '2.01.05', name: 'Outras Obrigações', tipo: 'P' },
            { id: 'c62', code: '2.01.05.001', name: 'Adiantamentos de Clientes', tipo: 'P' },
            { id: 'c63', code: '2.01.05.002', name: 'Contas a Pagar', tipo: 'P' },
            { id: 'c64', code: '2.02', name: 'PASSIVO NÃO CIRCULANTE', tipo: 'P' },
            { id: 'c65', code: '2.02.01', name: 'Empréstimos a Longo Prazo', tipo: 'P' },
            { id: 'c66', code: '2.02.01.001', name: 'Empréstimos Bancários LP', tipo: 'P' },
            { id: 'c24', code: '2.03', name: 'PATRIMÔNIO LÍQUIDO', tipo: 'PL' },
            { id: 'c25', code: '2.03.01', name: 'Capital Realizado', tipo: 'PL' },
            { id: 'c26', code: '2.03.01.001', name: 'Capital Social', tipo: 'PL' },
            { id: 'c67', code: '2.03.01.002', name: '(-) Capital a Integralizar', tipo: 'PL', redutora: true },
            { id: 'c27', code: '2.03.02', name: 'Reservas e Lucros', tipo: 'PL' },
            { id: 'c28', code: '2.03.02.001', name: 'Lucros ou Prejuízos Acumulados', tipo: 'PL' },
            { id: 'c68', code: '2.03.02.002', name: 'Reserva Legal', tipo: 'PL' },
            { id: 'c69', code: '2.03.02.003', name: 'Reservas de Lucros', tipo: 'PL' },

            // 3. RECEITAS (Natureza Credora)
            { id: 'c29', code: '3', name: 'RECEITAS', tipo: 'R' },
            { id: 'c30', code: '3.01', name: 'RECEITA BRUTA', tipo: 'R' },
            { id: 'c70', code: '3.01.01', name: 'Receitas de Vendas e Serviços', tipo: 'R' },
            { id: 'c31', code: '3.01.01.001', name: 'Venda de Mercadorias', tipo: 'R' },
            { id: 'c32', code: '3.01.01.002', name: 'Prestação de Serviços', tipo: 'R' },
            { id: 'c33', code: '3.02', name: 'DEDUÇÕES DA RECEITA', tipo: 'R' },
            { id: 'c71', code: '3.02.01', name: 'Deduções', tipo: 'R' },
            { id: 'c34', code: '3.02.01.001', name: 'Impostos sobre Vendas (Simples Nacional)', tipo: 'R' },
            { id: 'c72', code: '3.02.01.002', name: 'Devoluções de Vendas', tipo: 'R' },
            { id: 'c73', code: '3.02.01.003', name: 'Descontos Incondicionais', tipo: 'R' },
            { id: 'c74', code: '3.03', name: 'OUTRAS RECEITAS', tipo: 'R' },
            { id: 'c75', code: '3.03.01', name: 'Receitas Financeiras e Outras', tipo: 'R' },
            { id: 'c76', code: '3.03.01.001', name: 'Juros e Rendimentos Financeiros', tipo: 'R' },
            { id: 'c77', code: '3.03.01.002', name: 'Descontos Obtidos', tipo: 'R' },
            { id: 'c78', code: '3.03.01.003', name: 'Outras Receitas', tipo: 'R' },

            // 4. DESPESAS E CUSTOS (Natureza Devedora)
            { id: 'c35', code: '4', name: 'DESPESAS E CUSTOS', tipo: 'D' },
            { id: 'c36', code: '4.01', name: 'CUSTOS DAS VENDAS', tipo: 'D' },
            { id: 'c79', code: '4.01.01', name: 'Custo das Vendas e Serviços', tipo: 'D' },
            { id: 'c37', code: '4.01.01.001', name: 'Custo das Mercadorias Vendidas (CMV)', tipo: 'D' },
            { id: 'c80', code: '4.01.01.002', name: 'Custo dos Serviços Prestados', tipo: 'D' },
            { id: 'c38', code: '4.02', name: 'DESPESAS OPERACIONAIS', tipo: 'D' },
            { id: 'c81', code: '4.02.01', name: 'Despesas Administrativas', tipo: 'D' },
            { id: 'c39', code: '4.02.01.001', name: 'Pró-Labore', tipo: 'D' },
            { id: 'c40', code: '4.02.01.002', name: 'Aluguéis e Taxas', tipo: 'D' },
            { id: 'c41', code: '4.02.01.003', name: 'Energia, Água e Telefone', tipo: 'D' },
            { id: 'c42', code: '4.02.01.004', name: 'Material de Escritório', tipo: 'D' },
            { id: 'c82', code: '4.02.01.005', name: 'Salários e Encargos', tipo: 'D' },
            { id: 'c83', code: '4.02.01.006', name: 'Férias e 13º Salário', tipo: 'D' },
            { id: 'c84', code: '4.02.01.007', name: 'Honorários Contábeis', tipo: 'D' },
            { id: 'c85', code: '4.02.01.008', name: 'Seguros', tipo: 'D' },
            { id: 'c86', code: '4.02.01.009', name: 'Manutenção e Reparos', tipo: 'D' },
            { id: 'c87', code: '4.02.01.010', name: 'Combustíveis e Lubrificantes', tipo: 'D' },
            { id: 'c88', code: '4.02.01.011', name: 'Depreciação', tipo: 'D' },
            { id: 'c89', code: '4.02.01.012', name: 'Amortização', tipo: 'D' },
            { id: 'c90', code: '4.02.01.013', name: 'Impostos e Taxas', tipo: 'D' },
            { id: 'c91', code: '4.02.02', name: 'Despesas Comerciais', tipo: 'D' },
            { id: 'c92', code: '4.02.02.001', name: 'Publicidade e Propaganda', tipo: 'D' },
            { id: 'c93', code: '4.02.02.002', name: 'Comissões sobre Vendas', tipo: 'D' },
            { id: 'c94', code: '4.02.02.003', name: 'Fretes sobre Vendas', tipo: 'D' },
            { id: 'c95', code: '4.02.03', name: 'Despesas Financeiras', tipo: 'D' },
            { id: 'c96', code: '4.02.03.001', name: 'Juros e Encargos Financeiros', tipo: 'D' },
            { id: 'c97', code: '4.02.03.002', name: 'Tarifas Bancárias', tipo: 'D' },
            { id: 'c98', code: '4.02.03.003', name: 'Descontos Concedidos', tipo: 'D' }
        ];

        let salvas = null;
        try { salvas = JSON.parse(localStorage.getItem('contas_v3')); } catch (e) { salvas = null; }
        const jaMesclou = localStorage.getItem('erp_contabil_pacote_contas_v1') === '1';

        if (salvas && salvas.length > 0) {
            this.contas = salvas.map(c => new ContaContabil(c.id, c.code, c.name, c.tipo, c.redutora));
            if (!jaMesclou) {
                // Mesclagem única: acrescenta as contas novas do pacote
                // essencial às já salvas, sem apagar contas personalizadas
                // nem lançamentos. Conta que o usuário excluiu depois não
                // volta, porque a mesclagem só acontece uma vez.
                const codigos = new Set(this.contas.map(c => c.code));
                const ids = new Set(this.contas.map(c => c.id));
                contasPadrao.forEach(p => {
                    if (!codigos.has(p.code)) {
                        let id = p.id;
                        if (ids.has(id)) id = 'c' + Date.now().toString() + Math.random().toString(36).substr(2, 5);
                        this.contas.push(new ContaContabil(id, p.code, p.name, p.tipo, p.redutora));
                        codigos.add(p.code); ids.add(id);
                    }
                });
                localStorage.setItem('erp_contabil_pacote_contas_v1', '1');
                this.salvarContas();
            }
        } else {
            this.contas = contasPadrao.map(c => new ContaContabil(c.id, c.code, c.name, c.tipo, c.redutora));
            localStorage.setItem('erp_contabil_pacote_contas_v1', '1');
        }

        try { this.lancamentos = JSON.parse(localStorage.getItem('lanc_v3')) || []; }
        catch (e) { this.lancamentos = []; }
        // Cada lançamento ganha identidade própria, para editar/excluir
        // pegarem o lançamento certo mesmo com filtro de período.
        let mudou = false;
        this.lancamentos.forEach((l, i) => {
            if (!l.id) { l.id = 'l' + Date.now().toString() + i + Math.random().toString(36).substr(2, 5); mudou = true; }
        });
        if (mudou) this.salvarLancamentos();

        // Clientes e fornecedores do Livro Conta Corrente (v1.1),
        // em chave própria, sem mudar contas_v3/lanc_v3.
        try {
            const pessoas = JSON.parse(localStorage.getItem('pessoas_v1'));
            this.pessoas = Array.isArray(pessoas)
                ? pessoas.filter(p => p && p.id && p.nome).map(p => ({
                    id: String(p.id),
                    nome: String(p.nome),
                    documento: String(p.documento || ''),
                    telefone: String(p.telefone || ''),
                    tipo: ['cliente', 'fornecedor', 'ambos'].includes(p.tipo) ? p.tipo : 'cliente'
                }))
                : [];
        } catch (e) { this.pessoas = []; }
    }

    salvarContas() { localStorage.setItem('contas_v3', JSON.stringify(this.contas)); }
    salvarLancamentos() { localStorage.setItem('lanc_v3', JSON.stringify(this.lancamentos)); }
    salvarPessoas() { localStorage.setItem('pessoas_v1', JSON.stringify(this.pessoas)); }
    pessoaPorId(id) { return this.pessoas.find(p => p.id === id); }

    // Saldo com sinal: débito soma, crédito subtrai (em centavos).
    calcularSaldoConta(id, filtrados) {
        return filtrados.reduce((acc, l) => {
            if (l.d === id) return acc + l.valor;
            if (l.c === id) return acc - l.valor;
            return acc;
        }, 0);
    }

    contaPorId(id) { return this.contas.find(c => c.id === id); }

    contasAnaliticas() {
        return this.contas.filter(c => c.analitica)
            .sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' }));
    }

    // Resultado (receitas - deduções - despesas) de um conjunto de
    // lançamentos, em centavos. Dedução (3.02) reduz a receita.
    calcularResultado(lancamentos) {
        let receitas = 0, deducoes = 0, despesas = 0;
        this.contas.forEach(c => {
            if (!c.analitica) return;
            const s = this.calcularSaldoConta(c.id, lancamentos);
            if (c.tipo === 'R' && c.code.startsWith('3.02')) deducoes += s;
            else if (c.tipo === 'R') receitas += -s;
            else if (c.tipo === 'D') despesas += s;
        });
        return { receitas, deducoes, despesas, resultado: receitas - deducoes - despesas };
    }
}

const ERP = new GerenciadorContabil();

// Contas que pedem cliente/fornecedor no lançamento (Livro Conta
// Corrente). Cartões de Crédito a Receber fica fora de propósito:
// quem deve é a operadora do cartão, não o cliente da venda.
const CONTAS_PESSOA = {
    '1.01.02.001': 'cliente',    // Clientes Nacionais
    '2.01.05.001': 'cliente',    // Adiantamentos de Clientes
    '2.01.01.001': 'fornecedor', // Fornecedores Nacionais
    '1.01.02.003': 'fornecedor', // Adiantamentos a Fornecedores
    '2.01.05.002': 'fornecedor'  // Contas a Pagar
};

function tipoPessoaDaConta(conta) {
    return conta ? (CONTAS_PESSOA[conta.code] || null) : null;
}

function pessoasDoTipo(tipo) {
    return ERP.pessoas
        .filter(p => p.tipo === tipo || p.tipo === 'ambos')
        .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

function rotuloPessoa(p) {
    const extra = [p.documento, p.telefone].filter(Boolean).join(' · ');
    return p.nome + (extra ? ' (' + extra + ')' : '');
}

function rotuloTipoPessoa(tipo) {
    return tipo === 'ambos' ? 'Cliente e fornecedor'
        : tipo === 'fornecedor' ? 'Fornecedor' : 'Cliente';
}

// --- TEMA CLARO / ESCURO ---
// A escolha fica guardada em 'erp_tema' junto aos dados (no PC,
// dentro do dados.json; no APK, na memória interna; no site, no
// navegador). Primeira abertura: tema claro, como sempre foi.
function temaAtual() {
    try {
        return localStorage.getItem('erp_tema') === 'escuro' ? 'escuro' : 'claro';
    } catch (e) { return 'claro'; }
}

function aplicarTema(tema, guardar) {
    const escuro = tema === 'escuro';
    document.documentElement.classList.toggle('tema-escuro', escuro);
    const btn = document.getElementById('btn-tema');
    if (btn) {
        btn.setAttribute('aria-pressed', escuro ? 'true' : 'false');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', escuro ? '#0f1216' : '#0b2a5b');
    if (guardar) {
        try { localStorage.setItem('erp_tema', escuro ? 'escuro' : 'claro'); } catch (e) {}
    }
}

function alternarTema() {
    aplicarTema(temaAtual() === 'escuro' ? 'claro' : 'escuro', true);
}

// --- INICIALIZAÇÃO ---
function init() {
    aplicarTema(temaAtual(), false);
    atualizarSelects();
    document.getElementById('filtro-ini').value = '2026-01-01';
    document.getElementById('filtro-fim').value = '2026-12-31';
    document.getElementById('f-data').valueAsDate = new Date();
    renderizar();
}

const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

function rotuloConta(c) {
    return `${c.code} - ${c.name} (${c.natureza === 'DEVEDORA' ? 'D' : 'C'})`;
}

function atualizarSelects() {
    const sorted = ERP.contas.slice()
        .sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' }));

    // Só contas analíticas recebem lançamento (grupo não lança).
    const options = ERP.contasAnaliticas()
        .map(c => `<option value="${c.id}">${esc(rotuloConta(c))}</option>`).join('');

    ['f-conta-d', 'f-conta-c', 'filtro-conta-razao'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            const atual = el.value;
            el.innerHTML = options;
            if (atual && ERP.contaPorId(atual) && ERP.contaPorId(atual).analitica) el.value = atual;
        }
    });

    const lista = document.getElementById('gestao-contas-lista');
    if (lista) {
        lista.innerHTML = sorted.map(c => `
            <div style="display:flex; justify-content:space-between; padding:5px; border-bottom:1px solid #eee; font-size:12px;">
                <span style="${c.analitica ? '' : 'font-weight:bold;'}"><b>${esc(c.code)}</b> - ${esc(c.name)} <small>(${c.natureza === 'DEVEDORA' ? 'D' : 'C'}${c.redutora ? ', redutora' : ''})</small></span>
                <div>
                    <button class="btn-acao" onclick="editarConta('${c.id}')">✏️</button>
                    <button class="btn-acao" onclick="excluirConta('${c.id}')">🗑️</button>
                </div>
            </div>
        `).join('');
    }

    // Clientes e fornecedores cadastrados.
    const listaPessoas = document.getElementById('gestao-pessoas-lista');
    if (listaPessoas) {
        listaPessoas.innerHTML = ERP.pessoas.length === 0
            ? '<div style="font-size:12px; color:#555;">Nenhum cliente ou fornecedor cadastrado ainda.</div>'
            : ERP.pessoas.slice()
                .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
                .map(p => `
            <div style="display:flex; justify-content:space-between; padding:5px; border-bottom:1px solid #eee; font-size:12px;">
                <span><b>${esc(p.nome)}</b> <small>(${esc(rotuloTipoPessoa(p.tipo))}${p.documento ? ' · ' + esc(p.documento) : ''}${p.telefone ? ' · ' + esc(p.telefone) : ''})</small></span>
                <div>
                    <button class="btn-acao" onclick="editarPessoa('${p.id}')">✏️</button>
                    <button class="btn-acao" onclick="excluirPessoa('${p.id}')">🗑️</button>
                </div>
            </div>
        `).join('');
    }

    // Filtro da aba Conta Corrente: todos, uma pessoa ou sem identificação.
    const filtroCC = document.getElementById('filtro-pessoa-cc');
    if (filtroCC) {
        const atual = filtroCC.value || 'todos';
        filtroCC.innerHTML = '<option value="todos">Todos (clientes e fornecedores)</option>' +
            ERP.pessoas.slice()
                .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
                .map(p => `<option value="${esc(p.id)}">${esc(rotuloPessoa(p))} — ${esc(rotuloTipoPessoa(p.tipo))}</option>`).join('') +
            '<option value="sem">Sem identificação</option>';
        filtroCC.value = [...filtroCC.options].some(o => o.value === atual) ? atual : 'todos';
    }

    atualizarCamposPessoaLancamento();
}

// Mostra o campo de cliente/fornecedor quando a conta de débito ou
// de crédito é conta de pessoa, com as pessoas daquele tipo.
function atualizarCamposPessoaLancamento() {
    let algum = false;
    ['d', 'c'].forEach(lado => {
        const conta = ERP.contaPorId(document.getElementById('f-conta-' + lado)?.value);
        const tipo = tipoPessoaDaConta(conta);
        const wrap = document.getElementById('pessoa-' + lado + '-wrap');
        const select = document.getElementById('f-pessoa-' + lado);
        if (!wrap || !select) return;
        if (!tipo) { wrap.style.display = 'none'; select.value = ''; return; }
        algum = true;
        wrap.style.display = 'flex';
        document.getElementById('pessoa-' + lado + '-rotulo').textContent =
            (tipo === 'cliente' ? 'CLIENTE' : 'FORNECEDOR') + ':';
        const atual = select.value;
        select.innerHTML =
            `<option value="">— escolher ${tipo === 'cliente' ? 'o cliente' : 'o fornecedor'} —</option>` +
            pessoasDoTipo(tipo).map(p => `<option value="${esc(p.id)}">${esc(rotuloPessoa(p))}</option>`).join('') +
            '<option value="__sem__">Sem identificação</option>';
        select.value = [...select.options].some(o => o.value === atual) ? atual : '';
    });
    const row = document.getElementById('pessoa-row');
    if (row) row.style.display = algum ? 'flex' : 'none';
}

// Busca por código exato, começo do código ou parte do nome.
function buscarPorCodigo(tipo) {
    const termo = document.getElementById(`cod-${tipo}`).value.trim().toLowerCase();
    if (!termo) return;
    const analiticas = ERP.contasAnaliticas();
    const conta = analiticas.find(c => c.code === termo)
        || analiticas.find(c => c.code.toLowerCase().startsWith(termo))
        || analiticas.find(c => c.name.toLowerCase().includes(termo));
    if (conta) {
        document.getElementById(`f-conta-${tipo}`).value = conta.id;
        atualizarCamposPessoaLancamento();
    }
}

function sincronizarCodigo(tipo) {
    const id = document.getElementById(`f-conta-${tipo}`).value;
    const conta = ERP.contaPorId(id);
    if (conta) document.getElementById(`cod-${tipo}`).value = conta.code;
    atualizarCamposPessoaLancamento();
}

function codigoCoerente(codigo, tipo) {
    if (tipo === 'A') return codigo.startsWith('1');
    if (tipo === 'P') return codigo.startsWith('2') && !codigo.startsWith('2.03');
    if (tipo === 'PL') return codigo.startsWith('2.03');
    if (tipo === 'R') return codigo.startsWith('3');
    if (tipo === 'D') return codigo.startsWith('4');
    return false;
}

function cadastrarConta() {
    const n = document.getElementById('nc-nome'), c = document.getElementById('nc-cod'), t = document.getElementById('nc-tipo');
    const codigo = c.value.trim(), nome = n.value.trim();
    if (!codigo) { alert("Informe o código da conta!"); c.focus(); return; }
    if (!nome) { alert("Informe o nome da conta!"); n.focus(); return; }
    if (!/^\d+(\.\d+)*$/.test(codigo)) {
        alert("Código inválido! Use números separados por ponto, como 1.01.01.001.");
        c.focus(); return;
    }
    if (ERP.contas.some(x => x.code === codigo)) {
        alert("Já existe uma conta com o código " + codigo + "!");
        c.focus(); return;
    }
    if (!codigoCoerente(codigo, t.value)) {
        alert("O código " + codigo + " não combina com o tipo escolhido!\nAtivo começa com 1, Passivo com 2, Patrimônio Líquido com 2.03, Receita com 3 e Despesa com 4.");
        c.focus(); return;
    }
    ERP.contas.push(new ContaContabil(null, codigo, nome, t.value));
    ERP.salvarContas();
    n.value = ''; c.value = ''; t.selectedIndex = 0;
    atualizarSelects();
    renderizar();
}

function editarConta(id) {
    const c = ERP.contaPorId(id);
    if (!c) return;
    const novo = prompt("Novo nome:", c.name);
    if (novo && novo.trim()) {
        c.name = novo.trim();
        c.redutora = /^\(\-\)/.test(c.name);
        ERP.salvarContas(); atualizarSelects(); renderizar();
    }
}

function excluirConta(id) {
    if (ERP.lancamentos.some(l => l.d === id || l.c === id)) return alert("Conta em uso!");
    if (confirm("Excluir?")) { ERP.contas = ERP.contas.filter(x => x.id !== id); ERP.salvarContas(); atualizarSelects(); renderizar(); }
}

// --- CLIENTES E FORNECEDORES (CONTA CORRENTE) ---
function cadastrarPessoa() {
    const nomeEl = document.getElementById('np-nome');
    const nome = nomeEl.value.trim();
    const documento = document.getElementById('np-documento').value.trim();
    const telefone = document.getElementById('np-telefone').value.trim();
    const tipo = document.getElementById('np-tipo').value;
    const editId = document.getElementById('np-edit-id').value;
    if (!nome) { alert("Informe o nome do cliente/fornecedor!"); nomeEl.focus(); return; }
    if (editId) {
        const p = ERP.pessoaPorId(editId);
        if (!p) return alert("Cliente/fornecedor não encontrado!");
        p.nome = nome; p.documento = documento; p.telefone = telefone; p.tipo = tipo;
    } else {
        ERP.pessoas.push({
            id: 'p' + Date.now().toString() + Math.random().toString(36).substr(2, 5),
            nome, documento, telefone, tipo
        });
    }
    ERP.salvarPessoas();
    cancelarEdicaoPessoa();
    atualizarSelects();
    renderizar();
}

function editarPessoa(id) {
    const p = ERP.pessoaPorId(id);
    if (!p) return;
    document.getElementById('np-nome').value = p.nome;
    document.getElementById('np-documento').value = p.documento || '';
    document.getElementById('np-telefone').value = p.telefone || '';
    document.getElementById('np-tipo').value = p.tipo;
    document.getElementById('np-edit-id').value = p.id;
    const btn = document.getElementById('btn-salvar-pessoa');
    btn.textContent = '📝 Atualizar';
    btn.style.background = 'var(--secundaria)';
    document.getElementById('btn-cancelar-pessoa').style.display = '';
    document.getElementById('np-nome').focus();
}

function cancelarEdicaoPessoa() {
    document.getElementById('np-nome').value = '';
    document.getElementById('np-documento').value = '';
    document.getElementById('np-telefone').value = '';
    document.getElementById('np-tipo').selectedIndex = 0;
    document.getElementById('np-edit-id').value = '';
    const btn = document.getElementById('btn-salvar-pessoa');
    btn.textContent = '+ Cadastrar';
    btn.style.background = 'var(--primaria)';
    document.getElementById('btn-cancelar-pessoa').style.display = 'none';
}

function excluirPessoa(id) {
    const p = ERP.pessoaPorId(id);
    if (!p) return;
    if (ERP.lancamentos.some(l => l.pessoaD === id || l.pessoaC === id)) {
        return alert(p.nome + " tem lançamento ligado e não pode ser excluído.\n\nSe foi cadastro errado, edite os lançamentos dele primeiro trocando a pessoa.");
    }
    if (confirm("Excluir " + p.nome + " do cadastro?")) {
        ERP.pessoas = ERP.pessoas.filter(x => x.id !== id);
        ERP.salvarPessoas();
        cancelarEdicaoPessoa();
        atualizarSelects();
        renderizar();
    }
}

function carregarParaEdicao(id) {
    const l = ERP.lancamentos.find(x => x.id === id);
    if (!l) return alert("Lançamento não encontrado!");
    document.getElementById('f-data').value = l.data;
    document.getElementById('f-desc').value = l.desc;
    document.getElementById('f-conta-d').value = l.d;
    document.getElementById('f-conta-c').value = l.c;
    document.getElementById('f-valor').value = (l.valor / 100);
    document.getElementById('f-edit-id').value = l.id;
    sincronizarCodigo('d'); sincronizarCodigo('c');
    // Pessoa ligada a cada lado (lançamento antigo: sem identificação).
    atualizarCamposPessoaLancamento();
    if (tipoPessoaDaConta(ERP.contaPorId(l.d)))
        document.getElementById('f-pessoa-d').value = l.pessoaD || '__sem__';
    if (tipoPessoaDaConta(ERP.contaPorId(l.c)))
        document.getElementById('f-pessoa-c').value = l.pessoaC || '__sem__';
    const btn = document.getElementById('btn-salvar-lanc');
    btn.innerHTML = "📝 Atualizar";
    btn.style.background = "var(--secundaria)";
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function salvarLancamento() {
    const data = document.getElementById('f-data').value;
    const desc = document.getElementById('f-desc').value.trim();
    const d = document.getElementById('f-conta-d').value, c = document.getElementById('f-conta-c').value;
    const v = parseFloat(document.getElementById('f-valor').value);
    const editId = document.getElementById('f-edit-id').value;

    if (!data) { alert("Informe a data do lançamento!"); document.getElementById('f-data').focus(); return; }
    if (!desc) { alert("Informe o histórico da operação!"); document.getElementById('f-desc').focus(); return; }
    if (isNaN(v) || v <= 0) { alert("Informe um valor maior que zero!"); document.getElementById('f-valor').focus(); return; }
    const contaD = ERP.contaPorId(d), contaC = ERP.contaPorId(c);
    if (!contaD || !contaD.analitica) { alert("Escolha a conta de débito (conta analítica)!"); document.getElementById('f-conta-d').focus(); return; }
    if (!contaC || !contaC.analitica) { alert("Escolha a conta de crédito (conta analítica)!"); document.getElementById('f-conta-c').focus(); return; }
    if (d === c) { alert("A conta de débito e a de crédito não podem ser a mesma!"); document.getElementById('f-conta-c').focus(); return; }

    // Conta de cliente/fornecedor pede a pessoa (ou "Sem identificação").
    const pessoas = {};
    for (const [lado, conta] of [['d', contaD], ['c', contaC]]) {
        const tipo = tipoPessoaDaConta(conta);
        if (!tipo) { pessoas[lado] = null; continue; }
        const escolha = document.getElementById('f-pessoa-' + lado).value;
        if (!escolha) {
            alert("Escolha " + (tipo === 'cliente' ? 'o cliente' : 'o fornecedor') +
                " deste lançamento, ou marque \"Sem identificação\"!");
            document.getElementById('f-pessoa-' + lado).focus();
            return;
        }
        pessoas[lado] = (escolha === '__sem__') ? null : escolha;
    }

    const obj = { id: editId || ('l' + Date.now().toString() + Math.random().toString(36).substr(2, 5)), data, desc, d, c, valor: Math.round(v * 100), pessoaD: pessoas.d, pessoaC: pessoas.c };
    if (editId) {
        const anterior = ERP.lancamentos.find(x => x.id === editId);
        if (anterior && anterior.integracao) obj.integracao = anterior.integracao;
    }

    if (editId) {
        const i = ERP.lancamentos.findIndex(x => x.id === editId);
        if (i === -1) return alert("Lançamento não encontrado!");
        ERP.lancamentos[i] = obj;
        document.getElementById('f-edit-id').value = "";
        const btn = document.getElementById('btn-salvar-lanc');
        btn.innerHTML = "💾 Salvar";
        btn.style.background = "var(--primaria)";
    } else {
        ERP.lancamentos.push(obj);
    }

    ERP.salvarLancamentos();
    document.getElementById('f-desc').value = ''; document.getElementById('f-valor').value = '';
    document.getElementById('cod-d').value = ''; document.getElementById('cod-c').value = '';
    atualizarCamposPessoaLancamento();
    document.getElementById('f-pessoa-d').value = '';
    document.getElementById('f-pessoa-c').value = '';
    renderizar();
}

function excluirLancamento(id) {
    const l = ERP.lancamentos.find(x => x.id === id);
    if (!l) return alert("Lançamento não encontrado!");
    if (confirm("Excluir este lançamento?\n" + l.data + " - " + l.desc + " - " + fmt(l.valor))) {
        ERP.lancamentos = ERP.lancamentos.filter(x => x.id !== id);
        ERP.salvarLancamentos();
        renderizar();
    }
}

function setAba(aba) {
    ERP.abaAtual = aba;
    document.querySelectorAll('.btn-tab').forEach(b => b.classList.toggle('active', b.id === 't-' + aba));
    document.getElementById('filtro-conta-razao').style.display = (aba === 'razao' ? 'inline-block' : 'none');
    document.getElementById('filtro-pessoa-cc').style.display = (aba === 'contacorrente' ? 'inline-block' : 'none');
    renderizar();
}

const fmt = v => (v / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Nomes das pessoas ligadas ao lançamento, para Diário e Razão.
function textoPessoasLanc(l) {
    const partes = [];
    const pd = l.pessoaD && ERP.pessoaPorId(l.pessoaD);
    const pc = l.pessoaC && ERP.pessoaPorId(l.pessoaC);
    if (pd) partes.push('Cliente/Fornecedor (débito): ' + pd.nome);
    if (pc && pc !== pd) partes.push('Cliente/Fornecedor (crédito): ' + pc.nome);
    return partes.length ? '<br><small>' + esc(partes.join(' · ')) + '</small>' : '';
}

// --- LIVRO CONTA CORRENTE ---
// Movimento de uma pessoa (ou sem identificação, pessoaId = null) num
// tipo (cliente/fornecedor). Saldo do cliente: débito - crédito nas
// contas de cliente (positivo = a receber; negativo = adiantado).
// Saldo do fornecedor: crédito - débito nas contas de fornecedor
// (positivo = a pagar; negativo = adiantado).
function movimentoContaCorrente(pessoaId, tipo, ini, fim) {
    const ordenados = ERP.lancamentos.slice()
        .sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : 0);
    let saldoInicial = 0;
    const itens = [];
    ordenados.forEach(l => {
        let debito = 0, credito = 0;
        const contas = [];
        [['d', l.d, l.pessoaD], ['c', l.c, l.pessoaC]].forEach(([lado, contaId, pessoa]) => {
            const conta = ERP.contaPorId(contaId);
            if (!conta || tipoPessoaDaConta(conta) !== tipo) return;
            if ((pessoa || null) !== pessoaId) return;
            if (lado === 'd') debito += l.valor; else credito += l.valor;
            contas.push(conta.code + ' - ' + conta.name);
        });
        if (debito === 0 && credito === 0) return;
        const delta = tipo === 'cliente' ? debito - credito : credito - debito;
        if (l.data < ini) saldoInicial += delta;
        else if (l.data <= fim) itens.push({ l, debito, credito, contas, delta });
    });
    let saldo = saldoInicial;
    itens.forEach(it => { saldo += it.delta; it.saldo = saldo; });
    return { saldoInicial, itens, saldoFinal: saldo };
}

function tabelaMovimentoCC(mov, tipo) {
    const rotuloSaldo = tipo === 'cliente' ? 'Saldo (a receber)' : 'Saldo (a pagar)';
    let html = `<table><thead><tr><th>Data</th><th>Histórico</th><th>Conta</th><th class="valor">Débito</th><th class="valor">Crédito</th><th class="valor">${rotuloSaldo}</th></tr></thead><tbody>`;
    html += `<tr style="background:#f0f0f0"><td colspan="5"><b>Saldo inicial do período</b></td><td class="valor">${fmt(mov.saldoInicial)}</td></tr>`;
    if (mov.itens.length === 0) {
        html += `<tr><td colspan="6" class="cc-vazio">Nenhum movimento no período.</td></tr>`;
    }
    mov.itens.forEach(it => {
        html += `<tr><td>${esc(it.l.data)}</td><td>${esc(it.l.desc)}</td><td>${esc(it.contas.join(' / '))}</td>` +
            `<td class="valor">${it.debito ? fmt(it.debito) : ''}</td>` +
            `<td class="valor">${it.credito ? fmt(it.credito) : ''}</td>` +
            `<td class="valor">${fmt(it.saldo)}</td></tr>`;
    });
    html += `<tr style="background:#e8f0fa; font-weight:bold;"><td colspan="5">Saldo final</td><td class="valor">${fmt(mov.saldoFinal)}</td></tr>`;
    return html + '</tbody></table>';
}

function blocoPessoaCC(pessoa, tipo, ini, fim) {
    const mov = movimentoContaCorrente(pessoa ? pessoa.id : null, tipo, ini, fim);
    const titulo = pessoa
        ? esc(pessoa.nome) + ' — ' + (tipo === 'cliente' ? 'Cliente' : 'Fornecedor')
        : 'Sem identificação — ' + (tipo === 'cliente' ? 'contas de cliente' : 'contas de fornecedor');
    const nota = tipo === 'cliente'
        ? 'Saldo positivo = a receber do cliente; negativo = cliente adiantou.'
        : 'Saldo positivo = a pagar ao fornecedor; negativo = adiantamos ao fornecedor.';
    return `<h3 class="cc-titulo">${titulo}</h3><p class="cc-subtitulo">${nota}</p>` +
        tabelaMovimentoCC(mov, tipo);
}

// Conferência: em cada conta de pessoa, soma das pessoas + sem
// identificação tem que bater com o saldo da conta (Razão/Balancete).
function tabelaConferenciaCC(ini, fim) {
    let html = '<h3 class="cc-titulo">Conferência com o saldo das contas</h3>' +
        '<p class="cc-subtitulo">Saldo acumulado até a data final do período, na natureza de cada conta. ' +
        'A soma das pessoas mais o sem identificação tem que ser igual ao saldo da conta.</p>' +
        '<table><thead><tr><th>Conta</th><th class="valor">Saldo inicial</th><th class="valor">Movimento no período</th>' +
        '<th class="valor">Saldo final da conta</th><th class="valor">Pessoas + sem identificação</th><th>Confere</th></tr></thead><tbody>';
    Object.keys(CONTAS_PESSOA).sort().forEach(codigo => {
        const conta = ERP.contas.find(c => c.code === codigo);
        if (!conta) return;
        const sinal = conta.natureza === 'DEVEDORA' ? 1 : -1;
        let inicial = 0, movimento = 0, pessoas = 0, sem = 0;
        ERP.lancamentos.forEach(l => {
            [['d', l.d, l.pessoaD, 1], ['c', l.c, l.pessoaC, -1]].forEach(([lado, contaId, pessoa, s]) => {
                if (contaId !== conta.id || l.data > fim) return;
                const v = sinal * s * l.valor;
                if (l.data < ini) inicial += v; else movimento += v;
                if (pessoa && ERP.pessoaPorId(pessoa)) pessoas += v; else sem += v;
            });
        });
        const final = inicial + movimento;
        html += `<tr><td>${esc(conta.code)} - ${esc(conta.name)}</td>` +
            `<td class="valor">${fmt(inicial)}</td><td class="valor">${fmt(movimento)}</td>` +
            `<td class="valor">${fmt(final)}</td><td class="valor">${fmt(pessoas + sem)}</td>` +
            `<td>${final === pessoas + sem ? '✓' : 'DIFERENÇA'}</td></tr>`;
    });
    return html + '</tbody></table>';
}

function renderizarContaCorrente(ini, fim) {
    const escolha = document.getElementById('filtro-pessoa-cc')?.value || 'todos';
    let html = '';

    if (escolha === 'todos') {
        // Resumo por pessoa + totais, com saldo até a data final.
        let totalReceber = 0, totalPagar = 0;
        const linhas = ERP.pessoas.slice()
            .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
            .map(p => {
                const receber = (p.tipo === 'cliente' || p.tipo === 'ambos')
                    ? movimentoContaCorrente(p.id, 'cliente', ini, fim).saldoFinal : null;
                const pagar = (p.tipo === 'fornecedor' || p.tipo === 'ambos')
                    ? movimentoContaCorrente(p.id, 'fornecedor', ini, fim).saldoFinal : null;
                if (receber !== null) totalReceber += receber;
                if (pagar !== null) totalPagar += pagar;
                return `<tr><td>${esc(p.nome)}</td><td>${esc(rotuloTipoPessoa(p.tipo))}</td>` +
                    `<td class="valor">${receber === null ? '' : fmt(receber)}</td>` +
                    `<td class="valor">${pagar === null ? '' : fmt(pagar)}</td></tr>`;
            }).join('');
        html += '<h3 class="cc-titulo">Livro Conta Corrente — resumo por cliente e fornecedor</h3>' +
            '<p class="cc-subtitulo">Saldos até a data final do período. A receber negativo = cliente adiantou; a pagar negativo = adiantamos ao fornecedor.</p>' +
            '<table><thead><tr><th>Nome</th><th>Tipo</th><th class="valor">A receber (cliente)</th><th class="valor">A pagar (fornecedor)</th></tr></thead><tbody>' +
            (linhas || '<tr><td colspan="4" class="cc-vazio">Nenhum cliente ou fornecedor cadastrado. Cadastre em “Clientes e Fornecedores” acima.</td></tr>') +
            `<tr style="background:#e8f0fa; font-weight:bold;"><td colspan="2">TOTAL</td><td class="valor">${fmt(totalReceber)}</td><td class="valor">${fmt(totalPagar)}</td></tr>` +
            '</tbody></table>';
        html += tabelaConferenciaCC(ini, fim);
        // Movimento de todo mundo, agrupado por pessoa.
        ERP.pessoas.slice()
            .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
            .forEach(p => {
                if (p.tipo === 'cliente' || p.tipo === 'ambos') html += blocoPessoaCC(p, 'cliente', ini, fim);
                if (p.tipo === 'fornecedor' || p.tipo === 'ambos') html += blocoPessoaCC(p, 'fornecedor', ini, fim);
            });
        html += blocoPessoaCC(null, 'cliente', ini, fim);
        html += blocoPessoaCC(null, 'fornecedor', ini, fim);
        return html;
    }

    if (escolha === 'sem') {
        html += '<h3 class="cc-titulo">Livro Conta Corrente — sem identificação</h3>' +
            '<p class="cc-subtitulo">Lançamentos em conta de cliente/fornecedor sem pessoa escolhida (inclusive os antigos).</p>';
        html += blocoPessoaCC(null, 'cliente', ini, fim);
        html += blocoPessoaCC(null, 'fornecedor', ini, fim);
        html += tabelaConferenciaCC(ini, fim);
        return html;
    }

    const pessoa = ERP.pessoaPorId(escolha);
    if (!pessoa) return '<p class="cc-vazio">Cliente/fornecedor não encontrado.</p>';
    html += `<h3 class="cc-titulo">Livro Conta Corrente — ${esc(rotuloPessoa(pessoa))}</h3>` +
        `<p class="cc-subtitulo">${esc(rotuloTipoPessoa(pessoa.tipo))}</p>`;
    if (pessoa.tipo === 'cliente' || pessoa.tipo === 'ambos') html += blocoPessoaCC(pessoa, 'cliente', ini, fim);
    if (pessoa.tipo === 'fornecedor' || pessoa.tipo === 'ambos') html += blocoPessoaCC(pessoa, 'fornecedor', ini, fim);
    html += tabelaConferenciaCC(ini, fim);
    return html;
}

function renderizar() {
    const ini = document.getElementById('filtro-ini').value, fim = document.getElementById('filtro-fim').value;
    if (ERP.abaAtual === 'contacorrente') {
        document.getElementById('tabela-render').innerHTML = renderizarContaCorrente(ini, fim);
        return;
    }
    const filtrados = ERP.lancamentos.filter(l => l.data >= ini && l.data <= fim);
    const container = document.getElementById('tabela-render');
    let html = `<table>`;

    if (ERP.abaAtual === 'diario') {
        html += `<thead><tr><th>Data</th><th>Histórico (D/C)</th><th class="valor">Débito</th><th class="valor">Crédito</th><th>Ações</th></tr></thead><tbody>`;
        filtrados.forEach(l => {
            const cD = ERP.contaPorId(l.d)?.name, cC = ERP.contaPorId(l.c)?.name;
            html += `<tr><td>${esc(l.data)}</td><td><b>${esc(cD)}</b><br><i>a ${esc(cC)}</i><br><small>${esc(l.desc)}</small>${textoPessoasLanc(l)}</td><td class="valor">${fmt(l.valor)}</td><td class="valor">${fmt(l.valor)}</td>
            <td><button class="btn-acao" onclick="carregarParaEdicao('${l.id}')">✏️</button><button class="btn-acao" onclick="excluirLancamento('${l.id}')">🗑️</button></td></tr>`;
        });
    }
    else if (ERP.abaAtual === 'dre') {
        // Deduções (3.02: impostos sobre vendas, devoluções, descontos)
        // REDUZEM a receita — não somam como receita.
        const receitas = ERP.contasAnaliticas().filter(c => c.tipo === 'R' && !c.code.startsWith('3.02'));
        const deducoes = ERP.contasAnaliticas().filter(c => c.tipo === 'R' && c.code.startsWith('3.02'));
        const despesas = ERP.contasAnaliticas().filter(c => c.tipo === 'D');
        let totalR = 0, totalDed = 0, totalD = 0;
        html += `<thead><tr><th>DRE - Estrutura da Associação</th><th class="valor">Valor</th></tr></thead><tbody>`;
        html += `<tr style="background:#e8f0fa"><td><b>(+) RECEITAS</b></td><td></td></tr>`;
        receitas.forEach(c => {
            const s = -ERP.calcularSaldoConta(c.id, filtrados); totalR += s;
            if (s !== 0) html += `<tr><td>&nbsp;&nbsp;${esc(c.name)}</td><td class="valor">${fmt(s)}</td></tr>`;
        });
        html += `<tr style="background:#f0f0f0"><td><b>(-) DEDUÇÕES DA RECEITA</b></td><td></td></tr>`;
        deducoes.forEach(c => {
            const s = ERP.calcularSaldoConta(c.id, filtrados); totalDed += s;
            if (s !== 0) html += `<tr><td>&nbsp;&nbsp;${esc(c.name)}</td><td class="valor">(${fmt(s)})</td></tr>`;
        });
        const receitaLiquida = totalR - totalDed;
        html += `<tr style="background:#dbe7f5; font-weight:bold;"><td>(=) RECEITA LÍQUIDA</td><td class="valor">${fmt(receitaLiquida)}</td></tr>`;
        html += `<tr style="background:#f0f0f0"><td><b>(-) DESPESAS E CUSTOS</b></td><td></td></tr>`;
        despesas.forEach(c => {
            const s = ERP.calcularSaldoConta(c.id, filtrados); totalD += s;
            if (s !== 0) html += `<tr><td>&nbsp;&nbsp;${esc(c.name)}</td><td class="valor">(${fmt(s)})</td></tr>`;
        });
        const res = receitaLiquida - totalD;
        html += `<tr style="background:#e8f0fa; font-weight:bold;"><td>RESULTADO LÍQUIDO</td><td class="valor">${fmt(res)}</td></tr>`;
    }
    else if (ERP.abaAtual === 'balancete') {
        html += `<thead><tr><th>Código</th><th>Conta</th><th class="valor">Saldo</th></tr></thead><tbody>`;
        ERP.contas.slice()
            .sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' }))
            .forEach(c => {
                const s = ERP.calcularSaldoConta(c.id, filtrados);
                if (s !== 0) html += `<tr><td>${esc(c.code)}</td><td>${esc(c.name)}</td><td class="valor">${fmt(c.natureza === 'CREDORA' ? s * -1 : s)}</td></tr>`;
            });
    }
    else if (ERP.abaAtual === 'razao') {
        const cid = document.getElementById('filtro-conta-razao').value;
        html += `<thead><tr><th>Data</th><th>Histórico</th><th class="valor">Débito</th><th class="valor">Crédito</th></tr></thead><tbody>`;
        filtrados.filter(l => l.d === cid || l.c === cid).forEach(l => {
            html += `<tr><td>${esc(l.data)}</td><td>${esc(l.desc)}${textoPessoasLanc(l)}</td><td class="valor">${l.d === cid ? fmt(l.valor) : ''}</td><td class="valor">${l.c === cid ? fmt(l.valor) : ''}</td></tr>`;
        });
    }
    else if (ERP.abaAtual === 'balanco') {
        // Balanço: saldo patrimonial acumulado desde o início até a
        // data final do período; resultado acumulado entra no PL;
        // redutoras subtraem; totais dos dois lados para conferir.
        const ateFim = ERP.lancamentos.filter(l => l.data <= fim);
        const linhasAtivo = [], linhasPPL = [];
        let totalAtivo = 0, totalPPL = 0;
        ERP.contasAnaliticas().filter(c => c.tipo === 'A').forEach(c => {
            const s = ERP.calcularSaldoConta(c.id, ateFim);
            if (s !== 0) { linhasAtivo.push({ nome: c.code + ' - ' + c.name, valor: s }); totalAtivo += s; }
        });
        ERP.contasAnaliticas().filter(c => ['P', 'PL'].includes(c.tipo)).forEach(c => {
            const s = -ERP.calcularSaldoConta(c.id, ateFim);
            if (s !== 0) { linhasPPL.push({ nome: c.code + ' - ' + c.name, valor: s }); totalPPL += s; }
        });
        const resultado = ERP.calcularResultado(ateFim).resultado;
        if (resultado !== 0) {
            linhasPPL.push({ nome: 'Resultado acumulado até ' + fim, valor: resultado });
            totalPPL += resultado;
        }
        html += `<thead><tr><th>ATIVO</th><th class="valor">Valor</th><th>PASSIVO + PL</th><th class="valor">Valor</th></tr></thead><tbody>`;
        const n = Math.max(linhasAtivo.length, linhasPPL.length);
        for (let i = 0; i < n; i++) {
            const a = linhasAtivo[i], p = linhasPPL[i];
            html += `<tr><td>${a ? esc(a.nome) : ''}</td><td class="valor">${a ? fmt(a.valor) : ''}</td>` +
                    `<td>${p ? esc(p.nome) : ''}</td><td class="valor">${p ? fmt(p.valor) : ''}</td></tr>`;
        }
        html += `<tr style="background:#e8f0fa; font-weight:bold;"><td>TOTAL DO ATIVO</td><td class="valor">${fmt(totalAtivo)}</td>` +
                `<td>TOTAL DO PASSIVO + PL</td><td class="valor">${fmt(totalPPL)}</td></tr>`;
        const status = document.getElementById('status-balanco');
        if (status) {
            status.textContent = (totalAtivo === totalPPL)
                ? 'Balanço fechando ✓'
                : 'Diferença no balanço: ' + fmt(totalAtivo - totalPPL);
        }
    }
    container.innerHTML = html + `</tbody></table>`;
}

function exportarPDF() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
        return alert("A biblioteca de PDF não carregou. Feche e abra o programa e tente de novo.");
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const nomes = {
        diario: 'Livro Diário', razao: 'Razão', contacorrente: 'Livro Conta Corrente',
        balancete: 'Balancete', dre: 'DRE', balanco: 'Balanço Patrimonial'
    };
    doc.text("RELATÓRIO: " + (nomes[ERP.abaAtual] || ERP.abaAtual.toUpperCase()), 14, 15);
    const ini = document.getElementById('filtro-ini').value;
    const fim = document.getElementById('filtro-fim').value;
    doc.setFontSize(10);
    doc.text("Período: " + ini + " a " + fim, 14, 21);
    doc.setFontSize(12);
    // Conta Corrente tem várias tabelas (resumo, conferência e
    // movimento por pessoa): todas entram no PDF, uma após a outra.
    // O PDF sai sempre no tema claro, mesmo com o escuro ligado:
    // tira a classe só durante a geração e devolve em seguida.
    const estavaEscuro = document.documentElement.classList.contains('tema-escuro');
    if (estavaEscuro) document.documentElement.classList.remove('tema-escuro');
    try {
        const tabelas = document.querySelectorAll('#tabela-render table');
        let y = 25;
        tabelas.forEach(tabela => {
            if (y > 260) { doc.addPage(); y = 15; }
            doc.autoTable({ html: tabela, startY: y });
            y = (doc.lastAutoTable ? doc.lastAutoTable.finalY : y) + 8;
        });
        doc.save(`relatorio_${ERP.abaAtual}.pdf`);
    } finally {
        if (estavaEscuro) document.documentElement.classList.add('tema-escuro');
    }
}

// --- BACKUP ---
function exportarBackup() {
    const backup = {
        app: 'ERP Contábil',
        versao: '1.2',
        exportadoEm: new Date().toISOString(),
        contas: ERP.contas,
        lancamentos: ERP.lancamentos,
        pessoas: ERP.pessoas,
        tema: temaAtual()
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    const hoje = new Date().toISOString().slice(0, 10);
    a.download = 'erp-contabil-backup-' + hoje + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
}

function importarBackup(arquivo) {
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = function () {
        let dados;
        try { dados = JSON.parse(leitor.result); } catch (e) {
            return alert("Esse arquivo não é um backup válido do ERP Contábil.");
        }
        const contas = dados && (dados.contas || dados.contas_v3);
        const lancamentos = dados && (dados.lancamentos || dados.lanc_v3);
        // Backup da v1.0 não tem pessoas: importa com cadastro vazio.
        const pessoas = dados && (dados.pessoas || dados.pessoas_v1);
        if (!Array.isArray(contas) || !Array.isArray(lancamentos) ||
            !contas.every(c => c && c.code && c.name && c.tipo) ||
            (pessoas !== undefined && !Array.isArray(pessoas))) {
            return alert("Esse arquivo não é um backup válido do ERP Contábil.");
        }
        if (!confirm("Importar o backup vai SUBSTITUIR as contas, os lançamentos e os clientes/fornecedores atuais.\n\nContas no backup: " + contas.length + "\nLançamentos no backup: " + lancamentos.length + "\nClientes/fornecedores no backup: " + (Array.isArray(pessoas) ? pessoas.length : 0) + "\n\nContinuar?")) return;
        ERP.contas = contas.map(c => new ContaContabil(c.id, c.code, c.name, c.tipo, c.redutora));
        ERP.lancamentos = lancamentos.map((l, i) => ({
            id: l.id || ('l' + Date.now().toString() + i + Math.random().toString(36).substr(2, 5)),
            data: l.data, desc: l.desc, d: l.d, c: l.c, valor: l.valor,
            pessoaD: l.pessoaD || null, pessoaC: l.pessoaC || null
        }));
        ERP.pessoas = Array.isArray(pessoas)
            ? pessoas.filter(p => p && p.id && p.nome).map(p => ({
                id: String(p.id), nome: String(p.nome),
                documento: String(p.documento || ''), telefone: String(p.telefone || ''),
                tipo: ['cliente', 'fornecedor', 'ambos'].includes(p.tipo) ? p.tipo : 'cliente'
            }))
            : [];
        ERP.salvarContas();
        ERP.salvarLancamentos();
        ERP.salvarPessoas();
        localStorage.setItem('erp_contabil_pacote_contas_v1', '1');
        // Tema do backup só entra se vier válido; backup antigo sem
        // tema mantém a preferência atual, sem apagar nada.
        if (dados.tema === 'escuro' || dados.tema === 'claro') {
            aplicarTema(dados.tema, true);
        }
        atualizarSelects();
        renderizar();
        alert("Backup importado com sucesso!");
    };
    leitor.onerror = function () { alert("Não foi possível ler o arquivo de backup."); };
    leitor.readAsText(arquivo);
}

function UI_executarFechamento() { alert("Fechamento anual em desenvolvimento."); }

window.onload = init;

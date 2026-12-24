// Integração automática do Gestão Integrada 2.13 (etapa 2 + NF na entrada).
// Novidade 2.13: cancelar venda pelo cupom desfaz tudo que a venda
// gerou — ERP (receita e CMV), Fiscal, Receber do Contas e, se o
// cartão já tinha sido baixado, também a baixa da operadora (banco,
// taxa e recebimento líquido no Contas). O cupom fica cancelado e o
// número nunca é reutilizado; estorno de Pix/cartão é fora do sistema.
// Novidade 2.11: formas de pagamento no caixa — Dinheiro, Pix (QR
// Code da chave da loja + confirmar recebimento), Débito e Crédito
// (maquininha). Venda continua à vista: dinheiro debita Caixa Geral,
// Pix debita Bancos Conta Movimento e cartão debita Cartões a
// Receber até a operadora pagar; a baixa do cartão é na
// contabilidade (Contas), com taxa configurável de débito/crédito:
// Bancos pelo líquido + Taxas Bancárias pela taxa, contra Cartões a
// Receber pelo bruto. Contas/Fiscal/CMV como sempre.
// Novidade 2.10: promoção no produto (ex.: 2 por R$ 45, unitário
// R$ 25). Campos opcionais no cadastro/edição; o caixa aplica
// sozinho (múltiplos pelo preço promocional + resto normal) e
// ERP/Fiscal/Contas recebem o total real com desconto; CMV pelo
// custo e baixa de estoque pela quantidade total, como sempre.
// Novidade 2.9: botão "💸 Baixar/Pagar" na linha do Pagar gerado
// pela entrada de NF, no Contas a Pagar. Um toque (com confirmação
// de valor pago, parcial permitido, e data do pagamento) baixa o
// fornecedor no ERP contra o Caixa, registra o pagamento no Contas
// e remove/reduz o lançamento gerado, sem duplicar. Corrigir a NF
// depois de baixada só recria o restante, com aviso.
// Novidade 2.7: corrigir entrada de nota fiscal já lançada (imposto,
// vencimento, valor a pagar e número da NF) ajustando Contas, Fiscal
// e ERP sem duplicar; e confirmar entrada com número da NF e campo do
// imposto vazio não confirma mais (avisa e foca o campo; 0 digitado
// confirma, para nota sem imposto destacado). Entrada sem NF continua
// como antes.
// Novidade 2.6: a venda também dá baixa no estoque do ERP pelo
// custo — débito Custo das Mercadorias Vendidas (CMV) contra
// crédito Mercadorias para Revenda, pelo custo dos itens vendidos
// (quantidade x custo cadastrado), citando o cupom. Assim o saldo
// de Mercadorias para Revenda no Balanço acompanha o estoque real
// e a DRE mostra o lucro bruto (venda - custo).
// Novidade 2.5: entrada de vários produtos numa nota só — monta a
// lista de itens da nota ("Adicionar à nota"), confere o total e
// confirma uma vez: todos entram no estoque e a integração gera UM
// Pagar, UM lançamento no ERP e UMA compra no Fiscal pelo total da
// nota. Entrada de um produto só continua do jeito simples.
// Novidade 2.4: a venda do caixa também gera um Receber no Contas a
// Pagar ("Venda — Cupom nº X", documento = nº do cupom, mês e data
// completa da emissão do cupom), para ele enxergar entradas x saídas
// e o saldo/lucro do período. Esse Receber NÃO gera ERP de novo: a
// receita já está no Caixa pelo lançamento da venda.
// Correção 2.2: o formulário de entrada guardava a referência
// original de salvarProduto (fProd.onsubmit = salvarProduto, ligado
// antes deste arquivo), então o clique real em "Confirmar Entrada"
// nunca passava pela integração. Agora o onsubmit é religado para a
// função envolvida. Também recarrega módulo restaurado do cache de
// voltar/avançar, para nunca mostrar (nem gravar por cima) dado velho.
// Liga os quatro módulos sem mudar as telas deles: observa as ações
// de cada módulo e gera os lançamentos correspondentes nos outros,
// marcados com o campo "integracao" (id da origem) para nunca duplicar.
// Vendas do caixa são todas À VISTA (comércio): venda gera ERP +
// Fiscal + Receber no Contas (só para enxergar o lucro do período,
// sem duplicar a receita no ERP), e cada cupom ganha número sequencial.
(function () {
    var CHAVE = 'gestao_integrada_integracao';
    var CHAVE_CUPOM = 'gestao_integrada_cupom_seq';
    var PLANO_PADRAO = [{"id": "c1", "code": "1", "name": "ATIVO", "tipo": "A", "redutora": false}, {"id": "c2", "code": "1.01", "name": "ATIVO CIRCULANTE", "tipo": "A", "redutora": false}, {"id": "c3", "code": "1.01.01", "name": "Disponibilidades", "tipo": "A", "redutora": false}, {"id": "c4", "code": "1.01.01.001", "name": "Caixa Geral", "tipo": "A", "redutora": false}, {"id": "c5", "code": "1.01.01.002", "name": "Bancos Conta Movimento", "tipo": "A", "redutora": false}, {"id": "c43", "code": "1.01.01.003", "name": "Aplicações Financeiras", "tipo": "A", "redutora": false}, {"id": "c6", "code": "1.01.02", "name": "Contas a Receber", "tipo": "A", "redutora": false}, {"id": "c7", "code": "1.01.02.001", "name": "Clientes Nacionais", "tipo": "A", "redutora": false}, {"id": "c44", "code": "1.01.02.002", "name": "Cartões de Crédito a Receber", "tipo": "A", "redutora": false}, {"id": "c45", "code": "1.01.02.003", "name": "Adiantamentos a Fornecedores", "tipo": "A", "redutora": false}, {"id": "c46", "code": "1.01.02.004", "name": "Impostos a Recuperar", "tipo": "A", "redutora": false}, {"id": "c8", "code": "1.01.03", "name": "Estoques", "tipo": "A", "redutora": false}, {"id": "c9", "code": "1.01.03.001", "name": "Mercadorias para Revenda", "tipo": "A", "redutora": false}, {"id": "c47", "code": "1.01.04", "name": "Despesas Antecipadas", "tipo": "A", "redutora": false}, {"id": "c48", "code": "1.01.04.001", "name": "Seguros a Apropriar", "tipo": "A", "redutora": false}, {"id": "c10", "code": "1.02", "name": "ATIVO NÃO CIRCULANTE", "tipo": "A", "redutora": false}, {"id": "c11", "code": "1.02.01", "name": "Imobilizado", "tipo": "A", "redutora": false}, {"id": "c12", "code": "1.02.01.001", "name": "Máquinas e Equipamentos", "tipo": "A", "redutora": false}, {"id": "c13", "code": "1.02.01.002", "name": "Móveis e Utensílios", "tipo": "A", "redutora": false}, {"id": "c14", "code": "1.02.01.003", "name": "Veículos", "tipo": "A", "redutora": false}, {"id": "c49", "code": "1.02.01.004", "name": "Imóveis", "tipo": "A", "redutora": false}, {"id": "c50", "code": "1.02.01.005", "name": "Computadores e Periféricos", "tipo": "A", "redutora": false}, {"id": "c51", "code": "1.02.01.006", "name": "Instalações", "tipo": "A", "redutora": false}, {"id": "c52", "code": "1.02.01.007", "name": "(-) Depreciação Acumulada", "tipo": "A", "redutora": true}, {"id": "c53", "code": "1.02.02", "name": "Intangível", "tipo": "A", "redutora": false}, {"id": "c54", "code": "1.02.02.001", "name": "Software e Licenças", "tipo": "A", "redutora": false}, {"id": "c55", "code": "1.02.02.002", "name": "(-) Amortização Acumulada", "tipo": "A", "redutora": true}, {"id": "c15", "code": "2", "name": "PASSIVO E PATRIMÔNIO LÍQUIDO", "tipo": "P", "redutora": false}, {"id": "c16", "code": "2.01", "name": "PASSIVO CIRCULANTE", "tipo": "P", "redutora": false}, {"id": "c17", "code": "2.01.01", "name": "Obrigações Comerciais", "tipo": "P", "redutora": false}, {"id": "c18", "code": "2.01.01.001", "name": "Fornecedores Nacionais", "tipo": "P", "redutora": false}, {"id": "c19", "code": "2.01.02", "name": "Obrigações Trabalhistas", "tipo": "P", "redutora": false}, {"id": "c20", "code": "2.01.02.001", "name": "Salários a Pagar", "tipo": "P", "redutora": false}, {"id": "c21", "code": "2.01.02.002", "name": "FGTS/INSS a Recolher", "tipo": "P", "redutora": false}, {"id": "c56", "code": "2.01.02.003", "name": "Férias a Pagar", "tipo": "P", "redutora": false}, {"id": "c57", "code": "2.01.02.004", "name": "13º Salário a Pagar", "tipo": "P", "redutora": false}, {"id": "c58", "code": "2.01.02.005", "name": "Pró-Labore a Pagar", "tipo": "P", "redutora": false}, {"id": "c22", "code": "2.01.03", "name": "Obrigações Tributárias", "tipo": "P", "redutora": false}, {"id": "c23", "code": "2.01.03.001", "name": "Simples Nacional a Recolher", "tipo": "P", "redutora": false}, {"id": "c59", "code": "2.01.04", "name": "Empréstimos e Financiamentos", "tipo": "P", "redutora": false}, {"id": "c60", "code": "2.01.04.001", "name": "Empréstimos Bancários", "tipo": "P", "redutora": false}, {"id": "c61", "code": "2.01.05", "name": "Outras Obrigações", "tipo": "P", "redutora": false}, {"id": "c62", "code": "2.01.05.001", "name": "Adiantamentos de Clientes", "tipo": "P", "redutora": false}, {"id": "c63", "code": "2.01.05.002", "name": "Contas a Pagar", "tipo": "P", "redutora": false}, {"id": "c64", "code": "2.02", "name": "PASSIVO NÃO CIRCULANTE", "tipo": "P", "redutora": false}, {"id": "c65", "code": "2.02.01", "name": "Empréstimos a Longo Prazo", "tipo": "P", "redutora": false}, {"id": "c66", "code": "2.02.01.001", "name": "Empréstimos Bancários LP", "tipo": "P", "redutora": false}, {"id": "c24", "code": "2.03", "name": "PATRIMÔNIO LÍQUIDO", "tipo": "PL", "redutora": false}, {"id": "c25", "code": "2.03.01", "name": "Capital Realizado", "tipo": "PL", "redutora": false}, {"id": "c26", "code": "2.03.01.001", "name": "Capital Social", "tipo": "PL", "redutora": false}, {"id": "c67", "code": "2.03.01.002", "name": "(-) Capital a Integralizar", "tipo": "PL", "redutora": true}, {"id": "c27", "code": "2.03.02", "name": "Reservas e Lucros", "tipo": "PL", "redutora": false}, {"id": "c28", "code": "2.03.02.001", "name": "Lucros ou Prejuízos Acumulados", "tipo": "PL", "redutora": false}, {"id": "c68", "code": "2.03.02.002", "name": "Reserva Legal", "tipo": "PL", "redutora": false}, {"id": "c69", "code": "2.03.02.003", "name": "Reservas de Lucros", "tipo": "PL", "redutora": false}, {"id": "c29", "code": "3", "name": "RECEITAS", "tipo": "R", "redutora": false}, {"id": "c30", "code": "3.01", "name": "RECEITA BRUTA", "tipo": "R", "redutora": false}, {"id": "c70", "code": "3.01.01", "name": "Receitas de Vendas e Serviços", "tipo": "R", "redutora": false}, {"id": "c31", "code": "3.01.01.001", "name": "Venda de Mercadorias", "tipo": "R", "redutora": false}, {"id": "c32", "code": "3.01.01.002", "name": "Prestação de Serviços", "tipo": "R", "redutora": false}, {"id": "c33", "code": "3.02", "name": "DEDUÇÕES DA RECEITA", "tipo": "R", "redutora": false}, {"id": "c71", "code": "3.02.01", "name": "Deduções", "tipo": "R", "redutora": false}, {"id": "c34", "code": "3.02.01.001", "name": "Impostos sobre Vendas (Simples Nacional)", "tipo": "R", "redutora": false}, {"id": "c72", "code": "3.02.01.002", "name": "Devoluções de Vendas", "tipo": "R", "redutora": false}, {"id": "c73", "code": "3.02.01.003", "name": "Descontos Incondicionais", "tipo": "R", "redutora": false}, {"id": "c74", "code": "3.03", "name": "OUTRAS RECEITAS", "tipo": "R", "redutora": false}, {"id": "c75", "code": "3.03.01", "name": "Receitas Financeiras e Outras", "tipo": "R", "redutora": false}, {"id": "c76", "code": "3.03.01.001", "name": "Juros e Rendimentos Financeiros", "tipo": "R", "redutora": false}, {"id": "c77", "code": "3.03.01.002", "name": "Descontos Obtidos", "tipo": "R", "redutora": false}, {"id": "c78", "code": "3.03.01.003", "name": "Outras Receitas", "tipo": "R", "redutora": false}, {"id": "c35", "code": "4", "name": "DESPESAS E CUSTOS", "tipo": "D", "redutora": false}, {"id": "c36", "code": "4.01", "name": "CUSTOS DAS VENDAS", "tipo": "D", "redutora": false}, {"id": "c79", "code": "4.01.01", "name": "Custo das Vendas e Serviços", "tipo": "D", "redutora": false}, {"id": "c37", "code": "4.01.01.001", "name": "Custo das Mercadorias Vendidas (CMV)", "tipo": "D", "redutora": false}, {"id": "c80", "code": "4.01.01.002", "name": "Custo dos Serviços Prestados", "tipo": "D", "redutora": false}, {"id": "c38", "code": "4.02", "name": "DESPESAS OPERACIONAIS", "tipo": "D", "redutora": false}, {"id": "c81", "code": "4.02.01", "name": "Despesas Administrativas", "tipo": "D", "redutora": false}, {"id": "c39", "code": "4.02.01.001", "name": "Pró-Labore", "tipo": "D", "redutora": false}, {"id": "c40", "code": "4.02.01.002", "name": "Aluguéis e Taxas", "tipo": "D", "redutora": false}, {"id": "c41", "code": "4.02.01.003", "name": "Energia, Água e Telefone", "tipo": "D", "redutora": false}, {"id": "c42", "code": "4.02.01.004", "name": "Material de Escritório", "tipo": "D", "redutora": false}, {"id": "c82", "code": "4.02.01.005", "name": "Salários e Encargos", "tipo": "D", "redutora": false}, {"id": "c83", "code": "4.02.01.006", "name": "Férias e 13º Salário", "tipo": "D", "redutora": false}, {"id": "c84", "code": "4.02.01.007", "name": "Honorários Contábeis", "tipo": "D", "redutora": false}, {"id": "c85", "code": "4.02.01.008", "name": "Seguros", "tipo": "D", "redutora": false}, {"id": "c86", "code": "4.02.01.009", "name": "Manutenção e Reparos", "tipo": "D", "redutora": false}, {"id": "c87", "code": "4.02.01.010", "name": "Combustíveis e Lubrificantes", "tipo": "D", "redutora": false}, {"id": "c88", "code": "4.02.01.011", "name": "Depreciação", "tipo": "D", "redutora": false}, {"id": "c89", "code": "4.02.01.012", "name": "Amortização", "tipo": "D", "redutora": false}, {"id": "c90", "code": "4.02.01.013", "name": "Impostos e Taxas", "tipo": "D", "redutora": false}, {"id": "c91", "code": "4.02.02", "name": "Despesas Comerciais", "tipo": "D", "redutora": false}, {"id": "c92", "code": "4.02.02.001", "name": "Publicidade e Propaganda", "tipo": "D", "redutora": false}, {"id": "c93", "code": "4.02.02.002", "name": "Comissões sobre Vendas", "tipo": "D", "redutora": false}, {"id": "c94", "code": "4.02.02.003", "name": "Fretes sobre Vendas", "tipo": "D", "redutora": false}, {"id": "c95", "code": "4.02.03", "name": "Despesas Financeiras", "tipo": "D", "redutora": false}, {"id": "c96", "code": "4.02.03.001", "name": "Juros e Encargos Financeiros", "tipo": "D", "redutora": false}, {"id": "c97", "code": "4.02.03.002", "name": "Tarifas Bancárias", "tipo": "D", "redutora": false}, {"id": "c98", "code": "4.02.03.003", "name": "Descontos Concedidos", "tipo": "D", "redutora": false}];

    function ler(chave, padrao) {
        try {
            var v = JSON.parse(localStorage.getItem(chave));
            return (v === null || v === undefined) ? padrao : v;
        } catch (e) { return padrao; }
    }
    function gravar(chave, valor) {
        try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) {}
    }
    function registro() {
        var r = ler(CHAVE, null);
        if (!r || typeof r !== 'object') r = {};
        if (r.ligada === undefined) r.ligada = true;
        if (!r.eventos) r.eventos = {};
        if (!r.impostoPorMes) r.impostoPorMes = {};
        return r;
    }
    function ligada() { return registro().ligada !== false; }
    function uid(prefixo) {
        return prefixo + Date.now().toString(36) + Math.random().toString(36).substr(2, 6);
    }
    function hoje() {
        var d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') +
            '-' + String(d.getDate()).padStart(2, '0');
    }
    function mesAtual() { return hoje().slice(0, 7); }
    function ultimoDiaDoMes(mes) {
        var p = mes.split('-');
        var d = new Date(Number(p[0]), Number(p[1]), 0);
        return mes + '-' + String(d.getDate()).padStart(2, '0');
    }
    function dataDoMes(mes) { return mes === mesAtual() ? hoje() : mes + '-01'; }
    function fmt(v) {
        return (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }
    function arred(v) { return Math.round((Number(v) || 0) * 100) / 100; }
    // Pagamentos já baixados de uma entrada (botão Baixar/Pagar).
    function totalPagoEvento(info) {
        if (!info) return 0;
        if (Array.isArray(info.pagamentos) && info.pagamentos.length) {
            return arred(info.pagamentos.reduce(function (soma, p) {
                return soma + (Number(p && p.valor) || 0);
            }, 0));
        }
        return arred(info.valorPagoTotal || 0);
    }

    // ---------- Cupom numerado ----------
    // Contador próprio, guardado junto aos dados: não reinicia ao
    // fechar o dia (zerar vendas) nem ao reabrir. Backup antigo sem
    // contador: continua a partir do maior cupom já existente nas
    // vendas ou citado nos lançamentos do ERP.
    function maiorCupomExistente() {
        var maior = 0;
        (ler('vendasDoDia', []) || []).forEach(function (v) {
            if (v && Number(v.cupom) > maior) maior = Number(v.cupom);
        });
        (ler('lanc_v3', []) || []).forEach(function (l) {
            var m = l && /Cupom n[ºo]\s*(\d+)/.exec(l.desc || '');
            if (m && Number(m[1]) > maior) maior = Number(m[1]);
        });
        return maior;
    }
    window.gestaoIntegradaProximoCupom = function () {
        var atual = Number(localStorage.getItem(CHAVE_CUPOM)) || 0;
        var proximo = Math.max(atual, maiorCupomExistente()) + 1;
        try { localStorage.setItem(CHAVE_CUPOM, String(proximo)); } catch (e) {}
        return proximo;
    };

    // ---------- ERP Contábil ----------
    function garantirPlano() {
        var contas = ler('contas_v3', null);
        if (!Array.isArray(contas) || contas.length === 0) {
            contas = PLANO_PADRAO.map(function (c) {
                return { id: c.id, code: c.code, name: c.name, tipo: c.tipo, redutora: !!c.redutora };
            });
            gravar('contas_v3', contas);
            try { localStorage.setItem('erp_contabil_pacote_contas_v1', '1'); } catch (e) {}
        }
        return contas;
    }
    function contaId(code, name, tipo) {
        var contas = garantirPlano();
        var conta = contas.find(function (c) { return c.code === code; });
        if (!conta) {
            // Conta excluída do plano: recria a analítica para a
            // integração não ficar sem destino.
            conta = { id: uid('c'), code: code, name: name, tipo: tipo, redutora: false };
            contas.push(conta);
            gravar('contas_v3', contas);
        }
        return conta.id;
    }
    function pessoaId(nome, tipo) {
        nome = String(nome || '').trim();
        if (!nome) return null;
        var pessoas = ler('pessoas_v1', []);
        if (!Array.isArray(pessoas)) pessoas = [];
        var p = pessoas.find(function (x) {
            return x && String(x.nome || '').trim().toLowerCase() === nome.toLowerCase();
        });
        if (!p) {
            p = { id: uid('p'), nome: nome, documento: '', telefone: '', tipo: tipo };
            pessoas.push(p);
            gravar('pessoas_v1', pessoas);
        } else if (p.tipo !== tipo && p.tipo !== 'ambos') {
            p.tipo = 'ambos';
            gravar('pessoas_v1', pessoas);
        }
        return p.id;
    }
    function pessoaExistente(nome, tipo) {
        nome = String(nome || '').trim().toLowerCase();
        if (!nome) return null;
        var pessoas = ler('pessoas_v1', []);
        if (!Array.isArray(pessoas)) return null;
        var p = pessoas.find(function (x) {
            return x && String(x.nome || '').trim().toLowerCase() === nome &&
                (x.tipo === tipo || x.tipo === 'ambos');
        });
        if (!p) {
            // Descrição citando a pessoa, ex. "NF nº 123 — Fornecedor":
            // reconhece o fornecedor/cliente para baixar a conta certa.
            var candidatos = pessoas.filter(function (x) {
                var n = x && String(x.nome || '').trim().toLowerCase();
                return n && n.length >= 3 && nome.indexOf(n) !== -1 &&
                    (x.tipo === tipo || x.tipo === 'ambos');
            }).sort(function (a, b) {
                return String(b.nome).length - String(a.nome).length;
            });
            p = candidatos[0] || null;
        }
        return p ? p.id : null;
    }
    // Lança no ERP (valor em reais; grava em centavos, como o módulo).
    // Se já existe lançamento desta origem, devolve o existente.
    function lancarERP(op) {
        var lanc = ler('lanc_v3', []);
        if (!Array.isArray(lanc)) lanc = [];
        var existente = lanc.find(function (l) { return l && l.integracao === op.origem; });
        if (existente) return existente.id;
        var obj = {
            id: uid('l'), data: op.data, desc: op.desc,
            d: contaId(op.dCode, op.dName, op.dTipo),
            c: contaId(op.cCode, op.cName, op.cTipo),
            valor: Math.round(arred(op.valor) * 100),
            pessoaD: op.pessoaD || null, pessoaC: op.pessoaC || null,
            integracao: op.origem
        };
        lanc.push(obj);
        gravar('lanc_v3', lanc);
        return obj.id;
    }
    function apagarLancERP(id) {
        var lanc = ler('lanc_v3', []);
        if (Array.isArray(lanc)) gravar('lanc_v3', lanc.filter(function (l) { return l.id !== id; }));
    }

    // ---------- Gestor Fiscal ----------
    function dadosFiscal() {
        var d = ler('sistema_gestor_fiscal_br', null);
        if (!d || typeof d !== 'object' || Array.isArray(d)) {
            d = {
                classes: [
                    { nome: 'Anexo I (Comércio)', taxa: 4 },
                    { nome: 'Anexo II (Indústria)', taxa: 4.5 },
                    { nome: 'Anexo III (Serviços)', taxa: 6 },
                    { nome: 'Anexo V (Tecnologia)', taxa: 15.5 }
                ],
                notas: [], valorFolha: 0, folhaPorMes: {}
            };
        }
        if (!Array.isArray(d.classes)) d.classes = [];
        if (!Array.isArray(d.notas)) d.notas = [];
        return d;
    }
    // Nota fiscal com a mesma conta do módulo: venda (SAIDA) imposto
    // por cima da base; compra (ENTRADA) imposto destacado da base.
    // Anexo usado: o Anexo I (Comércio), como é um gestor de comércio.
    function lancarFiscal(op) {
        var d = dadosFiscal();
        var existente = d.notas.find(function (n) { return n && n.integracao === op.origem; });
        if (existente) return existente.id;
        var classe = d.classes.find(function (c) { return /anexo\s*i\b/i.test(c.nome || ''); }) ||
            d.classes[0] || { nome: 'Isento', taxa: 0 };
        var taxa = Number(classe.taxa) || 0;
        var valor = arred(op.valor);
        // Compra com imposto cobrado na nota: grava o imposto da nota
        // (sem mudar alíquotas/cálculos das vendas nem do imposto do mês).
        var imposto = (op.tipo === 'ENTRADA' && Number(op.impostoNota) > 0)
            ? arred(op.impostoNota) : arred(valor * taxa / 100);
        var nota = {
            id: Date.now() * 1000 + Math.floor(Math.random() * 1000),
            tipo: op.tipo, entidade: op.entidade,
            valorBase: op.tipo === 'SAIDA' ? valor : arred(valor - imposto),
            valorImposto: imposto,
            totalFinal: op.tipo === 'SAIDA' ? arred(valor + imposto) : valor,
            classe: classe.nome, mes: op.mes, integracao: op.origem
        };
        d.notas.push(nota);
        gravar('sistema_gestor_fiscal_br', d);
        return nota.id;
    }
    function apagarNotaFiscal(id) {
        var d = dadosFiscal();
        d.notas = d.notas.filter(function (n) { return n.id !== id; });
        gravar('sistema_gestor_fiscal_br', d);
    }

    // ---------- Contas a Pagar ----------
    function lancarContas(op) {
        var contas = ler('contas_comercio', []);
        if (!Array.isArray(contas)) contas = [];
        var existente = contas.find(function (c) { return c && c.integracao === op.origem; });
        if (existente) return existente.id;
        var id = Date.now();
        while (contas.some(function (c) { return c.id === id; })) id++;
        var nova = {
            id: id, descricao: op.descricao, valor: arred(op.valor),
            documento: op.documento || '', mes: op.mes, tipo: op.tipo,
            integracao: op.origem
        };
        // Data completa (ex.: emissão do cupom da venda), quando houver.
        if (op.data) nova.data = op.data;
        contas.push(nova);
        gravar('contas_comercio', contas);
        return id;
    }
    function apagarConta(id) {
        var contas = ler('contas_comercio', []);
        if (Array.isArray(contas)) {
            gravar('contas_comercio', contas.filter(function (c) { return c.id !== id; }));
        }
    }

    // ---------- Registro de eventos / apagar gerados ----------
    function registrarEvento(origem, info) {
        var r = registro();
        r.eventos[origem] = info;
        gravar(CHAVE, r);
    }
    function apagarGerados(info, excetoModulo) {
        (info.gerados || []).forEach(function (g) {
            if (g.modulo === excetoModulo) return;
            if (g.modulo === 'erp') apagarLancERP(g.id);
            else if (g.modulo === 'fiscal') apagarNotaFiscal(g.id);
            else if (g.modulo === 'contas') apagarConta(g.id);
        });
    }
    function limparGeradoDoRegistro(modulo, id) {
        var r = registro();
        Object.keys(r.eventos).forEach(function (origem) {
            var info = r.eventos[origem];
            if (info && info.gerados) {
                info.gerados = info.gerados.filter(function (g) {
                    return !(g.modulo === modulo && String(g.id) === String(id));
                });
            }
        });
        Object.keys(r.impostoPorMes).forEach(function (mes) {
            var imp = r.impostoPorMes[mes];
            if (imp && ((modulo === 'contas' && String(imp.contasId) === String(id)) ||
                        (modulo === 'erp' && String(imp.erpId) === String(id)))) {
                delete r.impostoPorMes[mes];
            }
        });
        gravar(CHAVE, r);
    }

    var caminho = location.pathname || '';

    // Módulo restaurado do cache de voltar/avançar (botão voltar do
    // Android/navegador) traz o estado velho em memória: recarrega
    // para mostrar os dados atuais e nunca gravar por cima do que a
    // integração gerou em outro módulo.
    if (caminho.indexOf('/modulos/') !== -1) {
        window.addEventListener('pageshow', function (e) {
            if (e.persisted) location.reload();
        });
    }

    // ================= SISTEMA DE GESTÃO =================
    if (caminho.indexOf('/modulos/sistema/') !== -1) {
        // Se o navegador bloquear a janela do cupom (window.open
        // devolve null), a venda quebraria antes de registrar e de
        // integrar. Janela falsa de reserva: a venda registra igual,
        // só não imprime o cupom naquela vez. No APK/Windows a ponte
        // já instala a janela de impressão nativa e isto não entra.
        if (!window.AndroidBridge && !window.IntegradaArquivo) {
            var abrirJanelaOriginal = window.open;
            window.open = function () {
                var win = null;
                try { win = abrirJanelaOriginal.apply(window, arguments); } catch (e) {}
                if (win && win.document) return win;
                return {
                    document: { write: function () {}, close: function () {} },
                    focus: function () {}, print: function () {}, close: function () {}
                };
            };
        }
        // 2.11: Pix/cartão confirmam antes (QR/maquininha) e só então
        // executam a venda; o gancho fica na execução, para a
        // integração gerar ERP/Fiscal/Contas também nessas formas.
        var finalizarOriginal = window.executarFinalizarVenda || window.finalizarVenda;
        if (typeof finalizarOriginal === 'function') {
            window.executarFinalizarVenda = function () {
                var antes = (ler('vendasDoDia', []) || []).length;
                // Custo dos itens ANTES da venda (o carrinho é limpo
                // ao finalizar): quantidade x custo cadastrado
                // (campo "entrada" do produto), para a baixa do
                // estoque no ERP (CMV x Mercadorias para Revenda).
                var custoVenda = 0;
                try {
                    var estoqueAntes = ler('estoque', []) || [];
                    var itensCarrinho = (typeof carrinho !== 'undefined' && Array.isArray(carrinho))
                        ? carrinho.slice() : [];
                    custoVenda = arred(itensCarrinho.reduce(function (soma, item) {
                        var prod = estoqueAntes.find(function (x) { return x.id === item.id; });
                        var custo = prod ? (Number(prod.entrada) || 0) : 0;
                        return soma + (custo > 0 ? custo * (Number(item.qtdVenda) || 0) : 0);
                    }, 0));
                } catch (e) { custoVenda = 0; }
                var r = finalizarOriginal.apply(this, arguments);
                try {
                    var vendas = ler('vendasDoDia', []) || [];
                    var novas = vendas.slice(antes);
                    if (novas.length && ligada()) {
                        var total = arred(novas.reduce(function (s, v) {
                            return s + (Number(v.totalItem) || 0);
                        }, 0));
                        if (!(custoVenda > 0)) {
                            // Reserva: custo pelo nome do produto nas
                            // vendas registradas (se o carrinho não
                            // pôde ser lido antes de finalizar).
                            var estoqueDepois = ler('estoque', []) || [];
                            custoVenda = arred(novas.reduce(function (soma, v) {
                                var prod = estoqueDepois.find(function (x) { return x.nome === v.nome; });
                                var custo = prod ? (Number(prod.entrada) || 0) : 0;
                                return soma + (custo > 0 ? custo * (Number(v.qtd) || 0) : 0);
                            }, 0));
                        }
                        var cupom = novas[0].cupom || null;
                        var formaPagamento = novas[0].formaPagamento || 'dinheiro';
                        var rotulosForma = {
                            dinheiro: 'Dinheiro', pix: 'Pix',
                            debito: 'Cartão de Débito', credito: 'Cartão de Crédito'
                        };
                        var contaDebito = {
                            dinheiro: { code: '1.01.01.001', name: 'Caixa Geral' },
                            pix: { code: '1.01.01.002', name: 'Bancos Conta Movimento' },
                            debito: { code: '1.01.02.002', name: 'Cartões de Crédito a Receber' },
                            credito: { code: '1.01.02.002', name: 'Cartões de Crédito a Receber' }
                        }[formaPagamento] || { code: '1.01.01.001', name: 'Caixa Geral' };
                        var rotulo = (cupom ? 'Venda no caixa — Cupom nº ' + cupom : 'Venda no caixa') +
                            ' (' + (rotulosForma[formaPagamento] || 'Dinheiro') + ')';
                        var origem = cupom ? 'venda-cupom-' + cupom : uid('venda-');
                        if (total > 0 && !registro().eventos[origem]) {
                            var erpId = lancarERP({
                                origem: origem, data: hoje(), desc: rotulo, valor: total,
                                dCode: contaDebito.code, dName: contaDebito.name, dTipo: 'A',
                                cCode: '3.01.01.001', cName: 'Venda de Mercadorias', cTipo: 'R'
                            });
                            var fiscalId = lancarFiscal({
                                origem: origem, tipo: 'SAIDA', entidade: rotulo,
                                valor: total, mes: mesAtual()
                            });
                            // Receber no Contas com a data de emissão
                            // do cupom, para ele ver entradas x saídas
                            // e o saldo/lucro do período. Marcado como
                            // integração: editar/excluir esse Receber
                            // não gera ERP de novo (a receita já está
                            // no Caixa pelo lançamento da venda acima).
                            var dataCupom = hoje();
                            var contasId = lancarContas({
                                origem: origem,
                                descricao: (cupom ? 'Venda — Cupom nº ' + cupom : 'Venda no caixa') +
                                    ' (' + (rotulosForma[formaPagamento] || 'Dinheiro') + ')',
                                valor: total,
                                documento: cupom ? String(cupom) : '',
                                mes: dataCupom.slice(0, 7), tipo: 'receber',
                                data: dataCupom
                            });
                            var gerados = [
                                { modulo: 'erp', id: erpId },
                                { modulo: 'fiscal', id: fiscalId },
                                { modulo: 'contas', id: contasId }
                            ];
                            // Baixa do estoque pelo custo: débito CMV
                            // contra crédito Mercadorias para Revenda.
                            // Custo zero (produto sem custo cadastrado)
                            // não gera lançamento vazio.
                            if (custoVenda > 0) {
                                var cmvId = lancarERP({
                                    origem: origem + '-cmv', data: dataCupom,
                                    desc: cupom ? 'Custo da venda — Cupom nº ' + cupom : 'Custo da venda no caixa',
                                    valor: custoVenda,
                                    dCode: '4.01.01.001', dName: 'Custo das Mercadorias Vendidas (CMV)', dTipo: 'D',
                                    cCode: '1.01.03.001', cName: 'Mercadorias para Revenda', cTipo: 'A'
                                });
                                gerados.push({ modulo: 'erp', id: cmvId });
                            }
                            registrarEvento(origem, {
                                tipo: 'venda', cupom: cupom, valor: total,
                                formaPagamento: formaPagamento,
                                custo: custoVenda,
                                data: dataCupom,
                                gerados: gerados
                            });
                        }
                    }
                } catch (e) { /* integração nunca quebra a venda */ }
                return r;
            };
        }


        // ---- Cancelar venda (2.13) ----
        // Desfaz os gerados da venda (ERP receita/CMV, Fiscal, Receber)
        // e as baixas do cartão já feitas, sem duplicar: o evento fica
        // marcado cancelado e um segundo cancelamento não faz nada.
        window.gestaoIntegradaCancelarVenda = function (cupom) {
            try {
                if (!cupom) return;
                var origem = 'venda-cupom-' + cupom;
                var r = registro();
                var info = r.eventos[origem];
                if (!info || info.tipo !== 'venda' || info.cancelada) return;
                apagarGerados(info);
                (info.baixasCartao || []).forEach(function (b) {
                    if (b.erpBancoId) apagarLancERP(b.erpBancoId);
                    if (b.erpTaxaId) apagarLancERP(b.erpTaxaId);
                    if (b.contasId) apagarConta(b.contasId);
                });
                info.cancelada = true;
                info.dataCancelamento = hoje();
                info.gerados = [];
                info.baixasCartaoEstornadas = info.baixasCartao || [];
                info.baixasCartao = [];
                info.valorBaixadoCartao = 0;
                info.cartaoBaixado = false;
                r.eventos[origem] = info;
                gravar(CHAVE, r);
            } catch (e) { /* cancelar nunca quebra a tela do caixa */ }
        };

        // ---- Entrada de mercadoria com NF (2.1) ----
        // Campos novos: número da NF, data para pagar (digitável
        // DD/MM/AAAA com máscara), valor a pagar (preenchido com o
        // total da entrada, editável) e imposto cobrado na nota.
        // Vazios = comportamento da 2.0. Correção pelo lápis esconde
        // os campos e não gera integração, como hoje.
        var camposNF = ['numeroNF', 'vencimentoNF', 'valorPagarNF', 'impostoNF'];
        var painelNotasRecentes = null;
        var corrigindoNotaOrigem = null;
        function campo(id) { return document.getElementById(id); }
        function mostrarCamposNF(mostrar) {
            camposNF.forEach(function (id) {
                var el = campo(id);
                if (el) el.style.display = mostrar ? '' : 'none';
            });
            var btnAdd = campo('btnAdicionarNota');
            if (btnAdd) btnAdd.style.display = mostrar ? '' : 'none';
            var lista = campo('listaNota');
            if (lista) lista.style.display = (mostrar && itensNota.length) ? '' : 'none';
            var btnConf = campo('btnConfirmarNota');
            if (btnConf) btnConf.style.display = (mostrar && itensNota.length) ? '' : 'none';
            if (painelNotasRecentes) painelNotasRecentes.style.display = mostrar ? '' : 'none';
        }
        function mascaraData(el) {
            var digitos = String(el.value || '').replace(/\D/g, '').slice(0, 8);
            var out = digitos;
            if (digitos.length > 4) out = digitos.slice(0, 2) + '/' + digitos.slice(2, 4) + '/' + digitos.slice(4);
            else if (digitos.length > 2) out = digitos.slice(0, 2) + '/' + digitos.slice(2);
            el.value = out;
        }
        function parseDataBR(texto) {
            var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(texto || '').trim());
            if (!m) return null;
            var dia = Number(m[1]), mes = Number(m[2]), ano = Number(m[3]);
            var d = new Date(ano, mes - 1, dia);
            if (d.getFullYear() !== ano || d.getMonth() !== mes - 1 || d.getDate() !== dia) return null;
            return ano + '-' + String(mes).padStart(2, '0') + '-' + String(dia).padStart(2, '0');
        }
        function totalEntradaAtual() {
            var qtd = parseInt((campo('quantidade') || {}).value);
            var custo = parseFloat((campo('precoEntrada') || {}).value);
            return (qtd > 0 && custo > 0) ? arred(qtd * custo) : 0;
        }
        function preencherValorPagar() {
            var el = campo('valorPagarNF');
            if (!el || el.dataset.manual === '1') return;
            var total = itensNota.length ? totalNota() : totalEntradaAtual();
            el.value = total > 0 ? total.toFixed(2) : '';
        }
        ['quantidade', 'precoEntrada'].forEach(function (id) {
            var el = campo(id);
            if (el) el.addEventListener('input', preencherValorPagar);
        });
        var elValorPagar = campo('valorPagarNF');
        if (elValorPagar) elValorPagar.addEventListener('input', function () {
            elValorPagar.dataset.manual = elValorPagar.value === '' ? '' : '1';
        });
        var elImpostoNF = campo('impostoNF');
        if (elImpostoNF) elImpostoNF.placeholder = 'Imposto da nota (0 se não tiver)';
        var elVencimento = campo('vencimentoNF');
        if (elVencimento) elVencimento.addEventListener('input', function () { mascaraData(elVencimento); });
        function limparCamposNF() {
            camposNF.forEach(function (id) { var el = campo(id); if (el) el.value = ''; });
            if (elValorPagar) elValorPagar.dataset.manual = '';
        }
        ['prepararCorrecaoEstoque'].forEach(function (nomeFn) {
            var original = window[nomeFn];
            if (typeof original === 'function') {
                window[nomeFn] = function () {
                    if (corrigindoNotaOrigem) {
                        alert('Você está corrigindo uma nota fiscal. Salve a correção da nota ' +
                            '(ou cancele) antes de corrigir um produto.');
                        return;
                    }
                    if (itensNota.length) {
                        alert('Você tem uma nota montada com ' + itensNota.length +
                            ' produto(s) esperando confirmação. Confirme a entrada da nota ' +
                            '(ou remova os itens da lista) antes de corrigir um produto.');
                        return;
                    }
                    var r = original.apply(this, arguments);
                    mostrarCamposNF(false);
                    return r;
                };
            }
        });
        ['cancelarCorrecaoEstoque', 'sairModoCorrecaoEstoque'].forEach(function (nomeFn) {
            var original = window[nomeFn];
            if (typeof original === 'function') {
                window[nomeFn] = function () {
                    var r = original.apply(this, arguments);
                    mostrarCamposNF(true);
                    return r;
                };
            }
        });
        // Lê e valida os campos da NF. Devolve null se inválido
        // (já avisou e focou o campo; a entrada não é salva).
        function lerDadosNF(total) {
            var numero = String((campo('numeroNF') || {}).value || '').trim();
            var vencTexto = String((campo('vencimentoNF') || {}).value || '').trim();
            var vencimento = '';
            if (vencTexto) {
                vencimento = parseDataBR(vencTexto);
                if (!vencimento) {
                    alert('Data para pagar inválida. Digite no formato DD/MM/AAAA.');
                    if (elVencimento) elVencimento.focus();
                    return null;
                }
            }
            var valorPagarTexto = String((campo('valorPagarNF') || {}).value || '').trim();
            var valorPagar = valorPagarTexto === '' ? total : parseFloat(valorPagarTexto);
            if (!(valorPagar >= 0)) {
                alert('Valor a pagar inválido. Corrija ou deixe vazio para usar o total da entrada.');
                if (elValorPagar) elValorPagar.focus();
                return null;
            }
            var impostoTexto = String((campo('impostoNF') || {}).value || '').trim();
            // Com número da NF informado, o imposto é obrigatório:
            // vazio não confirma (para não esquecer); 0 digitado
            // confirma (nota sem imposto destacado).
            if (numero && impostoTexto === '') {
                alert('Você informou o número da NF, mas o campo Imposto da nota ficou vazio.\n\n' +
                    'Digite o valor do imposto cobrado na nota. Se a nota não tem imposto ' +
                    'destacado, digite 0.');
                var elImpVazio = campo('impostoNF');
                if (elImpVazio) elImpVazio.focus();
                return null;
            }
            var imposto = impostoTexto === '' ? 0 : parseFloat(impostoTexto);
            if (!(imposto >= 0)) {
                alert('Imposto da nota inválido. Corrija ou deixe vazio.');
                var elImp = campo('impostoNF');
                if (elImp) elImp.focus();
                return null;
            }
            if (total > 0 && imposto > total) {
                alert('O imposto da nota (' + fmt(imposto) + ') é maior que o total da entrada (' +
                    fmt(total) + '). Corrija o imposto ou zere o campo para salvar.');
                var elImp2 = campo('impostoNF');
                if (elImp2) elImp2.focus();
                return null;
            }
            return {
                numero: numero, vencimento: vencimento,
                valorPagar: arred(valorPagar), imposto: arred(imposto)
            };
        }


        // ---- Entrada de vários produtos numa nota só (2.5) ----
        // Ele preenche a NF uma vez e vai adicionando os produtos à
        // lista ("Adicionar à nota"); ao confirmar, todos entram no
        // estoque de uma vez e a integração gera UMA vez só pelo
        // total da nota (um Pagar, um ERP, uma compra no Fiscal).
        var itensNota = [];
        function totalNota() {
            return arred(itensNota.reduce(function (soma, item) {
                return soma + item.qtd * item.custo;
            }, 0));
        }
        function nomeFornecedor(idForn) {
            var forn = (ler('fornecedores', []) || [])
                .find(function (f) { return f.id == idForn; });
            return forn ? forn.nome : '';
        }
        function escaparHTML(texto) {
            return String(texto == null ? '' : texto)
                .replace(/&/g, '&amp;').replace(/</g, '&lt;')
                .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        }
        function desenharListaNota() {
            var lista = campo('listaNota');
            var btn = campo('btnSalvarProduto');
            if (btn && !(typeof editandoProdutoId !== 'undefined' && editandoProdutoId)) {
                // Com a nota montada, quem confirma é só o botão
                // "Confirmar entrada da nota" (btnConfirmarNota): o
                // "Confirmar Entrada" some para não duplicar. Sem
                // nota, ele volta como o confirmar da entrada simples.
                btn.style.display = itensNota.length ? 'none' : '';
                btn.textContent = 'Confirmar Entrada';
            }
            var btnConf = campo('btnConfirmarNota');
            if (btnConf) {
                btnConf.style.display = itensNota.length ? '' : 'none';
                btnConf.textContent = 'Confirmar entrada da nota (' + itensNota.length +
                    (itensNota.length === 1 ? ' produto)' : ' produtos)');
            }
            // Com a nota montada os campos do produto ficam vazios:
            // sem tirar o "required", o navegador barraria o clique
            // de confirmar antes de chegar na integração.
            ['nomeProduto', 'quantidade', 'precoEntrada', 'idFornecedorInput']
                .forEach(function (id) {
                    var el = campo(id);
                    if (el) {
                        if (itensNota.length) el.removeAttribute('required');
                        else el.setAttribute('required', '');
                    }
                });
            if (!lista) return;
            if (!itensNota.length) {
                lista.style.display = 'none';
                lista.innerHTML = '';
                return;
            }
            var nomeForn = nomeFornecedor(itensNota[0].idForn);
            var html = '<strong>🧾 Produtos desta nota</strong>' +
                (nomeForn ? ' — fornecedor: <strong>' + escaparHTML(nomeForn) + '</strong>' : '');
            itensNota.forEach(function (item, i) {
                html += '<div style="display:flex;justify-content:space-between;align-items:center;' +
                    'gap:8px;padding:6px 0;border-bottom:1px solid #d7e3f0;">' +
                    '<span>' + escaparHTML(item.nome) +
                    (item.qtdPromocao >= 2 && item.precoPromocao > 0
                        ? ' (promoção: ' + item.qtdPromocao + ' por ' + fmt(item.precoPromocao) + ')' : '') +
                    ' — ' + item.qtd + ' × ' + fmt(item.custo) +
                    ' = <strong>' + fmt(arred(item.qtd * item.custo)) + '</strong></span>' +
                    '<button type="button" data-remover-nota="' + i + '" ' +
                    'style="background:#343a40;color:#fff;border:none;border-radius:8px;' +
                    'padding:6px 10px;cursor:pointer;">Remover</button></div>';
            });
            html += '<div style="text-align:right;padding-top:8px;">Total da nota: ' +
                '<strong>' + fmt(totalNota()) + '</strong></div>' +
                '<p style="margin:6px 0 0;">Confira a NF, a data para pagar, o valor a pagar e o ' +
                'imposto acima e clique em <strong>Confirmar entrada da nota</strong>. ' +
                'Para lançar mais um produto desta nota, preencha o produto e clique de novo em ' +
                '<strong>Adicionar à nota</strong>.</p>';
            lista.innerHTML = html;
            lista.style.display = '';
            lista.querySelectorAll('[data-remover-nota]').forEach(function (b) {
                b.addEventListener('click', function () {
                    itensNota.splice(Number(b.getAttribute('data-remover-nota')), 1);
                    desenharListaNota();
                    preencherValorPagar();
                });
            });
        }
        function limparCamposProduto() {
            ['idBusca', 'nomeProduto', 'quantidade', 'precoEntrada',
             'precoVenda', 'qtdPromocao', 'precoPromocao',
             'idFornecedorInput'].forEach(function (id) {
                var el = campo(id);
                if (el) el.value = '';
            });
            var nomeEl = campo('nomeProduto');
            if (nomeEl) { nomeEl.readOnly = false; nomeEl.style.background = 'white'; }
        }
        function lerItemDoFormulario() {
            var nome = String((campo('nomeProduto') || {}).value || '').trim();
            var qtd = parseInt((campo('quantidade') || {}).value);
            var custo = parseFloat((campo('precoEntrada') || {}).value);
            var valorVenda = parseFloat((campo('precoVenda') || {}).value);
            var idForn = (campo('idFornecedorInput') || {}).value || '';
            var idInf = parseInt((campo('idBusca') || {}).value);
            function faltou(msg, id) {
                alert(msg);
                var el = campo(id);
                if (el) el.focus();
                return null;
            }
            if (!nome) return faltou('Informe o nome do produto antes de adicionar à nota.', 'nomeProduto');
            if (!(qtd > 0)) return faltou('Informe a quantidade de entrada do produto.', 'quantidade');
            if (!(custo > 0)) return faltou('Informe o custo do produto.', 'precoEntrada');
            if (!(valorVenda > 0)) return faltou('Informe o valor de venda do produto.', 'precoVenda');
            if (!String(idForn).trim()) return faltou('Informe o ID do fornecedor do produto.', 'idFornecedorInput');
            var promocao = (typeof lerPromocaoFormulario === 'function')
                ? lerPromocaoFormulario(valorVenda)
                : { qtdPromocao: 0, precoPromocao: 0 };
            if (!promocao) return null;
            return {
                idInf: isNaN(idInf) ? null : idInf, nome: nome, qtd: qtd,
                custo: custo, valorVenda: valorVenda, idForn: idForn,
                qtdPromocao: promocao.qtdPromocao,
                precoPromocao: promocao.precoPromocao
            };
        }
        function adicionarItemNota() {
            if (corrigindoNotaOrigem) {
                alert('Você está corrigindo uma nota fiscal já lançada. Salve a correção ' +
                    '(ou cancele) antes de montar uma nota nova.');
                return;
            }
            var item = lerItemDoFormulario();
            if (!item) return;
            // A nota é de um fornecedor só: o do primeiro produto.
            if (itensNota.length && String(item.idForn) !== String(itensNota[0].idForn)) {
                var nomePrimeiro = nomeFornecedor(itensNota[0].idForn) || 'o fornecedor do primeiro produto';
                if (!confirm('Este produto está com outro fornecedor. A nota ficará no nome de ' +
                        nomePrimeiro + ' (o fornecedor do primeiro produto da lista).\n\n' +
                        'OK = adicionar mesmo assim.\nCancelar = voltar e corrigir o fornecedor.')) {
                    var el = campo('idFornecedorInput');
                    if (el) el.focus();
                    return;
                }
            }
            itensNota.push(item);
            limparCamposProduto();
            desenharListaNota();
            preencherValorPagar();
            var idEl = campo('idBusca');
            if (idEl) idEl.focus();
        }
        var btnAdicionarNota = campo('btnAdicionarNota');
        if (btnAdicionarNota) btnAdicionarNota.addEventListener('click', adicionarItemNota);
        var btnConfirmarNota = campo('btnConfirmarNota');
        if (btnConfirmarNota) btnConfirmarNota.addEventListener('click', function () { confirmarNota(null); });

        // Gera os lançamentos da entrada UMA vez (um produto ou a
        // nota inteira): ERP + Pagar no Contas + compra no Fiscal.
        function gerarIntegracaoEntrada(op) {
            var dadosNF = op.dadosNF;
            var origem = uid('entrada-');
            var descERP = op.desc +
                (dadosNF.numero ? ' — NF nº ' + dadosNF.numero : '') +
                (dadosNF.imposto > 0 ? ' — imposto da nota ' + fmt(dadosNF.imposto) : '');
            var erpId = lancarERP({
                origem: origem, data: hoje(), desc: descERP, valor: op.valor,
                dCode: '1.01.03.001', dName: 'Mercadorias para Revenda', dTipo: 'A',
                cCode: '2.01.01.001', cName: 'Fornecedores Nacionais', cTipo: 'P',
                pessoaC: pessoaId(op.nomeForn, 'fornecedor')
            });
            var gerados = [{ modulo: 'erp', id: erpId }];
            // Valor a pagar zero = nada a pagar no Contas.
            if (dadosNF.valorPagar > 0) {
                var descContas = dadosNF.numero
                    ? 'NF nº ' + dadosNF.numero + (op.nomeForn ? ' — ' + op.nomeForn : '')
                    : op.desc;
                var contasId = lancarContas({
                    origem: origem, descricao: descContas,
                    valor: dadosNF.valorPagar,
                    documento: dadosNF.numero,
                    mes: dadosNF.vencimento ? dadosNF.vencimento.slice(0, 7) : mesAtual(),
                    tipo: 'pagar'
                });
                gerados.push({ modulo: 'contas', id: contasId });
            }
            var entidadeFiscal = (op.nomeForn || op.entidadeFiscal || op.desc) +
                (dadosNF.numero ? ' — NF nº ' + dadosNF.numero : '');
            var fiscalId = lancarFiscal({
                origem: origem, tipo: 'ENTRADA',
                entidade: entidadeFiscal, valor: op.valor, mes: mesAtual(),
                impostoNota: dadosNF.imposto
            });
            gerados.push({ modulo: 'fiscal', id: fiscalId });
            registrarEvento(origem, {
                tipo: 'entrada', produtoId: op.produtoIds[0],
                produtoIds: op.produtoIds, valor: op.valor,
                desc: op.desc, nomeForn: op.nomeForn || '', data: hoje(),
                nf: dadosNF, gerados: gerados
            });
        }

        function confirmarNota(e) {
            if (e && e.preventDefault) e.preventDefault();
            if (corrigindoNotaOrigem) {
                alert('Você está corrigindo uma nota fiscal já lançada. Salve a correção ' +
                    '(ou cancele) antes de confirmar uma entrada nova.');
                return;
            }
            if (!itensNota.length) {
                alert('A lista da nota está vazia. Adicione pelo menos um produto à nota antes de confirmar.');
                return;
            }
            // Produto preenchido e ainda não adicionado não entra sozinho.
            var nomePendente = String((campo('nomeProduto') || {}).value || '').trim();
            var qtdPendente = String((campo('quantidade') || {}).value || '').trim();
            if (nomePendente || qtdPendente) {
                alert('Há um produto preenchido que ainda não entrou na lista da nota. ' +
                    'Clique em "Adicionar à nota" para incluí-lo, ou limpe os campos do produto ' +
                    'se ele não faz parte desta nota.');
                return;
            }
            var total = totalNota();
            var dadosNF = lerDadosNF(total);
            if (!dadosNF) return;
            var nomeForn = nomeFornecedor(itensNota[0].idForn);
            var estoque = ler('estoque', []) || [];
            var produtoIds = [];
            itensNota.forEach(function (item) {
                var index = item.idInf === null ? -1
                    : estoque.findIndex(function (p) { return p.id === item.idInf; });
                var produto;
                if (index !== -1) {
                    produto = estoque[index];
                    produto.nome = item.nome;
                    produto.qtd = (Number(produto.qtd) || 0) + item.qtd;
                    produto.entrada = item.custo;
                    produto.precoVenda = item.valorVenda;
                    produto.qtdPromocao = item.qtdPromocao || 0;
                    produto.precoPromocao = item.precoPromocao || 0;
                    produto.idForn = item.idForn;
                } else {
                    var novoId = item.idInf ||
                        (estoque.length === 0 ? 101
                            : Math.max.apply(null, estoque.map(function (p) { return p.id; })) + 1);
                    produto = {
                        id: novoId, nome: item.nome, qtd: item.qtd,
                        entrada: item.custo, precoVenda: item.valorVenda,
                        qtdPromocao: item.qtdPromocao || 0,
                        precoPromocao: item.precoPromocao || 0,
                        idForn: item.idForn
                    };
                    estoque.push(produto);
                }
                if (dadosNF.numero || dadosNF.vencimento || dadosNF.imposto > 0) {
                    produto.ultimaEntradaNF = {
                        numero: dadosNF.numero, vencimento: dadosNF.vencimento,
                        valorPagar: dadosNF.valorPagar, imposto: dadosNF.imposto,
                        total: total, itens: itensNota.length, data: hoje()
                    };
                }
                if (produtoIds.indexOf(produto.id) === -1) produtoIds.push(produto.id);
            });
            gravar('estoque', estoque);
            var qtdItens = itensNota.length;
            try {
                if (ligada()) {
                    gerarIntegracaoEntrada({
                        valor: total, dadosNF: dadosNF, nomeForn: nomeForn,
                        desc: 'Entrada de mercadoria — nota com ' + qtdItens +
                            (qtdItens === 1 ? ' produto' : ' produtos') +
                            (nomeForn ? ' (' + nomeForn + ')' : ''),
                        entidadeFiscal: itensNota[0].nome,
                        produtoIds: produtoIds
                    });
                }
            } catch (err) { /* integração nunca quebra a entrada */ }
            itensNota = [];
            limparCamposProduto();
            limparCamposNF();
            desenharListaNota();
            desenharNotasRecentes();
            if (typeof atualizarTabelasEstoque === 'function') atualizarTabelasEstoque();
            alert('Entrada da nota confirmada! ' + qtdItens +
                (qtdItens === 1 ? ' produto entrou' : ' produtos entraram') +
                ' no estoque. Total da nota: ' + fmt(total) + '.');
        }

        // ---- Corrigir entrada de NF já lançada (2.7) ----
        // Lista as entradas recentes; "Corrigir" preenche os campos
        // da NF acima e, ao salvar, ajusta o Pagar no Contas, a
        // compra no Fiscal e o histórico do ERP SEM duplicar.
        // Estoque/quantidades não mudam nessa correção.
        function dataBR(iso) {
            return iso ? iso.split('-').reverse().join('/') : '';
        }
        function entradasRecentes() {
            var eventos = registro().eventos || {};
            return Object.keys(eventos)
                .filter(function (origem) {
                    var info = eventos[origem];
                    return info && info.tipo === 'entrada';
                })
                .map(function (origem) { return { origem: origem, info: eventos[origem] }; })
                .sort(function (a, b) {
                    var da = a.info.data || '', db = b.info.data || '';
                    if (da !== db) return db < da ? -1 : 1;
                    return b.origem < a.origem ? -1 : 1;
                })
                .slice(0, 8);
        }
        function geradoDe(info, modulo) {
            return (info.gerados || []).find(function (g) { return g.modulo === modulo; }) || null;
        }
        function nomeFornecedorEvento(info) {
            if (info.nomeForn) return info.nomeForn;
            var estoque = ler('estoque', []) || [];
            var ids = info.produtoIds || [info.produtoId];
            for (var i = 0; i < ids.length; i++) {
                var prod = estoque.find(function (p) { return p.id === ids[i]; });
                if (prod && prod.idForn) {
                    var nome = nomeFornecedor(prod.idForn);
                    if (nome) return nome;
                }
            }
            var gContas = geradoDe(info, 'contas');
            if (gContas) {
                var conta = (ler('contas_comercio', []) || [])
                    .find(function (c) { return String(c.id) === String(gContas.id); });
                var m = conta && /—\s*(.+)$/.exec(conta.descricao || '');
                if (m) return m[1].trim();
            }
            return '';
        }
        function descBaseEvento(info) {
            if (info.desc) return info.desc;
            var gErp = geradoDe(info, 'erp');
            var lanc = gErp ? (ler('lanc_v3', []) || [])
                .find(function (l) { return String(l.id) === String(gErp.id); }) : null;
            var desc = lanc ? String(lanc.desc || '') : 'Entrada de mercadoria';
            return desc
                .replace(/\s*—\s*NF nº.*$/, '')
                .replace(/\s*—\s*imposto da nota.*$/, '');
        }
        function desenharNotasRecentes() {
            if (!painelNotasRecentes) return;
            var listaEl = campo('listaNotasRecentes');
            if (!listaEl) return;
            var entradas = entradasRecentes();
            if (!entradas.length) {
                listaEl.innerHTML = '<p style="margin:6px 0;">Nenhuma entrada lançada ainda. ' +
                    'Depois de confirmar uma entrada com NF, ela aparece aqui para corrigir.</p>';
                return;
            }
            var html = '';
            entradas.forEach(function (entrada) {
                var nf = entrada.info.nf || {};
                var titulo = nf.numero ? 'NF nº ' + escaparHTML(nf.numero) : 'Entrada sem nº de NF';
                var nomeForn = nomeFornecedorEvento(entrada.info);
                var pagoNota = totalPagoEvento(entrada.info);
                var aPagarNota = nf.valorPagar != null ? nf.valorPagar : entrada.info.valor;
                var restanteNota = arred(Math.max(aPagarNota - pagoNota, 0));
                html += '<div style="display:flex;justify-content:space-between;align-items:center;' +
                    'gap:8px;padding:6px 0;border-bottom:1px solid #d7e3f0;">' +
                    '<span><strong>' + titulo + '</strong>' +
                    (nomeForn ? ' — ' + escaparHTML(nomeForn) : '') +
                    '<br>Total ' + fmt(entrada.info.valor) +
                    ' · Imposto ' + fmt(nf.imposto || 0) +
                    ' · A pagar ' + fmt(nf.valorPagar != null ? nf.valorPagar : entrada.info.valor) +
                    (nf.vencimento ? ' · Vence ' + dataBR(nf.vencimento) : '') +
                    (pagoNota > 0
                        ? (restanteNota > 0
                            ? '<br>Pago ' + fmt(pagoNota) + ' · Restante ' + fmt(restanteNota)
                            : '<br>Baixada ✓ (pago ' + fmt(pagoNota) + ')')
                        : '') +
                    '</span>' +
                    '<button type="button" data-corrigir-nota="' + escaparHTML(entrada.origem) + '" ' +
                    'style="background:#0b2a4a;color:#fff;border:none;border-radius:8px;' +
                    'padding:6px 12px;cursor:pointer;white-space:nowrap;">✏️ Corrigir</button></div>';
            });
            listaEl.innerHTML = html;
            listaEl.querySelectorAll('[data-corrigir-nota]').forEach(function (b) {
                b.addEventListener('click', function () {
                    iniciarCorrecaoNota(b.getAttribute('data-corrigir-nota'));
                });
            });
        }
        function mostrarBannerCorrecao(mostrar, texto) {
            var banner = campo('bannerCorrecaoNota');
            if (!banner) return;
            banner.style.display = mostrar ? '' : 'none';
            var rotulo = campo('rotuloCorrecaoNota');
            if (rotulo && texto) rotulo.textContent = texto;
        }
        function iniciarCorrecaoNota(origem) {
            if (itensNota.length) {
                alert('Você tem uma nota montada esperando confirmação. Confirme a entrada da nota ' +
                    '(ou remova os itens da lista) antes de corrigir uma nota já lançada.');
                return;
            }
            var info = registro().eventos[origem];
            if (!info) { desenharNotasRecentes(); return; }
            var nf = info.nf || {};
            corrigindoNotaOrigem = origem;
            if (campo('numeroNF')) campo('numeroNF').value = nf.numero || '';
            if (campo('vencimentoNF')) campo('vencimentoNF').value = dataBR(nf.vencimento || '');
            if (campo('valorPagarNF')) {
                campo('valorPagarNF').value =
                    (nf.valorPagar != null ? nf.valorPagar : info.valor).toFixed(2);
                campo('valorPagarNF').dataset.manual = '1';
            }
            if (campo('impostoNF')) {
                // Imposto esquecido (zero/vazio) fica vazio para ele
                // digitar; zero de verdade ele confirma digitando 0.
                campo('impostoNF').value = nf.imposto > 0 ? Number(nf.imposto).toFixed(2) : '';
            }
            mostrarBannerCorrecao(true,
                'Corrigindo ' + (nf.numero ? 'a NF nº ' + nf.numero : 'a entrada sem nº de NF') +
                ' (total ' + fmt(info.valor) + '). Confira os campos da NF acima — número, ' +
                'data para pagar, valor a pagar e imposto — e clique em Salvar correção da nota.');
            var elImp = campo('impostoNF');
            if (elImp) elImp.focus();
            if (painelNotasRecentes && painelNotasRecentes.scrollIntoView) {
                painelNotasRecentes.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
        function cancelarCorrecaoNota() {
            corrigindoNotaOrigem = null;
            mostrarBannerCorrecao(false);
            limparCamposNF();
        }
        function salvarCorrecaoNota() {
            if (!corrigindoNotaOrigem) return;
            var origem = corrigindoNotaOrigem;
            var info = registro().eventos[origem];
            if (!info) { cancelarCorrecaoNota(); desenharNotasRecentes(); return; }
            var total = arred(info.valor);
            var dadosNF = lerDadosNF(total);
            if (!dadosNF) return;
            // Nota já baixada (total ou parcial): corrigir não pode
            // recriar o Pagar inteiro e duplicar a dívida. Só fica
            // (ou volta) o restante depois do que já foi pago, e
            // ele confirma sabendo disso.
            var totalPagoNota = totalPagoEvento(info);
            var restanteAposCorrecao = arred(Math.max(dadosNF.valorPagar - totalPagoNota, 0));
            if (totalPagoNota > 0) {
                var avisoBaixada = 'Esta nota já tem pagamento baixado de ' +
                    fmt(totalPagoNota) + '.\n\n' +
                    'O valor a pagar corrigido é ' + fmt(dadosNF.valorPagar) + '. ' +
                    (restanteAposCorrecao > 0
                        ? 'No Contas a Pagar vai ficar só o restante de ' +
                          fmt(restanteAposCorrecao) + ', sem duplicar o que já foi pago.'
                        : 'Não vai recriar nenhum Pagar no Contas, porque o valor já pago ' +
                          'cobre o valor corrigido.') +
                    '\n\nOK = salvar a correção assim.\nCancelar = voltar sem corrigir.';
                if (!confirm(avisoBaixada)) return;
            }
            var nomeForn = nomeFornecedorEvento(info);
            var descBase = descBaseEvento(info);
            var gerados = (info.gerados || []).slice();
            function trocarGerado(modulo, id) {
                gerados = gerados.filter(function (g) { return g.modulo !== modulo; });
                if (id !== null && id !== undefined) gerados.push({ modulo: modulo, id: id });
            }
            // ERP: histórico citando NF/imposto (valor não muda).
            var descERP = descBase +
                (dadosNF.numero ? ' — NF nº ' + dadosNF.numero : '') +
                (dadosNF.imposto > 0 ? ' — imposto da nota ' + fmt(dadosNF.imposto) : '');
            var gErp = geradoDe(info, 'erp');
            var lanc = ler('lanc_v3', []);
            if (!Array.isArray(lanc)) lanc = [];
            var lancErp = gErp ? lanc.find(function (l) {
                return String(l.id) === String(gErp.id);
            }) : null;
            if (lancErp) {
                lancErp.desc = descERP;
                gravar('lanc_v3', lanc);
            } else {
                trocarGerado('erp', lancarERP({
                    origem: origem, data: info.data || hoje(), desc: descERP, valor: total,
                    dCode: '1.01.03.001', dName: 'Mercadorias para Revenda', dTipo: 'A',
                    cCode: '2.01.01.001', cName: 'Fornecedores Nacionais', cTipo: 'P',
                    pessoaC: pessoaId(nomeForn, 'fornecedor')
                }));
            }
            // Contas a Pagar: valor (só o restante, se já houve
            // baixa), mês do vencimento, descrição e documento.
            // Restante zero = nenhum Pagar (não recria o já baixado).
            var descContas = dadosNF.numero
                ? 'NF nº ' + dadosNF.numero + (nomeForn ? ' — ' + nomeForn : '')
                : descBase;
            var mesContas = dadosNF.vencimento ? dadosNF.vencimento.slice(0, 7) : mesAtual();
            var gContas = geradoDe(info, 'contas');
            var contas = ler('contas_comercio', []);
            if (!Array.isArray(contas)) contas = [];
            var conta = gContas ? contas.find(function (c) {
                return String(c.id) === String(gContas.id);
            }) : null;
            if (restanteAposCorrecao > 0) {
                if (conta) {
                    conta.descricao = descContas;
                    conta.valor = restanteAposCorrecao;
                    conta.documento = dadosNF.numero;
                    conta.mes = mesContas;
                    conta.tipo = 'pagar';
                    gravar('contas_comercio', contas);
                } else {
                    trocarGerado('contas', lancarContas({
                        origem: origem, descricao: descContas,
                        valor: restanteAposCorrecao, documento: dadosNF.numero,
                        mes: mesContas, tipo: 'pagar'
                    }));
                }
            } else if (conta) {
                apagarConta(conta.id);
                trocarGerado('contas', null);
            }
            // Fiscal: imposto/base da compra e entidade citando a NF.
            var entidadeFiscal = (nomeForn || descBase) +
                (dadosNF.numero ? ' — NF nº ' + dadosNF.numero : '');
            var gFiscal = geradoDe(info, 'fiscal');
            var dadosF = dadosFiscal();
            var nota = gFiscal ? dadosF.notas.find(function (n) {
                return String(n.id) === String(gFiscal.id);
            }) : null;
            if (nota) {
                var classe = dadosF.classes.find(function (c) { return c.nome === nota.classe; }) ||
                    dadosF.classes.find(function (c) { return /anexo\s*i\b/i.test(c.nome || ''); }) ||
                    dadosF.classes[0] || { taxa: 0 };
                var impostoFiscal = dadosNF.imposto > 0
                    ? dadosNF.imposto : arred(total * (Number(classe.taxa) || 0) / 100);
                nota.entidade = entidadeFiscal;
                nota.valorImposto = impostoFiscal;
                nota.valorBase = arred(total - impostoFiscal);
                nota.totalFinal = total;
                gravar('sistema_gestor_fiscal_br', dadosF);
            } else {
                trocarGerado('fiscal', lancarFiscal({
                    origem: origem, tipo: 'ENTRADA', entidade: entidadeFiscal,
                    valor: total, mes: (info.data || hoje()).slice(0, 7),
                    impostoNota: dadosNF.imposto
                }));
            }
            // Produto(s): ultimaEntradaNF acompanha a correção.
            var estoque = ler('estoque', []) || [];
            (info.produtoIds || [info.produtoId]).forEach(function (id) {
                var prod = estoque.find(function (p) { return p.id === id; });
                if (prod) {
                    var anterior = prod.ultimaEntradaNF || {};
                    prod.ultimaEntradaNF = {
                        numero: dadosNF.numero, vencimento: dadosNF.vencimento,
                        valorPagar: dadosNF.valorPagar, imposto: dadosNF.imposto,
                        total: total, itens: anterior.itens,
                        data: anterior.data || info.data || hoje()
                    };
                }
            });
            gravar('estoque', estoque);
            info.nf = dadosNF;
            info.valorPagoTotal = totalPagoNota;
            info.baixada = totalPagoNota > 0 && restanteAposCorrecao <= 0;
            info.desc = descBase;
            info.nomeForn = nomeForn;
            info.gerados = gerados;
            info.corrigidaEm = hoje();
            registrarEvento(origem, info);
            cancelarCorrecaoNota();
            desenharNotasRecentes();
            alert('Nota corrigida! O imposto, o vencimento e o valor a pagar foram ' +
                'atualizados no Contas a Pagar, no Gestor Fiscal e no ERP, sem duplicar nada.');
        }
        function montarPainelNotasRecentes() {
            var form = campo('estoqueForm');
            if (!form || campo('painelNotasNF')) return;
            painelNotasRecentes = document.createElement('div');
            painelNotasRecentes.id = 'painelNotasNF';
            painelNotasRecentes.style.cssText = 'margin-top:14px;border:1px solid #9db8d2;' +
                'border-radius:10px;padding:10px;';
            painelNotasRecentes.innerHTML =
                '<strong>🧾 Corrigir entrada de nota fiscal</strong>' +
                '<p style="margin:6px 0;">Esqueceu o imposto ou errou algum dado da nota? ' +
                'Clique em <strong>Corrigir</strong> na entrada, confira os campos da NF acima e ' +
                'salve — o Contas a Pagar, o Gestor Fiscal e o ERP são ajustados sem duplicar. ' +
                'O estoque não muda.</p>' +
                '<div id="bannerCorrecaoNota" style="display:none;border:1px solid #0b2a4a;' +
                'border-radius:10px;padding:10px;margin:8px 0;background:#eaf2fb;">' +
                '<span id="rotuloCorrecaoNota"></span>' +
                '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">' +
                '<button type="button" id="btnSalvarCorrecaoNota" ' +
                'style="background:#0b2a4a;color:#fff;border:none;border-radius:8px;' +
                'padding:8px 14px;font-weight:bold;cursor:pointer;">Salvar correção da nota</button>' +
                '<button type="button" id="btnCancelarCorrecaoNota" ' +
                'style="background:#343a40;color:#fff;border:none;border-radius:8px;' +
                'padding:8px 14px;cursor:pointer;">Cancelar</button></div></div>' +
                '<div id="listaNotasRecentes"></div>';
            var btnSalvar = campo('btnSalvarProduto');
            if (btnSalvar && btnSalvar.parentNode === form) {
                form.insertBefore(painelNotasRecentes, btnSalvar);
            } else {
                form.appendChild(painelNotasRecentes);
            }
            campo('btnSalvarCorrecaoNota').addEventListener('click', salvarCorrecaoNota);
            campo('btnCancelarCorrecaoNota').addEventListener('click', cancelarCorrecaoNota);
            desenharNotasRecentes();
        }
        montarPainelNotasRecentes();

        var salvarProdutoOriginal = window.salvarProduto;
        if (typeof salvarProdutoOriginal === 'function') {
            window.salvarProduto = function (e) {
                if (corrigindoNotaOrigem) {
                    if (e && e.preventDefault) e.preventDefault();
                    alert('Você está corrigindo uma nota fiscal já lançada. Confira os campos da NF ' +
                        'acima e clique em "Salvar correção da nota", ou cancele a correção.');
                    return;
                }
                var corrigindo = (typeof editandoProdutoId !== 'undefined' && !!editandoProdutoId);
                if (!corrigindo && itensNota.length) {
                    confirmarNota(e);
                    return;
                }
                var nome = (document.getElementById('nomeProduto') || {}).value || '';
                var qtd = parseInt((document.getElementById('quantidade') || {}).value);
                var custo = parseFloat((document.getElementById('precoEntrada') || {}).value);
                var idForn = (document.getElementById('idFornecedorInput') || {}).value || '';
                var idInf = parseInt((document.getElementById('idBusca') || {}).value);
                var valor = (qtd > 0 && custo > 0) ? arred(qtd * custo) : 0;
                var dadosNF = null;
                if (!corrigindo) {
                    dadosNF = lerDadosNF(valor);
                    if (!dadosNF) {
                        if (e && e.preventDefault) e.preventDefault();
                        return;
                    }
                }
                var antes = {};
                (ler('estoque', []) || []).forEach(function (p) { antes[p.id] = p.qtd; });
                var r = salvarProdutoOriginal.apply(this, arguments);
                try {
                    // Correção pelo lápis não é entrada: não gera nada.
                    if (!corrigindo && qtd > 0 && custo > 0) {
                        var estoque = ler('estoque', []) || [];
                        var produto = estoque.find(function (p) {
                            return p.id === idInf || p.nome === nome;
                        });
                        var entrou = produto &&
                            (antes[produto.id] === undefined || produto.qtd > antes[produto.id]);
                        if (entrou) {
                            // Dados da NF gravados junto ao produto
                            // (compatível: backup único leva no estoque).
                            if (dadosNF && (dadosNF.numero || dadosNF.vencimento ||
                                    dadosNF.imposto > 0)) {
                                produto.ultimaEntradaNF = {
                                    numero: dadosNF.numero,
                                    vencimento: dadosNF.vencimento,
                                    valorPagar: dadosNF.valorPagar,
                                    imposto: dadosNF.imposto,
                                    total: valor, data: hoje()
                                };
                                gravar('estoque', estoque);
                            }
                            if (ligada()) {
                                var nomeForn = nomeFornecedor(idForn);
                                gerarIntegracaoEntrada({
                                    valor: valor, dadosNF: dadosNF, nomeForn: nomeForn,
                                    desc: 'Entrada de mercadoria — ' + nome +
                                        (nomeForn ? ' (' + nomeForn + ')' : ''),
                                    entidadeFiscal: nome,
                                    produtoIds: [produto.id]
                                });
                            }
                            limparCamposNF();
                            desenharNotasRecentes();
                        }
                    }
                } catch (err) { /* integração nunca quebra a entrada */ }
                return r;
            };
            // CORREÇÃO 2.2 (causa do bug): o script do módulo ligou o
            // formulário à função original por referência
            // (fProd.onsubmit = salvarProduto) antes deste arquivo
            // envolver window.salvarProduto. Sem religar aqui, o
            // clique em "Confirmar Entrada" chamava a função original
            // e a integração nunca rodava (estoque salvava, mas nada
            // caía no Contas/Fiscal/ERP).
            var formEntrada = document.getElementById('estoqueForm');
            if (formEntrada) formEntrada.onsubmit = window.salvarProduto;
        }

        var removerOriginal = window.removerDado;
        if (typeof removerOriginal === 'function') {
            window.removerDado = function (chave, id) {
                var eventos = [];
                if (chave === 'estoque') {
                    var r0 = registro();
                    Object.keys(r0.eventos).forEach(function (origem) {
                        var info = r0.eventos[origem];
                        if (info && info.tipo === 'entrada' &&
                            (info.produtoId === id ||
                             (info.produtoIds && info.produtoIds.indexOf(id) !== -1)) &&
                            info.gerados && info.gerados.length) {
                            eventos.push({ origem: origem, info: info });
                        }
                    });
                }
                var apagarTudo = false;
                if (eventos.length) {
                    apagarTudo = confirm('Este produto tem lançamentos gerados pela integração ' +
                        'no ERP, no Contas a Pagar e no Gestor Fiscal.\n\n' +
                        'OK = apagar o produto E os lançamentos gerados.\n' +
                        'Cancelar = apagar só o produto (os lançamentos ficam).');
                }
                var r = removerOriginal.apply(this, arguments);
                try {
                    var aindaExiste = (ler('estoque', []) || []).some(function (p) { return p.id === id; });
                    if (apagarTudo && !aindaExiste) {
                        var reg = registro();
                        eventos.forEach(function (ev) {
                            apagarGerados(ev.info, null);
                            delete reg.eventos[ev.origem];
                        });
                        gravar(CHAVE, reg);
                    }
                } catch (e) {}
                return r;
            };
        }
    }

    // ================= CONTAS A PAGAR =================
    if (caminho.indexOf('/modulos/contas/') !== -1) {
        function gerarERPDeConta(conta, origem) {
            var pessoa = null;
            if (conta.tipo === 'pagar') {
                pessoa = pessoaExistente(conta.descricao, 'fornecedor');
                return lancarERP({
                    origem: origem, data: dataDoMes(conta.mes),
                    desc: conta.descricao, valor: conta.valor,
                    dCode: pessoa ? '2.01.01.001' : '2.01.05.002',
                    dName: pessoa ? 'Fornecedores Nacionais' : 'Contas a Pagar',
                    dTipo: 'P', pessoaD: pessoa,
                    cCode: '1.01.01.001', cName: 'Caixa Geral', cTipo: 'A'
                });
            }
            pessoa = pessoaExistente(conta.descricao, 'cliente');
            return lancarERP({
                origem: origem, data: dataDoMes(conta.mes),
                desc: conta.descricao, valor: conta.valor,
                dCode: '1.01.01.001', dName: 'Caixa Geral', dTipo: 'A',
                cCode: '1.01.02.001', cName: 'Clientes Nacionais', cTipo: 'A',
                pessoaC: pessoa
            });
        }
        // Editar a origem atualiza o lançamento gerado, sem duplicar.
        function atualizarERPDeConta(conta, origem) {
            var lanc = ler('lanc_v3', []);
            if (!Array.isArray(lanc)) lanc = [];
            var existente = lanc.find(function (l) { return l && l.integracao === origem; });
            if (!existente) return gerarERPDeConta(conta, origem);
            var pessoa = conta.tipo === 'pagar'
                ? pessoaExistente(conta.descricao, 'fornecedor')
                : pessoaExistente(conta.descricao, 'cliente');
            existente.data = dataDoMes(conta.mes);
            existente.desc = conta.descricao;
            existente.valor = Math.round(arred(conta.valor) * 100);
            if (conta.tipo === 'pagar') {
                existente.d = contaId(pessoa ? '2.01.01.001' : '2.01.05.002',
                    pessoa ? 'Fornecedores Nacionais' : 'Contas a Pagar', 'P');
                existente.c = contaId('1.01.01.001', 'Caixa Geral', 'A');
                existente.pessoaD = pessoa; existente.pessoaC = null;
            } else {
                existente.d = contaId('1.01.01.001', 'Caixa Geral', 'A');
                existente.c = contaId('1.01.02.001', 'Clientes Nacionais', 'A');
                existente.pessoaD = null; existente.pessoaC = pessoa;
            }
            gravar('lanc_v3', lanc);
            return existente.id;
        }

        // ---- Baixar/Pagar nota de entrada (2.9) ----
        // Botão na linha do Pagar gerado pela entrada de NF. Um
        // toque confirma valor pago (parcial permitido) e data, e
        // faz tudo: ERP débito Fornecedores (pessoa no Conta
        // Corrente) contra crédito Caixa, pagamento registrado no
        // Contas no mês do pagamento e lançamento gerado removido
        // (quitado) ou reduzido ao restante (parcial). Pagar manual
        // não ganha botão: ele já é o pagamento e já gerou o ERP.
        function eventoEntradaDaConta(conta) {
            if (!conta || !conta.integracao) return null;
            var info = registro().eventos[conta.integracao];
            return (info && info.tipo === 'entrada')
                ? { origem: conta.integracao, info: info } : null;
        }
        function nomeFornecedorBaixa(conta, info) {
            if (info && info.nomeForn) return info.nomeForn;
            var m = /—\s*(.+)$/.exec((conta && conta.descricao) || '');
            return m ? m[1].trim() : '';
        }
        function escaparBaixa(texto) {
            return String(texto == null ? '' : texto)
                .replace(/&/g, '&amp;').replace(/</g, '&lt;')
                .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        }
        function dataBRBaixa(iso) {
            return iso ? iso.split('-').reverse().join('/') : '';
        }
        function parseDataBaixa(texto) {
            var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(texto || '').trim());
            if (!m) return null;
            var dia = Number(m[1]), mes = Number(m[2]), ano = Number(m[3]);
            var d = new Date(ano, mes - 1, dia);
            if (d.getFullYear() !== ano || d.getMonth() !== mes - 1 || d.getDate() !== dia) return null;
            return ano + '-' + String(mes).padStart(2, '0') + '-' + String(dia).padStart(2, '0');
        }
        function fecharBaixa() {
            var modal = document.getElementById('modalBaixarNota');
            if (modal) modal.remove();
        }
        function abrirBaixa(contaId) {
            if (!ligada()) {
                alert('A integração automática está desligada. Ligue na tela inicial ' +
                    'do Gestão Integrada para baixar a nota (assim o pagamento cai no ERP). ' +
                    'Nada foi alterado.');
                return;
            }
            var lista = ler('contas_comercio', []) || [];
            var conta = lista.find(function (c) { return String(c.id) === String(contaId); });
            var ev = eventoEntradaDaConta(conta);
            if (!conta || !ev) {
                alert('Essa nota não foi encontrada. Atualize a tela e tente de novo.');
                return;
            }
            var restante = arred(conta.valor);
            if (!(restante > 0)) {
                alert('Essa nota já está baixada.');
                return;
            }
            fecharBaixa();
            var nomeForn = nomeFornecedorBaixa(conta, ev.info);
            var jaPago = totalPagoEvento(ev.info);
            // Pagamento manual antigo da mesma nota (jeito anterior
            // à 2.9): avisa para não baixar duas vezes sem querer.
            var manualExistente = lista.some(function (c) {
                return c && String(c.id) !== String(conta.id) && !c.integracao &&
                    c.tipo === 'pagar' &&
                    ((conta.documento && c.documento === conta.documento) ||
                     c.descricao === conta.descricao);
            });
            var modal = document.createElement('div');
            modal.id = 'modalBaixarNota';
            modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);' +
                'display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px;';
            modal.innerHTML =
                '<div style="background:#fff;color:#111;border-radius:14px;max-width:420px;width:100%;' +
                'padding:18px;box-shadow:0 10px 30px rgba(0,0,0,.35);">' +
                '<h2 style="margin:0 0 8px;">💸 Baixar/Pagar nota</h2>' +
                '<p style="margin:6px 0;"><strong>' + escaparBaixa(conta.descricao) + '</strong>' +
                (nomeForn ? '<br>Fornecedor: ' + escaparBaixa(nomeForn) : '') +
                '<br>Restante a pagar: <strong>' + fmt(restante) + '</strong>' +
                (jaPago > 0 ? '<br>Já pago desta nota: ' + fmt(jaPago) : '') +
                '</p>' +
                (manualExistente
                    ? '<p style="margin:8px 0;padding:8px;border:1px solid #b58900;border-radius:8px;' +
                      'background:#fff8e1;">Atenção: já existe um pagamento lançado na mão para ' +
                      'esta nota. Confira para não pagar duas vezes.</p>'
                    : '') +
                '<label style="display:block;margin:10px 0 4px;">Valor pago (R$) — pode ser parcial</label>' +
                '<input type="number" id="baixaValor" step="0.01" min="0" value="' +
                restante.toFixed(2) + '" style="width:100%;padding:10px;border:1px solid #9db8d2;' +
                'border-radius:8px;box-sizing:border-box;">' +
                '<label style="display:block;margin:10px 0 4px;">Data do pagamento (DD/MM/AAAA)</label>' +
                '<input type="text" id="baixaData" inputmode="numeric" placeholder="DD/MM/AAAA" value="' +
                dataBRBaixa(hoje()) + '" style="width:100%;padding:10px;border:1px solid #9db8d2;' +
                'border-radius:8px;box-sizing:border-box;">' +
                '<p style="margin:10px 0;">Confirmando, o ERP baixa o fornecedor contra o Caixa e ' +
                'o Contas registra o pagamento. Se pagar tudo, a nota sai da lista; se pagar uma ' +
                'parte, fica só o restante.</p>' +
                '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '<button type="button" id="btnConfirmarBaixa" style="background:#0b2a4a;color:#fff;' +
                'border:none;border-radius:8px;padding:10px 16px;font-weight:bold;cursor:pointer;">' +
                'Confirmar baixa</button>' +
                '<button type="button" id="btnCancelarBaixa" style="background:#343a40;color:#fff;' +
                'border:none;border-radius:8px;padding:10px 16px;cursor:pointer;">Cancelar</button>' +
                '</div></div>';
            document.body.appendChild(modal);
            var elData = document.getElementById('baixaData');
            elData.addEventListener('input', function () {
                var digitos = String(elData.value || '').replace(/\D/g, '').slice(0, 8);
                var out = digitos;
                if (digitos.length > 4) out = digitos.slice(0, 2) + '/' + digitos.slice(2, 4) + '/' + digitos.slice(4);
                else if (digitos.length > 2) out = digitos.slice(0, 2) + '/' + digitos.slice(2);
                elData.value = out;
            });
            document.getElementById('btnCancelarBaixa').addEventListener('click', fecharBaixa);
            modal.addEventListener('click', function (e) {
                if (e.target === modal) fecharBaixa();
            });
            document.getElementById('btnConfirmarBaixa').addEventListener('click', function () {
                confirmarBaixa(conta.id);
            });
            var elValor = document.getElementById('baixaValor');
            if (elValor) elValor.focus();
        }
        function confirmarBaixa(contaId) {
            if (!ligada()) {
                alert('A integração automática está desligada. Ligue na tela inicial ' +
                    'do Gestão Integrada para baixar a nota. Nada foi alterado.');
                return;
            }
            var lista = ler('contas_comercio', []) || [];
            var conta = lista.find(function (c) { return String(c.id) === String(contaId); });
            var ev = eventoEntradaDaConta(conta);
            if (!conta || !ev) {
                fecharBaixa();
                alert('Essa nota não foi encontrada. Atualize a tela e tente de novo.');
                return;
            }
            var restante = arred(conta.valor);
            var elValor = document.getElementById('baixaValor');
            var elData = document.getElementById('baixaData');
            var valor = arred(parseFloat(elValor && elValor.value));
            if (!(valor > 0)) {
                alert('Informe o valor pago.');
                if (elValor) elValor.focus();
                return;
            }
            if (valor > restante + 0.001) {
                alert('O valor pago (' + fmt(valor) + ') é maior que o restante da nota (' +
                    fmt(restante) + '). Corrija o valor.');
                if (elValor) elValor.focus();
                return;
            }
            var dataPag = parseDataBaixa(elData && elData.value);
            if (!dataPag) {
                alert('Data do pagamento inválida. Digite no formato DD/MM/AAAA.');
                if (elData) elData.focus();
                return;
            }
            var nomeForn = nomeFornecedorBaixa(conta, ev.info);
            var pessoa = nomeForn
                ? pessoaId(nomeForn, 'fornecedor')
                : pessoaExistente(conta.descricao, 'fornecedor');
            var descPag = conta.documento
                ? 'Pagamento NF nº ' + conta.documento + (nomeForn ? ' — ' + nomeForn : '')
                : 'Pagamento — ' + conta.descricao;
            var pagamentoId = uid('pag');
            var origemPag = ev.origem + '-pagamento-' + pagamentoId;
            // ERP: baixa do fornecedor contra o Caixa, uma vez só
            // (origem única do pagamento; nunca duplica ao reabrir).
            var erpId = lancarERP({
                origem: origemPag, data: dataPag, desc: descPag, valor: valor,
                dCode: pessoa ? '2.01.01.001' : '2.01.05.002',
                dName: pessoa ? 'Fornecedores Nacionais' : 'Contas a Pagar',
                dTipo: 'P', pessoaD: pessoa,
                cCode: '1.01.01.001', cName: 'Caixa Geral', cTipo: 'A'
            });
            // Contas: registro do pagamento no mês em que pagou.
            var contasPagId = lancarContas({
                origem: origemPag, descricao: descPag, valor: valor,
                documento: conta.documento || '',
                mes: dataPag.slice(0, 7), tipo: 'pagar', data: dataPag
            });
            // Lançamento gerado: quitado sai; parcial fica o restante.
            lista = ler('contas_comercio', []) || [];
            var idx = lista.findIndex(function (c) { return String(c.id) === String(conta.id); });
            var restanteDepois = arred(restante - valor);
            if (idx !== -1) {
                if (restanteDepois <= 0) lista.splice(idx, 1);
                else lista[idx].valor = restanteDepois;
                gravar('contas_comercio', lista);
            }
            // Registro da baixa junto ao evento da entrada (vai no
            // backup único; corrigir a NF depois só recria o resto).
            var reg = registro();
            var info = reg.eventos[ev.origem] || ev.info;
            if (!Array.isArray(info.pagamentos)) info.pagamentos = [];
            info.pagamentos.push({
                id: pagamentoId, valor: valor, data: dataPag,
                mes: dataPag.slice(0, 7), erpId: erpId, contasId: contasPagId
            });
            info.valorPagoTotal = totalPagoEvento(info);
            var totalAPagar = info.nf && info.nf.valorPagar != null
                ? info.nf.valorPagar : info.valor;
            info.baixada = arred(totalAPagar - info.valorPagoTotal) <= 0;
            reg.eventos[ev.origem] = info;
            gravar(CHAVE, reg);
            fecharBaixa();
            try {
                // Recarrega a lista do módulo com os dados atuais.
                contas = carregarContas();
            } catch (e) {}
            if (typeof atualizarInterface === 'function') atualizarInterface();
            alert(restanteDepois <= 0
                ? 'Nota baixada! Pagamento de ' + fmt(valor) + ' registrado no Contas e ' +
                  'fornecedor baixado no ERP.'
                : 'Pagamento parcial registrado: ' + fmt(valor) + '. ' +
                  'Restante da nota: ' + fmt(restanteDepois) + '.');
        }

        // ---- Baixa do cartão pela operadora (2.11) ----
        // Venda no débito/crédito debita Cartões a Receber. Quando a
        // operadora paga, a contabilidade baixa aqui, na linha do
        // Receber da venda: Bancos pelo líquido + Taxas Bancárias
        // pela taxa da operadora (configurável por débito/crédito,
        // guardada e reaproveitada), contra Cartões a Receber pelo
        // bruto. No Contas, o Receber gerado sai (ou fica o restante)
        // e entra o recebimento líquido — sem contar duas vezes.
        function eventoCartaoDaConta(conta) {
            if (!conta || !conta.integracao) return null;
            var info = registro().eventos[conta.integracao];
            return (info && info.tipo === 'venda' && !info.cancelada &&
                (info.formaPagamento === 'debito' || info.formaPagamento === 'credito'))
                ? { origem: conta.integracao, info: info } : null;
        }
        function configPagamentoIntegracao() {
            var c = ler('gestao_integrada_pagamento', null);
            return (c && typeof c === 'object') ? c : {};
        }
        function fecharBaixaCartao() {
            var modal = document.getElementById('modalBaixarCartao');
            if (modal) modal.remove();
        }
        function abrirBaixaCartao(contaId) {
            if (!ligada()) {
                alert('A integração automática está desligada. Ligue na tela inicial ' +
                    'do Gestão Integrada para baixar o cartão (assim a baixa cai no ERP). ' +
                    'Nada foi alterado.');
                return;
            }
            var lista = ler('contas_comercio', []) || [];
            var conta = lista.find(function (c) { return String(c.id) === String(contaId); });
            var ev = eventoCartaoDaConta(conta);
            if (!conta || !ev) {
                alert('Essa venda de cartão não foi encontrada. Atualize a tela e tente de novo.');
                return;
            }
            var restante = arred(conta.valor);
            if (!(restante > 0)) { alert('Esse cartão já está baixado.'); return; }
            fecharBaixaCartao();
            var forma = ev.info.formaPagamento;
            var rotuloForma = forma === 'debito' ? 'Cartão de Débito' : 'Cartão de Crédito';
            var config = configPagamentoIntegracao();
            var taxaSalva = forma === 'debito' ? config.taxaDebito : config.taxaCredito;
            var modal = document.createElement('div');
            modal.id = 'modalBaixarCartao';
            modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);' +
                'display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px;';
            modal.innerHTML =
                '<div style="background:#fff;color:#111;border-radius:14px;max-width:440px;width:100%;' +
                'padding:18px;box-shadow:0 10px 30px rgba(0,0,0,.35);">' +
                '<h2 style="margin:0 0 8px;">💳 Baixar cartão — operadora pagou</h2>' +
                '<p style="margin:6px 0;"><strong>' + escaparBaixa(conta.descricao) + '</strong>' +
                '<br>' + rotuloForma + ' · Restante a receber: <strong>' + fmt(restante) + '</strong></p>' +
                '<label style="display:block;margin-top:10px;">Valor bruto baixado (R$):' +
                '<input type="number" step="0.01" min="0" id="baixaCartaoValor" value="' +
                restante.toFixed(2) + '" style="width:100%;padding:10px;margin-top:4px;"></label>' +
                '<label style="display:block;margin-top:10px;">Taxa da operadora (%) — ' +
                (forma === 'debito' ? 'débito' : 'crédito') + ':' +
                '<input type="number" step="0.01" min="0" id="baixaCartaoTaxa" placeholder="Ex.: ' +
                (forma === 'debito' ? '1,99' : '3,49') + '" value="' +
                (taxaSalva === undefined || taxaSalva === null ? '' : taxaSalva) +
                '" style="width:100%;padding:10px;margin-top:4px;"></label>' +
                '<label style="display:block;margin-top:10px;">Data do recebimento (DD/MM/AAAA):' +
                '<input type="text" id="baixaCartaoData" inputmode="numeric" maxlength="10" value="' +
                dataBRBaixa(hoje()) + '" style="width:100%;padding:10px;margin-top:4px;"></label>' +
                '<p id="baixaCartaoLiquido" style="margin:10px 0;font-weight:bold;"></p>' +
                '<div style="display:flex;gap:10px;margin-top:14px;">' +
                '<button type="button" id="btnCancelarBaixaCartao" style="flex:1;background:#d7dee6;color:#111;' +
                'border:none;border-radius:10px;padding:14px;font-size:16px;font-weight:bold;cursor:pointer;">Cancelar</button>' +
                '<button type="button" id="btnConfirmarBaixaCartao" style="flex:1;background:#0b2a4a;color:#fff;' +
                'border:none;border-radius:10px;padding:14px;font-size:16px;font-weight:bold;cursor:pointer;">Confirmar baixa</button>' +
                '</div></div>';
            document.body.appendChild(modal);
            function atualizarLiquido() {
                var bruto = parseFloat(document.getElementById('baixaCartaoValor').value) || 0;
                var taxa = parseFloat(document.getElementById('baixaCartaoTaxa').value);
                var el = document.getElementById('baixaCartaoLiquido');
                if (!(bruto > 0) || isNaN(taxa)) { el.textContent = ''; return; }
                var taxaValor = arred(bruto * taxa / 100);
                el.textContent = 'Taxa: ' + fmt(taxaValor) +
                    ' · Cai no banco: ' + fmt(arred(bruto - taxaValor));
            }
            ['baixaCartaoValor', 'baixaCartaoTaxa'].forEach(function (id) {
                document.getElementById(id).addEventListener('input', atualizarLiquido);
            });
            atualizarLiquido();
            document.getElementById('btnCancelarBaixaCartao')
                .addEventListener('click', fecharBaixaCartao);
            document.getElementById('btnConfirmarBaixaCartao')
                .addEventListener('click', function () {
                    confirmarBaixaCartao(conta.id);
                });
        }
        function confirmarBaixaCartao(contaId) {
            var lista = ler('contas_comercio', []) || [];
            var conta = lista.find(function (c) { return String(c.id) === String(contaId); });
            var ev = eventoCartaoDaConta(conta);
            if (!conta || !ev) { fecharBaixaCartao(); return; }
            var restante = arred(conta.valor);
            var campoValor = document.getElementById('baixaCartaoValor');
            var campoTaxa = document.getElementById('baixaCartaoTaxa');
            var campoData = document.getElementById('baixaCartaoData');
            var bruto = arred(parseFloat(campoValor.value));
            if (!(bruto > 0) || bruto > restante + 0.001) {
                alert('Informe o valor bruto baixado, até o restante de ' + fmt(restante) + '.');
                campoValor.focus();
                return;
            }
            if (campoTaxa.value === '' || isNaN(parseFloat(campoTaxa.value))) {
                alert('Informe a taxa da operadora em % (0 se não tiver taxa). ' +
                    'Ela fica guardada para as próximas baixas.');
                campoTaxa.focus();
                return;
            }
            var taxaPercentual = parseFloat(campoTaxa.value);
            if (taxaPercentual < 0 || taxaPercentual >= 100) {
                alert('A taxa precisa ser de 0% até menos de 100%.');
                campoTaxa.focus();
                return;
            }
            var dataReceb = parseDataBaixa(campoData.value);
            if (!dataReceb) {
                alert('Informe a data do recebimento no formato DD/MM/AAAA.');
                campoData.focus();
                return;
            }
            var forma = ev.info.formaPagamento;
            var rotuloForma = forma === 'debito' ? 'Cartão de Débito' : 'Cartão de Crédito';
            var taxaValor = arred(bruto * taxaPercentual / 100);
            var liquido = arred(bruto - taxaValor);
            var baixaId = uid('cartao');
            var origemBaixa = ev.origem + '-baixa-cartao-' + baixaId;
            var descBaixa = 'Recebimento cartão' +
                (ev.info.cupom ? ' — Cupom nº ' + ev.info.cupom : '') +
                ' (' + rotuloForma + ')';
            // ERP: Bancos pelo líquido contra Cartões a Receber;
            // taxa como despesa contra Cartões a Receber. Juntos,
            // baixam o bruto uma vez só.
            var erpBancoId = lancarERP({
                origem: origemBaixa + '-banco', data: dataReceb, desc: descBaixa,
                valor: liquido,
                dCode: '1.01.01.002', dName: 'Bancos Conta Movimento', dTipo: 'A',
                cCode: '1.01.02.002', cName: 'Cartões de Crédito a Receber', cTipo: 'A'
            });
            var erpTaxaId = null;
            if (taxaValor > 0) {
                erpTaxaId = lancarERP({
                    origem: origemBaixa + '-taxa', data: dataReceb,
                    desc: 'Taxa da operadora' +
                        (ev.info.cupom ? ' — Cupom nº ' + ev.info.cupom : '') +
                        ' (' + rotuloForma + ' ' + taxaPercentual + '%)',
                    valor: taxaValor,
                    dCode: '4.02.03.002', dName: 'Taxas Bancárias', dTipo: 'D',
                    cCode: '1.01.02.002', cName: 'Cartões de Crédito a Receber', cTipo: 'A'
                });
            }
            // Contas: recebimento líquido no mês em que caiu.
            var contasRecebId = lancarContas({
                origem: origemBaixa, descricao: descBaixa, valor: liquido,
                documento: ev.info.cupom ? String(ev.info.cupom) : (conta.documento || ''),
                mes: dataReceb.slice(0, 7), tipo: 'receber', data: dataReceb
            });
            // Receber gerado da venda: quitado sai; parcial fica o resto.
            lista = ler('contas_comercio', []) || [];
            var idx = lista.findIndex(function (c) { return String(c.id) === String(conta.id); });
            var restanteDepois = arred(restante - bruto);
            if (idx !== -1) {
                if (restanteDepois <= 0) lista.splice(idx, 1);
                else lista[idx].valor = restanteDepois;
                gravar('contas_comercio', lista);
            }
            // Taxa guardada para a próxima baixa da mesma forma.
            var config = configPagamentoIntegracao();
            if (forma === 'debito') config.taxaDebito = taxaPercentual;
            else config.taxaCredito = taxaPercentual;
            gravar('gestao_integrada_pagamento', config);
            // Registro da baixa junto ao evento da venda (backup único).
            var reg = registro();
            var info = reg.eventos[ev.origem] || ev.info;
            if (!Array.isArray(info.baixasCartao)) info.baixasCartao = [];
            info.baixasCartao.push({
                id: baixaId, valorBruto: bruto, taxaPercentual: taxaPercentual,
                taxaValor: taxaValor, liquido: liquido, data: dataReceb,
                erpBancoId: erpBancoId, erpTaxaId: erpTaxaId, contasId: contasRecebId
            });
            info.valorBaixadoCartao = arred(info.baixasCartao.reduce(function (s, b) {
                return s + (Number(b.valorBruto) || 0);
            }, 0));
            info.cartaoBaixado = arred((info.valor || 0) - info.valorBaixadoCartao) <= 0;
            reg.eventos[ev.origem] = info;
            gravar(CHAVE, reg);
            fecharBaixaCartao();
            try { contas = carregarContas(); } catch (e) {}
            if (typeof atualizarInterface === 'function') atualizarInterface();
            alert(restanteDepois <= 0
                ? 'Cartão baixado! Caiu no banco ' + fmt(liquido) +
                  (taxaValor > 0 ? ' (taxa da operadora: ' + fmt(taxaValor) + ')' : '') + '.'
                : 'Baixa parcial registrada: caiu no banco ' + fmt(liquido) +
                  '. Restante a receber: ' + fmt(restanteDepois) + '.');
        }
        function injetarBotoesBaixa() {
            var lista = ler('contas_comercio', []) || [];
            document.querySelectorAll('#lista-corpo tr[data-conta-id]').forEach(function (linha) {
                if (linha.querySelector('[data-baixar-nota],[data-baixar-cartao]')) return;
                var conta = lista.find(function (c) {
                    return String(c.id) === String(linha.dataset.contaId);
                });
                if (!conta) return;
                var ehNota = conta.tipo === 'pagar' && eventoEntradaDaConta(conta);
                var ehCartao = conta.tipo === 'receber' && eventoCartaoDaConta(conta);
                if (!ehNota && !ehCartao) return;
                var celula = linha.querySelector('td.no-print') || linha.lastElementChild;
                if (!celula) return;
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.setAttribute(ehNota ? 'data-baixar-nota' : 'data-baixar-cartao',
                    String(conta.id));
                btn.textContent = ehNota ? '💸 Baixar/Pagar' : '💳 Baixar cartão';
                btn.title = ehNota ? 'Baixar/Pagar esta nota'
                    : 'Baixar quando a operadora pagar';
                btn.style.cssText = 'background:#0b2a4a;color:#fff;border:none;border-radius:8px;' +
                    'padding:7px 10px;margin-right:6px;font-weight:bold;cursor:pointer;white-space:nowrap;';
                btn.addEventListener('click', function () {
                    if (ehNota) abrirBaixa(conta.id);
                    else abrirBaixaCartao(conta.id);
                });
                celula.insertBefore(btn, celula.firstChild);
            });
        }
        var atualizarOriginal = window.atualizarInterface;
        if (typeof atualizarOriginal === 'function') {
            window.atualizarInterface = function () {
                var r = atualizarOriginal.apply(this, arguments);
                try { injetarBotoesBaixa(); } catch (e) {}
                return r;
            };
        }
        try { injetarBotoesBaixa(); } catch (e) {}

        var adicionarOriginal = window.adicionarConta;
        if (typeof adicionarOriginal === 'function') {
            window.adicionarConta = function (tipo) {
                var editandoId = (typeof idEmEdicao !== 'undefined') ? idEmEdicao : null;
                var antes = {};
                (ler('contas_comercio', []) || []).forEach(function (c) { antes[c.id] = true; });
                var r = adicionarOriginal.apply(this, arguments);
                try {
                    if (ligada()) {
                        var contas = ler('contas_comercio', []) || [];
                        var conta = null;
                        if (editandoId !== null && editandoId !== undefined) {
                            conta = contas.find(function (c) { return c.id === editandoId; });
                        } else {
                            conta = contas.find(function (c) { return !antes[c.id]; });
                        }
                        // Lançamento que veio da integração (entrada de
                        // mercadoria, imposto) não gera ERP de novo.
                        if (conta && !conta.integracao) {
                            var origem = 'contas-' + conta.id;
                            var erpId = atualizarERPDeConta(conta, origem);
                            registrarEvento(origem, {
                                tipo: 'contas', contaId: conta.id,
                                gerados: [{ modulo: 'erp', id: erpId }]
                            });
                        }
                    }
                } catch (e) { /* integração nunca quebra o lançamento */ }
                return r;
            };
        }

        var excluirOriginal = window.excluirConta;
        if (typeof excluirOriginal === 'function') {
            window.excluirConta = function (id) {
                var contas = ler('contas_comercio', []) || [];
                var conta = contas.find(function (c) { return c.id === id; });
                var origem = 'contas-' + id;
                var info = registro().eventos[origem];
                var apagarTudo = false;
                if (info && info.gerados && info.gerados.length) {
                    apagarTudo = confirm('Este lançamento gerou um lançamento no ERP Contábil ' +
                        'pela integração.\n\nOK = apagar os dois.\n' +
                        'Cancelar = apagar só este (o do ERP fica).');
                }
                var r = excluirOriginal.apply(this, arguments);
                try {
                    var aindaExiste = (ler('contas_comercio', []) || [])
                        .some(function (c) { return c.id === id; });
                    if (!aindaExiste) {
                        if (apagarTudo && info) {
                            apagarGerados(info, null);
                            var reg = registro();
                            delete reg.eventos[origem];
                            gravar(CHAVE, reg);
                        }
                        if (conta && conta.integracao) limparGeradoDoRegistro('contas', id);
                    }
                } catch (e) {}
                return r;
            };
        }
    }

    // ================= GESTOR FISCAL =================
    if (caminho.indexOf('/modulos/fiscal/') !== -1) {
        function lancarImpostoDoMes(mes) {
            if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes || '')) {
                alert('Informe o mês do imposto.');
                return;
            }
            if (!ligada()) {
                alert('A integração automática está desligada. Ligue na tela inicial ' +
                    'do Gestão Integrada para lançar o imposto.');
                return;
            }
            var d = dadosFiscal();
            var imposto = arred(d.notas
                .filter(function (n) { return n.tipo === 'SAIDA' && n.mes === mes; })
                .reduce(function (s, n) { return s + (Number(n.valorImposto) || 0); }, 0));
            if (imposto <= 0) {
                alert('Não há imposto apurado em ' + mes.split('-').reverse().join('/') +
                    ' (nenhuma venda com imposto nesse mês). Nada foi lançado.');
                return;
            }
            var reg = registro();
            var jaLancado = reg.impostoPorMes[mes];
            if (jaLancado) {
                if (!confirm('O imposto de ' + mes.split('-').reverse().join('/') +
                    ' já foi lançado (' + fmt(jaLancado.valor) + ') no Contas a Pagar e no ERP.\n\n' +
                    'OK = substituir pelo valor atual (' + fmt(imposto) + ').\n' +
                    'Cancelar = manter o lançamento anterior.')) return;
                apagarConta(jaLancado.contasId);
                apagarLancERP(jaLancado.erpId);
                delete reg.impostoPorMes[mes];
                gravar(CHAVE, reg);
            }
            var origem = 'imposto-' + mes;
            var desc = 'Imposto do mês ' + mes.split('-').reverse().join('/') +
                ' (Simples Nacional)';
            var contasId = lancarContas({
                origem: origem, descricao: desc, valor: imposto, mes: mes, tipo: 'pagar'
            });
            var erpId = lancarERP({
                origem: origem, data: ultimoDiaDoMes(mes), desc: desc, valor: imposto,
                dCode: '4.02.01.013', dName: 'Impostos e Taxas', dTipo: 'D',
                cCode: '2.01.03.001', cName: 'Simples Nacional a Recolher', cTipo: 'P'
            });
            reg = registro();
            reg.impostoPorMes[mes] = { valor: imposto, contasId: contasId, erpId: erpId };
            gravar(CHAVE, reg);
            registrarEvento(origem, {
                tipo: 'imposto', mes: mes, valor: imposto,
                gerados: [
                    { modulo: 'contas', id: contasId },
                    { modulo: 'erp', id: erpId }
                ]
            });
            alert('Imposto de ' + mes.split('-').reverse().join('/') + ' lançado: ' +
                fmt(imposto) + ' no Contas a Pagar e no ERP Contábil.');
        }
        window.gestaoIntegradaLancarImposto = lancarImpostoDoMes;

        // Botão visível novo (único acréscimo de tela no módulo).
        function montarBotaoImposto() {
            if (document.getElementById('integracao-imposto')) return;
            var dash = document.querySelector('.dashboard');
            if (!dash) return;
            var caixa = document.createElement('div');
            caixa.id = 'integracao-imposto';
            caixa.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;' +
                'margin:14px 0;padding:14px;border:1px solid #9db8d2;border-radius:12px;';
            caixa.innerHTML =
                '<strong>Lançar imposto do mês</strong>' +
                '<input type="month" id="integracao-mes-imposto" value="' + mesAtual() + '">' +
                '<button type="button" id="integracao-btn-imposto" ' +
                'style="background:#0b2a4a;color:#fff;border:none;border-radius:10px;' +
                'padding:10px 18px;font-weight:bold;cursor:pointer;">Lançar no Contas a Pagar e no ERP</button>' +
                '<small>Uma vez por mês; se já lançou, ele avisa antes de substituir.</small>';
            dash.parentNode.insertBefore(caixa, dash.nextSibling);
            document.getElementById('integracao-btn-imposto').addEventListener('click', function () {
                lancarImpostoDoMes(document.getElementById('integracao-mes-imposto').value);
            });
        }
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', montarBotaoImposto);
        } else {
            montarBotaoImposto();
        }

        var apagarNotaOriginal = window.apagarNota;
        if (typeof apagarNotaOriginal === 'function') {
            window.apagarNota = function (id) {
                var d = dadosFiscal();
                var nota = d.notas.find(function (n) { return n.id === id; });
                var info = nota && nota.integracao ? registro().eventos[nota.integracao] : null;
                var apagarTudo = false;
                if (info && info.gerados && info.gerados.length > 1) {
                    apagarTudo = confirm('Esta nota veio da integração e gerou lançamentos ' +
                        'nos outros módulos.\n\nOK = apagar a nota E os lançamentos gerados.\n' +
                        'Cancelar = apagar só a nota (os outros ficam).');
                }
                var r = apagarNotaOriginal.apply(this, arguments);
                try {
                    var aindaExiste = dadosFiscal().notas.some(function (n) { return n.id === id; });
                    if (!aindaExiste && nota && nota.integracao) {
                        if (apagarTudo && info) {
                            apagarGerados(info, 'fiscal');
                            var reg = registro();
                            delete reg.eventos[nota.integracao];
                            gravar(CHAVE, reg);
                        } else {
                            limparGeradoDoRegistro('fiscal', id);
                        }
                    }
                } catch (e) {}
                return r;
            };
        }
    }

    // ================= ERP CONTÁBIL =================
    if (caminho.indexOf('/modulos/erp/') !== -1) {
        var excluirLancOriginal = window.excluirLancamento;
        if (typeof excluirLancOriginal === 'function') {
            window.excluirLancamento = function (id) {
                var r = excluirLancOriginal.apply(this, arguments);
                try {
                    var aindaExiste = (ler('lanc_v3', []) || [])
                        .some(function (l) { return l.id === id; });
                    if (!aindaExiste) limparGeradoDoRegistro('erp', id);
                } catch (e) {}
                return r;
            };
        }
    }
})();

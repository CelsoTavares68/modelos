 let carrinho = [];
let editandoFornecedorId = null; // Controle exclusivo para edição de fornecedores
let editandoProdutoId = null; // Correção pelo lápis: atualiza o produto, sem somar entrada

document.addEventListener('DOMContentLoaded', () => {
    carregarConfigPagamento();
    carregarTerminalCaixa();
    atualizarTabelasEstoque();
    atualizarTabelaFornecedores();
    document.getElementById('idVenda')?.focus();
    
    document.getElementById('idVenda')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') adicionarItem();
    });
});

// --- INTERFACE ---
function toggleSecao(id) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('escondido');
}

// --- PROMOÇÃO (ex.: 2 por R$ 45, unitário R$ 25) ---
// Campos opcionais no produto: qtdPromocao e precoPromocao.
// Vazio/zero nos dois = sem promoção. O caixa aplica sozinho:
// múltiplos da quantidade pelo preço promocional + resto normal.
function lerPromocaoFormulario(valorVenda) {
    const qtdEl = document.getElementById('qtdPromocao');
    const precoEl = document.getElementById('precoPromocao');
    const qtd = parseInt(qtdEl ? qtdEl.value : '');
    const preco = parseFloat(precoEl ? precoEl.value : '');
    const temQtd = !isNaN(qtd) && qtd > 0;
    const temPreco = !isNaN(preco) && preco > 0;
    if (!temQtd && !temPreco) return { qtdPromocao: 0, precoPromocao: 0 };
    if (!temQtd || qtd < 2) {
        alert("Na promoção, informe a quantidade (2 ou mais). Ex.: 2 por R$ 45,00.");
        if (qtdEl) qtdEl.focus();
        return null;
    }
    if (!temPreco) {
        alert("Na promoção, informe o preço da promoção (R$). Ex.: 2 por R$ 45,00.");
        if (precoEl) precoEl.focus();
        return null;
    }
    if (valorVenda > 0 && preco >= qtd * valorVenda) {
        alert("O preço da promoção precisa ser menor que " + qtd + " x o valor de venda (R$ " + (qtd * valorVenda).toFixed(2) + ").");
        if (precoEl) precoEl.focus();
        return null;
    }
    return { qtdPromocao: qtd, precoPromocao: Math.round(preco * 100) / 100 };
}
function preencherPromocaoFormulario(produto) {
    const qtdEl = document.getElementById('qtdPromocao');
    const precoEl = document.getElementById('precoPromocao');
    if (qtdEl) qtdEl.value = produto && produto.qtdPromocao > 0 ? produto.qtdPromocao : "";
    if (precoEl) precoEl.value = produto && produto.precoPromocao > 0 ? produto.precoPromocao : "";
}
function calcularSubtotalPromocao(qtd, precoUnit, qtdPromocao, precoPromocao) {
    const normal = Math.round(qtd * precoUnit * 100) / 100;
    if (!(qtdPromocao >= 2) || !(precoPromocao > 0)) {
        return { subtotal: normal, promocoes: 0, resto: qtd, economia: 0 };
    }
    const promocoes = Math.floor(qtd / qtdPromocao);
    const resto = qtd - promocoes * qtdPromocao;
    const subtotal = Math.round((promocoes * precoPromocao + resto * precoUnit) * 100) / 100;
    return { subtotal: subtotal, promocoes: promocoes, resto: resto,
             economia: Math.round((normal - subtotal) * 100) / 100 };
}
function textoPromocao(item) {
    if (!(item.qtdPromocao >= 2) || !(item.precoPromocao > 0)) return "";
    let texto = "Promoção: " + item.qtdPromocao + " por R$ " + item.precoPromocao.toFixed(2);
    if (item.promocoes > 0) {
        texto += " (aplicada " + item.promocoes + (item.promocoes === 1 ? " vez" : " vezes") +
                 ", economia de R$ " + item.economia.toFixed(2) + ")";
    }
    return texto;
}
function recalcularItemCarrinho(item) {
    const calc = calcularSubtotalPromocao(item.qtdVenda, item.precoUnit, item.qtdPromocao, item.precoPromocao);
    item.subtotal = calc.subtotal;
    item.promocoes = calc.promocoes;
    item.economia = calc.economia;
    return item;
}

// --- GESTÃO DE FORNECEDORES ---
function salvarFornecedor(e) {
    e.preventDefault();
    let fornecedores = JSON.parse(localStorage.getItem('fornecedores')) || [];
    const nome = document.getElementById('nomeFornecedor').value;

    if (editandoFornecedorId) {
        const index = fornecedores.findIndex(f => f.id === editandoFornecedorId);
        if (index !== -1) fornecedores[index].nome = nome;
        editandoFornecedorId = null;
        alert("Fornecedor atualizado!");
    } else {
        const novoId = fornecedores.length === 0 ? 1 : Math.max(...fornecedores.map(f => f.id)) + 1;
        fornecedores.push({ id: novoId, nome: nome });
        alert("Fornecedor cadastrado!");
    }

    localStorage.setItem('fornecedores', JSON.stringify(fornecedores));
    document.getElementById('fornecedorForm').reset();
    atualizarTabelaFornecedores();
    atualizarTabelasEstoque(); 
}

function prepararCorrecaoFornecedor(id) {
    const forns = JSON.parse(localStorage.getItem('fornecedores')) || [];
    const f = forns.find(forn => forn.id === id);
    if (f) {
        document.getElementById('nomeFornecedor').value = f.nome;
        editandoFornecedorId = id;
        if(document.getElementById('secao-fornecedor').classList.contains('escondido')) toggleSecao('secao-fornecedor');
        document.getElementById('nomeFornecedor').focus();
    }
}

// --- GESTÃO DE ESTOQUE ---
function verificarIdExistente() {
    if (editandoProdutoId) return; // Na correção o formulário já vem preenchido
    const idBusca = document.getElementById('idBusca').value;
    if (!idBusca) return;
    const estoque = JSON.parse(localStorage.getItem('estoque')) || [];
    const produto = estoque.find(p => p.id === parseInt(idBusca));

    if (produto) {
        document.getElementById('nomeProduto').value = produto.nome;
        document.getElementById('nomeProduto').readOnly = true;
        document.getElementById('nomeProduto').style.background = "#e9ecef";
        document.getElementById('precoEntrada').value = produto.entrada;
        document.getElementById('precoVenda').value = produto.precoVenda;
        preencherPromocaoFormulario(produto);
        document.getElementById('idFornecedorInput').value = produto.idForn;
    } else {
        preencherPromocaoFormulario(null);
        document.getElementById('nomeProduto').readOnly = false;
        document.getElementById('nomeProduto').style.background = "white";
    }
}

function prepararCorrecaoEstoque(id) {
    const estoque = JSON.parse(localStorage.getItem('estoque')) || [];
    const p = estoque.find(prod => prod.id === id);
    if (p) {
        editandoProdutoId = p.id;
        document.getElementById('idBusca').value = p.id;
        document.getElementById('idBusca').readOnly = true;
        document.getElementById('idBusca').style.background = "#e9ecef";
        document.getElementById('nomeProduto').value = p.nome;
        document.getElementById('nomeProduto').readOnly = false;
        document.getElementById('nomeProduto').style.background = "white";
        document.getElementById('quantidade').value = p.qtd;
        document.getElementById('quantidade').placeholder = "Qtd em estoque";
        document.getElementById('precoEntrada').value = p.entrada;
        document.getElementById('precoVenda').value = p.precoVenda;
        preencherPromocaoFormulario(p);
        document.getElementById('idFornecedorInput').value = p.idForn;
        document.getElementById('tituloProdutoForm').innerText = "✏️ Corrigindo produto";
        document.getElementById('btnSalvarProduto').innerText = "Salvar correção";
        document.getElementById('btnCancelarCorrecao').style.display = "block";

        if(document.getElementById('secao-produto').classList.contains('escondido')) toggleSecao('secao-produto');
        document.getElementById('nomeProduto').focus();
        alert("Modo de correção ativado para: " + p.nome + ". A quantidade mostrada é o total em estoque; altere só se precisar.");
    }
}

function sairModoCorrecaoEstoque() {
    editandoProdutoId = null;
    document.getElementById('idBusca').readOnly = false;
    document.getElementById('idBusca').style.background = "white";
    document.getElementById('nomeProduto').readOnly = false;
    document.getElementById('nomeProduto').style.background = "white";
    document.getElementById('quantidade').placeholder = "Qtd Entrada";
    document.getElementById('tituloProdutoForm').innerText = "🛒 Entrada de Mercadoria";
    document.getElementById('btnSalvarProduto').innerText = "Confirmar Entrada";
    document.getElementById('btnCancelarCorrecao').style.display = "none";
}

function cancelarCorrecaoEstoque() {
    document.getElementById('estoqueForm').reset();
    sairModoCorrecaoEstoque();
}

 function salvarProduto(e) {
    e.preventDefault();
    let estoque = JSON.parse(localStorage.getItem('estoque')) || [];
    const idInf = parseInt(document.getElementById('idBusca').value);
    const qtdDigitada = parseInt(document.getElementById('quantidade').value); // Nova entrada
    const custo = parseFloat(document.getElementById('precoEntrada').value);
    const valorVenda = parseFloat(document.getElementById('precoVenda').value);

    if (!valorVenda || valorVenda <= 0) {
        alert("Informe o valor de venda do produto.");
        document.getElementById('precoVenda').focus();
        return;
    }
    const promocao = lerPromocaoFormulario(valorVenda);
    if (!promocao) return;
    
    if (editandoProdutoId) {
        // --- CORREÇÃO PELO LÁPIS: ATUALIZA, SEM SOMAR NEM CRIAR OUTRA ENTRADA ---
        const indexCorrecao = estoque.findIndex(p => p.id === editandoProdutoId);
        if (indexCorrecao === -1) {
            alert("Produto não encontrado!");
            document.getElementById('estoqueForm').reset();
            sairModoCorrecaoEstoque();
            return;
        }
        estoque[indexCorrecao].nome = document.getElementById('nomeProduto').value;
        estoque[indexCorrecao].qtd = qtdDigitada; // Valor absoluto digitado
        estoque[indexCorrecao].entrada = custo;
        estoque[indexCorrecao].precoVenda = valorVenda;
        estoque[indexCorrecao].qtdPromocao = promocao.qtdPromocao;
        estoque[indexCorrecao].precoPromocao = promocao.precoPromocao;
        estoque[indexCorrecao].idForn = document.getElementById('idFornecedorInput').value;

        localStorage.setItem('estoque', JSON.stringify(estoque));
        document.getElementById('estoqueForm').reset();
        sairModoCorrecaoEstoque();
        atualizarTabelasEstoque();
        alert(`Produto corrigido! Quantidade em estoque: ${estoque[indexCorrecao].qtd}`);
        return;
    }

    const index = estoque.findIndex(p => p.id === idInf);

    if (index !== -1) {
        // --- CORREÇÃO AQUI: SOMA A QUANTIDADE ---
        // Se o produto já existe, mantemos o que tem e somamos a nova entrada
        estoque[index].nome = document.getElementById('nomeProduto').value;
        estoque[index].qtd = estoque[index].qtd + qtdDigitada; // SOMA: Atual + Nova
        estoque[index].entrada = custo;
        estoque[index].precoVenda = valorVenda;
        estoque[index].qtdPromocao = promocao.qtdPromocao;
        estoque[index].precoPromocao = promocao.precoPromocao;
        estoque[index].idForn = document.getElementById('idFornecedorInput').value;
        
        alert(`Estoque atualizado! Quantidade total agora é: ${estoque[index].qtd}`);
    } else {
        // Se for um produto novo, cria do zero
        const novoId = idInf || (estoque.length === 0 ? 101 : Math.max(...estoque.map(p => p.id)) + 1);
        estoque.push({
            id: novoId, 
            nome: document.getElementById('nomeProduto').value,
            qtd: qtdDigitada, 
            entrada: custo, 
            precoVenda: valorVenda,
            qtdPromocao: promocao.qtdPromocao,
            precoPromocao: promocao.precoPromocao,
            idForn: document.getElementById('idFornecedorInput').value
        });
        alert("Novo produto cadastrado!");
    }
    
    localStorage.setItem('estoque', JSON.stringify(estoque));
    document.getElementById('estoqueForm').reset();
    document.getElementById('nomeProduto').readOnly = false;
    document.getElementById('nomeProduto').style.background = "white";
    atualizarTabelasEstoque();
}

// --- FRENTE DE CAIXA ---
function adicionarItem() {
    const id = parseInt(document.getElementById('idVenda').value);
    const qtd = parseInt(document.getElementById('qtdVenda').value);
    const estoque = JSON.parse(localStorage.getItem('estoque')) || [];
    const produto = estoque.find(p => p.id === id);

    if (!produto) return alert("Produto não encontrado!");
    if (!qtd || qtd < 1) { alert("Informe a quantidade."); document.getElementById('qtdVenda').focus(); return; }
    if (produto.qtd < qtd) return alert("Estoque insuficiente!");

    // Mesmo produto lançado de novo soma na mesma linha, para a
    // promoção valer (1 + 1 vira 2 e entra o preço promocional).
    let item = carrinho.find(i => i.id === produto.id);
    if (item) {
        item.qtdVenda += qtd;
    } else {
        item = {
            id: produto.id, nome: produto.nome, qtdVenda: qtd,
            precoUnit: produto.precoVenda,
            qtdPromocao: produto.qtdPromocao || 0,
            precoPromocao: produto.precoPromocao || 0
        };
        carrinho.push(item);
    }
    recalcularItemCarrinho(item);
    
    renderizarCarrinho();
    document.getElementById('idVenda').value = "";
    document.getElementById('qtdVenda').value = "";
    document.getElementById('idVenda').focus();
}

function renderizarCarrinho() {
    const corpo = document.querySelector('#tabelaCarrinho tbody');
    corpo.innerHTML = "";
    let total = 0;
    carrinho.forEach((item, i) => {
        total += item.subtotal;
        const promo = textoPromocao(item);
        corpo.innerHTML += `<tr><td>${item.nome}${promo ? `<br><small>${promo}</small>` : ''}</td><td><input type="number" min="1" value="${item.qtdVenda}" style="width:60px;" onchange="atualizarQtdCarrinho(${i}, this.value)"></td><td>R$ ${item.precoUnit.toFixed(2)}</td><td>R$ ${item.subtotal.toFixed(2)}</td><td><button onclick="removerItemCarrinho(${i})">❌</button></td></tr>`;
    });
    document.getElementById('displayTotal').innerText = `R$ ${total.toFixed(2)}`;
    calcularTroco();
}

function calcularTroco() {
    const total = parseFloat(document.getElementById('displayTotal').innerText.replace('R$ ','')) || 0;
    const recebido = parseFloat(document.getElementById('valorRecebido').value) || 0;
    document.getElementById('displayTroco').innerText = `R$ ${Math.max(0, recebido - total).toFixed(2)}`;
}



// --- VÁRIOS CAIXAS: cada terminal identificado neste aparelho ---
// "Caixa 1", "Caixa 2"... e o operador ficam guardados NESTE
// aparelho (não sincronizam: cada terminal é um). Na rede, abrir
// /caixa-1, /caixa-2... já nomeia o terminal. A venda guarda caixa
// e operador da hora, o cupom mostra e o fechamento separa por
// caixa e por operador (troca de turno no mesmo caixa). O nome
// fica salvo neste caixa: não pede a cada venda, só muda quando
// trocam manualmente e salvam.
const CHAVE_TERMINAL = 'gestao_integrada_terminal';
let reservaEstoqueAtual = null;
function terminalCaixaAtual() {
    try {
        const t = JSON.parse(localStorage.getItem(CHAVE_TERMINAL));
        if (t && typeof t === 'object') {
            return { caixa: t.caixa || 'Caixa 1', operador: t.operador || '' };
        }
    } catch (e) {}
    return { caixa: 'Caixa 1', operador: '' };
}
function carregarTerminalCaixa() {
    const t = terminalCaixaAtual();
    const campoCaixa = document.getElementById('terminalCaixa');
    const campoOperador = document.getElementById('operadorCaixa');
    if (campoCaixa) campoCaixa.value = t.caixa;
    if (campoOperador) campoOperador.value = t.operador;
}
function salvarTerminalCaixa() {
    const caixa = (document.getElementById('terminalCaixa').value || '').trim() || 'Caixa 1';
    const operador = (document.getElementById('operadorCaixa').value || '').trim();
    localStorage.setItem(CHAVE_TERMINAL, JSON.stringify({ caixa, operador }));
    alert('Este terminal ficou como "' + caixa + '"' +
        (operador ? ' (operador: ' + operador + ')' : '') + '.');
}
// Na rede, reserva o estoque no computador central antes de vender:
// dois caixas ao mesmo tempo não vendem além do que tem. Sem rede
// (individual/offline), vale a conferência local de sempre.
function reservarEstoqueCentral() {
    reservaEstoqueAtual = null;
    try {
        const pai = window.parent;
        if (!pai || pai === window || !pai.__redeReservarEstoque) return true;
        const itens = carrinho.map(i => ({ id: i.id, qtd: i.qtdVenda }));
        const r = pai.__redeReservarEstoque(itens);
        if (!r) return true; // sem conexão: fila offline, como as outras gravações
        if (!r.ok) {
            const falta = (r.faltando || []).map(f => {
                const prod = carrinho.find(i => i.id === f.id);
                return (prod ? prod.nome : 'Produto ' + f.id) +
                    ': tem ' + f.disponivel + ' no estoque central';
            }).join('\n');
            alert('Estoque insuficiente no computador central — outro caixa pode ter vendido.\n' +
                falta + '\nAjuste a quantidade e tente de novo.');
            return false;
        }
        reservaEstoqueAtual = r.reservaId || null;
        return true;
    } catch (e) { return true; }
}
function liberarReservaCentral() {
    try {
        const pai = window.parent;
        if (reservaEstoqueAtual && pai && pai !== window && pai.__redeLiberarReserva) {
            pai.__redeLiberarReserva(reservaEstoqueAtual);
        }
    } catch (e) {}
    reservaEstoqueAtual = null;
}

// --- FORMAS DE PAGAMENTO (2.11): Dinheiro, Pix, Débito e Crédito ---
// Venda continua À VISTA (sem fiado): o que muda é onde o dinheiro
// cai na contabilidade — dinheiro no Caixa, Pix no Banco e cartão em
// Cartões a Receber até a operadora pagar (baixa na contabilidade,
// com a taxa). Pix mostra o QR Code da chave da loja e só finaliza
// depois do "Recebi o Pix"; cartão passa na maquininha e o sistema
// registra depois da aprovação.
const CHAVE_PAGAMENTO = 'gestao_integrada_pagamento';
const ROTULOS_PAGAMENTO = {
    dinheiro: 'Dinheiro', pix: 'Pix',
    debito: 'Cartão de Débito', credito: 'Cartão de Crédito'
};
function configPagamento() {
    try {
        const c = JSON.parse(localStorage.getItem(CHAVE_PAGAMENTO));
        return (c && typeof c === 'object') ? c : {};
    } catch (e) { return {}; }
}
function carregarConfigPagamento() {
    const c = configPagamento();
    const chave = document.getElementById('chavePixLoja');
    const nome = document.getElementById('nomeLojaPix');
    const cidade = document.getElementById('cidadeLojaPix');
    if (chave) chave.value = c.chavePix || '';
    if (nome) nome.value = c.nomeLoja || '';
    if (cidade) cidade.value = c.cidade || '';
}
function salvarConfigPagamento() {
    const c = configPagamento();
    c.chavePix = (document.getElementById('chavePixLoja').value || '').trim();
    c.nomeLoja = (document.getElementById('nomeLojaPix').value || '').trim();
    c.cidade = (document.getElementById('cidadeLojaPix').value || '').trim();
    localStorage.setItem(CHAVE_PAGAMENTO, JSON.stringify(c));
    alert('Pix da loja salvo! O QR Code já usa esta chave.');
}
function formaPagamentoAtual() {
    const sel = document.querySelector('input[name="formaPagamento"]:checked');
    return sel ? sel.value : 'dinheiro';
}
function totalCarrinhoAtual() {
    return carrinho.reduce((s, i) => s + (Number(i.subtotal) || 0), 0);
}
// Payload Pix (BR Code) com valor: chave da loja + total da venda.
function payloadPix(chave, nome, cidade, valor, txid) {
    const campo = (id, v) => id + String(v.length).padStart(2, '0') + v;
    const semAcento = (t, max) => String(t || '')
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^A-Za-z0-9 ]/g, '').trim().toUpperCase().slice(0, max) || 'LOJA';
    const conta = campo('00', 'br.gov.bcb.pix') + campo('01', chave);
    let payload = campo('00', '01') + campo('26', conta) +
        campo('52', '0000') + campo('53', '986') +
        campo('54', valor.toFixed(2)) + campo('58', 'BR') +
        campo('59', semAcento(nome, 25)) +
        campo('60', semAcento(cidade, 15)) +
        campo('62', campo('05', txid || '***')) + '6304';
    // CRC16-CCITT do BR Code.
    let crc = 0xFFFF;
    for (let i = 0; i < payload.length; i++) {
        crc ^= payload.charCodeAt(i) << 8;
        for (let j = 0; j < 8; j++) {
            crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
            crc &= 0xFFFF;
        }
    }
    return payload + crc.toString(16).toUpperCase().padStart(4, '0');
}
function fecharModalPagamento() {
    const modal = document.getElementById('modalPagamento');
    if (modal) modal.remove();
}
// Confirmação do Pix (QR Code) e do cartão (maquininha) antes de
// registrar a venda: cancelar aqui não vende nada.
function confirmarPagamento(forma, total, aoConfirmar) {
    fecharModalPagamento();
    const modal = document.createElement('div');
    modal.id = 'modalPagamento';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);' +
        'display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px;';
    let corpo = '';
    if (forma === 'dinheiro') {
        const recebido = parseFloat(document.getElementById('valorRecebido').value) || 0;
        corpo = '<h2 style="margin:0 0 8px;">💵 Dinheiro — ' +
            total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) + '</h2>' +
            '<p style="margin:6px 0;">Confira o valor e a forma de pagamento. ' +
            'A venda só é registrada depois de confirmar o recebimento.</p>' +
            (recebido > 0 ? '<p style="margin:6px 0;">Recebido: <strong>' +
                recebido.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) +
                '</strong> · Troco: <strong>' +
                Math.max(0, recebido - total).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) +
                '</strong></p>' : '');
    } else if (forma === 'pix') {
        const c = configPagamento();
        const payload = payloadPix(c.chavePix, c.nomeLoja, c.cidade, total, '***');
        let qrSvg = '';
        try {
            const qr = qrcode(0, 'M');
            qr.addData(payload);
            qr.make();
            qrSvg = qr.createSvgTag({ cellSize: 6, margin: 12, scalable: true });
        } catch (e) { qrSvg = ''; }
        corpo = '<h2 style="margin:0 0 8px;">📱 Pix — ' +
            total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) + '</h2>' +
            '<p style="margin:6px 0;">Mostre o QR Code para o cliente pagar na chave da loja:</p>' +
            '<div id="qrPix" style="width:260px;max-width:80vw;margin:10px auto;">' + qrSvg + '</div>' +
            '<p style="margin:6px 0;word-break:break-all;"><strong>Chave:</strong> ' +
            String(c.chavePix).replace(/</g, '&lt;') + '</p>' +
            '<p style="margin:6px 0;">Confira o recebimento no banco e só então confirme.</p>';
    } else {
        corpo = '<h2 style="margin:0 0 8px;">💳 ' + ROTULOS_PAGAMENTO[forma] + ' — ' +
            total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) + '</h2>' +
            '<p style="margin:6px 0;">Passe o cartão na maquininha. ' +
            'Aprovou lá, confirme aqui para registrar a venda.</p>';
    }
    modal.innerHTML =
        '<div style="background:#fff;color:#111;border-radius:14px;max-width:420px;width:100%;' +
        'padding:18px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.35);">' + corpo +
        '<div style="display:flex;gap:10px;margin-top:14px;">' +
        '<button type="button" id="btnCancelarPagamento" style="flex:1;background:#d7dee6;color:#111;' +
        'border:none;border-radius:10px;padding:14px;font-size:16px;font-weight:bold;cursor:pointer;">Voltar</button>' +
        '<button type="button" id="btnConfirmarPagamento" style="flex:1;background:#0b2a4a;color:#fff;' +
        'border:none;border-radius:10px;padding:14px;font-size:16px;font-weight:bold;cursor:pointer;">' +
        (forma === 'pix' ? '✅ Recebi o Pix' : forma === 'dinheiro' ? '✅ Confirmar recebimento' : '✅ Aprovado na maquininha') + '</button>' +
        '</div></div>';
    document.body.appendChild(modal);
    document.getElementById('btnCancelarPagamento').addEventListener('click', () => {
        fecharModalPagamento();
        liberarReservaCentral();
    });
    document.getElementById('btnConfirmarPagamento').addEventListener('click', () => {
        fecharModalPagamento();
        aoConfirmar();
    });
}

 function finalizarVenda() {
    if (carrinho.length === 0) return alert("Carrinho vazio!");
    const forma = formaPagamentoAtual();
    if (forma === 'pix' && !configPagamento().chavePix) {
        alert("Cadastre a chave Pix da loja primeiro (botão Pix da loja), para o QR Code sair certo.");
        const secao = document.getElementById('secao-config-pix');
        if (secao) secao.classList.remove('escondido');
        const campoChave = document.getElementById('chavePixLoja');
        if (campoChave) campoChave.focus();
        return;
    }
    if (!reservarEstoqueCentral()) return;
    // Todas as formas passam pela tela de confirmação (valor/forma):
    // tocar em Finalizar ou escolher a forma nunca registra sozinho.
    confirmarPagamento(forma, totalCarrinhoAtual(), () => executarFinalizarVenda(forma));
}

 function executarFinalizarVenda(formaPagamento) {

    const total = document.getElementById('displayTotal').innerText;
    // Cupom numerado (Gestão Integrada): número sequencial que não
    // reinicia ao fechar o dia nem ao reabrir o aplicativo.
    const numeroCupom = window.gestaoIntegradaProximoCupom
        ? window.gestaoIntegradaProximoCupom() : null;
    const recebido = parseFloat(document.getElementById('valorRecebido').value) || 0;
    const troco = document.getElementById('displayTroco').innerText;

    // --- CUPOM PARA BOBINA DE 80mm (ABERTURA DE JANELA) ---
    // Página de 80mm sem margens; conteúdo em 72mm úteis (área que a
    // impressora térmica realmente imprime), centralizado, sem cortar.
    const win = window.open('', '', 'width=320,height=600');
    win.document.write(`
        <html>
        <head><title>Cupom Fiscal</title>
        <style>
            @page { size: 80mm auto; margin: 0; }
            html, body { margin: 0; padding: 0; }
            body {
                font-family: monospace;
                font-size: 12px;
                line-height: 1.35;
                width: 72mm;
                margin: 0 auto;
                padding: 2mm 0 4mm 0;
                box-sizing: border-box;
                word-break: break-word;
            }
            h3 { text-align: center; font-size: 15px; margin: 0 0 6px 0; }
            p { margin: 4px 0; }
            hr { border: none; border-top: 1px dashed #000; margin: 6px 0; }
        </style>
        </head>
        <body>
            <h3>RECIBO DE VENDA</h3>
            ${numeroCupom ? `<p style="text-align:center;"><b>Cupom nº ${numeroCupom}</b></p>` : ''}
            <hr>
            ${carrinho.map(i => `<p>${i.nome}<br> ${i.qtdVenda}x R$ ${i.precoUnit.toFixed(2)} = R$ ${i.subtotal.toFixed(2)}${textoPromocao(i) ? `<br>${textoPromocao(i)}` : ''}</p>`).join('')}
            <hr>
            <p><b>TOTAL: ${total}</b></p>
            <p>Forma de pagamento: ${ROTULOS_PAGAMENTO[formaPagamento] || 'Dinheiro'}</p>
            <p>${terminalCaixaAtual().caixa}${terminalCaixaAtual().operador ? ' · Operador: ' + terminalCaixaAtual().operador : ''}</p>
            ${formaPagamento === 'dinheiro' ? `<p>RECEBIDO: R$ ${recebido.toFixed(2)}</p><p>TROCO: ${troco}</p>` : ''}
            <p style="text-align:center; margin-top:20px;">Obrigado pela preferência!</p>
        </body>
        </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); win.close(); }, 500); // Aguarda carregar para imprimir

    // Registro para o Fechamento
    let vendas = JSON.parse(localStorage.getItem('vendasDoDia')) || [];
    carrinho.forEach(item => {
        vendas.push({
            id: 'v' + Date.now().toString(36) + Math.random().toString(36).substr(2, 6) + '-' + vendas.length,
            idProduto: item.id,
            nome: item.nome, qtd: item.qtdVenda,
            valorVenda: item.precoUnit, totalItem: item.subtotal,
            qtdPromocao: item.qtdPromocao || 0, precoPromocao: item.precoPromocao || 0,
            promocoes: item.promocoes || 0, economia: item.economia || 0,
            formaPagamento: formaPagamento || 'dinheiro',
            caixa: terminalCaixaAtual().caixa,
            operador: terminalCaixaAtual().operador,
            reservaId: reservaEstoqueAtual || undefined,
            cupom: numeroCupom
        });
    });
    localStorage.setItem('vendasDoDia', JSON.stringify(vendas));

    // Baixa estoque
    let estoque = JSON.parse(localStorage.getItem('estoque'));
    carrinho.forEach(item => { let p = estoque.find(x => x.id === item.id); if(p) p.qtd -= item.qtdVenda; });
    localStorage.setItem('estoque', JSON.stringify(estoque));

    // Limpeza Total e Foco
    carrinho = [];
    document.getElementById('valorRecebido').value = "";
    document.getElementById('idVenda').value = "";
    document.getElementById('qtdVenda').value = "";
    document.getElementById('displayTotal').innerText = "R$ 0,00";
    document.getElementById('displayTroco').innerText = "R$ 0,00";
    renderizarCarrinho();
    atualizarTabelasEstoque();
    alert("Venda Finalizada!");
}


// --- CANCELAR VENDA (2.13) ---
// Lista as vendas do dia por cupom; cancelar devolve os itens ao
// estoque, marca o cupom CANCELADO (número nunca reutilizado) e a
// integração desfaz ERP (receita e CMV), Fiscal e Receber do Contas.
// Pix/cartão: o estorno do dinheiro é fora do sistema (banco/
// maquininha) — a confirmação avisa isso antes.
function escaparVenda(t) {
    return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function agruparVendasPorCupom(vendas) {
    const grupos = [];
    const porChave = {};
    vendas.forEach(v => {
        const chave = v.cupom ? 'cupom-' + v.cupom : 'sem-cupom-' + grupos.length;
        if (!porChave[chave]) {
            porChave[chave] = { cupom: v.cupom || null, itens: [], total: 0,
                formaPagamento: v.formaPagamento || 'dinheiro',
                caixa: v.caixa || '', operador: v.operador || '',
                cancelada: !!v.cancelada };
            grupos.push(porChave[chave]);
        }
        porChave[chave].itens.push(v);
        porChave[chave].total += Number(v.totalItem) || 0;
        if (v.cancelada) porChave[chave].cancelada = true;
    });
    return grupos;
}
function renderizarVendasDoDia() {
    const corpo = document.querySelector('#tabelaVendasDia tbody');
    if (!corpo) return;
    const vendas = JSON.parse(localStorage.getItem('vendasDoDia')) || [];
    const grupos = agruparVendasPorCupom(vendas);
    if (!grupos.length) {
        corpo.innerHTML = '<tr><td colspan="5">Nenhuma venda registrada hoje.</td></tr>';
        return;
    }
    corpo.innerHTML = grupos.map(g => {
        const itens = g.itens.map(v => escaparVenda(v.qtd + 'x ' + v.nome)).join('<br>');
        const acao = g.cancelada
            ? '<strong style="color:#b00020;">CANCELADA</strong>'
            : '<button type="button" class="btn-excluir" onclick="confirmarCancelarVenda(' +
              (g.cupom || 'null') + ')">❌ Cancelar venda</button>';
        return '<tr' + (g.cancelada ? ' style="opacity:.65;text-decoration:line-through;"' : '') + '>' +
            '<td>' + (g.cupom ? 'nº ' + g.cupom : '—') + '</td>' +
            '<td>' + itens + (g.caixa ? '<br><small>' + escaparVenda(g.caixa) +
                (g.operador ? ' · ' + escaparVenda(g.operador) : '') + '</small>' : '') + '</td>' +
            '<td>' + (ROTULOS_PAGAMENTO[g.formaPagamento] || 'Dinheiro') + '</td>' +
            '<td>R$ ' + g.total.toFixed(2) + '</td><td>' + acao + '</td></tr>';
    }).join('');
}
function fecharModalCancelarVenda() {
    const modal = document.getElementById('modalCancelarVenda');
    if (modal) modal.remove();
}
function confirmarCancelarVenda(cupom) {
    const vendas = JSON.parse(localStorage.getItem('vendasDoDia')) || [];
    const itens = vendas.filter(v => (v.cupom || null) === cupom && !v.cancelada);
    if (!itens.length) { alert('Essa venda já está cancelada.'); renderizarVendasDoDia(); return; }
    const total = itens.reduce((s, v) => s + (Number(v.totalItem) || 0), 0);
    const forma = itens[0].formaPagamento || 'dinheiro';
    const avisoEstorno = forma === 'pix'
        ? '<p style="margin:6px 0;"><strong>Atenção:</strong> o Pix já recebido precisa ser devolvido pelo banco — o sistema desfaz os lançamentos, mas não devolve o dinheiro sozinho.</p>'
        : (forma === 'debito' || forma === 'credito')
        ? '<p style="margin:6px 0;"><strong>Atenção:</strong> estorne o cartão na maquininha/operadora — o sistema desfaz os lançamentos (inclusive a baixa, se já tiver baixado), mas não estorna o cartão sozinho.</p>'
        : '';
    fecharModalCancelarVenda();
    const modal = document.createElement('div');
    modal.id = 'modalCancelarVenda';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);' +
        'display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px;';
    modal.innerHTML =
        '<div style="background:#fff;color:#111;border-radius:14px;max-width:440px;width:100%;' +
        'padding:18px;box-shadow:0 10px 30px rgba(0,0,0,.35);">' +
        '<h2 style="margin:0 0 8px;">❌ Cancelar venda' + (cupom ? ' — Cupom nº ' + cupom : '') + '</h2>' +
        '<p style="margin:6px 0;">' + itens.map(v => escaparVenda(v.qtd + 'x ' + v.nome)).join('<br>') + '</p>' +
        '<p style="margin:6px 0;">Total: <strong>R$ ' + total.toFixed(2) + '</strong> · ' +
        (ROTULOS_PAGAMENTO[forma] || 'Dinheiro') + '</p>' +
        '<p style="margin:6px 0;">Os itens voltam ao estoque e os lançamentos no ERP, no Fiscal e no Contas são desfeitos. ' +
        'O cupom fica marcado como cancelado e o número não é reutilizado. Para corrigir, cancele e faça a venda nova certa.</p>' +
        avisoEstorno +
        '<div style="display:flex;gap:10px;margin-top:14px;">' +
        '<button type="button" id="btnVoltarCancelarVenda" style="flex:1;background:#d7dee6;color:#111;' +
        'border:none;border-radius:10px;padding:14px;font-size:16px;font-weight:bold;cursor:pointer;">Voltar</button>' +
        '<button type="button" id="btnConfirmarCancelarVenda" style="flex:1;background:#b00020;color:#fff;' +
        'border:none;border-radius:10px;padding:14px;font-size:16px;font-weight:bold;cursor:pointer;">Confirmar cancelamento</button>' +
        '</div></div>';
    document.body.appendChild(modal);
    document.getElementById('btnVoltarCancelarVenda').addEventListener('click', fecharModalCancelarVenda);
    document.getElementById('btnConfirmarCancelarVenda').addEventListener('click', () => {
        fecharModalCancelarVenda();
        cancelarVenda(cupom);
    });
}
function cancelarVenda(cupom) {
    let vendas = JSON.parse(localStorage.getItem('vendasDoDia')) || [];
    const itens = vendas.filter(v => (v.cupom || null) === cupom && !v.cancelada);
    if (!itens.length) return;
    const agora = new Date().toISOString();
    vendas.forEach(v => {
        if ((v.cupom || null) === cupom && !v.cancelada) {
            v.cancelada = true;
            v.dataCancelamento = agora;
        }
    });
    localStorage.setItem('vendasDoDia', JSON.stringify(vendas));
    // Devolve os itens ao estoque (pelo id do produto; venda antiga
    // sem id, pelo nome).
    let estoque = JSON.parse(localStorage.getItem('estoque')) || [];
    itens.forEach(v => {
        let p = (v.idProduto !== undefined && v.idProduto !== null)
            ? estoque.find(x => String(x.id) === String(v.idProduto))
            : estoque.find(x => x.nome === v.nome);
        if (p) p.qtd += Number(v.qtd) || 0;
    });
    localStorage.setItem('estoque', JSON.stringify(estoque));
    // Integração: desfaz ERP/Fiscal/Contas (e baixa do cartão).
    try {
        if (window.gestaoIntegradaCancelarVenda) window.gestaoIntegradaCancelarVenda(cupom);
    } catch (e) {}
    atualizarTabelasEstoque();
    renderizarVendasDoDia();
    alert('Venda cancelada! Itens devolvidos ao estoque e lançamentos desfeitos.' +
        (cupom ? ' Cupom nº ' + cupom + ' marcado como cancelado.' : ''));
}

// --- RELATÓRIOS PDF ---
function gerarPDFBalanco() {
    const estoque = JSON.parse(localStorage.getItem('estoque')) || [];
    let totalPatrimonio = 0;
    let html = `<h2>Balanço Geral de Estoque</h2><table border="1" style="width:100%;border-collapse:collapse;">
                <tr style="background:#eee"><th>ID</th><th>Produto</th><th>Qtd</th><th>Preço Venda</th><th>Subtotal</th></tr>`;
    
    estoque.forEach(p => {
        const sub = p.qtd * p.precoVenda;
        totalPatrimonio += sub;
        html += `<tr><td>${p.id}</td><td>${p.nome}</td><td>${p.qtd}</td><td>R$ ${p.precoVenda.toFixed(2)}</td><td>R$ ${sub.toFixed(2)}</td></tr>`;
    });
    html += `</table><h3>Patrimônio Total: R$ ${totalPatrimonio.toFixed(2)}</h3>`;
    const el = document.createElement('div'); el.innerHTML = html;
    // Nome do arquivo com a data do dia (AAAA-MM-DD), para guardar
    // os balanços organizados na pasta.
    const hoje = new Date();
    const dataArquivo = hoje.getFullYear() + '-'
        + String(hoje.getMonth() + 1).padStart(2, '0') + '-'
        + String(hoje.getDate()).padStart(2, '0');
    html2pdf().from(el).save('Balanco-geral-' + dataArquivo + '.pdf');
}

function gerarPDFVendasDia() {
    const todasVendas = JSON.parse(localStorage.getItem('vendasDoDia')) || [];
    const vendas = todasVendas.filter(v => !v.cancelada);
    const vendasCanceladas = todasVendas.filter(v => v.cancelada);
    if(todasVendas.length === 0) return alert("Sem vendas!");
    let totalGeral = 0;
    let html = `<h2>Fechamento de Vendas - ${new Date().toLocaleDateString()}</h2>
                <table border="1" style="width:100%;border-collapse:collapse;">
                <tr style="background:#eee"><th>Cupom</th><th>Mercadoria</th><th>Qtd</th><th>Vlr Unit.</th><th>Forma</th><th>Subtotal</th></tr>`;
    
    vendas.forEach(v => {
        const promoFech = textoPromocao(v);
        html += `<tr><td>${v.cupom ? 'nº ' + v.cupom : '—'}</td><td>${v.nome}${promoFech ? `<br><small>${promoFech}</small>` : ''}</td><td>${v.qtd}</td><td>R$ ${v.valorVenda.toFixed(2)}</td><td>${ROTULOS_PAGAMENTO[v.formaPagamento] || 'Dinheiro'}</td><td>R$ ${v.totalItem.toFixed(2)}</td></tr>`;
        totalGeral += v.totalItem;
    });
    html += `</table>`;
    // Totais por forma de pagamento: quanto entrou em dinheiro
    // (conferir na gaveta), Pix (conferir no banco) e cartão
    // (conferir na maquininha / a receber da operadora).
    const porForma = {};
    vendas.forEach(v => {
        const f = v.formaPagamento || 'dinheiro';
        porForma[f] = (porForma[f] || 0) + v.totalItem;
    });
    html += `<h3>Totais por forma de pagamento</h3><table border="1" style="width:100%;border-collapse:collapse;">`;
    ['dinheiro', 'pix', 'debito', 'credito'].forEach(f => {
        if (porForma[f]) {
            html += `<tr><td>${ROTULOS_PAGAMENTO[f]}</td><td>R$ ${porForma[f].toFixed(2)}</td></tr>`;
        }
    });
    html += `</table>`;
    // Totais por caixa (vários terminais vendendo ao mesmo tempo) e
    // por forma dentro de cada caixa, para conferir gaveta,
    // maquininha e banco de cada um.
    const porCaixa = {};
    vendas.forEach(v => {
        const cx = v.caixa || 'Caixa 1';
        if (!porCaixa[cx]) porCaixa[cx] = { total: 0, formas: {} };
        porCaixa[cx].total += v.totalItem;
        const f = v.formaPagamento || 'dinheiro';
        porCaixa[cx].formas[f] = (porCaixa[cx].formas[f] || 0) + v.totalItem;
    });
    html += `<h3>Totais por caixa</h3><table border="1" style="width:100%;border-collapse:collapse;">`;
    Object.keys(porCaixa).sort().forEach(cx => {
        const detalhe = ['dinheiro', 'pix', 'debito', 'credito']
            .filter(f => porCaixa[cx].formas[f])
            .map(f => ROTULOS_PAGAMENTO[f] + ': R$ ' + porCaixa[cx].formas[f].toFixed(2))
            .join(' · ');
        html += `<tr><td>${cx}</td><td>${detalhe}</td><td>R$ ${porCaixa[cx].total.toFixed(2)}</td></tr>`;
    });
    html += `</table>`;
    // Totais por operador (troca de turno no mesmo caixa): cada venda
    // guardou o operador da hora, então o fechamento separa quanto
    // cada um vendeu, por forma, mesmo trocando no meio do dia.
    const porOperador = {};
    vendas.forEach(v => {
        const chave = (v.caixa || 'Caixa 1') + ' · ' + (v.operador || 'sem operador');
        if (!porOperador[chave]) porOperador[chave] = { total: 0, formas: {} };
        porOperador[chave].total += v.totalItem;
        const f = v.formaPagamento || 'dinheiro';
        porOperador[chave].formas[f] = (porOperador[chave].formas[f] || 0) + v.totalItem;
    });
    html += `<h3>Totais por operador</h3><table border="1" style="width:100%;border-collapse:collapse;">`;
    Object.keys(porOperador).sort().forEach(chave => {
        const detalhe = ['dinheiro', 'pix', 'debito', 'credito']
            .filter(f => porOperador[chave].formas[f])
            .map(f => ROTULOS_PAGAMENTO[f] + ': R$ ' + porOperador[chave].formas[f].toFixed(2))
            .join(' · ');
        html += `<tr><td>${chave}</td><td>${detalhe}</td><td>R$ ${porOperador[chave].total.toFixed(2)}</td></tr>`;
    });
    html += `</table><h3>Total Geral: R$ ${totalGeral.toFixed(2)}</h3>`;
    if (vendasCanceladas.length) {
        const totalCancelado = vendasCanceladas.reduce((soma, v) => soma + v.totalItem, 0);
        html += `<h3>Vendas canceladas (fora dos totais acima)</h3><table border="1" style="width:100%;border-collapse:collapse;">
                <tr style="background:#eee"><th>Cupom</th><th>Mercadoria</th><th>Qtd</th><th>Forma</th><th>Subtotal</th></tr>`;
        vendasCanceladas.forEach(v => {
            html += `<tr><td>${v.cupom ? 'nº ' + v.cupom : '—'} CANCELADO</td><td>${v.nome}</td><td>${v.qtd}</td><td>${ROTULOS_PAGAMENTO[v.formaPagamento] || 'Dinheiro'}</td><td>R$ ${v.totalItem.toFixed(2)}</td></tr>`;
        });
        html += `</table><p>Total cancelado: R$ ${totalCancelado.toFixed(2)}</p>`;
    }
    const el = document.createElement('div'); el.innerHTML = html;
    // Nome do arquivo com a data do dia (AAAA-MM-DD), para guardar
    // os fechamentos organizados na pasta.
    const hoje = new Date();
    const dataArquivo = hoje.getFullYear() + '-'
        + String(hoje.getMonth() + 1).padStart(2, '0') + '-'
        + String(hoje.getDate()).padStart(2, '0');
    html2pdf().from(el).save('Fechamento-diario-' + dataArquivo + '.pdf');
    if(confirm("Zerar vendas para amanhã?")) localStorage.removeItem('vendasDoDia');
}

// --- ATUALIZAÇÃO DE TABELAS ---
function atualizarTabelasEstoque() {
    const corpo = document.querySelector('#tabelaEstoque tbody');
    if (!corpo) return;
    const estoque = JSON.parse(localStorage.getItem('estoque')) || [];
    const fornecedores = JSON.parse(localStorage.getItem('fornecedores')) || [];

    corpo.innerHTML = estoque.map(p => {
        const forn = fornecedores.find(f => f.id == p.idForn);
        const promoEstoque = (p.qtdPromocao >= 2 && p.precoPromocao > 0)
            ? `<br><small>Promoção: ${p.qtdPromocao} por R$ ${p.precoPromocao.toFixed(2)}</small>` : '';
        return `<tr><td>${p.id}</td><td>${p.nome}</td><td>${p.qtd}</td><td>R$ ${p.precoVenda.toFixed(2)}${promoEstoque}</td><td>${forn ? forn.nome : 'ID: '+p.idForn}</td>
                <td><button onclick="prepararCorrecaoEstoque(${p.id})" class="btn-azul">✏️</button>
                <button onclick="removerDado('estoque', ${p.id})" class="btn-excluir">🗑️</button></td></tr>`;
    }).join('');
}

function atualizarTabelaFornecedores() {
    const corpoForn = document.querySelector('#tabelaFornecedores tbody');
    if (!corpoForn) return;
    const forns = JSON.parse(localStorage.getItem('fornecedores')) || [];
    corpoForn.innerHTML = forns.map(f => `<tr><td>${f.id}</td><td>${f.nome}</td>
                <td><button onclick="prepararCorrecaoFornecedor(${f.id})" class="btn-azul">✏️</button>
                <button onclick="removerDado('fornecedores', ${f.id})" class="btn-excluir">🗑️</button></td></tr>`).join('');
}

function removerDado(chave, id) {
    if (!confirm("Excluir registro?")) return;
    let dados = JSON.parse(localStorage.getItem(chave)) || [];
    localStorage.setItem(chave, JSON.stringify(dados.filter(d => d.id !== id)));
    chave === 'fornecedores' ? atualizarTabelaFornecedores() : atualizarTabelasEstoque();
}

function atualizarQtdCarrinho(i, valor) {
    const qtd = parseInt(valor);
    if (!carrinho[i]) return;
    if (!qtd || qtd < 1) { alert("Informe a quantidade."); renderizarCarrinho(); return; }
    carrinho[i].qtdVenda = qtd;
    recalcularItemCarrinho(carrinho[i]);
    renderizarCarrinho();
}

function removerItemCarrinho(i) {
    carrinho.splice(i, 1);
    renderizarCarrinho();
}

// Bind de formulários
const fProd = document.getElementById('estoqueForm');
if (fProd) fProd.onsubmit = salvarProduto;

const fForn = document.getElementById('fornecedorForm');
if (fForn) fForn.onsubmit = salvarFornecedor;
 let carrinho = [];
let editandoFornecedorId = null; // Controle exclusivo para edição de fornecedores
let editandoProdutoId = null; // Correção pelo lápis: atualiza o produto, sem somar entrada

document.addEventListener('DOMContentLoaded', () => {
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

 function finalizarVenda() {
    if (carrinho.length === 0) return alert("Carrinho vazio!");
    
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
            <p>RECEBIDO: R$ ${recebido.toFixed(2)}</p>
            <p>TROCO: ${troco}</p>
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
            nome: item.nome, qtd: item.qtdVenda,
            valorVenda: item.precoUnit, totalItem: item.subtotal,
            qtdPromocao: item.qtdPromocao || 0, precoPromocao: item.precoPromocao || 0,
            promocoes: item.promocoes || 0, economia: item.economia || 0,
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
    const vendas = JSON.parse(localStorage.getItem('vendasDoDia')) || [];
    if(vendas.length === 0) return alert("Sem vendas!");
    let totalGeral = 0;
    let html = `<h2>Fechamento de Vendas - ${new Date().toLocaleDateString()}</h2>
                <table border="1" style="width:100%;border-collapse:collapse;">
                <tr style="background:#eee"><th>Cupom</th><th>Mercadoria</th><th>Qtd</th><th>Vlr Unit.</th><th>Subtotal</th></tr>`;
    
    vendas.forEach(v => {
        const promoFech = textoPromocao(v);
        html += `<tr><td>${v.cupom ? 'nº ' + v.cupom : '—'}</td><td>${v.nome}${promoFech ? `<br><small>${promoFech}</small>` : ''}</td><td>${v.qtd}</td><td>R$ ${v.valorVenda.toFixed(2)}</td><td>R$ ${v.totalItem.toFixed(2)}</td></tr>`;
        totalGeral += v.totalItem;
    });
    html += `</table><h3>Total Geral: R$ ${totalGeral.toFixed(2)}</h3>`;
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
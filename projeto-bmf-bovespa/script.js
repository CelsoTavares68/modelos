   const TOKEN_B3 = 'COLE_SEU_TOKEN_AQUI'; // cole aqui o seu token da brapi
const CHAVE_HG_BRASIL = 'COLE_SUA_CHAVE_HG_AQUI'; // cole aqui a sua chave gratuita da HG Brasil (uso exposto) 

  // LISTAS ORIGINAIS
const LISTA_AGRO_BMF = "JBSS3,BRFS3,BEEF3,MRFG3,CAML3,SLCE3,AGRO3,SMTO3,KEPL3,SOJA3";
const LISTA_ACOES_B3 = "PETR4,BBAS3,SBSP3,CPLE6,CMIG4,ELET3,SAPR11,BANESE3,BMEB4,BNBR3";

const MAPA_NOMES_AGRO = {
    "JBSS3": "JBS (Carnes)", 
    "BRFS3": "BRF (Frango/Suíno)", 
    "BEEF3": "Minerva (Bovinos)",
    "MRFG3": "Marfrig (Bovinos)", 
    "CAML3": "Camil (Arroz/Peixe)", 
    "SLCE3": "SLC Agrícola (Grãos)",
    "AGRO3": "BrasilAgro (Grãos)",
    "SMTO3": "São Martinho (Etanol)",
    "KEPL3": "Kepler Weber (Silos)",
    "SOJA3": "Boa Safra (Sementes)"
};

// =========================================================
//   INDICADORES (atualizados automaticamente pelo Banco Central;
//   os valores abaixo são só reserva se a busca falhar)
// =========================================================
let SELIC_ATUAL = 14.40; 
let CDI_ATUAL   = 14.40;
let IPCA_ATUAL  = 4.72; 
let IGPM_ATUAL  = 1.95; 
// =========================================================

let chartMercado = null;
let minhaCarteira = JSON.parse(localStorage.getItem('minhaCarteira')) || [];
let COTACAO_USD = 0;
let COTACAO_EUR = 0;

// =========================================================
// CACHE DE DADOS (melhoria pontual: corrigir a brapi)
// A brapi gratuita atualiza a cada 30 minutos e permite
// 1.000 requisições/mês, então guardamos as respostas no
// aparelho por 30 minutos, deduplicamos chamadas iguais e,
// se a API falhar, reaproveitamos o último dado guardado em
// vez de esvaziar a tela. A carteira salva não é tocada.
// =========================================================
const CACHE_TEMPO_MS = 30 * 60 * 1000;
const CACHE_TAXAS_MS = 24 * 60 * 60 * 1000;
const CACHE_PREFIXO = "dashboardFinanceiroCache:v2:";
const requisicoesEmAndamento = new Map();
let atualizacaoEmAndamento = null;
let timerAtualizacao = null;
let ultimaAtualizacao = 0;

function lerCache(chave) {
    try {
        const bruto = localStorage.getItem(CACHE_PREFIXO + chave);
        return bruto ? JSON.parse(bruto) : null;
    } catch (e) { return null; }
}

function gravarCache(chave, registro) {
    try { localStorage.setItem(CACHE_PREFIXO + chave, JSON.stringify(registro)); } catch (e) {}
}

async function buscarJsonComCache(chave, url, respostaValida, tempoCacheMs, aoFalhar) {
    const guardado = lerCache(chave);
    if (guardado && Date.now() - guardado.quando < (tempoCacheMs || CACHE_TEMPO_MS)) {
        return guardado.falha ? null : guardado.dados;
    }
    if (requisicoesEmAndamento.has(chave)) return requisicoesEmAndamento.get(chave);

    const promessa = (async () => {
        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error("HTTP " + res.status);
            const dados = await res.json();
            if (respostaValida && !respostaValida(dados)) throw new Error("Resposta sem dados");
            gravarCache(chave, { quando: Date.now(), dados: dados });
            return dados;
        } catch (e) {
            if (aoFalhar) aoFalhar(e);
            if (guardado && !guardado.falha && guardado.dados) {
                gravarCache(chave, { quando: Date.now(), dados: guardado.dados });
                return guardado.dados;
            }
            gravarCache(chave, { quando: Date.now(), falha: true });
            return null;
        } finally {
            requisicoesEmAndamento.delete(chave);
        }
    })();

    requisicoesEmAndamento.set(chave, promessa);
    return promessa;
}

function tokenBrapiConfigurado() {
    return TOKEN_B3 && TOKEN_B3 !== 'COLE_SEU_TOKEN_AQUI';
}

// Cotação individual da brapi com cache; devolve o mesmo formato
// de antes ({ results: [...] }) ou null.
let tokenBrapiRejeitado = false;

function chaveTokenRejeitado() {
    let h = 0;
    for (const c of String(TOKEN_B3)) h = ((h << 5) - h + c.charCodeAt(0)) | 0;
    return 'token-rejeitado:' + h;
}

async function buscarCotacaoBrapi(ticker) {
    if (!tokenBrapiConfigurado() || tokenBrapiRejeitado) return null;
    const rejeitado = lerCache(chaveTokenRejeitado());
    if (rejeitado && Date.now() - rejeitado.quando < CACHE_TEMPO_MS) {
        tokenBrapiRejeitado = true;
        return null;
    }
    return buscarJsonComCache(
        'cotacao:' + ticker,
        `https://brapi.dev/api/quote/${encodeURIComponent(ticker)}?token=${encodeURIComponent(TOKEN_B3)}`,
        d => d && d.results && d.results[0],
        null,
        e => {
            if (String(e && e.message).includes('401')) {
                tokenBrapiRejeitado = true;
                gravarCache(chaveTokenRejeitado(), { quando: Date.now(), falha: true });
            }
        }
    );
}

// A lista geral da brapi (a mesma do ranking) traz preço e
// variação de todos os ativos numa chamada só. Ela serve de
// reserva: se uma cotação individual falhar (token, limite ou
// formato do ticker), a linha/card é preenchido com o dado da
// lista em vez de sumir da tela — e sem gastar chamadas extras.
let mapaListaBrapi = null;
let dadosListaBrapi = null;
let dadosListaQuando = 0;
let promessaListaBrapi = null;

async function buscarListaBrapi() {
    if (dadosListaBrapi && Date.now() - dadosListaQuando < CACHE_TEMPO_MS) return dadosListaBrapi;
    if (!promessaListaBrapi) {
        promessaListaBrapi = (async () => {
            const url = tokenBrapiConfigurado()
                ? `https://brapi.dev/api/quote/list?token=${encodeURIComponent(TOKEN_B3)}`
                : 'https://brapi.dev/api/quote/list';
            const data = await buscarJsonComCache('ranking', url, d => d && d.stocks);
            if (data && data.stocks) {
                dadosListaBrapi = data;
                dadosListaQuando = Date.now();
                mapaListaBrapi = new Map(data.stocks.map(s => [String(s.stock).replace('.SA', ''), s]));
            }
            return data;
        })();
        promessaListaBrapi.finally(() => { promessaListaBrapi = null; });
    }
    return promessaListaBrapi;
}

function itemDaListaBrapi(ticker) {
    if (!mapaListaBrapi) return null;
    const s = mapaListaBrapi.get(String(ticker).replace('.SA', ''));
    if (!s || !s.close) return null;
    return {
        symbol: s.stock,
        longName: s.name,
        regularMarketPrice: s.close,
        regularMarketChangePercent: s.change || 0
    };
}

// Tenta a cotação individual nos formatos dados e, se todas
// falharem, usa o dado da lista geral.
async function buscarCotacaoComReserva(simbolos) {
    for (const simbolo of simbolos) {
        const data = await buscarCotacaoBrapi(simbolo);
        if (data && data.results && data.results[0]) return data.results[0];
    }
    await buscarListaBrapi();
    for (const simbolo of simbolos) {
        const item = itemDaListaBrapi(simbolo);
        if (item) return item;
    }
    return null;
}


window.onload = () => {
    const dataElemento = document.getElementById('data-atual');
    if (dataElemento) dataElemento.innerText = new Date().toLocaleDateString('pt-BR');
    inicializarApp();
    agendarAtualizacaoAutomatica();
    document.addEventListener('visibilitychange', aoMudarVisibilidade);
};

async function inicializarApp() {
    if (atualizacaoEmAndamento) return atualizacaoEmAndamento;

    atualizacaoEmAndamento = (async () => {
        ultimaAtualizacao = Date.now();
        const status = document.getElementById('status-conexao');
        if (status) status.innerText = "🔄 Sincronizando sistema...";

        const tbody = document.getElementById("corpo-cotacoes");
        if (tbody) tbody.innerHTML = "";

        atualizarPainelCarteira();

        // Chamadas iniciais
        buscarApenasMoedas();
        buscarApenasTaxas();

        // NOVA CHAMADA: Busca as bolsas mundiais
        await buscarIndicesGlobais();

        await buscarCotacoesAgro();
        await buscarFIAGROs();
        await buscarCotacoesBovespa();
    })();

    try { await atualizacaoEmAndamento; }
    finally { atualizacaoEmAndamento = null; }
}

// Atualização automática a cada 30 minutos (respeitando o cache,
// sem gastar chamadas à toa). Pausa com a aba oculta.
function agendarAtualizacaoAutomatica() {
    if (timerAtualizacao) clearTimeout(timerAtualizacao);
    const espera = Math.max(1000, CACHE_TEMPO_MS - (Date.now() - ultimaAtualizacao));
    timerAtualizacao = setTimeout(async () => {
        timerAtualizacao = null;
        if (document.hidden) return;
        await inicializarApp();
        agendarAtualizacaoAutomatica();
    }, espera);
}

function aoMudarVisibilidade() {
    if (document.hidden) {
        if (timerAtualizacao) { clearTimeout(timerAtualizacao); timerAtualizacao = null; }
        return;
    }
    if (Date.now() - ultimaAtualizacao >= CACHE_TEMPO_MS) {
        inicializarApp().then(agendarAtualizacaoAutomatica);
    } else {
        agendarAtualizacaoAutomatica();
    }
}

// --- NOVIDADE: FUNÇÃO PARA BOLSAS MUNDIAIS ---
// Melhoria pontual: a brapi só cobre o mercado brasileiro, por isso
// os códigos estrangeiros antigos (^GSPC, ^IXIC, ^FTSE) nunca
// carregavam. Agora Ibovespa, IFIX, Nasdaq, Dow Jones, CAC 40 e
// Nikkei vêm em pontos reais pela HG Brasil (chave gratuita no topo
// do arquivo); os demais mercados (Argentina/Mercosul, S&P 500,
// Europa, Ásia, China e Mundo) vêm por ETFs/BDRs negociados na B3,
// identificados no nome do card, com a cota em reais. O desenho do
// card é exatamente o original.
async function buscarIndicesHg() {
    if (!CHAVE_HG_BRASIL || CHAVE_HG_BRASIL === 'COLE_SUA_CHAVE_HG_AQUI') return null;
    const dados = await buscarJsonComCache(
        'hg-indices',
        'https://api.hgbrasil.com/finance?format=json-cors&fields=only_results,stocks&key=' + encodeURIComponent(CHAVE_HG_BRASIL),
        d => d && d.valid_key !== false && (d.stocks || (d.results && d.results.stocks))
    );
    if (!dados) return null;
    // Com fields=only_results a HG devolve { stocks: {...} } direto;
    // sem esse parâmetro seria { results: { stocks: {...} } }.
    return dados.stocks || (dados.results && dados.results.stocks) || null;
}

async function buscarIndicesGlobais() {
    const container = document.getElementById('indices-globais');
    if (!container) return;

    const hg = await buscarIndicesHg();
    const temHg = codigo => !!(hg && hg[codigo] && hg[codigo].points);

    const listaIndices = [
        temHg('IBOVESPA')
            ? { hg: 'IBOVESPA', nome: '🇧🇷 IBOVESPA', destaque: true }
            : { id: '^BVSP', nome: '🇧🇷 IBOVESPA', destaque: true },
        { id: 'ARGE11', nome: '🇦🇷 Argentina (ETF ARGE11)', moeda: true },
        { id: 'IVVB11', nome: '🇺🇸 S&P 500 (ETF IVVB11)', moeda: true },
        temHg('NASDAQ')
            ? { hg: 'NASDAQ', nome: '🇺🇸 NASDAQ' }
            : { id: 'NASD11', nome: '🇺🇸 NASDAQ (ETF NASD11)', moeda: true },
        ...(temHg('DOWJONES') ? [{ hg: 'DOWJONES', nome: '🇺🇸 Dow Jones' }] : []),
        ...(temHg('CAC') ? [{ hg: 'CAC', nome: '🇫🇷 CAC 40' }] : []),
        { id: 'BIEU39', nome: '🇪🇺 Europa (BDR BIEU39)', moeda: true },
        temHg('NIKKEI')
            ? { hg: 'NIKKEI', nome: '🇯🇵 Nikkei 225' }
            : { id: 'BEWJ39', nome: '🇯🇵 Japão (BDR BEWJ39)', moeda: true },
        { id: 'BAAX39', nome: '🌏 Ásia ex-Japão (BDR BAAX39)', moeda: true },
        { id: 'XINA11', nome: '🇨🇳 China (ETF XINA11)', moeda: true },
        { id: 'WRLD11', nome: '🌍 Mundo (ETF WRLD11)', moeda: true },
        temHg('IFIX')
            ? { hg: 'IFIX', nome: '🇧🇷 IFIX' }
            : { id: 'IFIX.SA', nome: '🇧🇷 IFIX' }
    ];

    container.innerHTML = "";

    for (const item of listaIndices) {
        try {
            let preco = 0;
            let pct = 0;

            if (item.hg) {
                preco = hg[item.hg].points || 0;
                pct = hg[item.hg].variation || 0;
            } else {
                const result = await buscarCotacaoComReserva([item.id]);
                if (!result) continue;
                preco = result.regularMarketPrice || result.price || 0;
                pct = result.regularMarketChangePercent || result.changePercent || 0;
            }
            if (!preco) continue;

            const cor = pct >= 0 ? 'texto-alta' : 'texto-queda';
            const seta = pct >= 0 ? '▲' : '▼';
            const valor = item.moeda
                ? 'R$ ' + preco.toLocaleString('pt-BR', {minimumFractionDigits: 2})
                : preco.toLocaleString('pt-BR');

            container.innerHTML += `
                    <div class="card-investimento" style="padding: 15px; ${item.destaque ? 'border-bottom: 3px solid #527496;' : ''}">
                        <h4 style="margin-bottom: 5px; font-size: 0.85rem;">${item.nome}</h4>
                        <b style="font-size: 1.1rem; display: block;">${valor}</b>
                        <span class="${cor}" style="font-weight: bold; font-size: 0.9rem;">
                            ${seta} ${pct.toFixed(2)}%
                        </span>
                    </div>`;
        } catch (e) {
            console.warn(`Erro ao carregar índice ${item.hg || item.id}`);
        }
    }
}


// --- MOEDAS E CRIPTOS ---
 async function buscarApenasMoedas() {
    try {
        const url = 'https://economia.awesomeapi.com.br/last/USD-BRL,EUR-BRL,BTC-BRL,ETH-BRL,XAU-BRL';
        const d = await buscarJsonComCache('moedas', url, dados => dados && dados.USDBRL);
        if (!d) return;
        const SPREAD = 1.08; // O seu multiplicador de 8% para o Turismo

        if (d.USDBRL) {
            COTACAO_USD = parseFloat(d.USDBRL.bid); 
            // Exibe no painel (Comercial e Turismo)
            document.getElementById('usd-comercial').innerText = "R$ " + COTACAO_USD.toFixed(2);
            document.getElementById('usd-turismo').innerText = "R$ " + (COTACAO_USD * SPREAD).toFixed(2);
        }
        
        if (d.EURBRL) {
            COTACAO_EUR = parseFloat(d.EURBRL.bid);
            // Exibe no painel (Comercial e Turismo)
            document.getElementById('eur-comercial').innerText = "R$ " + COTACAO_EUR.toFixed(2);
            document.getElementById('eur-turismo').innerText = "R$ " + (COTACAO_EUR * SPREAD).toFixed(2);
        }
        if (d.BTCBRL) document.getElementById('btc-val').innerText = "R$ " + parseFloat(d.BTCBRL.bid).toLocaleString('pt-BR');
        if (d.ETHBRL) document.getElementById('eth-val').innerText = "R$ " + parseFloat(d.ETHBRL.bid).toLocaleString('pt-BR');
        if (d.XAUBRL) {
            const ouroGrama = parseFloat(d.XAUBRL.bid) / 31.1035;
            document.getElementById('gold-val').innerText = "R$ " + ouroGrama.toFixed(2);
        }
    } catch (e) { console.error("Erro Moedas:", e); }
}

function converterMoedas(origem) {
    const valorBRL = document.getElementById('calc-brl');
    const valorUSD = document.getElementById('calc-usd');
    const valorEUR = document.getElementById('calc-eur');

    if (COTACAO_USD === 0 || COTACAO_EUR === 0) return;

    if (origem === 'BRL') {
        const v = parseFloat(valorBRL.value);
        valorUSD.value = (v / COTACAO_USD).toFixed(2);
        valorEUR.value = (v / COTACAO_EUR).toFixed(2);
    } 
    else if (origem === 'USD') {
        const v = parseFloat(valorUSD.value);
        const emReais = v * COTACAO_USD;
        valorBRL.value = emReais.toFixed(2);
        valorEUR.value = (emReais / COTACAO_EUR).toFixed(2);
    } 
    else if (origem === 'EUR') {
        const v = parseFloat(valorEUR.value);
        const emReais = v * COTACAO_EUR;
        valorBRL.value = emReais.toFixed(2);
        valorUSD.value = (emReais / COTACAO_USD).toFixed(2);
    }
}

// --- TAXAS ---
// Melhoria pontual: Selic, CDI, IPCA e IGP-M buscados
// automaticamente na API pública do Banco Central (SGS), sem
// chave, com cache de 24 horas. Se falhar, ficam os valores de
// reserva do topo do arquivo. A exibição é a mesma de antes.
function mostrarTaxas() {
    document.getElementById('taxa-selic').innerText = SELIC_ATUAL.toFixed(2) + "%";
    document.getElementById('taxa-cdi').innerText = CDI_ATUAL.toFixed(2) + "%";
    document.getElementById('taxa-ipca').innerText = IPCA_ATUAL.toFixed(2) + "%";
    document.getElementById('taxa-igpm').innerText = IGPM_ATUAL.toFixed(2) + "%";
}

async function buscarSerieBCB(codigo, quantidade) {
    return buscarJsonComCache(
        'bcb:' + codigo + ':' + quantidade,
        `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${codigo}/dados/ultimos/${quantidade}?formato=json`,
        d => Array.isArray(d) && d.length > 0,
        CACHE_TAXAS_MS
    );
}

function ultimoValorSerie(dados) {
    if (!dados || !dados.length) return null;
    const valor = parseFloat(String(dados[dados.length - 1].valor).replace(',', '.'));
    return isNaN(valor) ? null : valor;
}

function acumulado12Meses(dados) {
    if (!dados || dados.length < 12) return null;
    let acumulado = 1;
    dados.slice(-12).forEach(item => {
        const valor = parseFloat(String(item.valor).replace(',', '.'));
        if (!isNaN(valor)) acumulado *= (1 + valor / 100);
    });
    return (acumulado - 1) * 100;
}

async function buscarApenasTaxas() {
    mostrarTaxas();
    try {
        const [selic, cdi, ipca12m, igpmMensal] = await Promise.all([
            buscarSerieBCB(432, 1),    // Meta Selic (% ao ano)
            buscarSerieBCB(4389, 1),   // CDI anualizado (% ao ano)
            buscarSerieBCB(13522, 1),  // IPCA acumulado em 12 meses (%)
            buscarSerieBCB(189, 12)    // IGP-M mensal (%), acumulado em 12 meses
        ]);

        const novaSelic = ultimoValorSerie(selic);
        const novoCdi = ultimoValorSerie(cdi);
        const novoIpca = ultimoValorSerie(ipca12m);
        const novoIgpm = acumulado12Meses(igpmMensal);

        if (novaSelic !== null) SELIC_ATUAL = novaSelic;
        if (novoCdi !== null) CDI_ATUAL = novoCdi;
        if (novoIpca !== null) IPCA_ATUAL = novoIpca;
        if (novoIgpm !== null) IGPM_ATUAL = novoIgpm;

        mostrarTaxas();
    } catch (e) {
        console.warn("Não foi possível atualizar as taxas do Banco Central.", e);
    }
}

// --- MERCADO AGRO ---
async function buscarCotacoesAgro() {
    const ativos = LISTA_AGRO_BMF.split(',');
    for (const ticker of ativos) {
        const tickerLimpo = ticker.trim();
        // Mesma ordem de tentativas de antes (sem e com ".SA"),
        // agora com cache de 30 minutos e reserva da lista geral.
        const item = await buscarCotacaoComReserva([tickerLimpo, tickerLimpo + '.SA']);
        if (item) renderizarLinhaTabela(item, "BMF");
    }
}

// --- FIAGRO ---
// A seção já existia no index.html, mas o script original não a
// preenchia. As linhas usam exatamente o mesmo desenho das
// linhas da tabela principal.
const LISTA_FIAGROS = "VGIA11,KNCA11,RURA11,FGAA11";
const MAPA_NOMES_FIAGRO = {
    "VGIA11": "Valora CRA Fiagro",
    "KNCA11": "Kinea Crédito Agro Fiagro",
    "RURA11": "Itaú Asset Rural Fiagro",
    "FGAA11": "FG/Agro Fiagro"
};

async function buscarFIAGROs() {
    const tbody = document.getElementById('corpo-fiagros');
    if (!tbody) return;
    tbody.innerHTML = "";

    for (const ticker of LISTA_FIAGROS.split(',')) {
        const tickerLimpo = ticker.trim();
        const item = await buscarCotacaoComReserva([tickerLimpo, tickerLimpo + '.SA']);
        if (item) {
            const preco = item.regularMarketPrice || item.price || 0;
            const variacao = item.regularMarketChangePercent || item.changePercent || 0;
            const subNome = item.longName || item.shortName || MAPA_NOMES_FIAGRO[tickerLimpo] || "";
            tbody.innerHTML += `
        <tr id="linha-${tickerLimpo}" class="setor-fiagro">
            <td><b>${tickerLimpo}</b><br><small style="opacity:0.7">${subNome}</small></td>
            <td>R$ ${preco.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</td>
            <td class="${variacao >= 0 ? 'texto-alta' : 'texto-queda'}">${variacao.toFixed(2)}%</td>
        </tr>`;
        }
    }
}

// --- MERCADO BOVESPA ---
async function buscarCotacoesBovespa() {
    try {
        const dataRanking = await buscarListaBrapi();
        if (dataRanking && dataRanking.stocks) processarRanking(dataRanking);

        const limpar = (t) => t.trim().replace('.SA', '').replace(/F$/, '') + ".SA";
        const arrayEstatais = LISTA_ACOES_B3.split(',').map(limpar);
        const arrayCarteira = minhaCarteira.map(a => limpar(a.ticker));
        const todosTickers = [...new Set([...arrayEstatais, ...arrayCarteira])];

        if (todosTickers.length === 0) return;

        const promessas = todosTickers.map(t => buscarCotacaoComReserva([t]));
        const r = await Promise.all(promessas);
        const resultadosFinais = r.filter(x => x && x.symbol);

        if (resultadosFinais.length > 0) {
            document.querySelectorAll('.setor-b3').forEach(l => l.remove());
            resultadosFinais.forEach(item => {
                if (item && item.symbol) renderizarLinhaTabela(item, "B3");
            });
            atualizarPainelCarteira(resultadosFinais);
        }

        document.getElementById('status-conexao').innerText = "✅ Sistema Online";
    } catch (e) {
        console.error("Erro Bovespa:", e);
    }
}

function renderizarLinhaTabela(item, origem) {
    const tbody = document.getElementById("corpo-cotacoes");
    if (!tbody || !item) return;

    const symbolOriginal = item.symbol.replace('.SA', '');
    let nomePrincipal = symbolOriginal;
    let subNome = "";

    if (origem === "BMF") {
        nomePrincipal = MAPA_NOMES_AGRO[symbolOriginal] || symbolOriginal;
        subNome = symbolOriginal;
    } else {
        nomePrincipal = symbolOriginal;
        subNome = item.longName || item.shortName || "";
    }

    const preco = item.regularMarketPrice || item.price || 0;
    const variacao = item.regularMarketChangePercent || item.changePercent || 0;

    if (document.getElementById(`linha-${symbolOriginal}`)) return;

    tbody.innerHTML += `
        <tr id="linha-${symbolOriginal}" class="setor-${origem.toLowerCase()}">
            <td><b>${nomePrincipal}</b><br><small style="opacity:0.7">${subNome}</small></td>
            <td>R$ ${preco.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</td>
            <td class="${variacao >= 0 ? 'texto-alta' : 'texto-queda'}">${variacao.toFixed(2)}%</td>
        </tr>`;
}

function processarRanking(dataRanking) {
    const apenasAcoes = dataRanking.stocks.filter(s => s.stock.replace('.SA', '').length <= 6);
    const ordenado = [...apenasAcoes].sort((a, b) => (b.change || 0) - (a.change || 0));

    const topAltas = ordenado.slice(0, 15);
    const topBaixas = ordenado.slice(-15).reverse();

    const formatLi = (a, c) => {
        let nome = a.name || a.stock;
        if (nome.includes(" - ")) nome = nome.split(" - ")[1];
        return `
            <li style="display: flex; justify-content: space-between; align-items: center; padding: 10px 5px; border-bottom: 1px solid rgba(0,0,0,0.05);">
                <span style="flex: 1; text-align: left; min-width: 0;">
                    <b style="display: block; font-size: 0.95em;">${a.stock.replace('.SA', '')}</b>
                    <small style="display: block; color: #777; font-size: 0.75em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 140px;">${nome}</small>
                </span>
                <span style="flex: 1; text-align: center; color: #444; font-size: 0.9em;">R$ ${(a.close || 0).toFixed(2)}</span>
                <span class="${c}" style="flex: 1; text-align: right; font-weight: bold;">${(a.change || 0).toFixed(2)}%</span>
            </li>`;
    };

    document.getElementById('lista-altas').innerHTML = topAltas.map(a => formatLi(a, 'texto-alta')).join('');
    document.getElementById('lista-baixas').innerHTML = topBaixas.map(a => formatLi(a, 'texto-queda')).join('');

    if (typeof renderizarGrafico === "function") {
        const dadosCompletosGrafico = [...topAltas, ...topBaixas].map(item => ({
            symbol: item.stock.replace('.SA', ''),
            change: item.change || 0
        }));
        renderizarGrafico(dadosCompletosGrafico);
    }
}

function atualizarPainelCarteira(dadosApi = null) {
    const tbody = document.getElementById('corpo-carteira');
    if (!tbody) return;
    
    tbody.innerHTML = "";
    minhaCarteira.forEach((item, index) => {
        const tickerLimpoCarteira = item.ticker.trim().replace('.SA', '').replace(/F$/, '');
        const info = dadosApi ? dadosApi.find(res => res.symbol.replace('.SA', '').replace(/F$/, '') === tickerLimpoCarteira) : null;

        const precoAtual = info ? (info.regularMarketPrice || info.price) : null;
        const nomeEmpresa = info && (info.longName || info.shortName) ? (info.longName || info.shortName) : "Monitorando...";
        
        let cor = ""; let pct = "Carregando...";
        if (precoAtual) {
            const varP = ((precoAtual - item.precoPago) / item.precoPago) * 100;
            pct = (varP >= 0 ? '+' : '') + varP.toFixed(2) + "%";
            cor = varP >= 0 ? "texto-alta" : "texto-queda";
        }

        tbody.innerHTML += `
            <tr class="${cor}">
                <td><b>${item.ticker}</b><br><small style="opacity:0.7">${nomeEmpresa}</small></td>
                <td>R$ ${item.precoPago.toFixed(2)}</td>
                <td>${precoAtual ? 'R$ ' + precoAtual.toFixed(2) : '---'}</td>
                <td style="font-weight:bold">${pct}</td>
                <td><button class="btn-remover" onclick="removerDaCarteira(${index})">🗑️</button></td>
            </tr>`;
    });
}

function adicionarAcaoCarteira() {
    const t = document.getElementById('tickerCompra').value.toUpperCase().trim();
    const p = parseFloat(document.getElementById('precoPago').value);
    if (t && !isNaN(p)) {
        minhaCarteira.push({ ticker: t, precoPago: p });
        localStorage.setItem('minhaCarteira', JSON.stringify(minhaCarteira));
        document.getElementById('tickerCompra').value = "";
        document.getElementById('precoPago').value = "";
        atualizarPainelCarteira(); 
        buscarCotacoesBovespa();
    }
}

function removerDaCarteira(index) {
    minhaCarteira.splice(index, 1);
    localStorage.setItem('minhaCarteira', JSON.stringify(minhaCarteira));
    atualizarPainelCarteira();
    buscarCotacoesBovespa();
}

 function calcularRentabilidade() {
    const valor = parseFloat(document.getElementById('valorInvestido').value);
    const container = document.getElementById('tabela-rendimentos');
    if (!valor || valor <= 0) return;

    // Agora usa os valores que vieram da API HG Brasil
    const calcCDB = (v) => (v * (CDI_ATUAL / 100 / 12)) * 0.775; // 22.5% IR (curto prazo)
    const calcLCI = (v) => (v * ((CDI_ATUAL * 0.9) / 100 / 12)); // LCI 90% isenta
    const calcPoup = (v) => (v * 0.0066); // Regra padrão 0.66% + TR

    container.innerHTML = `
        <div class="card-investimento">
            <h4>CDB (100% CDI)</h4>
            <p>Mensal aprox: <strong>R$ ${calcCDB(valor).toFixed(2)}</strong></p>
            <small>Base: ${CDI_ATUAL}% a.a.</small>
        </div>
        <div class="card-investimento">
            <h4>LCI (90% CDI)</h4>
            <p>Mensal aprox: <strong>R$ ${calcLCI(valor).toFixed(2)}</strong></p>
            <small>Isento de IR</small>
        </div>
        <div class="card-investimento">
            <h4>Poupança</h4>
            <p>Mensal aprox: <strong>R$ ${calcPoup(valor).toFixed(2)}</strong></p>
            <small>0.66% + TR</small>
        </div>`;
}

function toggleDarkMode() { document.body.classList.toggle('dark-mode'); }

function filtrarTabela(tipo) {
    const linhas = document.querySelectorAll("#corpo-cotacoes tr");
    linhas.forEach(l => {
        l.style.display = (tipo === 'todos' || l.classList.contains('setor-' + tipo)) ? "" : "none";
    });
}

function renderizarGrafico(dados) {
    const canvas = document.getElementById('graficoMercado');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (chartMercado) chartMercado.destroy();
    chartMercado = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: dados.map(a => a.symbol),
            datasets: [{ 
                label: '% Var', 
                data: dados.map(a => a.change || 0), 
                backgroundColor: dados.map(a => (a.change || 0) >= 0 ? '#27ae60' : '#e74c3c') 
            }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });
}

function toggleAjuda() {
    const p = document.getElementById("painel-ajuda");
    if (p) p.style.display = (p.style.display === "none" || p.style.display === "") ? "block" : "none";
}
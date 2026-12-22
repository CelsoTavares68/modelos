// Pet Manager Pro — Versão 1.4
// Modernização no padrão do SCC (projeto-agendamento): visual
// azul/branco/preto/cinza, tema claro/escuro, backup, PDF sem
// internet, ficha/histórico do pet e correções de uso.
// As chaves pet_* e os preços são os mesmos de antes, para os
// cadastros já guardados continuarem valendo.
let petAtualAtendimento = null;
let idPetEmEdicao = null;
let idAgendamentoEmEdicao = null;
let fotoBase64 = "";
let petFichaAtual = null;
let prontuarioAtual = null;
let idServicoEmEdicao = null;
// Sala do profissional aberta: 'banho-tosa' (tosador), 'veterinario'
// ou null (recepção/tela completa, vê todos). Ao entrar numa sala a
// visão fica TRAVADA nela: agendados do dia, espera e arquivo mostram
// só os serviços daquele setor, sem botão para trocar para o outro
// profissional nem para "ver todos" (para voltar à recepção, reabrir
// o aplicativo). Na Rede Local a trava já vem do endereço do setor
// (/banho-tosa ou /veterinario) em __PETSHOP_SETOR_TRAVADO__.
const profissionalTravado =
    (typeof window !== 'undefined' &&
     (window.__PETSHOP_SETOR_TRAVADO__ === 'banho-tosa' ||
      window.__PETSHOP_SETOR_TRAVADO__ === 'veterinario'))
        ? window.__PETSHOP_SETOR_TRAVADO__ : null;
let profissionalAtual = profissionalTravado;

// Preços antigos, só para registros feitos antes do cadastro de
// serviços (snapshot ausente). A tabela atual mora em pet_servicos.
const TABELA_PRECOS = {
    "Banho": 50.00,
    "Tosa": 60.00,
    "Banho e Tosa": 100.00,
    "Veterinario": 150.00,
    "Veterinário": 150.00
};
const SERVICOS_PADRAO = [
    { id: 'serv-banho', nome: 'Banho', preco: 50.00, setor: 'banho-tosa' },
    { id: 'serv-tosa', nome: 'Tosa', preco: 60.00, setor: 'banho-tosa' },
    { id: 'serv-banho-tosa', nome: 'Banho e Tosa', preco: 100.00, setor: 'banho-tosa' },
    { id: 'serv-veterinario', nome: 'Veterinário', preco: 150.00, setor: 'veterinario' }
];
const CHAVES = ['pet_cadastros', 'pet_agendados', 'pet_espera',
    'pet_prontuarios', 'pet_historico', 'pet_chamada_monitor', 'pet_servicos', 'petshop_tema'];

// ---------- utilidades ----------
function esc(t) {
    return String(t == null ? '' : t)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function semAcento(t) {
    return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
}
function ler(chave, padrao) {
    try {
        const v = JSON.parse(localStorage.getItem(chave));
        return (v === null || v === undefined) ? padrao : v;
    } catch (e) { return padrao; }
}
function gravar(chave, valor) {
    try {
        localStorage.setItem(chave, JSON.stringify(valor));
        return true;
    } catch (e) {
        alert('Não foi possível salvar: o espaço de dados do aparelho pode estar cheio. Faça um backup e apague fotos ou arquivos antigos.');
        return false;
    }
}
function hojeLocal() {
    const d = new Date();
    const p = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
function dataBR(iso) {
    if (!iso) return '';
    const p = String(iso).split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : iso;
}
function dinheiro(v) {
    return 'R$ ' + Number(v || 0).toFixed(2).replace('.', ',');
}
function nomeServico(s) { return s === 'Veterinario' ? 'Veterinário' : (s || ''); }
function setorLegado(nome) {
    return semAcento(nomeServico(nome)) === 'VETERINARIO' ? 'veterinario' : 'banho-tosa';
}
function nomeSetor(setor) { return setor === 'veterinario' ? 'Veterinário' : 'Banho e Tosa'; }
function lerServicos() {
    let bruto = null;
    try { bruto = localStorage.getItem('pet_servicos'); } catch (e) {}
    if (bruto === null || bruto === undefined) {
        // Primeira abertura na 1.2: semeia os quatro serviços que já
        // existiam, com os preços de antes. Depois disso a lista é
        // do petshop: editar/excluir não volta sozinho.
        try { localStorage.setItem('pet_servicos', JSON.stringify(SERVICOS_PADRAO)); } catch (e) {}
        return SERVICOS_PADRAO.map(s => ({ ...s }));
    }
    let lista;
    try { lista = JSON.parse(bruto); } catch (e) { lista = null; }
    if (!Array.isArray(lista)) return SERVICOS_PADRAO.map(s => ({ ...s }));
    return lista.filter(s => s && s.nome).map(s => ({
        id: s.id || ('serv-' + semAcento(s.nome).toLowerCase().replace(/[^a-z0-9]+/g, '-')),
        nome: nomeServico(String(s.nome)),
        preco: Number(s.preco) || 0,
        setor: s.setor === 'veterinario' ? 'veterinario' : 'banho-tosa'
    }));
}
function acharServico(idOuNome) {
    const lista = lerServicos();
    return lista.find(s => s.id === idOuNome) ||
        lista.find(s => semAcento(s.nome) === semAcento(nomeServico(idOuNome))) || null;
}
function precoServico(s) {
    const achado = acharServico(s);
    return achado ? achado.preco : (TABELA_PRECOS[s] || 0);
}
// Snapshot do registro (agendamento/espera/prontuário): nome, preço
// e setor guardados na hora de agendar. Excluir ou mudar o preço do
// serviço depois NÃO muda o que já estava agendado/atendido.
function precoRegistro(p) {
    if (!p) return 0;
    return p.preco != null ? Number(p.preco) || 0 : precoServico(p.servicoId || p.servico);
}
function setorRegistro(p) {
    if (!p) return 'banho-tosa';
    if (p.servicoSetor === 'veterinario' || p.servicoSetor === 'banho-tosa') return p.servicoSetor;
    const achado = acharServico(p.servicoId || p.servico);
    return achado ? achado.setor : setorLegado(p.servico);
}

// ---------- tema ----------
function aplicarTema() {
    let tema = 'claro';
    try { tema = localStorage.getItem('petshop_tema') || 'claro'; } catch (e) {}
    document.body.classList.toggle('escuro', tema === 'escuro');
}
function alternarTema() {
    const escuro = !document.body.classList.contains('escuro');
    document.body.classList.toggle('escuro', escuro);
    try { localStorage.setItem('petshop_tema', escuro ? 'escuro' : 'claro'); } catch (e) {}
}

// ---------- inicialização ----------
document.addEventListener('DOMContentLoaded', () => {
    aplicarTema();
    const hoje = hojeLocal();
    if (document.getElementById('dataAgendamento')) document.getElementById('dataAgendamento').value = hoje;
    if (document.getElementById('filtroDataAgenda')) document.getElementById('filtroDataAgenda').value = hoje;

    const btnToggle = document.getElementById('btnToggleLista');
    const containerLista = document.getElementById('containerListaPets');
    if (btnToggle && containerLista) {
        btnToggle.onclick = function () {
            if (containerLista.style.display === 'none') {
                containerLista.style.display = 'block';
                atualizarTabelaMembros();
            } else {
                containerLista.style.display = 'none';
            }
        };
    }

    document.addEventListener('paste', function (e) {
        const itens = (e.clipboardData && e.clipboardData.items) || [];
        for (let i = 0; i < itens.length; i++) {
            if (itens[i].type.indexOf('image') !== -1) {
                const blob = itens[i].getAsFile();
                if (blob) reduzirFoto(blob);
            }
        }
    });

    window.addEventListener('storage', () => {
        atualizarServicosUI();
        carregarTabelas();
        atualizarTabelaMembros();
        atualizarHistoricoPainel();
    });

    atualizarServicosUI();
    // Rede Local: a sala já nasce travada pelo endereço do setor.
    if (profissionalTravado) abrirProfissional(profissionalTravado, true);
    else carregarTabelas();
    atualizarTabelaMembros();
    atualizarHistoricoPainel();

    const relogio = () => {
        const r = document.getElementById('relogioMonitor');
        if (r) r.innerText = new Date().toLocaleTimeString('pt-BR');
    };
    relogio();
    setInterval(relogio, 1000);

    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
        navigator.serviceWorker.register('sw.js').catch(() => {});
    }
});

// ---------- foto reduzida ----------
function reduzirFoto(arquivo) {
    const reader = new FileReader();
    reader.onload = function (e) {
        const img = new Image();
        img.onload = function () {
            const max = 480;
            const escala = Math.min(1, max / Math.max(img.width, img.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(img.width * escala));
            canvas.height = Math.max(1, Math.round(img.height * escala));
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            fotoBase64 = canvas.toDataURL('image/jpeg', 0.82);
            mostrarPreviaFoto();
        };
        img.onerror = function () { alert('Não consegui ler essa foto.'); };
        img.src = e.target.result;
    };
    reader.readAsDataURL(arquivo);
}
function lerFoto(input) {
    if (input.files && input.files[0]) reduzirFoto(input.files[0]);
    input.value = '';
}
// Tirar foto na hora do cadastro: no APK usa a câmera do aparelho
// (ponte PetShopCamera, quando existir); no site/celular abre a
// câmera pelo campo com capture; no PC abre o seletor de arquivo.
function tirarFoto() {
    if (window.PetShopCamera && window.PetShopCamera.tirarFoto) {
        window.__fotoCamera = function (base64) {
            if (!base64) return;
            const img = new Image();
            img.onload = function () {
                const max = 480;
                const escala = Math.min(1, max / Math.max(img.width, img.height));
                const canvas = document.createElement('canvas');
                canvas.width = Math.max(1, Math.round(img.width * escala));
                canvas.height = Math.max(1, Math.round(img.height * escala));
                canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                fotoBase64 = canvas.toDataURL('image/jpeg', 0.82);
                mostrarPreviaFoto();
            };
            img.src = base64.indexOf('data:') === 0 ? base64 : 'data:image/jpeg;base64,' + base64;
        };
        window.PetShopCamera.tirarFoto();
        return;
    }
    document.getElementById('inputCamera').click();
}
function mostrarPreviaFoto() {
    const previa = document.getElementById('previaFoto');
    if (previa) previa.innerHTML = fotoBase64
        ? '<img src="' + fotoBase64 + '" alt="Foto do pet">'
        : '<span class="sem-foto">Sem Foto</span>';
}

// ---------- cadastro ----------
function novoIdPet(pets) {
    let id;
    do { id = Math.floor(1000 + Math.random() * 9000); }
    while (pets.some(p => p.id === id));
    return id;
}
function salvarCadastro() {
    const nome = document.getElementById('inome').value.trim().toUpperCase();
    const raca = document.getElementById('documento').value.trim();
    const idade = document.getElementById('endereco').value.trim();
    if (!nome) {
        alert('Nome do Pet é obrigatório!');
        document.getElementById('inome').focus();
        return;
    }
    let pets = ler('pet_cadastros', []);
    if (!Array.isArray(pets)) pets = [];

    const duplicado = pets.find(p => semAcento(p.nome) === semAcento(nome) && p.id !== idPetEmEdicao);
    if (duplicado && !confirm('Já existe um pet cadastrado com o nome ' + duplicado.nome + ' (ID ' + duplicado.id + '). Cadastrar outro com o mesmo nome?')) return;

    if (idPetEmEdicao) {
        const idx = pets.findIndex(p => p.id === idPetEmEdicao);
        if (idx !== -1) pets[idx] = { ...pets[idx], nome, raca, idade, foto: fotoBase64 || pets[idx].foto };
        idPetEmEdicao = null;
        document.querySelector('.btn-salvar').innerText = 'Cadastrar Pet';
    } else {
        pets.push({
            id: novoIdPet(pets),
            nome, raca, idade,
            foto: fotoBase64,
            dataCadastro: new Date().toLocaleDateString('pt-BR')
        });
    }
    if (!gravar('pet_cadastros', pets)) return;
    document.getElementById('inome').value = '';
    document.getElementById('documento').value = '';
    document.getElementById('endereco').value = '';
    fotoBase64 = '';
    mostrarPreviaFoto();
    atualizarTabelaMembros();
    alert('Dados do Pet salvos!');
}
function prepararEdicao(id) {
    const pets = ler('pet_cadastros', []);
    const p = pets.find(pet => pet.id === id);
    if (!p) return;
    document.getElementById('inome').value = p.nome || '';
    document.getElementById('documento').value = p.raca || '';
    document.getElementById('endereco').value = p.idade || '';
    fotoBase64 = p.foto || '';
    mostrarPreviaFoto();
    idPetEmEdicao = id;
    document.querySelector('.btn-salvar').innerText = 'Atualizar Cadastro';
    window.scrollTo(0, 0);
}
function excluirPet(id) {
    const pets = ler('pet_cadastros', []);
    const p = pets.find(pet => pet.id === id);
    if (!p) return;
    if (!confirm('Excluir o cadastro de ' + p.nome + '? Os atendimentos já arquivados continuam no arquivo.')) return;
    gravar('pet_cadastros', pets.filter(pet => pet.id !== id));
    atualizarTabelaMembros();
}
function atualizarTabelaMembros() {
    const pets = ler('pet_cadastros', []);
    const corpo = document.getElementById('lista-corpo');
    if (!corpo || !Array.isArray(pets)) return;
    const buscaEl = document.getElementById('buscaPet');
    const busca = buscaEl ? semAcento(buscaEl.value.trim()) : '';
    const filtrados = busca
        ? pets.filter(p => semAcento(p.nome).includes(busca) || semAcento(p.raca).includes(busca) || String(p.id).includes(busca))
        : pets;
    corpo.innerHTML = filtrados.length === 0
        ? '<tr><td colspan="4" style="text-align:center;">Nenhum pet encontrado.</td></tr>'
        : filtrados.map(p => `
            <tr>
                <td>${esc(p.id)}</td>
                <td><span class="nome-pet" onclick="abrirFichaPet(${Number(p.id)})">${esc(p.nome)}</span></td>
                <td>${esc(p.raca)}</td>
                <td class="acoes">
                    <button class="btn-azul" title="Carteirinha do pet em PDF (foto, dados e cronograma de retornos)" onclick="gerarCarteirinha(${Number(p.id)})">🪪 Carteirinha</button>
                    <button class="btn-cinza" onclick="prepararEdicao(${Number(p.id)})">Ed</button>
                    <button class="btn-preto" title="Excluir pet" onclick="excluirPet(${Number(p.id)})">🗑️</button>
                </td>
            </tr>`).join('');
}


// ---------- serviços (cadastro do petshop) ----------
// A área de Serviços fica oculta e só abre quando solicitada
// (toque no cabeçalho), para não ocupar a tela no dia a dia.
function alternarServicos(abrir) {
    const conteudo = document.getElementById('conteudoServicos');
    const botao = document.getElementById('btnToggleServicos');
    const seta = document.getElementById('setaServicos');
    if (!conteudo) return;
    const mostrar = abrir !== undefined ? !!abrir : conteudo.style.display === 'none';
    conteudo.style.display = mostrar ? 'block' : 'none';
    if (botao) botao.setAttribute('aria-expanded', mostrar ? 'true' : 'false');
    if (seta) seta.textContent = mostrar ? '▾ fechar' : '▸ abrir';
}

// ---------- painel do profissional ----------
// Tosador abre a tela de agendados dele (serviços de banho/tosa);
// veterinário abre a dele (serviços de veterinário). Os valores
// ficam no agendamento, como já estavam.
function nomeProfissional(setor) {
    return setor === 'veterinario' ? 'Veterinário' : 'Tosador';
}
function abrirProfissional(setor, semRolar) {
    // Sala travada: uma vez na sala do tosador/veterinário, não há
    // troca para o outro profissional nem para "ver todos".
    if (profissionalAtual) setor = profissionalAtual;
    profissionalAtual = (setor === 'banho-tosa' || setor === 'veterinario') ? setor : null;
    const btnT = document.getElementById('btnProfTosador');
    const btnV = document.getElementById('btnProfVeterinario');
    const btnTodos = document.getElementById('btnProfTodos');
    const ajuda = document.getElementById('ajudaProfissional');
    if (btnT) {
        btnT.classList.toggle('ativo', profissionalAtual === 'banho-tosa');
        btnT.style.display = profissionalAtual === 'veterinario' ? 'none' : '';
        btnT.disabled = profissionalAtual === 'banho-tosa';
    }
    if (btnV) {
        btnV.classList.toggle('ativo', profissionalAtual === 'veterinario');
        btnV.style.display = profissionalAtual === 'banho-tosa' ? 'none' : '';
        btnV.disabled = profissionalAtual === 'veterinario';
    }
    if (btnTodos) btnTodos.style.display = profissionalAtual ? 'none' : '';
    if (ajuda) ajuda.textContent = profissionalAtual
        ? 'Sala do ' + nomeProfissional(profissionalAtual).toLowerCase() +
          ': aqui só aparecem os serviços dele.'
        : 'Toque no profissional para abrir a sala dele: ele vê só os serviços dele.';
    const fechamento = document.getElementById('fechamentoDia');
    if (fechamento) fechamento.style.display = profissionalAtual ? 'none' : '';
    const tituloDia = document.getElementById('tituloRecepcaoDia');
    if (tituloDia) tituloDia.textContent = profissionalAtual
        ? '🕒 Agendados do ' + nomeProfissional(profissionalAtual) + ' (Lista do Dia)'
        : '🕒 Recepção (Lista do Dia)';
    const tituloEspera = document.getElementById('tituloEspera');
    if (tituloEspera) tituloEspera.textContent = profissionalAtual
        ? (profissionalAtual === 'veterinario' ? '🩺' : '✂️') +
          ' Em Espera — ' + nomeProfissional(profissionalAtual) + ' (Para Chamar)'
        : '✂️ Em Espera (Para Chamar)';
    carregarTabelas();
    const espera = document.getElementById('areaEspera');
    if (!semRolar && profissionalAtual && espera && espera.scrollIntoView) {
        espera.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}
function atualizarServicosUI() {
    const servicos = lerServicos();
    const selAg = document.getElementById('servicoAgendamento');
    if (selAg) {
        const atual = selAg.value;
        selAg.innerHTML = servicos.length === 0
            ? '<option value="">Nenhum serviço cadastrado</option>'
            : servicos.map(s => `<option value="${esc(s.id)}">${esc(s.nome)} (${dinheiro(s.preco)})</option>`).join('');
        if (servicos.some(s => s.id === atual)) selAg.value = atual;
    }
    const corpo = document.getElementById('listaServicos');
    if (corpo) {
        corpo.innerHTML = servicos.length === 0
            ? '<tr><td colspan="4" style="text-align:center;">Nenhum serviço cadastrado. Cadastre o primeiro acima.</td></tr>'
            : servicos.map(s => `<tr>
                <td><b>${esc(s.nome)}</b></td>
                <td>${dinheiro(s.preco)}</td>
                <td>${esc(nomeSetor(s.setor))}</td>
                <td class="acoes">
                    <button class="btn-cinza" title="Editar serviço" onclick="editarServico('${esc(s.id)}')">✏️</button>
                    <button class="btn-preto" title="Excluir serviço" onclick="excluirServico('${esc(s.id)}')">🗑️</button>
                </td></tr>`).join('');
    }
}
function salvarServico() {
    const nome = document.getElementById('servicoNome').value.trim();
    const valorTexto = document.getElementById('servicoValor').value.trim().replace(/\./g, '').replace(',', '.');
    const preco = Number(valorTexto);
    const setor = document.getElementById('servicoSetor').value === 'veterinario' ? 'veterinario' : 'banho-tosa';
    if (!nome) { alert('Digite o nome do serviço!'); document.getElementById('servicoNome').focus(); return; }
    if (!valorTexto || isNaN(preco) || preco < 0) {
        alert('Digite o valor do serviço em reais (Ex: 80,00).');
        document.getElementById('servicoValor').focus();
        return;
    }
    const servicos = lerServicos();
    const duplicado = servicos.find(s => semAcento(s.nome) === semAcento(nome) && s.id !== idServicoEmEdicao);
    if (duplicado) {
        alert('Já existe um serviço cadastrado com o nome "' + duplicado.nome + '". Edite ele na lista ou use outro nome.');
        document.getElementById('servicoNome').focus();
        return;
    }
    if (idServicoEmEdicao) {
        const idx = servicos.findIndex(s => s.id === idServicoEmEdicao);
        if (idx !== -1) servicos[idx] = { ...servicos[idx], nome, preco, setor };
    } else {
        servicos.push({ id: 'serv-' + Date.now(), nome, preco, setor });
    }
    if (!gravar('pet_servicos', servicos)) return;
    cancelarEdicaoServico();
    atualizarServicosUI();
    carregarTabelas();
    alert('Serviço salvo!');
}
function editarServico(id) {
    const s = lerServicos().find(x => x.id === id);
    if (!s) return;
    alternarServicos(true);
    document.getElementById('servicoNome').value = s.nome;
    document.getElementById('servicoValor').value = Number(s.preco).toFixed(2).replace('.', ',');
    document.getElementById('servicoSetor').value = s.setor;
    idServicoEmEdicao = id;
    document.getElementById('btnSalvarServico').innerText = 'Salvar Alteração';
    document.getElementById('btnCancelarEdicaoServico').style.display = 'inline-block';
    document.getElementById('servicoNome').focus();
}
function cancelarEdicaoServico() {
    idServicoEmEdicao = null;
    const nome = document.getElementById('servicoNome');
    if (nome) nome.value = '';
    const valor = document.getElementById('servicoValor');
    if (valor) valor.value = '';
    const setor = document.getElementById('servicoSetor');
    if (setor) setor.value = 'banho-tosa';
    const btn = document.getElementById('btnSalvarServico');
    if (btn) btn.innerText = 'Cadastrar Serviço';
    const cancelar = document.getElementById('btnCancelarEdicaoServico');
    if (cancelar) cancelar.style.display = 'none';
}
function excluirServico(id) {
    const servicos = lerServicos();
    const s = servicos.find(x => x.id === id);
    if (!s) return;
    const emUso = [...ler('pet_agendados', []), ...ler('pet_espera', [])]
        .filter(p => p && (p.servicoId === id || (!p.servicoId && semAcento(nomeServico(p.servico)) === semAcento(s.nome)))).length;
    const aviso = emUso > 0
        ? 'Excluir o serviço "' + s.nome + '"? Ele está em ' + emUso + ' agendamento(s)/espera: esses continuam valendo com o nome e o preço já guardados, só não dá para agendar esse serviço de novo.'
        : 'Excluir o serviço "' + s.nome + '"?';
    if (!confirm(aviso)) return;
    if (!gravar('pet_servicos', servicos.filter(x => x.id !== id))) return;
    if (idServicoEmEdicao === id) cancelarEdicaoServico();
    atualizarServicosUI();
    carregarTabelas();
}

// ---------- agendamento ----------
function sugerirPets(texto) {
    const caixa = document.getElementById('sugestoesPet');
    if (!caixa) return;
    const busca = semAcento((texto || '').trim());
    if (!busca) { caixa.innerHTML = ''; return; }
    const pets = ler('pet_cadastros', []);
    const achados = (Array.isArray(pets) ? pets : [])
        .filter(p => semAcento(p.nome).includes(busca) || String(p.id).includes(busca))
        .slice(0, 6);
    caixa.innerHTML = achados.map(p =>
        `<button type="button" onclick="escolherSugestao(${Number(p.id)})">🐾 ${esc(p.nome)} — ${esc(p.raca || '')} (ID ${esc(p.id)})</button>`
    ).join('');
}
function escolherSugestao(id) {
    const pets = ler('pet_cadastros', []);
    const p = pets.find(pet => pet.id === id);
    if (p) document.getElementById('nome').value = p.nome;
    document.getElementById('sugestoesPet').innerHTML = '';
}
function acharPet(busca) {
    const pets = ler('pet_cadastros', []);
    if (!Array.isArray(pets)) return null;
    return pets.find(p => String(p.id) === busca) ||
        pets.find(p => semAcento(p.nome) === semAcento(busca)) ||
        pets.find(p => semAcento(p.nome).includes(semAcento(busca))) || null;
}
function agendar() {
    const busca = document.getElementById('nome').value.trim().toUpperCase();
    const selServicoAg = document.getElementById('servicoAgendamento');
    const opcaoSel = selServicoAg.options[selServicoAg.selectedIndex];
    const servicoEscolhido = selServicoAg.value === '__snapshot__' && opcaoSel
        ? { id: null, nome: opcaoSel.dataset.nome, preco: Number(opcaoSel.dataset.preco) || 0, setor: opcaoSel.dataset.setor || 'banho-tosa' }
        : acharServico(selServicoAg.value);
    const data = document.getElementById('dataAgendamento').value;
    const hora = document.getElementById('hora').value;
    if (!busca) { alert('Digite o nome ou ID do pet!'); document.getElementById('nome').focus(); return; }
    if (!data) { alert('Escolha a data do agendamento!'); document.getElementById('dataAgendamento').focus(); return; }
    if (!hora) { alert('Escolha o horário!'); document.getElementById('hora').focus(); return; }
    if (!servicoEscolhido) { alternarServicos(true); alert('Cadastre um serviço na área Serviços antes de agendar.'); return; }

    const pet = acharPet(busca);
    if (!pet && !confirm('Não encontrei nenhum pet cadastrado como "' + busca + '". Agendar mesmo assim, sem cadastro?')) return;

    let agendados = ler('pet_agendados', []);
    if (!Array.isArray(agendados)) agendados = [];
    const dados = {
        nome: pet ? pet.nome : busca,
        petId: pet ? pet.id : null,
        raca: pet ? pet.raca : 'N/I',
        idade: pet ? pet.idade : 'N/I',
        foto: pet ? (pet.foto || '') : '',
        servico: servicoEscolhido.nome,
        servicoId: servicoEscolhido.id,
        servicoSetor: servicoEscolhido.setor,
        preco: servicoEscolhido.preco,
        data: data,
        hora: hora
    };
    if (idAgendamentoEmEdicao) {
        const idx = agendados.findIndex(a => a.id === idAgendamentoEmEdicao);
        if (idx !== -1) agendados[idx] = { ...agendados[idx], ...dados };
        cancelarEdicaoAgendamento();
    } else {
        agendados.push({ id: Date.now(), ...dados });
    }
    if (!gravar('pet_agendados', agendados)) return;
    document.getElementById('nome').value = '';
    document.getElementById('sugestoesPet').innerHTML = '';
    carregarTabelas();
    alert('Agendado com sucesso!');
}
function editarAgendamento(id) {
    const ag = ler('pet_agendados', []);
    const a = ag.find(x => x.id == id);
    if (!a) return;
    document.getElementById('nome').value = a.nome || '';
    atualizarServicosUI();
    const selServico = document.getElementById('servicoAgendamento');
    const servicoAtual = acharServico(a.servicoId || a.servico);
    if (servicoAtual) {
        selServico.value = servicoAtual.id;
    } else {
        // Serviço excluído depois de agendar: mantém o snapshot como
        // opção temporária para salvar a edição sem trocar o serviço.
        const op = document.createElement('option');
        op.value = '__snapshot__';
        op.textContent = nomeServico(a.servico) + ' (' + dinheiro(precoRegistro(a)) + ') — serviço excluído';
        op.dataset.nome = nomeServico(a.servico);
        op.dataset.preco = precoRegistro(a);
        op.dataset.setor = setorRegistro(a);
        selServico.appendChild(op);
        selServico.value = '__snapshot__';
    }
    document.getElementById('dataAgendamento').value = a.data || hojeLocal();
    document.getElementById('hora').value = a.hora || '09:00';
    idAgendamentoEmEdicao = a.id;
    document.getElementById('btnAgendar').innerText = 'Salvar Alteração';
    document.getElementById('btnCancelarEdicaoAg').style.display = 'inline-block';
    window.scrollTo(0, 0);
}
function cancelarEdicaoAgendamento() {
    idAgendamentoEmEdicao = null;
    document.getElementById('btnAgendar').innerText = 'Agendar Serviço';
    document.getElementById('btnCancelarEdicaoAg').style.display = 'none';
}
function cancelarAgendamento(id) {
    const ag = ler('pet_agendados', []);
    const a = ag.find(x => x.id == id);
    if (!a) return;
    if (!confirm('Cancelar o agendamento de ' + a.nome + ' (' + nomeServico(a.servico) + ', ' + dataBR(a.data) + ' às ' + a.hora + ')?')) return;
    gravar('pet_agendados', ag.filter(x => x.id != id));
    carregarTabelas();
}

// ---------- tabelas / fechamento ----------
function carregarTabelas() {
    const filtroDataEl = document.getElementById('filtroDataAgenda');
    const filtroData = filtroDataEl ? filtroDataEl.value : hojeLocal();

    const ag = ler('pet_agendados', []);
    const es = ler('pet_espera', []);
    const dc = ler('pet_prontuarios', []);

    const listaAg = document.getElementById('listaAgendamentos');
    if (listaAg) {
        const doDia = (Array.isArray(ag) ? ag : [])
            .filter(p => p.data === filtroData &&
                (!profissionalAtual || setorRegistro(p) === profissionalAtual))
            .sort((a, b) => String(a.hora).localeCompare(String(b.hora)));
        listaAg.innerHTML = doDia.length === 0
            ? '<tr><td colspan="2" style="text-align:center;">' + (profissionalAtual ? 'Nenhum agendamento do ' + nomeProfissional(profissionalAtual).toLowerCase() + ' para esta data.' : 'Nenhum agendamento para esta data.') + '</td></tr>'
            : doDia.map(p => `<tr data-servico-setor="${esc(setorRegistro(p))}">
                <td><b>${esc(p.hora)}</b> - <span class="nome-pet" onclick="abrirFichaPorNome('${esc(String(p.nome || '').replace(/'/g, ''))}')">${esc(p.nome)}</span><br>
                <small>${esc(nomeServico(p.servico))} — ${dinheiro(precoRegistro(p))}</small></td>
                <td class="acoes">
                    <button class="btn-azul" title="Confirmar chegada" onclick="confirmarChegada(${Number(p.id)})">✔</button>
                    <button class="btn-cinza" title="Editar agendamento" onclick="editarAgendamento(${Number(p.id)})">✏️</button>
                    <button class="btn-preto" title="Cancelar agendamento" onclick="cancelarAgendamento(${Number(p.id)})">🗑️</button>
                </td></tr>`).join('');
    }

    const listaEspera = document.getElementById('listaEspera');
    if (listaEspera) {
        const espera = (Array.isArray(es) ? es : []).filter(p =>
            !profissionalAtual || setorRegistro(p) === profissionalAtual);
        listaEspera.innerHTML = espera.length === 0
            ? '<tr><td colspan="2" style="text-align:center;">' + (profissionalAtual ? 'Nenhum pet em espera para o ' + nomeProfissional(profissionalAtual).toLowerCase() + '.' : 'Nenhum pet em espera.') + '</td></tr>'
            : espera.map(p => `<tr data-servico-setor="${esc(setorRegistro(p))}">
                <td><span class="nome-pet" onclick="abrirFichaPorNome('${esc(String(p.nome || '').replace(/'/g, ''))}')">${esc(p.nome)}</span><br>
                <small>${esc(nomeServico(p.servico))} — ${dinheiro(precoRegistro(p))}</small></td>
                <td class="acoes"><button class="btn-azul" onclick="chamar(${Number(p.id)})">Chamar</button></td></tr>`).join('');
    }

    const listaArq = document.getElementById('listaArquivamento');
    if (listaArq) {
        const buscaEl = document.getElementById('buscaArquivo');
        const busca = buscaEl ? semAcento(buscaEl.value.trim()) : '';
        const arquivo = (Array.isArray(dc) ? dc : []).filter(p =>
            (!profissionalAtual || setorRegistro(p) === profissionalAtual) &&
            (!busca ||
            semAcento(p.nome).includes(busca) || semAcento(nomeServico(p.servico)).includes(busca) ||
            String(p.data || '').includes(busca) || dataBR(p.dataISO).includes(busca)));
        listaArq.innerHTML = arquivo.length === 0
            ? '<tr><td colspan="2" style="text-align:center;">Nenhum atendimento arquivado.</td></tr>'
            : arquivo.map(p => `<tr>
                <td><span class="nome-pet" onclick="abrirFichaPorNome('${esc(String(p.nome || '').replace(/'/g, ''))}')">${esc(p.nome)}</span> (${esc(p.data || dataBR(p.dataISO))})<br>
                <small>${esc(nomeServico(p.servico))}${' — ' + dinheiro(precoRegistro(p))}</small></td>
                <td class="acoes"><button class="btn-cinza" onclick="verProntuario(${Number(p.id)})">VER</button></td></tr>`).join('');
    }

    atualizarFechamento(filtroData);
}
function atualizarFechamento(filtroData) {
    const caixa = document.getElementById('fechamentoDia');
    if (!caixa) return;
    const dc = ler('pet_prontuarios', []);
    const doDia = (Array.isArray(dc) ? dc : []).filter(p =>
        (p.dataISO || '') === filtroData ||
        (!p.dataISO && p.data === new Date(filtroData + 'T12:00:00').toLocaleDateString('pt-BR')));
    const total = doDia.reduce((s, p) => s + precoRegistro(p), 0);
    caixa.innerHTML = '<b>💰 Fechamento de ' + dataBR(filtroData) + '</b><br>' +
        'Atendimentos realizados: <b>' + doDia.length + '</b><br>' +
        'Total do dia: <b>' + dinheiro(total) + '</b>';
}

// ---------- chamada ----------
function confirmarChegada(id) {
    let ag = ler('pet_agendados', []);
    let es = ler('pet_espera', []);
    const p = ag.find(x => x.id == id);
    if (p) {
        es.push(p);
        gravar('pet_espera', es);
        gravar('pet_agendados', ag.filter(x => x.id != id));
        carregarTabelas();
    }
}
function falarChamada(nome) {
    try {
        if (window.PetShopVoz && window.PetShopVoz.falar) {
            window.PetShopVoz.falar('Pet ' + nome);
            return;
        }
        if ('speechSynthesis' in window) {
            const u = new SpeechSynthesisUtterance('Pet ' + nome);
            u.lang = 'pt-BR';
            window.speechSynthesis.speak(u);
        }
    } catch (e) { /* sem voz no aparelho: a chamada continua na tela */ }
}
function registrarChamada(pet) {
    const chamada = { ...pet, time: Date.now() };
    gravar('pet_chamada_monitor', chamada);
    let hist = ler('pet_historico', []);
    if (!Array.isArray(hist)) hist = [];
    hist = hist.filter(h => h.id != pet.id);
    hist.unshift(chamada);
    hist = hist.slice(0, 4);
    gravar('pet_historico', hist);
    atualizarHistoricoPainel();
}
function chamar(id) {
    const es = ler('pet_espera', []);
    petAtualAtendimento = (Array.isArray(es) ? es : []).find(x => x.id == id);
    if (!petAtualAtendimento) return;
    registrarChamada(petAtualAtendimento);
    falarChamada(petAtualAtendimento.nome);
    abrirProntuarioAtendimento();
}
function rechamarAtual() {
    if (!petAtualAtendimento) return;
    registrarChamada(petAtualAtendimento);
    falarChamada(petAtualAtendimento.nome);
}
function atualizarHistoricoPainel() {
    const hist = ler('pet_historico', []);
    const painel = document.getElementById('historicoPainel');
    if (!painel || !Array.isArray(hist)) return;
    painel.innerHTML = hist.length === 0
        ? '<div style="text-align:center;">Nenhum chamado ainda.</div>'
        : hist.map((p, i) => `<div class="chamado${i === 0 ? ' destaque' : ''}"><b>${esc(p.nome)}</b><br><small>${esc(nomeServico(p.servico))}</small></div>`).join('');
}
function limparHistoricoPainel() {
    if (confirm('Deseja limpar a lista de últimos chamados do monitor?')) {
        try {
            localStorage.removeItem('pet_historico');
            localStorage.removeItem('pet_chamada_monitor');
        } catch (e) {}
        atualizarHistoricoPainel();
    }
}

// ---------- prontuário ----------
function infoAtendimento(p) {
    return '<b>Serviço:</b> ' + esc(nomeServico(p.servico)) + ' — ' + dinheiro(precoRegistro(p)) +
        (p.raca ? '<br><b>Raça:</b> ' + esc(p.raca) : '') +
        (p.idade ? ' &nbsp; <b>Idade:</b> ' + esc(p.idade) : '');
}
function abrirProntuarioAtendimento() {
    prontuarioAtual = null;
    document.getElementById('modalProntuario').style.display = 'block';
    document.getElementById('p_nome').value = petAtualAtendimento.nome;
    document.getElementById('p_info').innerHTML = infoAtendimento(petAtualAtendimento);
    document.getElementById('p_prescricao').value = '';
    document.getElementById('btnAcaoModal').style.display = 'inline-block';
    document.getElementById('btnRechamarModal').style.display = 'inline-block';
    document.getElementById('btnImprimirProntuario').style.display = 'none';
    document.getElementById('btnAcaoModal').onclick = finalizarAtendimento;
}
function finalizarAtendimento() {
    if (!petAtualAtendimento) return;
    const relatorio = document.getElementById('p_prescricao').value.trim();
    if (!relatorio && !confirm('O relatório está vazio. Finalizar mesmo assim, sem relatório?')) {
        document.getElementById('p_prescricao').focus();
        return;
    }
    let dc = ler('pet_prontuarios', []);
    if (!Array.isArray(dc)) dc = [];
    dc.unshift({
        id: petAtualAtendimento.id,
        petId: petAtualAtendimento.petId || null,
        nome: petAtualAtendimento.nome,
        raca: petAtualAtendimento.raca || '',
        idade: petAtualAtendimento.idade || '',
        foto: petAtualAtendimento.foto || '',
        servico: nomeServico(petAtualAtendimento.servico),
        servicoId: petAtualAtendimento.servicoId || null,
        servicoSetor: setorRegistro(petAtualAtendimento),
        preco: precoRegistro(petAtualAtendimento),
        relatorio: relatorio,
        data: new Date().toLocaleDateString('pt-BR'),
        dataISO: hojeLocal()
    });
    if (!gravar('pet_prontuarios', dc)) return;
    const es = ler('pet_espera', []);
    gravar('pet_espera', (Array.isArray(es) ? es : []).filter(x => x.id != petAtualAtendimento.id));
    petAtualAtendimento = null;
    fecharProntuario();
    carregarTabelas();
}
function verProntuario(id) {
    const dc = ler('pet_prontuarios', []);
    const p = (Array.isArray(dc) ? dc : []).find(x => x.id == id);
    if (!p) return;
    prontuarioAtual = p;
    petAtualAtendimento = null;
    document.getElementById('modalProntuario').style.display = 'block';
    document.getElementById('p_nome').value = p.nome;
    document.getElementById('p_info').innerHTML = infoAtendimento(p) + '<br><b>Data:</b> ' + esc(p.data || dataBR(p.dataISO));
    document.getElementById('p_prescricao').value = p.relatorio || '';
    document.getElementById('btnAcaoModal').style.display = 'none';
    document.getElementById('btnRechamarModal').style.display = 'none';
    const btn = document.getElementById('btnImprimirProntuario');
    btn.style.display = 'inline-block';
    btn.onclick = () => pdfProntuario(p);
}
function fecharProntuario() {
    document.getElementById('modalProntuario').style.display = 'none';
    document.getElementById('p_prescricao').value = '';
}

// ---------- ficha/histórico do pet ----------
function abrirFichaPorNome(nome) {
    const pet = acharPet(String(nome || '').toUpperCase());
    if (pet) abrirFichaPet(pet.id);
    else alert('Este pet não tem cadastro para mostrar a ficha.');
}
function dadosFichaPet(pet) {
    const dc = ler('pet_prontuarios', []);
    const ag = ler('pet_agendados', []);
    const atendimentos = (Array.isArray(dc) ? dc : [])
        .filter(p => (p.petId && p.petId === pet.id) || semAcento(p.nome) === semAcento(pet.nome));
    const proximos = (Array.isArray(ag) ? ag : [])
        .filter(a => (a.petId && a.petId === pet.id) || semAcento(a.nome) === semAcento(pet.nome))
        .sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
    return { atendimentos, proximos };
}
function abrirFichaPet(id) {
    const pets = ler('pet_cadastros', []);
    const pet = (Array.isArray(pets) ? pets : []).find(p => p.id === id);
    if (!pet) return;
    petFichaAtual = pet;
    const { atendimentos, proximos } = dadosFichaPet(pet);
    const ultima = atendimentos[0];
    document.getElementById('fichaPetConteudo').innerHTML = `
        <div style="display:flex; gap:16px; align-items:center; flex-wrap:wrap;">
            ${pet.foto ? '<img class="ficha-foto" src="' + pet.foto + '" alt="Foto">' : '<div class="previa-foto"><span class="sem-foto">Sem Foto</span></div>'}
            <div style="line-height:1.7;">
                <b>ID:</b> #${esc(pet.id)}<br>
                <b>Nome:</b> ${esc(pet.nome)}<br>
                <b>Raça/Espécie:</b> ${esc(pet.raca || '')}<br>
                <b>Idade:</b> ${esc(pet.idade || '')}<br>
                <b>Cadastro:</b> ${esc(pet.dataCadastro || '')}
            </div>
        </div>
        <div class="p-info">
            <b>Total de atendimentos:</b> ${atendimentos.length}<br>
            <b>Última visita:</b> ${ultima ? esc(ultima.data || dataBR(ultima.dataISO)) + ' — ' + esc(nomeServico(ultima.servico)) : 'nenhuma ainda'}
        </div>
        <h3>📅 Próximos agendamentos</h3>
        ${proximos.length === 0 ? '<p>Nenhum agendamento futuro.</p>' :
            '<table><tbody>' + proximos.map(a => `<tr><td>${dataBR(a.data)} às ${esc(a.hora)}</td><td>${esc(nomeServico(a.servico))} — ${dinheiro(precoRegistro(a))}</td></tr>`).join('') + '</tbody></table>'}
        <h3>📂 Atendimentos realizados</h3>
        ${atendimentos.length === 0 ? '<p>Nenhum atendimento ainda.</p>' :
            '<table><tbody>' + atendimentos.map(p => `<tr><td>${esc(p.data || dataBR(p.dataISO))}<br><small>${esc(nomeServico(p.servico))} — ${dinheiro(precoRegistro(p))}</small></td><td>${esc(p.relatorio || '')}</td></tr>`).join('') + '</tbody></table>'}`;
    document.getElementById('modalFichaPet').style.display = 'block';
}
function fecharFichaPet() {
    document.getElementById('modalFichaPet').style.display = 'none';
}

// ---------- PDF sem internet (sempre no claro) ----------
function novoPDF() {
    const JsPDF = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (!JsPDF) { alert('Não foi possível gerar o PDF neste aparelho.'); return null; }
    return new JsPDF();
}
function baixarArquivo(blob, nome) {
    if (window.PetShopArquivo && window.PetShopArquivo.salvar) {
        blob.arrayBuffer().then(buf => {
            const bytes = new Uint8Array(buf);
            let bin = '';
            for (let i = 0; i < bytes.length; i += 0x8000) {
                bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
            }
            window.PetShopArquivo.salvar(nome, btoa(bin));
        });
        return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
}
function cabecalhoPDF(doc, titulo) {
    doc.setFillColor(11, 47, 107);
    doc.rect(0, 0, 210, 24, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.text(titulo, 14, 15);
    doc.setTextColor(16, 35, 63);
    doc.setFontSize(11);
    return 34;
}
function pdfProntuario(p) {
    const doc = novoPDF();
    if (!doc) return;
    let y = cabecalhoPDF(doc, 'Ficha Clínica - Pet Manager Pro');
    if (p.foto) { try { doc.addImage(p.foto, 'JPEG', 160, y, 36, 36); } catch (e) {} }
    const linhas = [
        'Pet: ' + (p.nome || ''),
        'Raça/Espécie: ' + (p.raca || ''),
        'Idade: ' + (p.idade || ''),
        'Serviço: ' + nomeServico(p.servico) + ' - ' + dinheiro(precoRegistro(p)),
        'Data: ' + (p.data || dataBR(p.dataISO))
    ];
    linhas.forEach(l => { doc.text(l, 14, y); y += 7; });
    y += 4;
    doc.setFont(undefined, 'bold');
    doc.text('Relatório do Serviço / Prescrição', 14, y);
    doc.setFont(undefined, 'normal');
    y += 7;
    doc.text(doc.splitTextToSize(p.relatorio || '(sem relatório)', 182), 14, y);
    baixarArquivo(doc.output('blob'), 'ficha-' + String(p.nome || 'pet').toLowerCase().replace(/\s+/g, '-') + '.pdf');
}
function gerarCarteirinha(id) {
    const pets = ler('pet_cadastros', []);
    const p = (Array.isArray(pets) ? pets : []).find(pet => pet.id === id);
    if (!p) return;
    const doc = novoPDF();
    if (!doc) return;
    doc.setDrawColor(11, 47, 107);
    doc.setLineWidth(1.2);
    doc.roundedRect(35, 30, 140, 95, 6, 6);
    doc.setFillColor(11, 47, 107);
    doc.roundedRect(35, 30, 140, 18, 6, 6, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.text('CARTEIRINHA DO PET', 105, 42, { align: 'center' });
    doc.setTextColor(16, 35, 63);
    doc.setFontSize(12);
    if (p.foto) { try { doc.addImage(p.foto, 'JPEG', 43, 54, 38, 38); } catch (e) {} }
    else { doc.setFontSize(9); doc.text('FOTO 3x4', 62, 74, { align: 'center' }); doc.setFontSize(12); }
    let y = 60;
    ['ID: #' + p.id, 'NOME: ' + (p.nome || ''), 'RAÇA: ' + (p.raca || ''), 'IDADE: ' + (p.idade || '')]
        .forEach(l => { doc.text(l, 88, y); y += 9; });
    doc.setFontSize(10);
    doc.text('Cronograma de retornos:', 43, 102);
    for (let i = 1; i <= 3; i++) {
        doc.text(i + 'º ____/____/____  Obs: ________________', 43, 102 + i * 6);
    }
    doc.setFontSize(9);
    doc.text('Pet Manager Pro - Emissão: ' + new Date().toLocaleDateString('pt-BR'), 105, 132, { align: 'center' });
    baixarArquivo(doc.output('blob'), 'carteirinha-' + String(p.nome || 'pet').toLowerCase().replace(/\s+/g, '-') + '.pdf');
}
// Carteirinha a partir da ficha do pet aberta (mesmo PDF da lista).
function gerarCarteirinhaAtual() {
    if (petFichaAtual) gerarCarteirinha(petFichaAtual.id);
}
function pdfFichaPet() {
    if (!petFichaAtual) return;
    const pet = petFichaAtual;
    const { atendimentos, proximos } = dadosFichaPet(pet);
    const doc = novoPDF();
    if (!doc) return;
    let y = cabecalhoPDF(doc, 'Ficha do Pet - Pet Manager Pro');
    if (pet.foto) { try { doc.addImage(pet.foto, 'JPEG', 160, y, 36, 36); } catch (e) {} }
    ['ID: #' + pet.id, 'Nome: ' + (pet.nome || ''), 'Raça/Espécie: ' + (pet.raca || ''),
     'Idade: ' + (pet.idade || ''), 'Cadastro: ' + (pet.dataCadastro || ''),
     'Total de atendimentos: ' + atendimentos.length]
        .forEach(l => { doc.text(l, 14, y); y += 7; });
    y += 4;
    doc.setFont(undefined, 'bold');
    doc.text('Próximos agendamentos', 14, y); y += 7;
    doc.setFont(undefined, 'normal');
    if (proximos.length === 0) { doc.text('Nenhum agendamento futuro.', 14, y); y += 7; }
    proximos.forEach(a => {
        doc.text(dataBR(a.data) + ' às ' + a.hora + ' - ' + nomeServico(a.servico) + ' - ' + dinheiro(precoRegistro(a)), 14, y);
        y += 7;
    });
    y += 3;
    doc.setFont(undefined, 'bold');
    doc.text('Atendimentos realizados', 14, y); y += 7;
    doc.setFont(undefined, 'normal');
    if (atendimentos.length === 0) doc.text('Nenhum atendimento ainda.', 14, y);
    atendimentos.forEach(p => {
        if (y > 272) { doc.addPage(); y = 20; }
        doc.text((p.data || dataBR(p.dataISO)) + ' - ' + nomeServico(p.servico) + ' - ' + dinheiro(precoRegistro(p)), 14, y);
        y += 6;
        const rel = doc.splitTextToSize(p.relatorio || '(sem relatório)', 182);
        doc.text(rel, 14, y);
        y += rel.length * 5 + 5;
    });
    baixarArquivo(doc.output('blob'), 'ficha-pet-' + String(pet.nome || 'pet').toLowerCase().replace(/\s+/g, '-') + '.pdf');
}

// ---------- backup ----------
function exportarBackup() {
    const dados = {};
    CHAVES.forEach(chave => {
        try {
            const v = localStorage.getItem(chave);
            if (v !== null) dados[chave] = v;
        } catch (e) {}
    });
    const pacote = { app: 'petshop', versao: '1.4', exportadoEm: new Date().toISOString(), dados };
    baixarArquivo(new Blob([JSON.stringify(pacote, null, 2)], { type: 'application/json' }), 'backup-petshop.json');
}
function importarBackup(input) {
    const arquivo = input.files && input.files[0];
    input.value = '';
    if (!arquivo) return;
    const reader = new FileReader();
    reader.onload = function (e) {
        let pacote;
        try { pacote = JSON.parse(e.target.result); } catch (err) { pacote = null; }
        if (!pacote || pacote.app !== 'petshop' || !pacote.dados) {
            alert('Esse arquivo não é um backup válido do PetShop.');
            return;
        }
        if (!confirm('Importar o backup? Ele SUBSTITUI os cadastros, agendamentos e prontuários atuais deste aparelho.')) return;
        CHAVES.forEach(chave => {
            try {
                if (pacote.dados[chave] !== undefined) localStorage.setItem(chave, pacote.dados[chave]);
                else localStorage.removeItem(chave);
            } catch (err) {}
        });
        aplicarTema();
        atualizarServicosUI();
        carregarTabelas();
        atualizarTabelaMembros();
        atualizarHistoricoPainel();
        alert('Backup importado com sucesso!');
    };
    reader.readAsText(arquivo);
}

function limparArquivos() {
    if (confirm('Deseja apagar TODOS os prontuários arquivados? Essa ação não tem volta.')) {
        try { localStorage.removeItem('pet_prontuarios'); } catch (e) {}
        carregarTabelas();
    }
}

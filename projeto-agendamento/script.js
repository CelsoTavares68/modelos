// SCC - Gestão Clínica Master — Versão 1.1
// Fluxo do Celso preservado: painel de senhas, novo agendamento,
// Recepção / Prontuários Recebidos, Triagem, Médico (chamar com voz),
// prontuário e cadastro do cidadão com ID de 8 dígitos e carteirinha.
// Novidades da 1.0: ficha/histórico do paciente, busca com sugestões,
// painel de senhas corrigido (últimos chamados, rechamar, atender),
// botões e filtros consertados, validações, tema claro/escuro,
// backup e PDF sem internet.
let pacienteAtualAtendimento = null;
let idMembroEmEdicao = null;
let pacienteSelecionadoAgendamento = null; // cadastro escolhido na sugestão
let pacienteFichaAtual = null;             // {cadastro|null, nome}
let prontuarioAtualPDF = null;             // dados exibidos no modal p/ PDF

const CHAVES_DADOS = [
    'meusCadastros', 'scc_agendados', 'scc_triagem', 'scc_espera',
    'scc_docs', 'scc_chamada_atual', 'scc_historico_chamados',
    'scc_historico_eventos', 'agendamento_tema'
];

// ==========================================
// 0. UTILIDADES (dados seguros, texto, datas)
// ==========================================
function lerJSON(chave, padrao) {
    try {
        const bruto = localStorage.getItem(chave);
        if (bruto === null || bruto === undefined || bruto === '') return padrao;
        const valor = JSON.parse(bruto);
        return (valor === null || valor === undefined) ? padrao : valor;
    } catch (e) {
        return padrao; // dado corrompido não trava o app
    }
}
function lerLista(chave) {
    const valor = lerJSON(chave, []);
    return Array.isArray(valor) ? valor : [];
}
function salvarJSON(chave, valor) {
    try {
        localStorage.setItem(chave, JSON.stringify(valor));
        return true;
    } catch (e) {
        alert('Não foi possível guardar os dados. Confira o espaço do aparelho e tente de novo.');
        return false;
    }
}
function esc(texto) {
    return String(texto === null || texto === undefined ? '' : texto)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function normalizar(texto) {
    return String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
}
function soDigitos(texto) { return String(texto || '').replace(/\D/g, ''); }
function hojeLocal() {
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}
function formatarData(iso) {
    if (!iso) return '—';
    const partes = String(iso).split('-');
    if (partes.length !== 3) return String(iso);
    return partes[2] + '/' + partes[1] + '/' + partes[0];
}
// Data de nascimento digitável (máscara DD/MM/AAAA). O dado continua
// guardado em AAAA-MM-DD, como antes: ficha, carteirinha, PDF e backup
// mostram a mesma data.
function mascaraNascimento(el) {
    if (!el) return;
    el.addEventListener('input', () => {
        const d = soDigitos(el.value).slice(0, 8);
        let v = d;
        if (d.length > 4) v = d.slice(0, 2) + '/' + d.slice(2, 4) + '/' + d.slice(4);
        else if (d.length > 2) v = d.slice(0, 2) + '/' + d.slice(2);
        el.value = v;
    });
}
// Lê o campo digitável e devolve AAAA-MM-DD ('' se vazio), ou null se
// a data for inválida/futura — nesse caso avisa e foca o campo.
function lerNascimento(el) {
    if (!el || !el.value.trim()) return '';
    const d = soDigitos(el.value);
    let iso = null;
    if (d.length === 8) {
        const dia = +d.slice(0, 2), mes = +d.slice(2, 4), ano = +d.slice(4);
        const dt = new Date(ano, mes - 1, dia);
        if (ano >= 1900 && dt.getFullYear() === ano && dt.getMonth() === mes - 1 &&
            dt.getDate() === dia) {
            iso = ano + '-' + String(mes).padStart(2, '0') + '-' + String(dia).padStart(2, '0');
            if (iso > hojeLocal()) iso = null; // nascimento no futuro não vale
        }
    }
    if (iso === null) {
        alert('Data de nascimento inválida. Digite no formato DD/MM/AAAA, por exemplo 15/03/1980.');
        el.focus();
        return null;
    }
    return iso;
}
function mostrarNascimento(el, iso) {
    if (el) el.value = iso ? formatarData(iso) : '';
}
function horaAgora() {
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
}
function bloquearScroll() { document.body.style.overflow = 'hidden'; }
function liberarScroll() { document.body.style.overflow = 'auto'; }

// Cadastro que corresponde a um registro (pelo ID gravado ou pelo nome).
function cadastroDoRegistro(registro, cadastros) {
    if (!registro) return null;
    const lista = cadastros || lerLista('meusCadastros');
    if (registro.pacienteId !== null && registro.pacienteId !== undefined && registro.pacienteId !== '') {
        const porId = lista.find(m => String(m.id) === String(registro.pacienteId));
        if (porId) return porId;
    }
    const nome = normalizar(registro.nome || registro.paciente || '');
    if (!nome) return null;
    return lista.find(m => normalizar(m.nome) === nome) || null;
}
function mesmoPaciente(registro, cadastro, nome) {
    if (cadastro && registro.pacienteId !== null && registro.pacienteId !== undefined && registro.pacienteId !== '') {
        return String(registro.pacienteId) === String(cadastro.id);
    }
    return normalizar(registro.nome || registro.paciente || '') === normalizar(nome);
}

// ==========================================
// 1. INICIALIZAÇÃO E TEMA
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    aplicarTemaSalvo();
    mascaraNascimento(document.getElementById('inascimento'));
    mascaraNascimento(document.getElementById('p_nasc'));
    const dataInput = document.getElementById('dataConsulta');
    if (dataInput) dataInput.value = hojeLocal();
    const dataAgendamento = document.getElementById('data');
    if (dataAgendamento && !dataAgendamento.value) dataAgendamento.value = hojeLocal();

    atualizarTabela();
    carregarTabelas();
    atualizarMonitor();
    atualizarRelogio();

    setInterval(atualizarMonitor, 1000);
    setInterval(atualizarRelogio, 1000);

    // Botão Exibir/Ocultar Lista (como no original: começa oculta)
    const btnToggle = document.getElementById('btnToggleLista');
    const tabelaMembros = document.getElementById('tabelaCadastros');
    if (btnToggle && tabelaMembros) {
        tabelaMembros.style.display = 'none';
        btnToggle.onclick = function () {
            if (tabelaMembros.style.display === 'none') {
                tabelaMembros.style.display = 'table';
                btnToggle.innerText = '⭐ Ocultar Lista de Membros';
            } else {
                tabelaMembros.style.display = 'none';
                btnToggle.innerText = '👁️ Exibir Lista de Membros';
            }
        };
    }

    // Fecha as sugestões ao clicar fora do campo de agendamento.
    document.addEventListener('click', (ev) => {
        const caixa = document.getElementById('sugestoesPaciente');
        const campo = document.getElementById('nome');
        if (caixa && campo && ev.target !== campo && !caixa.contains(ev.target)) {
            caixa.style.display = 'none';
        }
    });

    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
        navigator.serviceWorker.register('sw.js').catch(function () {});
    }
});

function atualizarRelogio() {
    const relogio = document.getElementById('relogioMonitor');
    if (relogio) relogio.innerText = new Date().toLocaleTimeString('pt-BR');
}
function aplicarTemaSalvo() {
    let tema = 'claro';
    try { tema = localStorage.getItem('agendamento_tema') || 'claro'; } catch (e) {}
    document.body.classList.toggle('dark', tema === 'escuro');
}
function alternarTema() {
    const escuro = !document.body.classList.contains('dark');
    document.body.classList.toggle('dark', escuro);
    try { localStorage.setItem('agendamento_tema', escuro ? 'escuro' : 'claro'); } catch (e) {}
}

// ==========================================
// 2. CADASTRO (USANDO inome)
// ==========================================
function salvarCadastro() {
    const n = document.getElementById('inome');
    const d = document.getElementById('documento');
    const e = document.getElementById('endereco');
    const nasc = document.getElementById('inascimento');
    const tel = document.getElementById('itelefone');
    const obs = document.getElementById('iobservacoes');

    if (!n || !n.value.trim()) {
        alert('O nome é obrigatório!');
        if (n) n.focus();
        return;
    }

    const nascimentoISO = lerNascimento(nasc);
    if (nascimentoISO === null) return;

    let cadastros = lerLista('meusCadastros');

    // Cadastro duplicado pelo documento (quando informado).
    const docDigitos = soDigitos(d.value);
    if (docDigitos) {
        const duplicado = cadastros.find(m =>
            soDigitos(m.documento) === docDigitos &&
            String(m.id) !== String(idMembroEmEdicao));
        if (duplicado) {
            alert('Já existe um cadastro com esse documento: ' + duplicado.nome +
                  ' (ID ' + duplicado.id + '). Confira antes de cadastrar de novo.');
            d.focus();
            return;
        }
    }

    if (idMembroEmEdicao !== null) {
        const i = cadastros.findIndex(m => String(m.id) === String(idMembroEmEdicao));
        if (i !== -1) {
            cadastros[i].nome = n.value.trim().toUpperCase();
            cadastros[i].documento = d.value.trim();
            cadastros[i].endereco = e.value.trim();
            cadastros[i].nascimento = nascimentoISO;
            cadastros[i].telefone = tel ? tel.value.trim() : '';
            cadastros[i].observacoes = obs ? obs.value.trim() : '';
        }
        if (!salvarJSON('meusCadastros', cadastros)) return;
        cancelarEdicaoCadastro();
        alert('Cadastro atualizado com sucesso!');
    } else {
        let novoId;
        do {
            novoId = Math.floor(10000000 + Math.random() * 90000000);
        } while (cadastros.some(m => String(m.id) === String(novoId)));
        cadastros.push({
            id: novoId,
            nome: n.value.trim().toUpperCase(),
            documento: d.value.trim(),
            endereco: e.value.trim(),
            nascimento: nascimentoISO,
            telefone: tel ? tel.value.trim() : '',
            observacoes: obs ? obs.value.trim() : ''
        });
        if (!salvarJSON('meusCadastros', cadastros)) return;
        alert('Novo paciente cadastrado! ID: ' + novoId);
        n.value = ''; d.value = ''; e.value = '';
        if (nasc) nasc.value = '';
        if (tel) tel.value = '';
        if (obs) obs.value = '';
    }
    atualizarTabela();
}

function prepararEdicao(id) {
    const cadastros = lerLista('meusCadastros');
    const p = cadastros.find(m => String(m.id) === String(id));
    if (p) {
        document.getElementById('inome').value = p.nome || '';
        document.getElementById('documento').value = p.documento || '';
        document.getElementById('endereco').value = p.endereco || '';
        mostrarNascimento(document.getElementById('inascimento'), p.nascimento || '');
        document.getElementById('itelefone').value = p.telefone || '';
        document.getElementById('iobservacoes').value = p.observacoes || '';
        idMembroEmEdicao = p.id;
        document.getElementById('btnSalvarCadastro').innerText = 'Salvar alterações';
        document.getElementById('btnCancelarEdicao').style.display = 'block';
        document.getElementById('inome').scrollIntoView({ behavior: 'smooth', block: 'center' });
        document.getElementById('inome').focus();
    }
}

function cancelarEdicaoCadastro() {
    idMembroEmEdicao = null;
    ['inome', 'documento', 'endereco', 'inascimento', 'itelefone', 'iobservacoes']
        .forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    document.getElementById('btnSalvarCadastro').innerText = 'Salvar e Gerar ID';
    document.getElementById('btnCancelarEdicao').style.display = 'none';
}

function atualizarTabela() {
    const cadastros = lerLista('meusCadastros');
    const corpo = document.getElementById('lista-corpo');
    if (!corpo) return;
    const busca = normalizar((document.getElementById('buscaCadastro') || {}).value || '');
    const filtrados = cadastros.filter(p => {
        if (!busca) return true;
        return normalizar(p.nome).indexOf(busca) !== -1 ||
               soDigitos(p.documento).indexOf(soDigitos(busca)) !== -1 && soDigitos(busca) !== '' ||
               String(p.id).indexOf(busca) !== -1;
    });
    if (!filtrados.length) {
        corpo.innerHTML = '<tr><td colspan="4" class="lista-vazia">' +
            (busca ? 'Nenhum cidadão encontrado nessa busca.' : 'Nenhum cidadão cadastrado ainda.') + '</td></tr>';
        return;
    }
    corpo.innerHTML = filtrados.map(p => `
        <tr>
            <td><strong>${esc(p.id)}</strong></td>
            <td><button class="nome-paciente" onclick="abrirFichaPorId(${Number(p.id)})" title="Abrir ficha/histórico">${esc(p.nome)}</button>
                ${p.telefone ? '<span class="detalhe-linha">📞 ' + esc(p.telefone) + '</span>' : ''}</td>
            <td>${esc(p.documento || '—')}</td>
            <td><div class="acoes-linha">
                <button class="btn-mini btn-acao" onclick="abrirFichaPorId(${Number(p.id)})" title="Ficha/histórico">📋</button>
                <button class="btn-mini btn-ver" onclick="visualizarMembro(${Number(p.id)})" title="Carteirinha">🪪</button>
                <button class="btn-mini btn-cancelar" onclick="prepararEdicao(${Number(p.id)})" title="Editar">✏️</button>
            </div></td>
        </tr>`).join('');
}

function visualizarMembro(id) {
    const cadastros = lerLista('meusCadastros');
    const p = cadastros.find(m => String(m.id) === String(id));
    if (!p) return;
    document.getElementById('res-nome').innerText = p.nome || '';
    document.getElementById('res-doc').innerText = p.documento || '';
    document.getElementById('res-end').innerText = p.endereco || '';
    document.getElementById('res-id').innerText = '#' + p.id;
    bloquearScroll();
    document.getElementById('area-carteirinha').style.display = 'flex';
}

function imprimirCarteirinha() {
    if (window.AndroidBridge && window.AndroidBridge.printHtml) {
        const cartao = document.querySelector('.carteirinha');
        const html = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' +
            'body{font-family:Arial,sans-serif;text-align:center}' +
            '.carteirinha{width:350px;margin:20px auto;border:2px solid #0b2f6b;border-radius:15px;padding:20px;position:relative;text-align:left}' +
            '.carteirinha h2{font-size:16px;color:#0b2f6b;text-align:center;border-bottom:2px solid #0b2f6b}' +
            '.id-badge{position:absolute;top:15px;right:15px;background:#dbe7f5;color:#0b2f6b;padding:5px;border-radius:5px;font-family:monospace;font-weight:bold}' +
            '</style></head><body>' + (cartao ? cartao.outerHTML : '') + '</body></html>';
        window.AndroidBridge.printHtml(html, 'Cartão do Cidadão');
    } else {
        window.print();
    }
}

// ==========================================
// 3. AGENDAMENTO (USANDO nome) + SUGESTÕES
// ==========================================
function sugerirPacientes() {
    const campo = document.getElementById('nome');
    const caixa = document.getElementById('sugestoesPaciente');
    if (!campo || !caixa) return;
    const busca = normalizar(campo.value);
    // Se o texto mudou depois de escolher, a escolha deixa de valer.
    if (pacienteSelecionadoAgendamento &&
        normalizar(campo.value) !== normalizar(pacienteSelecionadoAgendamento.nome) &&
        campo.value.trim() !== String(pacienteSelecionadoAgendamento.id)) {
        pacienteSelecionadoAgendamento = null;
    }
    if (busca.length < 2) { caixa.style.display = 'none'; return; }
    const cadastros = lerLista('meusCadastros');
    const achados = cadastros.filter(p =>
        normalizar(p.nome).indexOf(busca) !== -1 ||
        String(p.id).indexOf(busca) !== -1 ||
        (soDigitos(busca) !== '' && soDigitos(p.documento).indexOf(soDigitos(busca)) !== -1)
    ).slice(0, 8);
    if (!achados.length) { caixa.style.display = 'none'; return; }
    caixa.innerHTML = achados.map(p =>
        '<div class="sugestao-item" onclick="escolherPacienteAgendamento(' + Number(p.id) + ')">' +
        '<strong>' + esc(p.nome) + '</strong>' +
        '<small>ID ' + esc(p.id) + (p.documento ? ' · Doc. ' + esc(p.documento) : '') +
        (p.telefone ? ' · 📞 ' + esc(p.telefone) : '') + '</small></div>'
    ).join('');
    caixa.style.display = 'block';
}

function escolherPacienteAgendamento(id) {
    const cadastros = lerLista('meusCadastros');
    const p = cadastros.find(m => String(m.id) === String(id));
    if (!p) return;
    pacienteSelecionadoAgendamento = p;
    document.getElementById('nome').value = p.nome;
    document.getElementById('sugestoesPaciente').style.display = 'none';
    document.getElementById('hora').focus();
}

function agendar() {
    const campoNome = document.getElementById('nome');
    const busca = campoNome.value.trim();
    const esp = document.getElementById('especialidade').value;
    const data = document.getElementById('data').value;
    const hora = document.getElementById('hora').value;

    if (!busca || !data || !hora) {
        alert('Preencha os dados do agendamento!');
        if (!busca) campoNome.focus();
        else if (!data) document.getElementById('data').focus();
        else document.getElementById('hora').focus();
        return;
    }

    // Não agenda no passado.
    const quando = new Date(data + 'T' + hora + ':00');
    if (!isNaN(quando.getTime()) && quando.getTime() < Date.now() - 60000) {
        alert('Essa data e hora já passaram. Escolha um horário daqui para frente.');
        document.getElementById('hora').focus();
        return;
    }

    // Conflito: mesmo horário na mesma especialidade.
    const filas = lerLista('scc_agendados').concat(lerLista('scc_triagem'), lerLista('scc_espera'));
    const conflito = filas.find(p => p.esp === esp && p.data === data && p.hora === hora);
    if (conflito) {
        alert('Já existe agendamento de ' + esp + ' nesse dia e hora (' +
              conflito.nome + '). Escolha outro horário.');
        document.getElementById('hora').focus();
        return;
    }

    const cadastros = lerLista('meusCadastros');
    let p = pacienteSelecionadoAgendamento;
    if (!p || (normalizar(busca) !== normalizar(p.nome) && busca !== String(p.id))) {
        p = cadastros.find(m => String(m.id) === busca || normalizar(m.nome) === normalizar(busca)) || null;
    }

    let ag = lerLista('scc_agendados');
    ag.push({
        id: Date.now(),
        pacienteId: p ? p.id : null,
        nome: p ? p.nome : busca.toUpperCase(),
        nasc: p ? (p.nascimento || '') : '',
        esp: esp, data: data, hora: hora
    });
    if (!salvarJSON('scc_agendados', ag)) return;
    campoNome.value = '';
    pacienteSelecionadoAgendamento = null;
    document.getElementById('sugestoesPaciente').style.display = 'none';
    // Mostra o dia agendado na recepção para conferir na hora.
    const consulta = document.getElementById('dataConsulta');
    if (consulta) consulta.value = data;
    carregarTabelas();
    alert('Agendado com sucesso!');
}

function cancelarAgendamento(id) {
    registrarEventoAgendamento(id, 'cancelado');
}
function marcarFalta(id) {
    registrarEventoAgendamento(id, 'falta');
}
function registrarEventoAgendamento(id, tipo) {
    let ag = lerLista('scc_agendados');
    const p = ag.find(x => String(x.id) === String(id));
    if (!p) return;
    const pergunta = tipo === 'falta'
        ? 'Marcar FALTA de ' + p.nome + ' (' + p.esp + ', ' + formatarData(p.data) + ' às ' + p.hora + ')?'
        : 'Cancelar o agendamento de ' + p.nome + ' (' + p.esp + ', ' + formatarData(p.data) + ' às ' + p.hora + ')?';
    if (!confirm(pergunta)) return;
    const eventos = lerLista('scc_historico_eventos');
    eventos.unshift({
        id: Date.now(),
        pacienteId: (p.pacienteId === undefined ? null : p.pacienteId),
        nome: p.nome, esp: p.esp, data: p.data, hora: p.hora,
        tipo: tipo, registradoEm: hojeLocal() + ' ' + horaAgora()
    });
    if (!salvarJSON('scc_historico_eventos', eventos)) return;
    if (!salvarJSON('scc_agendados', ag.filter(x => String(x.id) !== String(id)))) return;
    carregarTabelas();
    alert(tipo === 'falta' ? 'Falta registrada no histórico do paciente.'
                           : 'Agendamento cancelado e registrado no histórico do paciente.');
}

// ==========================================
// 4. FILAS: RECEPÇÃO -> TRIAGEM -> MÉDICO
// ==========================================
function botaoNome(registro) {
    const nome = registro.nome || registro.paciente || '';
    if (registro.pacienteId !== null && registro.pacienteId !== undefined && registro.pacienteId !== '') {
        return '<button class="nome-paciente" onclick="abrirFichaPorId(' + Number(registro.pacienteId) +
               ')" title="Abrir ficha/histórico">' + esc(nome) + '</button>';
    }
    return '<button class="nome-paciente" onclick="abrirFichaPorNome(this.dataset.nome)" data-nome="' +
           esc(nome) + '" title="Abrir ficha/histórico">' + esc(nome) + '</button>';
}

function carregarTabelas() {
    const dataF = (document.getElementById('dataConsulta') || {}).value || hojeLocal();
    const espRecepcao = (document.getElementById('filtroEspecialidadeRecepcao') || {}).value || '';
    const espMedico = (document.getElementById('filtroEspecialidade') || {}).value || '';

    const ag = lerLista('scc_agendados');
    const tr = lerLista('scc_triagem');
    const es = lerLista('scc_espera');
    const dc = lerLista('scc_docs');

    const recepcao = ag
        .filter(p => p.data === dataF && (!espRecepcao || p.esp === espRecepcao))
        .sort((a, b) => String(a.hora).localeCompare(String(b.hora)));
    document.getElementById('listaAgendamentos').innerHTML = recepcao.length
        ? recepcao.map(p => `<tr><td><strong>${esc(p.hora)} - </strong>${botaoNome(p)}
                <span class="detalhe-linha">${esc(p.esp || '')}</span></td>
            <td><div class="acoes-linha">
                <button class="btn-mini btn-confirmar" onclick="confirmarChegada(${Number(p.id)})" title="Confirmar chegada">✔</button>
                <button class="btn-mini btn-falta" onclick="marcarFalta(${Number(p.id)})" title="Marcar falta">Falta</button>
                <button class="btn-mini btn-cancelar" onclick="cancelarAgendamento(${Number(p.id)})" title="Cancelar agendamento">✖</button>
            </div></td></tr>`).join('')
        : '<tr><td class="lista-vazia">Nenhum agendamento nesse dia' +
          (espRecepcao ? ' para ' + esc(espRecepcao) : '') + '.</td></tr>';

    document.getElementById('listaTriagem').innerHTML = tr.length
        ? tr.map(p => `<tr><td>${botaoNome(p)}
                <span class="detalhe-linha">${esc(p.esp || '')} · ${esc(p.hora || '')}</span></td>
            <td><div class="acoes-linha">
                <button class="btn-mini btn-acao" onclick="abrirTriagem(${Number(p.id)})">Triar</button>
            </div></td></tr>`).join('')
        : '<tr><td class="lista-vazia">Ninguém aguardando triagem.</td></tr>';

    const espera = es.filter(p => !espMedico || p.esp === espMedico);
    document.getElementById('listaEspera').innerHTML = espera.length
        ? espera.map(p => `<tr><td>${botaoNome(p)}
                <span class="detalhe-linha">${esc(p.esp || '')} · ${esc(p.hora || '')}</span></td>
            <td><div class="acoes-linha">
                <button class="btn-mini btn-acao" onclick="chamar(${Number(p.id)})">Chamar</button>
            </div></td></tr>`).join('')
        : '<tr><td class="lista-vazia">Ninguém aguardando o médico' +
          (espMedico ? ' em ' + esc(espMedico) : '') + '.</td></tr>';

    // Prontuários recebidos, com busca por nome/documento/ID.
    const arquivoHTML = document.getElementById('listaArquivamento');
    if (arquivoHTML) {
        const busca = normalizar((document.getElementById('buscaProntuarios') || {}).value || '');
        const cadastros = lerLista('meusCadastros');
        const filtrados = dc.filter(p => {
            if (!busca) return true;
            if (normalizar(p.paciente).indexOf(busca) !== -1) return true;
            const cadastro = cadastroDoRegistro(p, cadastros);
            if (!cadastro) return false;
            return String(cadastro.id).indexOf(busca) !== -1 ||
                   (soDigitos(busca) !== '' && soDigitos(cadastro.documento).indexOf(soDigitos(busca)) !== -1);
        });
        arquivoHTML.innerHTML = filtrados.length
            ? filtrados.map(p => `<tr><td>${botaoNome(p)}
                    <span class="detalhe-linha">${p.dataAtendimento ? formatarData(p.dataAtendimento) : 'data não registrada'}${p.esp ? ' · ' + esc(p.esp) : ''}</span></td>
                <td><div class="acoes-linha">
                    <button class="btn-mini btn-ver" onclick="verProntuario(${Number(p.id)})">VER</button>
                </div></td></tr>`).join('')
            : '<tr><td class="lista-vazia">' +
              (busca ? 'Nenhum prontuário encontrado nessa busca.' : 'Nenhum prontuário recebido ainda.') + '</td></tr>';
    }
}

function confirmarChegada(id) {
    let ag = lerLista('scc_agendados');
    let tr = lerLista('scc_triagem');
    const p = ag.find(x => String(x.id) === String(id));
    if (p) {
        tr.push(p);
        if (!salvarJSON('scc_triagem', tr)) return;
        if (!salvarJSON('scc_agendados', ag.filter(x => String(x.id) !== String(id)))) return;
        carregarTabelas();
    }
}

function limparArquivos() {
    const dc = lerLista('scc_docs');
    if (!dc.length) { alert('A lista de prontuários já está vazia.'); return; }
    if (!confirm('Limpar a lista de prontuários recebidos? Isso apaga o histórico de atendimentos de todos os pacientes e não tem volta.')) return;
    if (!salvarJSON('scc_docs', [])) return;
    carregarTabelas();
    alert('Lista de prontuários limpa.');
}

// ==========================================
// 5. PRONTUÁRIO (triagem, atendimento, ver)
// ==========================================
function abrirModalProntuario(titulo) {
    document.getElementById('tituloModal').innerText = titulo;
    bloquearScroll();
    document.getElementById('modalProntuario').style.display = 'block';
}
function preencherModalProntuario(p, somenteLeitura) {
    document.getElementById('p_nome').value = p.nome || p.paciente || '';
    mostrarNascimento(document.getElementById('p_nasc'), p.nasc || '');
    document.getElementById('p_peso').value = p.peso || '';
    document.getElementById('p_altura').value = p.altura || '';
    document.getElementById('p_pa').value = p.pa || '';
    document.getElementById('p_anamnese').value = p.anamnese || '';
    document.getElementById('p_prescricao').value = p.prescricao || '';
    document.getElementById('p_medico').value = p.responsavel || '';
    ['p_nome', 'p_nasc', 'p_peso', 'p_altura', 'p_pa', 'p_anamnese', 'p_prescricao', 'p_medico']
        .forEach(id => { document.getElementById(id).readOnly = !!somenteLeitura; });
    prontuarioAtualPDF = {
        paciente: p.nome || p.paciente || '',
        nasc: p.nasc || '', peso: p.peso || '', altura: p.altura || '', pa: p.pa || '',
        anamnese: p.anamnese || '', prescricao: p.prescricao || '',
        responsavel: p.responsavel || '', esp: p.esp || '',
        dataAtendimento: p.dataAtendimento || '', horaAtendimento: p.horaAtendimento || ''
    };
}
function lerModalProntuario() {
    return {
        nome: document.getElementById('p_nome').value.trim(),
        nasc: lerNascimento(document.getElementById('p_nasc')),
        peso: document.getElementById('p_peso').value.trim(),
        altura: document.getElementById('p_altura').value.trim(),
        pa: document.getElementById('p_pa').value.trim(),
        anamnese: document.getElementById('p_anamnese').value,
        prescricao: document.getElementById('p_prescricao').value,
        responsavel: document.getElementById('p_medico').value.trim()
    };
}

function abrirTriagem(id) {
    let tr = lerLista('scc_triagem');
    let p = tr.find(x => String(x.id) === String(id));
    if (!p) return;

    document.getElementById('formProntuario').reset();
    preencherModalProntuario(p, false);
    abrirModalProntuario('Triagem — ' + (p.nome || ''));
    const btn = document.getElementById('btnAcaoModal');
    btn.style.display = 'block';
    btn.innerText = 'Enviar para o Médico';

    btn.onclick = function () {
        const dados = lerModalProntuario();
        if (dados.nasc === null) return;
        let es = lerLista('scc_espera');
        es.push(Object.assign({}, p, {
            nasc: dados.nasc,
            anamnese: dados.anamnese.indexOf('TRIAGEM:') === 0 ? dados.anamnese : 'TRIAGEM: ' + dados.anamnese,
            pa: dados.pa,
            peso: dados.peso,
            altura: dados.altura
        }));
        if (!salvarJSON('scc_espera', es)) return;
        if (!salvarJSON('scc_triagem', tr.filter(x => String(x.id) !== String(id)))) return;
        fecharProntuario();
        carregarTabelas();
    };
}

function abrirAtendimento(p) {
    pacienteAtualAtendimento = p;
    document.getElementById('formProntuario').reset();
    preencherModalProntuario(p, false);
    abrirModalProntuario('Atendimento — ' + (p.nome || ''));
    const btn = document.getElementById('btnAcaoModal');
    btn.style.display = 'block';
    btn.innerText = 'Finalizar Atendimento Médico';

    btn.onclick = function () {
        const dados = lerModalProntuario();
        if (dados.nasc === null) return;
        let dc = lerLista('scc_docs');
        dc.unshift({
            id: Date.now(),
            pacienteId: (p.pacienteId === undefined ? null : p.pacienteId),
            paciente: dados.nome || p.nome,
            nasc: dados.nasc,
            esp: p.esp || '',
            dataAtendimento: hojeLocal(),
            horaAtendimento: horaAgora(),
            peso: dados.peso,
            altura: dados.altura,
            pa: dados.pa,
            anamnese: dados.anamnese,
            prescricao: dados.prescricao,
            responsavel: dados.responsavel
        });
        if (!salvarJSON('scc_docs', dc)) return;
        const es = lerLista('scc_espera');
        if (!salvarJSON('scc_espera', es.filter(x => String(x.id) !== String(p.id)))) return;
        pacienteAtualAtendimento = null;
        document.getElementById('areaRechamar').style.display = 'none';
        fecharProntuario();
        carregarTabelas();
        alert('Atendimento finalizado e prontuário guardado no histórico do paciente.');
    };
}

function verProntuario(id) {
    const dc = lerLista('scc_docs');
    const p = dc.find(x => String(x.id) === String(id));
    if (p) {
        document.getElementById('formProntuario').reset();
        preencherModalProntuario(p, true);
        abrirModalProntuario('Prontuário — ' + (p.paciente || '') +
            (p.dataAtendimento ? ' · ' + formatarData(p.dataAtendimento) : ''));
        document.getElementById('btnAcaoModal').style.display = 'none';
    }
}

function fecharProntuario() {
    document.getElementById('modalProntuario').style.display = 'none';
    liberarScroll();
}
function fecharModal() {
    document.getElementById('area-carteirinha').style.display = 'none';
    liberarScroll();
}

// ==========================================
// 6. PAINEL DE SENHAS (chamar, rechamar, atender)
// ==========================================
function falarChamada(nome) {
    const texto = 'Paciente ' + nome;
    try {
        if (window.AndroidBridge && window.AndroidBridge.falar) {
            window.AndroidBridge.falar(texto);
            return;
        }
    } catch (e) {}
    try {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const fala = new SpeechSynthesisUtterance(texto);
            fala.lang = 'pt-BR';
            window.speechSynthesis.speak(fala);
        }
    } catch (e) { /* sem voz neste navegador: o painel mostra o nome */ }
}

function registrarChamada(p) {
    const chamada = Object.assign({}, p, { time: Date.now(), horaChamada: horaAgora() });
    salvarJSON('scc_chamada_atual', chamada);
    const historico = lerLista('scc_historico_chamados');
    historico.unshift({
        nome: p.nome || p.paciente || '',
        esp: p.esp || '',
        hora: horaAgora(),
        time: Date.now()
    });
    salvarJSON('scc_historico_chamados', historico.slice(0, 24));
    atualizarMonitor();
}

function chamar(id) {
    let es = lerLista('scc_espera');
    const p = es.find(x => String(x.id) === String(id));
    if (!p) return;
    pacienteAtualAtendimento = p;
    registrarChamada(p);
    falarChamada(p.nome);
    document.getElementById('areaRechamar').style.display = 'block';
    abrirAtendimento(p);
}

function repetirUltimaChamada() {
    const p = pacienteAtualAtendimento || lerJSON('scc_chamada_atual', null);
    if (!p || !p.nome) {
        alert('Ainda não houve nenhuma chamada para rechamar.');
        return;
    }
    pacienteAtualAtendimento = p;
    registrarChamada(p);
    falarChamada(p.nome);
}

function abrirProntuarioNovo() {
    const p = pacienteAtualAtendimento || lerJSON('scc_chamada_atual', null);
    if (!p || !p.nome) {
        alert('Chame um paciente primeiro, depois toque em Atender.');
        return;
    }
    // Se ele ainda está na espera, atende o registro da fila (para
    // finalizar removendo da espera); senão, abre com os dados da chamada.
    const es = lerLista('scc_espera');
    const naFila = es.find(x => String(x.id) === String(p.id));
    abrirAtendimento(naFila || p);
}

function limparHistoricoPainel() {
    const historico = lerLista('scc_historico_chamados');
    if (!historico.length) { alert('O histórico do painel já está vazio.'); return; }
    if (!confirm('Limpar a lista de últimos chamados do painel?')) return;
    if (!salvarJSON('scc_historico_chamados', [])) return;
    atualizarMonitor();
}

function atualizarMonitor() {
    const c = lerJSON('scc_chamada_atual', null);
    const n = document.getElementById('nomeChamado');
    const s = document.getElementById('salaChamada');
    if (c && c.nome && (Date.now() - (c.time || 0) < 30000)) {
        if (n) n.innerText = c.nome;
        if (s) s.innerText = 'CONSULTÓRIO: ' + (c.esp || 'GERAL');
    } else {
        if (n) n.innerText = 'PAINEL DE SENHAS';
        if (s) s.innerText = 'Aguardando chamada...';
    }
    const lista = document.getElementById('listaHistoricoPainel');
    if (lista) {
        const historico = lerLista('scc_historico_chamados').slice(0, 8);
        lista.innerHTML = historico.length
            ? historico.map(h =>
                '<div class="item-historico">' + esc(h.nome) +
                '<small>' + esc(h.hora || '') + (h.esp ? ' · ' + esc(h.esp) : '') + '</small></div>'
              ).join('')
            : '<div class="historico-vazio">Nenhum paciente chamado ainda.</div>';
    }
}

// ==========================================
// 7. FICHA / HISTÓRICO DO PACIENTE
// ==========================================
function abrirFichaPorId(id) {
    const cadastros = lerLista('meusCadastros');
    const cadastro = cadastros.find(m => String(m.id) === String(id));
    if (cadastro) abrirFicha(cadastro, cadastro.nome);
}
function abrirFichaPorNome(nome) {
    const cadastros = lerLista('meusCadastros');
    const cadastro = cadastros.find(m => normalizar(m.nome) === normalizar(nome)) || null;
    abrirFicha(cadastro, cadastro ? cadastro.nome : nome);
}

function coletarHistorico(cadastro, nome) {
    const docs = lerLista('scc_docs')
        .filter(p => mesmoPaciente(p, cadastro, nome))
        .sort((a, b) => String(b.dataAtendimento || '').localeCompare(String(a.dataAtendimento || '')) ||
                        (Number(b.id) || 0) - (Number(a.id) || 0));
    const hoje = hojeLocal();
    const proximos = lerLista('scc_agendados')
        .filter(p => mesmoPaciente(p, cadastro, nome) && String(p.data) >= hoje)
        .sort((a, b) => String(a.data + a.hora).localeCompare(String(b.data + b.hora)));
    const eventos = lerLista('scc_historico_eventos')
        .filter(p => mesmoPaciente(p, cadastro, nome));
    const comData = docs.filter(p => p.dataAtendimento);
    return {
        docs: docs,
        proximos: proximos,
        eventos: eventos,
        total: docs.length,
        ultimaVisita: comData.length ? comData[0].dataAtendimento : ''
    };
}

function abrirFicha(cadastro, nome) {
    pacienteFichaAtual = { cadastro: cadastro, nome: nome };
    const h = coletarHistorico(cadastro, nome);
    document.getElementById('fichaTitulo').innerText = 'Ficha do Paciente — ' + nome;

    let html = '<div class="ficha-dados">';
    if (cadastro) {
        html += '<strong>ID:</strong> ' + esc(cadastro.id) +
            ' &nbsp; <strong>Documento:</strong> ' + esc(cadastro.documento || '—') + '<br>' +
            '<strong>Nascimento:</strong> ' + (cadastro.nascimento ? formatarData(cadastro.nascimento) : '—') +
            ' &nbsp; <strong>Telefone:</strong> ' + esc(cadastro.telefone || '—') + '<br>' +
            '<strong>Endereço:</strong> ' + esc(cadastro.endereco || '—');
    } else {
        html += 'Paciente ainda <strong>sem cadastro</strong> — o histórico abaixo foi reunido pelo nome. ' +
                'Cadastre o cidadão em “Novo Cadastro” para ligar telefone, documento e observações.';
    }
    html += '</div>';

    html += '<div class="ficha-resumo">' +
        '<div class="ficha-cartao"><strong>' + h.total + '</strong>atendimento(s)</div>' +
        '<div class="ficha-cartao"><strong>' + (h.ultimaVisita ? formatarData(h.ultimaVisita) : '—') + '</strong>última visita</div>' +
        '<div class="ficha-cartao"><strong>' + h.proximos.length + '</strong>próximo(s) agendamento(s)</div>' +
        '</div>';

    if (cadastro) {
        html += '<h3 class="ficha-secao">📌 Observações fixas (alergias, doenças, remédios)</h3>' +
            '<textarea id="fichaObservacoes" class="ficha-obs" rows="2" placeholder="Ex.: alergia a dipirona; hipertenso">' +
            esc(cadastro.observacoes || '') + '</textarea>' +
            '<button class="btn-secundario" onclick="salvarObservacoesFicha()">Salvar observações</button>';
    }

    html += '<h3 class="ficha-secao">📅 Próximos agendamentos</h3>';
    html += h.proximos.length
        ? h.proximos.map(p => '<div class="evento-item"><strong>' + formatarData(p.data) +
            ' às ' + esc(p.hora) + '</strong> — ' + esc(p.esp || '') + '</div>').join('')
        : '<p class="lista-vazia">Nenhum agendamento futuro.</p>';

    html += '<h3 class="ficha-secao">🩺 Histórico de atendimentos</h3>';
    html += h.docs.length
        ? h.docs.map(p =>
            '<div class="atendimento-item">' +
            '<div class="cab">' + (p.dataAtendimento ? formatarData(p.dataAtendimento) : 'Data não registrada') +
            (p.horaAtendimento ? ' às ' + esc(p.horaAtendimento) : '') +
            (p.esp ? ' · ' + esc(p.esp) : '') + '</div>' +
            ((p.peso || p.altura || p.pa)
                ? '<p><strong>Peso:</strong> ' + esc(p.peso || '—') +
                  ' &nbsp; <strong>Altura:</strong> ' + esc(p.altura || '—') +
                  ' &nbsp; <strong>Pressão:</strong> ' + esc(p.pa || '—') + '</p>' : '') +
            (p.anamnese ? '<p><strong>Anamnese / Triagem:</strong>\n' + esc(p.anamnese) + '</p>' : '') +
            (p.prescricao ? '<p><strong>Prescrição:</strong>\n' + esc(p.prescricao) + '</p>' : '') +
            (p.responsavel ? '<p><strong>Responsável:</strong> ' + esc(p.responsavel) + '</p>' : '') +
            '</div>').join('')
        : '<p class="lista-vazia">Nenhum atendimento registrado ainda.</p>';

    if (h.eventos.length) {
        html += '<h3 class="ficha-secao">⚠️ Cancelamentos e faltas</h3>' +
            h.eventos.map(ev => '<div class="evento-item"><strong>' +
                (ev.tipo === 'falta' ? 'Falta' : 'Cancelado') + '</strong> — ' +
                formatarData(ev.data) + ' às ' + esc(ev.hora) + ' · ' + esc(ev.esp || '') +
                '</div>').join('');
    }

    document.getElementById('fichaConteudo').innerHTML = html;
    bloquearScroll();
    document.getElementById('modalFicha').style.display = 'block';
}

function salvarObservacoesFicha() {
    if (!pacienteFichaAtual || !pacienteFichaAtual.cadastro) return;
    const texto = document.getElementById('fichaObservacoes').value.trim();
    const cadastros = lerLista('meusCadastros');
    const i = cadastros.findIndex(m => String(m.id) === String(pacienteFichaAtual.cadastro.id));
    if (i === -1) return;
    cadastros[i].observacoes = texto;
    if (!salvarJSON('meusCadastros', cadastros)) return;
    pacienteFichaAtual.cadastro = cadastros[i];
    alert('Observações guardadas na ficha do paciente.');
}

function fecharFicha() {
    document.getElementById('modalFicha').style.display = 'none';
    liberarScroll();
}

// ==========================================
// 8. PDF (prontuário e ficha) — sem internet
// ==========================================
function novoPDF(titulo) {
    const JsPDF = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (!JsPDF) {
        alert('Não foi possível gerar o PDF neste aparelho.');
        return null;
    }
    const doc = new JsPDF({ unit: 'mm', format: 'a4' });
    doc.setFillColor(11, 47, 107);
    doc.rect(0, 0, 210, 18, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(titulo, 105, 11.5, { align: 'center' });
    doc.setTextColor(0, 0, 0);
    return { doc: doc, y: 26 };
}
function pdfLinha(estado, texto, negrito, tamanho) {
    const doc = estado.doc;
    doc.setFont('helvetica', negrito ? 'bold' : 'normal');
    doc.setFontSize(tamanho || 11);
    const linhas = doc.splitTextToSize(String(texto || ''), 180);
    linhas.forEach(linha => {
        if (estado.y > 282) { doc.addPage(); estado.y = 18; }
        doc.text(linha, 15, estado.y);
        estado.y += (tamanho && tamanho > 11) ? 7 : 5.5;
    });
}
function pdfEspaco(estado, mm) { estado.y += (mm || 4); }
function baixarArquivo(blob, nome) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function nomeArquivoSeguro(texto) {
    return normalizar(texto).replace(/[^A-Z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'PACIENTE';
}

function gerarPDFReal() {
    // PDF do prontuário aberto no modal (lê o que está na tela).
    const dados = lerModalProntuario();
    if (dados.nasc === null) return;
    const base = prontuarioAtualPDF || {};
    const p = {
        paciente: dados.nome || base.paciente || '',
        nasc: dados.nasc || base.nasc || '',
        peso: dados.peso || base.peso || '',
        altura: dados.altura || base.altura || '',
        pa: dados.pa || base.pa || '',
        anamnese: dados.anamnese || base.anamnese || '',
        prescricao: dados.prescricao || base.prescricao || '',
        responsavel: dados.responsavel || base.responsavel || '',
        esp: base.esp || '',
        dataAtendimento: base.dataAtendimento || hojeLocal(),
        horaAtendimento: base.horaAtendimento || horaAgora()
    };
    if (!p.paciente) { alert('Abra um prontuário primeiro para gerar o PDF.'); return; }
    const estado = novoPDF('PRONTUÁRIO MÉDICO');
    if (!estado) return;
    pdfLinha(estado, 'PACIENTE: ' + p.paciente, true, 12);
    pdfLinha(estado, 'NASCIMENTO: ' + (p.nasc ? formatarData(p.nasc) : '—'));
    pdfLinha(estado, 'ATENDIMENTO: ' + formatarData(p.dataAtendimento) +
        (p.horaAtendimento ? ' às ' + p.horaAtendimento : '') +
        (p.esp ? ' · ' + p.esp : ''));
    pdfLinha(estado, 'PESO: ' + (p.peso || '—') + '   ALTURA: ' + (p.altura || '—') +
        '   PRESSÃO: ' + (p.pa || '—'));
    pdfEspaco(estado);
    pdfLinha(estado, 'ANAMNESE / TRIAGEM:', true);
    pdfLinha(estado, p.anamnese || '—');
    pdfEspaco(estado);
    pdfLinha(estado, 'PRESCRIÇÃO:', true);
    pdfLinha(estado, p.prescricao || '—');
    pdfEspaco(estado, 10);
    pdfLinha(estado, 'Assinatura: ' + (p.responsavel || '________________________'));
    baixarArquivo(estado.doc.output('blob'),
        'Prontuario-' + nomeArquivoSeguro(p.paciente) + '-' + p.dataAtendimento + '.pdf');
}

function gerarPDFFicha() {
    if (!pacienteFichaAtual) return;
    const cadastro = pacienteFichaAtual.cadastro;
    const nome = pacienteFichaAtual.nome;
    const h = coletarHistorico(cadastro, nome);
    const estado = novoPDF('FICHA DO PACIENTE');
    if (!estado) return;
    pdfLinha(estado, 'PACIENTE: ' + nome, true, 12);
    if (cadastro) {
        pdfLinha(estado, 'ID: ' + cadastro.id + '   DOCUMENTO: ' + (cadastro.documento || '—'));
        pdfLinha(estado, 'NASCIMENTO: ' + (cadastro.nascimento ? formatarData(cadastro.nascimento) : '—') +
            '   TELEFONE: ' + (cadastro.telefone || '—'));
        pdfLinha(estado, 'ENDEREÇO: ' + (cadastro.endereco || '—'));
        if (cadastro.observacoes) {
            pdfEspaco(estado);
            pdfLinha(estado, 'OBSERVAÇÕES FIXAS (alergias, doenças, remédios):', true);
            pdfLinha(estado, cadastro.observacoes);
        }
    }
    pdfEspaco(estado);
    pdfLinha(estado, 'Total de atendimentos: ' + h.total +
        '   Última visita: ' + (h.ultimaVisita ? formatarData(h.ultimaVisita) : '—'), true);
    pdfEspaco(estado);
    pdfLinha(estado, 'PRÓXIMOS AGENDAMENTOS:', true);
    if (h.proximos.length) {
        h.proximos.forEach(p => pdfLinha(estado,
            '• ' + formatarData(p.data) + ' às ' + p.hora + ' — ' + (p.esp || '')));
    } else {
        pdfLinha(estado, 'Nenhum agendamento futuro.');
    }
    pdfEspaco(estado);
    pdfLinha(estado, 'HISTÓRICO DE ATENDIMENTOS:', true);
    if (h.docs.length) {
        h.docs.forEach(p => {
            pdfEspaco(estado, 2);
            pdfLinha(estado,
                (p.dataAtendimento ? formatarData(p.dataAtendimento) : 'Data não registrada') +
                (p.horaAtendimento ? ' às ' + p.horaAtendimento : '') +
                (p.esp ? ' · ' + p.esp : ''), true);
            if (p.peso || p.altura || p.pa) {
                pdfLinha(estado, 'Peso: ' + (p.peso || '—') + '   Altura: ' + (p.altura || '—') +
                    '   Pressão: ' + (p.pa || '—'));
            }
            if (p.anamnese) { pdfLinha(estado, 'Anamnese / Triagem:', true); pdfLinha(estado, p.anamnese); }
            if (p.prescricao) { pdfLinha(estado, 'Prescrição:', true); pdfLinha(estado, p.prescricao); }
            if (p.responsavel) pdfLinha(estado, 'Responsável: ' + p.responsavel);
        });
    } else {
        pdfLinha(estado, 'Nenhum atendimento registrado ainda.');
    }
    if (h.eventos.length) {
        pdfEspaco(estado);
        pdfLinha(estado, 'CANCELAMENTOS E FALTAS:', true);
        h.eventos.forEach(ev => pdfLinha(estado,
            '• ' + (ev.tipo === 'falta' ? 'Falta' : 'Cancelado') + ' — ' +
            formatarData(ev.data) + ' às ' + ev.hora + ' · ' + (ev.esp || '')));
    }
    baixarArquivo(estado.doc.output('blob'),
        'Ficha-' + nomeArquivoSeguro(nome) + '-' + hojeLocal() + '.pdf');
}

// ==========================================
// 9. BACKUP (exportar / importar)
// ==========================================
function exportarBackup() {
    const dados = {};
    CHAVES_DADOS.forEach(chave => {
        const valor = lerJSON(chave, null);
        if (valor !== null) dados[chave] = valor;
        else {
            try {
                const bruto = localStorage.getItem(chave);
                if (bruto !== null) dados[chave] = bruto;
            } catch (e) {}
        }
    });
    const pacote = {
        app: 'scc-agendamento',
        versao: 1,
        exportadoEm: new Date().toISOString(),
        dados: dados
    };
    baixarArquivo(
        new Blob([JSON.stringify(pacote, null, 2)], { type: 'application/json' }),
        'backup-agendamento.json');
}

function importarBackup(input) {
    const arquivo = input.files && input.files[0];
    input.value = '';
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = function () {
        let pacote;
        try {
            pacote = JSON.parse(String(leitor.result));
        } catch (e) {
            alert('Esse arquivo não é um backup válido do SCC - Gestão Clínica.');
            return;
        }
        const dados = pacote && pacote.dados && typeof pacote.dados === 'object'
            ? pacote.dados : null;
        if (!dados || !CHAVES_DADOS.some(chave =>
                Object.prototype.hasOwnProperty.call(dados, chave))) {
            alert('Esse arquivo não é um backup válido do SCC - Gestão Clínica.');
            return;
        }
        if (!confirm('Importar o backup? Ele SUBSTITUI os cadastros, agendamentos e prontuários atuais deste aparelho.')) return;
        CHAVES_DADOS.forEach(chave => {
            try {
                if (Object.prototype.hasOwnProperty.call(dados, chave)) {
                    const valor = dados[chave];
                    localStorage.setItem(chave,
                        typeof valor === 'string' ? valor : JSON.stringify(valor));
                } else {
                    localStorage.removeItem(chave);
                }
            } catch (e) {}
        });
        pacienteAtualAtendimento = null;
        pacienteSelecionadoAgendamento = null;
        cancelarEdicaoCadastro();
        aplicarTemaSalvo();
        atualizarTabela();
        carregarTabelas();
        atualizarMonitor();
        alert('Backup importado com sucesso!');
    };
    leitor.onerror = function () {
        alert('Não foi possível ler o arquivo de backup.');
    };
    leitor.readAsText(arquivo);
}

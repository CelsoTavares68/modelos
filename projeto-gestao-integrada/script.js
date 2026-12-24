// Gestão Integrada 2.13 — shell com menu dos setores (Estoque e
// Frente de Caixa separados, como Celso pediu: a parte de cima do
// Sistema de Gestão saiu do caixa).
// Etapa 2: integração automática entre os módulos (integracao.js)
// e cupom numerado no caixa, nas mesmas chaves de dados de sempre.
(function () {
    var CHAVES = [
        'fornecedores', 'estoque', 'vendasDoDia',
        'contas_v3', 'lanc_v3', 'pessoas_v1', 'erp_contabil_pacote_contas_v1', 'erp_tema',
        'contas_comercio', 'saldos_anteriores_por_mes', 'contaspagar_tema',
        'sistema_gestor_fiscal_br', 'fiscal_tema',
        'gestao_integrada_tema', 'gestao_integrada_integracao',
        'gestao_integrada_cupom_seq', 'gestao_integrada_pagamento'
    ];

    var menu = document.getElementById('menu');
    var quadro = document.getElementById('quadro');
    var btnVoltar = document.getElementById('btnVoltar');
    var titulo = document.getElementById('tituloApp');
    var versao = document.getElementById('versaoApp');
    var btnTema = document.getElementById('btnTema');

    function abrirModulo(pasta, nome, setor) {
        quadro.src = 'modulos/' + pasta + '/index.html' +
            (setor ? '?setor=' + setor : '');
        menu.classList.add('oculto');
        quadro.classList.remove('oculto');
        btnVoltar.classList.remove('oculto');
        // ERP, Contas e Fiscal têm botão de tema próprio dentro do
        // módulo: o do shell some para não duplicar. O Sistema não
        // tem botão próprio, então o do shell continua aparecendo.
        btnTema.classList.toggle('oculto', pasta !== 'sistema');
        titulo.textContent = nome;
        versao.textContent = 'Gestão Integrada · Versão 2.13';
    }
    function voltar() {
        // Descarrega o módulo de verdade: ao abrir de novo, a tela
        // nasce com os dados atuais (nada de estado velho em memória).
        quadro.src = 'about:blank';
        quadro.classList.add('oculto');
        menu.classList.remove('oculto');
        btnVoltar.classList.add('oculto');
        btnTema.classList.remove('oculto');
        titulo.textContent = 'Gestão Integrada';
        versao.textContent = 'Versão 2.13';
    }
    document.querySelectorAll('.cartao').forEach(function (cartao) {
        cartao.addEventListener('click', function () {
            abrirModulo(cartao.dataset.modulo, cartao.dataset.nome, cartao.dataset.setor);
        });
    });
    btnVoltar.addEventListener('click', voltar);

    // Tema claro/escuro do shell.
    btnTema.addEventListener('click', function () {
        var escuro = document.documentElement.classList.toggle('tema-escuro');
        try { localStorage.setItem('gestao_integrada_tema', escuro ? 'escuro' : 'claro'); } catch (e) {}
    });

    // Interruptor da integração automática (ligada por padrão).
    function integracaoLigada() {
        try {
            var r = JSON.parse(localStorage.getItem('gestao_integrada_integracao'));
            return !r || r.ligada !== false;
        } catch (e) { return true; }
    }
    var btnIntegracao = document.getElementById('btnIntegracao');
    function mostrarIntegracao() {
        var ligada = integracaoLigada();
        btnIntegracao.textContent = 'Integração automática: ' + (ligada ? 'ligada' : 'desligada');
        btnIntegracao.setAttribute('aria-pressed', ligada ? 'true' : 'false');
    }
    btnIntegracao.addEventListener('click', function () {
        var r = {};
        try { r = JSON.parse(localStorage.getItem('gestao_integrada_integracao')) || {}; } catch (e) {}
        r.ligada = !integracaoLigada();
        try { localStorage.setItem('gestao_integrada_integracao', JSON.stringify(r)); } catch (e) {}
        mostrarIntegracao();
    });
    mostrarIntegracao();

    // Backup único: um arquivo com todas as chaves dos setores.
    document.getElementById('btnBackup').addEventListener('click', function () {
        var dados = {};
        CHAVES.forEach(function (chave) {
            try { dados[chave] = localStorage.getItem(chave); } catch (e) { dados[chave] = null; }
        });
        var pacote = {
            app: 'gestao-integrada',
            versao: '2.13',
            exportadoEm: new Date().toISOString(),
            dados: dados
        };
        var blob = new Blob([JSON.stringify(pacote, null, 2)], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'backup-gestao-integrada.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
    });

    var entrada = document.getElementById('arquivoBackup');
    document.getElementById('btnImportar').addEventListener('click', function () {
        entrada.click();
    });
    entrada.addEventListener('change', function () {
        var arquivo = entrada.files && entrada.files[0];
        entrada.value = '';
        if (!arquivo) return;
        var leitor = new FileReader();
        leitor.onload = function () {
            var pacote;
            try { pacote = JSON.parse(String(leitor.result)); } catch (e) { pacote = null; }
            if (!pacote || pacote.app !== 'gestao-integrada' || !pacote.dados) {
                alert('Este arquivo não é um backup do Gestão Integrada. Nada foi alterado.');
                return;
            }
            if (!confirm('Importar este backup? Ele SUBSTITUI os dados atuais de todos os setores.')) return;
            CHAVES.forEach(function (chave) {
                var valor = pacote.dados[chave];
                try {
                    if (valor === null || valor === undefined) localStorage.removeItem(chave);
                    else localStorage.setItem(chave, String(valor));
                } catch (e) {}
            });
            alert('Backup importado com sucesso!');
            location.reload();
        };
        leitor.readAsText(arquivo);
    });

    // Botão Sair do menu principal (sair pelo gesto no tablet é
    // complicado). Pede confirmação para não fechar sem querer;
    // os dados ficam guardados, sair não apaga nada.
    var confirmarSair = document.getElementById('confirmarSair');
    document.getElementById('btnSair').addEventListener('click', function () {
        confirmarSair.classList.remove('oculto');
        document.getElementById('btnSairNao').focus();
    });
    document.getElementById('btnSairNao').addEventListener('click', function () {
        confirmarSair.classList.add('oculto');
    });
    confirmarSair.addEventListener('click', function (ev) {
        if (ev.target === confirmarSair) confirmarSair.classList.add('oculto');
    });
    document.getElementById('btnSairSim').addEventListener('click', function () {
        confirmarSair.classList.add('oculto');
        // APK: ponte nativa fecha o aplicativo de verdade.
        if (window.AndroidBridge && AndroidBridge.sair) {
            AndroidBridge.sair();
            return;
        }
        // Windows: ponte fecha o programa.
        if (window.IntegradaArquivo && IntegradaArquivo.sair) {
            IntegradaArquivo.sair();
            return;
        }
        // Site/navegador: tenta fechar a aba; se o navegador não
        // deixar, avisa para fechar na mão.
        window.close();
        setTimeout(function () {
            if (!window.closed) {
                alert('Para sair, feche esta aba ou janela do navegador. Seus dados ficam guardados.');
            }
        }, 400);
    });
})();

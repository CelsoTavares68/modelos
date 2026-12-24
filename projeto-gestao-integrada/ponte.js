// Ponte do Gestão Integrada (shell + módulos).
// No site, não faz nada: vale o localStorage do navegador, nas mesmas
// chaves de cada módulo. No APK, liga o localStorage à memória interna
// (AndroidStorage) e os downloads/impressão do cupom às pontes do
// Android. No Windows, liga ao arquivo dados.json do PC
// (IntegradaDados) e ao diálogo Salvar (IntegradaArquivo).
(function () {
    var CHAVES = [
        'fornecedores', 'estoque', 'vendasDoDia',
        'contas_v3', 'lanc_v3', 'pessoas_v1', 'erp_contabil_pacote_contas_v1', 'erp_tema',
        'contas_comercio', 'saldos_anteriores_por_mes', 'contaspagar_tema',
        'sistema_gestor_fiscal_br', 'fiscal_tema',
        'gestao_integrada_tema', 'gestao_integrada_integracao',
        'gestao_integrada_cupom_seq', 'gestao_integrada_pagamento'
    ];
    var ponteDados = window.AndroidStorage || window.IntegradaDados || null;
    if (ponteDados) {
        var shim = {
            getItem: function (k) {
                var v = ponteDados.getItem(String(k));
                return (v === null || v === undefined) ? null : v;
            },
            setItem: function (k, v) { ponteDados.setItem(String(k), String(v)); },
            removeItem: function (k) { ponteDados.removeItem(String(k)); },
            clear: function () {
                CHAVES.forEach(function (k) { ponteDados.removeItem(k); });
            },
            key: function (i) { return CHAVES[i] || null; }
        };
        Object.defineProperty(shim, 'length', {
            get: function () { return CHAVES.length; }
        });
        try {
            Object.defineProperty(window, 'localStorage', {
                value: shim, configurable: true
            });
        } catch (e) { /* mantém o armazenamento padrão como reserva */ }
    }

    if (window.AndroidBridge || window.IntegradaArquivo) {
        var blobs = {};
        var origCreate = URL.createObjectURL.bind(URL);
        URL.createObjectURL = function (obj) {
            var url = origCreate(obj);
            if (obj instanceof Blob) blobs[url] = obj;
            return url;
        };
        function salvarSeForDownload(a) {
            if (!a || !a.download) return false;
            var blob = blobs[a.href];
            if (!blob) return false;
            var nome = a.getAttribute('download') || 'documento.pdf';
            blob.arrayBuffer().then(function (buf) {
                var bytes = new Uint8Array(buf);
                var bin = '';
                for (var i = 0; i < bytes.length; i += 0x8000) {
                    bin += String.fromCharCode.apply(
                        null, bytes.subarray(i, i + 0x8000));
                }
                if (window.AndroidBridge) {
                    AndroidBridge.saveFileBase64(btoa(bin), nome);
                } else {
                    IntegradaArquivo.salvar(nome, btoa(bin));
                }
            });
            return true;
        }
        var origDispatch = HTMLAnchorElement.prototype.dispatchEvent;
        HTMLAnchorElement.prototype.dispatchEvent = function (ev) {
            if (ev && ev.type === 'click' && salvarSeForDownload(this)) return true;
            return origDispatch.call(this, ev);
        };
        var origClick = HTMLAnchorElement.prototype.click;
        HTMLAnchorElement.prototype.click = function () {
            if (salvarSeForDownload(this)) return;
            return origClick.apply(this, arguments);
        };
        document.addEventListener('click', function (ev) {
            var a = ev.target && ev.target.closest
                ? ev.target.closest('a[download]') : null;
            if (a && salvarSeForDownload(a)) {
                ev.preventDefault();
                ev.stopPropagation();
            }
        }, true);
    }

    // Cupom do Sistema de Gestão no APK/Windows: window.open + print
    // vira a impressão nativa (Android bobina 80mm; Windows diálogo
    // de impressão), como nos apps dele. Sem isso a venda quebraria
    // antes de registrar e baixar o estoque.
    if ((window.AndroidBridge && AndroidBridge.printHtml) ||
        (window.IntegradaArquivo && IntegradaArquivo.imprimir)) {
        window.open = function () {
            var html = '';
            return {
                document: {
                    write: function (s) { html += s; },
                    close: function () {}
                },
                focus: function () {},
                print: function () {
                    if (window.AndroidBridge && AndroidBridge.printHtml) {
                        AndroidBridge.printHtml(html, 'Cupom Fiscal');
                    } else {
                        IntegradaArquivo.imprimir(html);
                    }
                },
                close: function () {}
            };
        };
    }
})();

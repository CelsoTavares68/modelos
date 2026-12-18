  document.addEventListener("DOMContentLoaded", function() {

    const SIMBOLO_BANDEIRA = "▶";
    const REGEX_BANDEIRA = /▶\s?/g;

    // Encontra o bloco/parágrafo mais próximo dentro do editor visual
    function obterBlocoAtual(node, editorVisual) {
        if (!node || !editorVisual.contains(node)) return null;

        let atual = node.nodeType === 1 ? node : node.parentElement;
        while (atual && atual !== editorVisual) {
            if (/^(P|DIV|BLOCKQUOTE|LI|H[1-6])$/.test(atual.tagName)) {
                return atual;
            }
            atual = atual.parentElement;
        }
        return editorVisual;
    }

    // Remove qualquer marcação presente dentro de um bloco
    function removerBandeiraNoBloco(bloco, editorVisual) {
        let removeu = false;

        const spans = bloco.querySelectorAll ? bloco.querySelectorAll(".bandeira-parada") : [];
        spans.forEach(span => {
            const pai = span.parentNode;
            span.remove();
            if (pai) pai.normalize();
            removeu = true;
        });

        const walker = document.createTreeWalker(bloco, NodeFilter.SHOW_TEXT, null);
        const nosTexto = [];
        let no;
        while ((no = walker.nextNode())) {
            if (no.nodeValue && no.nodeValue.includes(SIMBOLO_BANDEIRA)) {
                nosTexto.push(no);
            }
        }

        nosTexto.forEach(textoNo => {
            const novoValor = textoNo.nodeValue.replace(REGEX_BANDEIRA, "");
            if (novoValor !== textoNo.nodeValue) {
                textoNo.nodeValue = novoValor;
                removeu = true;
            }
        });

        if (editorVisual) editorVisual.normalize();
        return removeu;
    }

    function rolarParaBandeira(editorVisual) {
        if (!editorVisual) return;
        let alvo = editorVisual.querySelector(".bandeira-parada");

        if (!alvo) {
            const walker = document.createTreeWalker(editorVisual, NodeFilter.SHOW_TEXT, null);
            let noTexto;
            while ((noTexto = walker.nextNode())) {
                if (noTexto.nodeValue && noTexto.nodeValue.includes(SIMBOLO_BANDEIRA)) {
                    alvo = noTexto.parentElement || editorVisual;
                    break;
                }
            }
        }

        if (!alvo) return;

        requestAnimationFrame(() => {
            const offsetTop = alvo.getBoundingClientRect().top - editorVisual.getBoundingClientRect().top;
            editorVisual.scrollTop = Math.max(0, editorVisual.scrollTop + offsetTop - 24);
        });
    }

    function alternarBandeiraNoParagrafo(editorVisual) {
        const selecao = window.getSelection();
        if (!selecao || selecao.rangeCount === 0) return;

        const range = selecao.getRangeAt(0);
        const anchorNode = range.startContainer;
        if (!editorVisual.contains(anchorNode)) return;

        const bloco = obterBlocoAtual(anchorNode, editorVisual);
        if (!bloco) return;

        // Se o bloco for um elemento de parágrafo/linha (ex.: <p> ou <div>)
        if (bloco !== editorVisual) {
            if (removerBandeiraNoBloco(bloco, editorVisual)) {
                return;
            }

            const span = document.createElement("span");
            span.className = "bandeira-parada";
            span.contentEditable = "false";
            span.textContent = `${SIMBOLO_BANDEIRA} `;
            Object.assign(span.style, {
                userSelect: "none",
                marginRight: "4px",
                color: "#0b5ed7",
                fontWeight: "bold"
            });

            bloco.insertBefore(span, bloco.firstChild);
            bloco.normalize();
            return;
        }

        // Caso o texto esteja direto no editorVisual separado por quebras de linha (\n)
        const rangeAntes = document.createRange();
        rangeAntes.setStart(editorVisual, 0);
        rangeAntes.setEnd(range.startContainer, range.startOffset);

        const textoAntes = rangeAntes.toString();
        const ultimoQuebra = textoAntes.lastIndexOf("\n");
        const inicioParagrafo = ultimoQuebra === -1 ? 0 : ultimoQuebra + 1;

        const textoCompleto = editorVisual.innerText || "";
        const proximoQuebra = textoCompleto.indexOf("\n", inicioParagrafo);
        const fimParagrafo = proximoQuebra === -1 ? textoCompleto.length : proximoQuebra;

        const trechoParagrafo = textoCompleto.slice(inicioParagrafo, fimParagrafo);

        if (trechoParagrafo.includes(SIMBOLO_BANDEIRA)) {
            let posAtual = 0;
            const walker = document.createTreeWalker(editorVisual, NodeFilter.SHOW_TEXT, null);
            let noTexto;
            while ((noTexto = walker.nextNode())) {
                const tam = noTexto.nodeValue.length;
                const inicioNo = posAtual;
                const fimNo = posAtual + tam;

                if (fimNo > inicioParagrafo && inicioNo < fimParagrafo) {
                    const subInicio = Math.max(0, inicioParagrafo - inicioNo);
                    const subFim = Math.min(tam, fimParagrafo - inicioNo);
                    const antes = noTexto.nodeValue.slice(0, subInicio);
                    const meio = noTexto.nodeValue.slice(subInicio, subFim).replace(REGEX_BANDEIRA, "");
                    const depois = noTexto.nodeValue.slice(subFim);
                    noTexto.nodeValue = antes + meio + depois;
                }

                posAtual = fimNo;
            }

            editorVisual.querySelectorAll(".bandeira-parada").forEach(span => {
                if (!span.textContent.trim()) span.remove();
            });

            editorVisual.normalize();
            return;
        }

        let caracteresContados = 0;
        let pontoInicio = null;
        let offsetInicio = 0;

        const walker = document.createTreeWalker(editorVisual, NodeFilter.SHOW_TEXT, null);
        let noTexto;
        while ((noTexto = walker.nextNode())) {
            const tamanho = noTexto.nodeValue.length;
            if (caracteresContados + tamanho >= inicioParagrafo) {
                pontoInicio = noTexto;
                offsetInicio = Math.max(0, inicioParagrafo - caracteresContados);
                break;
            }
            caracteresContados += tamanho;
        }

        if (pontoInicio) {
            const span = document.createElement("span");
            span.className = "bandeira-parada";
            span.contentEditable = "false";
            span.textContent = `${SIMBOLO_BANDEIRA} `;
            Object.assign(span.style, {
                userSelect: "none",
                marginRight: "4px",
                color: "#0b5ed7",
                fontWeight: "bold"
            });

            const rangeInsercao = document.createRange();
            rangeInsercao.setStart(pontoInicio, offsetInicio);
            rangeInsercao.collapse(true);
            rangeInsercao.insertNode(span);
            editorVisual.normalize();
        }
    }

    function persistirPaginaNoStorage(pagina, htmlConteudo) {
        const matchId = pagina.id && pagina.id.match(/^pag-(\d+)$/);
        if (!matchId) return;

        const indice = parseInt(matchId[1], 10);
        const relatorios = JSON.parse(localStorage.getItem("diario_dados")) || [];

        if (indice >= 0 && indice < relatorios.length) {
            relatorios[indice].conteudo = htmlConteudo;
            localStorage.setItem("diario_dados", JSON.stringify(relatorios));
        }
    }

    function transformarEditorParaNegritoVisual() {
        const paginas = document.querySelectorAll(".page-editor");

        paginas.forEach(pagina => {
            const textarea = pagina.querySelector(".area-conteudo");
            if (!textarea || textarea.style.display === "none") return;

            const containerBotoes = pagina.querySelector(".botoes-acoes");

            const btnNegrito = document.createElement("button");
            btnNegrito.type = "button";
            btnNegrito.innerHTML = "<b>B</b>";
            btnNegrito.title = "Negrito";
            Object.assign(btnNegrito.style, {
                background: "#0b3d91", color: "white", border: "none",
                padding: "10px 15px", borderRadius: "4px", cursor: "pointer",
                fontWeight: "bold", flexShrink: "0"
            });

            const btnItalico = document.createElement("button");
            btnItalico.type = "button";
            btnItalico.innerHTML = "<i>I</i>";
            btnItalico.title = "Itálico";
            Object.assign(btnItalico.style, {
                background: "#333333", color: "white", border: "none",
                padding: "10px 15px", borderRadius: "4px", cursor: "pointer",
                fontWeight: "bold", flexShrink: "0"
            });

            const btnBandeira = document.createElement("button");
            btnBandeira.type = "button";
            btnBandeira.innerHTML = SIMBOLO_BANDEIRA;
            btnBandeira.title = "Marcar ou desmarcar início do parágrafo";
            Object.assign(btnBandeira.style, {
                background: "#fff3cd", color: "#0b5ed7", border: "1px solid #f1c40f",
                padding: "10px 14px", borderRadius: "4px", cursor: "pointer",
                fontWeight: "bold", flexShrink: "0"
            });

            if (containerBotoes) {
                if (!containerBotoes.querySelector(".btn-b-negrito")) {
                    btnNegrito.className = "btn-b-negrito";
                    containerBotoes.insertBefore(btnNegrito, containerBotoes.firstChild);
                }
                if (!containerBotoes.querySelector(".btn-i-italico")) {
                    btnItalico.className = "btn-i-italico";
                    const refI = containerBotoes.querySelector(".btn-b-negrito")?.nextSibling || null;
                    containerBotoes.insertBefore(btnItalico, refI);
                }
                if (!containerBotoes.querySelector(".btn-bandeira-paragrafo")) {
                    btnBandeira.className = "btn-bandeira-paragrafo";
                    const ref = containerBotoes.querySelector(".btn-i-italico")?.nextSibling || null;
                    containerBotoes.insertBefore(btnBandeira, ref);
                }
            }

            const divEditorVisual = document.createElement("div");
            divEditorVisual.contentEditable = "true";
            divEditorVisual.className = "area-conteudo-visual";

            Object.assign(divEditorVisual.style, {
                flexGrow: "1",
                border: "none",
                outline: "none",
                resize: "none",
                fontSize: "1.1em",
                lineHeight: "1.6",
                textAlign: "justify",
                background: "transparent",
                minHeight: "200px",
                overflowY: "auto",
                whiteSpace: "pre-wrap",
                color: "inherit",
                fontFamily: "inherit",
                paddingRight: "30px",
                boxSizing: "border-box"
            });

            divEditorVisual.innerHTML = textarea.value;

            textarea.style.display = "none";
            textarea.parentNode.insertBefore(divEditorVisual, textarea);

            rolarParaBandeira(divEditorVisual);

            function sincronizarTextarea() {
                textarea.value = divEditorVisual.innerHTML;
                textarea.dispatchEvent(new Event("input", { bubbles: true }));
            }

            btnNegrito.addEventListener("mousedown", function(e) {
                e.preventDefault();
                document.execCommand("bold", false, null);
                sincronizarTextarea();
            });

            btnItalico.addEventListener("mousedown", function(e) {
                e.preventDefault();
                document.execCommand("italic", false, null);
                sincronizarTextarea();
            });

            btnBandeira.addEventListener("mousedown", function(e) {
                e.preventDefault();
                if (!divEditorVisual.contains(window.getSelection()?.anchorNode)) {
                    divEditorVisual.focus();
                }
                alternarBandeiraNoParagrafo(divEditorVisual);
                sincronizarTextarea();
                persistirPaginaNoStorage(pagina, divEditorVisual.innerHTML);
            });

            divEditorVisual.addEventListener("input", sincronizarTextarea);
        });
    }

    const observador = new MutationObserver(transformarEditorParaNegritoVisual);
    observador.observe(document.body, { childList: true, subtree: true });
    transformarEditorParaNegritoVisual();
});

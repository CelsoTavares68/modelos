  document.addEventListener("DOMContentLoaded", function() {
    const livro = document.getElementById("livro");
    const indiceUl = document.getElementById("indice");
    const btnNovaPagina = document.getElementById("btn-nova-pagina");
    const btnEsquerda = document.getElementById("btn-esquerda");
    const btnDireita = document.getElementById("btn-direita");
    
    // Captura o novo botão e o painel lateral para tablet/celular
    const btnMenuToggle = document.getElementById("btn-menu-toggle");
    const painelLateral = document.getElementById("painel-lateral");

    let relatoriosGuardados = [];
    try {
        const lido = JSON.parse(localStorage.getItem("diario_dados"));
        if (Array.isArray(lido)) relatoriosGuardados = lido.filter(r => r && typeof r === "object");
    } catch (e) { relatoriosGuardados = []; }

    // --- TEMA CLARO/ESCURO (botão flutuante, escolha guardada) ---
    function aplicarTema(tema, guardar) {
        const escuro = tema === "escuro";
        document.documentElement.classList.toggle("tema-escuro", escuro);
        const btn = document.getElementById("btn-tema");
        if (btn) btn.setAttribute("aria-pressed", escuro ? "true" : "false");
        if (guardar) { try { localStorage.setItem("diario_tema", escuro ? "escuro" : "claro"); } catch (e) {} }
    }
    aplicarTema(localStorage.getItem("diario_tema") === "escuro" ? "escuro" : "claro", false);
    const btnTema = document.getElementById("btn-tema");
    if (btnTema) btnTema.addEventListener("click", () => {
        aplicarTema(document.documentElement.classList.contains("tema-escuro") ? "claro" : "escuro", true);
    });

    // Escape para título/conteúdo não quebrarem a tela
    function escaparHtml(txt) {
        return String(txt == null ? "" : txt)
            .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }
    // No PDF o conteúdo é HTML formatado (negrito/itálico); tira só o perigoso
    function limparHtmlPdf(html) {
        const div = document.createElement("div");
        div.innerHTML = String(html == null ? "" : html);
        div.querySelectorAll("script,style,iframe,object,embed,link,meta").forEach(el => el.remove());
        div.querySelectorAll("*").forEach(el => {
            [...el.attributes].forEach(at => {
                if (/^on/i.test(at.name) || /javascript:/i.test(at.value)) el.removeAttribute(at.name);
            });
        });
        return div.innerHTML;
    }
    function guardarDados() {
        try {
            localStorage.setItem("diario_dados", JSON.stringify(relatoriosGuardados));
            return true;
        } catch (e) {
            alert("Não foi possível guardar: a memória do aparelho pode estar cheia. Faça um Backup e tente de novo.");
            return false;
        }
    }
    let paginaAtualIndex = 0;

    let novaPaginaTemporaria = {
        titulo: "",
        conteudo: "",
        data: "",
        hora: ""
    };

    // --- CONTROLE DE ABRIR / FECHAR O SUMÁRIO (TABLET E CELULAR) ---
    if (btnMenuToggle) {
        btnMenuToggle.addEventListener("click", function(e) {
            e.stopPropagation(); 
            painelLateral.classList.toggle("aberto");
        });
    }

    // Fecha o sumário se o usuário clicar em qualquer ponto fora dele
    document.addEventListener("click", function(e) {
        if (painelLateral && !painelLateral.contains(e.target) && e.target !== btnMenuToggle) {
            painelLateral.classList.remove("aberto");
        }
    });

    function obterDataHoraAtual() {
        const agora = new Date();
        return {
            data: `📅 ${agora.toLocaleDateString('pt-BR')}`,
            hora: `⏰ ${agora.toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}`
        };
    }

    function renderizarLivro() {
        livro.innerHTML = "";
        indiceUl.innerHTML = "";

        relatoriosGuardados.forEach((relatorio, idx) => {
            criarElementoPaginaEditor(relatorio, idx, false);
            criarItemInidice(relatorio.titulo, idx);
        });

        if (!novaPaginaTemporaria.data) {
            const tempo = obterDataHoraAtual();
            novaPaginaTemporaria.data = tempo.data;
            novaPaginaTemporaria.hora = tempo.hora;
        }
        criarElementoPaginaEditor(novaPaginaTemporaria, relatoriosGuardados.length, true);
        criarItemInidice("(Nova Página em Branco)", relatoriosGuardados.length);

        atualizarSetas();
    }

    function criarElementoPaginaEditor(dados, index, isNova) {
        const section = document.createElement("section");
        section.className = "page-editor";
        section.id = `pag-${index}`;

        section.innerHTML = `
            <div class="cabecalho-pagina">
                <div class="dados-titulo">
                    <input type="text" value="${escaparHtml(dados.titulo)}" placeholder="Digite o Título do Tema..." class="input-titulo" id="tit-${index}">
                    <div class="metadados">
                        <span>${escaparHtml(dados.data)}</span>
                        <span>${escaparHtml(dados.hora)}</span>
                    </div>
                </div>
                <div class="botoes-acoes">
                    ${!isNova ? `<button class="btn-share" id="share-${index}">📤 Enviar PDF</button>` : ''}
                    <button class="btn-sucesso" id="salvar-${index}">Guardar Alterações</button>
                </div>
            </div>
            <textarea placeholder="Continue escrevendo seu relatório extenso aqui..." class="area-conteudo" id="cont-${index}">${escaparHtml(dados.conteudo)}</textarea>
        `;

        livro.appendChild(section);

        // Evento para Guardar Alterações
        section.querySelector(`#salvar-${index}`).addEventListener("click", () => {
            const txtTitulo = section.querySelector(`#tit-${index}`).value.trim();
            const txtConteudo = section.querySelector(`#cont-${index}`).value.trim();

            if (!txtTitulo || !txtConteudo) {
                alert("Por favor, preencha o título e o conteúdo antes de guardar!");
                return;
            }

            if (isNova) {
                relatoriosGuardados.push({
                    titulo: txtTitulo,
                    conteudo: txtConteudo,
                    data: dados.data,
                    hora: dados.hora
                });
                novaPaginaTemporaria = { titulo: "", conteudo: "", data: "", hora: "" };
                if (!guardarDados()) return;
                renderizarLivro();
                alert("Nova página guardada com sucesso!");
                irParaPagina(relatoriosGuardados.length - 1); 
            } else {
                relatoriosGuardados[index].titulo = txtTitulo;
                relatoriosGuardados[index].conteudo = txtConteudo;
                if (!guardarDados()) return;
                renderizarLivro();
                alert("Alterações gravadas nesta página!");
                irParaPagina(index);
            }
        });

        // LÓGICA DE COMPARTILHAMENTO DE PDF
        if (!isNova) {
            section.querySelector(`#share-${index}`).addEventListener("click", () => {
                const txtTitulo = section.querySelector(`#tit-${index}`).value.trim() || "Diario_Pagina";
                const txtConteudo = section.querySelector(`#cont-${index}`).value;

                const templatePdf = document.createElement("div");
                templatePdf.style.padding = "40px";
                templatePdf.style.fontFamily = "Segoe UI, Arial, sans-serif";
                templatePdf.style.color = "#111111"; templatePdf.style.background = "#ffffff";
                
                templatePdf.innerHTML = `
                    <h1 style="font-size: 24px; border-bottom: 2px solid #0b3d91; padding-bottom: 12px; margin-bottom: 5px;">${escaparHtml(txtTitulo)}</h1>
                    <p style="font-size: 12px; color: #555555; margin-bottom: 30px;">${escaparHtml(dados.data)} | ${escaparHtml(dados.hora)}</p>
                    <div style="font-size: 14px; line-height: 1.8; text-align: justify; white-space: pre-wrap;">${limparHtmlPdf(txtConteudo)}</div>
                `;

                const configuracao = {
                    margin:       15,
                    filename:     `${txtTitulo.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`,
                    image:        { type: 'jpeg', quality: 0.98 },
                    html2canvas:  { scale: 2, useCORS: true },
                    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
                };

                html2pdf().set(configuracao).from(templatePdf).toPdf().output('blob').then((pdfBlob) => {
                    const nomeDoArquivo = `${txtTitulo.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`;
                    const ehDispositivoMovel = /Mobi|Android|iPhone|iPad|Macintosh/i.test(navigator.userAgent) && ('ontouchend' in document);

                    if (ehDispositivoMovel && navigator.canShare && navigator.canShare({ files: [new File([pdfBlob], nomeDoArquivo)] })) {
                        const arquivoPdf = new File([pdfBlob], nomeDoArquivo, { type: 'application/pdf' });
                        navigator.share({
                            files: [arquivoPdf],
                            title: txtTitulo,
                            text: `Compartilhando página do Diário: ${txtTitulo}`
                        }).catch((erro) => console.log('Compartilhamento cancelado:', erro));
                    } else {
                        const linkDownload = document.createElement('a');
                        linkDownload.href = URL.createObjectURL(pdfBlob);
                        linkDownload.download = nomeDoArquivo;
                        document.body.appendChild(linkDownload);
                        linkDownload.click();
                        document.body.removeChild(linkDownload);
                        
                        alert("PDF gerado com sucesso! O arquivo foi baixado para o seu notebook. Agora você pode anexá-lo no WhatsApp Web.");
                    }
                });
            });
        }
    }

    function criarItemInidice(titulo, index) {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = "#";
        a.innerText = index === relatoriosGuardados.length ? titulo : `Cap. ${index + 1}: ${titulo}`;
        a.addEventListener("click", (e) => {
            e.preventDefault();
            irParaPagina(index);
            if (painelLateral) painelLateral.classList.remove("aberto"); 
        });
        li.appendChild(a);
        indiceUl.appendChild(li);
    }

    // --- ALTERAÇÃO 1: ADICIONADO O PARÂMETRO 'suave' E O SALVAMENTO NO LOCALSTORAGE ---
    function irParaPagina(index, suave = true) {
        const paginas = document.querySelectorAll(".page-editor");
        if (index >= 0 && index < paginas.length) {
            paginaAtualIndex = index;
            
            // Guarda o índice da página atual na memória do navegador
            localStorage.setItem("diario_ultima_pagina", index);

            paginas[paginaAtualIndex].scrollIntoView({
                behavior: suave ? "smooth" : "instant",
                block: "nearest",
                inline: "start"
            });
            atualizarSetas();
        }
    }

    function atualizarSetas() {
        const total = document.querySelectorAll(".page-editor").length;
        btnEsquerda.style.display = paginaAtualIndex === 0 ? "none" : "block";
        btnDireita.style.display = paginaAtualIndex === total - 1 ? "none" : "block";
    }

    btnEsquerda.addEventListener("click", () => irParaPagina(paginaAtualIndex - 1));
    btnDireita.addEventListener("click", () => irParaPagina(paginaAtualIndex + 1));
    
    btnNovaPagina.addEventListener("click", () => {
        irParaPagina(relatoriosGuardados.length);
        if (painelLateral) painelLateral.classList.remove("aberto");
    });

    renderizarLivro();

    // --- ALTERAÇÃO 2: RECUPERA A ÚLTIMA PÁGINA ACESSADA AO ABRIR O APP ---
    const ultimaPaginaSalva = parseInt(localStorage.getItem("diario_ultima_pagina"), 10);
    const totalPaginas = document.querySelectorAll(".page-editor").length;

    if (!isNaN(ultimaPaginaSalva) && ultimaPaginaSalva >= 0 && ultimaPaginaSalva < totalPaginas) {
        // Abre direto (sem animação de deslize) na última página acessada
        irParaPagina(ultimaPaginaSalva, false);
    } else if (relatoriosGuardados.length > 0) {
        irParaPagina(0, false); 
    }

    // --- BACKUP EXPORTAR / IMPORTAR ---
    const btnBackup = document.getElementById("btn-backup");
    const btnImportar = document.getElementById("btn-importar");
    const arquivoBackup = document.getElementById("arquivo-backup");
    if (btnBackup) btnBackup.addEventListener("click", () => {
        const pacote = {
            app: "Meu Diário Livro",
            versao: "1.0",
            diario_dados: relatoriosGuardados,
            diario_ultima_pagina: localStorage.getItem("diario_ultima_pagina"),
            tema: localStorage.getItem("diario_tema") || "claro"
        };
        const blob = new Blob([JSON.stringify(pacote, null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "backup-diario.json";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    });
    if (btnImportar && arquivoBackup) {
        btnImportar.addEventListener("click", () => arquivoBackup.click());
        arquivoBackup.addEventListener("change", () => {
            const arquivo = arquivoBackup.files && arquivoBackup.files[0];
            arquivoBackup.value = "";
            if (!arquivo) return;
            const leitor = new FileReader();
            leitor.onload = () => {
                try {
                    const lido = JSON.parse(String(leitor.result));
                    const lista = Array.isArray(lido) ? lido : lido.diario_dados;
                    if (!Array.isArray(lista)) throw new Error("formato");
                    if (!confirm("Importar o backup vai substituir as páginas atuais pelos do arquivo. Continuar?")) return;
                    relatoriosGuardados = lista.filter(r => r && typeof r === "object");
                    if (!guardarDados()) return;
                    if (lido && (lido.tema === "escuro" || lido.tema === "claro")) aplicarTema(lido.tema, true);
                    novaPaginaTemporaria = { titulo: "", conteudo: "", data: "", hora: "" };
                    renderizarLivro();
                    irParaPagina(0, false);
                    alert("Backup importado com sucesso!");
                } catch (e) {
                    alert("Esse arquivo não é um backup válido do Diário.");
                }
            };
            leitor.readAsText(arquivo);
        });
    }

    // Service worker: abre offline e pode instalar (só no site http/https)
    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
        navigator.serviceWorker.register("sw.js").catch(() => {});
    }
});

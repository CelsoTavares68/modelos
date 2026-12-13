# Calculadora CDB

Calculadora de CDB em HTML, CSS e JavaScript, feita para registrar aportes
mensais com valores diferentes e acompanhar o saldo mês a mês. Funciona como
aplicativo instalável (PWA) quando publicada no GitHub Pages.

## Arquivos do projeto

| Arquivo | Para que serve |
| --- | --- |
| `index.html` | A página da calculadora (estrutura e textos). |
| `style.css` | O visual: cores, tamanhos e organização da tela. |
| `script.js` | Os cálculos, os aportes, o gráfico e o backup. |
| `manifest.json` | Nome, ícone e comportamento do aplicativo instalável. |
| `sw.js` | Service worker: guarda os arquivos para usar sem internet. |
| `icon-192.png` | Ícone do aplicativo (192 × 192). |
| `icon-512.png` | Ícone do aplicativo (512 × 512). |
| `icon-maskable-512.png` | Ícone adaptável para a tela inicial do Android. |
| `README.md` | Este passo a passo. |

## O que a calculadora faz

- Somente CDB (sem poupança).
- Aportes mensais com valores diferentes: mês, valor e observação opcional.
- Editar e excluir lançamentos.
- Taxa em **% do CDI** (com CDI editável) ou em **% ao ano**.
- Saldo líquido em destaque no topo e também no cartão **Saldo líquido** do
  resumo, junto de total investido, saldo bruto, rendimento, **IOF estimado**
  e IR regressivo estimado. O saldo líquido já desconta IOF e IR.
- IOF calculado por aporte: incide sobre o rendimento só nos primeiros
  29 dias (tabela regressiva de 96% no 1º dia até 3% no 29º); a partir de
  30 dias é zero. O IR incide sobre o rendimento já descontado o IOF.
  Como o lançamento é por mês, o aporte é considerado no dia 1º, então o
  IOF dos primeiros dias é uma estimativa.
- Rendimento de hoje **líquido** (já descontando IOF e IR) em destaque, com o
  bruto do dia como detalhe; estimativas por mês e por ano em valores brutos.
- Seção **Rendimento dia a dia**: últimos 30 dias (ou desde o primeiro
  aporte), do mais recente para o mais antigo, mostrando em cada dia o
  rendimento bruto, o desconto de IOF, o desconto de IR, o rendimento
  líquido e o saldo líquido ao fim do dia. Aporte novo não conta como
  rendimento. Quando a alíquota do IOF ou do IR cai, parte do imposto
  estimado volta para o saldo líquido, e o desconto daquele dia pode
  aparecer negativo.
- Gráfico e evolução mês a mês.
- Exportar e importar backup dos lançamentos.
- Os aportes ficam salvos no aparelho (`localStorage`).

## Como subir para o GitHub

1. Entre na sua conta do GitHub e crie um repositório novo, por exemplo
   `calculadora-cdb`. Pode deixar público.
2. Dentro do repositório, clique em **Add file → Upload files**.
3. Envie **todos os arquivos desta pasta** (`index.html`, `style.css`,
   `script.js`, `manifest.json`, `sw.js`, os três ícones e este `README.md`)
   para a **raiz** do repositório, sem colocar dentro de outra pasta.
   - Se você baixou o ZIP, descompacte primeiro e envie os arquivos de dentro.
   - Não envie o próprio arquivo `.zip` para o repositório.
4. Clique em **Commit changes** para salvar o envio.

## Como ativar o GitHub Pages

1. No repositório, abra **Settings** (Configurações).
2. No menu lateral, clique em **Pages**.
3. Em **Build and deployment → Source**, escolha **Deploy from a branch**.
4. Em **Branch**, escolha **main** e a pasta **/ (root)**.
5. Clique em **Save** e aguarde alguns instantes.

O endereço da calculadora fica assim:

```text
https://SEU-USUARIO.github.io/calculadora-cdb/
```

Troque `SEU-USUARIO` pelo seu nome de usuário do GitHub e
`calculadora-cdb` pelo nome do repositório, se você usar outro nome.

## Como abrir e instalar no tablet

1. Abra o endereço do GitHub Pages no **Chrome** do tablet.
2. Se aparecer o botão **Instalar aplicativo** na calculadora, toque nele.
3. Se não aparecer, toque nos **três pontinhos** do Chrome e escolha
   **Instalar aplicativo** ou **Adicionar à tela inicial**.
4. Depois de instalado, o ícone **Calculadora CDB** abre a calculadora como
   aplicativo. Depois da primeira abertura, ela também funciona sem internet.

> Abrir o `index.html` direto dos arquivos do tablet funciona para testar,
> mas **não instala** como aplicativo. Para instalar, use o endereço do
> GitHub Pages no Chrome.

## Onde ficam os aportes?

Os aportes e a taxa ficam guardados **no aparelho** (`localStorage` do
navegador/aplicativo instalado), **não no GitHub**. O GitHub guarda só os
arquivos do programa.

Por isso:

- Quem abrir o seu endereço começa com a calculadora vazia e guarda os
  próprios aportes no aparelho dela.
- Se você limpar os dados do Chrome, desinstalar o aplicativo ou trocar de
  aparelho, os lançamentos podem ser apagados.
- Use **Exportar backup** de vez em quando e guarde o arquivo gerado.
  Para recuperar, use **Importar backup**.

## Como atualizar depois

Edite os arquivos no GitHub (ou envie versões novas por **Upload files**) e
faça o commit. O GitHub Pages publica a versão nova automaticamente. Se o
tablet continuar mostrando a versão antiga, feche e reabra o aplicativo ou
recarregue a página no Chrome com internet.

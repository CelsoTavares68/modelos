# Gestão de Carteiras

Os mesmos aportes comparados dia a dia em quatro carteiras: CDB (líquido
de IOF e IR, como sempre), poupança, LCI e ações escolhidas por você,
com cotação automática pela internet guardada no aparelho.

## O que ela mostra

- **Saldo líquido em destaque**, já descontando IOF e IR estimados.
- Resumo com total investido, saldo bruto, rendimento, IOF estimado,
  IR estimado e saldo líquido.
- Rendimento por dia (líquido), por mês e por ano (brutos).
- **Rendimento dia a dia** dos últimos 30 dias: rendimento bruto do dia,
  desconto de IOF, desconto de IR, rendimento líquido do dia e saldo
  líquido ao fim do dia.
- Evolução mês a mês, com gráfico, agrupando os aportes pelo mês.
- Aportes com valores diferentes, lançados pela **data exata**, com
  observação opcional, edição e exclusão.
- Taxa em % do CDI ou % ao ano fixa. O CDI e a poupança são
  atualizados automaticamente pelas taxas do Banco Central (CDI,
  Selic e TR, séries SGS 4389/432/226, sem chave), com cache de 24
  horas no aparelho e botão “Atualizar taxas”. A poupança segue a
  regra: 0,5% ao mês + TR se a Selic estiver acima de 8,5% ao ano;
  70% da Selic mensalizada + TR se estiver em 8,5% ou menos. Editar
  o CDI ou a poupança na mão desliga o automático (interruptor
  “Taxas automáticas” no comparativo) até ligar de novo. As taxas
  atuais valem para o cálculo inteiro, como a taxa única de antes.
- **Simulação de aportes futuros** (6 meses a 5 anos), com saldo e
  rendimento líquido projetados, sem alterar os lançamentos reais.
- **Registro de resgates** com data exata, baixando primeiro os aportes
  mais antigos e mostrando IOF, IR e o líquido recebido.
- **Comparativo dia a dia** dos últimos 30 dias com o saldo das quatro
  carteiras lado a lado. Poupança pela taxa automática do Banco Central
  (editável na mão), LCI pelo percentual do CDI editável (começa em 90%),
  sem IR. Nas ações, cada aporte compra a ação escolhida no lançamento
  pelo fechamento do dia (quantidade fracionária, só para comparar);
  dividendos, IR e corretagem não entram na simulação.
- Backup exportável e importável, incluindo aportes, resgates, taxas,
  ações escolhidas, cotações guardadas e a simulação. Backups da antiga
  Calculadora CDB continuam importando.

## Data exata do aporte

Cada aporte é lançado com a data exata em que foi aplicado. O IOF
(primeiros 29 dias de cada aporte), o IR regressivo e o rendimento
dia a dia são calculados pelos dias reais desde essa data.

Aportes antigos, lançados só pelo mês, continuam funcionando: eles são
considerados no dia 1º daquele mês, até você editar o lançamento e
colocar a data exata. Backups antigos também podem ser importados.

## Simulação e resgates

A simulação parte dos aportes e resgates reais de hoje, soma um aporte
mensal futuro a partir do dia 1º do próximo mês e projeta o saldo
líquido em 6 meses, 1, 2, 3 e 5 anos, com a mesma taxa atual. O
rendimento líquido projetado é o saldo líquido projetado menos o total
aportado. Os aportes simulados nunca viram lançamentos reais.

Ao registrar um resgate, informe a data exata e o valor bruto retirado.
A calculadora baixa primeiro os aportes mais antigos, calcula o IOF e o
IR da parte resgatada e mostra quanto foi recebido líquido. O saldo
restante continua rendendo só sobre o que ficou. Não é permitido lançar
resgate maior que o saldo disponível naquela data.

## Arquivos

- `index.html` — a página da calculadora
- `style.css` — a aparência
- `script.js` — os cálculos e os lançamentos
- `manifest.json` — dados do aplicativo instalável
- `sw.js` — funcionamento sem internet depois da primeira abertura
- `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` — ícones
- `README.md` — este arquivo

## Publicar no GitHub Pages

1. Crie um repositório no GitHub, por exemplo `calculadora-cdb`.
2. Clique em **Add file → Upload files** e envie todos os arquivos
   descompactados para a raiz do repositório. Não envie o arquivo ZIP.
3. Clique em **Commit changes**.
4. Vá em **Settings → Pages**.
5. Em **Source**, escolha **Deploy from a branch**; em **Branch**,
   escolha **main** e **/ (root)**; clique em **Save**.
6. Abra `https://SEU-USUARIO.github.io/calculadora-cdb/` no Chrome do
   tablet e use **Instalar aplicativo** ou os três pontinhos do Chrome
   → **Instalar aplicativo/Adicionar à tela inicial**.

Abrir o `index.html` direto dos arquivos do tablet não instala o
aplicativo; a instalação é pelo endereço do GitHub Pages no Chrome.

## Onde ficam os aportes

Os aportes ficam guardados no aparelho (`localStorage`), no navegador
ou no aplicativo instalado — eles não são enviados para o GitHub.
Por isso, use **Exportar backup** de vez em quando e guarde o arquivo:
ele serve para recuperar os lançamentos se trocar de aparelho ou limpar
o navegador.

## Atualizar

Envie os arquivos alterados por **Add file → Upload files**, confirme a
substituição e faça o commit. Depois abra o endereço do GitHub Pages no
Chrome do tablet com internet e recarregue; se o aplicativo instalado
mostrar a versão antiga, feche e reabra. Os aportes salvos no aparelho
não são apagados na atualização.

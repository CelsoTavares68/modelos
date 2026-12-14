# Pinball Azul 🎱

Jogo de pinball feito em **HTML, CSS e JavaScript** (canvas + física própria, sem bibliotecas),
inspirado em um desenho técnico clássico de mesa simétrica: canal de lançamento à direita,
lanes com setas no topo, alvos retangulares no centro, seis bumpers circulares, slingshots
triangulares, círculo central especial e flippers embaixo.
Cores no padrão azul, branco, preto e cinza.

## Como jogar

As instruções aparecem no quadro sobre a mesa, antes do lançamento e no fim de jogo.
No PC/notebook a mesa fica maior, aproveitando a altura da tela, com o placar ao lado
e **controle só pelas setas do teclado** (sem botões na tela); no tablet/celular o
tamanho e os botões de toque continuam os mesmos.

- **No PC — só setas:** segure **↓** e solte para lançar (quanto mais segurar, mais
  força); **←** e **→** são os flippers.
- **No tablet/celular:** segure o botão **LANÇAR** e solte para lançar; toque nos
  botões ◀ ▶ ou nas laterais da mesa para os flippers. Com teclado também valem
  **Espaço**/**↓** para lançar e **←**/**→** (ou **Z**/**/**) para os flippers.
- **Pontos:** bumpers, alvos, lanes e setas pontuam; o círculo central com ★ vale 1.000.
  Acenda todos os alvos e lanes para ganhar o bônus de 5.000.
- São **5 bolas** por partida. O recorde fica salvo no aparelho.
- A cada **1.000 pontos** toca uma musiquinha; a cada **10.000 pontos** você
  ganha uma **bolinha extra** (com aviso na mesa e fanfarra). O botão **Som**
  silencia também as musiquinhas.
- Botões **Reiniciar** e **Som** (liga/desliga) no topo.

## Arquivos

- `index.html` — página do jogo
- `style.css` — visual
- `script.js` — física, desenho da mesa e controles
- `manifest.json` + ícones — permite instalar como aplicativo
- `sw.js` — funcionamento offline após a primeira abertura

## Publicar no GitHub Pages

1. Crie uma pasta no repositório (ex.: `pinball`) e envie todos os arquivos desta pasta.
2. Ative o GitHub Pages nas configurações do repositório, se ainda não estiver ativo.
3. Abra o endereço publicado no tablet ou notebook. Na primeira abertura ele guarda os
   arquivos no aparelho e depois funciona até sem internet.

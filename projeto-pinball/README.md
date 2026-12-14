# Pinball Azul 🎱

Jogo de pinball feito em **HTML, CSS e JavaScript** (canvas + física própria, sem bibliotecas),
inspirado em um desenho técnico clássico de mesa simétrica: canal de lançamento à direita,
lanes com setas no topo, alvos retangulares no centro, seis bumpers circulares, slingshots
triangulares, círculo central especial e flippers embaixo.
Cores no padrão azul, branco, preto e cinza.

## Como jogar

- **Lançar:** segure **Espaço** (ou **↓**, ou o botão **LANÇAR**) e solte — quanto mais segurar, mais força.
- **Flippers:** **←** e **→** (ou **Z** e **/**). No tablet/celular, toque nos botões ◀ ▶ ou nas laterais da mesa.
- **Pontos:** bumpers, alvos, lanes e setas pontuam; o círculo central com ★ vale 1.000.
  Acenda todos os alvos e lanes para ganhar o bônus de 5.000.
- São **3 bolas** por partida. O recorde fica salvo no aparelho.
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

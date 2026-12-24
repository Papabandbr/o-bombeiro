# O Bombeiro

Jogo de aventura em pixel art, com visão de cima, no estilo dos clássicos de 8 e 16 bits. Você começa como recruta do Corpo de Bombeiros, passa pelo treinamento, atende às ocorrências da cidade e sobe de patente.

É um jogo educativo, com mensagem cristã, feito para crianças e para a família. Roda no navegador, no computador e no celular, sem instalar nada.

**Um jogo Papa Band BR.**

## Como jogar

**[Jogar agora no navegador](https://papabandbr.github.io/o-bombeiro/)**

### No computador, sem internet

1. Baixe o projeto em **Code → Download ZIP**.
2. Clique no ZIP com o botão direito e escolha **Extrair Tudo...** Sem extrair, o jogo não abre.
3. Abra a pasta extraída e clique duas vezes em `index.html`.

### Instalar no celular (opcional)

O jogo funciona direto pelo link, sem instalar. Quem quiser pode pôr o ícone na tela inicial e jogar também sem internet:

- **Android (Chrome):** abra o link, toque no menu **⋮** e em **Adicionar à tela inicial** ou **Instalar app**.
- **iPhone (Safari):** abra o link, toque em **Compartilhar** e em **Adicionar à Tela de Início**.

Depois, abra o jogo pelo ícone uma vez ainda com internet e espere a tela inicial aparecer. O jogo fica guardado no aparelho e se atualiza sozinho quando houver internet.

### Controles

| Ação | Teclado | Celular |
| --- | --- | --- |
| Andar | Setas ou W A S D | Direcional |
| A (falar, usar, confirmar) | Espaço, Z ou J | Botão A |
| B (item, voltar) | X, K ou Backspace | Botão B |
| START (menu) | Enter, Esc ou P | Botão START |

### Salvar

Rezar o terço, no menu, salva o jogo. Durante o treinamento e as missões, em geral, rezar não salva. São três espaços de jogo, guardados no próprio navegador: limpar os dados do site apaga os jogos salvos.

## Tecnologia

JavaScript puro e Canvas 2D, sem bibliotecas e sem etapa de compilação. Os gráficos são desenhados quase todos por código, e as músicas e os efeitos são sintetizados na hora com a Web Audio API.

```
index.html         página de entrada (abre public/index.html)
sw.js              guarda o jogo no aparelho, para jogar sem internet
public/            a página do jogo
src/
  engine/          motor: cenas, sistemas (fogo, jato, áudio, save...) e interface
  characters/      o bombeiro e os outros personagens
  dialogues/       falas e textos
  maps/            as fases e o quartel
  data/            itens, missões, músicas, cenários e constantes
assets/            imagens e sons gravados
```

## Licença

Copyright © 2026 Papa Band BR. Todos os direitos reservados. Veja [LICENSE](LICENSE).

// HUD: item equipado no botão B, no canto de cima à direita (só aparece com item).
// Ao equipar, o quadro pisca em branco; durante o golpe, o botão "B" aparece apertado.

// Botãozinho vermelho com "B", usado no HUD e na grade do menu
const BOTAO_B_SPRITE = (function () {
  const linhas = [
    '.KKKKK.',
    'KwWWRRK',
    'KRWRWrK',
    'KRWWRrK',
    'KRWRWrK',
    'KrWWrrK',
    '.KKKKK.',
  ];
  const pal = { K: PAL.contorno, R: '#c83028', r: '#8c1c18', w: '#f06050', W: '#f8f8f8' };
  return {
    solto: makeSprite(linhas, pal),
    apertado: makeSprite(linhas, { ...pal, R: '#8c1c18', w: '#8c1c18', r: '#6a1410', W: '#d8d8e0' }),
  };
}());

const ItemB = (function () {
  const ICONES = { machado: SPRITES_MACHADO.mini, fita: SPRITES_FITA.mini };
  const ALTURA = 13; // igual ao medidor, para ficarem alinhados
  const GAP = 2;
  const Y = 5;

  let t = 0;
  let equipadoAntes = null;
  let brilho = 0;

  function atualizar(dt, equip) {
    t += dt;
    if (equip.itemB !== equipadoAntes) {
      equipadoAntes = equip.itemB;
      brilho = equip.itemB ? 0.36 : 0;
    }
    brilho = Math.max(0, brilho - dt);
  }

  function desenhar(ctx, equip, usando) {
    const icone = equip.itemB === 'machado' && equip.machadoMagico ? SPRITES_MACHADO_MAGICO.mini : ICONES[equip.itemB];
    if (!icone) return;

    const botao = usando ? BOTAO_B_SPRITE.apertado : BOTAO_B_SPRITE.solto;
    const w = botao.width + GAP + icone.width;
    const x = WORLD_W - 5 - w;
    molduraHud(ctx, x, Y, w, ALTURA);

    ctx.drawImage(botao, x, Y + Math.floor((ALTURA - botao.height) / 2) + (usando ? 1 : 0));
    ctx.drawImage(icone, x + botao.width + GAP, Y + Math.floor((ALTURA - icone.height) / 2));

    if (brilho > 0 && Math.floor(brilho * 22) % 2 === 0) {
      ctx.globalAlpha = 0.7;
      rect(ctx, x - 1, Y - 1, w + 2, ALTURA + 2, '#ffffff');
      ctx.globalAlpha = 1;
    }
  }

  return { atualizar, desenhar };
}());

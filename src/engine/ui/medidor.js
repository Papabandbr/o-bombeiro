// HUD: medidor de carga do extintor equipado (água ou pó), no canto da tela.
// Cada agente tem seu próprio tanque; o medidor mostra o do agente em uso e pisca
// quando está quase vazio. Ao reabastecer no hidrante, um brilho corre pela barra.

// Fundo translúcido com contorno, comum às peças do HUD
function molduraHud(ctx, x, y, w, h) {
  rect(ctx, x - 2, y - 2, w + 4, h + 4, 'rgba(8,10,24,0.55)');
  rect(ctx, x - 2, y - 2, w + 4, 1, PAL.contorno);
  rect(ctx, x - 2, y + h + 1, w + 4, 1, PAL.contorno);
  rect(ctx, x - 2, y - 2, 1, h + 4, PAL.contorno);
  rect(ctx, x + w + 1, y - 2, 1, h + 4, PAL.contorno);
}

const Medidor = (function () {
  const POS = { x: 5, y: 5 };
  const SEGMENTOS = 10;
  const SEG_W = 3;
  const SEG_GAP = 1;
  const SEG_H = 7;
  const ICONE_GAP = 3;

  const PALETA_ICONE = { K: PAL.contorno, R: '#e02818', r: '#901010', w: '#f89888', G: '#c8c8d0', g: '#707080' };

  const ICONE = makeSprite([
    '.KKK.',
    '.KgK.',
    'KRRRK',
    'KwRrK',
    'KwRrK',
    'KRRrK',
    'KRRrK',
    'KRRrK',
    '.KKK.',
  ], PALETA_ICONE);

  const CORES = {
    agua: { cheio: AGUA.media, claro: AGUA.clara, fundo: '#1c2c50' },
    po: { cheio: PO.medio, claro: PO.claro, fundo: '#403824' },
  };

  const LARGURA_BARRA = SEGMENTOS * SEG_W + (SEGMENTOS - 1) * SEG_GAP;
  const LARGURA_TOTAL = ICONE.width + ICONE_GAP + LARGURA_BARRA;
  const ALTURA_TOTAL = Math.max(ICONE.height, SEG_H) + 4;

  let t = 0;

  function atualizar(dt) {
    t += dt;
  }

  function desenharSegmento(ctx, x, y, cor, preenchido) {
    rect(ctx, x, y, SEG_W, SEG_H, cor.fundo);
    if (!preenchido) return;
    rect(ctx, x, y + 1, SEG_W, SEG_H - 1, cor.cheio);
    rect(ctx, x, y, SEG_W, 1, cor.claro);
  }

  function desenhar(ctx, carga, agente, reabastecendo) {
    const cor = CORES[agente];
    const nivel = clamp(carga[agente] / EXTINTOR_CAPACIDADE_S, 0, 1);
    const cheios = Math.round(nivel * SEGMENTOS);
    const critico = nivel <= 0.2 && !reabastecendo;
    const piscaApagado = critico && Math.floor(t * 4) % 2 === 0;

    molduraHud(ctx, POS.x, POS.y, LARGURA_TOTAL, ALTURA_TOTAL);

    const iy = POS.y + Math.floor((ALTURA_TOTAL - ICONE.height) / 2);
    ctx.drawImage(ICONE, POS.x, iy);

    const bx = POS.x + ICONE.width + ICONE_GAP;
    const by = POS.y + Math.floor((ALTURA_TOTAL - SEG_H) / 2);

    for (let i = 0; i < SEGMENTOS; i++) {
      const x = bx + i * (SEG_W + SEG_GAP);
      desenharSegmento(ctx, x, by, cor, i < cheios && !piscaApagado);
    }

    if (reabastecendo) {
      const varre = Math.floor((t * 20) % SEGMENTOS);
      rect(ctx, bx + varre * (SEG_W + SEG_GAP), by, SEG_W, SEG_H, '#ffffff');
    }
  }

  return { atualizar, desenhar };
}());

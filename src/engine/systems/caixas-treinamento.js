// Quest 1 do soldado: as caixas de treinamento que chegaram no escritório do sargento e
// precisam ir para a área de treinamento. São caixas de papelão, uma por vez nos braços: com
// "A" ou "B" na frente de uma, o herói a ergue acima da cabeça (e anda um pouco mais devagar,
// CAIXA_TREINO_VELOCIDADE); "A" ou "B" de novo a põe no chão à frente, em qualquer sala. A
// caixa vai junto nas trocas de sala. As regras da quest (quando as caixas aparecem, a
// conclusão) ficam em engine/scenes/fase.js ("Quest 1: as caixas de treinamento").
//
// Cada caixa guardada no equipamento é { mapa, x, y } (o meio da base, no mapa de nome
// "mapa") ou { mapa: null } enquanto está nos braços do herói.

// quanto da velocidade normal o herói mantém carregando uma caixa (1 = normal)
const CAIXA_TREINO_VELOCIDADE = 0.4;

const CAIXAS_TREINO = {
  origem: 'quartel-escritorio', // onde as caixas aparecem, depois da fala do sargento
  destino: 'quartel-treinamento', // onde elas devem ficar (em qualquer lugar)
  // onde cada uma aparece no escritório (o meio da base), empilhadas no canto da direita
  inicio: [
    { x: 160, y: 150 },
    { x: 182, y: 150 },
    { x: 171, y: 168 },
  ],
};

const SPRITE_CAIXA_TREINO = (function () {
  const W = 18;
  const H = 17;
  const COR = {
    K: '#101018',
    tampo: '#e0b070',
    tampoClaro: '#f0c888',
    tampoEsc: '#c8965a',
    frente: '#c08a50',
    frenteEsc: '#9a6a38',
    frenteClara: '#d8a468',
    fita: '#f0e2b8',
    fitaEsc: '#c8b488',
    etiqueta: '#f8f8f0',
    etiquetaEsc: '#c8c8c0',
    vermelho: '#e02818',
  };
  const img = makeCanvas(W, H, (ctx) => {
    const r = (x, y, w, h, cor) => rect(ctx, x, y, w, h, cor);
    const p = (x, y, cor) => px(ctx, x, y, cor);
    // silhueta
    r(1, 0, 16, 17, COR.K);
    r(0, 1, 18, 15, COR.K);
    // tampo, visto de cima: as duas abas fechadas e a fita adesiva no meio
    r(1, 1, 16, 5, COR.tampo);
    r(1, 1, 16, 1, COR.tampoClaro);
    r(1, 5, 16, 1, COR.tampoEsc);
    r(1, 3, 16, 1, COR.tampoEsc); // a emenda das abas
    r(7, 1, 4, 5, COR.fita);
    r(7, 1, 4, 1, '#fff8e0');
    r(10, 2, 1, 4, COR.fitaEsc);
    // a quina entre o tampo e a frente
    r(1, 6, 16, 1, COR.K);
    // frente da caixa
    r(1, 7, 16, 9, COR.frente);
    r(1, 7, 16, 1, COR.frenteClara);
    r(1, 7, 1, 9, COR.frenteClara);
    r(16, 7, 1, 9, COR.frenteEsc);
    r(1, 15, 16, 1, COR.frenteEsc);
    // a fita descendo pela frente
    r(7, 7, 4, 3, COR.fita);
    r(10, 7, 1, 3, COR.fitaEsc);
    r(7, 10, 4, 1, COR.fitaEsc);
    // etiqueta branca com a cruz vermelha (material de treinamento)
    r(3, 10, 6, 5, COR.etiqueta);
    r(3, 14, 6, 1, COR.etiquetaEsc);
    r(8, 10, 1, 5, COR.etiquetaEsc);
    r(5, 11, 2, 3, COR.vermelho);
    r(4, 12, 4, 1, COR.vermelho);
    // as setinhas de "este lado para cima"
    [[12, 11], [14, 11]].forEach(([x, y]) => {
      p(x, y, COR.K);
      r(x - 1, y + 1, 3, 1, COR.K);
      r(x, y + 2, 1, 2, COR.K);
    });
    // marquinhas do papelão
    [[3, 8], [14, 9], [5, 2], [14, 4]].forEach(([x, y]) => p(x, y, COR.tampoEsc));
  });
  return { W, H, img };
}());

// a caixa no chão: o que segura o herói (a base, para ele passar "atrás" dela)
function solidoCaixaTreino(c) {
  return { x: c.x - 8, y: c.y - 6, w: 16, h: 6 };
}

// o herói está de frente para a caixa no chão, perto o bastante para erguê-la
function caixaTreinoEmFrente(c, heroi) {
  const d = DIRS[heroi.dir];
  const fx = heroi.x + heroi.w / 2 + d.x * 8;
  const fy = heroi.y + heroi.h / 2 + d.y * 8;
  const s = solidoCaixaTreino(c);
  return pointInRect(fx, fy, { x: s.x - 2, y: s.y - 8, w: s.w + 4, h: s.h + 12 });
}

// onde a caixa vai parar se o herói a soltar agora: à frente dele
function pontoDeSoltarCaixa(heroi) {
  const d = DIRS[heroi.dir];
  const x = heroi.x + heroi.w / 2 + d.x * 16;
  let y = heroi.y + heroi.h;
  if (d.y > 0) y += 9;
  if (d.y < 0) y -= heroi.h + 2;
  return { x: Math.round(x), y: Math.round(y) };
}

function desenharCaixaTreinoChao(ctx, c) {
  const s = SPRITE_CAIXA_TREINO;
  fillEllipse(ctx, c.x, c.y - 1, 9, 2, 'rgba(16,24,16,0.35)');
  ctx.drawImage(s.img, Math.round(c.x - s.W / 2), Math.round(c.y - s.H));
}

// erguida acima da cabeça do herói (balança um pouco com o passo)
function desenharCaixaTreinoErguida(ctx, heroi) {
  const s = SPRITE_CAIXA_TREINO;
  const sp = posSpriteBombeiro(heroi);
  const passo = heroi.andando && Math.floor(heroi.animT * 8) % 2 ? 1 : 0;
  ctx.drawImage(s.img, Math.round(sp.x + 8 - s.W / 2), sp.y - s.H + 5 + passo);
}

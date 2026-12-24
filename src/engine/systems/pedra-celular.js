// O "celular de última geração" do treinamento: uma pedra grande com CELULAR escrito, no pátio
// (só para o recruta que perguntou do celular). Com "A" ou "B" na frente dela, o herói a ergue
// acima da cabeça e anda bem mais devagar (PEDRA_VELOCIDADE); "A" ou "B" de novo a põe no chão
// à frente. Posta em cima do X, do outro lado do pátio, ela fica guardada.
// As regras de quando ela aparece e das falas do sargento ficam em engine/scenes/fase.js
// ("pátio do treinamento").

// quanto da velocidade normal o herói mantém carregando a pedra (1 = normal; 0.35 = 35%)
const PEDRA_VELOCIDADE = 0.20;

const PEDRA_CELULAR = {
  inicio: { x: 92, y: 50 }, // o meio da base da pedra, onde ela começa (noroeste do pátio, longe do X)
  alvo: { x: 182, y: 116 }, // o meio do X, do outro lado (leste)
  ACERTO: 12, // a que distância do X a pedra posta no chão conta como guardada (e se encaixa nele)
};

const SPRITE_PEDRA = (function () {
  const W = 46;
  const H = 26;
  let img = null;
  // a pedra é desenhada só na primeira vez (a fonte precisa estar carregada)
  function criar() {
    return makeCanvas(W, H, (ctx) => {
      const cx = W / 2;
      const cy = H / 2 + 1;
      const rx = W / 2 - 1;
      const ry = H / 2 - 2;
      // contorno irregular: o raio varia um pouco em volta da pedra
      const dentro = (x, y) => {
        const u = (x + 0.5 - cx) / rx;
        const v = (y + 0.5 - cy) / ry;
        const ang = Math.atan2(v, u);
        const r = 1 - 0.06 * Math.sin(ang * 3 + 1) - 0.04 * Math.sin(ang * 5);
        return u * u + v * v <= r * r;
      };
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          if (!dentro(x, y)) continue;
          const borda = !dentro(x - 1, y) || !dentro(x + 1, y) || !dentro(x, y - 1) || !dentro(x, y + 1);
          if (borda) {
            px(ctx, x, y, PAL.contorno);
            continue;
          }
          // luz de cima à esquerda, com granulado
          const u = (x - cx) / rx;
          const v = (y - cy) / ry;
          const luz = -0.55 * u - 0.85 * v + (hash2(x, y) - 0.5) * 0.5;
          let cor = '#948c80';
          if (luz > 0.75) cor = '#e4e0d8';
          else if (luz > 0.3) cor = '#c0b8ac';
          else if (luz < -0.75) cor = '#5c554c';
          else if (luz < -0.3) cor = '#766e62';
          px(ctx, x, y, cor);
        }
      }
      // rachaduras e manchas de musgo
      [[8, 8], [9, 9], [10, 9], [36, 18], [37, 17], [38, 17]].forEach(([x, y]) => px(ctx, x, y, '#4c463e'));
      [[12, 19], [13, 19], [13, 20], [33, 6], [34, 6]].forEach(([x, y]) => px(ctx, x, y, '#6c8a48'));
      // CELULAR, entalhado numa face lisa da pedra: as letras escuras e um filete claro embaixo
      const texto = 'CELULAR';
      const tw = FONTE.medir(texto);
      const tx = Math.round((W - tw) / 2);
      const ty = Math.round(cy - 6);
      const fy = ty + 2; // o topo das letras (a fonte deixa 3px para os acentos)
      rect(ctx, tx - 2, fy, tw + 4, 8, '#cfc8bc');
      rect(ctx, tx - 1, fy - 1, tw + 2, 1, '#cfc8bc');
      rect(ctx, tx - 1, fy + 8, tw + 2, 1, '#a8a094');
      rect(ctx, tx - 2, fy + 7, tw + 4, 1, '#b8b0a4');
      FONTE.escrever(ctx, texto, tx, ty + 1, '#f0ece4', { sombra: null });
      FONTE.escrever(ctx, texto, tx, ty, '#2c2824', { sombra: null });
    });
  }
  return {
    W,
    H,
    get img() {
      if (!img) img = criar();
      return img;
    },
  };
}());

// a pedra no chão: o que segura o herói (só a parte de baixo, para ele passar "atrás" dela)
function solidoPedra(p) {
  return { x: p.x - 20, y: p.y - 8, w: 40, h: 8 };
}

// o herói está de frente para a pedra no chão, perto o bastante para erguê-la
function pedraEmFrente(p, heroi) {
  const d = DIRS[heroi.dir];
  const fx = heroi.x + heroi.w / 2 + d.x * 8;
  const fy = heroi.y + heroi.h / 2 + d.y * 8;
  const s = solidoPedra(p);
  return pointInRect(fx, fy, { x: s.x - 2, y: s.y - 6, w: s.w + 4, h: s.h + 10 });
}

// onde a pedra vai parar se o herói a soltar agora: à frente dele
function pontoDeSoltar(heroi) {
  const d = DIRS[heroi.dir];
  const x = heroi.x + heroi.w / 2 + d.x * 26;
  let y = heroi.y + heroi.h;
  if (d.y > 0) y += 12;
  if (d.y < 0) y -= heroi.h + 4;
  return { x: Math.round(x), y: Math.round(y) };
}

function desenharPedraChao(ctx, p) {
  const s = SPRITE_PEDRA;
  fillEllipse(ctx, p.x, p.y - 1, 21, 4, 'rgba(16,24,16,0.35)');
  ctx.drawImage(s.img, Math.round(p.x - s.W / 2), Math.round(p.y - s.H));
}

// erguida acima da cabeça do herói (balança um pouco com o passo)
function desenharPedraErguida(ctx, heroi) {
  const s = SPRITE_PEDRA;
  const sp = posSpriteBombeiro(heroi);
  const passo = heroi.andando && Math.floor(heroi.animT * 8) % 2 ? 1 : 0;
  ctx.drawImage(s.img, Math.round(sp.x + 8 - s.W / 2), sp.y - s.H + 6 + passo);
}

// o X pintado no chão, onde a pedra deve ser posta (pisca de leve)
function desenharAlvoPedra(ctx, alvo, t) {
  const cor = Math.floor(t * 2) % 2 ? '#e83828' : '#f86048';
  for (let i = -6; i <= 6; i++) {
    [[alvo.x + i, alvo.y + i], [alvo.x + i, alvo.y - i]].forEach(([x, y]) => {
      rect(ctx, x - 1, y - 1, 3, 3, PAL.contorno);
    });
  }
  for (let i = -6; i <= 6; i++) {
    rect(ctx, alvo.x + i, alvo.y + i, 1, 1, cor);
    rect(ctx, alvo.x + i, alvo.y - i, 1, 1, cor);
    rect(ctx, alvo.x + i + 1, alvo.y + i, 1, 1, cor);
    rect(ctx, alvo.x + i + 1, alvo.y - i, 1, 1, cor);
  }
}

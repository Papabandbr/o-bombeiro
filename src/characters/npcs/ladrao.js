// Ladrão preso (fase 2 - B): o ladrão de desenho animado, bem caricato. Gorro preto,
// máscara preta nos olhos com as pontas soltas, barba por fazer, cara de bravo mostrando os
// dentes, uniforme listrado de presidiário e as mãos algemadas na frente. De vez em quando
// ele se debate, tentando se soltar.

const LADRAO_PALETA = {
  K: '#101018', // contorno
  C: '#2a2a3a', // gorro
  c: '#4a4a64', // brilho do gorro
  k: '#3c3c50', // dobra do gorro
  S: '#e8b088', // pele
  s: '#b8805c', // sombra da pele
  b: '#8c6c5c', // barba por fazer
  M: '#1c1c26', // máscara
  W: '#f8f8f8', // branco dos olhos (e os dentes)
  E: '#101018', // pupilas
  P: '#f0f0e8', // listra clara do uniforme
  p: '#2c2c3c', // listra escura do uniforme
  A: '#c8ccd8', // algemas
  g: '#585868', // solado
};

const LADRAO_CORPO = [
  '.....KKKKKK.....',
  '...KKCCCCCCKK...',
  '..KCCcCCCCCCCK..',
  '..KCcCCCCCCCCK..',
  '..KkkkkkkkkkkK..',
  '..KSSSSSSSSSSK..',
  '.KMMMMMMMMMMMMK.',
  'KMMWEMMMMMMEWMMK',
  '.KMMMMMMMMMMMMK.',
  '..KsSbSSSSbSsK..',
  '...KsbKWWKbsK...',
  '.KPPPKbsSbKPPPK.',
  'KPPPPPKKKKPPPPPK',
  'KppppppppppppppK',
  'KPPPPPPPPPPPPPPK',
  'KppKppppppppKppK',
  'KPPKPPPPPPPPKPPK',
  '.KKKpSSAASSpKKK.',
  '..KPPKAAAAKPPK..',
  '..KppppppppppK..',
  '...KPPPKKPPPK...',
  '...KpppKKpppK...',
  '..KKgKK..KKgKK..',
  '..KKKKK..KKKKK..',
];

const SPRITES_LADRAO = {
  normal: makeSprite(LADRAO_CORPO, LADRAO_PALETA),
  // piscando: os olhos somem na máscara
  piscando: makeSprite(LADRAO_CORPO.map((l, y) => (y === 7 ? l.replace(/[WE]/g, 'M') : l)), LADRAO_PALETA),
};

const LADRAO_DEBATE_CICLO = 2.6; // segundos entre uma tentativa de se soltar e outra
const LADRAO_DEBATE_S = 0.36; // quanto dura cada tentativa

NPCS.ladrao = {
  ancora: { x: 8, y: 24 },
  solido: { ox: -5, oy: -6, w: 10, h: 6 },
  areaFala: { ox: -12, oy: -14, w: 24, h: 26 },
  desenhar(ctx, n) {
    fillEllipse(ctx, n.x, n.y - 1, 6, 2, COR_SOMBRA);
    const fase = n.t % LADRAO_DEBATE_CICLO;
    // se debatendo: sacode de um lado para o outro, 1 px
    const sacode = fase < LADRAO_DEBATE_S ? (Math.floor(fase * 22) % 2 ? 1 : -1) : 0;
    const pisca = (n.t % 3.4) > 3.26;
    ctx.drawImage(pisca ? SPRITES_LADRAO.piscando : SPRITES_LADRAO.normal,
      n.x - this.ancora.x + sacode, n.y - this.ancora.y);
  },
};

// Ladrão solto (fase 6): o mesmo ladrão, ainda sem as algemas, com as mãos livres e o saco
// do roubo nas costas. Correndo, ele alterna as pernas e quica; com medo (a luz apagada),
// fica parado tremendo, de olhos arregalados, com gotas de suor pulando da testa.
const LADRAO_SOLTO_TRONCO = [
  ...LADRAO_CORPO.slice(0, 11),
  '.KPPPKbsSbKPPPK.',
  'KPPPPPKKKKPPPPPK',
  'KppppppppppppppK',
  'KPPPPPPPPPPPPPPK',
  'KppKppppppppKppK',
  'KPPKPPPPPPPPKPPK',
  'KSSKppppppppKSSK',
  '.KKKPPPPPPPPKKK.',
  '..KCCCCCCCCCCK..',
];
const LADRAO_SOLTO_PERNAS = [
  ['...KCCCKKCCCK...', '...KCCCKKCCCK...', '..KKgKK..KKgKK..', '..KKKKK..KKKKK..'],
  ['..KCCCK..KCCCK..', '.KCCCK....KCCK..', '.KKgKK.....KgKK.', '.KKKKK.....KKKK.'],
  ['..KCCCK..KCCCK..', '..KCCK....KCCCK.', '.KKgK.....KKgKK.', '.KKKK.....KKKKK.'],
];
const LADRAO_SOLTO_PALETA = { ...LADRAO_PALETA, C: '#2a2a3a' };

const SPRITES_LADRAO_SOLTO = LADRAO_SOLTO_PERNAS.map((pernas) => makeSprite([...LADRAO_SOLTO_TRONCO, ...pernas], LADRAO_SOLTO_PALETA));
// arregalado: a máscara some em volta dos olhos (o branco cresce)
const SPRITE_LADRAO_MEDO = makeSprite([
  ...LADRAO_SOLTO_TRONCO.map((l, y) => (y === 6 ? '.KMWWMMMMMMWWMK.' : y === 7 ? 'KMWWEMMMMMMEWWMK' : y === 10 ? '...KsbKKKKbsK...' : l)),
  ...LADRAO_SOLTO_PERNAS[0],
], LADRAO_SOLTO_PALETA);

// o saco do roubo, de pano cinza amarrado, com o cifrão
const SPRITE_SACO_ROUBO = makeSprite([
  '...KK...',
  '..KggK..',
  '.KKKKKK.',
  'KwwwwwwK',
  'KwwKwwgK',
  'KwKKKwgK',
  'KwwKwwgK',
  'KwKKKwgK',
  'KwwKwwgK',
  '.KKKKKK.',
], { K: '#101018', w: '#c8c4bc', g: '#8c887e' });

NPCS.ladraoSolto = {
  ancora: { x: 8, y: 24 },
  areaFala: { ox: -12, oy: -14, w: 24, h: 26 },
  desenhar(ctx, n) {
    fillEllipse(ctx, n.x, n.y - 1, 6, 2, COR_SOMBRA);
    const x0 = n.x - this.ancora.x;
    const y0 = n.y - this.ancora.y;
    if (n.medo) {
      // tremendo de medo, 1 px para lá e para cá, bem rápido
      const treme = Math.floor(n.t * 30) % 2 ? 1 : 0;
      ctx.drawImage(SPRITE_SACO_ROUBO, x0 + 11 + treme, y0 + 10);
      ctx.drawImage(SPRITE_LADRAO_MEDO, x0 + treme, y0);
      // as gotas de suor, pulando da testa
      const ciclo = (n.t * 1.6) % 1;
      [[-2, 1], [17, -1]].forEach(([dx, lado], i) => {
        const k = (ciclo + i * 0.5) % 1;
        const gx = x0 + dx + Math.round(lado * k * 4);
        const gy = y0 + 3 - Math.round(Math.sin(k * Math.PI) * 4) + Math.round(k * 4);
        px(ctx, gx, gy, '#a8d8f8');
        px(ctx, gx, gy + 1, '#5898d8');
      });
      return;
    }
    const correndo = !!n.andar;
    const passo = correndo ? 1 + (Math.floor(n.t * 12) % 2) : 0;
    const quique = correndo ? Math.round(Math.abs(Math.sin(n.t * 12 * Math.PI / 2))) : 0;
    const virado = n.andar === 'left';
    ctx.drawImage(SPRITE_SACO_ROUBO, virado ? x0 + 11 : x0 - 3, y0 + 10 - quique);
    ctx.drawImage(SPRITES_LADRAO_SOLTO[passo], x0, y0 - quique);
  },
};

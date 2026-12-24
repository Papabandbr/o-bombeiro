// A equipe de apoio (fase 11): os soldados Fox, Charlie e Ômega, com a roupa de combate ao
// incêndio do herói (o mesmo molde), mas de capacete vermelho com o brasão dourado, e cada um
// com a sua pele, o seu cabelo e a sua feição:
// - Fox: ruivo, de pele clara, sardas e olhos verdes
// - Charlie: negro, de bigode
// - Ômega: moreno, de sobrancelhas grossas e barba cheia
//
// O NPC só desenha: quem manda em cada soldado (n.soldado: lugar, direção, jato) é o sistema
// da equipe, em engine/systems/equipe-apoio.js.

const SPRITES_SOLDADOS_APOIO = (function () {
  const CAPACETE = { H: '#d03028', h: '#7c1418', W: '#f89080', R: '#f8d030' };

  // troca linhas de um molde: { índice: linha }
  const trocar = (molde, linhas) => molde.map((l, i) => linhas[i] || l);

  const FEICOES = {
    fox: {
      paleta: {
        N: '#c04c18', S: '#fcd4b0', s: '#d89c78', V: '#208848', F: '#e09060', M: '#b84848',
      },
      frente: {
        6: '..KNssssssssNK..',
        7: '..KSSESSSSESSK..',
        8: '..KSSVSSSSVSSK..',
        9: '..KsFSFSSFSFsK..',
        10: '...KsSSMMSSsK...',
      },
      lado: {
        8: '..KNNSSSSVSSSK..',
        9: '..KNNSSSFSFSK...',
      },
    },
    charlie: {
      paleta: {
        N: '#18100c', S: '#8c5430', s: '#5c3418', M: '#70281c',
      },
      frente: {
        6: '..KNssssssssNK..',
        9: '..KsSNNNNNNSsK..',
        10: '...KsSSMMSSsK...',
      },
      lado: {
        9: '..KNNSSSSNNNK...',
        10: '...KNsSSSMsK....',
      },
    },
    omega: {
      paleta: {
        N: '#2c1c14', S: '#d09460', s: '#98623c', M: '#a84840',
      },
      frente: {
        6: '..KsNNNssNNNsK..',
        8: '..KNSESSSSESNK..',
        9: '..KNNNNMMNNNNK..',
        10: '...KNNNNNNNNK...',
      },
      lado: {
        6: '..KNNsssNNsK....',
        9: '..KNNNNNNNMK....',
        10: '...KNNNNNNK.....',
      },
    },
  };

  const passosFrente = [PERNAS_PARADO, PERNAS_PASSO_A, PERNAS_PARADO, PERNAS_PASSO_B];
  const passosLado = [PERNAS_LADO_PARADO, PERNAS_LADO_PASSO, PERNAS_LADO_PARADO, PERNAS_LADO_PASSO];
  return Object.fromEntries(Object.entries(FEICOES).map(([id, f]) => {
    const paleta = { ...BOMBEIRO_PALETA, ...CAPACETE, ...f.paleta };
    const montar = (cabeca, corpo, pernas) => makeSprite([...cabeca, ...corpo, ...pernas], paleta);
    const frente = trocar(CABECA_FRENTE, f.frente);
    const lado = trocar(CABECA_LADO, f.lado);
    const right = passosLado.map((p) => montar(lado, CORPO_LADO, p));
    return [id, {
      down: passosFrente.map((p) => montar(frente, CORPO_FRENTE, p)),
      up: passosFrente.map((p) => montar(CABECA_COSTAS, CORPO_FRENTE, p)),
      right,
      left: right.map(flipSprite),
    }];
  }));
}());

// sem "solido": andando pelas salas, eles não podem prender o herói num corredor estreito
// (parados na rua, quem ocupa o lugar é o sistema da equipe)
NPCS.soldadoApoio = {
  ancora: { x: 8, y: 24 },
  areaFala: { ox: -12, oy: -14, w: 24, h: 26 },
  desenhar(ctx, n) {
    const s = n.soldado;
    const x = Math.round(s.x) - this.ancora.x;
    const y = Math.round(s.y) - this.ancora.y;
    fillEllipse(ctx, x + 8, y + 23, 6, 2, COR_SOMBRA);
    const passo = s.andando ? Math.floor(s.animT * 8) % 4 : 0;
    ctx.drawImage(SPRITES_SOLDADOS_APOIO[s.id][s.dir][passo], x, y);
    const e = EXTINTOR_POS[s.dir];
    const d = DIRS[s.dir];
    const tranco = s.jogando && Math.floor(s.t * 30) % 2 ? 1 : 0;
    ctx.drawImage(SPRITES_BOMBEIRO.extintor[s.dir], x + e.x - d.x * tranco, y + e.y - d.y * tranco);
  },
};

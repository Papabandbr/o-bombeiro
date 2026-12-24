// Soldado do Quartel: a farda simples de serviço, toda laranja, com boné laranja e as
// faixas refletivas amarelas no peito e nos braços. Sem insígnias.
// Fica de plantão sentado atrás da mesa, na cadeira de escritório, como a recepcionista:
// a mesa cobre da cintura para baixo; de vez em quando ele pisca.

const SOLDADO_PALETA = {
  K: '#101018', // contorno
  O: '#f07818', // farda laranja
  o: '#b04810', // sombra da farda
  l: '#f8a858', // brilho da farda
  Y: '#f8d030', // faixa refletiva
  y: '#c89818', // sombra da faixa
  S: '#f8c090', // pele
  s: '#d08858', // sombra da pele
  E: '#101018', // olhos
  N: '#583018', // cabelo
  M: '#c04040', // boca
  G: '#a8a8b8', // fivela
};

const SOLDADO_CORPO = [
  '.....KKKKKK.....',
  '...KKOOOOOOKK...',
  '..KOllOOOOOOoK..',
  '..KOlOOOOOOOoK..',
  '.KOOOOOOOOOOooK.',
  'KooooooooooooooK',
  '..KNssssssssNK..',
  '..KSSESSSSESSK..',
  '..KSSESSSSESSK..',
  '..KsSSSSSSSSsK..',
  '...KsSSMMSSsK...',
  '.KOOOKsSSsKOOOK.',
  'KOlOOOKssKOOOOoK',
  'KOlOOOOKKOOOOOoK',
  'KYYYYYYYYYYYYYYK',
  'KyyyyyyyyyyyyyyK',
  'KOlKOOOOOOOOKOoK',
  'KOlKOOOOOOOOKOoK',
  'KSsKKKKGGKKKKsSK',
  '.KKKOOOOOOOOKKK.',
  '..KOOOOOOOOOOK..',
  '..KKKKKKKKKKKK..',
];

const SPRITES_SOLDADO = {
  normal: makeSprite(SOLDADO_CORPO, SOLDADO_PALETA),
  piscando: makeSprite(SOLDADO_CORPO.map((l, y) => (y === 7 ? l.replace(/E/g, 'S') : l)), SOLDADO_PALETA),
};

// x, y do NPC = ponto do chão logo abaixo do sprite (atrás da mesa, que o cobre da cintura para baixo)
NPCS.soldado = {
  ancora: { x: 8, y: 22 },
  solido: { ox: -10, oy: -10, w: 20, h: 10 },
  // área em que o herói, olhando para ele, consegue puxar conversa (inclui a frente da mesa)
  areaFala: { ox: -18, oy: -14, w: 36, h: 42 },
  desenhar(ctx, n) {
    const x = n.x - this.ancora.x;
    const y = n.y - this.ancora.y;
    ctx.drawImage(SPRITES_RECEPCIONISTA.cadeira, x - 1, y + 7);
    const piscando = (n.t % 3.2) < 0.14;
    ctx.drawImage(piscando ? SPRITES_SOLDADO.piscando : SPRITES_SOLDADO.normal, x, y);
  },
};

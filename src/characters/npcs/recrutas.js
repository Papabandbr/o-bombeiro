// Recrutas na fila do plantão (salão geral do quartel): candidatos de camisa branca e
// bermuda azul (a roupa de treinamento do herói), cada um com o seu cabelo e o seu tom de
// pele. O que está sendo atendido olha para a mesa; os de trás, para a esquerda.
// Com "falasDaFila", cada um ganha 2 das frases leves de FALAS_RECRUTAMENTO.fila, sorteadas a cada visita.
// No mapa: { tipo: 'recrutaFila', variante: 0, 1 ou 2, ordem: lugar na fila (0 = o da frente) }.
// Com o formulário em mãos, a fila anda (ver "fila do plantão" em engine/scenes/fase.js).

const RECRUTAS_VARIANTES = [
  // cabelo preto, pele escura
  { N: '#201818', L: '#483838', S: '#a06438', s: '#6c3c1c' },
  // loiro, pele clara
  { N: '#c89028', L: '#f8d870', S: '#f8d0a8', s: '#d09870' },
  // ruivo, pele morena clara
  { N: '#a83c14', L: '#e07030', S: '#e8b088', s: '#b8805c' },
];

// cada recruta com as 4 direções e os 4 passos de andar (o mesmo molde do herói recruta)
const SPRITES_RECRUTAS_FILA = RECRUTAS_VARIANTES.map((v) => {
  const paleta = { ...RECRUTA_PALETA, ...v };
  const montar = (cabeca, corpo, pernas) => makeSprite([...cabeca, ...corpo, ...pernas], paleta);
  const passosFrente = [RECRUTA_PERNAS_PARADO, RECRUTA_PERNAS_PASSO_A, RECRUTA_PERNAS_PARADO, RECRUTA_PERNAS_PASSO_B];
  const passosLado = [RECRUTA_PERNAS_LADO_PARADO, RECRUTA_PERNAS_LADO_PASSO, RECRUTA_PERNAS_LADO_PARADO,
    RECRUTA_PERNAS_LADO_PASSO];
  const right = passosLado.map((p) => montar(RECRUTA_CABECA_LADO, RECRUTA_CORPO_LADO, p));
  return {
    down: passosFrente.map((p) => montar(RECRUTA_CABECA_FRENTE, RECRUTA_CORPO_FRENTE, p)),
    up: passosFrente.map((p) => montar(RECRUTA_CABECA_COSTAS, RECRUTA_CORPO_FRENTE, p)),
    right,
    left: right.map(flipSprite),
  };
});

NPCS.recrutaFila = {
  ancora: { x: 8, y: 24 },
  solido: { ox: -5, oy: -6, w: 10, h: 6 },
  areaFala: { ox: -12, oy: -14, w: 24, h: 26 },
  desenhar(ctx, n) {
    fillEllipse(ctx, n.x, n.y - 1, 6, 2, COR_SOMBRA);
    const sprites = SPRITES_RECRUTAS_FILA[n.variante || 0];
    // andando (n.andar), vira para onde vai e mexe as pernas; parado, olha para n.olhar e,
    // de vez em quando, muda o peso de perna (sobe 1px por um instante)
    const dir = n.andar || n.olhar || 'left';
    const passo = n.andar ? Math.floor(n.t * 8) % 4 : 0;
    const mexe = !n.andar && (n.t % 4.3) < 0.25 ? 1 : 0;
    ctx.drawImage(sprites[dir][passo], n.x - this.ancora.x, n.y - this.ancora.y - mexe);
  },
};

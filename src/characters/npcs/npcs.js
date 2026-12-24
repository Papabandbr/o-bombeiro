// Registro dos NPCs: cada arquivo em characters/npcs/ acrescenta aqui o seu tipo,
// com a âncora do sprite, o bloco sólido, a área onde dá para conversar e o desenho.

const NPCS = {};

// Molde para quem fica em pé no salão, de frente para a sala (sprite 16x24, como o herói):
// sombra nos pés e uma piscadinha de vez em quando. linhaOlhos = linha de cima dos olhos,
// que vira pele quando ele pisca.
function criarNpcEmPe(corpo, paleta, linhaOlhos) {
  const piscando = corpo.map((linha, y) => (y === linhaOlhos ? linha.replace(/E/g, 'S') : linha));
  const sprites = { normal: makeSprite(corpo, paleta), piscando: makeSprite(piscando, paleta) };
  return {
    ancora: { x: 8, y: 24 },
    solido: { ox: -5, oy: -6, w: 10, h: 6 },
    areaFala: { ox: -12, oy: -14, w: 24, h: 26 },
    desenhar(ctx, n) {
      fillEllipse(ctx, n.x, n.y - 1, 6, 2, COR_SOMBRA);
      const pisca = (n.t % 3.2) < 0.14;
      // andando (n.andar, numa corrida), ele só quica de passo em passo
      const quique = n.andar ? Math.round(Math.abs(Math.sin(n.t * 14)) * 2) : 0;
      ctx.drawImage(pisca ? sprites.piscando : sprites.normal, n.x - this.ancora.x, n.y - this.ancora.y - quique);
    },
  };
}

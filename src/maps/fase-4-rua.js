// fase-4-rua — parte externa da fase 4, na Rua São Francisco de Assis: a calçada diante do
// muro de tela de arame de um galpão. No meio do muro há um portão, fechado com corrente e
// cadeado, que dá para estourar com o machado (três golpes); aberto, empurrando para cima
// no vão o herói entra no galpão (fase-4-galpao).
//
// Um poste caiu por cima do muro: a luminária ficou apoiada no alto da tela, os fios
// arrebentados encostam nela e o muro todo (o portão também) ficou energizado. Encostar
// nele, ou bater com o machado, é choque: antes, é preciso pedir pelo rádio o desligamento
// ao serviço de energia (que cita a Rua São Francisco de Assis). Onde o poste bateu, a
// fiação pegou fogo: dois focos de fogo elétrico (classe C), que só o pó químico apaga.
// Lá no fundo, o fogo sai por três janelas do galpão: o muro barra o jato reto, só o jato
// alto chega.
//
// Antes de entrar, o herói precisa interditar o portão: os cones ficam na calçada, em volta
// dele, e a fita tem que passar por todos. Sem isso, 2 segundos depois de ele entrar no
// galpão, um curioso entra atrás e é fim de jogo (ver fase-4-galpao.js).

const ENDERECO_FASE_4 = 'Rua São Francisco de Assis';

const FASE_4_RUA = (function () {
  const MURO = { topo: 40, base: 80 };
  const PORTAO = { x: 112, w: 32 }; // as folhas; os pilares ficam de fora, 6 px de cada lado
  const VAO = { x: PORTAO.x - 6, w: PORTAO.w + 12 }; // onde o muro não tem tela (portão e pilares)
  const pilares = [4, 36, 68, 100, 156, 188, 220, 252];
  const pePoste = { x: 180, y: 108 };
  // o poste caído afunda a travessa de cima do muro, onde a luminária ficou apoiada
  const AMASSADO = { x: 194, w: 44, fundo: 3 };
  const rasgo = { x: 207, y: 55, rx: 6, ry: 7 }; // a tela rasgada pela haste

  const T = TELA;
  const K = T.K;

  const afundado = (x) => {
    if (x < AMASSADO.x || x > AMASSADO.x + AMASSADO.w) return 0;
    return Math.round(AMASSADO.fundo * Math.sin((Math.PI * (x - AMASSADO.x)) / AMASSADO.w));
  };
  const noVao = (x) => x >= VAO.x && x < VAO.x + VAO.w;
  const noRasgo = (x, y) => ((x - rasgo.x) / rasgo.rx) ** 2 + ((y - rasgo.y) / rasgo.ry) ** 2 < 1;

  // ---------- o galpão, ao fundo ----------
  function pintarGalpao(ctx) {
    // a parede de chapa ondulada: os vincos verticais, de 4 em 4 px
    const vinco = ['#b8c0cc', '#8c96a4', '#6c7684', '#8c96a4'];
    for (let x = 0; x < WORLD_W; x++) rect(ctx, x, 4, 1, 24, vinco[x % 4]);
    // a calha, no alto
    rect(ctx, 0, 0, WORLD_W, 4, '#4c5462');
    rect(ctx, 0, 1, WORLD_W, 1, '#6c7684');
    rect(ctx, 0, 4, WORLD_W, 1, K);
    // janelas basculantes, lá no alto
    [16, 52, 192, 228].forEach((x) => {
      rect(ctx, x - 1, 7, 26, 7, K);
      rect(ctx, x, 8, 24, 5, '#90b8d0');
      rect(ctx, x, 8, 24, 1, '#c0e0f0');
      [8, 16].forEach((d) => rect(ctx, x + d, 8, 1, 5, K));
      px(ctx, x + 2, 9, '#e8f8ff');
    });
    // o portão de correr do galpão, entreaberto: no vão, o escuro lá de dentro
    const pg = { x: 92, w: 72 };
    rect(ctx, pg.x - 2, 5, pg.w + 4, 2, '#3c4450');
    rect(ctx, pg.x - 1, 7, pg.w + 2, 21, K);
    for (let y = 8; y < 28; y++) {
      rect(ctx, pg.x, y, pg.w, 1, y % 3 === 0 ? '#7c8694' : '#5c6676');
    }
    rect(ctx, 122, 8, 12, 20, '#14121a');
    rect(ctx, 121, 8, 1, 20, K);
    rect(ctx, 134, 8, 1, 20, '#9aa4b2');
    // faixa zebrada de advertência no pé do portão de correr
    for (let x = pg.x; x < pg.x + pg.w; x++) {
      if (x >= 121 && x <= 134) continue;
      rect(ctx, x, 26, 1, 2, Math.floor((x + 1) / 3) % 2 ? '#f8d030' : '#201c20');
    }
    // o rodapé de concreto da parede
    rect(ctx, 0, 28, WORLD_W, 1, K);
    rect(ctx, 0, 29, WORLD_W, 2, '#787480');
  }

  // ---------- o pátio de concreto, entre o galpão e o muro ----------
  function pintarPatio(ctx) {
    for (let y = 31; y < MURO.base; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const h = hash2(x * 7, y * 13);
        let cor = '#a8a49c';
        if (h > 0.9) cor = '#9a968e';
        else if (h < 0.05) cor = '#bcb8b0';
        px(ctx, x, y, cor);
      }
    }
    // as juntas de dilatação
    [32, 96, 160, 224].forEach((x) => rect(ctx, x, 31, 1, MURO.base - 31, '#8e8a84'));
    rect(ctx, 0, 56, WORLD_W, 1, '#8e8a84');
    // mancha de óleo e uns tufos de mato nas juntas
    fillEllipse(ctx, 60, 46, 9, 3, 'rgba(40,36,48,0.25)');
    fillEllipse(ctx, 63, 46, 4, 1, 'rgba(40,36,48,0.25)');
    [[33, 70], [97, 50], [159, 66], [225, 44], [12, 74], [244, 74]].forEach(([x, y]) => {
      px(ctx, x, y, PAL.gramaEsc);
      px(ctx, x - 1, y - 1, PAL.grama);
      px(ctx, x + 1, y - 2, PAL.gramaClara);
    });
  }

  // ---------- o muro de tela ----------
  function pintarTubo(ctx, x, y0, y1) {
    rect(ctx, x - 1, y0 - 1, 4, y1 - y0 + 1, K);
    rect(ctx, x, y0, 1, y1 - y0, T.tuboClaro);
    rect(ctx, x + 1, y0, 1, y1 - y0, T.tubo);
  }

  function pintarMuro(ctx) {
    // a mureta de concreto onde a tela é chumbada
    rect(ctx, 0, MURO.base - 5, WORLD_W, 5, '#a09c94');
    rect(ctx, 0, MURO.base - 5, WORLD_W, 1, '#c8c4bc');
    rect(ctx, 0, MURO.base - 6, WORLD_W, 1, K);
    rect(ctx, 0, MURO.base - 1, WORLD_W, 1, '#6c6872');
    // a sombra do muro na calçada
    rect(ctx, 0, MURO.base, WORLD_W, 2, PAL.sombra);

    for (let x = 0; x < WORLD_W; x++) {
      if (noVao(x)) continue;
      const d = afundado(x);
      // a tela, da travessa de cima até a mureta (com o rasgo onde a haste bateu)
      for (let y = MURO.topo + 4 + d; y < MURO.base - 6; y++) {
        if (noRasgo(x, y)) continue;
        const cor = corMalhaTela(x, y);
        if (cor) px(ctx, x, y, cor);
      }
      // a travessa de cima, afundada onde a luminária ficou apoiada
      px(ctx, x, MURO.topo + d, K);
      px(ctx, x, MURO.topo + 1 + d, T.tuboClaro);
      px(ctx, x, MURO.topo + 2 + d, T.tubo);
      px(ctx, x, MURO.topo + 3 + d, K);
      // o arame farpado, em duas fiadas
      [MURO.topo - 7, MURO.topo - 4].forEach((y, i) => {
        const yy = y + Math.round(d * 1.5);
        px(ctx, x, yy, i ? T.arameEsc : T.arame);
        if ((x + i * 3) % 6 === 0) {
          px(ctx, x - 1, yy - 1, T.arameEsc);
          px(ctx, x + 1, yy + 1, T.arameEsc);
          px(ctx, x + 1, yy - 1, T.arame);
          px(ctx, x - 1, yy + 1, T.arame);
        }
      });
    }

    // as pontas soltas da tela em volta do rasgo
    [[-6, -3, 1, -1], [-5, 3, -1, 1], [5, -4, 1, -1], [6, 2, 1, 1], [0, -7, 0, -1], [-1, 7, -1, 1]]
      .forEach(([ox, oy, dx, dy]) => {
        const x = rasgo.x + ox;
        const y = rasgo.y + oy;
        px(ctx, x, y, T.arame);
        px(ctx, x + dx, y + dy, T.arameEsc);
      });

    // os pilares de tubo, com o braço do arame farpado em cima
    pilares.forEach((x) => {
      const d = afundado(x);
      pintarTubo(ctx, x - 1, MURO.topo - 8 + d, MURO.base - 5);
      rect(ctx, x - 2, MURO.topo - 9 + d, 5, 1, K);
    });

    // os pilares do portão, mais grossos, com as dobradiças
    [VAO.x, PORTAO.x + PORTAO.w].forEach((x) => {
      rect(ctx, x, MURO.topo - 10, 6, MURO.base - MURO.topo + 10, K);
      rect(ctx, x + 1, MURO.topo - 9, 1, MURO.base - MURO.topo + 8, T.tuboClaro);
      rect(ctx, x + 2, MURO.topo - 9, 2, MURO.base - MURO.topo + 8, T.tubo);
      rect(ctx, x + 4, MURO.topo - 9, 1, MURO.base - MURO.topo + 8, T.tuboEsc);
      rect(ctx, x - 1, MURO.topo - 11, 8, 2, K);
      rect(ctx, x, MURO.topo - 11, 6, 1, T.tubo);
      const lado = x < PORTAO.x ? x + 5 : x;
      [MURO.topo + 6, MURO.base - 8].forEach((y) => rect(ctx, lado, y, 1, 3, '#3c4450'));
    });
    // a soleira do portão: o trilho de ferro no chão
    rect(ctx, PORTAO.x, MURO.base - 1, PORTAO.w, 1, '#3c4450');

    // placas de "perigo: alta tensão" presas na tela: o raio no losango amarelo
    [52, 172].forEach((x) => pintarPlacaAltaTensao(ctx, x, 56));
  }

  function pintarPlacaAltaTensao(ctx, cx, cy) {
    for (let i = 0; i <= 6; i++) {
      const w = i <= 3 ? i : 6 - i;
      rect(ctx, cx - w - 1, cy - 3 + i, w * 2 + 3, 1, K);
    }
    for (let i = 1; i <= 5; i++) {
      const w = i <= 3 ? i - 1 : 5 - i;
      rect(ctx, cx - w, cy - 3 + i, w * 2 + 1, 1, '#f8d030');
    }
    px(ctx, cx, cy - 1, '#c02818');
    px(ctx, cx - 1, cy, '#c02818');
    px(ctx, cx, cy, '#c02818');
    px(ctx, cx, cy + 1, '#c02818');
    // os arames que prendem a placa
    px(ctx, cx - 4, cy, T.arameEsc);
    px(ctx, cx + 4, cy, T.arameEsc);
  }

  // ---------- estragos da queda ----------
  // os fios arrebentados: um vem do próximo poste (fora da tela) e para na luminária; o
  // outro escorre pela tela até a calçada, onde enrosca
  function pintarFio(ctx, pontos) {
    for (let i = 0; i < pontos.length - 1; i++) {
      const [x0, y0] = pontos[i];
      const [x1, y1] = pontos[i + 1];
      const passos = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let s = 0; s <= passos; s++) {
        const x = Math.round(x0 + ((x1 - x0) * s) / passos);
        const y = Math.round(y0 + ((y1 - y0) * s) / passos);
        px(ctx, x, y, '#201c24');
        px(ctx, x, y + 1, '#484050');
      }
    }
  }

  function pintarEstragos(ctx) {
    pintarFio(ctx, [[256, 26], [244, 32], [232, 35], [222, 36]]);
    pintarFio(ctx, [[220, 38], [226, 46], [229, 58], [230, 70], [232, 80], [238, 86], [246, 88], [250, 85], [246, 83]]);
    // chamuscado na tela e na mureta, em volta de onde o poste encostou
    for (let y = MURO.topo; y < MURO.base + 4; y++) {
      for (let x = 196; x < 240; x++) {
        const dist = Math.hypot((x - 216) / 22, (y - 74) / 14);
        if (dist < 1 && hash2(x * 5, y * 11) > 0.35 + dist * 0.5) px(ctx, x, y, 'rgba(24,16,20,0.45)');
      }
    }
    // marcas de arco elétrico: pontinhos azulados derretidos na tela
    [[214, 44], [218, 47], [211, 49], [229, 60], [230, 71]].forEach(([x, y]) => {
      px(ctx, x, y, '#a8e0f8');
      px(ctx, x + 1, y, '#3868e0');
    });
  }

  return {
    nome: 'fase-4-rua',
    local: ENDERECO_FASE_4,
    grade: [
      'ssssssssssssssss',
      'ssssssssssssssss',
      'ssssssssssssssss',
      'ssssssssssssssss',
      'ssssssssssssssss',
      'ssssssssssssssss',
      'ssssssssssssssss',
      'cccccccccccccccc',
      'rrrrrrrrrrrrrrrr',
      'dddddddddddddddd',
      'bbbbbbbbbbbbbbbb',
      'ssssssssssssssss',
    ],
    tileset: TILESET_URBANO,
    // o galpão, o pátio e o muro: o herói fica do lado de cá
    solidos: [{ x: 0, y: 0, w: WORLD_W, h: MURO.base }],
    props: [
      { tipo: 'posteCaido', x: pePoste.x, y: pePoste.y },
      { tipo: 'poste', x: 28, y: 109 },
      { tipo: 'hidrante', x: 84, y: 106 },
      { tipo: 'arbusto', x: 242, y: 108 },
    ],
    // o portão de tela, preso com corrente e cadeado (x: meio dele; y: o pé do muro)
    portas: [{ x: PORTAO.x + PORTAO.w / 2, y: MURO.base, cor: 'portaoTela' }],
    // com o cadeado estourado, empurrando para cima no vão o herói entra no galpão
    passagens: [
      {
        area: { x: PORTAO.x + 4, y: MURO.base - 2, w: PORTAO.w - 8, h: 8 },
        dir: 'up',
        porta: 0,
        destino: { mapa: 'fase-4-galpao', x: 123, y: 168, dir: 'up' },
      },
    ],
    // cones da interdição em volta do portão, na ordem do traçado da fita: o lado do muro
    // fica aberto
    cones: [
      { x: PORTAO.x - 14, y: MURO.base + 6 },
      { x: PORTAO.x - 14, y: MURO.base + 28 },
      { x: PORTAO.x + PORTAO.w + 14, y: MURO.base + 28 },
      { x: PORTAO.x + PORTAO.w + 14, y: MURO.base + 6 },
    ],
    // o poste caído deixou o muro todo energizado, portão inclusive
    eletrificados: [{ x: 0, y: MURO.topo - 10, w: WORLD_W, h: MURO.base - MURO.topo + 10 }],
    enderecoRede: ENDERECO_FASE_4,
    // a fase tem 10 minutos, contados daqui: vencidos, tudo congela e é fim de jogo
    tempoLimite: { segundos: 600, fala: FALAS_FASE_4.demorou },
    // apagado o último foco da fase (aqui ou no galpão), vem o "MISSÃO CONCLUÍDA"
    concluiApagando: SALAS_FASE_4,
    // a fiação pegou fogo onde o poste bateu: fogo elétrico, só o pó químico apaga
    focos: [
      { x: 210, y: 85, eletrico: true, fuligem: 20 },
      { x: 229, y: 84, eletrico: true, tamanho: 0.85, fuligem: 18 },
      // o fogo saindo pelas janelas basculantes, lá no alto do galpão: o muro barra o jato
      // reto, só o jato alto (em arco, por cima do muro) chega
      { x: 64, y: 17, classe: 'A', telhado: true, tamanho: 0.65 },
      { x: 204, y: 17, classe: 'A', telhado: true, tamanho: 0.65 },
      { x: 240, y: 17, classe: 'A', telhado: true, tamanho: 0.65 },
    ],
    spawn: { x: 123, y: 180 },
    pintarFundo(ctx) {
      pintarGalpao(ctx);
      pintarPatio(ctx);
      pintarMuro(ctx);
      pintarEstragos(ctx);
      pintarBueiro(ctx, 64, 136);
      pintarSombraPosteCaido(ctx, pePoste.x, pePoste.y);
      pintarCalcadaQuebrada(ctx, pePoste.x, pePoste.y);
    },
  };
}());

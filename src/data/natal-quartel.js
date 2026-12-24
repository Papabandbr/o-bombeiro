// O quartel enfeitado para o Natal (depois da quest 2 do cabo, a das compras na loja Rondon).
//
// Concluída a quest e a 4ª missão de cabo, o quartel aparece com o que foi comprado
// (equip.quest2Compra): na recepção, a árvore (grande ou pequena, enfeitada com o que se
// comprou) e o presépio; em todas as salas do quartel (menos as do treinamento), os enfeites
// na parede: o festão no alto, as bolas penduradas, os laços, a estrela, os canudos e o
// pisca-pisca piscando sobre o friso vermelho. Os enfeites ficam até a 1ª missão de sargento ser
// concluída (aí o Natal passou, e eles são retirados); só entre a 4ª e a 5ª missão as falas do quartel mudam (FALAS_QUARTEL).
//
// main.js liga o módulo ao equipamento do jogo (Natal.ligar); a fase pergunta a ele o que
// pôr em cada sala (propsDaSala, pintarParede, desenharPisca). Nas salas enfeitadas toca o
// "Bate o Sino" (Natal.musica, pedida a cada quadro por main.js).

const Natal = (function () {
  let lerEquip = () => null;

  // o que foi comprado, se o quartel está enfeitado; senão null
  function compra() {
    const equip = lerEquip();
    if (!equip || equip.quest2 !== 'encerrada' || !Array.isArray(equip.quest2Compra)) return null;
    // de cabo, a partir da 4ª missão; promovido a sargento, até concluir a 1ª missão (o Natal passou)
    const p = Missoes.patente();
    if (p === 'recruta' || p === 'soldado' || (p === 'cabo' && Missoes.feitas().length < 4)) return null;
    if (p !== 'cabo' && (p !== 'sargento' || Missoes.feitas().length >= 1)) return null;
    return equip.quest2Compra;
  }

  // as falas natalinas: só entre a 4ª e a 5ª missão de cabo (depois, só os enfeites ficam)
  const falasNatalinas = () => !!compra() && Missoes.patente() === 'cabo' && Missoes.feitas().length === 4;

  // ---------- as salas ----------
  // portas: os vãos da parede de cima (o festão e o pisca-pisca pulam); estrela e canudos: o
  // centro de um trecho livre da parede (na recepção, a estrela vai na ponta da árvore)
  const SALAS = {
    'quartel-recepcao': { portas: [[132, 172]], estrela: null, canudos: 40 },
    'quartel-salao-geral': { portas: [[92, 132]], estrela: 32, canudos: 145 },
    'quartel-biblioteca': { portas: [], estrela: 30, canudos: 234 },
    'quartel-vestiario': { portas: [[108, 148]], estrela: 28, canudos: 56 },
    'quartel-escritorio': { portas: [], estrela: 128, canudos: 23 },
  };
  const X0 = 12;
  const X1 = WORLD_W - 12;
  const K = PAL.contorno;

  // os trechos de parede entre as portas
  function trechos(sala) {
    const lista = [];
    let x = X0;
    sala.portas.forEach(([a, b]) => {
      if (a > x) lista.push([x, a]);
      x = b;
    });
    if (x < X1) lista.push([x, X1]);
    return lista;
  }

  // ---------- os sprites ----------
  const ESTRELA = makeSprite([
    '.....K.....',
    '....KYK....',
    '...KYWYK...',
    'KKKKYWYKKKK',
    'KYYYYYYYYOK',
    '.KYYYYYYOK.',
    '..KYYYYOK..',
    '.KYYK.KYOK.',
    '.KYK...KOK.',
    '.KK.....KK.',
  ], { K, Y: '#f8d030', W: '#fff8c0', O: '#d09018' });

  const LACO = makeSprite([
    'KK...KK',
    'KRK.KrK',
    'KRRKRrK',
    'KRK.KRK',
    'KK.K.KK',
    '..KRK..',
    '..K.K..',
  ], { K, R: '#d82830', r: '#f86868' });

  const BENGALA = (function () {
    const linhas = ['.KKK.', 'KiiiK', 'KiKiK', 'KiKKK'];
    for (let i = 0; i < 7; i++) linhas.push('KiK..');
    linhas.push('.K...');
    return makeCanvas(5, linhas.length, (ctx) => {
      linhas.forEach((l, y) => {
        for (let x = 0; x < l.length; x++) {
          if (l[x] === 'K') px(ctx, x, y, K);
          else if (l[x] === 'i') px(ctx, x, y, (x + y) % 3 === 0 ? '#f8f8f8' : '#e02830');
        }
      });
    });
  }());
  const CANUDOS = makeCanvas(11, 13, (ctx) => {
    ctx.drawImage(BENGALA, 0, 1);
    ctx.drawImage(flipSprite(BENGALA), 6, 1);
    // o lacinho que prende os dois
    rect(ctx, 3, 5, 5, 3, K);
    rect(ctx, 4, 6, 3, 1, '#d82830');
  });

  const CORES_BOLAS = [['#d82828', '#901818'], ['#30a040', '#186828'], ['#f0c030', '#b08018'], ['#3878f0', '#1c48a8']];
  function bola(ctx, x, y, i) {
    const [c, s] = CORES_BOLAS[i % CORES_BOLAS.length];
    rect(ctx, x - 1, y, 3, 1, '#a8a8b8');
    rect(ctx, x - 2, y + 1, 5, 4, K);
    rect(ctx, x - 1, y + 1, 3, 4, K);
    rect(ctx, x - 1, y + 1, 3, 4, c);
    px(ctx, x - 1, y + 2, '#ffffff');
    px(ctx, x + 1, y + 4, s);
    rect(ctx, x - 1, y + 5, 3, 1, K);
  }

  // o presépio (o mesmo da vitrine da loja): estábulo, estrela, José, Maria e o Menino na manjedoura
  const PRESEPIO = makeSprite([
    '...........Y............',
    '..........YWY...........',
    '...........Y............',
    '......KKKKKKKKKKKK......',
    '....KKMMMMMMMMMMMMKK....',
    '..KKmmMMMMMMMMMMMMmmKK..',
    '.KmmmmmmmmmmmmmmmmmmmmK.',
    '.KKKKKKKKKKKKKKKKKKKKKK.',
    '..KdKnnnnnnnnnnnnnnnKdK.',
    '..KdKnhhnnnnnnnnnWWnKdK.',
    '..KdKnssnnnnnnnnWssWKdK.',
    '..KdKbbbbnnnnnnnuuuuKdK.',
    '..KdKbbbbnnnnnnnuuuuKdK.',
    '..KdKbbbbnnnnnnnuuuuKdK.',
    '..KdKbbbbnnWsWnnuuuuKdK.',
    '..KdKbbbbnYYYYYnuuuuKdK.',
    '..KdKbbbbnmYYYmnuuuuKdK.',
    '..KdKbbbbnmnnnmnuuuuKdK.',
    '.KKKKKKKKKKKKKKKKKKKKKK.',
    '.KggggggggggggggggggggK.',
    '.KKKKKKKKKKKKKKKKKKKKKK.',
  ], {
    K, Y: '#f8d030', W: '#f8f8f8', M: '#c07848', m: '#8a5030', d: '#6a3a1c', n: '#243058',
    h: '#5a3418', s: '#f0b890', b: '#8a5a30', u: '#3868d0', g: '#d8b048',
  });

  // a árvore da recepção, enfeitada com o que foi comprado: grande (1,80 m) ou pequena
  function criarArvore(grande, ids) {
    const tem = (id) => ids.includes(id);
    const meioMax = grande ? 15 : 11;
    const W = 2 * meioMax + 5;
    const alt = grande ? 50 : 38;
    const topo = 5;
    const H = alt - topo - 7;
    const faixa = H / 3;
    const cx = Math.floor(W / 2);
    const meio = (r) => {
      const camada = Math.min(2, Math.floor(r / faixa));
      const dentro = (r - camada * faixa) / faixa;
      return Math.round(1 + camada * (meioMax / 4) + dentro * (meioMax / 2));
    };
    const dentro = (x, y) => {
      const r = y - topo;
      return r >= 0 && r < H - 1 && Math.abs(x - cx) < meio(r);
    };
    return makeCanvas(W, alt, (ctx) => {
      // os galhos, em 3 camadas
      for (let r = 0; r < H; r++) {
        const m = meio(r);
        const ultima = Math.floor((r + 1) / faixa) > Math.min(2, Math.floor(r / faixa)) || r === H - 1;
        for (let x = cx - m; x <= cx + m; x++) {
          let cor;
          if (x === cx - m || x === cx + m || r === H - 1) cor = K;
          else if (ultima) cor = '#185a2c';
          else if (x < cx - m / 3) cor = '#48b050';
          else if (x > cx + m / 2) cor = '#1e6e34';
          else cor = '#2e8c40';
          px(ctx, x, topo + r, cor);
        }
      }
      px(ctx, cx, topo, K);
      // o festão: faixas douradas em diagonal, uma por camada
      if (tem('festao')) {
        for (let c = 0; c < 3; c++) {
          const y0 = topo + Math.round(faixa * c + faixa * 0.35);
          for (let x = 0; x < W; x++) {
            const y = y0 + Math.round((x - cx) * 0.35);
            if (dentro(x, y)) px(ctx, x, y, (x & 1) ? '#f8e070' : '#d0a020');
          }
        }
      }
      // o pisca-pisca: pontinhos coloridos espalhados
      if (tem('pisca')) {
        const cores = ['#f8f070', '#ff5050', '#60a8ff', '#70f080'];
        for (let y = topo + 2; y < topo + H; y += 3) {
          for (let x = 0; x < W; x++) {
            if ((x * 3 + y * 5) % 11 === 0 && dentro(x, y)) px(ctx, x, y, cores[(x + y) % cores.length]);
          }
        }
      }
      // as bolas
      if (tem('bolas')) {
        let i = 0;
        for (let y = topo + 4; y < topo + H - 2; y += 5) {
          for (let x = 0; x < W; x++) {
            if ((x + y * 2) % 7 === 0 && dentro(x - 1, y) && dentro(x + 1, y + 1)) {
              const [c] = CORES_BOLAS[i % CORES_BOLAS.length];
              rect(ctx, x, y, 2, 2, c);
              px(ctx, x, y, '#ffffff');
              i += 1;
            }
          }
        }
      }
      // os laços, nas pontas de cada camada
      if (tem('lacos')) {
        for (let c = 0; c < 3; c++) {
          const r = Math.min(H - 3, Math.round(faixa * (c + 1)) - 3);
          const m = meio(r);
          [cx - m + 1, cx + m - 3].forEach((x) => {
            rect(ctx, x, topo + r, 3, 2, '#d82830');
            px(ctx, x + 1, topo + r, '#901820');
            px(ctx, x + 1, topo + r + 2, '#d82830');
          });
        }
      }
      // os canudos: bengalinhas penduradas
      if (tem('canudos')) {
        const r = Math.round(faixa * 1.6);
        [cx - Math.round(meio(r) / 2), cx + Math.round(meio(r) / 2)].forEach((x) => {
          const y = topo + r;
          px(ctx, x, y, '#e02830');
          px(ctx, x + 1, y, '#f8f8f8');
          px(ctx, x + 1, y + 1, '#e02830');
          px(ctx, x, y + 1, '#f8f8f8');
          px(ctx, x, y + 2, '#e02830');
          px(ctx, x, y + 3, '#f8f8f8');
        });
      }
      // a ponta: a estrela, se foi comprada; senão, a pontinha verde
      if (tem('estrela')) {
        px(ctx, cx, 0, '#f8d030');
        rect(ctx, cx - 2, 2, 5, 1, '#f8d030');
        rect(ctx, cx - 1, 1, 3, 3, '#f8d030');
        px(ctx, cx, 2, '#fff8c0');
        px(ctx, cx - 1, 4, '#d09018');
        px(ctx, cx + 1, 4, '#d09018');
      } else {
        rect(ctx, cx, topo - 2, 1, 2, '#2e8c40');
        px(ctx, cx, topo - 3, K);
      }
      // tronco e vaso vermelho, com o friso dourado
      const yt = topo + H;
      rect(ctx, cx - 2, yt, 5, 2, K);
      rect(ctx, cx - 1, yt, 3, 2, '#7a4a24');
      const vw = grande ? 13 : 11;
      rect(ctx, cx - Math.floor(vw / 2), yt + 2, vw, 5, K);
      rect(ctx, cx - Math.floor(vw / 2) + 1, yt + 2, vw - 2, 4, '#c83028');
      rect(ctx, cx - Math.floor(vw / 2) + 1, yt + 2, vw - 2, 1, '#e85848');
      rect(ctx, cx - Math.floor(vw / 2) + 1, yt + 4, vw - 2, 1, '#f0c030');
    });
  }

  // registra (uma vez para cada combinação) o objeto da árvore em PROPS
  function tipoArvore(ids) {
    const grande = ids.includes('arvoreGrande');
    const enfeites = ['bolas', 'pisca', 'festao', 'lacos', 'canudos', 'estrela'].filter((id) => ids.includes(id));
    const tipo = `arvoreNatal${grande ? 'G' : 'P'}:${enfeites.join(',')}`;
    if (!PROPS[tipo]) {
      const sprite = criarArvore(grande, ids);
      PROPS[tipo] = {
        sprite,
        ancora: { x: Math.floor(sprite.width / 2), y: sprite.height - 1 },
        solido: { ox: -6, oy: -6, w: 13, h: 6 },
        sombra: { rx: 9, ry: 2 },
      };
    }
    return tipo;
  }

  PROPS.presepioNatal = {
    sprite: PRESEPIO,
    ancora: { x: 12, y: 20 },
    solido: { ox: -11, oy: -7, w: 22, h: 7 },
    sombra: { rx: 12, ry: 2 },
  };

  // os objetos de chão do Natal na sala: a árvore e o presépio, na recepção
  function propsDaSala(nome) {
    const ids = compra();
    if (!ids || nome !== 'quartel-recepcao') return [];
    const lista = [];
    if (ids.includes('arvoreGrande') || ids.includes('arvorePequena')) lista.push({ tipo: tipoArvore(ids), x: 205, y: 166 });
    if (ids.includes('presepio')) lista.push({ tipo: 'presepioNatal', x: 189, y: 112 });
    return lista;
  }

  // ---------- a parede ----------
  const ESCALOPE = 24; // largura de cada curva do festão
  const Y_FESTAO = 9;

  function curvas(sala) {
    const lista = [];
    trechos(sala).forEach(([a, b]) => {
      const n = Math.max(1, Math.round((b - a) / ESCALOPE));
      const w = (b - a) / n;
      for (let i = 0; i < n; i++) lista.push([Math.round(a + i * w), Math.round(a + (i + 1) * w)]);
    });
    return lista;
  }

  // o pisca-pisca: o fio sobre o friso vermelho e as lampadinhas (posição e cor)
  const Y_PISCA = 25;
  const CORES_PISCA = [['#ff4040', '#801818'], ['#f8e040', '#806818'], ['#40d050', '#185a20'], ['#4890ff', '#183878']];
  function lampadas(sala) {
    const lista = [];
    trechos(sala).forEach(([a, b]) => {
      for (let x = a + 3; x < b - 2; x += 7) lista.push({ x, y: Y_PISCA + 1 + (Math.floor((x - a) / 7) % 2), cor: lista.length % CORES_PISCA.length });
    });
    return lista;
  }

  // o que é pintado uma vez no fundo da sala
  function pintarParede(ctx, nome) {
    const ids = compra();
    const sala = SALAS[nome];
    if (!ids || !sala) return;
    const tem = (id) => ids.includes(id);
    const lista = curvas(sala);
    // o pisca-pisca apagado (o fio e as lâmpadas escuras; acesas, a cada quadro: desenharPisca)
    if (tem('pisca')) {
      trechos(sala).forEach(([a, b]) => {
        for (let x = a; x < b; x++) px(ctx, x, Y_PISCA + ((x - a) % 14 < 7 ? 0 : 1), '#1e4a26');
      });
      lampadas(sala).forEach((l) => {
        rect(ctx, l.x - 1, l.y, 3, 4, K);
        rect(ctx, l.x, l.y + 1, 1, 2, CORES_PISCA[l.cor][1]);
      });
    }
    // as bolas, penduradas no fundo de cada curva do festão (ou no teto, sem ele)
    if (tem('bolas')) {
      lista.forEach(([a, b], i) => {
        const x = Math.round((a + b) / 2);
        const fio = tem('festao') ? Y_FESTAO + 4 : Y_FESTAO - 1;
        const yb = Y_FESTAO + 7 + (i % 2) * 2;
        rect(ctx, x, fio, 1, yb - fio, '#888898');
        bola(ctx, x, yb, i);
      });
    }
    // o festão: a guirlanda dourada em curvas
    if (tem('festao')) {
      const tons = ['#fff0a0', '#f0c838', '#c89018'];
      lista.forEach(([a, b]) => {
        for (let x = a; x <= b; x++) {
          const y = Y_FESTAO + Math.round(4 * Math.sin((Math.PI * (x - a)) / (b - a)));
          const felpa = (x * 7) % 3;
          for (let dy = -1 - (felpa === 0 ? 1 : 0); dy <= 1 + (felpa === 2 ? 1 : 0); dy++) {
            px(ctx, x, y + dy, tons[dy < 0 ? 0 : dy === 0 ? 1 + (x & 1) : 2]);
          }
        }
      });
    }
    // os laços, nas emendas das curvas
    if (tem('lacos')) {
      const pontas = new Set();
      lista.forEach(([a, b]) => { pontas.add(a); pontas.add(b); });
      [...pontas].forEach((x) => ctx.drawImage(LACO, x - 3, Y_FESTAO - 3));
    }
    // a estrela, pendurada num trecho livre (na recepção ela está na ponta da árvore)
    if (tem('estrela') && sala.estrela !== null) {
      rect(ctx, sala.estrela, 8, 1, 3, '#888898');
      ctx.drawImage(ESTRELA, sala.estrela - 5, 11);
    }
    if (tem('canudos')) ctx.drawImage(CANUDOS, sala.canudos - 5, 12);
  }

  // a cada quadro: as lâmpadas do pisca-pisca acendem alternadas
  function desenharPisca(ctx, nome, t) {
    const ids = compra();
    const sala = SALAS[nome];
    if (!ids || !sala || !ids.includes('pisca')) return;
    const vez = Math.floor(t * 2);
    lampadas(sala).forEach((l, i) => {
      if ((i + vez) % 2) return;
      const cor = CORES_PISCA[l.cor][0];
      rect(ctx, l.x, l.y + 1, 1, 2, cor);
      ctx.globalAlpha = 0.35;
      rect(ctx, l.x - 2, l.y, 5, 4, cor);
      ctx.globalAlpha = 1;
      px(ctx, l.x, l.y + 1, '#ffffff');
    });
  }

  // a música da sala: o "Bate o Sino" onde houver enfeites pendurados; senão null
  const musica = (nome) => (SALAS[nome] && compra() ? MUSICA_BATE_O_SINO : null);

  return {
    ligar: (fn) => { lerEquip = fn; },
    compra,
    falasNatalinas,
    propsDaSala,
    pintarParede,
    desenharPisca,
    musica,
    PRESEPIO,
  };
}());

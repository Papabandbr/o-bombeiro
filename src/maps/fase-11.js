// fase-11 — o cinema da Rua São Sebastião (primeira versão).
//
//  [sala 1]--[corredor]--[sala 3]
//  [sala 2]--[        ]--[sala 4]
//                rua
//
// - Rua: a fachada de cinema antigo — o título "CINEMA" em letras brancas, com moldura de
//   lâmpadas, e a marquise com os filmes em cartaz em vermelho (salas 1 e 2: Bicicletas 2;
//   salas 3 e 4: Procurando Lemos), a bilheteria, os cartazes e a porta. Na calçada, o
//   funcionário que evacuou o cinema conta que são 4 salas e que um bombeiro só pode ser pouco.
// - Corredor: de pé, da altura da tela; entra-se por baixo. Duas portas de cada lado, bem
//   afastadas na vertical: na esquerda, as salas 1 (em cima) e 2; na direita, 3 e 4.
// - Salas: o telão na parede do fundo, entre as cortinas, com o palco na frente; fileiras de
//   poltronas vermelhas nos degraus; a porta na parede virada para o corredor, no fundo da sala.
//
// Interdição: sem a fita nos cones em volta da porta da rua, um curioso entra atrás do herói
// 2 s depois de ele entrar em qualquer sala do cinema, e é fim de jogo.
//
// Conclusão (provisória): com todos os focos das 4 salas apagados, o funcionário agradece e é
// MISSÃO CONCLUÍDA.

const SALAS_FASE_11 = [
  'fase-11-corredor', 'fase-11-sala-1', 'fase-11-sala-2', 'fase-11-sala-3', 'fase-11-sala-4',
];

// as portas das salas no corredor (lado: a parede do corredor em que fica a porta)
const PORTAS_SALAS_FASE_11 = [
  { numero: 1, lado: 'oeste', y: 52, h: 32, filme: 'bicicletas' },
  { numero: 2, lado: 'oeste', y: 136, h: 32, filme: 'bicicletas' },
  { numero: 3, lado: 'leste', y: 52, h: 32, filme: 'lemos' },
  { numero: 4, lado: 'leste', y: 136, h: 32, filme: 'lemos' },
];
// a porta de cada sala, no fundo dela (embaixo), na parede virada para o corredor
const SALA_CINEMA_PORTA = { y: 140, h: 36 };

// o prazo da fase: 1 min 30 s; aqui, rezar o terço no fim do prazo dá só 20 s (e não 1 minuto)
const TEMPO_FASE_11 = { segundos: 90, fala: FALAS_FASE_11.demorou, bonusTerco: 20 };

// A equipe de apoio (193, pelo rádio): os três soldados esperam na calçada, à esquerda da porta,
// e o herói manda cada um para uma sala (a que sobra fica com ele). Ver equipe-apoio.js.
const EQUIPE_FASE_11 = criarEquipeApoio({
  soldados: [
    { id: 'fox', nome: 'Fox', posto: { x: 60, y: 104 } },
    { id: 'charlie', nome: 'Charlie', posto: { x: 40, y: 104 } },
    { id: 'omega', nome: 'Ômega', posto: { x: 80, y: 104 } },
  ],
  rua: 'fase-11-rua',
  rotaRua: [{ x: 128, y: 94 }, { x: 128, y: 80 }], // até dentro da porta
  corredor: {
    mapa: 'fase-11-corredor',
    entrada: { x: 128, y: 188 },
    rota(sala) {
      const p = PORTAS_SALAS_FASE_11.find((o) => o.numero === sala);
      const y = p.y + p.h / 2 + 4;
      return [{ x: 128, y }, { x: p.lado === 'leste' ? 176 : 80, y }];
    },
  },
  salas: PORTAS_SALAS_FASE_11.map((p) => {
    const y = SALA_CINEMA_PORTA.y + 20;
    const direita = p.lado === 'oeste'; // a porta da sala fica na parede da direita
    return {
      numero: p.numero,
      mapa: `fase-11-sala-${p.numero}`,
      entrada: { x: direita ? 250 : 6, y },
      dentro: { x: direita ? 228 : 28, y },
    };
  }),
  falas: FALAS_FASE_11,
});

// O andamento da ocorrência
const OCORRENCIA_FASE_11 = (function () {
  let orientado = false; // o funcionário da frente já contou o que houve
  const semFogo = () => Fase.focosApagados(['fase-11-rua', ...SALAS_FASE_11]);
  return {
    iniciar(salvo) {
      orientado = !!(salvo && salvo.orientado);
      EQUIPE_FASE_11.iniciar(salvo && salvo.equipe);
    },
    ler: () => ({ orientado, equipe: EQUIPE_FASE_11.ler() }),
    get falaPorta() { return orientado ? FALAS_FASE_11.aindaFogo : FALAS_FASE_11.orientacao; },
    get encerraPorta() {
      // com o fogo todo apagado, conclui já na primeira conversa (mesmo sem ter ouvido a orientação)
      if (!semFogo()) return null;
      return EQUIPE_FASE_11.chamada() ? FALAS_FASE_11.obrigadoEquipe : FALAS_FASE_11.obrigado;
    },
    orientar() { orientado = true; },
    // o 193, no rádio: uma vez só, de qualquer lugar da fase
    get apoioRadio() {
      if (EQUIPE_FASE_11.chamada()) return null;
      return { id: 'bombeiro', fala: FALAS_FASE_11.apoio, aoAtender: () => EQUIPE_FASE_11.chamar() };
    },
  };
}());

// ---------- desenho em comum ----------
const CINEMA = (function () {
  const K = PAL.contorno;
  const LADO = 8; // a espessura das paredes dos lados
  const FRENTE = 6; // a parede de baixo
  const PAREDE = '#3c2a34';
  const PAREDE_CLARA = '#5c4450';

  // uma linha de pixels (Bresenham)
  function linha(ctx, x0, y0, x1, y1, cor) {
    let x = Math.round(x0);
    let y = Math.round(y0);
    const dx = Math.abs(Math.round(x1) - x);
    const dy = -Math.abs(Math.round(y1) - y);
    const sx = x < x1 ? 1 : -1;
    const sy = y < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(ctx, x, y, cor);
      if (x === Math.round(x1) && y === Math.round(y1)) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }

  // um círculo vazado (a roda da bicicleta)
  function circulo(ctx, cx, cy, r, cor) {
    for (let a = 0; a < 64; a++) {
      const t = (a / 64) * Math.PI * 2;
      px(ctx, Math.round(cx + Math.cos(t) * r), Math.round(cy + Math.sin(t) * r), cor);
    }
  }

  // o carpete vermelho-escuro (x0..x1, y0..y1)
  function pintarCarpete(ctx, x0, x1, y0, y1, tons = ['#5a1c28', '#4c1622', '#682430']) {
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const h = hash2(x * 7, y * 13);
        // o padrão miúdo do carpete, em losangos
        const losango = (Math.abs(((x + y) % 12) - 6) + Math.abs(((x - y + 600) % 12) - 6)) === 6;
        px(ctx, x, y, losango ? tons[2] : h > 0.9 ? tons[1] : tons[0]);
      }
    }
  }

  // uma parede lateral de x (com vãos: [{ y, h }]), com o batente dourado nos vãos
  function pintarLado(ctx, x, vaos, piso) {
    rect(ctx, x, 0, LADO, WORLD_H, PAREDE);
    rect(ctx, x, 0, 1, WORLD_H, K);
    rect(ctx, x + LADO - 1, 0, 1, WORLD_H, K);
    rect(ctx, x + 2, 0, 1, WORLD_H, PAREDE_CLARA);
    vaos.forEach((v) => {
      rect(ctx, x, v.y, LADO, v.h, piso);
      rect(ctx, x, v.y - 3, LADO, 3, K);
      rect(ctx, x, v.y - 2, LADO, 1, CINE.dourado);
      rect(ctx, x, v.y + v.h, LADO, 3, K);
      rect(ctx, x, v.y + v.h + 1, LADO, 1, '#a88428');
    });
  }

  function solidosLado(x, vaos) {
    const lista = [];
    let y = 0;
    vaos.slice().sort((a, b) => a.y - b.y).forEach((v) => {
      if (v.y > y) lista.push({ x, y, w: LADO, h: v.y - y });
      y = v.y + v.h;
    });
    lista.push({ x, y, w: LADO, h: WORLD_H - y });
    return lista;
  }

  function pintarFrente(ctx, x0, x1) {
    const y = WORLD_H - FRENTE;
    rect(ctx, x0, y, x1 - x0, FRENTE, PAREDE);
    rect(ctx, x0, y - 1, x1 - x0, 1, K);
    rect(ctx, x0, y, x1 - x0, 1, PAREDE_CLARA);
  }

  // a cena do filme, num retângulo (telão ou cartaz)
  function pintarCenaBicicletas(ctx, x, y, w, h) {
    // o céu do entardecer, em faixas
    const faixas = ['#f8a848', '#f88848', '#f06850', '#d85068'];
    for (let i = 0; i < h; i++) rect(ctx, x, y + i, w, 1, faixas[Math.min(faixas.length - 1, Math.floor((i / h) * faixas.length))]);
    // o sol se pondo
    fillEllipse(ctx, x + Math.floor(w * 0.72), y + Math.floor(h * 0.62), Math.max(3, Math.floor(h * 0.18)), Math.max(3, Math.floor(h * 0.18)), '#f8e888');
    // os morros e a estrada
    const chao = y + Math.floor(h * 0.74);
    rect(ctx, x, chao, w, y + h - chao, '#3c6c3c');
    for (let i = 0; i < w; i++) {
      const alto = Math.round(Math.sin((i / w) * Math.PI * 2.2) * 2 + 2);
      rect(ctx, x + i, chao - alto, 1, alto, '#2c5430');
    }
    rect(ctx, x, chao + 2, w, 1, '#a89878');
    // a bicicleta, em silhueta
    const r = Math.max(2, Math.floor(h * 0.14));
    const bx = x + Math.floor(w * 0.36);
    const by = chao - r;
    const sombra = '#281820';
    circulo(ctx, bx - r - 2, by, r, sombra);
    circulo(ctx, bx + r + 2, by, r, sombra);
    linha(ctx, bx - r - 2, by, bx, by - r, sombra);
    linha(ctx, bx, by - r, bx + r + 2, by, sombra);
    linha(ctx, bx - r - 2, by, bx - 1, by, sombra);
    linha(ctx, bx - 1, by, bx, by - r, sombra);
    linha(ctx, bx + r + 2, by, bx + r, by - r - 1, sombra);
    rect(ctx, bx - 2, by - r - 1, 3, 1, sombra);
    rect(ctx, bx + r - 1, by - r - 2, 3, 1, sombra);
  }

  function pintarCenaLemos(ctx, x, y, w, h) {
    // o mar, mais escuro no fundo
    const faixas = ['#58c0e8', '#38a0d8', '#2880c0', '#1c60a0'];
    for (let i = 0; i < h; i++) rect(ctx, x, y + i, w, 1, faixas[Math.min(faixas.length - 1, Math.floor((i / h) * faixas.length))]);
    // a areia e as algas
    rect(ctx, x, y + h - 3, w, 3, '#d8c088');
    for (let i = 3; i < w; i += 9) {
      const alto = 3 + ((i * 7) % 5);
      for (let k = 0; k < alto; k++) px(ctx, x + i + (k % 2), y + h - 3 - k, '#40a050');
    }
    // o peixe-limão: amarelo, gordinho, com a pontinha de limão no focinho
    const fx = x + Math.floor(w * 0.45);
    const fy = y + Math.floor(h * 0.45);
    const ry = Math.max(2, Math.floor(h * 0.2));
    const rx = Math.max(3, Math.min(Math.floor(w * 0.12), Math.round(ry * 1.6)));
    fillEllipse(ctx, fx, fy, rx + 1, ry + 1, '#3c3010');
    fillEllipse(ctx, fx, fy, rx, ry, '#f8e030');
    fillEllipse(ctx, fx - 1, fy - 1, rx - 2, Math.max(1, ry - 2), '#fff480');
    px(ctx, fx - rx - 1, fy, '#a8c830');
    px(ctx, fx - rx - 2, fy, '#a8c830');
    // a cauda
    for (let k = 0; k <= ry; k++) rect(ctx, fx + rx, fy - k, Math.ceil(k * 0.9) + 1, 1, '#e8b820');
    for (let k = 0; k <= ry; k++) rect(ctx, fx + rx, fy + k, Math.ceil(k * 0.9) + 1, 1, '#e8b820');
    // o olho
    px(ctx, fx - Math.floor(rx / 2), fy - 1, '#101018');
    // as bolhas
    [[-rx - 4, -ry - 2], [-rx - 6, -ry - 6], [-rx - 3, -ry - 9]].forEach(([dx, dy]) => {
      if (fy + dy > y) px(ctx, fx + dx, fy + dy, '#e8f8ff');
    });
  }

  const CENAS = { bicicletas: pintarCenaBicicletas, lemos: pintarCenaLemos };

  return {
    K, LADO, FRENTE, PAREDE, PAREDE_CLARA,
    linha, pintarCarpete, pintarLado, solidosLado, pintarFrente, CENAS,
  };
}());

// o que vale em todas as salas de dentro do cinema
// invasao: por onde o curioso entra nesta sala ({ entra, rota }), se a porta da rua não foi interditada
function cinemaComum(invasao) {
  return {
    tileset: TILESET_URBANO,
    grade: Array.from({ length: WORLD_ROWS }, () => 's'.repeat(WORLD_COLS)),
    local: ENDERECO_FASE_11,
    sorteio: OCORRENCIA_FASE_11,
    apoio: EQUIPE_FASE_11,
    tempoLimite: TEMPO_FASE_11,
    props: [],
    npcs: [],
    // sem a fita em volta da porta da rua, 2 s depois de o herói entrar em qualquer sala do
    // cinema, um curioso entra atrás dele e é fim de jogo (como no pet shop da fase 7)
    isolar: 'fase-11-rua',
    invasao: {
      npc: 'homem',
      fala: FALAS_FASE_11.curioso,
      prazo: 2,
      soNasSalas: SALAS_FASE_11,
      ...invasao,
    },
  };
}

// ---------- a rua: a fachada do cinema ----------
const FASE_11_RUA = (function () {
  const OC = OCORRENCIA_FASE_11;
  const K = PAL.contorno;
  const BASE = 80; // o pé da fachada
  const PORTA = { x: 108, w: 40 };

  // as letras grandes do título (5x7, ampliadas 2x)
  const LETRAS = {
    C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
    I: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'],
    N: ['#...#', '##..#', '#.#.#', '#.#.#', '#..##', '#...#', '#...#'],
    E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
    M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
    A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  };
  const ESCALA = 2;
  const larguraTitulo = (t) => [...t].reduce((s, l) => s + LETRAS[l][0].length + 1, -1) * ESCALA;

  function pintarTituloGrande(ctx, texto, x, y) {
    let cx = x;
    [...texto].forEach((l) => {
      const g = LETRAS[l];
      g.forEach((lin, gy) => {
        [...lin].forEach((c, gx) => {
          if (c !== '#') return;
          // a sombra de neon e a letra branca
          rect(ctx, cx + gx * ESCALA + 1, y + gy * ESCALA + 1, ESCALA, ESCALA, '#401018');
        });
      });
      g.forEach((lin, gy) => {
        [...lin].forEach((c, gx) => {
          if (c === '#') rect(ctx, cx + gx * ESCALA, y + gy * ESCALA, ESCALA, ESCALA, '#f8f8f8');
        });
      });
      cx += (g[0].length + 1) * ESCALA;
    });
  }

  // a lampadinha da moldura (acesa: amarela; as alternadas, mais brancas)
  function lampada(ctx, x, y, i) {
    px(ctx, x, y, i % 2 ? '#fff8c8' : '#f8c830');
    px(ctx, x + 1, y, i % 2 ? '#f8e088' : '#e09818');
  }

  function pintarParede(ctx) {
    // o reboco bordô do cinema antigo, com frisos art déco
    for (let y = 0; y < 72; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const h = hash2(x * 5, y * 9);
        px(ctx, x, y, h > 0.93 ? '#7c2834' : h < 0.05 ? '#a84450' : '#8c3040');
      }
    }
    // os frisos verticais dos lados
    [4, 10, 240, 246].forEach((x) => {
      rect(ctx, x, 0, 3, 72, '#a84450');
      rect(ctx, x + 2, 0, 1, 72, '#6c2030');
    });
    // a cornija lá no alto, creme, em degraus
    rect(ctx, 0, 0, WORLD_W, 3, '#f0e0b8');
    rect(ctx, 0, 3, WORLD_W, 1, '#c8b088');
    rect(ctx, 0, 4, WORLD_W, 1, K);
    // o rodapé de mármore escuro
    rect(ctx, 0, 71, WORLD_W, 1, K);
    for (let y = 72; y < BASE; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const veio = hash2(x * 3 + y * 11, y * 2) > 0.9;
        px(ctx, x, y, veio ? '#5c5060' : (x >> 4) % 2 ? '#2c2430' : '#342c38');
      }
    }
    rect(ctx, 0, BASE, WORLD_W, 2, PAL.sombra);
  }

  // o título "CINEMA", branco, dentro de uma moldura com lâmpadas
  function pintarTitulo(ctx) {
    const texto = 'CINEMA';
    const w = larguraTitulo(texto) + 14;
    const h = 7 * ESCALA + 10;
    const x = Math.floor((WORLD_W - w) / 2);
    const y = 6;
    // a placa escura, com o recorte em degraus no alto
    rect(ctx, x - 1, y - 1, w + 2, h + 2, K);
    rect(ctx, x, y, w, h, '#201828');
    rect(ctx, x + 8, y - 3, w - 16, 3, K);
    rect(ctx, x + 9, y - 2, w - 18, 2, '#201828');
    // as lâmpadas em volta
    let i = 0;
    for (let lx = x + 2; lx < x + w - 2; lx += 4) {
      lampada(ctx, lx, y + 1, i++);
      lampada(ctx, lx, y + h - 2, i++);
    }
    for (let ly = y + 5; ly < y + h - 3; ly += 4) {
      lampada(ctx, x + 1, ly, i++);
      lampada(ctx, x + w - 3, ly, i++);
    }
    pintarTituloGrande(ctx, texto, x + 7, y + 5);
  }

  // a marquise: a placa branca com os filmes em cartaz, em letras vermelhas
  function pintarMarquise(ctx) {
    const x = 18;
    const w = WORLD_W - 36;
    const y = 33;
    const h = 24;
    // a aba da marquise, saindo da parede (por baixo, a sombra)
    rect(ctx, x - 4, y + h + 1, w + 8, 3, K);
    rect(ctx, x - 3, y + h + 1, w + 6, 2, '#c8b088');
    rect(ctx, x - 4, y + h + 4, w + 8, 2, 'rgba(0,0,0,0.3)');
    // a moldura cromada e a placa
    rect(ctx, x - 2, y - 2, w + 4, h + 4, K);
    rect(ctx, x - 1, y - 1, w + 2, h + 2, '#c8ced8');
    rect(ctx, x, y, w, h, '#f8f4e8');
    rect(ctx, x, y + Math.floor(h / 2), w, 1, '#d8d0c0');
    // as lâmpadas da borda de cima e de baixo
    let i = 0;
    for (let lx = x + 1; lx < x + w - 1; lx += 5) {
      lampada(ctx, lx, y - 2, i);
      lampada(ctx, lx, y + h + 1, i + 1);
      i++;
    }
    // as linhas: "SALAS 1 E 2  BICICLETAS 2" / "SALAS 3 E 4  PROCURANDO LEMOS"
    [
      ['SALAS 1 E 2', FILMES_FASE_11.bicicletas],
      ['SALAS 3 E 4', FILMES_FASE_11.lemos],
    ].forEach(([salas, filme], n) => {
      const gap = 8;
      const total = FONTE.medir(salas) + gap + FONTE.medir(filme);
      const tx = x + Math.floor((w - total) / 2);
      const ty = y + 1 + n * 12;
      FONTE.escrever(ctx, salas, tx, ty, '#282030', { sombra: null });
      FONTE.escrever(ctx, filme, tx + FONTE.medir(salas) + gap, ty, '#d01820', { sombra: null });
    });
  }

  // a bilheteria: o guichê de vidro, com o furinho de falar e a bandeja do troco
  function pintarBilheteria(ctx, x, w) {
    const y = 60;
    rect(ctx, x - 2, y - 2, w + 4, BASE - y + 2, K);
    rect(ctx, x - 1, y - 1, w + 2, BASE - y + 1, '#c8a050');
    rect(ctx, x, y, w, 9, '#283c48');
    // o reflexo
    for (let i = 0; i < 7; i++) px(ctx, x + 3 + i, y + 1 + i, '#486c78');
    // o círculo de falar
    fillEllipse(ctx, x + Math.floor(w / 2), y + 4, 2, 2, '#182830');
    // o balcão e a bandeja
    rect(ctx, x - 1, y + 9, w + 2, 2, '#f0d890');
    rect(ctx, x + Math.floor(w / 2) - 4, y + 9, 8, 1, '#806020');
    // a frente de madeira da guarita
    rect(ctx, x, y + 11, w, BASE - y - 11, '#7c4a2c');
    for (let px0 = x + 3; px0 < x + w - 1; px0 += 5) rect(ctx, px0, y + 12, 1, BASE - y - 13, '#5a321c');
  }

  // a vitrine de um cartaz (o filme em cena e o nome embaixo, em vermelho)
  function pintarCartaz(ctx, x, filme) {
    const y = 59;
    const w = 22;
    const h = 20;
    rect(ctx, x - 2, y - 2, w + 4, h + 4, K);
    rect(ctx, x - 1, y - 1, w + 2, h + 2, '#c8a050');
    CINEMA.CENAS[filme](ctx, x, y, w, h - 5);
    rect(ctx, x, y + h - 5, w, 5, '#f8f4e8');
    // o título em miniatura: um tracinho vermelho
    rect(ctx, x + 3, y + h - 3, w - 6, 1, '#d01820');
    // as lâmpadas em volta da vitrine
    [[-2, -2], [w + 1, -2], [-2, h + 1], [w + 1, h + 1]].forEach(([dx, dy], i) => px(ctx, x + dx, y + dy, i % 2 ? '#fff8c8' : '#f8c830'));
  }

  // a porta de vidro dupla, aberta, com o escuro do corredor e a fumaça saindo pelo alto
  function pintarPorta(ctx) {
    const { x, w } = PORTA;
    const topo = 60;
    rect(ctx, x - 3, topo - 3, w + 6, BASE - topo + 3, K);
    rect(ctx, x - 2, topo - 2, w + 4, BASE - topo + 2, '#c8a050');
    rect(ctx, x, topo, w, BASE - topo, '#140c14');
    // as duas folhas, empurradas para dentro
    [x + 1, x + w - 6].forEach((fx) => {
      rect(ctx, fx, topo + 1, 5, BASE - topo - 2, '#3c4c58');
      rect(ctx, fx + 1, topo + 2, 1, BASE - topo - 4, '#6c8090');
      rect(ctx, fx + 2, topo + 8, 2, 1, '#f8c838');
    });
    // a fumaça escapando pelo alto do vão
    for (let i = 0; i < 20; i++) px(ctx, x + 8 + ((i * 5) % 24), topo + 1 + ((i * 3) % 4), '#3c3440');
    // o tapete vermelho saindo da porta
    rect(ctx, x + 6, BASE, w - 12, 2, '#a01820');
  }

  // a porta de saída, fechada, com a barra antipânico
  function pintarSaida(ctx, x, w) {
    const topo = 62;
    rect(ctx, x - 2, topo - 2, w + 4, BASE - topo + 2, K);
    rect(ctx, x - 1, topo - 1, w + 2, BASE - topo + 1, '#c8a050');
    rect(ctx, x, topo, w, BASE - topo, '#8c1820');
    rect(ctx, x + Math.floor(w / 2), topo, 1, BASE - topo, '#5c1018');
    rect(ctx, x + 1, topo + 1, 1, BASE - topo - 2, '#b02830');
    rect(ctx, x + 2, topo + 9, w - 4, 2, '#c8ced8');
    // a plaquinha verde de saída, em cima
    rect(ctx, x + Math.floor(w / 2) - 5, topo - 6, 10, 4, '#101018');
    rect(ctx, x + Math.floor(w / 2) - 4, topo - 5, 8, 2, '#38c060');
  }

  return {
    nome: 'fase-11-rua',
    local: ENDERECO_FASE_11,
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
    solidos: [{ x: 0, y: 0, w: WORLD_W, h: BASE }],
    props: [
      { tipo: 'hidrante', x: 228, y: 106 },
      { tipo: 'poste', x: 20, y: 110 },
    ],
    // o funcionário da frente: conta o que houve; com todo o fogo apagado, encerra a missão
    get npcs() {
      return [{
        tipo: 'funcionarioCinema', x: 192, y: 100,
        get fala() { return OC.falaPorta; },
        get encerra() { return OC.encerraPorta; },
        aoFalar: () => OC.orientar(),
      }];
    },
    passagens: [
      {
        area: { x: PORTA.x + 4, y: BASE - 2, w: PORTA.w - 8, h: 8 },
        dir: 'up',
        destino: { mapa: 'fase-11-corredor', x: 123, y: 170, dir: 'up' },
      },
    ],
    // cones da interdição em volta da porta, na ordem do traçado da fita: o lado da fachada
    // fica aberto
    cones: [
      { x: PORTA.x - 8, y: BASE + 6 },
      { x: PORTA.x - 8, y: BASE + 26 },
      { x: PORTA.x + PORTA.w + 8, y: BASE + 26 },
      { x: PORTA.x + PORTA.w + 8, y: BASE + 6 },
    ],
    sorteio: OC,
    apoio: EQUIPE_FASE_11,
    tempoLimite: TEMPO_FASE_11,
    focos: [],
    spawn: { x: 123, y: 180 },
    pintarFundo(ctx) {
      pintarParede(ctx);
      pintarTitulo(ctx);
      pintarMarquise(ctx);
      pintarCartaz(ctx, 18, 'bicicletas');
      pintarBilheteria(ctx, 52, 40);
      pintarPorta(ctx);
      pintarSaida(ctx, 164, 32);
      pintarCartaz(ctx, 216, 'lemos');
      pintarBueiro(ctx, 64, 136);
    },
  };
}());

// ---------- o corredor ----------
const FASE_11_CORREDOR = (function () {
  const C = CINEMA;
  const K = PAL.contorno;
  const X0 = 88; // o piso do corredor vai de X0 a X1
  const X1 = 168;
  const FUNDO = 40;
  const ENTRADA = { x: 108, w: 40 }; // o vão de baixo, para a rua
  const doLado = (lado) => PORTAS_SALAS_FASE_11.filter((p) => p.lado === lado);

  // fora do corredor: o alto das paredes, visto de cima
  function pintarMacico(ctx, x0, x1) {
    for (let y = 0; y < WORLD_H; y++) {
      for (let x = x0; x < x1; x++) {
        const h = hash2(x * 9, y * 7);
        px(ctx, x, y, h > 0.9 ? '#2a2028' : h < 0.06 ? '#463a44' : '#382c36');
      }
    }
  }

  // um cartaz emoldurado na parede do fundo
  function pintarCartazParede(ctx, x, filme) {
    const y = 6;
    const w = 24;
    const h = 26;
    rect(ctx, x - 2, y - 2, w + 4, h + 4, K);
    rect(ctx, x - 1, y - 1, w + 2, h + 2, CINE.dourado);
    C.CENAS[filme](ctx, x, y, w, h - 6);
    rect(ctx, x, y + h - 6, w, 6, '#201828');
    rect(ctx, x + 3, y + h - 4, w - 6, 2, '#d01820');
  }

  // a arandela de parede, acesa
  function pintarArandela(ctx, x) {
    fillEllipse(ctx, x, 18, 6, 8, 'rgba(255,220,150,0.18)');
    rect(ctx, x - 3, 14, 6, 6, K);
    rect(ctx, x - 2, 15, 4, 4, '#f8e0a0');
    rect(ctx, x - 2, 15, 4, 1, '#fff8e0');
    rect(ctx, x - 1, 20, 2, 3, '#a88428');
  }

  function pintar(ctx) {
    pintarMacico(ctx, 0, X0 - C.LADO);
    pintarMacico(ctx, X1 + C.LADO, WORLD_W);
    // o carpete do corredor e a passadeira vermelha no meio, com a barra dourada
    C.pintarCarpete(ctx, X0, X1, FUNDO, WORLD_H, ['#3c2030', '#341a2a', '#4a2a3a']);
    rect(ctx, X0 + 18, FUNDO, X1 - X0 - 36, WORLD_H - FUNDO, '#a01820');
    rect(ctx, X0 + 18, FUNDO, 1, WORLD_H - FUNDO, CINE.dourado);
    rect(ctx, X1 - 19, FUNDO, 1, WORLD_H - FUNDO, CINE.dourado);
    for (let y = FUNDO + 4; y < WORLD_H; y += 8) {
      px(ctx, X0 + 22, y, '#c83038');
      px(ctx, X1 - 23, y, '#c83038');
    }
    // a parede do fundo: lambri de veludo e os cartazes dos dois filmes
    for (let y = 0; y < FUNDO; y++) {
      for (let x = X0; x < X1; x++) {
        const listra = (x - X0) % 8 === 0;
        px(ctx, x, y, listra ? '#4c1c2c' : hash2(x * 3, y * 5) > 0.95 ? '#7c2c40' : '#6c2436');
      }
    }
    rect(ctx, X0, 0, X1 - X0, 3, C.PAREDE);
    pintarCartazParede(ctx, X0 + 10, 'bicicletas');
    pintarCartazParede(ctx, X1 - 34, 'lemos');
    pintarArandela(ctx, Math.floor((X0 + X1) / 2));
    rect(ctx, X0, FUNDO - 5, X1 - X0, 4, '#2c1820');
    rect(ctx, X0, FUNDO - 5, X1 - X0, 1, CINE.dourado);
    rect(ctx, X0, FUNDO - 1, X1 - X0, 1, K);
    rect(ctx, X0, FUNDO, X1 - X0, 2, PAL.sombra);
    // as paredes dos lados, com as portas das salas
    C.pintarLado(ctx, X0 - C.LADO, doLado('oeste'), '#7c2c3c');
    C.pintarLado(ctx, X1, doLado('leste'), '#7c2c3c');
    // a plaquinha com o número de cada sala, acesa, logo acima da porta
    PORTAS_SALAS_FASE_11.forEach((p) => {
      const y = p.y - 16;
      const x = p.lado === 'leste' ? X1 - 3 : X0 - C.LADO - 1;
      rect(ctx, x - 1, y - 1, 14, 13, K);
      rect(ctx, x, y, 12, 11, '#f8f4e8');
      rect(ctx, x, y, 12, 1, '#ffffff');
      FONTE.escrever(ctx, String(p.numero), x + 3, y, '#d01820', { sombra: null });
    });
    // a parede de baixo, com o vão da entrada
    C.pintarFrente(ctx, X0 - C.LADO, ENTRADA.x);
    C.pintarFrente(ctx, ENTRADA.x + ENTRADA.w, X1 + C.LADO);
    // a claridade da rua, pela entrada
    fillEllipse(ctx, ENTRADA.x + ENTRADA.w / 2, WORLD_H - 2, 24, 10, 'rgba(255,248,220,0.14)');
  }

  return {
    nome: 'fase-11-corredor',
    ...cinemaComum({ entra: { x: 128, y: 190 }, rota: [{ x: 128, y: 160 }] }),
    solidos: [
      { x: 0, y: 0, w: X0 - C.LADO, h: WORLD_H },
      { x: X1 + C.LADO, y: 0, w: WORLD_W - X1 - C.LADO, h: WORLD_H },
      { x: X0, y: 0, w: X1 - X0, h: FUNDO },
      ...C.solidosLado(X0 - C.LADO, doLado('oeste')),
      ...C.solidosLado(X1, doLado('leste')),
      { x: X0, y: WORLD_H - C.FRENTE, w: ENTRADA.x - X0, h: C.FRENTE },
      { x: ENTRADA.x + ENTRADA.w, y: WORLD_H - C.FRENTE, w: X1 - ENTRADA.x - ENTRADA.w, h: C.FRENTE },
    ],
    focos: [],
    passagens: [
      {
        area: { x: ENTRADA.x, y: WORLD_H - 12, w: ENTRADA.w, h: 12 },
        dir: 'down',
        destino: { mapa: 'fase-11-rua', x: 123, y: 84, dir: 'down' },
      },
      ...PORTAS_SALAS_FASE_11.map((p) => ({
        area: p.lado === 'leste' ? { x: X1 - 6, y: p.y, w: 14, h: p.h } : { x: X0 - C.LADO, y: p.y, w: 14, h: p.h },
        dir: p.lado === 'leste' ? 'right' : 'left',
        destino: p.lado === 'leste'
          ? { mapa: `fase-11-sala-${p.numero}`, x: 12, y: SALA_CINEMA_PORTA.y + 14, dir: 'right' }
          : { mapa: `fase-11-sala-${p.numero}`, x: 234, y: SALA_CINEMA_PORTA.y + 14, dir: 'left' },
      })),
    ],
    spawn: { x: 123, y: 170 },
    pintarFundo: pintar,
  };
}());

// ---------- as salas de cinema (quatro, parecidas) ----------
// A porta fica no fundo da sala (embaixo), na parede virada para o corredor: na direita, para
// as salas 1 e 2 (à esquerda do corredor); na esquerda, para as salas 3 e 4. O desenho é feito
// para a porta na direita e espelhado nas outras.

// os focos de cada sala (na sala com a porta à direita; espelhados nas outras). Os do telão
// ("telhado") só o jato alto alcança
const FOCOS_SALAS_FASE_11 = {
  1: [
    { x: 128, y: 56, classe: 'A' }, // no palco, ao pé do telão
    { x: 54, y: 98, classe: 'A' }, // entre as fileiras
    { x: 200, y: 122, classe: 'A' }, // no corredor lateral
    { x: 146, y: 146, classe: 'A' },
    { x: 90, y: 177, classe: 'A' }, // atrás da última fileira
  ],
  2: [
    { x: 84, y: 20, classe: 'A', telhado: true, tamanho: 0.7 }, // no telão
    { x: 100, y: 126, classe: 'A' }, // no corredor do meio
    { x: 146, y: 74, classe: 'A' },
    { x: 34, y: 146, classe: 'A' },
    { x: 214, y: 100, classe: 'A' },
    { x: 150, y: 177, classe: 'A' },
  ],
  3: [
    { x: 60, y: 56, classe: 'A' },
    { x: 146, y: 122, classe: 'A' },
    { x: 214, y: 92, classe: 'A' },
    { x: 100, y: 148, classe: 'A' },
    { x: 30, y: 177, classe: 'A' },
  ],
  4: [
    { x: 176, y: 20, classe: 'A', telhado: true, tamanho: 0.7 },
    { x: 54, y: 74, classe: 'A' },
    { x: 100, y: 102, classe: 'A' },
    { x: 154, y: 174, classe: 'A' },
    { x: 110, y: 56, classe: 'A' },
    { x: 212, y: 124, classe: 'A' },
  ],
};

function criarSalaCinema({ numero, lado, y, filme }) {
  const C = CINEMA;
  const K = PAL.contorno;
  const FUNDO = 44; // o pé da parede do fundo
  const PALCO = 60; // a frente do palco
  const PORTA = SALA_CINEMA_PORTA;
  const portaNaDireita = lado === 'oeste';
  const espelho = (x) => (portaNaDireita ? x : WORLD_W - x);
  // as fileiras: dois blocos de 6 poltronas, com o corredor do meio, em 4 degraus
  const LINHAS = [90, 114, 138, 162];
  const BLOCOS = [54, 146];
  const TELA = { x: 44, y: 5, w: 168, h: 32 };

  function pintar(ctx) {
    // o carpete em degraus: a quina de cada degrau, logo abaixo de cada fileira
    C.pintarCarpete(ctx, 0, WORLD_W, FUNDO, WORLD_H);
    LINHAS.forEach((ly) => {
      rect(ctx, 0, ly + 5, WORLD_W, 1, '#7c3040');
      rect(ctx, 0, ly + 6, WORLD_W, 1, '#341018');
    });
    // as luzinhas de balizamento nos degraus, ao longo do corredor do meio
    LINHAS.forEach((ly) => {
      px(ctx, espelho(100), ly + 4, '#f8c838');
      px(ctx, espelho(100) + 1, ly + 4, '#c89020');
    });
    // o palco de madeira, na frente do telão
    for (let yy = FUNDO; yy < PALCO; yy++) {
      for (let x = 0; x < WORLD_W; x++) {
        const tabua = (yy - FUNDO) % 5 === 4;
        px(ctx, x, yy, tabua ? '#5a321c' : hash2(x * 3, yy * 7) > 0.92 ? '#9c6a40' : '#7c4a2c');
      }
    }
    rect(ctx, 0, PALCO, WORLD_W, 2, K);
    rect(ctx, 0, PALCO + 2, WORLD_W, 2, PAL.sombra);

    // a parede do fundo, de veludo escuro
    for (let yy = 0; yy < FUNDO; yy++) {
      for (let x = 0; x < WORLD_W; x++) px(ctx, x, yy, hash2(x * 3, yy * 5) > 0.95 ? '#3c2838' : '#2c1c2a');
    }
    // as cortinas vermelhas dos lados do telão, com as dobras
    [[TELA.x - 24, 22], [TELA.x + TELA.w + 2, 22]].forEach(([cx, cw]) => {
      for (let x = cx; x < cx + cw; x++) {
        const dobra = (x - cx) % 6;
        const cor = dobra === 0 ? '#6c1018' : dobra < 3 ? '#c02028' : dobra === 3 ? '#e04048' : '#a01820';
        rect(ctx, x, 0, 1, FUNDO - 2, cor);
      }
      rect(ctx, cx, FUNDO - 4, cw, 2, CINE.dourado);
    });
    // o bandô por cima de tudo
    rect(ctx, 0, 0, WORLD_W, 4, '#8c1820');
    for (let x = 0; x < WORLD_W; x += 8) fillEllipse(ctx, x + 4, 4, 4, 2, '#8c1820');
    rect(ctx, 0, 0, WORLD_W, 1, '#c02028');
    // o telão: a moldura preta e o filme passando (parado, desde que a sessão parou)
    rect(ctx, TELA.x - 2, TELA.y - 1, TELA.w + 4, TELA.h + 3, '#101018');
    C.CENAS[filme](ctx, TELA.x, TELA.y + 1, TELA.w, TELA.h);
    // o brilho do telão sobre o palco
    fillEllipse(ctx, TELA.x + TELA.w / 2, PALCO - 6, 70, 8, 'rgba(255,240,220,0.10)');
    rect(ctx, 0, FUNDO - 1, WORLD_W, 1, K);

    // as paredes dos lados (a da porta, com o vão) e a de baixo
    C.pintarLado(ctx, 0, portaNaDireita ? [] : [PORTA], '#5a1c28');
    C.pintarLado(ctx, WORLD_W - C.LADO, portaNaDireita ? [PORTA] : [], '#5a1c28');
    C.pintarFrente(ctx, 0, WORLD_W);
    // a placa de saída, verde, acesa, logo acima da porta
    const sx = portaNaDireita ? WORLD_W - C.LADO - 14 : C.LADO + 2;
    rect(ctx, sx - 1, PORTA.y - 10, 14, 7, K);
    rect(ctx, sx, PORTA.y - 9, 12, 5, '#38c060');
    rect(ctx, sx + 2, PORTA.y - 7, 8, 1, '#d8f8e0');
    // a claridade do corredor, pela porta
    fillEllipse(ctx, portaNaDireita ? WORLD_W - 4 : 4, PORTA.y + PORTA.h / 2, 14, 20, 'rgba(255,230,180,0.10)');
  }

  return {
    nome: `fase-11-sala-${numero}`,
    ...cinemaComum({
      entra: { x: portaNaDireita ? 250 : 6, y: PORTA.y + 20 },
      rota: [{ x: portaNaDireita ? 226 : 30, y: PORTA.y + 20 }],
    }),
    solidos: [
      { x: 0, y: 0, w: WORLD_W, h: FUNDO },
      ...C.solidosLado(0, portaNaDireita ? [] : [PORTA]),
      ...C.solidosLado(WORLD_W - C.LADO, portaNaDireita ? [PORTA] : []),
      { x: 0, y: WORLD_H - C.FRENTE, w: WORLD_W, h: C.FRENTE },
    ],
    props: LINHAS.flatMap((ly) => BLOCOS.map((bx) => ({ tipo: 'fileiraCinema', x: espelho(bx), y: ly }))),
    focos: FOCOS_SALAS_FASE_11[numero].map((f) => ({ ...f, x: espelho(f.x) })),
    passagens: [{
      area: { x: portaNaDireita ? WORLD_W - 14 : 0, y: PORTA.y, w: 14, h: PORTA.h },
      dir: portaNaDireita ? 'right' : 'left',
      destino: portaNaDireita
        ? { mapa: 'fase-11-corredor', x: 92, y: y + 12, dir: 'right' }
        : { mapa: 'fase-11-corredor', x: 154, y: y + 12, dir: 'left' },
    }],
    spawn: portaNaDireita ? { x: 232, y: PORTA.y + 14 } : { x: 14, y: PORTA.y + 14 },
    pintarFundo: pintar,
  };
}

const FASES_11_SALAS = PORTAS_SALAS_FASE_11.map(criarSalaCinema);

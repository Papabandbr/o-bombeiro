// Ratos (as galerias do esgoto, fase 10). Um mapa com "ratos: true" ganha, a cada entrada na
// sala, um novo sorteio: 10% de chance de nenhum rato; senão, de 1 a 3. Eles não passam de
// sala (cada entrada/saída é uma nova contagem).
//
// O ciclo de cada rato: 1 s correndo rápido na direção do herói, 1 s parado, 1 s andando
// devagar para um lado qualquer, e de novo. Encostou no herói: guincha e GRUDA por 2 s (o
// herói anda a 30% da velocidade); depois foge do herói por 2 s.
// - Machado: o golpe que pega um rato solto mata o rato (os grudados não apanham). Só de
//   brandir o machado, os ratos ficam ALUCINADOS (modo ataque): correm rápido tentando pegar o
//   herói por trás, até ele ficar a mais de 3 casas de distância.
// - Extintor: cada vez que o jato é acionado, todos os ratos (até os grudados) largam tudo e
//   fogem do herói por 2 s; o modo ataque acaba.

const Ratos = (function () {
  const RAPIDO = 96; // px/s (o herói anda a PLAYER_SPEED = 72)
  const LENTO = 22;
  const FASE = 1; // cada etapa do ciclo
  const GRUDE = 2;
  const FUGA = 2;
  const LENTIDAO = 0.3; // a velocidade do herói com rato grudado
  const DISTANCIA_ATAQUE = 3 * TILE; // longe assim, o rato alucinado se acalma
  const MORTO = 1.4; // o rato morto some depois disso

  const K = '#101018';
  const PALETA = {
    K, B: '#7a6a60', b: '#54463e', L: '#9a8a80', E: '#101018', n: '#f0a0a8', p: '#e88890', t: '#c89090', f: '#d89098',
  };
  const QUADRO_1 = [
    '..........KK....',
    '....KKKKKKpK....',
    '...KBBLLBBBKKK..',
    '..KBBBBBBBBBEBK.',
    '..KBBBBBBBBBBBnK',
    'ttKbBBBBBBBBBKK.',
    '..tKbbbbbbbbK...',
    '...KfK...KfK....',
  ];
  const QUADRO_2 = [...QUADRO_1.slice(0, 7), '....KfK.KfK.....'];
  const espelhar = (img) => makeCanvas(img.width, img.height, (ctx) => {
    ctx.translate(img.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img, 0, 0);
  });
  const virar = (img) => makeCanvas(img.width, img.height, (ctx) => {
    ctx.translate(0, img.height);
    ctx.scale(1, -1);
    ctx.drawImage(img, 0, 0);
  });
  const DIREITA = [makeSprite(QUADRO_1, PALETA), makeSprite(QUADRO_2, PALETA)];
  const ESQUERDA = DIREITA.map(espelhar);
  const DE_COSTAS = virar(DIREITA[0]); // o rato morto, de barriga para cima

  let lista = [];
  let salaAtual = null;
  let jatoAntes = false;
  let somT = 0;

  // ---------- os sons ----------
  // o guincho: dois ou três piados agudos e curtinhos
  function guinchar(volume = 0.035) {
    const base = rand(2300, 2900);
    const n = Math.random() < 0.5 ? 2 : 3;
    for (let i = 0; i < n; i++) {
      Som.tom({ freq: base + i * 120, freqFinal: base + 500, dur: 0.045, tipo: 'square', volume, atraso: i * 0.07 });
    }
  }
  // as patinhas correndo (com um guincho de vez em quando, sem encher os ouvidos)
  function somDeMovimento() {
    if (somT > 0) return;
    somT = 0.35;
    guinchar(0.025);
    for (let i = 0; i < 4; i++) Som.ruido({ dur: 0.02, volume: 0.03, tipoFiltro: 'highpass', freq: 4000, atraso: i * 0.05 });
  }

  // ---------- o sorteio da sala ----------
  function sortear(mapa, heroi, solidos) {
    lista = [];
    if (!mapa.ratos || Math.random() < 0.1) return;
    const n = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      // um ponto livre do chão, longe da chegada do herói
      for (let tentativa = 0; tentativa < 60; tentativa++) {
        const x = rand(12, WORLD_W - 12);
        const y = rand(14, WORLD_H - 6);
        if (Math.hypot(x - heroi.x, y - heroi.y) < 64 || bloqueado(x, y, solidos)) continue;
        lista.push(novoRato(x, y, i));
        break;
      }
    }
  }

  function novoRato(x, y, i) {
    return {
      x, y, dir: Math.random() < 0.5 ? 1 : -1, animT: Math.random(),
      // o ciclo começa defasado entre eles (um não corre junto com o outro)
      estado: 'pausa', t: FASE * (0.3 + i * 0.35), vx: 0, vy: 0,
      ataque: false, gruda: null,
    };
  }

  const corpo = (r) => ({ x: r.x - 5, y: r.y - 4, w: 10, h: 4 });
  function bloqueado(x, y, solidos) {
    if (x < 4 || x > WORLD_W - 4 || y < 6 || y > WORLD_H - 1) return true;
    const c = { x: x - 5, y: y - 4, w: 10, h: 4 };
    return solidos.some((s) => !s.baixo && rectsIntersect(c, s));
  }

  // ---------- o movimento ----------
  function mover(r, dt, solidos) {
    const nx = r.x + r.vx * dt;
    const ny = r.y + r.vy * dt;
    if (!bloqueado(nx, r.y, solidos)) r.x = nx;
    else r.vx = -r.vx * 0.5;
    if (!bloqueado(r.x, ny, solidos)) r.y = ny;
    else r.vy = -r.vy * 0.5;
    if (Math.abs(r.vx) > 1) r.dir = r.vx > 0 ? 1 : -1;
    r.animT += dt * (Math.hypot(r.vx, r.vy) > 40 ? 3 : 1);
  }
  function apontar(r, tx, ty, vel) {
    const d = Math.hypot(tx - r.x, ty - r.y) || 1;
    r.vx = ((tx - r.x) / d) * vel;
    r.vy = ((ty - r.y) / d) * vel;
  }
  const centroHeroi = (h) => ({ x: h.x + h.w / 2, y: h.y + h.h });

  function entrar(r, estado) {
    r.estado = estado;
    r.t = estado === 'grudado' ? GRUDE : estado === 'fuga' ? FUGA : FASE;
  }

  function atualizarRato(r, dt, heroi, solidos) {
    const h = centroHeroi(heroi);
    if (r.estado === 'morto') {
      r.t -= dt;
      return;
    }
    if (r.estado === 'grudado') {
      // pendurado no herói, balançando
      r.x = h.x + r.gruda.dx + Math.round(Math.sin(r.animT * 25));
      r.y = h.y + r.gruda.dy;
      r.animT += dt;
      r.t -= dt;
      if (r.t <= 0) {
        entrar(r, 'fuga');
        apontar(r, r.x * 2 - h.x, r.y * 2 - h.y, RAPIDO * 0.8);
      }
      return;
    }
    r.t -= dt;
    if (r.estado === 'fuga') {
      // corre para longe do herói (reaponta, para não ficar preso no herói que vem atrás)
      apontar(r, r.x * 2 - h.x, r.y * 2 - h.y, RAPIDO * 0.8);
      mover(r, dt, solidos);
      if (r.t <= 0) entrar(r, 'pausa');
      return;
    }
    const dist = Math.hypot(h.x - r.x, h.y - r.y);
    // atraído pelo machado, o rato vem de onde estiver; depois de chegar perto, só se acalma se
    // o herói se afastar mais de 3 casas
    if (r.ataque && dist <= DISTANCIA_ATAQUE) r.chegou = true;
    if (r.ataque && r.chegou && dist > DISTANCIA_ATAQUE) {
      r.ataque = false;
      r.chegou = false;
    }
    if (r.ataque) {
      // alucinado: tenta cercar o herói e pegá-lo por trás
      const d = DIRS[heroi.dir];
      const atrasX = h.x - d.x * 14;
      const atrasY = h.y - d.y * 10;
      const perto = Math.hypot(atrasX - r.x, atrasY - r.y) < 6;
      apontar(r, perto ? h.x : atrasX, perto ? h.y - 2 : atrasY, RAPIDO);
      mover(r, dt, solidos);
      if (Math.random() < dt * 1.5) somDeMovimento();
    } else if (r.estado === 'rapido') {
      apontar(r, h.x, h.y - 2, RAPIDO);
      mover(r, dt, solidos);
      if (r.t <= 0) {
        entrar(r, 'pausa');
        r.depois = 'lento';
      }
    } else if (r.estado === 'lento') {
      mover(r, dt, solidos);
      if (r.t <= 0) {
        entrar(r, 'pausa');
        r.depois = 'rapido';
      }
    } else { // pausa
      r.vx = 0;
      r.vy = 0;
      if (r.t <= 0) {
        entrar(r, r.depois || 'rapido');
        if (r.estado === 'lento') {
          const a = Math.random() * Math.PI * 2;
          r.vx = Math.cos(a) * LENTO;
          r.vy = Math.sin(a) * LENTO;
        }
        somDeMovimento();
      }
    }
    // encostou no herói: gruda
    const pe = { x: heroi.x, y: heroi.y - 2, w: heroi.w, h: heroi.h + 2 };
    if (rectsIntersect(corpo(r), pe)) {
      r.gruda = { dx: rand(-6, 6), dy: rand(-14, -2) };
      entrar(r, 'grudado');
      guinchar(0.05);
    }
  }

  return {
    // a cada quadro, nas salas com ratos (mapa: a sala; solidos: o que segura todo mundo)
    atualizar(mapa, dt, heroi, solidos) {
      if (mapa.nome !== salaAtual) {
        salaAtual = mapa.nome;
        sortear(mapa, heroi, solidos);
      }
      somT = Math.max(0, somT - dt);
      // cada acionamento do jato espanta todo mundo (até os grudados) e acaba com o ataque
      if (heroi.spraying && !jatoAntes) this.assustar(heroi);
      jatoAntes = !!heroi.spraying;
      lista.forEach((r) => atualizarRato(r, dt, heroi, solidos));
      lista = lista.filter((r) => r.estado !== 'morto' || r.t > 0);
      heroi.lento = lista.some((r) => r.estado === 'grudado') ? LENTIDAO : 1;
    },
    // nova sala, novo jogo: a próxima atualização sorteia de novo
    reiniciar() {
      lista = [];
      salaAtual = null;
      jatoAntes = false;
    },
    assustar(heroi) {
      const h = centroHeroi(heroi);
      let algum = false;
      lista.forEach((r) => {
        if (r.estado === 'morto') return;
        algum = true;
        r.ataque = false;
        r.chegou = false;
        entrar(r, 'fuga');
        apontar(r, r.x * 2 - h.x, r.y * 2 - h.y, RAPIDO * 0.8);
      });
      if (algum) guinchar(0.04);
    },
    // o herói brandiu o machado: os ratos soltos ficam alucinados
    alertar() {
      lista.forEach((r) => {
        if (r.estado === 'morto') return;
        if (!r.ataque) r.chegou = false;
        r.ataque = true;
      });
    },
    // o impacto do machado: mata o rato solto que estiver na área do golpe
    acertar(area, ps) {
      let matou = false;
      lista.forEach((r) => {
        if (r.estado === 'morto' || r.estado === 'grudado' || !rectsIntersect(area, corpo(r))) return;
        r.estado = 'morto';
        r.t = MORTO;
        r.ataque = false;
        matou = true;
        for (let i = 0; i < 8; i++) {
          emit(ps, {
            x: r.x, y: r.y - 3, vx: rand(-40, 40), vy: rand(-50, -10), ay: 200,
            life: rand(0.2, 0.4), colors: ['#a82020', '#701010', '#7a6a60'], fade: false,
          });
        }
      });
      if (matou) Som.tom({ freq: 3200, freqFinal: 1200, dur: 0.18, tipo: 'square', volume: 0.05 });
      return matou;
    },
    // as camadas para desenhar junto do resto da cena (os grudados por cima do herói)
    camadas(ctx, heroi) {
      return lista.map((r) => ({
        y: r.estado === 'grudado' ? heroi.y + heroi.h + 1 : r.y,
        draw: () => {
          const x = Math.round(r.x) - 8;
          const y = Math.round(r.y) - 8;
          if (r.estado === 'morto') {
            ctx.globalAlpha = Math.min(1, r.t / 0.5);
            ctx.drawImage(DE_COSTAS, x, y);
            ctx.globalAlpha = 1;
            return;
          }
          if (r.estado !== 'grudado') fillEllipse(ctx, Math.round(r.x), Math.round(r.y), 6, 2, 'rgba(0,0,0,0.3)');
          const parado = r.estado === 'pausa' && !r.ataque;
          const q = parado ? 0 : Math.floor(r.animT * 8) % 2;
          ctx.drawImage((r.dir > 0 ? DIREITA : ESQUERDA)[q], x, y);
        },
      }));
    },
    // no breu, os olhinhos brilham (vermelhos)
    desenharOlhos(ctx) {
      lista.forEach((r) => {
        if (r.estado === 'morto') return;
        const x = Math.round(r.x) - 8 + (r.dir > 0 ? 12 : 3);
        px(ctx, x, Math.round(r.y) - 5, '#f84838');
      });
    },
    quantos: () => lista.filter((r) => r.estado !== 'morto').length,
    lista: () => lista,
  };
}());

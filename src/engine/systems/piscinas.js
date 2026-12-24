// piscinas — os tanques de água que esvaziam e enchem de novo (fase 9, a estação de tratamento
// de água). Cada sala tem um ciclo só, valendo para todas as piscinas dela:
//
//   'cheia' (cheia s) -> 'descendo' (PISCINA_DESCIDA s: o herói fica parado, para não
//   desperdiçar a janela) -> 'seca' (o tempo de travessia) -> 'subindo' (PISCINA_SUBIDA s) -> 'cheia'
//
// O tempo de 'seca' sai do tamanho da sala: o que o herói leva para atravessar, andando, a maior
// piscina dela (a altura / PLAYER_SPEED) mais uma folga. Dá para atravessar uma piscina seca, mas
// nunca duas seguidas: criarPiscinas confere isso e avisa no console se a planta não deixar.
//
// Pisar na água (cheia, descendo ou subindo) é afundar: fase.js faz a animação e o fim de jogo.
// O ciclo recomeça do zero ('cheia') toda vez que o herói entra na sala.

const PISCINA_DESCIDA = 1.4;
const PISCINA_SUBIDA = 0.5;
const PISCINA_PROFUNDIDADE = 7; // a parede de dentro do tanque, que aparece quando a água desce

const CORES_AGUA_TANQUE = {
  // a água bruta, recém-chegada do rio (os decantadores): verde-musgo
  verde: {
    base: '#3a8a46', clara: '#58ac5c', escura: '#2a6a36', brilho: '#a8dc88', espuma: '#d8f0b8',
    fundo: '#5c6a58', fundoClaro: '#6c7a66', fundoEscuro: '#4a5648', limo: '#4c7a3c',
  },
  // a água já tratada: azul
  azul: {
    base: '#2a78d0', clara: '#58a4f0', escura: '#1c58a8', brilho: '#c8e8f8', espuma: '#f0f8ff',
    fundo: '#6a7484', fundoClaro: '#7a8494', fundoEscuro: '#586070', limo: '#5c6c80',
  },
};

// x0..x1: a largura dos tanques (de parede a parede); piscinas: [{ y, h }]; cheia: segundos de
// água parada; folga: segundos a mais na janela seca, além da travessia
function criarPiscinas({ x0, x1, piscinas, cheia, folga, cor }) {
  const C = CORES_AGUA_TANQUE[cor];
  const W = x1 - x0;
  const lista = [...piscinas].sort((a, b) => a.y - b.y);
  const maior = Math.max(...lista.map((p) => p.h));
  const seca = maior / PLAYER_SPEED + folga;

  // a regra da sala: duas piscinas seguidas (com o chão entre elas) não cabem numa janela
  for (let i = 1; i < lista.length; i++) {
    const a = lista[i - 1];
    const b = lista[i];
    const dist = a.h + (b.y - a.y - a.h) + b.h;
    if (dist / PLAYER_SPEED <= seca) {
      console.warn(`piscinas: dá para atravessar duas seguidas (${dist}px em ${seca.toFixed(2)}s)`);
    }
  }

  let estado = 'cheia';
  let t = 0; // tempo dentro do estado
  let anim = 0; // o balanço da água, sempre correndo

  const DURACAO = { cheia, descendo: PISCINA_DESCIDA, seca, subindo: PISCINA_SUBIDA };
  const PROXIMO = { cheia: 'descendo', descendo: 'seca', seca: 'subindo', subindo: 'cheia' };

  function nivel() {
    if (estado === 'cheia') return 1;
    if (estado === 'seca') return 0;
    const p = clamp(t / DURACAO[estado], 0, 1);
    return estado === 'descendo' ? 1 - p : p;
  }

  // ---------- a água, pré-desenhada ----------
  // quatro quadros do espelho d'água (as ondinhas andando) e quatro estágios das poças que
  // ficam no fundo no fim da descida (e no começo da subida)
  const QUADROS = 4;
  const espelhos = lista.map((p) => Array.from({ length: QUADROS }, (_, q) => makeCanvas(W, p.h, (ctx) => {
    const fase = (q / QUADROS) * Math.PI * 2;
    for (let y = 0; y < p.h; y++) {
      for (let x = 0; x < W; x++) {
        const h = hash2(x * 3 + 11, (y + p.y) * 5);
        let c = C.base;
        // a sombra da borda do tanque na água, em cima
        if (y < 3) c = C.escura;
        else {
          // os reflexos largos e mansos do fundo (manchas mais claras, quase paradas)
          const mancha = Math.sin(x / 19 + y / 7 + fase * 0.25) + Math.sin(x / 11 - y / 5);
          if (mancha > 1.45) c = C.clara;
          else if (mancha < -1.6) c = C.escura;
          // as ondinhas: tracinhos horizontais, em linhas de 5 em 5 px, que andam de lado
          const linha = (y + Math.floor(x / 37) * 2) % 5;
          const onda = Math.sin((x + y * 13) / 4 + fase);
          if (linha === 0 && onda > 0.75) c = C.brilho;
          else if (linha === 1 && onda > 0.55) c = C.escura;
          if (h > 0.992) c = C.brilho;
        }
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    // a espuma na borda de cima, encostada na parede do tanque
    for (let x = 0; x < W; x++) {
      if (hash2(x + q * 5, p.y) > 0.45) {
        ctx.fillStyle = C.espuma;
        ctx.fillRect(x, 0, 1, 1);
      }
    }
  })));
  // as poças: o mesmo espelho, cada vez mais furado (o limiar do ruído sobe)
  const POCAS = 4;
  const pocas = lista.map((p, i) => Array.from({ length: POCAS }, (_, e) => makeCanvas(W, p.h, (ctx) => {
    ctx.drawImage(espelhos[i][0], 0, 0);
    const limiar = 0.25 + e * 0.17;
    for (let y = 0; y < p.h; y++) {
      for (let x = 0; x < W; x++) {
        // ruído grosso (blocos de 4 px), para as poças terem forma de poça
        const n = hash2(Math.floor(x / 4) * 7 + i, Math.floor((y + p.y) / 3) * 13) * 0.7
          + hash2(x, y + p.y) * 0.3;
        if (n < limiar) ctx.clearRect(x, y, 1, 1);
      }
    }
  })));

  // ---------- o tanque vazio (vai no fundo da sala, pintado uma vez) ----------
  function pintarTanques(ctx) {
    lista.forEach((p) => {
      const { y, h } = p;
      // o fundo de concreto molhado, com as juntas e as manchas
      for (let yy = y; yy < y + h; yy++) {
        for (let x = x0; x < x1; x++) {
          const n = hash2(x * 5, yy * 3);
          const junta = (x - x0) % 32 === 0 || (yy - y) % 16 === 15;
          let c = junta ? C.fundoEscuro : n > 0.93 ? C.fundoClaro : n < 0.05 ? C.fundoEscuro : C.fundo;
          if (hash2(Math.floor(x / 6), Math.floor(yy / 4) + 50) > 0.9 && n > 0.4) c = C.limo;
          px(ctx, x, yy, c);
        }
      }
      // a parede de dentro, do lado de cima (a profundidade do tanque), com a marca d'água
      const prof = Math.min(PISCINA_PROFUNDIDADE, h - 2);
      for (let yy = y; yy < y + prof; yy++) {
        for (let x = x0; x < x1; x++) {
          const n = hash2(x * 9, yy * 7);
          px(ctx, x, yy, yy === y + 1 ? C.limo : n > 0.9 ? '#8a8a84' : '#9c9a92');
        }
      }
      rect(ctx, x0, y + prof, W, 1, '#3a3e44');
      // o ralo, no fundo, à direita
      const rx = x1 - 22;
      const ry = y + prof + Math.floor((h - prof) / 2) - 3;
      rect(ctx, rx - 1, ry - 1, 10, 8, PAL.contorno);
      rect(ctx, rx, ry, 8, 6, '#2a2c34');
      for (let i = 0; i < 4; i++) rect(ctx, rx + 1 + i * 2, ry + 1, 1, 4, '#8a8e98');
      // a borda de concreto em volta (o herói pisa por cima dela)
      rect(ctx, x0, y - 2, W, 2, '#c8c4b8');
      rect(ctx, x0, y - 2, W, 1, '#e0dcd0');
      rect(ctx, x0, y + h, W, 2, '#a8a498');
      rect(ctx, x0, y + h + 1, W, 1, '#8a867c');
      // a faixa amarela de "cuidado" no chão, logo antes da borda
      for (let x = x0; x < x1; x++) {
        const cor = Math.floor(x / 4) % 2 ? '#f8d030' : '#2a2620';
        px(ctx, x, y - 4, cor);
        px(ctx, x, y + h + 3, cor);
      }
    });
  }

  // ---------- a água por cima (a cada quadro, antes do herói) ----------
  function pintar(ctx) {
    const nv = nivel();
    if (nv <= 0) return;
    const q = Math.floor(anim * 4) % QUADROS;
    lista.forEach((p, i) => {
      if (nv > 0.3) {
        // a água baixando: o espelho desce e aparece a parede de dentro do tanque
        const desce = Math.round((1 - nv) / 0.7 * PISCINA_PROFUNDIDADE);
        ctx.drawImage(espelhos[i][q], 0, desce, W, p.h - desce, x0, p.y + desce, W, p.h - desce);
        // a linha da beira da água, clarinha
        if (desce > 0) rect(ctx, x0, p.y + desce, W, 1, C.espuma);
      } else {
        // quase seco: só as poças, sumindo
        const e = clamp(Math.floor((0.3 - nv) / 0.3 * POCAS), 0, POCAS - 1);
        ctx.drawImage(pocas[i][e], 0, PISCINA_PROFUNDIDADE, W, p.h - PISCINA_PROFUNDIDADE,
          x0, p.y + PISCINA_PROFUNDIDADE, W, p.h - PISCINA_PROFUNDIDADE);
      }
    });
  }

  // ---------- os efeitos: a água sumindo no ralo e voltando pelos canos ----------
  function efeitos(ps) {
    if (estado === 'descendo') {
      lista.forEach((p) => {
        if (Math.random() > 0.5) return;
        const rx = x1 - 18;
        const ry = p.y + Math.floor(p.h / 2);
        const a = rand(0, Math.PI * 2);
        emit(ps, {
          x: rx + Math.cos(a) * 9, y: ry + Math.sin(a) * 5,
          vx: -Math.sin(a) * 30 - Math.cos(a) * 14, vy: Math.cos(a) * 18 - Math.sin(a) * 8,
          life: rand(0.25, 0.45), colors: [C.espuma, C.brilho, C.clara],
        });
      });
    }
    if (estado === 'subindo' || (estado === 'seca' && t > seca - 0.25)) {
      // a água jorrando da boca do cano, na parede da esquerda
      lista.forEach((p) => {
        for (let i = 0; i < 2; i++) {
          emit(ps, {
            x: x0 + 2, y: p.y + Math.floor(p.h / 2) + rand(-3, 3),
            vx: rand(70, 130), vy: rand(-12, 12), drag: 3,
            life: rand(0.2, 0.4), colors: [C.espuma, C.brilho, C.clara],
          });
        }
      });
    }
  }

  // ---------- os sons ----------
  function somDescida() {
    // o ronco da água indo embora pelo ralo
    Som.ruido({ dur: PISCINA_DESCIDA, volume: 0.12, taxa: 0.7, taxaFinal: 0.3, tipoFiltro: 'lowpass', freq: 900, freqFinal: 160 });
    Som.tom({ freq: 220, freqFinal: 70, dur: PISCINA_DESCIDA, tipo: 'triangle', volume: 0.08 });
  }
  function somSubida() {
    // a comporta abrindo e a água chegando forte
    Som.tom({ freq: 140, dur: 0.08, tipo: 'square', volume: 0.08 });
    Som.ruido({ dur: PISCINA_SUBIDA + 0.2, volume: 0.14, taxa: 0.4, taxaFinal: 0.9, tipoFiltro: 'bandpass', freq: 500, freqFinal: 1600, atraso: 0.05 });
  }

  // ---------- o contador no alto da tela ----------
  // icone (opcional): desenhado à esquerda do texto, na mesma moldura (ex.: a ampulheta)
  function hud(ctx, icone) {
    let texto;
    let cor = '#f8f8f8';
    const resta = Math.max(0, DURACAO[estado] - t);
    if (estado === 'cheia') {
      texto = `ÁGUA DESCE EM ${Math.ceil(resta)}`;
    } else if (estado === 'descendo') {
      texto = 'ÁGUA DESCENDO...';
      cor = '#a8d8f8';
    } else if (estado === 'seca') {
      texto = `ÁGUA VOLTA EM ${resta.toFixed(1).replace('.', ',')}`;
      cor = Math.floor(anim * 8) % 2 ? '#f8d030' : '#f86848';
    } else {
      texto = 'ÁGUA VOLTANDO!';
      cor = '#f86848';
    }
    const iw = icone ? icone.width + 3 : 0;
    const w = FONTE.medir(texto) + iw;
    const x = Math.floor((WORLD_W - w) / 2);
    molduraHud(ctx, x - 2, 5, w + 4, 10);
    if (icone) ctx.drawImage(icone, x, 5);
    FONTE.escrever(ctx, texto, x + iw, 4, cor);
  }

  return {
    pintarTanques,
    pintar,
    hud,
    cores: C,
    reiniciar() {
      estado = 'cheia';
      t = 0;
    },
    // pausado: só as ondinhas andam (ex.: enquanto o herói afunda)
    atualizar(dt, ps, pausado = false) {
      anim += dt;
      if (pausado) return;
      t += dt;
      if (t >= DURACAO[estado]) {
        t -= DURACAO[estado];
        estado = PROXIMO[estado];
        if (estado === 'descendo') somDescida();
        if (estado === 'subindo') somSubida();
      }
      if (ps) efeitos(ps);
    },
    // enquanto a água desce, o herói espera parado
    segura: () => estado === 'descendo',
    // (x, y): o meio dos pés do herói. Com água no tanque, afunda
    afunda(x, y) {
      if (estado === 'seca') return null;
      return lista.find((p) => x >= x0 && x < x1 && y >= p.y && y < p.y + p.h) || null;
    },
    estado: () => estado,
    seca,
  };
}

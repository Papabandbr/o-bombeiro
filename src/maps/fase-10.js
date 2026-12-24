// fase-10 — problemas no esgoto, no centro da cidade. O Gabinete do Prefeito chamou: a rede de
// esgoto entupiu e a chuva está alagando o centro. Na calçada, o funcionário do Município
// entrega o mapa do esgoto (só nesta fase, o START mostra o mapa no lugar da descrição).
//
// O esgoto é uma grade de 10 x 10 salas iguais, escuras, em forma de "+", com o canal de água
// verde rasa correndo no meio; não há bordas: saindo por um lado, entra-se pelo lado oposto
// da grade (screen wrapping), como um labirinto. As salas são todas a mesma (criarSalaEsgoto),
// só a da entrada (a escada de volta para a rua e o lampião) e a sala coletora são diferentes.
//
//   rua -> (o poço de visita aberto na calçada) -> [entrada] direita x4, cima x6 -> [coletora]
//
// Na sala coletora, um bloqueio de latas de lixo entope a boca da galeria e a água fica
// represada no tanque do meio. "A" nas latas: "Desentupir o esgoto?" -> as latas vão para o
// tanque, a água escoa e, de volta à rua, o funcionário agradece (MISSÃO CONCLUÍDA).

const ESGOTO_FASE_10 = (function () {
  const LADO = 10;
  const ENTRADA = { c: 2, r: 8 };
  // o caminho do mapa, a partir da entrada
  const ROTA = ['right', 'right', 'right', 'right', 'up', 'up', 'up', 'up', 'up', 'up'];
  const PASSO = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
  const volta = (n) => ((n % LADO) + LADO) % LADO;
  const CAMINHO = [{ ...ENTRADA }];
  ROTA.forEach((d) => {
    const u = CAMINHO[CAMINHO.length - 1];
    CAMINHO.push({ c: volta(u.c + PASSO[d][0]), r: volta(u.r + PASSO[d][1]) });
  });
  const COLETORA = CAMINHO[CAMINHO.length - 1];
  const nome = (c, r) => `fase-10-esgoto-${volta(c)}-${volta(r)}`;
  // a geometria das salas em cruz: o braço vertical, o horizontal e a face de tijolo das
  // paredes de cima (as de baixo só mostram o topo)
  const G = { VX0: 96, VX1: 160, HY0: 64, HY1: 128, FACE: 20 };
  // o canal (a água rasa) no meio de cada braço
  const CANAL = { cx: 128, cy: 96, meia: 7 };
  return { LADO, ENTRADA, ROTA, CAMINHO, COLETORA, nome, G, CANAL };
}());

// ---------- a interdição ----------
// Sem os cones do poço de visita marcados com a fita (na rua), 2 s depois de o herói entrar
// em qualquer sala do esgoto um curioso desce atrás dele e é fim de jogo (como na fase 9). Ele
// chega pelo braço de baixo da sala onde o herói estiver (todas as salas têm esse vão).
const INVASAO_FASE_10 = {
  npc: 'homem',
  fala: FALAS_FASE_10.curioso,
  prazo: 2,
  soNasSalas: Array.from({ length: ESGOTO_FASE_10.LADO ** 2 },
    (_, i) => ESGOTO_FASE_10.nome(i % ESGOTO_FASE_10.LADO, Math.floor(i / ESGOTO_FASE_10.LADO))),
  entra: { x: 128, y: 190 },
  rota: [{ x: 128, y: 150 }],
};

// ---------- a medalha de São Floriano (o item ultra secreto, ver data/sao-floriano.js) ----------
// Numa sala longe do caminho do mapa: coluna 0, linha 3 da grade (fora da linha da sala
// coletora). Da entrada: 2 para a esquerda e 5 para cima. No chão, no braço de baixo,
// à esquerda do canal. (x, y: o pé da medalha)
const MEDALHA_FASE_10 = { c: 0, r: 3, x: 106, y: 152 };

// ---------- o andamento da fase ----------
const OCORRENCIA_FASE_10 = (function () {
  // as latas de lixo do bloqueio, na boca da galeria da sala coletora (x, y: o canto de cima
  // à esquerda do desenho), na ordem em que o herói tira cada uma, e onde ela cai no tanque
  // (por cima, as deitadas; embaixo, a fileira em pé, que avança para fora da boca)
  const LATAS = [
    { x: 98, y: 103, deitada: true, alvo: { x: 120, y: 58 } },
    { x: 115, y: 102, deitada: true, alvo: { x: 76, y: 86 } },
    { x: 131, y: 103, deitada: true, alvo: { x: 150, y: 56 } },
    { x: 146, y: 104, deitada: true, alvo: { x: 92, y: 60 } },
    { x: 91, y: 112, deitada: false, alvo: { x: 166, y: 84 } },
    { x: 103, y: 114, deitada: false, alvo: { x: 136, y: 80 } },
    { x: 115, y: 113, deitada: false, alvo: { x: 104, y: 92 } },
    { x: 127, y: 114, deitada: false, alvo: { x: 74, y: 62 } },
    { x: 139, y: 113, deitada: false, alvo: { x: 156, y: 96 } },
    { x: 151, y: 112, deitada: false, alvo: { x: 120, y: 98 } },
  ];
  const INTERVALO = 0.35; // uma lata a cada tanto
  const VOO = 0.4; // o voo de cada lata até o tanque
  const ESCOAR = 3.5; // a água represada descendo

  const TAMPA_GOLPES = 3; // a tampa de ferro do poço, emperrada
  const BLOQUEIO_GOLPES = 6; // as batidas no bloqueio até as latas se soltarem

  let orientado = false;
  let mapa = false;
  let entregando = false;
  let desentupido = false;
  let anim = null; // { t, tiradas, caidas, somT }
  let tampaGolpes = 0;
  let bloqueioGolpes = 0;
  let tremorTampa = 0;
  let tremorBloqueio = 0;

  // faíscas do ferro e o pó de ferrugem, a cada machadada
  function faiscas(ps, x, y, dir, qtd) {
    for (let i = 0; i < qtd; i++) {
      emit(ps, {
        x: x + rand(-5, 5), y: y + rand(-3, 3), vx: rand(-50, 50) - dir.x * 20, vy: rand(-70, -20), ay: 240,
        life: rand(0.2, 0.45), colors: ['#ffffff', '#f8d030', '#b8c0cc', '#8a5a30'], fade: false,
      });
    }
  }

  const inicioEscoar = () => LATAS.length * INTERVALO + 0.3;

  function somLata() {
    // o clangor da lata de metal sendo arrancada
    Som.tom({ freq: 620, freqFinal: 380, dur: 0.12, tipo: 'square', volume: 0.06 });
    Som.ruido({ dur: 0.1, volume: 0.08, fonte: 'nes', tipoFiltro: 'highpass', freq: 1800 });
  }
  function somSplash() {
    Som.ruido({ dur: 0.3, volume: 0.09, tipoFiltro: 'lowpass', freq: 900, freqFinal: 300 });
  }

  return {
    LATAS,
    iniciar(salvo) {
      orientado = !!(salvo && salvo.orientado);
      mapa = !!(salvo && salvo.mapa);
      desentupido = !!(salvo && salvo.desentupido);
      tampaGolpes = salvo && salvo.tampaQuebrada ? TAMPA_GOLPES : 0;
      bloqueioGolpes = 0;
      tremorTampa = 0;
      tremorBloqueio = 0;
      entregando = false;
      anim = null;
    },
    ler: () => ({ orientado, mapa, desentupido, tampaQuebrada: tampaGolpes >= TAMPA_GOLPES }),
    get temMapa() { return mapa; },
    get desentupido() { return desentupido; },

    // ---------- a tampa do poço de visita (na rua) ----------
    get tampaQuebrada() { return tampaGolpes >= TAMPA_GOLPES; },
    get tampaGolpes() { return tampaGolpes; },
    tremorTampa: () => tremorTampa,
    // forte: o Machado Mágico, que resolve com um golpe só
    baterNaTampa(ps, dir, x, y, forte) {
      if (tampaGolpes >= TAMPA_GOLPES) return;
      tampaGolpes = forte ? TAMPA_GOLPES : tampaGolpes + 1;
      tremorTampa = 0.22;
      Som.machadoAcerto();
      const fim = tampaGolpes >= TAMPA_GOLPES;
      faiscas(ps, x, y, dir, fim ? 24 : 8 + tampaGolpes * 3);
      if (fim) {
        // a tampa racha e os pedaços caem para o lado
        Som.tom({ freq: 900, freqFinal: 220, dur: 0.4, tipo: 'square', volume: 0.06 });
        Som.ruido({ dur: 0.3, volume: 0.1, fonte: 'nes', tipoFiltro: 'lowpass', freq: 1200 });
      }
    },

    // ---------- o bloqueio de latas (na sala coletora) ----------
    tremorBloqueio: () => tremorBloqueio,
    get bloqueioGolpes() { return bloqueioGolpes; },
    BLOQUEIO_GOLPES,
    baterNoBloqueio(ps, dir, forte) {
      if (anim || desentupido) return;
      bloqueioGolpes = forte ? BLOQUEIO_GOLPES : bloqueioGolpes + 1;
      tremorBloqueio = 0.25;
      Som.machadoAcerto();
      somLata();
      faiscas(ps, 128, 112, dir, 6 + bloqueioGolpes * 2);
      // o golpe também espirra a água represada por cima da pilha
      for (let i = 0; i < 6; i++) {
        emit(ps, {
          x: rand(100, 156), y: 104, vx: rand(-30, 30), vy: rand(-60, -25), ay: 220,
          life: rand(0.2, 0.4), colors: ['#a8d070', '#5c8c38'], fade: false,
        });
      }
      // a última batida solta a pilha: as latas vão para o tanque e a água escoa
      if (bloqueioGolpes >= BLOQUEIO_GOLPES) anim = { t: 0, tiradas: 0, caidas: 0, somT: 0 };
    },

    // ---------- o funcionário do Município ----------
    get falaFuncionario() { return orientado ? FALAS_FASE_10.lembrete : FALAS_FASE_10.orientacao; },
    // desentupido: o agradecimento e o MISSÃO CONCLUÍDA
    get encerraFuncionario() { return desentupido ? FALAS_FASE_10.obrigado : null; },
    orientar() {
      if (orientado) return;
      orientado = true;
      entregando = true;
    },
    // a cada quadro na rua (só roda com a conversa já fechada): entrega o mapa
    entregarMapa() {
      if (!entregando) return;
      entregando = false;
      mapa = true;
      Som.conquista();
      CaixaTexto.abrir(FALAS_FASE_10.obteveMapa);
    },

    // ---------- o bloqueio da sala coletora ----------
    // o "A" no bloqueio: só explica (quem desentope é o machado)
    desentupir() {
      if (anim) return;
      CaixaTexto.abrir(desentupido ? FALAS_FASE_10.desentupido : FALAS_FASE_10.bloqueio);
    },
    ocupado: () => !!anim,
    // os tremores das machadadas vão passando (na rua e na coletora)
    amortecer(dt) {
      tremorTampa = Math.max(0, tremorTampa - dt);
      tremorBloqueio = Math.max(0, tremorBloqueio - dt);
    },
    atualizar(dt, ps) {
      this.amortecer(dt);
      if (!anim) return;
      anim.t += dt;
      // cada lata: arrancada (o clangor), voa e cai no tanque (o splash)
      while (anim.tiradas < LATAS.length && anim.t >= anim.tiradas * INTERVALO) {
        anim.tiradas += 1;
        somLata();
      }
      while (anim.caidas < LATAS.length && anim.t >= anim.caidas * INTERVALO + VOO) {
        const l = LATAS[anim.caidas];
        anim.caidas += 1;
        somSplash();
        if (ps) {
          for (let i = 0; i < 14; i++) {
            emit(ps, {
              x: l.alvo.x + 6 + rand(-4, 4), y: l.alvo.y + 6, vx: rand(-40, 40), vy: rand(-70, -20), ay: 240,
              life: rand(0.25, 0.5), colors: ['#a8d070', '#5c8c38', '#d8f0a8'], fade: false,
            });
          }
        }
      }
      // a água descendo: o ronco da enxurrada saindo pela galeria
      if (anim.t >= inicioEscoar()) {
        anim.somT -= dt;
        if (anim.somT <= 0) {
          anim.somT = 0.3;
          Som.ruido({ dur: 0.45, volume: 0.06, tipoFiltro: 'lowpass', freq: rand(500, 800) });
        }
        if (ps) {
          for (let i = 0; i < 3; i++) {
            emit(ps, {
              x: rand(110, 146), y: 122, vx: rand(-15, 15), vy: rand(20, 60), ay: 60,
              life: rand(0.2, 0.4), colors: ['#d8f0a8', '#8cb850'], fade: false,
            });
          }
        }
      }
      if (anim.t >= inicioEscoar() + ESCOAR) {
        anim = null;
        desentupido = true;
        Som.conquista();
        CaixaTexto.abrir(FALAS_FASE_10.desentupido);
      }
    },
    // o nível da água represada: 1 cheia, 0 escoada
    nivel() {
      if (desentupido) return 0;
      if (!anim) return 1;
      return clamp(1 - (anim.t - inicioEscoar()) / ESCOAR, 0, 1);
    },
    escoando: () => !!anim && anim.t >= inicioEscoar(),
    // onde está cada lata agora: { x, y, estado: 'bloqueio' | 'voando' | 'tanque' }
    lata(i) {
      const l = LATAS[i];
      if (desentupido) return { ...l.alvo, deitada: true, estado: 'tanque' };
      if (!anim || anim.t < i * INTERVALO) return { x: l.x, y: l.y, deitada: l.deitada, estado: 'bloqueio' };
      const p = (anim.t - i * INTERVALO) / VOO;
      if (p >= 1) return { ...l.alvo, deitada: true, estado: 'tanque' };
      return {
        x: Math.round(l.x + (l.alvo.x - l.x) * p),
        y: Math.round(l.y + (l.alvo.y - l.y) * p - Math.sin(Math.PI * p) * 22),
        deitada: p > 0.5,
        estado: 'voando',
      };
    },
  };
}());

// ---------- o mapa do esgoto (no menu do START, no lugar da descrição) ----------
// Cobre só a área do caminho: as colunas e linhas entre a entrada e a sala coletora.
function desenharMapaFase10(ctx, x, y, w, t) {
  const OC = OCORRENCIA_FASE_10;
  if (!OC.temMapa) return false;
  const E = ESGOTO_FASE_10;
  const K = PAL.contorno;
  const CEL = 8;
  // a área do mapa, em salas (a rota não dá a volta na grade, então min/max servem)
  const cs = E.CAMINHO.map((p) => p.c);
  const rs = E.CAMINHO.map((p) => p.r);
  const c0 = Math.min(...cs);
  const r0 = Math.min(...rs);
  const colunas = Math.max(...cs) - c0 + 1;
  const linhas = Math.max(...rs) - r0 + 1;
  const pw = colunas * CEL + 6;
  const ph = linhas * CEL + 6;
  // o papel: amarelado, manchado de umidade, com a borda queimada
  rect(ctx, x - 1, y - 1, pw + 2, ph + 2, K);
  for (let yy = 0; yy < ph; yy++) {
    for (let xx = 0; xx < pw; xx++) {
      const h = hash2(xx * 5 + 3, yy * 7 + 1);
      const borda = xx === 0 || yy === 0 || xx === pw - 1 || yy === ph - 1;
      px(ctx, x + xx, y + yy, borda ? '#a07c48' : h > 0.9 ? '#c8b480' : h < 0.06 ? '#e8dcb0' : '#dccc98');
    }
  }
  const mx = x + 3;
  const my = y + 3;
  const centro = (p) => ({ x: mx + (p.c - c0) * CEL + 4, y: my + (p.r - r0) * CEL + 4 });
  // as galerias da área, todas em cruz, a lápis
  for (let j = 0; j < linhas; j++) {
    for (let i = 0; i < colunas; i++) {
      const cx = mx + i * CEL + 4;
      const cy = my + j * CEL + 4;
      rect(ctx, cx - 4, cy - 1, CEL, 2, '#b49c68');
      rect(ctx, cx - 1, cy - 4, 2, CEL, '#b49c68');
    }
  }
  // o caminho, em tinta vermelha
  for (let k = 1; k < E.CAMINHO.length; k++) {
    const a = centro(E.CAMINHO[k - 1]);
    const b = centro(E.CAMINHO[k]);
    rect(ctx, Math.min(a.x, b.x) - 1, Math.min(a.y, b.y) - 1, Math.abs(a.x - b.x) + 2, Math.abs(a.y - b.y) + 2, '#c02820');
  }
  // a entrada (o poço da escada): uma bolinha verde
  const s = centro(E.CAMINHO[0]);
  rect(ctx, s.x - 2, s.y - 3, 4, 6, '#28a048');
  rect(ctx, s.x - 3, s.y - 2, 6, 4, '#28a048');
  px(ctx, s.x - 1, s.y - 1, '#90e090');
  // a sala coletora: o quadrado com o X, piscando de leve
  const f = centro(E.COLETORA);
  rect(ctx, f.x - 4, f.y - 4, 8, 8, K);
  rect(ctx, f.x - 3, f.y - 3, 6, 6, '#dccc98');
  if (Math.floor(t * 3) % 3 !== 0) {
    for (let d = -2; d <= 2; d++) {
      px(ctx, f.x + d, f.y + d, '#c02820');
      px(ctx, f.x + d, f.y - d, '#c02820');
    }
  }

  // a legenda, à direita
  const lx = x + pw + 6;
  const lw = w - pw - 6;
  let ly = y - 1;
  FONTE.quebrar('MAPA DO ESGOTO', lw).forEach((l) => {
    FONTE.escrever(ctx, l, lx, ly, '#f8d030');
    ly += FONTE.ALTURA_LINHA;
  });
  ly += 2;
  // os ícones da legenda
  rect(ctx, lx + 1, ly + 3, 4, 6, '#28a048');
  rect(ctx, lx, ly + 4, 6, 4, '#28a048');
  FONTE.escrever(ctx, 'Entrada', lx + 9, ly, '#f8f8f8');
  ly += FONTE.ALTURA_LINHA;
  rect(ctx, lx, ly + 2, 7, 7, '#f8f8f8');
  for (let d = -2; d <= 2; d++) {
    px(ctx, lx + 3 + d, ly + 5 + d, '#c02820');
    px(ctx, lx + 3 + d, ly + 5 - d, '#c02820');
  }
  FONTE.escrever(ctx, 'Sala coletora', lx + 9, ly, '#f8f8f8');
  ly += FONTE.ALTURA_LINHA + 2;
  FONTE.quebrar('Ande só pelo caminho vermelho.', lw).forEach((l) => {
    FONTE.escrever(ctx, l, lx, ly, '#f8f8f8');
    ly += FONTE.ALTURA_LINHA;
  });
  return true;
}

// ---------- o esgoto: as salas ----------
const SALAS_ESGOTO_FASE_10 = (function () {
  const E = ESGOTO_FASE_10;
  const { VX0, VX1, HY0, HY1, FACE } = E.G;
  const C = E.CANAL;
  const K = PAL.contorno;
  const TOPO_FACE = HY0 - FACE; // onde começa a face de tijolo das paredes de cima

  // ---------- pincéis ----------
  // o tijolo velho e úmido da face das paredes (y0: o alto da face)
  function tijolo(ctx, x, y, y0, y1) {
    const fy = y - y0;
    const fileira = Math.floor(fy / 4);
    const desloc = fileira % 2 ? 4 : 0;
    let c;
    if (fy % 4 === 3 || (x + desloc) % 8 === 7) c = '#2a221c';
    else c = hash2(Math.floor((x + desloc) / 8), fileira * 3) > 0.6 ? '#6a4e3a' : '#5c4232';
    // o limo verde escorrendo do pé da parede
    const limo = y1 - y <= 3 || (y1 - y <= 3 + Math.floor(hash2(x, 41) * 9) && hash2(x, 17) > 0.7);
    if (limo) c = hash2(x, y) > 0.5 ? '#3a5a2a' : '#2e4a22';
    px(ctx, x, y, c);
  }
  // o topo das paredes (visto de cima): breu com a textura de pedra
  function topo(ctx, x, y) {
    const h = hash2(x * 9, y * 7);
    px(ctx, x, y, h > 0.9 ? '#262822' : h < 0.05 ? '#1a1b17' : '#20221d');
  }
  // o piso de concreto da galeria: sujo, com rachaduras e manchas de limo
  function piso(ctx, x, y) {
    const h = hash2(x * 3 + 11, y * 5 + 7);
    let c = h > 0.92 ? '#5e6258' : h < 0.06 ? '#44483f' : '#52564c';
    if (hash2(Math.floor(x / 6), Math.floor(y / 6) + 50) > 0.86 && h > 0.4) c = '#3e5034';
    if ((x + y * 3) % 61 === 0 || (x * 2 - y) % 83 === 0) c = '#3a3e36';
    px(ctx, x, y, c);
  }
  // o leito do canal (por baixo da água que corre)
  function leito(ctx, x, y, d) {
    px(ctx, x, y, Math.abs(d) === C.meia ? '#30342a' : hash2(x, y * 3) > 0.8 ? '#2a3a22' : '#24321e');
  }

  // a água verde rasa correndo: quadros prontos, para não pintar pixel a pixel a cada quadro.
  // "onde(x, y)" diz se o ponto é canal horizontal ('h'), vertical ('v') ou nada
  function quadrosDeAgua(onde) {
    const pontos = [];
    for (let y = 0; y < WORLD_H; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const o = onde(x, y);
        if (o) pontos.push([x, y, o]);
      }
    }
    return Array.from({ length: 8 }, (_, q) => makeCanvas(WORLD_W, WORLD_H, (ctx) => {
      pontos.forEach(([x, y, o]) => {
        const d = o === 'h' ? y - C.cy : x - C.cx;
        if (Math.abs(d) >= C.meia) return;
        // horizontal corre para a direita; vertical, para baixo
        const fase = o === 'h' ? x - q * 2 + Math.floor(d * 2.5) : y - q * 2 + Math.floor(d * 2.5);
        const m = ((fase % 11) + 11) % 11;
        let c = '#3e6a2a';
        if (Math.abs(d) === C.meia - 1) c = '#2c4a1e';
        else if (m === 0 && hash2(x, y + q) > 0.35) c = '#9cc860';
        else if (m < 3) c = '#4e7e32';
        else if (hash2(x * 7, y + q * 13) > 0.97) c = '#6c9c40';
        px(ctx, x, y, c);
      });
    }));
  }
  const quadroAgora = () => Math.floor(performance.now() / 110) % 8;

  // ---------- a sala em cruz (todas iguais) ----------
  const naCruz = (x, y) => (x >= VX0 && x < VX1) || (y >= HY0 && y < HY1);
  const canalCruz = (x, y) => {
    if (!naCruz(x, y)) return null;
    if (Math.abs(y - C.cy) < C.meia) return 'h';
    if (Math.abs(x - C.cx) < C.meia) return 'v';
    return null;
  };
  const AGUA_CRUZ = quadrosDeAgua(canalCruz);

  const FUNDO_CRUZ = makeCanvas(WORLD_W, WORLD_H, (ctx) => {
    for (let y = 0; y < WORLD_H; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        if (naCruz(x, y)) {
          const dh = (y >= HY0 && y < HY1) ? y - C.cy : 99;
          const dv = (x >= VX0 && x < VX1) ? x - C.cx : 99;
          const d = Math.abs(dh) < Math.abs(dv) ? dh : dv;
          if (Math.abs(d) <= C.meia) leito(ctx, x, y, d);
          else piso(ctx, x, y);
        } else if (y < HY0 && y >= TOPO_FACE) tijolo(ctx, x, y, TOPO_FACE, HY0 - 1);
        else topo(ctx, x, y);
      }
    }
    // a sombra das paredes de cima no chão
    for (let x = 0; x < WORLD_W; x++) {
      if (x >= VX0 && x < VX1) continue;
      for (let y = HY0; y < HY0 + 3; y++) if ((x + y) % 2 === 0 || y === HY0) px(ctx, x, y, '#2c2e28');
    }
    // os contornos: o alto da face, as quinas dos blocos e a borda dos blocos de baixo
    rect(ctx, 0, TOPO_FACE, VX0, 1, K);
    rect(ctx, VX1, TOPO_FACE, WORLD_W - VX1, 1, K);
    rect(ctx, VX0 - 1, 0, 1, HY0, K);
    rect(ctx, VX1, 0, 1, HY0, K);
    rect(ctx, 0, HY1, VX0, 1, K);
    rect(ctx, VX1, HY1, WORLD_W - VX1, 1, K);
    rect(ctx, 0, HY1 + 1, VX0 - 1, 1, '#32342c');
    rect(ctx, VX1 + 1, HY1 + 1, WORLD_W - VX1 - 1, 1, '#32342c');
    rect(ctx, VX0 - 1, HY1, 1, WORLD_H - HY1, K);
    rect(ctx, VX1, HY1, 1, WORLD_H - HY1, K);
    // a boca de um cano na parede de cima, à direita, com o fio d'água escorrendo
    const cx = 204;
    const cy = TOPO_FACE + 7;
    fillEllipse(ctx, cx, cy, 6, 5, K);
    fillEllipse(ctx, cx, cy, 5, 4, '#6c7068');
    fillEllipse(ctx, cx, cy + 1, 3, 2, '#101210');
    px(ctx, cx - 3, cy - 2, '#9ca094');
    for (let y = cy + 3; y < HY0 + 4; y++) {
      px(ctx, cx + (y % 5 === 0 ? 1 : 0), y, y % 3 ? '#5c8c38' : '#8cb850');
    }
    fillEllipse(ctx, cx, HY0 + 5, 4, 2, '#3e6a2a');
    // uma grade de ralo no piso de cada braço (as mesmas em toda sala)
    [[104, 70], [146, 116], [24, 112], [224, 70], [104, 18], [146, 170]].forEach(([gx, gy]) => {
      rect(ctx, gx - 1, gy - 1, 8, 6, K);
      rect(ctx, gx, gy, 6, 4, '#2a2c28');
      for (let i = 1; i < 6; i += 2) rect(ctx, gx + i, gy, 1, 4, '#5c6058');
    });
  });

  const SOLIDOS_CRUZ = [
    { x: 0, y: 0, w: VX0, h: HY0 },
    { x: VX1, y: 0, w: WORLD_W - VX1, h: HY0 },
    { x: 0, y: HY1, w: VX0, h: WORLD_H - HY1 },
    { x: VX1, y: HY1, w: WORLD_W - VX1, h: WORLD_H - HY1 },
  ];

  // ---------- a sala da entrada: a escada e o lampião ----------
  const ESCADA = { x: 40, w: 14 };
  function pintarEscada(ctx) {
    // o poço por onde se desceu, no teto (visto de cima, a claridade lá no alto)
    const ex = ESCADA.x + ESCADA.w / 2;
    const ey = 22;
    fillEllipse(ctx, ex, ey, 13, 11, K);
    fillEllipse(ctx, ex, ey, 12, 10, '#3a3c34');
    fillEllipse(ctx, ex, ey, 10, 8, '#6c7484');
    fillEllipse(ctx, ex, ey - 1, 7, 5, '#9aa4b4');
    fillEllipse(ctx, ex, ey - 2, 4, 2, '#c8d0dc');
    // os trilhos e os degraus, do poço até o chão
    const x0 = ESCADA.x;
    const x1 = ESCADA.x + ESCADA.w - 2;
    rect(ctx, x0 - 1, ey, 4, HY0 - ey, K);
    rect(ctx, x1 - 1, ey, 4, HY0 - ey, K);
    rect(ctx, x0, ey, 2, HY0 - ey, '#8c949c');
    rect(ctx, x1, ey, 2, HY0 - ey, '#8c949c');
    rect(ctx, x0, ey, 1, HY0 - ey, '#c0c8d0');
    rect(ctx, x1, ey, 1, HY0 - ey, '#c0c8d0');
    for (let y = ey + 3; y < HY0 - 1; y += 4) {
      rect(ctx, x0 + 2, y, x1 - x0 - 2, 2, K);
      rect(ctx, x0 + 2, y, x1 - x0 - 2, 1, '#a8b0b8');
    }
    // a claridade do poço caindo no chão, ao pé da escada
    for (let y = HY0; y < HY0 + 14; y++) {
      for (let x = x0 - 6; x < x1 + 8; x++) {
        if (((x - ex) / 14) ** 2 + ((y - HY0 - 4) / 9) ** 2 < 1 && (x + y) % 2 === 0) px(ctx, x, y, '#6c7068');
      }
    }
  }
  // os lampiões que os colegas deixaram pendurados na parede, um de cada lado da escada
  const LAMPIOES = [{ x: 22, y: TOPO_FACE + 6 }, { x: 68, y: TOPO_FACE + 6 }];
  function pintarLampiao(ctx, { x, y }) {
    rect(ctx, x + 2, y - 3, 1, 3, '#5c6058');
    rect(ctx, x, y - 1, 5, 1, K);
    rect(ctx, x - 1, y, 7, 8, K);
    rect(ctx, x, y + 1, 5, 6, '#f8d060');
    rect(ctx, x + 1, y + 2, 3, 4, '#fff4c0');
    rect(ctx, x, y + 3, 5, 1, '#c89838');
    rect(ctx, x - 1, y + 8, 7, 1, '#3a3c34');
  }

  // ---------- a sala coletora ----------
  const PAREDE_TOPO = 26; // a parede de cima: o topo e a face de tijolo
  const FACE_COL = 16;
  const LADOS = 16; // as paredes dos lados e a de baixo
  const TANQUE = { x: 64, y: 40, w: 128, h: 72 }; // o tanque onde a água fica represada
  const BORDA = 4; // a mureta de concreto em volta do tanque
  const BOCA = { x: 104, w: 48 }; // a boca da galeria, na mureta de baixo (com a grade)
  const naColetora = (x, y) => {
    if (y < PAREDE_TOPO && !(x >= VX0 && x < VX1)) return false;
    if (x < LADOS && !(y >= HY0 && y < HY1)) return false;
    if (x >= WORLD_W - LADOS && !(y >= HY0 && y < HY1)) return false;
    if (y >= WORLD_H - LADOS && !(x >= VX0 && x < VX1)) return false;
    return true;
  };
  const noTanque = (x, y) => x >= TANQUE.x - BORDA && x < TANQUE.x + TANQUE.w + BORDA
    && y >= TANQUE.y - BORDA && y < TANQUE.y + TANQUE.h + BORDA;
  // os canais da coletora: os de cima, da esquerda e da direita chegam no tanque; o de baixo
  // sai pela boca (seco enquanto a boca está entupida)
  const canalEntra = (x, y) => {
    if (!naColetora(x, y) || noTanque(x, y)) return null;
    if (Math.abs(y - C.cy) < C.meia) return 'h';
    if (Math.abs(x - C.cx) < C.meia && y < TANQUE.y) return 'v';
    return null;
  };
  const canalSai = (x, y) => {
    if (!naColetora(x, y) || noTanque(x, y)) return null;
    return Math.abs(x - C.cx) < C.meia && y >= TANQUE.y + TANQUE.h ? 'v' : null;
  };
  const AGUA_ENTRA = quadrosDeAgua(canalEntra);
  const AGUA_SAI = quadrosDeAgua(canalSai);

  const FUNDO_COLETORA = makeCanvas(WORLD_W, WORLD_H, (ctx) => {
    for (let y = 0; y < WORLD_H; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        if (!naColetora(x, y)) {
          if (y < PAREDE_TOPO && y >= PAREDE_TOPO - FACE_COL && x >= LADOS && x < WORLD_W - LADOS) {
            tijolo(ctx, x, y, PAREDE_TOPO - FACE_COL, PAREDE_TOPO - 1);
          } else topo(ctx, x, y);
        } else if (canalEntra(x, y) || canalSai(x, y)) {
          const d = canalEntra(x, y) === 'h' ? y - C.cy : x - C.cx;
          leito(ctx, x, y, d);
        } else piso(ctx, x, y);
      }
    }
    // a parede de cima: o contorno e a sombra no chão
    rect(ctx, LADOS, PAREDE_TOPO - FACE_COL, VX0 - LADOS, 1, K);
    rect(ctx, VX1, PAREDE_TOPO - FACE_COL, WORLD_W - LADOS - VX1, 1, K);
    for (let x = LADOS; x < WORLD_W - LADOS; x++) {
      if (x >= VX0 && x < VX1) continue;
      for (let y = PAREDE_TOPO; y < PAREDE_TOPO + 3; y++) if ((x + y) % 2 === 0 || y === PAREDE_TOPO) px(ctx, x, y, '#2c2e28');
    }
    rect(ctx, VX0 - 1, 0, 1, PAREDE_TOPO, K);
    rect(ctx, VX1, 0, 1, PAREDE_TOPO, K);
    // as paredes dos lados e a de baixo
    rect(ctx, LADOS - 1, PAREDE_TOPO - FACE_COL, 1, HY0 - PAREDE_TOPO + FACE_COL, K);
    rect(ctx, LADOS - 1, HY1, 1, WORLD_H - LADOS - HY1 + 1, K);
    rect(ctx, WORLD_W - LADOS, PAREDE_TOPO - FACE_COL, 1, HY0 - PAREDE_TOPO + FACE_COL, K);
    rect(ctx, WORLD_W - LADOS, HY1, 1, WORLD_H - LADOS - HY1 + 1, K);
    rect(ctx, 0, HY0 - 1, LADOS, 1, K);
    rect(ctx, 0, HY1, LADOS, 1, K);
    rect(ctx, WORLD_W - LADOS, HY0 - 1, LADOS, 1, K);
    rect(ctx, WORLD_W - LADOS, HY1, LADOS, 1, K);
    rect(ctx, LADOS, WORLD_H - LADOS, VX0 - LADOS, 1, K);
    rect(ctx, VX1, WORLD_H - LADOS, WORLD_W - LADOS - VX1, 1, K);
    rect(ctx, VX0 - 1, WORLD_H - LADOS, 1, LADOS, K);
    rect(ctx, VX1, WORLD_H - LADOS, 1, LADOS, K);

    // o tanque: a mureta de concreto, a parede de dentro (a do fundo aparece) e o lodo no fundo
    const { x: tx, y: ty, w: tw, h: th } = TANQUE;
    rect(ctx, tx - BORDA - 1, ty - BORDA - 1, tw + BORDA * 2 + 2, th + BORDA * 2 + 2, K);
    for (let y = ty - BORDA; y < ty + th + BORDA; y++) {
      for (let x = tx - BORDA; x < tx + tw + BORDA; x++) {
        const h = hash2(x * 3, y * 5);
        px(ctx, x, y, h > 0.9 ? '#8c9086' : h < 0.08 ? '#6a6e64' : '#7a7e74');
      }
    }
    rect(ctx, tx - BORDA, ty - BORDA, tw + BORDA * 2, 1, '#a0a498');
    for (let y = ty; y < ty + th; y++) {
      for (let x = tx; x < tx + tw; x++) {
        let c;
        if (y < ty + 12) c = (y - ty) % 4 === 3 ? '#3a3e36' : hash2(x, y) > 0.85 ? '#4e5248' : '#44483f';
        else {
          const h = hash2(x * 5 + 1, y * 3 + 2);
          c = h > 0.9 ? '#3a4430' : h < 0.1 ? '#20281a' : '#2c3424';
        }
        px(ctx, x, y, c);
      }
    }
    rect(ctx, tx, ty, tw, 1, K);
    rect(ctx, tx, ty + 12, tw, 1, '#1c2018');
    // as marcas da água nas paredes do tanque (até onde ela já chegou)
    for (let x = tx; x < tx + tw; x++) if (hash2(x, 3) > 0.3) px(ctx, x, ty + 3, '#3e5034');
    // a boca da galeria: o vão na mureta de baixo, com a grade de ferro
    const by = ty + th;
    rect(ctx, BOCA.x, by - 1, BOCA.w, BORDA + 2, '#141812');
    for (let x = BOCA.x + 2; x < BOCA.x + BOCA.w - 1; x += 4) {
      rect(ctx, x, by - 1, 2, BORDA + 2, K);
      px(ctx, x, by - 1, '#7c848c');
      px(ctx, x, by, '#5c646c');
    }
    rect(ctx, BOCA.x - 1, by - 1, 1, BORDA + 2, K);
    rect(ctx, BOCA.x + BOCA.w, by - 1, 1, BORDA + 2, K);
    // a grade de luz no teto (de cima, um fio de claridade cai no tanque)
    [[60, 24], [196, 24]].forEach(([gx, gy]) => {
      rect(ctx, gx - 1, gy - 9, 10, 8, K);
      rect(ctx, gx, gy - 8, 8, 6, '#3a4048');
      for (let i = 1; i < 8; i += 2) rect(ctx, gx + i, gy - 8, 1, 6, '#141618');
    });
  });

  // ---------- as latas de lixo ----------
  const PAL_LATA = { K: '#101018', L: '#d0d4d8', M: '#9098a0', D: '#5c646c', d: '#3c4248', R: '#8a5a30' };
  const LATA_EM_PE = makeSprite([
    '....KKKK....',
    '..KKLLLLKK..',
    '.KLLMMMMMDK.',
    'KKKKKKKKKKKK',
    '.KLMMRMMMDK.',
    '.KLMKMMKMDK.',
    '.KLMKMMKMDK.',
    '.KLMMMMMMDK.',
    '.KKKKKKKKKK.',
    '.KLMMMMRMDK.',
    '.KLMKMMKMDK.',
    '.KLMKMMKMDK.',
    '.KLMMMMMMDK.',
    '..KKKKKKKK..',
  ], PAL_LATA);
  const LATA_DEITADA = makeSprite([
    '.KKKKKKKKKKKK...',
    'KLLKLLLLKLLLKKK.',
    'KMMKMMRMKMMMKDdK',
    'KMMKMMMMKMMMKddK',
    'KMMKMMMMKMMRKDdK',
    'KDDKDDDDKDDDKDDK',
    '.KKKKKKKKKKKKKK.',
  ], PAL_LATA);
  // o saco de lixo preto preso no meio das latas
  function pintarSaco(ctx, x, y) {
    fillEllipse(ctx, x, y, 7, 5, K);
    fillEllipse(ctx, x, y, 6, 4, '#2a2c34');
    px(ctx, x - 2, y - 2, '#5a5c68');
    px(ctx, x - 1, y - 2, '#4a4c58');
    rect(ctx, x - 1, y - 6, 2, 2, '#2a2c34');
  }
  function pintarLata(ctx, l, dx = 0) {
    ctx.drawImage(l.deitada ? LATA_DEITADA : LATA_EM_PE, l.x + dx, l.y);
  }

  function pintarColetora(ctx) {
    const OC = OCORRENCIA_FASE_10;
    const n = OC.nivel();
    const q = quadroAgora();
    ctx.drawImage(AGUA_ENTRA[q], 0, 0);
    // o canal de baixo: seco enquanto a boca está entupida; com a enxurrada, corre forte
    if (OC.escoando() || OC.desentupido) ctx.drawImage(AGUA_SAI[q], 0, 0);
    const latas = OC.LATAS.map((_, i) => OC.lata(i));
    // as latas que já caíram no tanque ficam por baixo da água
    latas.filter((l) => l.estado === 'tanque').forEach((l) => pintarLata(ctx, l));
    // a água represada: verde-escura, com a sujeira boiando; descendo, aparece a parede de dentro
    const { x: tx, y: ty, w: tw, h: th } = TANQUE;
    if (n > 0) {
      const topoAgua = ty + Math.round((1 - n) * 14);
      ctx.globalAlpha = 0.5 + 0.45 * n;
      rect(ctx, tx, topoAgua, tw, ty + th - topoAgua, '#2a4a20');
      ctx.globalAlpha = 1;
      const t = performance.now() / 1000;
      // as ondinhas e o reflexo
      for (let k = 0; k < 18; k++) {
        const wx = tx + 4 + Math.floor(hash2(k, 7) * (tw - 14));
        const wy = topoAgua + 4 + Math.floor(hash2(k, 9) * (ty + th - topoAgua - 8));
        const dx = Math.round(Math.sin(t * 1.5 + k) * 2);
        rect(ctx, wx + dx, wy, 5, 1, '#4e7e32');
        if (k % 3 === 0) rect(ctx, wx + dx + 1, wy - 1, 3, 1, '#78a848');
      }
      rect(ctx, tx, topoAgua, tw, 1, '#78a848');
      // o lixo boiando (garrafas e sacolas), só com o tanque cheio
      if (n > 0.6) {
        [[78, 52], [150, 70], [108, 92], [172, 98], [92, 74]].forEach(([bx, by], k) => {
          const dy = Math.round(Math.sin(t * 2 + k) * 0.6);
          if (k % 2) {
            rect(ctx, bx, by + dy, 5, 2, '#5c8ca8');
            px(ctx, bx + 5, by + dy, '#c8e0f0');
          } else {
            rect(ctx, bx, by + dy, 4, 3, '#d8d8c8');
            px(ctx, bx + 1, by + dy, '#f8f8f0');
          }
        });
      }
    }
    // a enxurrada passando pela grade da boca
    if (OC.escoando()) {
      const t = performance.now() / 1000;
      for (let x = BOCA.x; x < BOCA.x + BOCA.w; x++) {
        for (let y = ty + th - 3; y < ty + th + BORDA + 2; y++) {
          if (x % 4 === 2 || x % 4 === 3) continue; // as barras da grade
          const m = ((Math.floor(y - t * 60 + x * 0.3) % 5) + 5) % 5;
          px(ctx, x, y, m === 0 ? '#d8f0a8' : m < 2 ? '#8cb850' : '#4e7e32');
        }
      }
    }
    // o bloqueio (as latas que ainda estão na boca), com os sacos entre elas
    const restam = latas.filter((l) => l.estado === 'bloqueio').length;
    if (restam > 0) pintarSaco(ctx, 128, 110);
    if (restam > 4) {
      pintarSaco(ctx, 104, 108);
      pintarSaco(ctx, 154, 108);
    }
    // a pilha treme a cada machadada (as de cima, mais; alternando o lado de cada uma)
    const tb = OC.tremorBloqueio();
    const lado = tb > 0 ? (Math.floor(tb * 50) % 2 ? 1 : -1) : 0;
    latas.filter((l) => l.estado === 'bloqueio').sort((a, b) => a.y - b.y)
      .forEach((l, i) => pintarLata(ctx, l, lado * (i % 2 ? -1 : 1) * (l.deitada ? 2 : 1)));
    latas.filter((l) => l.estado === 'voando').forEach((l) => pintarLata(ctx, l));
  }

  const SOLIDOS_COLETORA = [
    { x: 0, y: 0, w: VX0, h: PAREDE_TOPO },
    { x: VX1, y: 0, w: WORLD_W - VX1, h: PAREDE_TOPO },
    { x: 0, y: 0, w: LADOS, h: HY0 },
    { x: 0, y: HY1, w: LADOS, h: WORLD_H - HY1 },
    { x: WORLD_W - LADOS, y: 0, w: LADOS, h: HY0 },
    { x: WORLD_W - LADOS, y: HY1, w: LADOS, h: WORLD_H - HY1 },
    { x: 0, y: WORLD_H - LADOS, w: VX0, h: LADOS },
    { x: VX1, y: WORLD_H - LADOS, w: WORLD_W - VX1, h: LADOS },
    // o tanque (com a mureta) e o bloqueio de latas na boca
    { x: TANQUE.x - BORDA, y: TANQUE.y - BORDA, w: TANQUE.w + BORDA * 2, h: TANQUE.h + BORDA * 2 },
    { x: 90, y: 112, w: 74, h: 16 },
  ];

  // ---------- montando a grade de 10 x 10 ----------
  const OC = OCORRENCIA_FASE_10;
  const RUA = { mapa: 'fase-10-rua', x: 214, y: 96, dir: 'right' };

  function criarSala(c, r) {
    const entrada = c === E.ENTRADA.c && r === E.ENTRADA.r;
    const coletora = c === E.COLETORA.c && r === E.COLETORA.r;
    const sala = {
      nome: E.nome(c, r),
      tileset: TILESET_URBANO,
      grade: Array.from({ length: WORLD_ROWS }, () => 's'.repeat(WORLD_COLS)),
      focos: [],
      props: [],
      escuro: true,
      // sem bordas: cada lado dá no lado oposto da sala vizinha, e a grade dá a volta
      vizinhos: {
        left: E.nome(c - 1, r),
        right: E.nome(c + 1, r),
        up: E.nome(c, r - 1),
        down: E.nome(c, r + 1),
      },
      spawn: { x: 123, y: 92 },
      get sorteio() { return OC; },
      mapaNoMenu: desenharMapaFase10,
      // sem a interdição do poço lá em cima, um curioso desce atrás do herói
      isolar: 'fase-10-rua',
      invasao: INVASAO_FASE_10,
    };
    if (coletora) {
      return {
        ...sala,
        // desentupido, o bloqueio de latas sai do caminho (vale na próxima entrada na sala)
        get solidos() { return OC.desentupido ? SOLIDOS_COLETORA.slice(0, -1) : SOLIDOS_COLETORA; },
        spawn: { x: 123, y: 160 },
        // a claridade que cai das grades do teto, fraquinha, sobre o tanque
        luzes: [{ x: 128, y: 76, rx: 70, ry: 46, forca: 0.7 }],
        pontos: [{ x: 88, y: 100, w: 78, h: 34, interacao: 'doMapa', usar: () => OC.desentupir() }],
        // o bloqueio só sai no machado, depois de várias batidas
        alvosMachado: [{
          area: { x: 88, y: 98, w: 78, h: 32 },
          ativo: () => !OC.desentupido && !OC.ocupado(),
          bater: (ps, dir, forte) => OC.baterNoBloqueio(ps, dir, forte),
        }],
        efeitos: (dt, ps) => OC.atualizar(dt, ps),
        pintarChao: pintarColetora,
        pintarFundo(ctx) { ctx.drawImage(FUNDO_COLETORA, 0, 0); },
      };
    }
    const cruz = {
      ...sala,
      solidos: SOLIDOS_CRUZ,
      // de 1 a 3 ratos (ou nenhum, 10%), sorteados a cada entrada; não na entrada nem na coletora
      ratos: !entrada,
      ...(entrada ? {
        spawn: { x: 42, y: 68 },
        // a escada de volta para a rua: empurrando para cima, ao pé dela
        passagens: [{ area: { x: ESCADA.x, y: HY0, w: ESCADA.w, h: 6 }, dir: 'up', destino: RUA }],
        // os lampiões dos dois lados da escada e a claridade do poço
        luzes: [
          ...LAMPIOES.map((l) => ({ x: l.x + 2, y: l.y + 10, rx: 54, ry: 40, forca: 1.3 })),
          { x: ESCADA.x + 7, y: HY0 + 2, rx: 22, ry: 16, forca: 0.9 },
        ],
      } : {}),
      pintarChao: (ctx) => ctx.drawImage(AGUA_CRUZ[quadroAgora()], 0, 0),
      pintarFundo(ctx) {
        ctx.drawImage(FUNDO_CRUZ, 0, 0);
        if (entrada) {
          pintarEscada(ctx);
          LAMPIOES.forEach((l) => pintarLampiao(ctx, l));
        }
      },
    };
    // a medalha de São Floriano, caída no chão do braço de baixo (só até ser pega; ela vale
    // para o jogo todo, não só para esta fase)
    if (c === MEDALHA_FASE_10.c && r === MEDALHA_FASE_10.r) {
      const { x, y } = MEDALHA_FASE_10;
      cruz.pintarChao = (ctx) => {
        ctx.drawImage(AGUA_CRUZ[quadroAgora()], 0, 0);
        if (!SaoFloriano.encontrada()) SaoFloriano.pintarNoChao(ctx, x, y);
      };
      // um leve brilho, mesmo no escuro: uma claridade fraquinha em volta dela e a faísca que
      // passa de vez em quando, por cima do breu
      cruz.luzes = () => (SaoFloriano.encontrada() ? [] : [{ x, y: y - 6, rx: 11, ry: 9, forca: 0.55 }]);
      cruz.pintarSobreEscuro = (ctx) => {
        if (!SaoFloriano.encontrada()) SaoFloriano.brilhoNoChao(ctx, x, y);
      };
      Object.defineProperty(cruz, 'pontos', {
        get: () => (SaoFloriano.encontrada() ? [] : [{
          x: x - 8, y: y - 12, w: 16, h: 16, interacao: 'doMapa', usar: (equip) => SaoFloriano.pegar(equip),
        }]),
      });
    }
    return cruz;
  }

  const salas = [];
  for (let r = 0; r < E.LADO; r++) for (let c = 0; c < E.LADO; c++) salas.push(criarSala(c, r));
  return salas;
}());

// ---------- a rua: o centro da cidade, alagado pela chuva ----------
const FASE_10_RUA = (function () {
  const OC = OCORRENCIA_FASE_10;
  const K = PAL.contorno;
  const BASE = 80; // o pé das fachadas
  const POCO = { x: 204, y: 98 }; // o poço de visita aberto na calçada (a descida ao esgoto)

  // ---------- as fachadas ----------
  function pintarCeu(ctx) {
    for (let y = 0; y < BASE; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const nuvem = hash2(Math.floor(x / 12), Math.floor(y / 5)) > 0.55;
        px(ctx, x, y, nuvem ? '#4c5462' : (y % 7 === 0 && hash2(x, y) > 0.6) ? '#6c7484' : '#5a6272');
      }
    }
  }

  // os tijolos e as janelas de um prédio
  function janela(ctx, x, y, w, h, acesa) {
    rect(ctx, x - 1, y - 1, w + 2, h + 2, K);
    rect(ctx, x, y, w, h, acesa ? '#f0d890' : '#2a3848');
    if (!acesa) {
      px(ctx, x + 1, y + 1, '#6a8098');
      px(ctx, x + 2, y + 2, '#6a8098');
    } else rect(ctx, x, y + h - 2, w, 2, '#c8a860');
    rect(ctx, x + Math.floor(w / 2), y, 1, h, K);
    rect(ctx, x - 2, y + h + 1, w + 4, 2, '#c8c0b0');
  }

  function pintarPadaria(ctx) {
    // tijolo vermelho, 2 andares, a padaria no térreo
    const x0 = 0;
    const x1 = 86;
    for (let y = 12; y < BASE; y++) {
      for (let x = x0; x < x1; x++) {
        const fil = Math.floor(y / 4);
        const junta = y % 4 === 0 || (x + (fil % 2 ? 4 : 0)) % 8 === 0;
        px(ctx, x, y, junta ? '#7a3a2c' : hash2(x, y) > 0.9 ? '#a85a44' : '#9a4a38');
      }
    }
    rect(ctx, x0, 9, x1 + 1, 4, '#c8b8a0');
    rect(ctx, x0, 9, x1 + 1, 1, '#e8dcc8');
    rect(ctx, x0, 13, x1 + 1, 1, K);
    rect(ctx, x1, 9, 1, BASE - 9, K);
    [10, 34, 58].forEach((x) => janela(ctx, x, 19, 14, 15, x === 34));
    // a placa e o toldo listrado
    rect(ctx, 8, 40, 70, 11, K);
    rect(ctx, 9, 41, 68, 9, '#f0e4c8');
    FONTE.escrever(ctx, 'PADARIA', 9 + Math.floor((68 - FONTE.medir('PADARIA')) / 2), 40, '#7a3a2c', { sombra: null });
    for (let y = 52; y < 60; y++) {
      for (let x = 4; x < 82; x++) px(ctx, x, y, Math.floor((x - 4) / 6) % 2 ? '#f8f0e0' : '#c83028');
    }
    for (let x = 4; x < 82; x++) if ((x - 4) % 6 < 3) px(ctx, x, 60, Math.floor((x - 4) / 6) % 2 ? '#f8f0e0' : '#c83028');
    rect(ctx, 4, 51, 78, 1, K);
    // a vitrine (com os pães) e a porta
    rect(ctx, 6, 62, 48, 18, K);
    rect(ctx, 7, 63, 46, 17, '#f0d890');
    for (let i = 0; i < 6; i++) fillEllipse(ctx, 12 + i * 7, 74, 3, 2, '#b8702c');
    rect(ctx, 7, 76, 46, 1, '#8a6a3a');
    rect(ctx, 60, 62, 20, 18, K);
    rect(ctx, 61, 63, 18, 17, '#3a2a20');
    rect(ctx, 70, 63, 1, 17, K);
  }

  function pintarFarmacia(ctx) {
    // o prédio comercial de concreto, alto, com a farmácia no térreo
    const x0 = 87;
    const x1 = 170;
    for (let y = 0; y < BASE; y++) {
      for (let x = x0; x < x1; x++) px(ctx, x, y, hash2(x * 3, y * 5) > 0.92 ? '#7c8088' : '#8a8e96');
    }
    rect(ctx, x1, 0, 1, BASE, K);
    rect(ctx, x0 - 1, 0, 1, BASE, K);
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 5; i++) janela(ctx, x0 + 6 + i * 16, 4 + j * 14, 10, 9, (i * 3 + j * 2) % 5 === 1);
    }
    // a placa da farmácia, com a cruz verde acesa
    rect(ctx, x0 + 4, 46, x1 - x0 - 8, 11, K);
    rect(ctx, x0 + 5, 47, x1 - x0 - 10, 9, '#f8f8f0');
    rect(ctx, x0 + 8, 48, 7, 7, '#28a048');
    rect(ctx, x0 + 10, 48, 3, 7, '#f8f8f0');
    rect(ctx, x0 + 8, 50, 7, 3, '#f8f8f0');
    rect(ctx, x0 + 10, 49, 3, 5, '#28a048');
    rect(ctx, x0 + 9, 50, 5, 3, '#28a048');
    FONTE.escrever(ctx, 'FARMÁCIA', x0 + 20, 46, '#1c6c34', { sombra: null });
    // as portas de vidro
    rect(ctx, x0 + 10, 60, x1 - x0 - 20, 20, K);
    rect(ctx, x0 + 11, 61, x1 - x0 - 22, 19, '#a8d0d8');
    for (let x = x0 + 11; x < x1 - 11; x += 16) rect(ctx, x, 61, 1, 19, K);
    rect(ctx, x0 + 11, 61, x1 - x0 - 22, 1, '#e8f8f8');
  }

  function pintarSobrado(ctx) {
    // o sobrado antigo do centro: creme, janelas em arco com as venezianas verdes
    const x0 = 171;
    const x1 = WORLD_W;
    for (let y = 16; y < BASE; y++) {
      for (let x = x0; x < x1; x++) px(ctx, x, y, hash2(x * 7, y * 3) > 0.93 ? '#d0c098' : '#e0d0a8');
    }
    rect(ctx, x0, 12, x1 - x0, 5, '#f0e4c8');
    rect(ctx, x0, 12, x1 - x0, 1, '#fff8e8');
    rect(ctx, x0, 17, x1 - x0, 1, K);
    rect(ctx, x0, 44, x1 - x0, 3, '#c8b890');
    [180, 206, 232].forEach((x) => {
      rect(ctx, x - 1, 23, 16, 18, K);
      rect(ctx, x, 24, 14, 17, '#2a3848');
      rect(ctx, x + 2, 22, 10, 2, K);
      rect(ctx, x, 24, 4, 17, '#3a7a4a');
      rect(ctx, x + 10, 24, 4, 17, '#3a7a4a');
      for (let y = 26; y < 40; y += 3) {
        rect(ctx, x, y, 4, 1, '#2a5a36');
        rect(ctx, x + 10, y, 4, 1, '#2a5a36');
      }
    });
    // o térreo: as portas de ferro da loja
    [176, 216].forEach((x) => {
      rect(ctx, x - 1, 54, 32, 26, K);
      rect(ctx, x, 55, 30, 25, '#7c848c');
      for (let y = 57; y < 80; y += 3) rect(ctx, x, y, 30, 1, '#5c646c');
    });
  }

  // ---------- o poço de visita aberto e a tampa ao lado ----------
  function pintarPoco(ctx) {
    const { x, y } = POCO;
    fillEllipse(ctx, x, y, 10, 6, K);
    fillEllipse(ctx, x, y, 9, 5, '#6a6c70');
    fillEllipse(ctx, x, y, 7, 4, '#0c0e0c');
    // o topo da escada lá dentro
    rect(ctx, x - 4, y - 2, 1, 5, '#8c949c');
    rect(ctx, x + 3, y - 2, 1, 5, '#8c949c');
    rect(ctx, x - 3, y, 6, 1, '#a8b0b8');
  }

  // a tampa de ferro fundido: inteira (emperrada, rachando a cada machadada) por cima do poço;
  // quebrada, os pedaços ficam caídos ao lado e o poço fica aberto
  const RACHAS = [
    [[0, 0], [1, -1], [2, -1], [3, -2], [4, -2]],
    [[0, 0], [-1, 1], [-2, 1], [-3, 2], [-5, 2]],
  ];
  function pintarTampa(ctx) {
    const { x, y } = POCO;
    if (OC.tampaQuebrada) {
      // os pedaços: duas metades e uns cacos
      [[x + 15, y + 5, 5, 3], [x + 23, y + 2, 4, 3]].forEach(([cx, cy, rx, ry]) => {
        fillEllipse(ctx, cx, cy, rx + 1, ry + 1, K);
        fillEllipse(ctx, cx, cy, rx, ry, '#4a4c50');
        rect(ctx, cx - rx + 2, cy - 1, rx * 2 - 4, 1, '#3a3c40');
        px(ctx, cx - rx + 1, cy - ry + 1, '#6a6c70');
      });
      [[x - 12, y + 4], [x + 11, y - 4], [x + 18, y + 9]].forEach(([cx, cy]) => {
        rect(ctx, cx, cy, 2, 1, '#4a4c50');
        px(ctx, cx, cy + 1, K);
      });
      return;
    }
    const t = OC.tremorTampa();
    const dx = t > 0 ? (Math.floor(t * 50) % 2 ? 1 : -1) : 0;
    const cx = x + dx;
    fillEllipse(ctx, cx, y, 10, 6, K);
    fillEllipse(ctx, cx, y, 9, 5, '#4a4c50');
    // o xadrez em relevo da tampa
    for (let yy = -3; yy <= 3; yy += 2) {
      for (let xx = -7; xx <= 7; xx += 2) {
        if ((xx * xx) / 64 + (yy * yy) / 16 < 1 && ((xx + yy + 20) / 2) % 2 === 0) px(ctx, cx + xx, y + yy, '#5c5e64');
      }
    }
    rect(ctx, cx - 5, y - 4, 10, 1, '#6a6c70');
    // as rachaduras de cada machadada
    for (let g = 0; g < Math.min(OC.tampaGolpes, RACHAS.length); g++) {
      RACHAS[g].forEach(([rx, ry]) => px(ctx, cx + rx, y + ry, '#141618'));
    }
  }

  // ---------- o alagamento ----------
  // a água barrenta cobre a rua inteira e sobe pelo meio-fio em poças na calçada; desentupido o
  // esgoto, ela baixa e só ficam as manchas molhadas
  function alagado(x, y) {
    const n = hash2(Math.floor(x / 4) + 3, Math.floor(y / 4) + 9);
    if (y >= 114 && y < 174) return true;
    if (y >= 104 && y < 114 && n > 0.35 - (y - 104) * 0.04) return true;
    if (y >= 174 && y < 182 && n > 0.45 + (y - 174) * 0.06) return true;
    return false;
  }
  const ALAGADO = [];
  for (let y = 100; y < 186; y++) for (let x = 0; x < WORLD_W; x++) if (alagado(x, y)) ALAGADO.push([x, y]);
  const ALAGADO_SET = new Set(ALAGADO.map(([x, y]) => y * WORLD_W + x));
  const borda = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !ALAGADO_SET.has((y + dy) * WORLD_W + x + dx));
  const QUADROS_ALAGAMENTO = Array.from({ length: 4 }, (_, q) => makeCanvas(WORLD_W, WORLD_H, (ctx) => {
    ALAGADO.forEach(([x, y]) => {
      let c = '#5a6648';
      if (borda(x, y)) c = '#9aa880';
      else {
        // a correnteza descendo a rua, da direita para a esquerda
        const m = (((x + q * 3 + Math.floor(y * 1.7)) % 13) + 13) % 13;
        if (m === 0 && hash2(x, y + q) > 0.4) c = '#8a9a70';
        else if (m < 3) c = '#66744f';
        else if (hash2(x * 3, y + q * 7) > 0.96) c = '#48543a';
      }
      px(ctx, x, y, c);
    });
  }));
  const MANCHA = makeCanvas(WORLD_W, WORLD_H, (ctx) => {
    ALAGADO.forEach(([x, y]) => px(ctx, x, y, borda(x, y) ? '#3a4050' : '#2a3040'));
  });

  // ---------- as portas das lojas (não é para quebrar nenhuma) ----------
  // (a área pintada de cada uma; "lascas": as cores do que voa na machadada)
  const PORTAS_LOJAS = [
    { x: 60, y: 62, w: 20, h: 18, lascas: ['#5a3a28', '#3a2a20', '#8a6a4a'] }, // padaria (madeira)
    { x: 97, y: 60, w: 63, h: 20, lascas: ['#ffffff', '#e8f8f8', '#a8d0d8'] }, // farmácia (vidro)
    { x: 175, y: 54, w: 32, h: 26, lascas: ['#f8f8f8', '#f8d030', '#9ca4ac'] }, // sobrado (ferro)
    { x: 215, y: 54, w: 32, h: 26, lascas: ['#f8f8f8', '#f8d030', '#9ca4ac'] },
  ];
  function baterNaPortaDaLoja(p, ps, dir) {
    if (Fase.derrotado()) return;
    Som.machadoAcerto();
    for (let i = 0; i < 14; i++) {
      emit(ps, {
        x: p.x + p.w / 2 + rand(-6, 6), y: p.y + p.h - rand(4, 12),
        vx: rand(-50, 50) - dir.x * 20, vy: rand(-60, -10), ay: 240,
        life: rand(0.25, 0.5), colors: p.lascas, fade: false,
      });
    }
    Som.negado();
    Fase.derrotar(FALAS_FASE_10.danoPropriedade);
  }

  // as bocas de lobo do meio-fio, que devolvem a água do esgoto entupido
  const BOCAS = [{ x: 40, y: 116 }, { x: 132, y: 116 }];

  function pintarChao(ctx) {
    pintarAlagamento(ctx);
    pintarTampa(ctx);
  }

  function pintarAlagamento(ctx) {
    const t = performance.now() / 1000;
    if (OC.desentupido) {
      ctx.globalAlpha = 0.3;
      ctx.drawImage(MANCHA, 0, 0);
      ctx.globalAlpha = 1;
      return;
    }
    ctx.globalAlpha = 0.85;
    ctx.drawImage(QUADROS_ALAGAMENTO[Math.floor(t * 6) % 4], 0, 0);
    ctx.globalAlpha = 1;
    // os pingos da chuva abrindo rodinhas na água
    for (let k = 0; k < 14; k++) {
      const ciclo = (t * 1.4 + hash2(k, 5)) % 1;
      const volta = Math.floor(t * 1.4 + hash2(k, 5));
      const [x, y] = ALAGADO[Math.floor(hash2(k, volta) * ALAGADO.length)];
      const r = Math.round(1 + ciclo * 4);
      if (ciclo > 0.8) continue;
      rect(ctx, x - r, y, 1, 1, '#b8c4a0');
      rect(ctx, x + r, y, 1, 1, '#b8c4a0');
      rect(ctx, x - r + 1, y - 1, r * 2 - 1, 1, '#b8c4a0');
      rect(ctx, x - r + 1, y + 1, r * 2 - 1, 1, '#b8c4a0');
    }
  }

  // a chuva, por cima de tudo: riscos finos em diagonal
  const GOTAS = Array.from({ length: 90 }, (_, i) => ({
    x: hash2(i, 1) * WORLD_W, y: hash2(i, 2) * WORLD_H, v: 200 + hash2(i, 3) * 90,
  }));
  function pintarChuva(ctx) {
    const t = performance.now() / 1000;
    GOTAS.forEach((g, i) => {
      const y = Math.floor(((g.y + t * g.v) % (WORLD_H + 8)) - 6);
      const x = Math.floor((((g.x - t * g.v * 0.3) % WORLD_W) + WORLD_W) % WORLD_W);
      const cor = i % 3 ? '#a8b8d0' : '#d0dcf0';
      for (let k = 0; k < 5; k++) px(ctx, x - Math.floor(k / 2), y + k, cor);
    });
  }

  function efeitos(dt, ps) {
    // fechada a conversa com o funcionário: "Você obteve o mapa do esgoto."
    OC.entregarMapa();
    OC.amortecer(dt);
    if (OC.desentupido) return;
    // as bocas de lobo borbulhando (o esgoto entupido devolve a água)
    BOCAS.forEach((b) => {
      if (Math.random() < 0.5) {
        emit(ps, {
          x: b.x + rand(-5, 5), y: b.y + rand(-1, 2), vx: rand(-12, 12), vy: rand(-35, -10), ay: 120,
          life: rand(0.2, 0.35), colors: ['#c8d0b0', '#8a9a70'], fade: false,
        });
      }
    });
  }

  return {
    nome: 'fase-10-rua',
    chuva: true, // o som da chuva, só aqui fora (no esgoto não se ouve)
    local: ENDERECO_FASE_10,
    tileset: TILESET_URBANO,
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
    solidos: [{ x: 0, y: 0, w: WORLD_W, h: BASE }],
    props: [
      { tipo: 'poste', x: 28, y: 104 },
      { tipo: 'hidrante', x: 100, y: 100 },
    ],
    // a tampa emperrada do poço: só sai no machado. As portas das lojas também apanham, mas
    // ninguém corre perigo lá dentro: a machadada é fim de jogo (como na fase 1)
    alvosMachado: [
      {
        area: { x: POCO.x - 12, y: POCO.y - 7, w: 24, h: 14 },
        ativo: () => !OC.tampaQuebrada,
        bater: (ps, dir, forte) => OC.baterNaTampa(ps, dir, POCO.x, POCO.y, forte),
      },
      ...PORTAS_LOJAS.map((p) => ({ area: p, bater: (ps, dir) => baterNaPortaDaLoja(p, ps, dir) })),
    ],
    // o poço de visita: quebrada a tampa, pisou no buraco, desce a escada para o esgoto (de
    // qualquer lado)
    passagens: ['up', 'down', 'left', 'right'].map((dir) => ({
      area: { x: POCO.x - 5, y: POCO.y - 3, w: 10, h: 6 },
      liberada: () => OC.tampaQuebrada,
      dir,
      destino: { mapa: ESGOTO_FASE_10.nome(ESGOTO_FASE_10.ENTRADA.c, ESGOTO_FASE_10.ENTRADA.r), x: 42, y: 68, dir: 'down' },
    })),
    focos: [],
    spawn: { x: 60, y: 178 },
    get sorteio() { return OC; },
    mapaNoMenu: desenharMapaFase10,
    // a fase tem 7 minutos, contados daqui (o relógio segue valendo lá embaixo, no esgoto):
    // vencidos, tudo congela e é fim de jogo; o relógio para com a missão concluída
    tempoLimite: { segundos: 420, fala: FALAS_FASE_10.demorou },
    // a interdição: os cones cercam o poço de visita e a tampa, num "U" aberto para a fachada.
    // Na ordem do traçado da fita
    cones: [
      { x: POCO.x - 18, y: POCO.y - 12 },
      { x: POCO.x - 18, y: POCO.y + 12 },
      { x: POCO.x + 6, y: POCO.y + 15 },
      { x: POCO.x + 32, y: POCO.y + 12 },
      { x: POCO.x + 32, y: POCO.y - 12 },
    ],
    invasao: INVASAO_FASE_10,
    // o funcionário do Município: conta o problema e entrega o mapa; desentupido o esgoto,
    // agradece e é MISSÃO CONCLUÍDA
    get npcs() {
      return [{
        tipo: 'funcionarioMunicipio', x: 176, y: 100,
        get fala() { return OC.falaFuncionario; },
        get encerra() { return OC.encerraFuncionario; },
        aoFalar: () => OC.orientar(),
      }];
    },
    pintarChao,
    efeitos,
    pintarLuzes: pintarChuva,
    pintarFundo(ctx) {
      pintarCeu(ctx);
      pintarPadaria(ctx);
      pintarFarmacia(ctx);
      pintarSobrado(ctx);
      rect(ctx, 0, BASE, WORLD_W, 2, PAL.sombra);
      BOCAS.forEach((b) => pintarBueiro(ctx, b.x, b.y));
      pintarPoco(ctx);
    },
  };
}());

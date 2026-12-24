// fase-7-rua — parte externa da fase 7, na Rua São Tomás de Aquino: a calçada diante de um
// pet shop em chamas. Na frente, um trabalhador conta o que houve: uma trabalhadora ficou lá
// dentro e há 3 gatos assustados. Nas janelas do alto da fachada, dois focos que só o jato
// alto alcança.
//
// Antes de entrar, o herói precisa interditar a porta (os cones em volta dela, na calçada):
// sem a fita, 2 segundos depois de ele entrar em qualquer sala do pet shop, um curioso entra
// atrás e é fim de jogo (ver fase-7-petshop.js).
//
// O trabalhador da frente conta o que houve e, depois, o que ainda falta (fogo, gatos
// desaparecidos, a garota ferida sem ambulância). Com tudo feito, se alguma luz do pet shop
// estiver apagada ele reclama; com todas acesas, agradece e é MISSÃO CONCLUÍDA.
//
// A energia do pet shop: o serviço de energia (pelo rádio) corta tudo; dentro, na sala
// principal, o padrão de energia tem a chave geral e, abaixo dela, as da sala principal, do
// corredor e do gatil, independentes entre si.

// O andamento da ocorrência (guardado no jogo salvo, via "sorteio" em fase.js)
const OCORRENCIA_FASE_7 = (function () {
  // os gatos fogem pelo gatil aceso; no escuro, ficam parados
  const AREA_GATO = { x0: 18, x1: 238, y0: 52, y1: 182 }; // por onde os pés do gato andam
  // a corrida do gato, calibrada para ser muito difícil, mas possível, pegá-lo no claro (em
  // simulação: perseguindo com o atraso de reação de uma pessoa, ~metade das vezes em 40 s a
  // 2 min; perseguindo sem atraso nenhum, em 7 a 21 s). No escuro ele fica parado.
  const GATO = {
    velocidade: 100, // pixels por segundo (o herói anda a 72)
    pausa: [0.6, 1.2], // segundos parado ao chegar a cada lugar: a chance de alcançá-lo
    sustoDist: 40, // o herói chegou perto assim, o gato parado se assusta...
    sustoReacao: 0.2, // ...e sai correndo depois deste tantinho
    canto: 16, // evita parar a menos disso de uma parede
    refaz: 0.3, // correndo, com o herói perto, muda de rumo (no máximo uma vez a cada tanto)
    peso: 0.3, // quanto pesa a distância que o gato tem de correr até o lugar escolhido
    folga: 3, // quanto pesa a folga do caminho (a menor distância ao herói no trajeto)
    aperto: 12, // quanto ele evita parar em lugar apertado (beco), por casa ocupada em volta
    vantagem: 1, // segundos, ao sair da caixa no claro, em que ainda não dá para pegá-lo
  };
  const MIADO_ESPERAS = [1.2, 5, 15, 30]; // o primeiro logo ao entrar; depois, como na fase 1
  const TOTAL_GATOS = 3;

  let orientado = false; // o trabalhador da frente já contou o que houve
  let falouComFerida = false; // o herói já falou com a trabalhadora ferida
  let samu = false; // a ambulância já foi chamada
  let avisouEscuro = false; // a trabalhadora já reclamou do escuro (desde que a sala apagou)
  // um por gatil (1 a 4): null no gatil vazio, ou { caixa, estado, x, y } — estado:
  // 'escondido' (na caixa), 'solto' (fugindo ou parado pelo gatil) ou 'pego'
  let gatos = {};
  let miado = { t: 0, i: 0 };

  function sortearGatos() {
    const vazio = 1 + Math.floor(Math.random() * 4);
    const lista = {};
    for (let n = 1; n <= 4; n++) {
      lista[n] = n === vazio ? null
        : { caixa: Math.floor(Math.random() * CAIXAS_GATIL_FASE_7.length), estado: 'escondido', x: 0, y: 0 };
    }
    return lista;
  }

  // A fuga é planejada numa grade de 8 px sobre o chão livre do gatil (sem caixas, arranhadores
  // nem fogo): mede a distância a pé do herói até cada casa e escolhe, entre as casas que o gato
  // alcança sem passar perto do herói, a mais longe dele (sem ir longe demais, nem parar colado
  // numa parede). O gato segue o caminho casa a casa, contornando os obstáculos.
  const CASA = 8;
  const COLS = Math.floor((AREA_GATO.x1 - AREA_GATO.x0) / CASA) + 1;
  const LINHAS = Math.floor((AREA_GATO.y1 - AREA_GATO.y0) / CASA) + 1;
  const centro = (i) => ({ x: AREA_GATO.x0 + (i % COLS) * CASA, y: AREA_GATO.y0 + Math.floor(i / COLS) * CASA });

  // a casa livre mais perto do ponto (x, y)
  function casaDe(x, y, livres) {
    let melhor = -1;
    let d = Infinity;
    livres.forEach((ok, i) => {
      if (!ok) return;
      const c = centro(i);
      const dd = Math.hypot(c.x - x, c.y - y);
      if (dd < d) {
        d = dd;
        melhor = i;
      }
    });
    return melhor;
  }

  // distância a pé (em casas) de "inicio" a todas as casas; bloqueadas: as que não valem
  function distancias(inicio, livres, bloqueadas = null) {
    const dist = new Array(livres.length).fill(Infinity);
    const de = new Array(livres.length).fill(-1);
    if (inicio < 0) return { dist, de };
    dist[inicio] = 0;
    const fila = [inicio];
    for (let k = 0; k < fila.length; k++) {
      const i = fila[k];
      const cx = i % COLS;
      const cy = Math.floor(i / COLS);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = cx + dx;
          const ny = cy + dy;
          if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= COLS || ny >= LINHAS) continue;
          const j = ny * COLS + nx;
          if (!livres[j] || dist[j] !== Infinity || (bloqueadas && bloqueadas[j])) continue;
          // na diagonal, só se as duas casas do lado estiverem livres (não corta quina)
          if (dx && dy && (!livres[cy * COLS + nx] || !livres[ny * COLS + cx])) continue;
          dist[j] = dist[i] + (dx && dy ? 1.4 : 1);
          de[j] = i;
          fila.push(j);
        }
      }
    }
    return { dist, de };
  }

  function escolherAlvo(g, hx, hy, livre) {
    const livres = Array.from({ length: COLS * LINHAS }, (_, i) => {
      const c = centro(i);
      return livre(c.x, c.y);
    });
    const doGato = casaDe(g.x, g.y, livres);
    const doHeroi = casaDe(hx, hy, livres);
    const H = distancias(doHeroi, livres).dist;
    // o caminho "mais folgado" até cada casa: o que passa o mais longe possível do herói (folga =
    // a menor distância a ele ao longo do trajeto); entre dois iguais, o mais curto
    const n = livres.length;
    const folga = new Array(n).fill(-1);
    const D = new Array(n).fill(Infinity);
    const de = new Array(n).fill(-1);
    const feito = new Array(n).fill(false);
    if (doGato >= 0) {
      folga[doGato] = Infinity;
      D[doGato] = 0;
    }
    for (;;) {
      let i = -1;
      for (let k = 0; k < n; k++) {
        if (!feito[k] && D[k] !== Infinity && (i < 0 || folga[k] > folga[i] || (folga[k] === folga[i] && D[k] < D[i]))) i = k;
      }
      if (i < 0) break;
      feito[i] = true;
      const cx = i % COLS;
      const cy = Math.floor(i / COLS);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = cx + dx;
          const ny = cy + dy;
          if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= COLS || ny >= LINHAS) continue;
          const j = ny * COLS + nx;
          if (!livres[j] || feito[j]) continue;
          if (dx && dy && (!livres[cy * COLS + nx] || !livres[ny * COLS + cx])) continue;
          const f = Math.min(folga[i], H[j]);
          const d = D[i] + (dx && dy ? 1.4 : 1);
          if (f > folga[j] || (f === folga[j] && d < D[j])) {
            folga[j] = f;
            D[j] = d;
            de[j] = i;
          }
        }
      }
    }
    let melhor = -1;
    let nota = -Infinity;
    D.forEach((d, i) => {
      if (d === Infinity || i === doGato) return;
      const c = centro(i);
      const a = AREA_GATO;
      const parede = Math.min(c.x - a.x0, a.x1 - c.x, c.y - a.y0, a.y1 - c.y);
      // quantas casas livres em volta (num quadrado de 5x5): lugar apertado é beco
      let aberto = 0;
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          const nx = (i % COLS) + ox;
          const ny = Math.floor(i / COLS) + oy;
          if (nx >= 0 && ny >= 0 && nx < COLS && ny < LINHAS && livres[ny * COLS + nx]) aberto++;
        }
      }
      // folga do caminho (passar perto do herói é o pior), longe dele no fim, sem correr demais,
      // sem parar em beco nem colado na parede
      const v = Math.min(folga[i], 12) * CASA * GATO.folga + Math.min(H[i], 40) * CASA - d * CASA * GATO.peso
        - (25 - aberto) * GATO.aperto - (parede < GATO.canto ? (GATO.canto - parede) * 2 : 0) + rand(0, 16);
      if (v > nota) {
        nota = v;
        melhor = i;
      }
    });
    g.pausa = 0;
    g.susto = 0;
    if (melhor < 0) {
      g.alvo = null;
      g.rota = [];
      return;
    }
    const rota = [];
    for (let i = melhor; i !== doGato && i >= 0; i = de[i]) rota.unshift(centro(i));
    g.rota = rota;
    g.alvo = rota.shift();
  }

  return {
    iniciar(salvo) {
      orientado = !!(salvo && salvo.orientado);
      falouComFerida = !!(salvo && salvo.falouComFerida);
      samu = !!(salvo && salvo.samu);
      gatos = salvo && salvo.gatos ? JSON.parse(JSON.stringify(salvo.gatos)) : sortearGatos();
      avisouEscuro = false;
      miado = { t: 0, i: 0 };
    },
    ler: () => ({
      orientado,
      falouComFerida,
      samu,
      gatos: JSON.parse(JSON.stringify(gatos, (k, v) => (['vantagem', 'alvo', 'rota', 'pausa', 'susto', 't', 'pulo', 'virada', 'correndo', 'esquerda'].includes(k) ? undefined : v))),
    }),

    // ---------- o trabalhador da frente ----------
    // o que ainda falta: fogo (em qualquer lugar da fase), gatos e a ambulância
    get pendencias() {
      return {
        fogo: !Fase.focosApagados(['fase-7-rua', ...SALAS_FASE_7]),
        gatos: TOTAL_GATOS - this.gatosPegos,
        ferida: !samu,
      };
    },
    // todas as luzes do pet shop acesas (a rede, o padrão geral e as três chaves)
    get luzesAcesas() {
      return !Object.values(CIRCUITOS_FASE_7).some((c) => Fase.circuitoDesligado(c));
    },
    get falaPorta() {
      if (!orientado) return FALAS_FASE_7.orientacao;
      const p = this.pendencias;
      if (p.fogo || p.gatos || p.ferida) return FALAS_FASE_7.pendencias(p);
      return FALAS_FASE_7.faltaLuz;
    },
    // tudo feito e todas as luzes acesas: o agradecimento e o MISSÃO CONCLUÍDA
    get encerraPorta() {
      if (!orientado) return null;
      const p = this.pendencias;
      return !p.fogo && !p.gatos && !p.ferida && this.luzesAcesas ? FALAS_FASE_7.obrigado : null;
    },
    orientar() { orientado = true; },

    // ---------- os gatos ----------
    ajusteGato: GATO,
    gatoDe: (n) => gatos[n],
    get gatosPegos() { return Object.values(gatos).filter((g) => g && g.estado === 'pego').length; },
    // o herói entrou num gatil: o miado recomeça (o primeiro vem logo)
    entrouNoGatil() { miado = { t: 0, i: 0 }; },
    // a cada quadro, no gatil n: o miado de dica, enquanto o gato dele não foi pego
    miar(n, dt) {
      const g = gatos[n];
      if (!g || g.estado === 'pego') return;
      miado.t += dt;
      if (miado.t < MIADO_ESPERAS[miado.i]) return;
      miado.t = 0;
      miado.i = miado.i + 1 < MIADO_ESPERAS.length ? miado.i + 1 : 1;
      Som.miado(0.3);
    },
    // a caixa dele quebrou: ele pula para fora e senta onde ela estava
    soltar(n, caixa) {
      Object.assign(gatos[n], {
        estado: 'solto', x: caixa.x, y: caixa.y - 2, t: 0, pulo: GATO_PULO_S, alvo: null, vantagem: GATO.vantagem,
      });
      Som.miado(0.3);
    },
    pegar(n) {
      gatos[n].estado = 'pego';
      Som.miado(0.3);
      Som.conquista();
    },
    // a corrida do gato solto: com a luz do gatil acesa, foge do herói (rápido, mas para um
    // pouquinho a cada canto: dá para encurralá-lo); no escuro, fica parado onde está. No claro,
    // ele já sai da caixa correndo (no pulo, ainda não dá para pegá-lo).
    // livre(x, y): o pé do gato cabe ali
    moverGato(n, dt, escuro, heroi, livre) {
      const g = gatos[n];
      g.t = (g.t || 0) + dt;
      g.pulo = Math.max(0, (g.pulo || 0) - dt);
      g.correndo = false;
      if (escuro) {
        g.alvo = null;
        g.rota = [];
        g.vantagem = 0;
        return;
      }
      g.vantagem = Math.max(0, (g.vantagem || 0) - dt);
      const hx = heroi.x + heroi.w / 2;
      const hy = heroi.y + heroi.h;
      const pertoDoHeroi = Math.hypot(g.x - hx, g.y - hy) < GATO.sustoDist;
      if (!g.alvo) {
        // parado num canto: descansa um pouco, mas se assusta com o herói chegando perto
        if (pertoDoHeroi) g.susto = (g.susto || 0) + dt;
        g.pausa = (g.pausa || 0) - dt;
        if (g.pausa <= 0 || g.susto >= GATO.sustoReacao) escolherAlvo(g, hx, hy, livre);
        if (!g.alvo) return;
      } else if (GATO.refaz && pertoDoHeroi) {
        // correndo e o herói chegou perto: muda de rumo (com um respiro entre uma virada e outra)
        g.virada = (g.virada || 0) - dt;
        if (g.virada <= 0) {
          escolherAlvo(g, hx, hy, livre);
          g.virada = GATO.refaz;
          if (!g.alvo) return;
        }
      }
      const dx = g.alvo.x - g.x;
      const dy = g.alvo.y - g.y;
      const dist = Math.hypot(dx, dy);
      const passo = Math.min(dist, GATO.velocidade * dt);
      if (dist > 0.5) {
        g.x += (dx / dist) * passo;
        g.y += (dy / dist) * passo;
        g.correndo = true;
        g.esquerda = dx < 0;
      }
      if (dist - passo <= 0.5 && g.rota && g.rota.length) {
        g.alvo = g.rota.shift();
      } else if (dist - passo <= 0.5) {
        g.alvo = null;
        g.pausa = rand(GATO.pausa[0], GATO.pausa[1]);
        g.susto = 0;
      }
    },

    // ---------- a trabalhadora ferida ----------
    get falaFerida() { return samu ? FALAS_FASE_7.aguarda : FALAS_FASE_7.ferida; },
    falarComFerida() { falouComFerida = true; },
    // a ambulância, no rádio: só depois de falar com ela (vale em qualquer sala da fase)
    get apoioRadio() {
      if (!falouComFerida || samu) return null;
      return { id: 'samu', fala: FALAS_FASE_7.samu, aoAtender: () => { samu = true; } };
    },

    // ---------- a sala principal no escuro ----------
    // a sala dela está sem luz: pelo padrão geral, pela chave da sala ou pelo serviço de energia
    get salaEscura() {
      const C = CIRCUITOS_FASE_7;
      return Fase.circuitoDesligado(C.geral) || Fase.circuitoDesligado(C.sala);
    },
    // a cada quadro, na sala dela: a luz se apagou e ela ainda não reclamou, reclama
    vigiarEscuro(semLuz) {
      if (!semLuz) {
        avisouEscuro = false;
        return;
      }
      if (avisouEscuro) return;
      avisouEscuro = true;
      CaixaTexto.abrir(FALAS_FASE_7.escuro);
    },
    // o herói acabou de entrar na sala dela: se estiver escura, ela reclama de novo
    entrouNaSala() { avisouEscuro = false; },
    // tentando sair da sala dela com a luz apagada: ela não deixa
    get saidaBloqueada() { return this.salaEscura ? FALAS_FASE_7.escuro : null; },
  };
}());

const FASE_7_RUA = (function () {
  const OC = OCORRENCIA_FASE_7;
  const BASE = 80; // o pé da fachada
  const PORTA = { x: 112, w: 32 };
  const K = PAL.contorno;

  // ---------- a fachada ----------
  function pintarParede(ctx) {
    // o reboco verde-água, com uma textura leve
    for (let y = 12; y < 72; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const h = hash2(x * 5, y * 9);
        px(ctx, x, y, h > 0.93 ? '#8cd0c0' : h < 0.05 ? '#c8f0e4' : '#a8e0d0');
      }
    }
    // patinhas brancas pintadas na parede, subindo em diagonal
    [[8, 36], [16, 30], [228, 34], [240, 28], [86, 58], [164, 58]].forEach(([x, y]) => pintarPatinha(ctx, x, y, '#e8f8f4'));
    // a platibanda lá no alto, amarela com a faixa de bolinhas
    rect(ctx, 0, 0, WORLD_W, 12, '#f8c830');
    rect(ctx, 0, 0, WORLD_W, 1, '#fff0a0');
    for (let x = 4; x < WORLD_W; x += 10) rect(ctx, x, 5, 3, 2, '#f87818');
    rect(ctx, 0, 11, WORLD_W, 1, K);
    // o rodapé de pastilhas
    rect(ctx, 0, 71, WORLD_W, 1, K);
    for (let y = 72; y < BASE; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const junta = (y - 72) % 4 === 3 || x % 4 === 3;
        px(ctx, x, y, junta ? '#3c7c6c' : (x >> 2) % 3 === 0 ? '#58a890' : '#68b8a0');
      }
    }
    rect(ctx, 0, BASE, WORLD_W, 2, PAL.sombra);
  }

  // janelas do alto, de onde sai o fogo (só o jato alto chega)
  function pintarJanelaAlta(ctx, x) {
    const y = 16;
    rect(ctx, x - 1, y - 1, 30, 16, K);
    rect(ctx, x, y, 28, 14, '#382c30');
    rect(ctx, x + 13, y, 2, 14, '#f8f0e0');
    rect(ctx, x, y + 6, 28, 2, '#f8f0e0');
    // a fuligem subindo da janela
    for (let i = 0; i < 26; i++) {
      const sx = x + 4 + ((i * 7) % 20);
      const sy = y - 1 - ((i * 3) % 5);
      if (sy >= 12) px(ctx, sx, sy, '#4c5450');
    }
    rect(ctx, x - 2, y + 14, 32, 2, '#f8f0e0');
  }

  // as vitrines dos lados da porta, com adesivos de patinha e o que está exposto lá dentro
  function pintarVitrine(ctx, x, w) {
    const y = 46;
    const h = 24;
    rect(ctx, x - 2, y - 2, w + 4, h + 3, K);
    rect(ctx, x - 1, y - 1, w + 2, h + 1, '#f8f0e0');
    rect(ctx, x, y, w, h, '#2c4450');
    // a claridade do vidro e o reflexo em faixa diagonal
    for (let i = 0; i < 14; i++) {
      px(ctx, x + 4 + i, y + 2 + i, '#4c6c78');
      px(ctx, x + 6 + i, y + 2 + i, '#4c6c78');
    }
    // as coisas expostas: uma casinha de cachorro e uns brinquedos, em silhueta
    rect(ctx, x + w - 26, y + 12, 18, 12, '#1c2c34');
    rect(ctx, x + w - 24, y + 9, 14, 3, '#1c2c34');
    rect(ctx, x + w - 20, y + 17, 6, 7, '#101c22');
    fillEllipse(ctx, x + 12, y + 21, 4, 3, '#1c2c34');
    // os adesivos
    [[8, 4], [w - 14, 3], [w / 2, 6]].forEach(([dx, dy]) => pintarPatinha(ctx, x + Math.floor(dx), y + dy, '#f8d848'));
  }

  // o letreiro, por cima da porta
  function pintarLetreiro(ctx) {
    const texto = 'PET SHOP';
    const w = FONTE.medir(texto) + 26;
    const h = FONTE.ALTURA_LINHA + 6;
    const x = Math.floor((WORLD_W - w) / 2);
    const y = 15;
    rect(ctx, x - 1, y - 1, w + 2, h + 2, K);
    rect(ctx, x, y, w, h, '#f8f0e0');
    rect(ctx, x, y, w, 1, '#ffffff');
    rect(ctx, x + 1, y + h - 1, w - 2, 1, '#c8c0b0');
    pintarPatinha(ctx, x + 4, y + 4, '#2c9c6c');
    pintarPatinha(ctx, x + w - 9, y + 4, '#2c9c6c');
    FONTE.escrever(ctx, texto, x + 13, y + 3, '#d84818', { sombra: null });
  }

  // o toldo listrado por cima das vitrines e da porta
  function pintarToldo(ctx) {
    const y = 36;
    rect(ctx, 0, y - 1, WORLD_W, 1, K);
    for (let x = 0; x < WORLD_W; x++) {
      const cor = Math.floor(x / 8) % 2 ? '#f8f8f8' : '#2c9c6c';
      rect(ctx, x, y, 1, 5, cor);
      // a franja em meia-lua
      const fx = x % 8;
      const fundo = fx === 0 || fx === 7 ? 0 : fx === 1 || fx === 6 ? 1 : 2;
      rect(ctx, x, y + 5, 1, fundo, cor);
      px(ctx, x, y + 5 + fundo, K);
    }
    rect(ctx, 0, y + 1, WORLD_W, 1, 'rgba(255,255,255,0.25)');
  }

  // a porta de vidro, aberta, com o escuro lá de dentro
  function pintarPorta(ctx) {
    const { x, w } = PORTA;
    const topo = 46;
    rect(ctx, x - 3, topo - 3, w + 6, BASE - topo + 3, K);
    rect(ctx, x - 2, topo - 2, w + 4, BASE - topo + 2, '#f8f0e0');
    rect(ctx, x, topo, w, BASE - topo, '#141018');
    // a folha de vidro empurrada para dentro, de lado
    rect(ctx, x + 1, topo + 1, 6, BASE - topo - 2, '#3c5c68');
    rect(ctx, x + 2, topo + 2, 1, BASE - topo - 4, '#6c8c98');
    rect(ctx, x + 6, topo + 12, 1, 6, '#c8ced8');
    // a fumaça escapando pelo alto do vão
    for (let i = 0; i < 18; i++) px(ctx, x + 9 + ((i * 5) % 20), topo + 1 + ((i * 3) % 4), '#3c3840');
  }

  return {
    nome: 'fase-7-rua',
    local: ENDERECO_FASE_7,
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
      { tipo: 'hidrante', x: 76, y: 106 },
      { tipo: 'poste', x: 28, y: 110 },
      { tipo: 'arbusto', x: 240, y: 108 },
    ],
    // o trabalhador da frente: primeiro conta o que houve; depois diz o que ainda falta e, com
    // tudo feito e as luzes acesas, encerra a missão
    get npcs() {
      return [{
        tipo: 'balconistaPet', x: 178, y: 100,
        get fala() { return OC.falaPorta; },
        get encerra() { return OC.encerraPorta; },
        aoFalar: () => OC.orientar(),
      }];
    },
    passagens: [
      {
        area: { x: PORTA.x + 4, y: BASE - 2, w: PORTA.w - 8, h: 8 },
        dir: 'up',
        destino: { mapa: 'fase-7-petshop-sala', x: 123, y: 168, dir: 'up' },
      },
    ],
    // cones da interdição em volta da porta, na ordem do traçado da fita: o lado da
    // fachada fica aberto
    cones: [
      { x: PORTA.x - 14, y: BASE + 6 },
      { x: PORTA.x - 14, y: BASE + 28 },
      { x: PORTA.x + PORTA.w + 14, y: BASE + 28 },
      { x: PORTA.x + PORTA.w + 14, y: BASE + 6 },
    ],
    // a rede passa por aqui: o serviço de energia corta (e religa) a energia do pet shop
    redeEletrica: true,
    circuitoGeral: CIRCUITOS_FASE_7.geral,
    enderecoRede: ENDERECO_FASE_7,
    sorteio: OC,
    // a fase tem 10 minutos, contados daqui (como nas fases 4, 5 e 6): vencidos, tudo congela e
    // é fim de jogo; o relógio para com a missão concluída
    tempoLimite: { segundos: 600, fala: FALAS_FASE_7.demorou },
    // os gatos já pegos, no alto da tela (o desenho fica em fase-7-petshop.js)
    hud: (ctx) => hudGatosFase7(ctx),
    // nas janelas do alto: só o jato alto
    focos: [
      { x: 58, y: 24, classe: 'A', telhado: true, tamanho: 0.65 },
      { x: 198, y: 24, classe: 'A', telhado: true, tamanho: 0.65 },
    ],
    spawn: { x: 123, y: 180 },
    pintarFundo(ctx) {
      pintarParede(ctx);
      [44, 184].forEach((x) => pintarJanelaAlta(ctx, x));
      pintarLetreiro(ctx);
      pintarToldo(ctx);
      pintarVitrine(ctx, 16, 84);
      pintarVitrine(ctx, 156, 84);
      pintarPorta(ctx);
      pintarBueiro(ctx, 64, 136);
    },
  };
}());

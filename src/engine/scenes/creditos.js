// Créditos finais: começam no preto e em silêncio, depois do texto final da igreja (ver CenaBencao em
// maps/igreja.js e o loop em main.js). O caminhão dos bombeiros roda tranquilo pela rua, de noite, ao
// som da "Mão Estendida", e os textos vão passando no céu, ora à esquerda, ora à direita.
//
// Quem achou todos os segredos do jogo (todosOsSegredos, data/extintores.js) ganha a cruz no teto do
// caminhão e o dirige com o direcional, sem sair da estrada. Quando a música acaba, ele volta ao
// automático e sai pela esquerda; a tela escurece e fica na palavra FIM até a página ser recarregada.

const Creditos = (function () {
  const C = TelaInicial.cenario;
  const MUSICA = MUSICA_MAO_ESTENDIDA;
  const BATIDA = 60 / MUSICA.bpm; // segundos
  const DURACAO_MUSICA = MUSICA.secoes.reduce((n, s) => n + s.acordes.split(' ').length * 4, 0) * BATIDA;

  // ---------- os textos ----------
  const AMARELO = '#f8d860';
  const BRANCO = '#f8f8f8';
  const TEXTOS = [
    ['GAME DIRECTOR', 'H.J.'],
    ['PUBLISHED BY', 'PAPA BAND BR'],
    ['SPECIAL THANKS', 'A DEUS,\nACIMA DE TUDO!'],
    ['SPECIAL THANKS', 'O PROPÓSITO PRINCIPAL\nDO PROJETO É DIVULGAR\nO CRISTIANISMO'],
    ['SPECIAL THANKS', 'E A VOCÊ,\nPOR TER JOGADO\nESTE JOGO!'],
  ];
  const TEXTO_SEGREDOS = 'PARABÉNS POR TER\nEXPLORADO TODOS OS\nSEGREDOS DESTE JOGO!';
  const TEXTO_FALTAM = 'TERMINE NOVAMENTE\nDESCOBRINDO TODOS\nOS SEGREDOS E DIRIJA\nESTE CAMINHÃO';
  const TEXTO_REDES = 'SIGA @PAPABANDBR\nNAS REDES SOCIAIS'; // o último de todos
  const T_PRIMEIRO = 5; // segundos até o primeiro texto
  const T_SURGE = 0.5;
  const T_FICA = 4;
  const T_FICA_RECADO = 6; // o recado sobre os segredos é mais longo
  const T_SOME = 0.9;
  const T_VAZIO = 2; // entre um texto e o seguinte
  const MARGEM = 14;
  const TOPO_TEXTO = 22;

  // letras médias: a fonte do jogo dobrada, com contorno e um halo escuros, para as janelas acesas
  // dos prédios não atrapalharem a leitura
  function criarTexto(titulo, corpo, naDireita) {
    const E = 2;
    const PASSO = 17;
    const HALO = 4;
    const linhas = titulo ? [{ texto: titulo, cor: AMARELO, y: 0 }] : [];
    corpo.split('\n').forEach((texto, i) => linhas.push({ texto, cor: BRANCO, y: (titulo ? PASSO + 3 : 0) + i * PASSO }));
    const w = Math.max(...linhas.map((l) => FONTE.medir(l.texto))) * E + HALO * 2;
    const h = linhas[linhas.length - 1].y + FONTE.ALTURA_LINHA * E + HALO * 2;
    const pintarLinhas = (ctx, soHalo) => {
      ctx.imageSmoothingEnabled = false;
      linhas.forEach((l) => {
        const lw = FONTE.medir(l.texto);
        const pintar = (cor) => makeCanvas(lw, FONTE.ALTURA_LINHA, (c) => FONTE.escrever(c, l.texto, 0, 0, cor, { sombra: null }));
        const letras = pintar(l.cor);
        const contorno = pintar('#101018');
        const x = naDireita ? w - HALO - lw * E : HALO;
        const por = (img, dx, dy) => ctx.drawImage(img, x + dx, HALO + l.y + dy, lw * E, FONTE.ALTURA_LINHA * E);
        if (soHalo) {
          for (let dy = -HALO; dy <= HALO; dy++) {
            for (let dx = -HALO; dx <= HALO; dx++) if (Math.abs(dx) + Math.abs(dy) <= HALO + 1) por(contorno, dx, dy);
          }
          return;
        }
        [-1, 0, 1].forEach((dy) => [-1, 0, 1].forEach((dx) => por(contorno, dx, dy)));
        por(contorno, 1, 2);
        por(letras, 0, 0);
      });
    };
    const halo = makeCanvas(w, h, (ctx) => pintarLinhas(ctx, true));
    const imagem = makeCanvas(w, h, (ctx) => {
      ctx.globalAlpha = 0.6;
      ctx.drawImage(halo, 0, 0);
      ctx.globalAlpha = 1;
      pintarLinhas(ctx, false);
    });
    return { imagem, x: naDireita ? WORLD_W - MARGEM - w + HALO : MARGEM - HALO };
  }

  // ---------- o cenário ----------
  // O céu fica parado; os prédios passam devagar (os do fundo, mais devagar ainda), e a rua, na
  // velocidade do caminhão: uma faixa da pista por batida da música, um poste a cada compasso
  const FAIXA = 40;
  const VEL = FAIXA / BATIDA; // pixels por segundo
  const POSTES = FAIXA * 4;
  const H = C.HORIZONTE;
  const PISTA = { topo: 126, base: 184 };

  const CEU = makeCanvas(WORLD_W, WORLD_H, (ctx) => {
    C.pintarCeu(ctx);
    C.pintarLua(ctx);
    C.pintarCruzeiro(ctx);
  });
  const camada = (largura, semente, predios, enfeite = () => {}) => makeCanvas(largura, H, (ctx) => {
    C.pintarPredios(ctx, C.sorteador(semente), ...predios, largura);
    enfeite(ctx);
  });
  const PREDIOS_LONGE = camada(512, 2027, C.PREDIOS_FUNDO);
  const PREDIOS_PERTO = camada(768, 193, C.PREDIOS_FRENTE, (ctx) => {
    // a igreja da cidade passa de vez em quando
    ctx.translate(330, 0);
    C.pintarIgreja(ctx);
  });
  // a calçada e a pista, que se repetem a cada poste
  const RUA = makeCanvas(POSTES, WORLD_H - H, (ctx) => {
    ctx.translate(0, -H);
    rect(ctx, 0, H, POSTES, 1, '#5a5a70');
    rect(ctx, 0, H + 1, POSTES, 6, '#2e2e40');
    for (let x = 6; x < POSTES; x += 16) rect(ctx, x, H + 1, 1, 6, '#24243a');
    rect(ctx, 0, PISTA.topo - 1, POSTES, 1, '#4a4a60');
    for (let y = PISTA.topo; y < PISTA.base; y++) {
      for (let x = 0; x < POSTES; x++) {
        const n = hash2(x, y);
        px(ctx, x, y, n < 0.06 ? '#262634' : n > 0.97 ? '#14141e' : '#1a1a26');
      }
    }
    rect(ctx, 0, PISTA.topo + 2, POSTES, 1, '#55556a');
    rect(ctx, 0, PISTA.base - 3, POSTES, 1, '#55556a');
    for (let x = 0; x < POSTES; x += FAIXA) {
      rect(ctx, x, 156, 20, 2, '#a88c30');
      rect(ctx, x, 157, 20, 1, '#6a5a20');
    }
    // o meio-fio e a calçada de cá
    rect(ctx, 0, PISTA.base, POSTES, 1, '#5a5a70');
    rect(ctx, 0, PISTA.base + 1, POSTES, 1, '#101018');
    rect(ctx, 0, PISTA.base + 2, POSTES, WORLD_H - PISTA.base - 2, '#2e2e40');
    for (let x = 12; x < POSTES; x += 20) rect(ctx, x, PISTA.base + 2, 1, WORLD_H - PISTA.base - 2, '#24243a');
  });

  function desenharPoste(ctx, x) {
    // a luz: o cone fraquinho e a mancha na calçada
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = 0.05;
      for (let y = 82; y < H + 4; y++) {
        const meia = 2 + Math.floor((y - 82) / (2.4 + i));
        rect(ctx, x + 9 - meia, y, meia * 2, 1, '#f8d880');
      }
    }
    ctx.globalAlpha = 0.16;
    fillEllipse(ctx, x + 9, H + 4, 18, 3, '#f8d880');
    ctx.globalAlpha = 1;
    rect(ctx, x, 78, 2, H - 76, '#3c3c54');
    rect(ctx, x, 78, 1, H - 76, '#5a5a78');
    rect(ctx, x - 1, H - 1, 4, 4, '#3c3c54');
    rect(ctx, x, 77, 10, 1, '#5a5a78');
    rect(ctx, x + 6, 78, 7, 2, '#3c3c54');
    rect(ctx, x + 7, 80, 5, 1, '#fff4c0');
  }

  function repetir(ctx, imagem, andou, y) {
    const w = imagem.width;
    for (let x = Math.floor(andou) % w - w; x < WORLD_W; x += w) ctx.drawImage(imagem, x, y);
  }

  // ---------- estado ----------
  const { LARGURA, CHAO } = ViaturaCreditos;
  // até onde o caminhão vai: x é a frente dele; y, o chão das rodas (sempre dentro da pista)
  const LIMITES = { x0: 3, x1: WORLD_W - LARGURA - 3, y0: PISTA.topo + 7, y1: PISTA.base - 5 };
  const PARADA = { x: 68, y: 150 };
  const VEL_DIRIGIR = { x: 74, y: 46 }; // pixels por segundo
  const T_CLAREAR = 1.5;
  const T_CHEGADA = 4;
  const T_ESPERA_SOM = 2.5; // sem som no navegador, os créditos correm pelo próprio relógio
  const T_ESCURECER = 2.5;
  const T_PRETO = 1;
  const T_SURGIR_FIM = 1.5;
  const FIM = C.letrasDeFogo('FIM', 8);

  let fase = 'silencio'; // silencio | rodando | saindo | escurecendo | fim
  let t = 0; // desde o começo da fase
  let relogio = 0; // em que segundo da música a cena está
  let segredos = false;
  let dirigindo = false; // o jogador já pegou o volante
  let caminhao = { x: 0, y: 0, vx: 0, vy: 0 };
  let andou = 0; // quanto a rua já passou
  let ritmo = 1; // a velocidade da rua (no fim, ela para e o caminhão segue)
  let textos = [];

  function iniciar(opcoes = {}) {
    segredos = !!opcoes.segredos;
    fase = 'silencio';
    t = 0;
    relogio = 0;
    dirigindo = false;
    caminhao = { x: WORLD_W + 50, y: PARADA.y, vx: 0, vy: 0 };
    andou = 0;
    ritmo = 1;
    let de = T_PRIMEIRO;
    const recado = segredos ? TEXTO_SEGREDOS : TEXTO_FALTAM;
    const todos = [...TEXTOS, [null, recado], [null, TEXTO_REDES]];
    textos = todos.map(([titulo, corpo], i) => {
      const fica = corpo === recado ? T_FICA_RECADO : T_FICA;
      const texto = { ...criarTexto(titulo, corpo, i % 2 === 1), de, fica };
      de += T_SURGE + fica + T_SOME + T_VAZIO;
      return texto;
    });
  }

  function mudar(nova) {
    fase = nova;
    t = 0;
  }

  // a cena anda junto com a música: segue o próprio relógio e se acerta por ela
  function acertarRelogio(dt) {
    relogio += dt;
    const musica = Som.posicaoDaTrilha(MUSICA);
    if (musica === null) return;
    if (Math.abs(musica - relogio) > 0.3) relogio = musica;
    else relogio += (musica - relogio) * 0.1;
  }

  // o caminhão no automático: chega pela direita e passeia de leve para a frente e para trás
  function rodarSozinho(dt) {
    if (t < T_CHEGADA) {
      caminhao.x = PARADA.x + (WORLD_W + 50 - PARADA.x) * (1 - t / T_CHEGADA) ** 2;
      return;
    }
    const k = t - T_CHEGADA;
    caminhao.x = PARADA.x + Math.sin(k * 0.45) * 22;
    caminhao.y = PARADA.y + (1 - Math.cos(k * 0.27)) * 2;
  }

  // o jogador ao volante: acelera e freia macio, e não sai da estrada
  function dirigir(dt) {
    const eixo = (menos, mais) => (Input[mais] ? 1 : 0) - (Input[menos] ? 1 : 0);
    const c = caminhao;
    const macio = 1 - Math.exp(-dt * 7);
    c.vx += (eixo('left', 'right') * VEL_DIRIGIR.x - c.vx) * macio;
    c.vy += (eixo('up', 'down') * VEL_DIRIGIR.y - c.vy) * macio;
    const x = clamp(c.x + c.vx * dt, LIMITES.x0, LIMITES.x1);
    const y = clamp(c.y + c.vy * dt, LIMITES.y0, LIMITES.y1);
    if (x === LIMITES.x0 || x === LIMITES.x1) c.vx = 0;
    if (y === LIMITES.y0 || y === LIMITES.y1) c.vy = 0;
    c.x = x;
    c.y = y;
  }

  function atualizar(dt) {
    t += dt;
    // pedida até o fim da cena: a "Mão Estendida" toca uma vez só e depois fica em silêncio
    if (fase !== 'fim') Som.trilha({ musica: MUSICA });
    if (fase === 'silencio') {
      if (Som.posicaoDaTrilha(MUSICA) !== null || t > T_ESPERA_SOM) mudar('rodando');
      return;
    }
    andou += VEL * ritmo * dt;
    if (fase === 'rodando') {
      acertarRelogio(dt);
      const pegou = Input.up || Input.down || Input.left || Input.right;
      if (segredos && t >= T_CHEGADA && pegou) dirigindo = true;
      if (dirigindo) dirigir(dt);
      else rodarSozinho(dt);
      if (relogio >= DURACAO_MUSICA) {
        caminhao.vx = 0;
        mudar('saindo');
      }
    } else if (fase === 'saindo') {
      // a rua vai parando, e o caminhão segue viagem
      relogio += dt;
      ritmo = Math.max(0, ritmo - dt / 2.5);
      caminhao.vx = Math.max(-VEL * 1.4, caminhao.vx - 45 * dt);
      caminhao.x += caminhao.vx * dt;
      if (caminhao.x < -LARGURA - 20) mudar('escurecendo');
    } else if (fase === 'escurecendo') {
      ritmo = Math.max(0, ritmo - dt / 2.5);
      if (t >= T_ESCURECER) mudar('fim');
    }
  }

  // ---------- desenho ----------
  // os fades em degraus, como as paletas do SNES
  const degraus = (v, n) => Math.round(clamp(v, 0, 1) * n) / n;

  function desenharTextos(ctx) {
    textos.forEach(({ imagem, x, de, fica }) => {
      const k = t - de;
      if (k <= 0 || k >= T_SURGE + fica + T_SOME) return;
      ctx.globalAlpha = degraus(Math.min(k / T_SURGE, (T_SURGE + fica + T_SOME - k) / T_SOME), 12);
      ctx.drawImage(imagem, x, TOPO_TEXTO);
    });
    ctx.globalAlpha = 1;
  }

  function escurecer(ctx, quanto) {
    if (quanto <= 0) return;
    ctx.globalAlpha = degraus(quanto, 16);
    rect(ctx, 0, 0, WORLD_W, WORLD_H, '#000000');
    ctx.globalAlpha = 1;
  }

  function desenhar(ctx) {
    if (fase === 'silencio' || fase === 'fim') {
      rect(ctx, 0, 0, WORLD_W, WORLD_H, '#000000');
      if (fase === 'fim' && t > T_PRETO) {
        ctx.globalAlpha = degraus((t - T_PRETO) / T_SURGIR_FIM, 12);
        ctx.drawImage(FIM, Math.floor((WORLD_W - FIM.width) / 2), Math.floor((WORLD_H - FIM.height) / 2));
        ctx.globalAlpha = 1;
      }
      return;
    }
    ctx.drawImage(CEU, 0, 0);
    C.desenharEstrelas(ctx, relogio);
    repetir(ctx, PREDIOS_LONGE, andou / 8, 0);
    repetir(ctx, PREDIOS_PERTO, andou / 4, 0);
    repetir(ctx, RUA, andou, H);
    for (let x = Math.floor(andou) % POSTES - 60; x < WORLD_W + 20; x += POSTES) desenharPoste(ctx, x);

    // o balanço da lataria e o giroflex, na batida da música
    const batida = relogio / BATIDA;
    ViaturaCreditos.desenhar(ctx, Math.round(caminhao.x), Math.round(caminhao.y) - CHAO, {
      andou: andou - caminhao.x,
      vermelho: Math.floor(batida) % 2 === 0,
      cruz: segredos,
      pulo: batida % 1 < 0.22 ? -1 : 0,
      t: relogio,
    });
    if (fase === 'rodando') {
      desenharTextos(ctx);
      escurecer(ctx, 1 - t / T_CLAREAR);
    } else if (fase === 'escurecendo') {
      escurecer(ctx, t / T_ESCURECER);
    }
  }

  return { iniciar, atualizar, desenhar, estado: () => ({ fase, t, relogio, dirigindo, caminhao: { ...caminhao } }) };
}());

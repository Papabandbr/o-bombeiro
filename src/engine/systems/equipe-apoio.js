// A equipe de apoio: soldados que o herói chama pelo rádio (193 - Bombeiro) e distribui pelas
// salas da ocorrência (fase 11, o cinema). Um mapa a usa com "apoio: <equipe>" (a mesma em todas
// as salas da fase); fase.js chama atualizar(dt, c) a cada quadro e desenha os jatos e o fade.
//
// - Chamada: com o herói na rua, a tela escurece e clareia já com os soldados na calçada. Com
//   ele lá dentro, passado o tempo da viagem, eles chegam e o telefone toca (quem liga é o
//   primeiro da lista ainda sem sala); se o herói sai para a rua, o telefone para.
// - Distribuição (falando com um deles ou pelo telefone): uma pergunta por soldado, só com as
//   salas que sobraram. Com "B" ele para no meio: os que já têm sala vão, os outros esperam.
// - Marcha: cada um vai a pé, da calçada à porta, pelo corredor e até a sala dele.
// - Na sala: anda a esmo; quando um foco entra no campo de visão, chega perto e joga água até
//   apagar (em 1/3 do tempo do herói, sem gastar carga). O foco no alto leva o jato alto.
// - Sala limpa: avisa o herói (de viva voz ou pelo telefone) e vai para outra sala com fogo; com
//   tudo apagado, um aviso só e todos voltam para a calçada.
//
// Tudo isso corre também nas salas em que o herói não está (lá, sem desenho nem partículas).
//
// cfg: {
//   soldados: [{ id, nome, posto: { x, y } }], na ordem das perguntas (x, y: os pés)
//   rua: nome do mapa; rotaRua: [{ x, y }] até a porta
//   corredor: { mapa, entrada: { x, y }, rota(sala) }
//   salas: [{ numero, mapa, entrada: { x, y }, dentro: { x, y } }]
//   falas: { pronto(nome), distribuicao(nome), salaLimpa(nome, sala, varios), salaLimpaAqui, tudoLimpo, fim }
//
//   Opcionais (fase 12, o parque):
//   - sala.rotulo: o nome dela na pergunta e no aviso (senão, o número);
//   - sala.trechos(): uma sequência de mapas ligados pela borda, [{ mapa, entrada, dentro, saida }]
//     (entrada: a borda do lado de onde se chega; saida: a borda que leva ao trecho seguinte).
//     O soldado entra pelo primeiro e, com o trecho limpo, segue para o próximo com fogo; a sala
//     só está limpa com todos os trechos apagados. Sem trechos, a sala é um mapa só;
//   - podeEntrar(): enquanto for falso, quem chega ao fim da rota da rua espera ali (o portão
//     trancado);
//   - jatoLongo: o foco que o jato normal não alcança é atacado com o jato longo.
// }

function criarEquipeApoio(cfg) {
  const VELOCIDADE = 48; // pixels por segundo (o herói anda a 72)
  const RITMO = 3; // quanto apaga por segundo, perto do jato do herói (1): 1/3 do tempo dele por foco
  const VISAO = 120; // até onde enxerga um foco...
  const VISAO_COS = 0.77; // ...num leque de uns 40 graus para cada lado de onde olha
  const VISAO_PERTO = 26; // colado nele, percebe o fogo em qualquer direção
  const VIAGEM = 5; // segundos até a equipe chegar, com o herói dentro do prédio
  const ESPERA_TELEFONE = 5; // com eles na rua, segundos do herói lá dentro até o telefone tocar
  const ESPERA_REDISCAR = 12; // desistiu no meio da distribuição pelo telefone
  const TRIM = 1.2;
  const TRIM_PAUSA = 1;
  const FADE = { escurecer: 0.9, escuro: 0.5, clarear: 0.9 };
  const ORDEM_DIRS = ['up', 'down', 'left', 'right'];

  let estado = null; // null | 'caminho' (chamada atendida) | 'chegou'
  let viagem = 0;
  let fade = null; // { t, chegou }
  let telefone = { tocando: false, espera: ESPERA_TELEFONE, trim: 0, brilho: 0 };
  let fila = []; // os soldados que ainda vão receber a sala, na distribuição em andamento
  let perguntar = false; // a fala fechou: hora da pergunta
  let mapaVisto = null; // o mapa do último quadro (os jatos recomeçam ao trocar de sala)
  let heroi = null;

  const soldados = cfg.soldados.map((d) => ({ ...d }));
  const salaDe = (numero) => cfg.salas.find((s) => s.numero === numero);
  const semSala = () => soldados.filter((s) => !s.sala);
  // os mapas de uma sala, na ordem (sem "trechos", a própria sala)
  const trechosDe = (sala) => (sala.trechos ? sala.trechos() : [sala]);
  // onde o soldado está na sala dele
  const trechoDe = (s) => trechosDe(salaDe(s.sala))[s.trecho || 0];
  const rotuloDe = (numero) => {
    const sala = salaDe(numero);
    return sala && sala.rotulo ? sala.rotulo : numero;
  };

  function reiniciarSoldado(s) {
    Object.assign(s, {
      sala: null, estado: null, mapa: null, x: 0, y: 0, dir: 'down', andando: false, animT: 0, t: rand(0, 3),
      rota: [], atraso: 0, etapa: null, jogando: false, jato: createJato(), cfgJato: JATOS.normal,
      alvo: null, dirAlvo: null, pausa: 0, olhada: 0, semAcerto: 0, ignorados: new Map(),
      origem: null, fora: false, avisando: false,
      tinhaFogo: null, // a sala ainda tinha fogo quando ele entrou (null: acabou de entrar)
      trecho: 0, // em qual mapa da sala ele está (ver "trechos")
    });
  }
  soldados.forEach(reiniciarSoldado);

  const porNaSala = (s) => {
    const t = trechosDe(salaDe(s.sala))[0];
    Object.assign(s, { estado: 'sala', mapa: t.mapa, x: t.dentro.x, y: t.dentro.y, rota: [], pausa: 0.5, trecho: 0 });
  };

  function chegar() {
    estado = 'chegou';
    soldados.filter((s) => !s.estado).forEach((s) => {
      Object.assign(s, { estado: 'posto', mapa: cfg.rua, x: s.posto.x, y: s.posto.y, dir: 'down' });
    });
  }

  // ---------- a distribuição ----------
  function distribuirA(primeiro) {
    fila = [primeiro, ...semSala().filter((s) => s !== primeiro)];
    perguntar = true;
  }

  function perguntarSala() {
    const s = fila[0];
    if (!s) {
      despachar();
      return;
    }
    const livres = cfg.salas.map((l) => l.numero).filter((n) => !soldados.some((o) => o.sala === n));
    Escolha.abrir({
      pergunta: cfg.falas.distribuicao(s.nome),
      opcoes: livres.map((n) => String(rotuloDe(n))),
      vertical: true,
      aoEscolher(i) {
        if (i === null) {
          fila = [];
          despachar();
          return;
        }
        s.sala = livres[i];
        fila.shift();
        perguntarSala();
      },
    });
  }

  // quem já tem sala parte, um atrás do outro (o mais perto da porta sai na frente)
  function despachar() {
    telefone.tocando = false;
    telefone.espera = ESPERA_REDISCAR;
    const porta = cfg.rotaRua[cfg.rotaRua.length - 1];
    soldados.filter((s) => s.sala && s.estado === 'posto')
      .sort((a, b) => Math.abs(a.x - porta.x) - Math.abs(b.x - porta.x))
      .forEach((s, i) => {
        s.estado = 'marcha';
        s.etapa = 'rua';
        s.atraso = 0.3 + i * 0.5;
        s.rota = cfg.rotaRua.map((p) => ({ ...p }));
      });
  }

  function olharPara(s, h) {
    const dx = h.x + h.w / 2 - s.x;
    const dy = h.y + h.h - s.y;
    if (Math.abs(dx) > Math.abs(dy)) s.dir = dx < 0 ? 'left' : 'right';
    else s.dir = dy < 0 ? 'up' : 'down';
  }

  function falarCom(s) {
    if (heroi) olharPara(s, heroi);
    if (s.estado === 'posto') distribuirA(s);
  }

  function atender() {
    const s = semSala()[0];
    telefone.tocando = false;
    telefone.espera = ESPERA_REDISCAR;
    Som.telefoneAtender();
    CaixaTexto.abrir(cfg.falas.pronto(s.nome));
    distribuirA(s);
  }

  // devolve true quando o herói atendeu
  function atualizarTelefone(dt, c) {
    if (estado !== 'chegou' || c.mapa === cfg.rua || !soldados.some((s) => s.estado === 'posto' && !s.sala) || avisos.length) {
      telefone.tocando = false;
      telefone.espera = ESPERA_TELEFONE;
      return false;
    }
    if (!telefone.tocando) {
      telefone.espera -= dt;
      if (telefone.espera > 0) return false;
      telefone.tocando = true;
      telefone.trim = 0;
    }
    telefone.brilho += dt;
    telefone.trim -= dt;
    if (telefone.trim <= 0) {
      telefone.trim = TRIM + TRIM_PAUSA;
      Som.telefoneTrim(TRIM);
    }
    if (!apertou('a') || c.heroi.golpe) return false;
    atender();
    return true;
  }

  // ---------- os caminhos dentro de uma sala ----------
  // Uma grade de 4 px com os lugares onde cabem os pés do soldado (longe das paredes, das
  // poltronas e dos focos acesos)
  const PASSO = 4;
  const COLS = WORLD_W / PASSO;
  const LINHAS = WORLD_H / PASSO;
  const ponto = (i) => ({ x: (i % COLS) * PASSO, y: Math.floor(i / COLS) * PASSO });
  const pes = (x, y) => ({ x: x - 5, y: y - 6, w: 10, h: 6 });
  let fixas = {}; // por mapa: as casas livres, sem contar o fogo (refeitas a cada jogo)

  function casasLivres(nome, focos) {
    if (!fixas[nome]) {
      const m = MAPAS[nome];
      const solidos = [
        ...m.solidos,
        ...(m.props || []).filter((p) => PROPS[p.tipo].solido).map((p) => {
          const s = PROPS[p.tipo].solido;
          return { x: p.x + s.ox, y: p.y + s.oy, w: s.w, h: s.h };
        }),
      ];
      fixas[nome] = Array.from({ length: COLS * LINHAS }, (_, i) => {
        const p = ponto(i);
        const b = pes(p.x, p.y);
        return b.x >= 0 && b.y >= 0 && b.x + b.w <= WORLD_W && !solidos.some((s) => rectsIntersect(b, s));
      });
    }
    const fogo = focos.filter(focoBloqueia).map(solidoFoco)
      .map((s) => ({ x: s.x - 2, y: s.y - 2, w: s.w + 4, h: s.h + 4 }));
    return fixas[nome].map((ok, i) => {
      if (!ok) return false;
      const p = ponto(i);
      return !fogo.some((f) => rectsIntersect(pes(p.x, p.y), f));
    });
  }

  // a distância a pé (em casas) do soldado a todas as casas, e de onde se chega a cada uma
  function explorar(s, focos) {
    const livres = casasLivres(s.mapa, focos);
    let inicio = -1;
    let perto = Infinity;
    livres.forEach((ok, i) => {
      if (!ok) return;
      const p = ponto(i);
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      if (d < perto) {
        perto = d;
        inicio = i;
      }
    });
    const dist = new Array(livres.length).fill(Infinity);
    const de = new Array(livres.length).fill(-1);
    if (inicio < 0) return { dist, de };
    dist[inicio] = 0;
    const lista = [inicio];
    for (let k = 0; k < lista.length; k++) {
      const i = lista[k];
      const cx = i % COLS;
      const cy = Math.floor(i / COLS);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = cx + dx;
          const ny = cy + dy;
          if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= COLS || ny >= LINHAS) continue;
          const j = ny * COLS + nx;
          // na diagonal, só se as duas casas do lado estiverem livres (não corta quina)
          if (!livres[j] || (dx && dy && (!livres[cy * COLS + nx] || !livres[ny * COLS + cx]))) continue;
          const d = dist[i] + (dx && dy ? 1.42 : 1);
          if (d >= dist[j] - 0.001) continue;
          dist[j] = d;
          de[j] = i;
          lista.push(j);
        }
      }
    }
    return { dist, de };
  }

  function rotaAte(mapaDeCasas, destino) {
    const rota = [];
    for (let i = destino; i >= 0; i = mapaDeCasas.de[i]) rota.unshift(ponto(i));
    return rota;
  }

  // ---------- o fogo ----------
  const corpoDe = (x, y, dir) => ({ x: x - 5, y: y - 6, w: 10, h: 6, dir });

  function enxerga(s, f) {
    const dx = f.x - s.x;
    const dy = f.cy - (s.y - 12);
    const dist = Math.hypot(dx, dy);
    if (dist <= VISAO_PERTO) return true;
    const d = DIRS[s.dir];
    return dist <= VISAO && (dx * d.x + dy * d.y) / dist >= VISAO_COS;
  }

  // o lugar mais perto de onde o jato pega o foco: { rota, dir, cfg }, ou null se não houver
  function planejarAtaque(s, foco, focos) {
    const casas = explorar(s, focos);
    const alto = foco.telhado || foco.alto;
    const jatoCfg = alto ? JATOS.alto : JATOS.normal;
    // longe demais para o jato normal (ex.: atrás de pedras baixas): o longo, se a fase deixar
    const tentar = (jcfg, perto, longe) => {
      let melhor = null;
      casas.dist.forEach((d, i) => {
        if (d === Infinity) return;
        const p = ponto(i);
        ORDEM_DIRS.forEach((dir) => {
          const origem = getBocal(corpoDe(p.x, p.y, dir));
          const m = medirAlvo(origem, DIRS[dir], focos, jcfg, jcfg.alcance);
          if (!m || m.foco !== foco) return;
          // nem colado na chama nem no limite do alcance
          if (!alto && (m.dist < perto || m.dist > longe)) return;
          const lado = DIRS[dir].x ? Math.abs(foco.cy - origem.y) : Math.abs(foco.x - origem.x);
          const nota = d * PASSO + lado * 3;
          if (!melhor || nota < melhor.nota) melhor = { nota, i, dir };
        });
      });
      return melhor && { rota: rotaAte(casas, melhor.i), dir: melhor.dir, cfg: jcfg };
    };
    return tentar(jatoCfg, 8, 34) || (!alto && cfg.jatoLongo ? tentar(JATOS.longo, 8, 82) : null);
  }

  function procurarFogo(s, focos) {
    const vistos = focos.filter((f) => !f.extinto && !(s.ignorados.get(f) > s.t) && enxerga(s, f))
      .sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y));
    for (const f of vistos) {
      const plano = planejarAtaque(s, f, focos);
      if (plano) {
        s.alvo = f;
        s.rota = plano.rota;
        s.dirAlvo = plano.dir;
        s.cfgJato = plano.cfg;
        s.semAcerto = 0;
        return;
      }
      s.ignorados.set(f, s.t + 4);
    }
  }

  // ---------- andar ----------
  function andar(s, dt) {
    let resta = VELOCIDADE * dt;
    s.andando = s.rota.length > 0;
    if (s.andando) s.animT += dt;
    else s.animT = 0;
    while (resta > 0 && s.rota.length) {
      const a = s.rota[0];
      const dx = a.x - s.x;
      const dy = a.y - s.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.01) {
        const h = dx < 0 ? 'left' : 'right';
        const v = dy < 0 ? 'up' : 'down';
        // na diagonal, mantém a direção se ela for uma das duas
        if (Math.abs(dx) > Math.abs(dy) * 2) s.dir = h;
        else if (Math.abs(dy) > Math.abs(dx) * 2) s.dir = v;
        else if (s.dir !== h && s.dir !== v) s.dir = v;
      }
      if (dist <= resta) {
        s.x = a.x;
        s.y = a.y;
        s.rota.shift();
        resta -= dist;
      } else {
        s.x += (dx / dist) * resta;
        s.y += (dy / dist) * resta;
        resta = 0;
      }
    }
  }

  // troca o soldado de mapa (o jato e as poças dele ficam para trás)
  const mudarDeMapa = (s, mapa, p) => Object.assign(s, { mapa, x: p.x, y: p.y, jato: createJato() });
  const copiar = (rota) => rota.map((p) => ({ ...p }));

  // a pé, dentro do mapa do soldado, até perto de um ponto (desviando do que há no caminho)
  function caminhoAte(s, alvo, c) {
    const casas = explorar(s, c.focosDe(s.mapa));
    let perto = -1;
    let d = Infinity;
    casas.dist.forEach((v, i) => {
      if (v === Infinity) return;
      const p = ponto(i);
      const dd = Math.hypot(p.x - alvo.x, p.y - alvo.y);
      if (dd < d) { d = dd; perto = i; }
    });
    return [...(perto >= 0 ? rotaAte(casas, perto) : []), { ...alvo }];
  }

  // com o trecho dele limpo, o soldado passa para o trecho vizinho da mesma sala (passo: +1, o
  // seguinte; -1, o anterior)
  function mudarDeTrecho(s, passo, c) {
    const t = trechoDe(s);
    Object.assign(s, {
      estado: 'marcha', etapa: passo > 0 ? 'avancando' : 'recuando', atraso: 0,
      alvo: null, jogando: false, rota: caminhoAte(s, passo > 0 ? t.saida : t.entrada, c),
    });
    s.jato.ativo = false;
  }

  // etapas da ida: 'rua' -> 'corredor' -> 'entrando'; de uma sala para outra: 'saindo' ->
  // 'corredor' -> 'entrando'; e a volta para a calçada: 'saindo' -> 'corredorFora' -> 'ruaFora'.
  // Numa sala de trechos: 'avancando' / 'recuando' -> 'noTrecho' (e, ao sair, 'saindo' volta
  // trecho a trecho até o primeiro)
  function marchar(s, dt, c) {
    if (s.atraso > 0) {
      s.atraso -= dt;
      s.andando = false;
      return;
    }
    andar(s, dt);
    if (s.rota.length) return;
    const porta = cfg.rotaRua[cfg.rotaRua.length - 1];
    if (s.etapa === 'rua') {
      // o portão ainda trancado: espera ali mesmo
      if (cfg.podeEntrar && !cfg.podeEntrar()) {
        // lado a lado, sem ficar um em cima do outro
        const k = soldados.indexOf(s);
        const vez = { x: porta.x + (k - 1) * 14, y: porta.y + 4 };
        if (Math.hypot(s.x - vez.x, s.y - vez.y) > 0.5) s.rota = [vez];
        s.dir = 'up';
        return;
      }
      mudarDeMapa(s, cfg.corredor.mapa, cfg.corredor.entrada);
      Object.assign(s, { etapa: 'corredor', dir: 'up', rota: copiar(cfg.corredor.rota(s.sala)) });
    } else if (s.etapa === 'corredor') {
      const t = trechosDe(salaDe(s.sala))[0];
      mudarDeMapa(s, t.mapa, t.entrada);
      Object.assign(s, { etapa: 'entrando', trecho: 0, rota: [{ ...t.dentro }] });
    } else if (s.etapa === 'entrando') {
      Object.assign(s, { estado: 'sala', pausa: 0.4, tinhaFogo: null });
    } else if (s.etapa === 'avancando' || s.etapa === 'recuando') {
      const passo = s.etapa === 'avancando' ? 1 : -1;
      s.trecho += passo;
      const t = trechoDe(s);
      mudarDeMapa(s, t.mapa, passo > 0 ? t.entrada : t.saida);
      Object.assign(s, { etapa: 'noTrecho', rota: passo > 0 ? [{ ...t.dentro }] : [] });
    } else if (s.etapa === 'noTrecho') {
      Object.assign(s, { estado: 'sala', pausa: 0.4 });
    } else if (s.etapa === 'saindo' && s.trecho > 0) {
      // ainda num trecho do meio: passa para o anterior, pela borda, e segue até a entrada dele
      // (a sala de onde ele sai é a "origem": "sala" já é a do destino)
      s.trecho -= 1;
      const t = trechosDe(salaDe(s.origem))[s.trecho];
      mudarDeMapa(s, t.mapa, t.saida);
      s.rota = caminhoAte(s, t.entrada, c);
    } else if (s.etapa === 'saindo') {
      // a rota até a porta da sala de onde ele vem, ao contrário
      const volta = copiar(cfg.corredor.rota(s.origem)).reverse();
      mudarDeMapa(s, cfg.corredor.mapa, volta.shift());
      s.etapa = s.fora ? 'corredorFora' : 'corredor';
      s.rota = [...volta, ...copiar(s.fora ? [cfg.corredor.entrada] : cfg.corredor.rota(s.sala))];
    } else if (s.etapa === 'corredorFora') {
      mudarDeMapa(s, cfg.rua, porta);
      Object.assign(s, { etapa: 'ruaFora', rota: [...copiar(cfg.rotaRua).reverse(), { ...s.posto }] });
    } else {
      Object.assign(s, { estado: 'fim', dir: 'down' });
    }
  }

  // manda o soldado, de onde estiver, para outra sala (numero) ou de volta à calçada (null)
  function irPara(s, numero, atraso, c) {
    // já a caminho da porta de uma sala: segue nele, só muda o destino
    if (s.estado === 'marcha' && s.etapa === 'saindo') {
      s.fora = numero === null;
      if (numero !== null) s.sala = numero;
      return;
    }
    const eraMarcha = s.estado === 'marcha';
    const entrando = eraMarcha && s.etapa === 'entrando';
    const naRua = s.mapa === cfg.rua;
    const noCorredor = s.mapa === cfg.corredor.mapa;
    Object.assign(s, {
      estado: 'marcha', fora: numero === null, atraso, avisando: false, alvo: null, jogando: false, andando: false,
    });
    s.jato.ativo = false;
    const origem = s.sala;
    if (numero !== null) s.sala = numero;
    if (naRua) {
      s.etapa = 'ruaFora';
      s.rota = [{ ...s.posto }];
    } else if (noCorredor) {
      const meio = cfg.corredor.entrada.x;
      s.etapa = 'corredorFora';
      s.rota = [{ x: meio, y: s.y }, { ...cfg.corredor.entrada }];
    } else if (trechosDe(salaDe(origem)).length === 1) {
      const sala = salaDe(origem);
      const casas = explorar(s, c.focosDe(s.mapa));
      let perto = -1;
      let d = Infinity;
      casas.dist.forEach((v, i) => {
        if (v === Infinity) return;
        const p = ponto(i);
        const dd = Math.hypot(p.x - sala.dentro.x, p.y - sala.dentro.y);
        if (dd < d) { d = dd; perto = i; }
      });
      s.origem = origem;
      s.etapa = 'saindo';
      // quem ainda vinha entrando está na porta: dá meia-volta
      s.rota = [...(eraMarcha ? [] : rotaAte(casas, perto)), { ...sala.entrada }];
    } else {
      // numa sala de trechos: volta pela borda de entrada do trecho em que está
      const t = trechosDe(salaDe(origem))[s.trecho || 0];
      s.origem = origem;
      s.etapa = 'saindo';
      s.rota = entrando ? [{ ...t.entrada }] : caminhoAte(s, t.entrada, c);
    }
  }

  // ---------- sala limpa: o aviso e a próxima sala ----------
  // Apagado o último foco de uma sala com soldados, um deles avisa: de viva voz, se o herói está
  // ali; senão, pelo telefone, que toca até 3 segundos. Atendido ou não, o grupo segue junto para
  // uma das salas com fogo. Apagado o último foco de todos, há um aviso só, e todos voltam para a
  // calçada. Chegando a uma sala que já estava limpa, o soldado segue adiante sem avisar.
  const AVISO_RESPIRO = 0.8; // do fogo apagado até o aviso
  const AVISO_TOQUE = 3; // segundos de telefone tocando
  const AVISO_PAUSA = 0.6;
  let avisos = []; // na fila: { sala, grupo } ou { final: true, grupo: [quem avisa] }
  let acabou = false; // o aviso final já foi (ou está sendo) dado
  let ultimo = null; // o soldado que apagou o último foco

  const emServico = () => soldados.filter((s) => s.estado === 'marcha' || s.estado === 'sala');
  const aceso = (f) => !f.extinto;
  const temFogo = (c, mapa) => c.focosDe(mapa).some(aceso);
  const salasComFogo = (c) => cfg.salas.filter((l) => trechosDe(l).some((t) => temFogo(c, t.mapa))).map((l) => l.numero);

  // numa sala de trechos, quem ficou num trecho já limpo segue para o trecho com fogo mais perto
  // (de preferência adiante)
  function seguirTrechos(c, comFogo) {
    soldados.forEach((s) => {
      if (s.estado !== 'sala' || s.avisando || s.tinhaFogo === null || !comFogo.includes(s.sala)) return;
      const ts = trechosDe(salaDe(s.sala));
      if (ts.length < 2 || temFogo(c, s.mapa)) return;
      const acesos = ts.map((t, i) => i).filter((i) => temFogo(c, ts[i].mapa));
      const adiante = acesos.find((i) => i > s.trecho);
      mudarDeTrecho(s, adiante !== undefined ? 1 : -1, c);
    });
  }

  // o grupo vai junto para a sala em chamas com menos soldados (no empate, sorteada)
  function partir(grupo, c) {
    const comFogo = salasComFogo(c);
    if (!comFogo.length) {
      grupo.forEach((s) => { s.avisando = false; });
      return;
    }
    const gente = (n) => emServico().filter((s) => s.sala === n && !grupo.includes(s)).length;
    const menos = Math.min(...comFogo.map(gente));
    const boas = comFogo.filter((n) => gente(n) === menos);
    const destino = boas[Math.floor(Math.random() * boas.length)];
    grupo.forEach((s, i) => irPara(s, destino, i * 0.5, c));
  }

  function vigiarSalas(c) {
    const comFogo = salasComFogo(c);
    if (!comFogo.length) {
      // quem nunca recebeu uma sala não tem mais para onde ir
      soldados.forEach((s) => { if (s.estado === 'posto') s.estado = 'fim'; });
      const todos = emServico();
      if (acabou || !todos.length) return;
      acabou = true;
      todos.forEach((s) => { s.avisando = false; });
      const quem = todos.find((s) => s.mapa === c.mapa) || (todos.includes(ultimo) ? ultimo : todos[0]);
      novoAviso({ final: true, grupo: [quem] }, true);
      return;
    }
    seguirTrechos(c, comFogo);
    cfg.salas.filter((l) => !comFogo.includes(l.numero)).forEach((l) => {
      const grupo = soldados.filter((s) => s.estado === 'sala' && s.sala === l.numero && !s.avisando && s.tinhaFogo !== null);
      if (!grupo.length) return;
      if (grupo.some((s) => s.tinhaFogo)) novoAviso({ sala: l.numero, grupo });
      else partir(grupo, c);
    });
  }

  function novoAviso(a, unico = false) {
    if (unico) avisos = [];
    avisos.push({ ...a, espera: AVISO_RESPIRO, t: 0, trim: 0, tocando: false });
    a.grupo.forEach((s) => {
      if (s.estado !== 'sala') return;
      Object.assign(s, { avisando: true, rota: [], alvo: null, jogando: false, andando: false });
    });
  }

  // devolve true quando a mensagem abriu (o herói para)
  function atualizarAvisos(dt, c) {
    const a = avisos[0];
    if (!a) return false;
    a.espera -= dt;
    if (a.espera > 0) return false;
    const junto = (a.final ? emServico() : a.grupo).find((s) => s.mapa === c.mapa);
    const f = cfg.falas;
    let fala = null;
    if (junto) {
      if (c.heroi.golpe) return false;
      if (junto.estado === 'sala') olharPara(junto, c.heroi);
      fala = a.final ? f.tudoLimpo : f.salaLimpaAqui;
    } else {
      a.tocando = true;
      a.trim -= dt;
      if (a.trim <= 0 && a.t < AVISO_TOQUE - 0.1) {
        a.trim = TRIM + AVISO_PAUSA;
        Som.telefoneTrim(TRIM);
      }
      a.t += dt;
      telefone.brilho += dt;
      if (apertou('a') && !c.heroi.golpe) {
        Som.telefoneAtender();
        fala = a.final ? f.tudoLimpo : f.salaLimpa(a.grupo[0].nome, rotuloDe(a.sala), a.grupo.length > 1);
      } else if (a.t < AVISO_TOQUE) return false;
    }
    avisos.shift();
    if (a.final) emServico().forEach((s, i) => irPara(s, null, i * 0.3, c));
    else partir(a.grupo, c);
    if (fala) CaixaTexto.abrir(fala);
    return !!fala;
  }

  // anda a esmo: escolhe um canto qualquer da sala e, ao chegar, para e olha em volta
  function vagar(s, dt, focos) {
    if (s.rota.length) return;
    s.pausa -= dt;
    s.olhada -= dt;
    if (s.pausa > 0) {
      if (s.olhada <= 0) {
        s.olhada = rand(0.5, 0.9);
        s.dir = ORDEM_DIRS[Math.floor(Math.random() * 4)];
      }
      return;
    }
    const casas = explorar(s, focos);
    const destinos = [];
    casas.dist.forEach((d, i) => { if (d * PASSO > 28 && d * PASSO < 130) destinos.push(i); });
    s.pausa = rand(0.5, 1.4);
    s.olhada = rand(0.3, 0.6);
    if (destinos.length) s.rota = rotaAte(casas, destinos[Math.floor(Math.random() * destinos.length)]);
  }

  // naTela: o herói está nesta sala (o jato sai de verdade, com as gotas e o som)
  function combater(s, dt, focos, naTela, c) {
    // (num trecho novo da mesma sala, o fogo de lá também conta)
    if (!s.tinhaFogo) s.tinhaFogo = focos.some(aceso);
    if (s.alvo && s.alvo.extinto) {
      ultimo = s;
      s.alvo = null;
      s.rota = [];
      s.pausa = rand(0.6, 1);
      s.olhada = 0.4;
    }
    if (!s.alvo) procurarFogo(s, focos);
    if (!s.alvo) vagar(s, dt, focos);
    andar(s, dt);
    s.jogando = !!s.alvo && !s.rota.length;
    if (s.jogando) s.dir = s.dirAlvo;
    if (!naTela) {
      if (!s.jogando) return;
      s.alvo.apoio = RITMO;
      updateFoco(s.alvo, dt, false, false, NULAS);
      NULAS.list = [];
      // apagou longe dali: as falas de quem está na tela podem ter mudado (ex.: o funcionário)
      if (s.alvo.extinto) {
        ultimo = s;
        c.relerFalas();
      }
      return;
    }
    const corpo = corpoDe(s.x, s.y, s.dir);
    updateJato(s.jato, dt, s.jogando, getBocal(corpo), getAlturaBocal(corpo), DIRS[s.dir], s.cfgJato, focos,
      c.particulas, c.livre);
    if (!s.jogando) return;
    // (quem soma isto ao foco é o updateFoco deste quadro, em fase.js)
    if (s.jato.alvo) {
      s.jato.alvo.apoio = RITMO;
      s.semAcerto = 0;
    } else s.semAcerto += dt;
    // algo se meteu no caminho do jato: desiste deste foco por um tempo
    if (s.semAcerto > 1.5) {
      s.ignorados.set(s.alvo, s.t + 3);
      s.alvo = null;
      s.jogando = false;
      return;
    }
    Som.jato({
      tipo: s.cfgJato.arco ? 'alto' : 'normal', chegou: s.jato.len >= s.jato.alcance - 0.5, noFogo: !!s.jato.alvo, pouca: false,
    });
    if (s.jato.alvo) Som.fervura({ progresso: s.jato.alvo.progress / s.jato.alvo.apagarMs, agente: 'agua' });
  }
  const NULAS = createParticleSystem(); // as partículas das salas fora da tela (jogadas fora)

  function atualizarSoldados(dt, c) {
    if (c.mapa !== mapaVisto) {
      mapaVisto = c.mapa;
      soldados.forEach((s) => { s.jato = createJato(); });
    }
    soldados.forEach((s) => {
      if (!s.estado) return;
      s.t += dt;
      if (s.estado === 'marcha') marchar(s, dt, c);
      else if (s.estado === 'sala' && s.avisando) s.jato.ativo = false;
      else if (s.estado === 'sala') combater(s, dt, c.focosDe(s.mapa), s.mapa === c.mapa, c);
    });
  }

  // ---------- os NPCs da sala atual ----------
  const falaDe = (s) => (s.estado === 'posto' ? cfg.falas.pronto(s.nome) : s.estado === 'fim' ? cfg.falas.fim : null);
  const dadosDe = (s) => ({
    tipo: 'soldadoApoio', soldado: s, x: s.x, y: s.y, fala: falaDe(s), aoFalar: () => falarCom(s),
  });

  function sincronizarNpcs(c) {
    for (let i = c.npcs.length - 1; i >= 0; i--) {
      const s = c.npcs[i].soldado;
      if (s && s.mapa !== c.mapa) c.npcs.splice(i, 1);
    }
    soldados.forEach((s) => {
      if (s.mapa !== c.mapa) return;
      const n = c.npcs.find((o) => o.soldado === s) || c.adicionarNpc(dadosDe(s));
      n.fala = falaDe(s);
      n.x = s.x;
      n.y = s.y;
      n.sortY = s.y;
      n.areaFala.x = s.x + n.def.areaFala.ox;
      n.areaFala.y = s.y + n.def.areaFala.oy;
    });
  }

  return {
    soldados,
    // salvo: { chamada, salas: { id: número } } (os já distribuídos voltam direto nas salas)
    iniciar(salvo) {
      soldados.forEach(reiniciarSoldado);
      estado = null;
      fade = null;
      fila = [];
      perguntar = false;
      mapaVisto = null;
      avisos = [];
      acabou = false;
      ultimo = null;
      fixas = {}; // as salas podem mudar de um jogo para o outro (o sorteio da fase 12)
      telefone = { tocando: false, espera: ESPERA_TELEFONE, trim: 0, brilho: 0 };
      if (!salvo || !salvo.chamada) return;
      soldados.forEach((s) => {
        s.sala = salvo.salas[s.id] || null;
        if (s.sala) porNaSala(s);
      });
      chegar();
    },
    ler: () => ({
      chamada: !!estado,
      salas: Object.fromEntries(soldados.filter((s) => s.sala).map((s) => [s.id, s.sala])),
    }),
    chamada: () => !!estado,
    chamar() {
      estado = 'caminho';
      viagem = VIAGEM;
    },
    // o herói passou por uma porta: se saiu para a rua com a equipe a caminho, ela já está lá
    entrou(mapa) {
      if (estado === 'caminho' && mapa === cfg.rua) chegar();
    },
    npcsEm: (mapa) => soldados.filter((s) => s.mapa === mapa).map(dadosDe),
    // parados na calçada, eles ocupam lugar (menos se já estiverem em cima do herói)
    solidos(h) {
      if (!h) return [];
      return soldados.filter((s) => s.estado === 'posto' || s.estado === 'fim').map((s) => pes(s.x, s.y))
        .filter((b) => !rectsIntersect(b, h));
    },
    // c: { mapa, heroi, npcs, particulas, livre, focosDe(nome), adicionarNpc, relerFalas }
    // devolve true quando o herói deve ficar parado (o fade, uma pergunta, o telefone atendido)
    atualizar(dt, c) {
      heroi = c.heroi;
      if (fade) {
        fade.t += dt;
        if (!fade.chegou && fade.t >= FADE.escurecer + FADE.escuro / 2) {
          fade.chegou = true;
          chegar();
          // o herói estava bem no lugar deles: dá um passo para a rua, no escuro
          const h = c.heroi;
          if (soldados.some((s) => rectsIntersect({ x: s.x - 14, y: s.y - 16, w: 28, h: 26 }, h))) {
            h.y = Math.max(...soldados.map((s) => s.posto.y)) + 22;
            h.dir = 'up';
          }
          sincronizarNpcs(c);
        }
        if (fade.t >= FADE.escurecer + FADE.escuro + FADE.clarear) fade = null;
        return true;
      }
      if (perguntar) {
        perguntar = false;
        perguntarSala();
        return true;
      }
      if (estado === 'caminho' && c.mapa === cfg.rua) {
        fade = { t: 0, chegou: false };
        return true;
      }
      if (estado === 'caminho') {
        viagem -= dt;
        if (viagem <= 0) {
          chegar();
          telefone.espera = 0;
        }
      }
      if (atualizarAvisos(dt, c) || atualizarTelefone(dt, c)) return true;
      atualizarSoldados(dt, c);
      vigiarSalas(c);
      sincronizarNpcs(c);
      return false;
    },
    tocando: () => telefone.tocando || (!!avisos.length && avisos[0].tocando),
    brilho: () => telefone.brilho,
    emFade: () => !!fade,
    desenharChao(ctx, mapa) {
      if (mapa !== mapaVisto) return;
      soldados.forEach((s) => { if (s.mapa === mapa) drawPocas(ctx, s.jato); });
    },
    desenharJatos(ctx, mapa) {
      if (mapa !== mapaVisto) return;
      soldados.forEach((s) => { if (s.mapa === mapa) drawJato(ctx, s.jato); });
    },
    desenharFade(ctx) {
      if (!fade) return;
      const { t } = fade;
      let p = 1;
      if (t < FADE.escurecer) p = t / FADE.escurecer;
      else if (t > FADE.escurecer + FADE.escuro) p = 1 - (t - FADE.escurecer - FADE.escuro) / FADE.clarear;
      ctx.globalAlpha = Math.ceil(clamp(p, 0, 1) * 16) / 16;
      rect(ctx, 0, 0, WORLD_W, WORLD_H, '#000000');
      ctx.globalAlpha = 1;
    },
  };
}

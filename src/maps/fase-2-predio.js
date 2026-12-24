// fase-2-predio — o prédio da fase 2 por dentro (ambiente interno). Todos os andares têm
// o mesmo desenho, então os mapas são montados aqui, um par por andar:
//
// - o hall ("fase-2-predio-andar-N"): na parede de cima, as portas dos dois apartamentos
//   (a oeste e a leste) e, entre elas, o elevador; mais à direita, o padrão de luz; na
//   parede da direita, a porta da escada. No térreo (N = 0), a porta de vidro de baixo é
//   a saída para a rua.
// - a escadaria ("fase-2-predio-escada-N"), a leste do hall: o lance que sobe, o lance que
//   desce e o número do andar pintado na parede. Subindo por um lance, o herói chega ao
//   andar de cima saindo pelo lance que desce de lá (e vice-versa), como numa escada de
//   prédio, que vai e volta.
//
// Energia: cada andar (hall e escadaria) depende de dois circuitos, o do prédio e o do
// próprio andar. Com qualquer um desligado, o andar fica às escuras (só a lanterna
// clareia), a luz de emergência da escadaria acende e as setas do chão continuam brilhando.

// ocorrencia (fase 2 - B): o sorteio do apartamento (OCORRENCIA_FASE_2B). A porta dele pode
// ser estourada sem fim de jogo e, pelo vão, leva a "apartamento" (o nome do mapa de dentro).
function criarPredioFase2({ prefixo, ruaNome, modoA = false, ocorrencia = null, apartamento = null }) {
  const ULTIMO_ANDAR = 8;
  const p = PREDIO;
  const e = ESCADARIA;
  const portaEscada = { y: 88, h: 32 }; // a mesma nos dois lados da parede
  const portaRua = { x: 112, w: 32 };
  const meioDaPorta = portaEscada.y + portaEscada.h / 2;
  const PORTAS_APTO = [HALL_PREDIO.portaOeste, HALL_PREDIO.portaLeste]; // a do x01 e a do x02

  // uma porta que a ocorrência já deixa aberta (fase 2 - F: o apartamento do Machado Mágico),
  // no andar "n": { andar, lado, mapa }
  const abertaNo = (n) => (ocorrencia && ocorrencia.aberta && ocorrencia.aberta.andar === n
    ? ocorrencia.aberta : null);

  const nomeAndar = (n) => `${prefixo}-andar-${n}`;
  const nomeEscada = (n) => `${prefixo}-escada-${n}`;
  const rotulo = (n) => (n === 0 ? 'T' : String(n));

  const CIRCUITO_PREDIO = prefixo;
  const circuitoAndar = (n) => `${prefixo}-andar-${n}`;
  const circuitos = (n) => [CIRCUITO_PREDIO, circuitoAndar(n)];

  // os andares em que o elevador para (o que aparece no painel de dentro da cabine)
  const PARADAS_DO_ELEVADOR = Array.from({ length: ULTIMO_ANDAR + 1 }, (_, n) => ({
    nome: n === 0 ? FALAS_ELEVADOR.terreo : `${FALAS_ELEVADOR.andar} ${n}`,
    mapa: nomeAndar(n),
  }));
  // a cabine: o vão por onde o herói entra (parede enquanto a porta está fechada) e o
  // fundo dela. O vão é mais estreito que a porta para o boneco caber inteiro entre as folhas
  const VAO_DO_ELEVADOR = { x: HALL_PREDIO.elevador - 13, y: p.paredeTopo - 9, w: 26, h: 9 };

  // Setas de rota de fuga: apontam sempre no sentido de quem sai do prédio. Nos andares,
  // do hall para a escada e, lá, para o lance que desce; no térreo, do lance por onde se
  // chega para o hall e, dali, para a porta da rua. Nenhuma aponta para o lance que sobe.
  const fileira = (dir, xs, y = meioDaPorta - 3) => xs.map((x) => ({ x, y, dir }));
  const coluna = (dir, x, ys) => ys.map((y) => ({ x, y, dir }));

  // parede lateral com o vão da porta da escada: sólida em cima e embaixo dele
  function paredeComPorta(x) {
    const fim = portaEscada.y + portaEscada.h;
    return [
      { x, y: 0, w: p.lado, h: portaEscada.y },
      { x, y: fim, w: p.lado, h: WORLD_H - fim },
    ];
  }

  // fase 2 - A: o herói tem 1 minuto, a partir da entrada no prédio, para interditar o elevador
  // do térreo com a fita (os cones formam um "U" aberto para a parede). Vencido o prazo, o
  // morador corre para o elevador. A rede elétrica do prédio também responde ao serviço de energia.
  function dadosDaInterdicao(tipo) {
    if (!modoA) return {};
    const el = HALL_PREDIO.elevador;
    return {
      redeEletrica: true,
      enderecoRede: ENDERECO_FASE_2A,
      circuitoGeral: CIRCUITO_PREDIO,
      isolar: nomeAndar(0),
      invasao: {
        npc: 'homem',
        fala: FALAS_FASE_2A.invadiu,
        rota: [{ x: el, y: 96 }, { x: el, y: p.paredeTopo + 6 }],
      },
      ...(tipo !== 'escada' ? {
        cones: [
          { x: el - 28, y: 58 },
          { x: el - 28, y: 88 },
          { x: el + 28, y: 88 },
          { x: el + 28, y: 58 },
        ],
      } : {}),
    };
  }

  function criarAndar(n) {
    const terreo = n === 0;
    const portas = { direita: portaEscada, baixo: terreo ? portaRua : null };
    // nos andares, as setas levam à porta da escada; no térreo, vêm dela, contornam o
    // tapete e descem até a porta da rua
    const setas = terreo ? [
      ...fileira('left', [228, 212, 196]),
      ...coluna('down', 180, [103, 117, 131, 145]),
      ...fileira('left', [164, 148], 155),
      ...coluna('down', portaRua.x + portaRua.w / 2 - 3, [155]),
    ] : fileira('right', [196, 212, 228]);
    const doAndar = { nome: FALAS_QUADRO_ENERGIA.andar, chave: circuitoAndar(n) };
    const doPredio = { nome: FALAS_QUADRO_ENERGIA.predio, chave: CIRCUITO_PREDIO };
    return {
      nome: nomeAndar(n),
      vizinhos: { right: nomeEscada(n) },
      circuitos: circuitos(n),
      // sem energia: as setas do chão e a claridade da luz de emergência, que vem da escadaria
      // e, enquanto houver energia geral, o visor e a botoeira do elevador, que não apagam
      luzes: ({ desligados }) => [
        ...luzesDasSetas(setas),
        { x: WORLD_W - 4, y: meioDaPorta, rx: 30, ry: 30, forca: 0.6 },
        ...(modoA || desligados[CIRCUITO_PREDIO] ? [] : [
          { x: HALL_PREDIO.elevador + 1, y: 15, rx: 15, ry: 9, forca: 1.4 },
          { x: HALL_PREDIO.elevador + 28, y: 26, rx: 7, ry: 7, forca: 1 },
        ]),
      ],
      grade: Array.from({ length: WORLD_ROWS }, () => 'm'.repeat(WORLD_COLS)),
      tileset: TILESET_PREDIO,
      solidos: [
        // parede de cima, dos dois lados da cabine do elevador, e o fundo da cabine
        { x: 0, y: 0, w: VAO_DO_ELEVADOR.x, h: p.paredeTopo },
        {
          x: VAO_DO_ELEVADOR.x + VAO_DO_ELEVADOR.w, y: 0,
          w: WORLD_W - VAO_DO_ELEVADOR.x - VAO_DO_ELEVADOR.w, h: p.paredeTopo,
        },
        { x: VAO_DO_ELEVADOR.x, y: 0, w: VAO_DO_ELEVADOR.w, h: VAO_DO_ELEVADOR.y },
        { x: 0, y: 0, w: p.lado, h: WORLD_H },
        ...paredeComPorta(WORLD_W - p.lado),
        // parede de baixo: inteira nos andares; no térreo, com a porta de vidro e a soleira
        ...(terreo ? [
          { x: 0, y: p.base, w: portaRua.x, h: WORLD_H - p.base },
          { x: portaRua.x + portaRua.w, y: p.base, w: WORLD_W - portaRua.x - portaRua.w, h: WORLD_H - p.base },
          { x: portaRua.x, y: p.base + 4, w: portaRua.w, h: WORLD_H - p.base - 4 },
        ] : [{ x: 0, y: p.base, w: WORLD_W, h: WORLD_H - p.base }]),
      ],
      props: [
        { tipo: 'vasoPlanta', x: 30, y: 62 },
        { tipo: 'vasoPlanta', x: 232, y: 62 },
        { tipo: 'vasoPlanta', x: 22, y: 176 },
        { tipo: 'vasoPlanta', x: 234, y: 176 },
        { tipo: 'bancoEspera', x: terreo ? 62 : 128, y: 174 },
      ],
      // no térreo, um morador (e, fora da fase 2 - A, uma moradora; por enquanto, só para testes).
      // Na fase 2 - B, a ocorrência decide quem fica no térreo e quem aparece no hall do andar
      // dela (ex.: o morador que sobe com o ladrão preso); por isso a lista é montada na hora
      get npcs() {
        if (!terreo) return ocorrencia && ocorrencia.apto.andar === n ? ocorrencia.npcsDoHall() : [];
        if (modoA) return [{ tipo: 'homem', x: 54, y: 118, fala: FALAS_FASE_2A.homem }];
        return [
          { tipo: 'homem', x: 54, y: 118, fala: FALAS_FASE_2.bomDia },
          { tipo: 'mulher', x: 208, y: 146, fala: FALAS_FASE_2.bomDia },
        ].filter((npc) => !ocorrencia || ocorrencia.noTerreo(npc));
      },
      // fase 2 - B: os cones da interdição do apartamento, no hall do andar dele
      get cones() {
        return ocorrencia && ocorrencia.apto.andar === n ? ocorrencia.cones() : [];
      },
      // o elevador: a cabine é uma só para o prédio todo e só para de funcionar com a
      // energia geral desligada (a do andar não o afeta). O visor mostra onde ela está
      elevador: {
        atual: n,
        andares: PARADAS_DO_ELEVADOR,
        circuito: CIRCUITO_PREDIO,
        porta: VAO_DO_ELEVADOR,
        // fase 2 - A: a cabine não anda e a porta de aço dá para destruir com o machado
        quebrado: modoA,
        arrombavel: modoA,
        mulherPresa: modoA,
        // fora do térreo, sem a porta há um poço: quem cai nele se fere (a menos que seja interditado)
        poco: modoA && !terreo,
        // fase 2 - F: em situação de incêndio, o elevador não pode ser usado (fim de jogo)
        proibido: ocorrencia ? ocorrencia.elevadorProibido : undefined,
        desenhar(ctx, { visor, sentido, abertura, estrago = 0, tremor = 0 }) {
          desenharElevador(ctx, HALL_PREDIO.elevador, {
            visor: visor === null ? '' : rotulo(visor), sentido, abertura, estrago, tremor,
          });
        },
        desenharPoco(ctx) {
          desenharPocoElevador(ctx, HALL_PREDIO.elevador);
        },
      },
      // portas dos apartamentos (x: meio da porta; y: soleira): ninguém ali corre perigo,
      // então danificá-las com o machado é fim de jogo. Na fase 2 - B, a do apartamento
      // sorteado é a exceção (por isso a lista é montada na hora, depois do sorteio)
      get portas() {
        const aberta = abertaNo(n);
        return PORTAS_APTO.map((x, lado) => ({
          lado,
          x,
          y: p.paredeTopo,
          cor: 'mogno',
          danoProibido: ocorrencia && ocorrencia.eh(n, lado) ? undefined : FALAS_FASE_2.danoPropriedade,
          // a porta aberta não é uma porta de pé: não há o que golpear
        })).filter((porta) => !aberta || porta.lado !== aberta.lado);
      },
      // padrão de luz: de frente para ele, "A" liga e desliga a energia. O do térreo
      // comanda também a do prédio inteiro; os dos andares, só a do próprio andar
      pontos: [
        // de frente para a porta do elevador ou para a botoeira, "A" chama a cabine
        {
          x: HALL_PREDIO.elevador - 17, y: p.paredeTopo - 12, w: 50, h: 12,
          interacao: 'elevador',
        },
        {
          x: HALL_PREDIO.quadro.x - 2, y: p.paredeTopo - 12, w: 17, h: 12,
          interacao: 'quadroEnergia',
          circuitos: terreo ? [doPredio, doAndar] : [doAndar],
        },
      ],
      // empurrando para baixo na porta de vidro do térreo, o herói sai para a rua; na
      // fase 2 - B, empurrando para cima no vão da porta estourada, entra no apartamento
      get passagens() {
        const lista = terreo ? [
          {
            area: { x: portaRua.x, y: p.base - 4, w: portaRua.w, h: 12 },
            dir: 'down',
            destino: { mapa: ruaNome, x: 123, y: 82, dir: 'down' },
          },
        ] : [];
        if (ocorrencia && ocorrencia.apto.andar === n) {
          const { lado } = ocorrencia.apto;
          lista.push({
            area: { x: PORTAS_APTO[lado] - 3, y: p.paredeTopo - 2, w: 6, h: 8 },
            dir: 'up',
            porta: lado,
            destino: { mapa: apartamento, ...MAPAS[apartamento].spawn, dir: 'up' },
          });
        }
        const aberta = abertaNo(n);
        if (aberta) {
          lista.push({
            area: { x: PORTAS_APTO[aberta.lado] - 3, y: p.paredeTopo - 2, w: 6, h: 8 },
            dir: 'up',
            destino: { mapa: aberta.mapa, ...MAPAS[aberta.mapa].spawn, dir: 'up' },
          });
        }
        return lista;
      },
      caixas: [],
      focos: [],
      spawn: { x: 123, y: 150 },
      ...(ocorrencia ? { sorteio: ocorrencia } : {}),
      ...dadosDaInterdicao(terreo ? 'terreo' : 'andar'),
      pintarFundo(ctx, { semEnergia, desligados = {} } = {}) {
        pintarTapeteHall(ctx, 88, 78, 80, 64);
        if (terreo) pintarCapacho(ctx, portaRua.x - 2, 166, portaRua.w + 4, 14);
        pintarAndarPredio(ctx, {
          andar: rotulo(n),
          apartamentos: [`${n}01`, `${n}02`],
          portas,
          setas,
          semEnergia,
          elevadorParado: modoA || !!desligados[CIRCUITO_PREDIO],
        });
        if (abertaNo(n)) pintarPortaAberta(ctx, PORTAS_APTO[abertaNo(n).lado]);
      },
    };
  }

  function criarEscada(n) {
    const sobe = n < ULTIMO_ANDAR;
    const desce = n > 0;
    const abertos = [sobe && e.lances.sobe, desce && e.lances.desce].filter(Boolean);
    // parede de cima: sólida, menos nos vãos dos lances
    const paredeDeCima = [];
    let x = 0;
    abertos.forEach((l) => {
      paredeDeCima.push({ x, y: 0, w: l.x - x, h: e.paredeTopo });
      x = l.x + l.w;
    });
    paredeDeCima.push({ x, y: 0, w: WORLD_W - x, h: e.paredeTopo });

    // quem sobe por um lance aparece no alto do outro lance, no andar de cima, de frente
    // para o piso (e quem desce, a mesma coisa no andar de baixo)
    const chegada = (lance) => ({ x: lance.x + lance.w / 2 - 5, y: e.fundo + 2, dir: 'down' });
    const troca = (lance, destino) => ({
      area: { x: lance.x, y: e.fundo - 2, w: lance.w, h: 10 },
      dir: 'up',
      destino,
    });

    // setas no chão: quem vem do andar de cima sai pelo lance da esquerda (o que sobe) e
    // é levado para fora dele. Nos andares, a rota segue para a direita, junto com a de
    // quem vem do hall, até entrar no lance que desce; no térreo, volta para a porta do hall
    const meio = (lance) => lance.x + lance.w / 2 - 3;
    const chegando = sobe ? coluna('down', meio(e.lances.sobe), [78, 90]) : [];
    const setas = desce ? [
      ...chegando,
      ...fileira('right', [22, 38, 54, 70, 86, 102, 120, 136, 152, 168]),
      ...coluna('up', meio(e.lances.desce), [90, 78]),
    ] : [
      ...chegando,
      ...fileira('left', [102, 86, 70, 54, 38, 22]),
    ];

    return {
      nome: nomeEscada(n),
      vizinhos: { left: nomeAndar(n) },
      circuitos: circuitos(n),
      // sem energia: os dois faroletes da luz de emergência (um clareia a porta do hall,
      // o outro alcança os lances), o próprio bloco aceso na parede e as setas do chão.
      // Com força acima de 1, o miolo da mancha fica todo claro antes de começar a sumir
      luzes: [
        { x: 44, y: 78, rx: 76, ry: 70, forca: 1.6 },
        { x: 150, y: 60, rx: 90, ry: 56, forca: 1.3 },
        { x: e.emergencia.x + 9, y: e.emergencia.y + 3, rx: 18, ry: 12, forca: 1.6 },
        ...luzesDasSetas(setas),
      ],
      grade: Array.from({ length: WORLD_ROWS }, () => 'c'.repeat(WORLD_COLS)),
      tileset: TILESET_PREDIO,
      solidos: [
        ...paredeDeCima,
        ...abertos.flatMap((l) => [
          // o fundo do lance (onde ele some no escuro) e as muretas dos dois lados
          { x: l.x, y: 0, w: l.w, h: e.fundo },
          { x: l.x - 4, y: 0, w: 4, h: e.pe + 4 },
          { x: l.x + l.w, y: 0, w: 4, h: e.pe + 4 },
        ]),
        ...paredeComPorta(0),
        { x: WORLD_W - e.lado, y: 0, w: e.lado, h: WORLD_H },
        { x: 0, y: e.base, w: WORLD_W, h: WORLD_H - e.base },
      ],
      props: [],
      passagens: [
        ...(sobe ? [troca(e.lances.sobe, { mapa: nomeEscada(n + 1), ...chegada(e.lances.desce) })] : []),
        ...(desce ? [troca(e.lances.desce, { mapa: nomeEscada(n - 1), ...chegada(e.lances.sobe) })] : []),
      ],
      caixas: [],
      focos: [],
      spawn: { x: 20, y: 101 },
      ...(ocorrencia ? { sorteio: ocorrencia } : {}),
      ...dadosDaInterdicao('escada'),
      pintarFundo(ctx, { semEnergia } = {}) {
        pintarEscadaria(ctx, {
          andar: rotulo(n),
          lances: { sobe, desce },
          portas: { esquerda: portaEscada },
          setas,
          semEnergia,
        });
      },
    };
  }

  const mapas = [];
  for (let n = 0; n <= ULTIMO_ANDAR; n++) mapas.push(criarAndar(n), criarEscada(n));
  return mapas;
}

const FASE_2_PREDIO = criarPredioFase2({ prefixo: 'fase-2-predio', ruaNome: 'fase-2-rua' });

// fase 2 - A: o mesmo prédio, com o elevador em pane (ver as notas em fase.js)
const FASE_2A_PREDIO = criarPredioFase2({ prefixo: 'fase-2a-predio', ruaNome: 'fase-2a-rua', modoA: true });

// fase 2 - B: o mesmo prédio, com a ocorrência num apartamento sorteado (ver fase-2b.js)
const FASE_2B_PREDIO = criarPredioFase2({
  prefixo: 'fase-2b-predio',
  ruaNome: 'fase-2b-rua',
  ocorrencia: OCORRENCIA_FASE_2B,
  apartamento: FASE_2B_APARTAMENTO.nome,
});

// fase 2 - F: o mesmo prédio, com um incêndio num apartamento sorteado (ver fase-2f.js)
const FASE_2F_PREDIO = criarPredioFase2({
  prefixo: 'fase-2f-predio',
  ruaNome: 'fase-2f-rua',
  ocorrencia: OCORRENCIA_FASE_2F,
  apartamento: FASE_2F_APARTAMENTO.nome,
});

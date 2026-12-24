// Rádio portátil (item do menu, só para o bombeiro fardado): pergunta qual serviço de
// emergência acionar. Sem motivo para chamar aquele serviço agora, só avisa. Com motivo,
// faz a chamada: o tom de chamando duas vezes ("tuuuu... tuuuu"), o clique de quem atende
// e a fala do serviço. Enquanto chama, o jogo fica pausado por baixo.
//
// Não confundir com a central de rádio do quartel (central-radio.js).
// Radio.darMotivo(id, fala, aoAtender, confirmar) libera a chamada de um serviço (e
// Radio.tirarMotivo(id) volta a bloquear); aoAtender (opcional) é avisado quando o serviço
// atende; confirmar (opcional) é uma pergunta de Sim/Não feita antes de chamar.

const RADIO_PALETA = {
  K: '#101018', // contorno
  G: '#585868', // corpo
  g: '#8e8a9a',
  d: '#383844',
  D: '#282830',
  L: '#58d858', // visor
  l: '#b8f8b8',
  R: '#e02818', // botão de volume
  r: '#901010',
};

// Rádio de mão: antena, botão de volume, visor e a grade do alto-falante
const RADIO_ICONE = [
  '..K.........',
  '.KgK........',
  '.KgK........',
  '.KgK....KK..',
  '.KgK...KRRK.',
  '.KgK...KrrK.',
  'KKKKKKKKKKKK',
  'KgGGGGGGGGdK',
  'KGKKKKKKKKdK',
  'KGKLlLLLLKdK',
  'KGKLLLlLLKdK',
  'KGKKKKKKKKdK',
  'KGGGGGGGGGdK',
  'KGdGdGdGdGdK',
  'KGGGGGGGGGdK',
  'KGdGdGdGdGdK',
  'KGGGGGGGGGdK',
  'KGdGdGdGdGdK',
  'KGddddddddDK',
  '.KKKKKKKKKK.',
];

const SPRITES_RADIO = {
  icone: makeSprite(RADIO_ICONE, RADIO_PALETA),
};

const SERVICOS_RADIO = [
  { id: 'policia', nome: '190 - Polícia Militar' },
  { id: 'samu', nome: '192 - SAMU (Ambulância)' },
  { id: 'bombeiro', nome: '193 - Bombeiro' },
  { id: 'energia', nome: '0800 - Serviço de energia' },
];

const FALAS_RADIO_PORTATIL = {
  pergunta: 'Você quer solicitar apoio operacional de algum serviço de emergência?',
  semMotivo: 'Não há nenhum motivo para você solicitar apoio operacional desse serviço de emergência.',
  chamando: 'Chamando',
  // serviço de energia: o pedido de desligamento e, mais tarde, a ligação de confirmação
  energia: [
    'Alô, aqui é o serviço de energia.',
    'QSL. Estaremos procedendo com o desligamento de energia na Rua 12 de Outubro. Aguardar confirmação do desligamento.',
  ],
  energiaAtender: 'Aperte A para atender o telefone',
  energiaDesligada: 'Energia da Rua 12 de Outubro desligada. QSL?',
  // com a energia já cortada, o serviço pode religá-la (depois de confirmar)
  energiaConfirmarReligar: 'Você tem certeza que quer solicitar a ligação do serviço de energia?',
  simNao: ['Sim', 'Não'],
  energiaReligar: 'QSL. Restabelecendo a energia da Rua 12 de Outubro.',
};

const Radio = (function () {
  const ESPERA_INICIAL = 0.3; // respiro depois que a janela de escolha fecha
  const DURACAO_TUU = 1; // cada tom de chamando
  const DURACAO_PAUSA = 0.9; // silêncio depois de cada tom
  const TOQUES = 2;
  const DURACAO_CLIQUE = 0.4; // do clique de quem atende até a fala aparecer
  const COR_TEXTO = '#f8f8f8';

  // fala de quem atende, para cada serviço que pode ser acionado agora
  const motivos = {};
  // quem quer saber que o serviço atendeu (ex.: a fase, para o desligamento da energia)
  const avisos = {};
  // pergunta de "tem certeza?" antes de chamar, para os serviços que pedem confirmação
  const confirmacoes = {};

  // chamada em andamento: { fala, aoAtender, fase: 'espera' | 'tom' | 'clique', tempo, toques }
  let chamada = null;
  let t = 0;

  function darMotivo(id, fala, aoAtender = null, confirmar = null) {
    motivos[id] = fala;
    avisos[id] = aoAtender;
    confirmacoes[id] = confirmar;
  }
  function tirarMotivo(id) {
    delete motivos[id];
    delete avisos[id];
    delete confirmacoes[id];
  }

  function chamar(id) {
    chamada = { fala: motivos[id], aoAtender: avisos[id], fase: 'espera', tempo: ESPERA_INICIAL, toques: 0 };
  }

  // "Você tem certeza...? Sim/Não" (a seta já vem no "Não"); só o "Sim" faz a chamada
  function confirmar(id) {
    Escolha.abrir({
      pergunta: confirmacoes[id],
      opcoes: FALAS_RADIO_PORTATIL.simNao,
      vertical: true,
      cursor: 1,
      aoEscolher(i) {
        if (i === 0) chamar(id);
      },
    });
  }

  function usar() {
    Escolha.abrir({
      pergunta: FALAS_RADIO_PORTATIL.pergunta,
      opcoes: SERVICOS_RADIO.map((s) => s.nome),
      vertical: true,
      aoEscolher(i) {
        if (i === null) return;
        const { id } = SERVICOS_RADIO[i];
        if (!motivos[id]) CaixaTexto.abrir(FALAS_RADIO_PORTATIL.semMotivo);
        else if (confirmacoes[id]) confirmar(id);
        else chamar(id);
      },
    });
  }

  function atualizar(dt) {
    if (!chamada) return;
    t += dt;
    chamada.tempo -= dt;
    if (chamada.tempo > 0) return;

    if (chamada.fase === 'clique') {
      CaixaTexto.abrir(chamada.fala);
      if (chamada.aoAtender) chamada.aoAtender();
      chamada = null;
    } else if (chamada.toques < TOQUES) {
      chamada.fase = 'tom';
      chamada.toques += 1;
      chamada.tempo = DURACAO_TUU + DURACAO_PAUSA;
      Som.chamadaTuu(DURACAO_TUU);
    } else {
      chamada.fase = 'clique';
      chamada.tempo = DURACAO_CLIQUE;
      Som.chamadaAtende();
    }
  }

  // janelinha no lugar da caixa de texto: o rádio e o "Chamando...", com os pontinhos andando
  function desenhar(ctx) {
    if (!chamada) return;
    const icone = SPRITES_RADIO.icone;
    const texto = FALAS_RADIO_PORTATIL.chamando;
    const w = icone.width + FONTE.medir(`${texto}...`) + 30;
    const h = 30;
    const x = Math.floor((WORLD_W - w) / 2);
    const y = WORLD_H - h - 14;
    ctx.drawImage(janelaSnes(w, h), x, y);
    // o rádio treme de leve enquanto o tom está soando
    const soando = chamada.fase === 'tom' && chamada.tempo > DURACAO_PAUSA;
    const tremor = soando && Math.floor(t * 20) % 2 ? 1 : 0;
    ctx.drawImage(icone, x + 10 + tremor, y + Math.floor((h - icone.height) / 2));
    const pontos = '.'.repeat(1 + (Math.floor(t * 3) % 3));
    FONTE.escrever(ctx, texto + pontos, x + icone.width + 18, y + 10, COR_TEXTO);
  }

  return {
    chamando: () => !!chamada,
    reiniciar() { chamada = null; },
    darMotivo,
    tirarMotivo,
    usar,
    atualizar,
    desenhar,
  };
}());

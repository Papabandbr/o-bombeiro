// Sistema de áudio: efeitos sonoros sintetizados na hora (Web Audio), no estilo 8 bits.
// O navegador só libera o som depois do primeiro toque/tecla, então o contexto é
// criado (ou retomado) na primeira interação do jogador.
//
// Há dois tipos de som:
// - pontuais (tom, ruido e os efeitos montados com eles), disparados uma vez;
// - contínuos (jato do extintor e o chiado do fogo sendo apagado), que o jogo "pede" a
//   cada quadro. Som.quadro(), no fim do game loop, aplica os pedidos e silencia o que
//   não foi pedido — assim, abrir o menu ou mudar de sala corta o som sozinho.

const Som = (function () {
  let ctx = null;
  let saida = null;
  let buffers = null;
  let ondas = null;

  function contexto() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      // um compressor no fim segura os picos quando vários efeitos tocam juntos
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 10;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.15;
      saida = ctx.createGain();
      saida.gain.value = 0.5;
      saida.connect(compressor);
      compressor.connect(ctx.destination);
      buffers = criarBuffers(ctx);
      ondas = criarOndas(ctx);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // contexto pronto para tocar agora (ou null)
  function ativo() {
    const ac = contexto();
    return ac && ac.state === 'running' ? ac : null;
  }

  ['keydown', 'pointerdown', 'pointerup', 'touchstart', 'touchend'].forEach((evento) => {
    window.addEventListener(evento, contexto, { passive: true });
  });

  // com a aba escondida o game loop para; sem isso os sons contínuos ficariam presos tocando
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else ctx.resume();
  });

  // ---------- matéria-prima ----------

  // "branco": chiado liso, bom para água e vapor.
  // 'nes': ruído de registrador de deslocamento (LFSR de 15 bits), igual ao canal de ruído do
  // NES; cada passo dura 2 amostras, e mudar a velocidade de leitura muda a "altura" dele.
  function criarBuffers(ac) {
    const tamBranco = ac.sampleRate * 2;
    const branco = ac.createBuffer(1, tamBranco, ac.sampleRate);
    const b = branco.getChannelData(0);
    for (let i = 0; i < tamBranco; i++) b[i] = Math.random() * 2 - 1;

    const passos = 32767;
    const nes = ac.createBuffer(1, passos * 2, ac.sampleRate);
    const n = nes.getChannelData(0);
    let reg = 1;
    for (let i = 0; i < passos; i++) {
      const bit = (reg ^ (reg >> 1)) & 1;
      reg = (reg >> 1) | (bit << 14);
      const v = reg & 1 ? 0.8 : -0.8;
      n[i * 2] = v;
      n[i * 2 + 1] = v;
    }
    return { branco, nes };
  }

  // Ondas de pulso com 25% e 12,5% de ciclo, o timbre clássico dos canais do NES
  function criarOndas(ac) {
    const pulso = (ciclo) => {
      const harmonicos = 48;
      const real = new Float32Array(harmonicos);
      const imag = new Float32Array(harmonicos);
      for (let k = 1; k < harmonicos; k++) real[k] = (2 * Math.sin(k * Math.PI * ciclo)) / (k * Math.PI);
      return ac.createPeriodicWave(real, imag);
    };
    return { pulso25: pulso(0.25), pulso12: pulso(0.125) };
  }

  function filtro(ac, tipo, freq, q = 0.7, ganho = 0) {
    const f = ac.createBiquadFilter();
    f.type = tipo;
    f.frequency.value = freq;
    f.Q.value = q;
    f.gain.value = ganho;
    return f;
  }

  function fonteEmLoop(ac, buffer) {
    const src = ac.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    return src;
  }

  // Envelope: sobe até o volume em "ataque" segundos e decai até sumir no fim de "dur"
  function envelope(param, inicio, volume, ataque, dur) {
    param.setValueAtTime(0.0001, inicio);
    param.exponentialRampToValueAtTime(volume, inicio + ataque);
    param.exponentialRampToValueAtTime(0.0001, inicio + dur);
  }

  // Um tom curto, opcionalmente deslizando até freqFinal.
  // tipo: 'square', 'triangle', 'sine', 'sawtooth', 'pulso25' ou 'pulso12'.
  function tom({ freq, dur, tipo = 'square', volume = 0.1, freqFinal = null, atraso = 0, ataque = 0.004 }) {
    const ac = ativo();
    if (!ac) return;
    const inicio = ac.currentTime + atraso;
    const osc = ac.createOscillator();
    const env = ac.createGain();
    if (ondas[tipo]) osc.setPeriodicWave(ondas[tipo]);
    else osc.type = tipo;
    osc.frequency.setValueAtTime(freq, inicio);
    if (freqFinal) osc.frequency.exponentialRampToValueAtTime(freqFinal, inicio + dur);
    envelope(env.gain, inicio, volume, ataque, dur);
    osc.connect(env);
    env.connect(saida);
    osc.start(inicio);
    osc.stop(inicio + dur + 0.02);
  }

  // Um sopro de ruído filtrado; freqFinal/taxaFinal fazem o filtro e a "altura" deslizarem
  function ruido({
    dur, volume = 0.1, fonte = 'branco', taxa = 1, taxaFinal = null,
    tipoFiltro = 'bandpass', freq = 1000, freqFinal = null, q = 1, ataque = 0.003, atraso = 0,
  }) {
    const ac = ativo();
    if (!ac) return;
    const inicio = ac.currentTime + atraso;
    const src = fonteEmLoop(ac, buffers[fonte]);
    src.playbackRate.setValueAtTime(taxa, inicio);
    if (taxaFinal) src.playbackRate.exponentialRampToValueAtTime(taxaFinal, inicio + dur);
    const f = filtro(ac, tipoFiltro, freq, q);
    f.frequency.setValueAtTime(freq, inicio);
    if (freqFinal) f.frequency.exponentialRampToValueAtTime(freqFinal, inicio + dur);
    const env = ac.createGain();
    envelope(env.gain, inicio, volume, ataque, dur);
    src.connect(f);
    f.connect(env);
    env.connect(saida);
    // começa num ponto qualquer do buffer, para dois sopros iguais nunca soarem idênticos
    src.start(inicio, Math.random() * src.buffer.duration);
    src.stop(inicio + dur + 0.02);
  }

  const sorteio = (min, max) => min + Math.random() * (max - min);

  // ---------- texto ----------

  // "Voz" do texto: um bip curto por letra. As vogais soam um pouco mais agudas,
  // o que dá um leve sobe-e-desce, como uma fala.
  const VOGAIS = 'aeiouáéíóúâêôãõàAEIOUÁÉÍÓÚÂÊÔÃÕÀ';
  function letra(ch) {
    const base = VOGAIS.includes(ch) ? 620 : 540;
    tom({ freq: base + Math.random() * 30, dur: 0.045, tipo: 'square', volume: 0.05 });
  }

  // Avançar a página: dois toques subindo
  function avancar() {
    tom({ freq: 660, dur: 0.06, tipo: 'square', volume: 0.06 });
    tom({ freq: 990, dur: 0.08, tipo: 'square', volume: 0.06, atraso: 0.06 });
  }

  // Fim de um texto: um sininho suave (três notas de um acorde maior)
  function sino() {
    [784, 988, 1175].forEach((f, i) => {
      tom({ freq: f, dur: 0.5, tipo: 'triangle', volume: 0.12, atraso: i * 0.09 });
    });
  }

  // ---------- menu ----------

  // Abrir: arpejo subindo rapidinho + o "vento" do painel deslizando
  function menuAbrir() {
    [587, 880, 1175, 1760].forEach((f, i) => {
      tom({ freq: f, dur: 0.07, tipo: 'pulso25', volume: 0.05, atraso: i * 0.035 });
    });
    tom({ freq: 294, dur: 0.18, tipo: 'triangle', volume: 0.1 });
    ruido({ dur: 0.14, volume: 0.035, freq: 700, freqFinal: 2600, q: 1.2, ataque: 0.06 });
  }

  // Fechar: o mesmo arpejo, descendo
  function menuFechar(atraso = 0) {
    [1760, 1175, 880, 587].forEach((f, i) => {
      tom({ freq: f, dur: 0.07, tipo: 'pulso25', volume: 0.05, atraso: atraso + i * 0.035 });
    });
    tom({ freq: 294, dur: 0.18, tipo: 'triangle', volume: 0.1, atraso: atraso + 0.1 });
    ruido({ dur: 0.14, volume: 0.035, freq: 2600, freqFinal: 700, q: 1.2, ataque: 0.06, atraso });
  }

  // Mover o cursor: um "tic" seco e curtinho
  function menuCursor() {
    tom({ freq: 1320, dur: 0.03, tipo: 'pulso25', volume: 0.065 });
    tom({ freq: 2640, dur: 0.012, tipo: 'pulso12', volume: 0.015 });
  }

  // Selecionar (entrar num item): dois toques subindo, com uma quinta
  function menuSelecionar() {
    tom({ freq: 988, dur: 0.045, tipo: 'pulso25', volume: 0.055 });
    tom({ freq: 1480, dur: 0.09, tipo: 'pulso25', volume: 0.055, atraso: 0.045 });
    tom({ freq: 494, dur: 0.12, tipo: 'triangle', volume: 0.08, atraso: 0.045 });
  }

  // Voltar: os mesmos dois toques, descendo e mais graves
  function menuVoltar() {
    tom({ freq: 740, dur: 0.045, tipo: 'pulso25', volume: 0.05 });
    tom({ freq: 494, dur: 0.08, tipo: 'pulso25', volume: 0.05, atraso: 0.045 });
    tom({ freq: 247, dur: 0.1, tipo: 'triangle', volume: 0.07, atraso: 0.045 });
  }

  // Equipar algo ("Pronto!"): seleção + um brilho de três notas por cima
  function menuEquipar() {
    menuSelecionar();
    [1568, 2093, 2637].forEach((f, i) => {
      tom({ freq: f, dur: 0.12, tipo: 'pulso12', volume: 0.035, atraso: 0.1 + i * 0.055 });
    });
    tom({ freq: 523, dur: 0.26, tipo: 'triangle', volume: 0.09, atraso: 0.1 });
  }

  // Negado (opção apagada ou espaço vazio): um "bzz" grave e curtinho, duas vezes
  function negado() {
    [0, 0.09].forEach((atraso) => {
      tom({ freq: 131, dur: 0.07, tipo: 'square', volume: 0.07, atraso });
    });
  }

  // Falha (senha errada no computador): o "bé-bóóm" de erro, duas notas descendo, a segunda
  // comprida e caindo de altura, com o baixo dobrando por baixo
  function falha() {
    tom({ freq: 330, dur: 0.14, tipo: 'square', volume: 0.08 });
    tom({ freq: 220, dur: 0.38, tipo: 'square', volume: 0.08, atraso: 0.16, freqFinal: 185 });
    tom({ freq: 110, dur: 0.14, tipo: 'triangle', volume: 0.14 });
    tom({ freq: 73, dur: 0.4, tipo: 'triangle', volume: 0.16, atraso: 0.16 });
  }

  // Uma tecla do teclado do computador: o estalo seco da tecla descendo, com um "toc" grave
  // por baixo; cada uma sai um pouco diferente, como quem digita de verdade
  function tecla() {
    ruido({ dur: 0.035, volume: sorteio(0.1, 0.16), freq: sorteio(2200, 3600), q: 1.4, ataque: 0.001 });
    tom({ freq: sorteio(150, 210), dur: 0.03, tipo: 'triangle', volume: 0.08, ataque: 0.001 });
  }

  // Conquista (jogo salvo): "ta-ra-ra-TAAAM" subindo, acorde final sustentado
  // com o baixo por baixo e um chuvisco de brilhos lá no alto
  function conquista() {
    [523, 659, 784].forEach((f, i) => {
      tom({ freq: f, dur: 0.09, tipo: 'pulso25', volume: 0.06, atraso: i * 0.085 });
    });
    [1047, 1319, 1568].forEach((f) => {
      tom({ freq: f, dur: 0.85, tipo: 'pulso25', volume: 0.04, atraso: 0.26, ataque: 0.01 });
    });
    tom({ freq: 262, dur: 0.95, tipo: 'triangle', volume: 0.13, atraso: 0.26 });
    [2093, 2637, 3136, 4186, 3136, 4186].forEach((f, i) => {
      tom({ freq: f, dur: 0.12, tipo: 'pulso12', volume: 0.022, atraso: 0.34 + i * 0.07 });
    });
  }

  // Recebeu um item: arpejo rápido subindo duas vezes e a nota de cima segurada, com brilho
  function item() {
    [523, 659, 784, 1047, 659, 784, 1047, 1319].forEach((f, i) => {
      tom({ freq: f, dur: 0.07, tipo: 'pulso25', volume: 0.055, atraso: i * 0.06 });
    });
    tom({ freq: 1568, dur: 0.6, tipo: 'pulso25', volume: 0.045, atraso: 0.5, ataque: 0.01 });
    tom({ freq: 392, dur: 0.7, tipo: 'triangle', volume: 0.12, atraso: 0.5 });
    [3136, 4186, 3136].forEach((f, i) => {
      tom({ freq: f, dur: 0.1, tipo: 'pulso12', volume: 0.02, atraso: 0.56 + i * 0.08 });
    });
  }

  // Jogo da memória: a caixa vira com um "vup" subindo; o par achado some num "plim" de brilhos
  function virarCarta() {
    tom({ freq: 330, freqFinal: 880, dur: 0.1, tipo: 'pulso25', volume: 0.06 });
    tom({ freq: 1319, dur: 0.05, tipo: 'pulso12', volume: 0.03, atraso: 0.1 });
  }

  function cartaSome() {
    ruido({ dur: 0.18, volume: 0.08, tipoFiltro: 'highpass', freq: 3000, freqFinal: 6000 });
    [1568, 2093, 2637, 3136].forEach((f, i) => {
      tom({ freq: f, dur: 0.08, tipo: 'pulso12', volume: 0.03, atraso: 0.03 + i * 0.05 });
    });
  }

  // Entregar um item a alguém: três notinhas macias subindo
  function entrega() {
    [784, 988, 1319].forEach((f, i) => {
      tom({ freq: f, dur: 0.14, tipo: 'triangle', volume: 0.13, atraso: i * 0.07 });
    });
    tom({ freq: 2637, dur: 0.2, tipo: 'pulso12', volume: 0.025, atraso: 0.2 });
  }

  // Missão concluída: fanfarra de vitória, com a chamada subindo, a resposta e o
  // acorde final bem sustentado, o baixo marcando e os brilhos lá no alto
  function fanfarra() {
    const melodia = [
      [392, 0, 0.11], [523, 0.12, 0.11], [659, 0.24, 0.11], [784, 0.36, 0.3],
      [659, 0.7, 0.11], [784, 0.82, 0.11], [1047, 0.94, 1.3],
    ];
    melodia.forEach(([freq, atraso, dur]) => {
      tom({ freq, dur, tipo: 'pulso25', volume: 0.065, atraso, ataque: 0.008 });
    });
    [[131, 0, 0.34], [196, 0.36, 0.32], [175, 0.7, 0.22], [262, 0.94, 1.4]].forEach(([freq, atraso, dur]) => {
      tom({ freq, dur, tipo: 'triangle', volume: 0.14, atraso, ataque: 0.008 });
    });
    [659, 784].forEach((f) => {
      tom({ freq: f, dur: 1.3, tipo: 'pulso25', volume: 0.035, atraso: 0.94, ataque: 0.01 });
    });
    [2093, 2637, 3136, 4186, 3136, 2637, 4186].forEach((f, i) => {
      tom({ freq: f, dur: 0.12, tipo: 'pulso12', volume: 0.02, atraso: 1.04 + i * 0.08 });
    });
  }

  // Apagar um jogo salvo: um "fiiuuu" descendo e um sopro que some
  function apagar() {
    tom({ freq: 1400, dur: 0.45, tipo: 'pulso25', volume: 0.05, freqFinal: 110 });
    ruido({ dur: 0.5, volume: 0.04, freq: 3000, freqFinal: 300, q: 1, ataque: 0.05, atraso: 0.1 });
  }

  // Começar/continuar um jogo: arpejo largo subindo, com o baixo
  function comecar() {
    [392, 523, 659, 784, 1047].forEach((f, i) => {
      tom({ freq: f, dur: 0.12, tipo: 'pulso25', volume: 0.055, atraso: i * 0.06 });
    });
    tom({ freq: 196, dur: 0.5, tipo: 'triangle', volume: 0.12, atraso: 0.24 });
  }

  // O Machado Mágico cortando a energia: um estalo de faísca e o zumbido da rede que desce
  // até apagar
  function desativarEnergia() {
    ruido({ dur: 0.12, volume: 0.1, tipoFiltro: 'highpass', freq: 2600, freqFinal: 5200 });
    tom({ freq: 1480, freqFinal: 740, dur: 0.07, tipo: 'pulso12', volume: 0.05 });
    tom({ freq: 520, freqFinal: 55, dur: 0.6, tipo: 'pulso25', volume: 0.055, atraso: 0.07 });
    tom({ freq: 260, freqFinal: 40, dur: 0.7, tipo: 'triangle', volume: 0.12, atraso: 0.07 });
    tom({ freq: 65, dur: 0.16, tipo: 'triangle', volume: 0.14, atraso: 0.75 });
  }

  // ---------- machado e caixa ----------

  // Golpe: um farfalhar na preparação e o "vuuush" do machado cortando o ar,
  // no auge bem na hora do impacto
  function machadoGolpe() {
    ruido({ dur: 0.08, volume: 0.03, freq: 900, q: 0.8, ataque: 0.02 });
    ruido({ dur: 0.17, volume: 0.35, freq: 450, freqFinal: 2800, q: 1.6, ataque: 0.1, atraso: 0.06 });
    tom({ freq: 300, freqFinal: 900, dur: 0.1, tipo: 'pulso12', volume: 0.022, ataque: 0.07, atraso: 0.07 });
  }

  // Machado batendo na caixa (primeiro golpe): baque oco de madeira + estalo da rachadura
  function machadoAcerto() {
    tom({ freq: 190, freqFinal: 55, dur: 0.16, tipo: 'triangle', volume: 0.38 });
    tom({ freq: 320, freqFinal: 140, dur: 0.07, tipo: 'pulso25', volume: 0.09 });
    ruido({ dur: 0.07, volume: 0.32, fonte: 'nes', freq: 1800, q: 0.9 });
    // farpas estalando logo depois
    [0.03, 0.065, 0.11].forEach((t) => {
      ruido({ dur: 0.02, volume: sorteio(0.05, 0.09), tipoFiltro: 'highpass', freq: sorteio(2600, 4200), atraso: t + sorteio(0, 0.015) });
    });
    // a madeira range de leve com a pancada
    tom({ freq: 150, freqFinal: 115, dur: 0.16, tipo: 'sawtooth', volume: 0.018, ataque: 0.03, atraso: 0.05 });
  }

  // ---------- fita de isolamento ----------

  // Cone marcado: um "toc" de plástico oco e um bip curtinho de confirmação
  function fitaCone() {
    tom({ freq: 420, freqFinal: 210, dur: 0.07, tipo: 'triangle', volume: 0.22 });
    ruido({ dur: 0.03, volume: 0.08, freq: 2200, q: 1.2 });
    tom({ freq: 1320, dur: 0.05, tipo: 'pulso25', volume: 0.045, atraso: 0.04 });
  }

  // Fita desenrolando do rolo: um "zzzip" áspero que sobe
  function fitaEsticar() {
    ruido({ dur: 0.3, volume: 0.13, fonte: 'nes', taxa: 0.5, taxaFinal: 1.6, freq: 1400, freqFinal: 3800, q: 1.4, ataque: 0.03 });
    tom({ freq: 240, freqFinal: 620, dur: 0.28, tipo: 'sawtooth', volume: 0.02, ataque: 0.05 });
  }

  // Caixa se desfazendo: pancada mais grave, estrondo, estalo e as tábuas caindo em cascata
  function caixaQuebra() {
    tom({ freq: 150, freqFinal: 40, dur: 0.28, tipo: 'triangle', volume: 0.42 });
    ruido({ dur: 0.1, volume: 0.3, freq: 2400, q: 0.7 });
    ruido({ dur: 0.45, volume: 0.3, fonte: 'nes', tipoFiltro: 'lowpass', freq: 4200, freqFinal: 380, q: 0.9 });
    ruido({ dur: 0.3, volume: 0.14, tipoFiltro: 'lowpass', freq: 600 });
    for (let i = 0; i < 8; i++) {
      const t = 0.04 + i * 0.045 + sorteio(0, 0.02);
      const f = sorteio(260, 640);
      const v = 0.1 * (1 - i / 11);
      tom({ freq: f, freqFinal: f * 0.6, dur: 0.045, tipo: 'pulso25', volume: v, atraso: t });
      ruido({ dur: 0.025, volume: v * 0.8, freq: f * 3, q: 1.4, atraso: t });
    }
  }

  // Tábua quicando no chão. tamanho: largura da peça (maior = mais grave); forca: 0..1
  let ultimaTabua = -1;
  function tabuaQuica(tamanho, forca) {
    const ac = ativo();
    if (!ac || ac.currentTime - ultimaTabua < 0.03) return;
    ultimaTabua = ac.currentTime;
    const f = clamp(700 - tamanho * 24, 200, 560) * sorteio(0.9, 1.1);
    tom({ freq: f, freqFinal: f * 0.7, dur: 0.05, tipo: 'triangle', volume: 0.14 * forca });
    tom({ freq: f * 2, dur: 0.02, tipo: 'pulso25', volume: 0.035 * forca });
    ruido({ dur: 0.025, volume: 0.05 * forca, freq: 1500, q: 1.2 });
  }

  // ---------- extintor (contínuo) ----------

  // Timbre de cada jato. O ruído passa por passa-altas → pico → passa-baixas;
  // lfo faz o jato "pulsar"; apito é o assobio fino da pressão; splash e plics são
  // o som da água batendo (no obstáculo, no fogo ou caindo no fim do arco).
  const JATO_SOM = {
    normal: {
      branco: 1, nes: 0, taxaNes: 1, hp: 600, pico: 2400, picoGanho: 8, picoQ: 0.8, lp: 7500,
      volume: 0.065, lfo: 11, lfoProf: 0.009, apito: 0, apitoFreq: 3000,
      splash: 0.05, splashFreq: 1100, plics: 14,
    },
    longo: {
      branco: 1, nes: 0, taxaNes: 1, hp: 1400, pico: 4200, picoGanho: 10, picoQ: 1.4, lp: 11000,
      volume: 0.055, lfo: 17, lfoProf: 0.005, apito: 0.12, apitoFreq: 3100,
      splash: 0.045, splashFreq: 1300, plics: 10,
    },
    alto: {
      branco: 1, nes: 0, taxaNes: 1, hp: 450, pico: 1500, picoGanho: 6, picoQ: 0.7, lp: 5200,
      volume: 0.075, lfo: 6, lfoProf: 0.012, apito: 0, apitoFreq: 3000,
      splash: 0.045, splashFreq: 900, plics: 28,
    },
    // pó químico: rugido seco e grave, "baforando" no ritmo da válvula
    po: {
      branco: 0.35, nes: 1, taxaNes: 0.35, hp: 120, pico: 650, picoGanho: 7, picoQ: 0.6, lp: 2600,
      volume: 0.04, lfo: 7.5, lfoProf: 0.014, apito: 0, apitoFreq: 3000,
      splash: 0.04, splashFreq: 380, plics: 0,
    },
  };

  let canalJato = null;
  let pedidoJato = null;

  function criarCanalJato(ac) {
    const c = {
      branco: fonteEmLoop(ac, buffers.branco),
      nes: fonteEmLoop(ac, buffers.nes),
      gBranco: ac.createGain(),
      gNes: ac.createGain(),
      hp: filtro(ac, 'highpass', 600),
      pico: filtro(ac, 'peaking', 2400, 0.8, 8),
      lp: filtro(ac, 'lowpass', 7500),
      volume: ac.createGain(),
      lfo: ac.createOscillator(),
      lfoG: ac.createGain(),
      apito: ac.createOscillator(),
      gApito: ac.createGain(),
      splash: fonteEmLoop(ac, buffers.branco),
      splashF: filtro(ac, 'bandpass', 1100, 0.9),
      gSplash: ac.createGain(),
      tocando: false,
      tipo: null,
      soluco: 0,
      plicAcc: 0,
    };
    c.volume.gain.value = 0;
    c.lfoG.gain.value = 0;
    c.gApito.gain.value = 0;
    c.gSplash.gain.value = 0;
    c.apito.type = 'sine';

    c.branco.connect(c.gBranco).connect(c.hp);
    c.nes.connect(c.gNes).connect(c.hp);
    c.hp.connect(c.pico).connect(c.lp).connect(c.volume).connect(saida);
    c.lfo.connect(c.lfoG).connect(c.volume.gain);
    c.apito.connect(c.gApito).connect(c.volume);
    c.splash.connect(c.splashF).connect(c.gSplash).connect(saida);
    [c.branco, c.nes, c.lfo, c.apito, c.splash].forEach((n) => n.start());
    return c;
  }

  function mudarTimbre(c, s, agora) {
    const alvo = (param, v) => param.setTargetAtTime(v, agora, 0.04);
    alvo(c.gBranco.gain, s.branco);
    alvo(c.gNes.gain, s.nes);
    alvo(c.nes.playbackRate, s.taxaNes);
    alvo(c.hp.frequency, s.hp);
    alvo(c.pico.frequency, s.pico);
    alvo(c.pico.gain, s.picoGanho);
    alvo(c.pico.Q, s.picoQ);
    alvo(c.lp.frequency, s.lp);
    alvo(c.lfo.frequency, s.lfo);
    alvo(c.apito.frequency, s.apitoFreq);
    alvo(c.splashF.frequency, s.splashFreq);
  }

  // Válvula abrindo: estalo + "psst" (água) ou "pof" (pó)
  function jatoAbre(tipo) {
    tom({ freq: 1800, dur: 0.015, tipo: 'pulso12', volume: 0.04 });
    if (tipo === 'po') {
      ruido({ dur: 0.16, volume: 0.22, fonte: 'nes', taxa: 0.5, tipoFiltro: 'lowpass', freq: 1200, freqFinal: 500 });
      tom({ freq: 120, freqFinal: 60, dur: 0.1, tipo: 'triangle', volume: 0.18 });
    } else {
      ruido({ dur: 0.12, volume: 0.12, tipoFiltro: 'highpass', freq: 2500, q: 0.7 });
      tom({ freq: 90, freqFinal: 60, dur: 0.06, tipo: 'triangle', volume: 0.1 });
    }
  }

  // Válvula fechando: estalinho e o resto da pressão saindo
  function jatoFecha(tipo) {
    tom({ freq: 1400, dur: 0.012, tipo: 'pulso12', volume: 0.03 });
    if (tipo === 'po') ruido({ dur: 0.12, volume: 0.06, fonte: 'nes', taxa: 0.4, tipoFiltro: 'lowpass', freq: 700 });
    else ruido({ dur: 0.09, volume: 0.04, tipoFiltro: 'highpass', freq: 3000 });
  }

  // Gota batendo: um "plic" que sobe rapidinho
  function plic(volume) {
    const f = sorteio(900, 1700);
    tom({ freq: f, freqFinal: f * sorteio(1.6, 2.4), dur: sorteio(0.02, 0.04), tipo: 'sine', volume: volume * sorteio(0.5, 1) });
  }

  function atualizarJato(ac, dt) {
    const p = pedidoJato;
    if (!p && !canalJato) return;
    if (!canalJato) canalJato = criarCanalJato(ac);
    const c = canalJato;
    const agora = ac.currentTime;

    if (p && (!c.tocando || c.tipo !== p.tipo)) {
      mudarTimbre(c, JATO_SOM[p.tipo], agora);
      if (!c.tocando) jatoAbre(p.tipo);
    }
    if (!p && c.tocando) jatoFecha(c.tipo);

    const s = p ? JATO_SOM[p.tipo] : null;
    // com o tanque quase vazio, o jato engasga de vez em quando
    c.soluco = Math.max(0, c.soluco - dt);
    if (p && p.pouca && c.soluco <= 0 && Math.random() < dt * 7) c.soluco = sorteio(0.04, 0.11);
    const engasgo = c.soluco > 0 ? 0.12 : 1;

    c.volume.gain.setTargetAtTime(s ? s.volume * engasgo : 0, agora, s ? 0.015 : 0.03);
    c.lfoG.gain.setTargetAtTime(s ? s.lfoProf * engasgo : 0, agora, 0.02);
    c.gApito.gain.setTargetAtTime(s ? s.apito : 0, agora, 0.05);
    const splash = s && p.chegou ? s.splash * (p.noFogo ? 0.5 : 1) : 0;
    c.gSplash.gain.setTargetAtTime(splash, agora, 0.04);

    if (s && p.chegou && s.plics) {
      c.plicAcc += dt * s.plics * (p.noFogo ? 0.4 : 1);
      while (c.plicAcc >= 1) {
        c.plicAcc -= 1;
        plic(0.03);
      }
    }

    c.tocando = !!p;
    c.tipo = p ? p.tipo : c.tipo;
  }

  // ---------- central de rádio e telefone ----------

  // Estalo do botão da estação
  function radioClique() {
    tom({ freq: 1800, freqFinal: 600, dur: 0.025, tipo: 'square', volume: 0.06 });
    ruido({ dur: 0.03, volume: 0.12, tipoFiltro: 'highpass', freq: 2500 });
  }

  // Ligar a estação: o clique e a estática do rádio procurando o sinal, que vai e volta
  // em degraus, com estalos e o assobio do dial passando pelas frequências
  function chiadoRadio(dur = 2) {
    const ac = ativo();
    if (!ac) return;
    radioClique();
    const inicio = ac.currentTime + 0.04;
    const passos = Math.round(dur * 24);
    const curva = new Float32Array(passos);
    for (let i = 0; i < passos; i++) {
      const p = i / (passos - 1);
      const forma = p < 0.06 ? p / 0.06 : p > 0.85 ? (1 - p) / 0.15 : 1;
      curva[i] = Math.max(0.0001, forma * sorteio(0.04, 0.14));
    }
    const src = fonteEmLoop(ac, buffers.branco);
    const f = filtro(ac, 'bandpass', 1900, 0.6);
    const env = ac.createGain();
    env.gain.setValueCurveAtTime(curva, inicio, dur);
    src.connect(f);
    f.connect(env);
    env.connect(saida);
    src.start(inicio, Math.random() * src.buffer.duration);
    src.stop(inicio + dur + 0.02);

    // o ronco do canal de ruído do NES por baixo, e os estalos soltos
    ruido({ dur, volume: 0.035, fonte: 'nes', taxa: 0.35, tipoFiltro: 'lowpass', freq: 900, ataque: 0.1, atraso: 0.04 });
    for (let i = 0; i < 9; i++) {
      ruido({ dur: 0.02, volume: sorteio(0.05, 0.12), tipoFiltro: 'highpass', freq: sorteio(2000, 4500), atraso: sorteio(0.1, dur - 0.2) });
    }
    // o dial passando pelas estações: assobios deslizando
    tom({ freq: 2600, freqFinal: 700, dur: 0.5, tipo: 'sine', volume: 0.025, ataque: 0.1, atraso: 0.3 });
    tom({ freq: 600, freqFinal: 1900, dur: 0.4, tipo: 'sine', volume: 0.02, ataque: 0.1, atraso: 1.0 });
    // pegou o sinal: um bipe curto de confirmação
    tom({ freq: 1047, dur: 0.07, tipo: 'pulso25', volume: 0.05, atraso: dur - 0.12 });
    tom({ freq: 1568, dur: 0.1, tipo: 'pulso25', volume: 0.05, atraso: dur - 0.05 });
  }

  // Desligar a estação: o clique e o sinal "morrendo" num sopro que desce
  function radioDesliga() {
    radioClique();
    ruido({ dur: 0.35, volume: 0.08, freq: 2400, freqFinal: 300, q: 0.8, atraso: 0.03 });
    tom({ freq: 880, freqFinal: 110, dur: 0.3, tipo: 'pulso25', volume: 0.035, atraso: 0.03 });
  }

  // Telefone tocando: o martelinho batendo rápido entre as duas campainhas ("triiim"),
  // com o aparelho chacoalhando na mesa por baixo
  function telefoneTrim(dur = 1.2) {
    const golpe = 0.04;
    const golpes = Math.floor(dur / golpe);
    for (let i = 0; i < golpes; i++) {
      const f = i % 2 ? 1568 : 1319;
      const fim = i > golpes - 4 ? 0.6 : 1;
      tom({ freq: f, dur: 0.08, tipo: 'pulso25', volume: 0.05 * fim, atraso: i * golpe, ataque: 0.002 });
      tom({ freq: f * 2.02, dur: 0.04, tipo: 'pulso12', volume: 0.012 * fim, atraso: i * golpe, ataque: 0.002 });
    }
    tom({ freq: 660, dur, tipo: 'triangle', volume: 0.05, ataque: 0.01 });
    ruido({ dur, volume: 0.04, fonte: 'nes', taxa: 0.6, tipoFiltro: 'lowpass', freq: 500, ataque: 0.02 });
  }

  // Atender: o fone saindo do gancho — estalo do gancho e o "toc" do fone na mão
  function telefoneAtender() {
    ruido({ dur: 0.02, volume: 0.16, tipoFiltro: 'highpass', freq: 3000 });
    tom({ freq: 1200, freqFinal: 400, dur: 0.03, tipo: 'square', volume: 0.06 });
    tom({ freq: 240, freqFinal: 110, dur: 0.08, tipo: 'triangle', volume: 0.16, atraso: 0.07 });
    ruido({ dur: 0.04, volume: 0.06, tipoFiltro: 'lowpass', freq: 800, atraso: 0.07 });
  }

  // ---------- rádio portátil ----------

  // Tom de chamando ("tuuuu"): os 425 Hz da linha telefônica, firmes do começo ao fim,
  // com um pulso por baixo passando pelo filtro, para soar no alto-falantezinho do rádio
  function chamadaTuu(dur = 1) {
    const ac = ativo();
    if (!ac) return;
    const inicio = ac.currentTime;
    const env = ac.createGain();
    env.gain.setValueAtTime(0.0001, inicio);
    env.gain.linearRampToValueAtTime(1, inicio + 0.02);
    env.gain.setValueAtTime(1, inicio + dur - 0.04);
    env.gain.linearRampToValueAtTime(0.0001, inicio + dur);
    env.connect(saida);

    const f = filtro(ac, 'bandpass', 1100, 0.8);
    f.connect(env);
    [['sine', 0.14, env], ['pulso25', 0.05, f]].forEach(([tipo, volume, destino]) => {
      const osc = ac.createOscillator();
      const ganho = ac.createGain();
      if (ondas[tipo]) osc.setPeriodicWave(ondas[tipo]);
      else osc.type = tipo;
      osc.frequency.value = 425;
      ganho.gain.value = volume;
      osc.connect(ganho);
      ganho.connect(destino);
      osc.start(inicio);
      osc.stop(inicio + dur + 0.02);
    });
  }

  // Atenderam do outro lado: o clique da linha abrindo e um sopro curto de estática
  function chamadaAtende() {
    radioClique();
    tom({ freq: 300, freqFinal: 140, dur: 0.05, tipo: 'triangle', volume: 0.12, atraso: 0.02 });
    ruido({ dur: 0.12, volume: 0.03, freq: 2000, q: 0.8, atraso: 0.03 });
  }

  // Game Over: a melodia descendo devagar, meio tom por vez, até o acorde final triste
  function gameOver() {
    [659, 622, 587, 554].forEach((f, i) => {
      tom({ freq: f, dur: 0.36, tipo: 'pulso25', volume: 0.06, atraso: i * 0.4, ataque: 0.01 });
      tom({ freq: f / 4, dur: 0.36, tipo: 'triangle', volume: 0.12, atraso: i * 0.4, ataque: 0.01 });
    });
    [523, 622, 784].forEach((f) => {
      tom({ freq: f, dur: 1.8, tipo: 'pulso25', volume: 0.035, atraso: 1.6, ataque: 0.02 });
    });
    tom({ freq: 131, dur: 2, tipo: 'triangle', volume: 0.15, atraso: 1.6, ataque: 0.02 });
  }

  // Tanque vazio: o gatilho estala seco e o bico só cospe uns restos
  function extintorVazio() {
    tom({ freq: 900, dur: 0.02, tipo: 'pulso12', volume: 0.05 });
    [0, 0.08, 0.15].forEach((t, i) => {
      ruido({ dur: 0.05, volume: 0.08 * (1 - i * 0.3), tipoFiltro: 'highpass', freq: 1500, atraso: t + 0.02 });
    });
  }

  // ---------- recarga no hidrante (contínuo) ----------

  // Como encher um copo d'água: o filete caindo (chiado) + a "boca" do recipiente ressoando.
  // Quanto mais cheio, menor a coluna de ar e mais agudo o som — e ele sobe cada vez mais
  // rápido perto do fim, como no copo de verdade. Por cima, bolhas estourando ("blup").

  let canalRecarga = null;
  let pedidoRecarga = null;

  // altura da ressonância para o nível 0..1 (coluna de ar de 1/4 de onda encurtando)
  const freqDoNivel = (nivel) => 300 / (1.1 - 0.9 * clamp(nivel, 0, 1));

  function criarCanalRecarga(ac) {
    const c = {
      filete: fonteEmLoop(ac, buffers.branco),
      fileteF: filtro(ac, 'bandpass', 1900, 0.9),
      gFilete: ac.createGain(),
      boca: fonteEmLoop(ac, buffers.branco),
      bocaF: filtro(ac, 'bandpass', 300, 14),
      bocaF2: filtro(ac, 'bandpass', 600, 10), // segundo harmônico, dá o timbre "de vidro"
      gBoca: ac.createGain(),
      gBoca2: ac.createGain(),
      volume: ac.createGain(),
      tocando: false,
      gorgolejo: 0,
      bolhaAcc: 0,
    };
    c.volume.gain.value = 0;
    c.gFilete.gain.value = 0.5;
    c.gBoca2.gain.value = 0.45;
    c.filete.connect(c.fileteF).connect(c.gFilete).connect(c.volume);
    c.boca.connect(c.bocaF).connect(c.gBoca).connect(c.volume);
    c.boca.connect(c.bocaF2).connect(c.gBoca2).connect(c.volume);
    c.volume.connect(saida);
    c.filete.start();
    c.boca.start();
    return c;
  }

  // bolha subindo e estourando: um "blup" curtinho que sobe de tom
  function bolha(base, volume) {
    const f = base * sorteio(0.8, 1.25);
    tom({ freq: f, freqFinal: f * sorteio(1.4, 1.9), dur: sorteio(0.03, 0.06), tipo: 'sine', volume: volume * sorteio(0.5, 1) });
  }

  function atualizarRecarga(ac, dt) {
    const p = pedidoRecarga;
    if (!p && !canalRecarga) return;
    if (!canalRecarga) canalRecarga = criarCanalRecarga(ac);
    const c = canalRecarga;
    const agora = ac.currentTime;

    if (!p) {
      if (c.tocando) {
        // a água para: uma última gotinha pingando
        bolha(freqDoNivel(c.nivel) * 1.6, 0.05);
      }
      c.volume.gain.setTargetAtTime(0, agora, 0.05);
      c.tocando = false;
      return;
    }

    // engate da mangueira + a primeira água batendo no fundo vazio
    if (!c.tocando) {
      tom({ freq: 2000, dur: 0.012, tipo: 'pulso12', volume: 0.035 });
      tom({ freq: 170, freqFinal: 110, dur: 0.06, tipo: 'triangle', volume: 0.12 });
      ruido({ dur: 0.18, volume: 0.08, tipoFiltro: 'lowpass', freq: 1400, freqFinal: 600, ataque: 0.01 });
    }

    const nivel = clamp(p.nivel, 0, 1);
    c.nivel = nivel;
    const f = freqDoNivel(nivel);

    // gorgolejo: a ressonância treme de leve e muda de força em intervalos irregulares
    c.gorgolejo -= dt;
    if (c.gorgolejo <= 0) {
      c.gorgolejo = sorteio(0.04, 0.09);
      const tremido = sorteio(0.96, 1.04);
      c.bocaF.frequency.setTargetAtTime(f * tremido, agora, 0.02);
      c.bocaF2.frequency.setTargetAtTime(f * 2 * tremido, agora, 0.02);
      // a faixa da ressonância alarga com a altura; compensa para o volume não crescer junto
      c.gBoca.gain.setTargetAtTime(sorteio(4.5, 8) * Math.sqrt(273 / f), agora, 0.02);
    }
    // o filete fica um pouco mais abafado conforme cai em água, e não mais no fundo seco
    c.fileteF.frequency.setTargetAtTime(2200 - nivel * 700, agora, 0.1);
    c.volume.gain.setTargetAtTime(0.16, agora, 0.04);

    c.bolhaAcc += dt * 9;
    while (c.bolhaAcc >= 1) {
      c.bolhaAcc -= 1;
      bolha(f * 1.5, 0.04);
    }

    c.tocando = true;
  }

  // Tanque cheio: algo revigorante — uma escala subindo de uma vez, um acorde brilhante
  // com trinado por cima, faíscas agudas e um "respiro" de ar fresco
  function recargaCheia() {
    // a água transborda um tiquinho quando fecha
    ruido({ dur: 0.12, volume: 0.06, freq: 2600, q: 1.2 });
    const escala = [523, 659, 784, 1047, 1319, 1568, 2093];
    escala.forEach((f, i) => {
      tom({ freq: f, dur: 0.07, tipo: 'pulso25', volume: 0.05, atraso: i * 0.035 });
      tom({ freq: f, dur: 0.06, tipo: 'pulso12', volume: 0.02, atraso: i * 0.035 + 0.07 });
    });
    const acorde = 0.27;
    tom({ freq: 262, dur: 0.7, tipo: 'triangle', volume: 0.13, atraso: acorde });
    [1047, 1319, 1568].forEach((f) => {
      tom({ freq: f, dur: 0.55, tipo: 'pulso25', volume: 0.03, atraso: acorde, ataque: 0.01 });
    });
    // trinado alternando duas notas, como um brilho
    for (let i = 0; i < 8; i++) {
      tom({ freq: i % 2 ? 2637 : 2093, dur: 0.05, tipo: 'pulso12', volume: 0.025 * (1 - i / 10), atraso: acorde + 0.05 + i * 0.045 });
    }
    // faíscas: plins agudos espalhados
    for (let i = 0; i < 9; i++) {
      tom({ freq: sorteio(2600, 4600), dur: 0.06, tipo: 'sine', volume: sorteio(0.02, 0.04), atraso: acorde + sorteio(0, 0.6) });
    }
    // respiro de ar fresco subindo
    ruido({ dur: 0.45, volume: 0.05, freq: 600, freqFinal: 3500, q: 1, ataque: 0.25, atraso: 0.12 });
  }

  // ---------- fogo sendo apagado (contínuo) ----------

  let canalFogo = null;
  let pedidoFervura = null;

  function criarCanalFogo(ac) {
    const c = {
      src: fonteEmLoop(ac, buffers.branco),
      hp: filtro(ac, 'highpass', 2200),
      pico: filtro(ac, 'peaking', 3200, 2, 12),
      lp: filtro(ac, 'lowpass', 9000),
      volume: ac.createGain(),
      tocando: false,
      estaloAcc: 0,
      sopro: 0,
    };
    c.volume.gain.value = 0;
    c.src.connect(c.hp).connect(c.pico).connect(c.lp).connect(c.volume).connect(saida);
    c.src.start();
    return c;
  }

  function atualizarFervura(ac, dt) {
    const p = pedidoFervura;
    if (!p && !canalFogo) return;
    if (!canalFogo) canalFogo = criarCanalFogo(ac);
    const c = canalFogo;
    const agora = ac.currentTime;
    const agua = p && p.agente !== 'po';

    if (!p) {
      c.volume.gain.setTargetAtTime(0, agora, 0.06);
      c.tocando = false;
      return;
    }

    if (p.atica) {
      atualizarFogoAticado(c, p, agora, dt);
      return;
    }

    // primeiro contato: um "TSSS" forte (água) ou um abafado "fuff" (pó)
    if (!c.tocando) {
      if (agua) ruido({ dur: 0.35, volume: 0.13, freq: 4800, freqFinal: 2800, q: 1.5, ataque: 0.01 });
      else ruido({ dur: 0.25, volume: 0.12, tipoFiltro: 'lowpass', freq: 1400, freqFinal: 300, ataque: 0.01 });
    }

    // o chiado vai ficando mais agudo e fraco conforme o fogo encolhe: dá para "ouvir" o progresso
    const pct = clamp(p.progresso, 0, 1);
    c.hp.frequency.setTargetAtTime(agua ? 2200 : 300, agora, 0.05);
    c.pico.frequency.setTargetAtTime(agua ? 3200 + pct * 3200 : 900 + pct * 800, agora, 0.05);
    c.pico.gain.setTargetAtTime(agua ? 12 : 6, agora, 0.05);
    c.pico.Q.setTargetAtTime(agua ? 2 : 0.8, agora, 0.05);
    c.volume.gain.setTargetAtTime((agua ? 0.065 : 0.06) * (1 - pct * 0.4), agora, 0.04);

    // estalos da chama brigando com o agente
    c.estaloAcc += dt * (agua ? 22 : 9) * (1 - pct * 0.5);
    while (c.estaloAcc >= 1) {
      c.estaloAcc -= 1;
      ruido({
        dur: sorteio(0.01, 0.035),
        volume: sorteio(0.04, 0.12),
        fonte: 'nes',
        taxa: sorteio(0.8, 1.6),
        tipoFiltro: 'highpass',
        freq: agua ? sorteio(1500, 4000) : sorteio(600, 1400),
      });
    }

    // de vez em quando uma lufada: vapor subindo (água) ou a chama sendo abafada (pó)
    c.sopro -= dt;
    if (c.sopro <= 0) {
      c.sopro = sorteio(0.25, 0.5);
      if (agua) ruido({ dur: 0.16, volume: 0.05, freq: sorteio(4200, 5600), q: 2, ataque: 0.05 });
      else ruido({ dur: 0.12, volume: 0.08, tipoFiltro: 'lowpass', freq: 500, ataque: 0.02 });
    }

    c.tocando = true;
  }

  // Agente errado: em vez de chiar, o fogo ronca cada vez mais grosso e alto, com
  // estalos se amontoando e lufadas subindo de tom — dá para ouvir que vai estourar
  function atualizarFogoAticado(c, p, agora, dt) {
    const pct = clamp(p.progresso, 0, 1);
    if (!c.tocando) ruido({ dur: 0.3, volume: 0.16, tipoFiltro: 'lowpass', freq: 500, freqFinal: 1600, ataque: 0.03 });
    c.hp.frequency.setTargetAtTime(120, agora, 0.05);
    c.pico.frequency.setTargetAtTime(350 + pct * 900, agora, 0.08);
    c.pico.gain.setTargetAtTime(14, agora, 0.05);
    c.pico.Q.setTargetAtTime(0.9, agora, 0.05);
    c.volume.gain.setTargetAtTime(0.05 + pct * 0.09, agora, 0.06);

    c.estaloAcc += dt * (8 + pct * 34);
    while (c.estaloAcc >= 1) {
      c.estaloAcc -= 1;
      ruido({
        dur: sorteio(0.015, 0.04),
        volume: sorteio(0.06, 0.13),
        fonte: 'nes',
        taxa: sorteio(0.5, 1.1),
        tipoFiltro: 'bandpass',
        freq: sorteio(500, 1600),
      });
    }

    c.sopro -= dt;
    if (c.sopro <= 0) {
      c.sopro = sorteio(0.18, 0.32) * (1 - pct * 0.5);
      ruido({ dur: 0.2, volume: 0.07 + pct * 0.06, tipoFiltro: 'lowpass', freq: 300 + pct * 500, freqFinal: 900 + pct * 900, ataque: 0.06 });
    }

    c.tocando = true;
  }

  // Explosão: estalo seco, estrondo grave de ruído NES descendo e o ronco que demora a sumir
  function explosao() {
    ruido({ dur: 0.06, volume: 0.4, fonte: 'nes', tipoFiltro: 'highpass', freq: 1500 });
    tom({ freq: 120, freqFinal: 30, dur: 0.9, tipo: 'triangle', volume: 0.5 });
    tom({ freq: 90, freqFinal: 35, dur: 0.5, tipo: 'pulso25', volume: 0.08 });
    ruido({ dur: 1.4, volume: 0.45, fonte: 'nes', taxa: 0.6, taxaFinal: 0.15, tipoFiltro: 'lowpass', freq: 3200, freqFinal: 160, q: 0.8 });
    ruido({ dur: 2.2, volume: 0.18, tipoFiltro: 'lowpass', freq: 500, freqFinal: 90, ataque: 0.2, atraso: 0.1 });
    // detritos estalando logo depois
    for (let i = 0; i < 6; i++) {
      ruido({ dur: 0.03, volume: sorteio(0.04, 0.08), fonte: 'nes', tipoFiltro: 'highpass', freq: sorteio(1200, 2600), atraso: 0.15 + i * 0.07 + sorteio(0, 0.04) });
    }
  }

  // Trovão: o estalo do raio caindo perto, o estrondo grave e o ronco que vai rolando, em ondas
  // cada vez mais fracas, até sumir longe
  function trovao() {
    ruido({ dur: 0.12, volume: 0.4, fonte: 'nes', tipoFiltro: 'highpass', freq: 1800, freqFinal: 700 });
    ruido({ dur: 0.1, volume: 0.3, fonte: 'nes', tipoFiltro: 'highpass', freq: 1200, atraso: 0.16 });
    tom({ freq: 80, freqFinal: 28, dur: 1.3, tipo: 'triangle', volume: 0.45, atraso: 0.05 });
    ruido({ dur: 1.5, volume: 0.45, fonte: 'nes', taxa: 0.4, taxaFinal: 0.12, tipoFiltro: 'lowpass', freq: 1500, freqFinal: 120, q: 0.8, atraso: 0.04 });
    [[0.75, 0.32], [1.35, 0.24], [2, 0.15], [2.6, 0.09]].forEach(([atraso, volume]) => {
      ruido({ dur: 1.1, volume, tipoFiltro: 'lowpass', freq: 320, freqFinal: 80, ataque: 0.25, atraso });
      tom({ freq: 48, freqFinal: 30, dur: 0.9, tipo: 'triangle', volume: volume * 0.7, ataque: 0.2, atraso });
    });
  }

  // Choque elétrico: o estalo da faísca, o "bzzt-bzzt" do zumbido de rede picotado
  // (grave e áspero, com chiado NES por cima) e a descarga morrendo no fim
  function choque() {
    ruido({ dur: 0.05, volume: 0.4, fonte: 'nes', tipoFiltro: 'highpass', freq: 2400 });
    tom({ freq: 2200, freqFinal: 180, dur: 0.07, tipo: 'pulso12', volume: 0.12 });
    const pulsos = 15;
    for (let i = 0; i < pulsos; i++) {
      const t = 0.03 + i * 0.038;
      const f = i % 2 ? 120 : 104;
      tom({ freq: f, dur: 0.032, tipo: 'sawtooth', volume: 0.3, atraso: t, ataque: 0.002 });
      tom({ freq: f * 8, dur: 0.028, tipo: 'pulso12', volume: 0.05, atraso: t, ataque: 0.002 });
      ruido({
        dur: 0.03, volume: sorteio(0.16, 0.3), fonte: 'nes', taxa: sorteio(0.7, 1.6),
        tipoFiltro: 'highpass', freq: sorteio(1400, 3200), atraso: t + sorteio(0, 0.008),
      });
    }
    const fim = 0.03 + pulsos * 0.038;
    tom({ freq: 110, freqFinal: 45, dur: 0.3, tipo: 'sawtooth', volume: 0.16, atraso: fim });
    ruido({ dur: 0.25, volume: 0.12, fonte: 'nes', taxa: 1, taxaFinal: 0.3, tipoFiltro: 'lowpass', freq: 2600, freqFinal: 300, atraso: fim });
  }

  // Queda no poço do elevador: um assobio descendo, o aço da cabine ecoando lá embaixo e,
  // no fim, o baque surdo
  function quedaNoPoco() {
    tom({ freq: 900, freqFinal: 70, dur: 1.1, tipo: 'triangle', volume: 0.22, ataque: 0.01 });
    tom({ freq: 640, freqFinal: 50, dur: 1.1, tipo: 'pulso25', volume: 0.07, ataque: 0.01 });
    ruido({ dur: 1, volume: 0.07, taxa: 1, taxaFinal: 0.4, tipoFiltro: 'bandpass', freq: 1800, freqFinal: 200, atraso: 0.05 });
    ruido({ dur: 0.35, volume: 0.4, fonte: 'nes', taxa: 0.5, taxaFinal: 0.2, tipoFiltro: 'lowpass', freq: 900, freqFinal: 80, atraso: 1.1 });
    tom({ freq: 90, freqFinal: 30, dur: 0.4, tipo: 'sawtooth', volume: 0.3, atraso: 1.1 });
    tom({ freq: 1320, freqFinal: 880, dur: 0.12, tipo: 'pulso12', volume: 0.08, atraso: 1.2 });
  }

  // Fogo apagado: a última baforada de vapor, a chama morrendo e uma vinheta de vitória
  function fogoApagado(agente) {
    if (agente === 'po') {
      ruido({ dur: 0.6, volume: 0.2, fonte: 'nes', taxa: 0.5, tipoFiltro: 'lowpass', freq: 2000, freqFinal: 200, ataque: 0.01 });
    } else {
      ruido({ dur: 0.9, volume: 0.2, freq: 5000, freqFinal: 700, q: 0.8, ataque: 0.01 });
    }
    tom({ freq: 220, freqFinal: 45, dur: 0.35, tipo: 'triangle', volume: 0.26 });
    ruido({ dur: 0.05, volume: 0.2, fonte: 'nes', freq: 1200 });

    const inicio = 0.28;
    [784, 988, 1175, 1568].forEach((f, i) => {
      const ultima = i === 3;
      tom({ freq: f, dur: ultima ? 0.35 : 0.1, tipo: 'pulso25', volume: 0.06, atraso: inicio + i * 0.07 });
      // eco à moda do NES: a mesma nota, mais fraca, logo depois
      tom({ freq: f, dur: ultima ? 0.3 : 0.08, tipo: 'pulso12', volume: 0.025, atraso: inicio + i * 0.07 + 0.09 });
    });
    tom({ freq: 392, dur: 0.45, tipo: 'triangle', volume: 0.12, atraso: inicio });
  }

  // ---------- sirene de emergência (contínuo) ----------

  // Apertar a botoeira: o botão afunda com um "clac" seco e o relé arma por baixo
  function botaoAlarme() {
    tom({ freq: 1600, freqFinal: 500, dur: 0.03, tipo: 'square', volume: 0.07 });
    ruido({ dur: 0.03, volume: 0.14, tipoFiltro: 'highpass', freq: 2200 });
    tom({ freq: 180, freqFinal: 80, dur: 0.09, tipo: 'triangle', volume: 0.16, atraso: 0.02 });
    tom({ freq: 2400, dur: 0.02, tipo: 'pulso12', volume: 0.03, atraso: 0.08 });
  }

  // Elevador: a porta correndo no trilho (um chiado que desliza, com o motorzinho por
  // baixo) e o baque de quando ela encosta no fim do curso
  function elevadorPorta() {
    ruido({ dur: 0.6, volume: 0.07, tipoFiltro: 'bandpass', freq: 700, freqFinal: 1400, q: 2, ataque: 0.05 });
    tom({ freq: 130, freqFinal: 170, dur: 0.6, tipo: 'triangle', volume: 0.07, ataque: 0.05 });
    tom({ freq: 95, freqFinal: 55, dur: 0.09, tipo: 'square', volume: 0.1, atraso: 0.64 });
    ruido({ dur: 0.05, volume: 0.1, tipoFiltro: 'lowpass', freq: 500, atraso: 0.64 });
  }

  // Elevador chegando ao andar: o "dim-dom" da campainha
  function elevadorChegou() {
    tom({ freq: 1319, dur: 0.5, tipo: 'triangle', volume: 0.16 });
    tom({ freq: 2638, dur: 0.2, tipo: 'sine', volume: 0.04 });
    tom({ freq: 1047, dur: 0.8, tipo: 'triangle', volume: 0.16, atraso: 0.3 });
    tom({ freq: 2094, dur: 0.3, tipo: 'sine', volume: 0.04, atraso: 0.3 });
  }

  // Elevador passando por um andar: um bipe discreto do visor
  function elevadorAndar() {
    tom({ freq: 880, dur: 0.05, tipo: 'pulso25', volume: 0.04 });
  }

  // O uivo da sirene: uma onda de pulso subindo e descendo devagar (o "uóóó-uóóó"),
  // dobrada uma oitava abaixo por um triângulo para dar corpo. Nos primeiros instantes
  // ela ainda está pegando giro, como o motor de uma sirene de verdade; ao parar, o tom
  // despenca enquanto o volume some.
  const CICLO_SIRENE = 2.4;
  const freqSirene = (t) => {
    const onda = 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / CICLO_SIRENE);
    const partida = Math.min(1, 0.3 + (0.7 * t) / 0.9);
    return (560 + 760 * onda) * partida;
  };

  let canalSirene = null;
  let pedidoSirene = null;

  function criarCanalSirene(ac) {
    const c = {
      pulso: ac.createOscillator(),
      grave: ac.createOscillator(),
      gGrave: ac.createGain(),
      lp: filtro(ac, 'lowpass', 3800),
      volume: ac.createGain(),
      tocando: false,
      freq: 560,
    };
    c.pulso.setPeriodicWave(ondas.pulso25);
    c.grave.type = 'triangle';
    c.gGrave.gain.value = 1.3;
    c.volume.gain.value = 0;
    c.pulso.connect(c.lp);
    c.grave.connect(c.gGrave).connect(c.lp);
    c.lp.connect(c.volume).connect(saida);
    c.pulso.start();
    c.grave.start();
    return c;
  }

  function atualizarSirene(ac) {
    const p = pedidoSirene;
    if (!p && !canalSirene) return;
    if (!canalSirene) canalSirene = criarCanalSirene(ac);
    const c = canalSirene;
    const agora = ac.currentTime;

    if (!p) {
      if (c.tocando) {
        c.pulso.frequency.setTargetAtTime(c.freq * 0.3, agora, 0.3);
        c.grave.frequency.setTargetAtTime(c.freq * 0.15, agora, 0.3);
        c.volume.gain.setTargetAtTime(0, agora, 0.2);
      }
      c.tocando = false;
      return;
    }

    c.freq = freqSirene(p.t);
    c.pulso.frequency.setTargetAtTime(c.freq, agora, 0.02);
    c.grave.frequency.setTargetAtTime(c.freq / 2, agora, 0.02);
    c.volume.gain.setTargetAtTime(0.05 * (p.volume === undefined ? 1 : p.volume), agora, c.tocando ? 0.05 : 0.15);
    c.tocando = true;
  }

  // ---------- chuva (contínuo) ----------

  // A chuva é um trecho de alguns segundos montado uma vez e tocado em volta: o chiado de
  // milhares de gotas longe e, por cima, pingos perto, cada um num instante, altura e força
  // sorteados (sem compasso nenhum). O que passa do fim continua no começo, e assim a emenda
  // não se ouve. Os dois canais são sorteados à parte, para a chuva cair em volta do jogador.
  const CHUVA_VOLUME = 0.2;
  const CHUVA_DUR = 7; // segundos do trecho
  const CHUVA_PINGOS = 130; // por segundo, em cada canal

  function criarBufferChuva(ac) {
    const taxa = ac.sampleRate;
    const n = Math.floor(taxa * CHUVA_DUR);
    const buffer = ac.createBuffer(2, n, taxa);
    for (let canal = 0; canal < 2; canal++) {
      const d = buffer.getChannelData(canal);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * 0.22;
      for (let k = 0; k < CHUVA_PINGOS * CHUVA_DUR; k++) {
        const inicio = Math.floor(Math.random() * n);
        // a maioria é fraquinha; só uma ou outra gota se destaca
        const forca = 0.08 + 0.5 * Math.random() ** 4;
        const queda = taxa * sorteio(0.0012, 0.005);
        const passo = (2 * Math.PI * sorteio(1100, 4200)) / taxa;
        const tam = Math.floor(queda * 6);
        for (let i = 0; i < tam; i++) {
          const batida = Math.sin(i * passo) * 0.5 + (Math.random() * 2 - 1) * 0.5;
          d[(inicio + i) % n] += batida * forca * Math.min(1, i / 12) * Math.exp(-i / queda);
        }
      }
    }
    return buffer;
  }

  let canalChuva = null;
  let pedidoChuva = null;

  function criarCanalChuva(ac) {
    const c = {
      src: fonteEmLoop(ac, criarBufferChuva(ac)),
      hp: filtro(ac, 'highpass', 450, 0.5),
      lp: filtro(ac, 'lowpass', 6500, 0.5),
      // o corpo grave: a água batendo no asfalto e nos telhados
      grave: fonteEmLoop(ac, buffers.branco),
      graveF: filtro(ac, 'lowpass', 380, 0.5),
      gGrave: ac.createGain(),
      volume: ac.createGain(),
      t: 0,
    };
    c.gGrave.gain.value = 0.35;
    c.volume.gain.value = 0;
    c.src.connect(c.hp).connect(c.lp).connect(c.volume);
    c.grave.connect(c.graveF).connect(c.gGrave).connect(c.volume);
    c.volume.connect(saida);
    c.src.start();
    c.grave.start();
    return c;
  }

  function atualizarChuva(ac, dt) {
    const p = pedidoChuva;
    if (!p && !canalChuva) return;
    if (!canalChuva) canalChuva = criarCanalChuva(ac);
    const c = canalChuva;
    const agora = ac.currentTime;
    if (!p) {
      c.volume.gain.setTargetAtTime(0, agora, 0.12);
      return;
    }
    // o vento: a chuva engrossa e afina bem devagar, sem se repetir igual
    c.t += dt;
    const vento = Math.sin(c.t * 0.43) * 0.6 + Math.sin(c.t * 0.97 + 1) * 0.4;
    c.lp.frequency.setTargetAtTime(6500 + vento * 1100, agora, 0.2);
    c.volume.gain.setTargetAtTime(CHUVA_VOLUME * (1 + vento * 0.12) * p.volume, agora, 0.15);
  }

  // ---------- quadro ----------

  // pedidos dos sons contínuos (valem só para o quadro atual)
  // jato: { tipo: 'normal'|'longo'|'alto'|'po', chegou, noFogo, pouca }
  function jato(pedido) { pedidoJato = pedido; }
  // fervura: { progresso: 0..1, agente, atica } (atica: agente errado, progresso até explodir)
  function fervura(pedido) { pedidoFervura = pedido; }
  // recarga: { nivel: 0..1 }
  function recarga(pedido) { pedidoRecarga = pedido; }
  // sirene: { t: segundos desde que foi acionada, volume: 0..1 (opcional) }
  function sirene(pedido) { pedidoSirene = pedido; }
  // chuva: { volume: 0..1 }
  function chuva(pedido) { pedidoChuva = pedido; }

  // ---------- música (arquivos em assets/audio/music) ----------

  // Toca por um elemento <audio>, que funciona também com o jogo aberto direto do disco.
  // musica('night-open.mp3') pede a faixa (toca uma vez, sem loop); musica(null) a tira, com fade.
  // Se o navegador ainda não liberou o som, a faixa começa na primeira tecla ou toque:
  // atualizarMusica() tenta de novo a cada quadro.
  const MUSICA_VOLUME = 0.6;
  const MUSICA_FADE = 0.8; // segundos para sumir
  let faixaPedida = null;
  let faixa = null; // { nome, audio, vol }
  let ultimoMusica = performance.now();

  function musica(nome) { faixaPedida = nome || null; }

  function atualizarMusica() {
    const agora = performance.now();
    const dt = Math.min(0.1, (agora - ultimoMusica) / 1000);
    ultimoMusica = agora;
    if (faixa && faixa.nome !== faixaPedida) {
      // a faixa pedida mudou: some aos poucos e depois descarta
      faixa.vol = Math.max(0, faixa.vol - dt / MUSICA_FADE);
      faixa.audio.volume = faixa.vol * MUSICA_VOLUME;
      if (faixa.vol <= 0) {
        faixa.audio.pause();
        faixa = null;
      }
      return;
    }
    if (!faixa && faixaPedida) {
      const audio = new Audio(`../assets/audio/music/${faixaPedida}`);
      audio.loop = false;
      audio.volume = MUSICA_VOLUME;
      faixa = { nome: faixaPedida, audio, vol: 1 };
    }
    if (faixa && faixa.audio.paused && !faixa.audio.ended && !document.hidden) faixa.audio.play().catch(() => {});
  }

  document.addEventListener('visibilitychange', () => {
    if (faixa && document.hidden) faixa.audio.pause();
  });

  // ---------- trilha sintetizada (músicas em notas, data/musica-*.js) ----------

  // Pedida a cada quadro, como os sons contínuos: sem o pedido, some com um fade.
  // trilha: { musica: MUSICA_..., volume: 0..1 (opcional) }
  const TRILHA_VOLUME = 0.6; // fica por baixo das vozes e dos efeitos
  let pedidoTrilha = null;
  let tocador = null;
  function trilha(pedido) {
    pedidoTrilha = pedido;
    // se o navegador já deixa tocar sem esperar uma tecla (a tela inicial), a música começa logo
    if (!ctx) contexto();
  }

  function atualizarTrilha(ac) {
    // se houver uma música de arquivo (Som.musica), espera ela terminar de sumir
    const pedido = faixa ? null : pedidoTrilha;
    if (!tocador) {
      if (!pedido) return;
      tocador = Trilha.criarTocador(ac, saida, ondas, buffers.branco);
    }
    if (!pedido) {
      tocador.atualizar(null, 0);
      return;
    }
    const { musica: m, volume = 1 } = pedido;
    tocador.atualizar(m, TRILHA_VOLUME * (m.volume || 1) * volume);
  }

  // em que segundo a música está, para uma cena andar junto com ela; null se ela não está tocando
  const posicaoDaTrilha = (m) => (tocador && ctx.state === 'running' ? tocador.posicao(m) : null);

  let ultimoQuadro = 0;
  function quadro() {
    atualizarMusica();
    const ac = ctx && ctx.state === 'running' ? ctx : null;
    if (ac) {
      const dt = clamp(ac.currentTime - ultimoQuadro, 0, 0.1);
      ultimoQuadro = ac.currentTime;
      atualizarJato(ac, dt);
      atualizarFervura(ac, dt);
      atualizarRecarga(ac, dt);
      atualizarSirene(ac);
      atualizarChuva(ac, dt);
      atualizarTrilha(ac);
    }
    pedidoJato = null;
    pedidoFervura = null;
    pedidoRecarga = null;
    pedidoSirene = null;
    pedidoChuva = null;
    pedidoTrilha = null;
  }

  // ---------- sons gravados (arquivos em assets/audio/sfx) ----------

  // cada arquivo é baixado e decodificado na primeira vez que toca, e fica guardado
  const gravados = {};

  // Se o navegador não deixar baixar o arquivo (jogo aberto direto do disco, sem o
  // servidor local), o som toca por um elemento <audio> comum, fora do compressor.
  function tocarGravado(nome, volume = 1) {
    const url = `../assets/audio/sfx/${nome}`;
    const ac = ativo();
    if (!ac) return;
    const g = gravados[nome] || (gravados[nome] = { buffer: null, pedido: false, direto: false });
    if (g.direto) {
      const a = new Audio(url);
      a.volume = clamp(volume * saida.gain.value, 0, 1);
      a.play().catch(() => {});
      return;
    }
    if (!g.buffer) {
      if (g.pedido) return;
      g.pedido = true;
      fetch(url)
        .then((r) => {
          if (!r.ok) throw new Error(`${r.status}`);
          return r.arrayBuffer();
        })
        .then((dados) => ac.decodeAudioData(dados))
        .then((buffer) => { g.buffer = buffer; }, () => { g.direto = true; })
        .then(() => tocarGravado(nome, volume));
      return;
    }
    const src = ac.createBufferSource();
    src.buffer = g.buffer;
    const ganho = ac.createGain();
    ganho.gain.value = volume;
    src.connect(ganho);
    ganho.connect(saida);
    src.start();
  }

  // Miado do gato (assets/audio/sfx/cat-meow.mp3)
  function miado(volume = 1) {
    tocarGravado('cat-meow.mp3', volume);
  }

  return {
    musica,
    trilha,
    posicaoDaTrilha,
    miado,
    tom,
    ruido,
    letra,
    avancar,
    sino,
    menuAbrir,
    menuFechar,
    menuCursor,
    menuSelecionar,
    menuVoltar,
    menuEquipar,
    negado,
    falha,
    conquista,
    tecla,
    item,
    desativarEnergia,
    entrega,
    virarCarta,
    cartaSome,
    fanfarra,
    apagar,
    comecar,
    machadoGolpe,
    machadoAcerto,
    fitaCone,
    fitaEsticar,
    caixaQuebra,
    tabuaQuica,
    extintorVazio,
    chiadoRadio,
    radioDesliga,
    telefoneTrim,
    telefoneAtender,
    chamadaTuu,
    chamadaAtende,
    gameOver,
    fogoApagado,
    explosao,
    trovao,
    choque,
    quedaNoPoco,
    jato,
    fervura,
    recarga,
    recargaCheia,
    botaoAlarme,
    elevadorPorta,
    elevadorChegou,
    elevadorAndar,
    sirene,
    chuva,
    quadro,
  };
}());

// O estilo 'caminhada' da trilha (ver engine/systems/trilha.js): passos na calçada, assobio, piano,
// trompa, metais, coro, palmas e bateria, que entram aos poucos conforme o modo da seção, em
// compasso de 4 tempos com balanço, arranjados a partir da melodia e dos acordes.

const TrilhaCaminhada = (function () {
  const NOTAS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  // o primeiro som de cada acorde é a fundamental
  const ACORDES = {
    F: [5, 9, 0], A7: [9, 1, 4, 7], Dm: [2, 5, 9], F7: [5, 9, 0, 3], Bb: [10, 2, 5],
    Bbm: [10, 1, 5], C7: [0, 4, 7, 10], Am: [9, 0, 4], Gm: [7, 10, 2],
  };
  // o fio das cordas: a voz que anda de meio em meio tom por dentro dos acordes do tema
  const FIO = { F: 60, A7: 61, Dm: 62, F7: 63, Bb: 62, Bbm: 61, C7: 58 };

  // "Bb4", "D#5" -> número da nota (C4 = 60)
  function numeroDaNota(nome) {
    const acidente = nome[1] === '#' ? 1 : nome[1] === 'b' ? -1 : 0;
    return NOTAS[nome[0]] + acidente + 12 * (Number(nome.slice(-1)) + 1);
  }

  function compor(musica) {
    const eventos = [];
    let t = 0;
    musica.secoes.forEach(({ modo, tom, acordes, melodia }) => {
      const lista = acordes.split(' ');
      const compassos = melodia.split('|');
      const dupla = modo === 'dupla';
      const heroi = modo === 'heroi';
      const rua = modo === 'rua';
      const comSinos = modo === 'todosComSinos';
      const todos = modo === 'todos' || comSinos;
      const despedida = modo === 'despedida';
      const cheio = rua || todos;
      const TRES = [0, 1, 2];
      lista.forEach((nome, i) => {
        const acorde = ACORDES[nome];
        const ultimo = i === lista.length - 1;
        // as colcheias fora do tempo atrasam um pouco: o balanço de quem caminha
        const por = (o, canal, nota, dur, volume) => eventos.push({
          tempo: t + o + (o % 1 === 0.5 ? 0.15 : 0), canal, nota: nota + tom, dur, volume,
        });
        // a k-ésima nota do acorde, subindo a partir da nota "piso"
        const doAcorde = (k, piso) => piso + ((acorde[k % acorde.length] - (piso % 12) + 12) % 12)
          + 12 * Math.floor(k / acorde.length);
        const grave = doAcorde(0, 36);

        const partes = compassos[i].split(' ').filter(Boolean);
        let x = 0;
        for (let j = 0; j < partes.length; j += 2) {
          const dur = Number(partes[j + 1]);
          if (partes[j] !== 'r') {
            const nota = numeroDaNota(partes[j]);
            const som = dur * 0.92;
            let segunda = nota - 3; // a nota do acorde logo abaixo da melodia
            while (!acorde.includes(segunda % 12)) segunda--;
            if (modo === 'assobio' || dupla || despedida) por(x, 'assobio', nota + 12, som, dupla ? 0.07 : 0.09);
            if (dupla) por(x, 'trompa', nota - 12, som, 0.09);
            if (heroi) {
              por(x, 'trompa', nota, som, 0.085);
              por(x, 'trompa', nota - 12, som, 0.035);
              if (i > 3) por(x, 'metal', nota, som, 0.05);
            }
            if (rua) {
              por(x, 'metal', nota, som, 0.09);
              por(x, 'metal', segunda, som, 0.045);
              por(x, 'trompa', nota - 12, som, 0.06);
            }
            if (todos) {
              por(x, 'coro', nota, som, 0.09);
              por(x, 'metal', nota, som, 0.06);
              por(x, 'metal', segunda, som, 0.035);
              por(x, 'assobio', nota + 12, som, 0.04);
              if (comSinos) por(x, 'sino', nota + 12, 1, 0.035);
            }
          }
          x += dur;
        }

        // o último acorde da música, e os dois últimos passos
        if (despedida && ultimo) {
          [0, 1, 2, 3, 4, 5].forEach((k) => por(k * 0.12, 'piano', doAcorde(k, 53), 4, 0.1));
          por(0, 'baixo', grave, 3.5, 0.16);
          TRES.forEach((k) => por(0, 'coro', doAcorde(k, 53), 3.5, 0.035));
          por(2, 'passoEsquerdo', 0, 1, 0.16);
          por(3, 'passoDireito', 0, 1, 0.13);
          t += 4;
          return;
        }

        const passo = cheio ? 0.06 : heroi ? 0.1 : 0.24;
        [0, 1, 2, 3].forEach((o) => por(o, o % 2 ? 'passoDireito' : 'passoEsquerdo', 0, 1, passo));
        if (cheio) {
          [0, 2].forEach((o) => por(o, 'piano', doAcorde(0, 41), 1, 0.1));
          [0.5, 1, 1.5, 2.5, 3, 3.5].forEach((o) => {
            TRES.forEach((k) => por(o, 'piano', doAcorde(k, 57), 0.4, o % 1 ? 0.06 : 0.035));
          });
        } else {
          por(0, 'piano', grave + 12, 2, 0.11);
          [[0.5, 1], [1, 2], [1.5, 3], [2, 4], [2.5, 3], [3, 2], [3.5, 1]]
            .forEach(([o, k]) => por(o, 'piano', doAcorde(k, 53), 1, heroi ? 0.055 : 0.09));
        }
        if (dupla || heroi) {
          por(0, 'baixo', grave, 1.8, 0.15);
          por(2, 'baixo', doAcorde(1, 36), 1.8, 0.12);
        }
        if (cheio) [0, 1, 2, 1].forEach((k, o) => por(o, 'baixo', doAcorde(k, 36), 0.85, 0.16));
        if (FIO[nome] && (dupla || todos)) por(0, 'corda', FIO[nome], 4, 0.05);
        if (heroi || cheio) TRES.forEach((k) => por(0, 'corda', doAcorde(k, heroi ? 53 : 60), 4, heroi ? 0.014 + i * 0.002 : 0.02));
        if (dupla) [1, 3].forEach((o) => por(o, 'palma', 0, 1, 0.08));
        // a caixa cresce na segunda metade do tema do herói
        if (heroi && i > 3) for (let k = 0; k < 8; k++) por(k / 2, 'caixa', 0, 1, 0.02 + ((i - 4) * 8 + k) * 0.0028);
        if (cheio) {
          [0, 2].forEach((o) => por(o, 'bumbo', 0, 1, 0.3));
          por(2.5, 'bumbo', 0, 1, 0.16);
          [1, 3].forEach((o) => {
            por(o, 'palma', 0, 1, todos ? 0.16 : 0.1);
            por(o, 'caixa', 0, 1, 0.1);
          });
          for (let k = 0; k < 8; k++) por(k / 2, 'ganza', 0, 1, k % 2 ? 0.03 : 0.018);
          if (i === 0) por(0, 'prato', 0, 3, 0.08);
          if (ultimo) [2.5, 3, 3.5].forEach((o, k) => por(o, 'caixa', 0, 1, 0.08 + k * 0.03));
        }
        t += 4;
      });
    });
    eventos.sort((a, b) => a.tempo - b.tempo);
    return { eventos, total: t };
  }

  // Os instrumentos: devolve tocar(evento, quando, segundosPorTempo)
  function criarInstrumentos(ac, destino, ondas, chiado) {
    // o eco curto da rua, entre os prédios
    const ECO = 1.6; // segundos
    const mesa = ac.createGain();
    const limite = ac.createDynamicsCompressor();
    const molhado = ac.createGain();
    const eco = ac.createConvolver();
    const rastro = ac.createBuffer(2, Math.floor(ac.sampleRate * ECO), ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const b = rastro.getChannelData(c);
      let y = 0;
      for (let i = 0; i < b.length; i++) {
        y += 0.4 * (Math.random() * 2 - 1 - y);
        b[i] = y * Math.exp((-6 * i) / b.length);
      }
    }
    eco.buffer = rastro;
    mesa.gain.value = 1.3;
    molhado.gain.value = 0.3;
    limite.threshold.value = -10;
    limite.ratio.value = 8;
    mesa.connect(limite);
    mesa.connect(molhado);
    molhado.connect(eco);
    eco.connect(limite);
    limite.connect(destino);

    // opcoes: de e em (a nota que escorrega até a altura certa), vib (vibrato) e cai (som que morre)
    function osc(q, freq, dur, volume, tipo, corte, ataque, solta, opcoes = {}) {
      const o = ac.createOscillator();
      const env = ac.createGain();
      const filtro = ac.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.value = corte;
      o.type = tipo;
      o.frequency.setValueAtTime(freq * (opcoes.de || 1), q);
      if (opcoes.de) o.frequency.exponentialRampToValueAtTime(freq, q + (opcoes.em || 0.06));
      if (opcoes.vib && dur > 0.35) {
        const lfo = ac.createOscillator();
        const quanto = ac.createGain();
        lfo.frequency.value = 5.3;
        quanto.gain.setValueAtTime(0, q + 0.15);
        quanto.gain.linearRampToValueAtTime(opcoes.vib, q + 0.45);
        lfo.connect(quanto);
        quanto.connect(o.detune);
        lfo.start(q);
        lfo.stop(q + dur + solta);
      }
      env.gain.setValueAtTime(0, q);
      env.gain.linearRampToValueAtTime(volume, q + Math.min(ataque, dur / 2));
      if (opcoes.cai) {
        env.gain.exponentialRampToValueAtTime(0.0001, q + dur);
      } else {
        env.gain.linearRampToValueAtTime(volume * 0.8, q + dur);
        env.gain.linearRampToValueAtTime(0, q + dur + solta);
      }
      o.connect(filtro);
      filtro.connect(env);
      env.connect(mesa);
      o.start(q);
      o.stop(q + dur + solta + 0.02);
    }

    function sopro(q, dur, volume, tipoFiltro, freq) {
      const src = ac.createBufferSource();
      const filtro = ac.createBiquadFilter();
      const env = ac.createGain();
      src.buffer = chiado;
      src.loop = true;
      filtro.type = tipoFiltro;
      filtro.frequency.value = freq;
      env.gain.setValueAtTime(volume, q);
      env.gain.exponentialRampToValueAtTime(0.0001, q + dur);
      src.connect(filtro);
      filtro.connect(env);
      env.connect(mesa);
      src.start(q, Math.random() * chiado.duration * 0.9);
      src.stop(q + dur + 0.02);
    }

    const passo = (corte) => (q, f, d, v) => {
      sopro(q, 0.05, v, 'lowpass', corte);
      sopro(q + 0.05, 0.04, v * 0.25, 'bandpass', 1800);
    };
    const INSTRUMENTOS = {
      assobio: (q, f, d, v) => {
        osc(q, f, d, v, 'sine', 9000, 0.04, 0.07, { de: 0.94, em: 0.07, vib: 26 });
        sopro(q, 0.07, v * 0.25, 'bandpass', f);
      },
      piano: (q, f, d, v) => {
        const dura = Math.max(0.6, d * 1.3);
        osc(q, f, dura, v, 'triangle', 3000, 0.004, 0, { cai: true });
        osc(q, f * 2.002, dura * 0.5, v * 0.35, 'sine', 6000, 0.003, 0, { cai: true });
        osc(q, f * 4.01, 0.12, v * 0.15, 'sine', 9000, 0.002, 0, { cai: true });
      },
      trompa: (q, f, d, v) => {
        osc(q, f, d, v, 'triangle', 1500, 0.05, 0.12, { vib: 7 });
        osc(q, f, d, v * 0.5, 'sawtooth', 1300, 0.06, 0.12, { vib: 7 });
      },
      metal: (q, f, d, v) => {
        osc(q, f, d, v * 0.5, 'square', 2800, 0.02, 0.06, { vib: 9 });
        osc(q, f * 1.003, d, v * 0.7, 'sawtooth', 2800, 0.03, 0.06, { vib: 9 });
      },
      coro: (q, f, d, v) => [0.994, 1.006].forEach((k) => osc(q, f * k, d, v * 0.7, 'sawtooth', 1400, 0.08, 0.12, { vib: 14 })),
      corda: (q, f, d, v) => [0.996, 1.004].forEach((k) => osc(q, f * k, d, v, 'sawtooth', 1800, 0.25, 0.3)),
      baixo: (q, f, d, v) => {
        osc(q, f, d, v, 'triangle', 800, 0.008, 0.06);
        osc(q, f * 2, 0.15, v * 0.25, 'triangle', 1500, 0.004, 0, { cai: true });
      },
      sino: (q, f, d, v) => {
        osc(q, f, 1, v, 'sine', 9000, 0.003, 0, { cai: true });
        osc(q, f * 2.76, 0.2, v * 0.3, 'sine', 12000, 0.002, 0, { cai: true });
      },
      passoEsquerdo: passo(650),
      passoDireito: passo(900),
      palma: (q, f, d, v) => [0, 0.011, 0.024].forEach((o, k) => sopro(q + o, k === 2 ? 0.1 : 0.02, v, 'bandpass', 1500)),
      bumbo: (q, f, d, v) => osc(q, 50, 0.24, v, 'sine', 8000, 0.003, 0, { de: 2.4, cai: true }),
      caixa: (q, f, d, v) => sopro(q, 0.13, v, 'highpass', 1500),
      ganza: (q, f, d, v) => sopro(q, 0.05, v, 'highpass', 6500),
      prato: (q, f, d, v) => sopro(q, d, v, 'highpass', 5000),
    };
    return (e, quando, segundos) => {
      INSTRUMENTOS[e.canal](quando, 440 * 2 ** ((e.nota - 69) / 12), e.dur * segundos, e.volume);
    };
  }

  return { compor, criarInstrumentos };
}());

// O estilo 'epico' da trilha (ver engine/systems/trilha.js): tambores de guerra, trompas, coro
// grave e cordas, em compassos de 12 tercinas, arranjados a partir da melodia e dos acordes.

const TrilhaEpica = (function () {
  const NOTAS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  // o primeiro som de cada acorde é a fundamental
  const ACORDES = {
    Bm: [11, 2, 6], G: [7, 11, 2], D: [2, 6, 9], A: [9, 1, 4], Em: [4, 7, 11], 'F#': [6, 10, 1],
  };
  // "F#4", "D5" -> número da nota (C4 = 60)
  function numeroDaNota(nome) {
    return NOTAS[nome[0]] + (nome[1] === '#' ? 1 : 0) + 12 * (Number(nome.slice(-1)) + 1);
  }

  function compor(musica) {
    const eventos = [];
    let t = 0;
    musica.secoes.forEach(({ modo, acordes, melodia }) => {
      const lista = acordes.split(' ');
      const compassos = melodia.split('|');
      const abertura = modo === 'tambores';
      const tema = modo === 'tema';
      const avanco = modo === 'avanco';
      const auge = modo === 'muralha';
      const calmo = modo === 'folego';
      lista.forEach((nome, i) => {
        const acorde = ACORDES[nome];
        const ultimo = i === lista.length - 1;
        const por = (o, canal, nota, dur, volume) => eventos.push({ tempo: t + o, canal, nota, dur, volume });
        // a k-ésima nota do acorde, subindo a partir da nota "piso"
        const doAcorde = (k, piso) => {
          const n = acorde.length;
          return piso + ((((acorde[k % n] - piso) % 12) + 12) % 12) + 12 * Math.floor(k / n);
        };

        // a melodia: trompas em oitavas; do avanço em diante, o coro; no auge, os violinos
        const partes = compassos[i].split(' ').filter(Boolean);
        let x = 0;
        for (let j = 0; j < partes.length; j += 2) {
          const dur = Number(partes[j + 1]);
          if (partes[j] !== 'r') {
            const nota = numeroDaNota(partes[j]);
            const grave = nota < 72 && !avanco && !auge;
            por(x, 'trompa', nota, dur * 0.95, grave ? 0.13 : 0.1);
            por(x, 'trompa', nota - 12, dur * 0.95, 0.08);
            if (avanco || auge || calmo) por(x, 'coro', nota, dur, auge ? 0.07 : 0.045);
            if (auge) por(x, 'violino', nota, dur, 0.035);
          }
          x += dur;
        }

        // as cordas marcando as tercinas, o baixo e o coro de fundo
        const crescendo = abertura ? 0.6 + i * 0.15 : 1;
        for (let k = 0; k < 12; k++) {
          const forte = [0, 3, 5, 6, 9, 10].includes(k);
          if (!calmo || k % 3 === 0) {
            por(k, 'arco', doAcorde([0, 0, 1, 0, 0, 2][k % 6], auge ? 54 : 42), 0.8, (forte ? 0.075 : 0.035) * crescendo);
          }
        }
        por(0, 'baixo', doAcorde(0, 30), 11, 0.15);
        [0, 1, 2].forEach((k) => por(0, 'coro', doAcorde(k, 50), 12, auge ? 0.035 : 0.022));

        // os tambores de guerra, o ferro e o prato
        const toques = calmo ? [[0, 0.3], [9, 0.15]]
          : auge ? [[0, 0.42], [3, 0.2], [5, 0.2], [6, 0.36], [9, 0.24], [10, 0.2], [11, 0.24]]
            : [[0, 0.4], [5, 0.2], [6, 0.32], [10, 0.18], [11, 0.22]];
        toques.forEach(([o, v]) => por(o, 'taiko', 0, 1, v));
        if (ultimo) [6, 7, 8, 9, 10, 11].forEach((o, k) => por(o, 'taiko', 0, 1, 0.12 + k * 0.04));
        if (!calmo && i % 2) por(6, 'ferro', 0, 1, 0.05);
        if (i === 0) por(0, 'prato', 0, 9, tema || avanco || auge || calmo ? 0.1 : 0.05);
        t += 12;
      });
    });
    eventos.sort((a, b) => a.tempo - b.tempo);
    return { eventos, total: t };
  }

  // Os instrumentos: devolve tocar(evento, quando, segundosPorTempo)
  function criarInstrumentos(ac, destino, ondas, chiado) {
    function osc(q, freq, dur, volume, tipo, corte, ataque, freqFinal) {
      const o = ac.createOscillator();
      const env = ac.createGain();
      const filtro = ac.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.value = corte;
      o.type = tipo;
      o.frequency.setValueAtTime(freq, q);
      if (freqFinal) o.frequency.exponentialRampToValueAtTime(freqFinal, q + 0.1);
      env.gain.setValueAtTime(0, q);
      env.gain.linearRampToValueAtTime(volume, q + Math.min(ataque, dur / 2));
      env.gain.linearRampToValueAtTime(freqFinal ? 0 : volume * 0.75, q + dur);
      env.gain.linearRampToValueAtTime(0, q + dur + 0.08);
      o.connect(filtro);
      filtro.connect(env);
      env.connect(destino);
      o.start(q);
      o.stop(q + dur + 0.1);
    }

    function ruido(q, dur, volume, tipo, freq) {
      const src = ac.createBufferSource();
      const filtro = ac.createBiquadFilter();
      const env = ac.createGain();
      src.buffer = chiado;
      src.loop = true;
      filtro.type = tipo;
      filtro.frequency.value = freq;
      env.gain.setValueAtTime(volume, q);
      env.gain.exponentialRampToValueAtTime(0.0001, q + dur);
      src.connect(filtro);
      filtro.connect(env);
      env.connect(destino);
      src.start(q, Math.random() * chiado.duration * 0.9);
      src.stop(q + dur + 0.02);
    }

    const INSTRUMENTOS = {
      trompa: (q, f, d, v) => {
        osc(q, f, d, v, 'triangle', 1400, 0.06);
        osc(q, f * 1.003, d, v * 0.6, 'sawtooth', 1300, 0.08);
      },
      coro: (q, f, d, v) => [0.993, 1, 1.007].forEach((k) => osc(q, f * k, d, v * 0.6, 'sawtooth', 850, 0.18)),
      violino: (q, f, d, v) => [0.997, 1.003].forEach((k) => osc(q, f * k, d, v, 'sawtooth', 3000, 0.1)),
      arco: (q, f, d, v) => osc(q, f, d, v, 'sawtooth', 1500, 0.01),
      baixo: (q, f, d, v) => {
        osc(q, f, d, v, 'triangle', 700, 0.03);
        osc(q, f, d, v * 0.5, 'sawtooth', 400, 0.03);
      },
      taiko: (q, f, d, v) => {
        osc(q, 105, 0.38, v, 'sine', 8000, 0.004, 46);
        ruido(q, 0.09, v * 0.6, 'lowpass', 700);
      },
      ferro: (q, f, d, v) => [740, 1187, 1963].forEach((h, k) => {
        osc(q, h, 0.5 - k * 0.12, v / (k + 1), 'triangle', 8000, 0.002, h * 0.999);
      }),
      prato: (q, f, d, v) => ruido(q, d, v, 'highpass', 5000),
    };
    return (e, quando, segundos) => {
      INSTRUMENTOS[e.canal](quando, 440 * 2 ** ((e.nota - 69) / 12), e.dur * segundos, e.volume);
    };
  }

  return { compor, criarInstrumentos };
}());

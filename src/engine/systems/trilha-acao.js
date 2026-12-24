// O estilo 'acao' da trilha (ver engine/systems/trilha.js): tema de ação em 8 bits, em compasso
// de 4 tempos. Trompete e trompas na melodia, baixo em galope, arpejos, cordas, golpes de
// metais, tambores, caixa e pratos, arranjados a partir da melodia e dos acordes.

const TrilhaAcao = (function () {
  const NOTAS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  // o primeiro som de cada acorde é a fundamental
  const ACORDES = {
    Em: [4, 7, 11], C: [0, 4, 7], D: [2, 6, 9], G: [7, 11, 2], Am: [9, 0, 4], F: [5, 9, 0], B7: [11, 3, 6, 9],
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
      const alerta = modo === 'alerta';
      const perigo = modo === 'perigo';
      const heroi = modo === 'coragem';
      const corrida = modo === 'corrida';
      lista.forEach((nome, i) => {
        const acorde = ACORDES[nome];
        const ultimo = i === lista.length - 1;
        const por = (o, canal, nota, dur, volume) => eventos.push({ tempo: t + o, canal, nota, dur, volume });
        // a k-ésima nota do acorde, subindo a partir da nota "piso"
        const doAcorde = (k, piso) => {
          const n = acorde.length;
          return piso + ((((acorde[k % n] - piso) % 12) + 12) % 12) + 12 * Math.floor(k / n);
        };

        // a melodia (no alerta, só as trompas)
        const partes = compassos[i].split(' ').filter(Boolean);
        let x = 0;
        for (let j = 0; j < partes.length; j += 2) {
          const dur = Number(partes[j + 1]);
          if (partes[j] !== 'r') {
            const nota = numeroDaNota(partes[j]);
            let segunda = nota - 3; // a nota do acorde logo abaixo da melodia
            while (!acorde.includes(segunda % 12)) segunda--;
            if (!alerta) {
              por(x, 'trompete', nota, dur * 0.85, perigo ? 0.08 : 0.1);
              por(x, 'segunda', segunda, dur * 0.85, 0.035);
            }
            por(x, 'trompa', nota - 12, dur * 0.9, heroi ? 0.08 : 0.06);
          }
          x += dur;
        }

        // o baixo em galope, o arpejo e o chimbau, em semicolcheias
        const grave = doAcorde(0, 33);
        for (let k = 0; k < 16; k++) {
          const o = k / 4;
          const forte = [0, 3, 6, 10, 12].includes(k);
          if (k % 2 === 0 || forte) {
            const salto = k === 6 || k === 14 ? 12 : k === 10 ? 7 : 0;
            por(o, 'baixo', grave + salto, 0.22, forte ? 0.17 : 0.1);
          }
          if (!heroi) {
            const volume = corrida ? 0.035 : alerta ? 0.014 + i * 0.005 : 0.018;
            por(o, 'arpejo', doAcorde([0, 1, 2, 1][k % 4] + (corrida && k > 7 ? 3 : 0), 64), 0.2, volume);
          }
          por(o, 'prato', 0, 0.05, k % 4 === 2 ? 0.035 : 0.014);
        }
        // na parte da coragem, o arpejo largo, as cordas mais fortes
        if (heroi) [0, 1, 2, 3, 4, 3, 2, 1].forEach((k, j) => por(j / 2, 'arpejo', doAcorde(k, 69), 0.4, 0.028));
        [0, 1, 2].forEach((k) => por(0, 'cordas', doAcorde(k, 52), 4, heroi ? 0.03 : 0.018));
        // os golpes secos de metais, no perigo e na corrida
        if (perigo || corrida) {
          [0, 0.75, 1.5, 2.5].forEach((o) => [0, 1, 2].forEach((k) => por(o, 'corte', doAcorde(k, 57), 0.2, 0.032)));
        }

        // a percussão
        const tambores = perigo ? [0, 0.75, 1.5, 2.5, 3] : heroi ? [0, 1.5, 2, 3.5] : [0, 1.5, 2.5];
        tambores.forEach((o) => por(o, 'tambor', 0, 1, 0.32));
        if (alerta) {
          // o rufo que cresce e abre a ação
          if (ultimo) for (let k = 0; k < 16; k++) por(k / 4, 'caixa', 0, 0.1, 0.02 + k * 0.007);
        } else if (ultimo) {
          [0, 1, 1.5, 2, 2.25, 2.5, 2.75, 3, 3.25, 3.5, 3.75].forEach((o, k) => por(o, 'caixa', 0, 0.1, 0.06 + k * 0.008));
        } else {
          [1, 3].forEach((o) => por(o, 'caixa', 0, 0.1, 0.14));
          [1.75, 2.25, 3.75].forEach((o) => por(o, 'caixa', 0, 0.1, 0.035));
        }
        if (i === 0) por(0, 'prato', 0, 2.5, 0.11);
        t += 4;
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
      env.gain.linearRampToValueAtTime(freqFinal ? 0 : volume * 0.7, q + dur);
      env.gain.linearRampToValueAtTime(0, q + dur + 0.05);
      o.connect(filtro);
      filtro.connect(env);
      env.connect(destino);
      o.start(q);
      o.stop(q + dur + 0.07);
    }

    function ruido(q, dur, volume, freq) {
      const src = ac.createBufferSource();
      const filtro = ac.createBiquadFilter();
      const env = ac.createGain();
      src.buffer = chiado;
      src.loop = true;
      filtro.type = 'highpass';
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
      trompete: (q, f, d, v) => {
        osc(q, f, d, v * 0.6, 'square', 3200, 0.012);
        osc(q, f * 1.003, d, v * 0.6, 'sawtooth', 3200, 0.02);
      },
      trompa: (q, f, d, v) => {
        osc(q, f, d, v, 'triangle', 1500, 0.03);
        osc(q, f, d, v * 0.6, 'sawtooth', 1500, 0.04);
      },
      segunda: (q, f, d, v) => osc(q, f, d, v, 'square', 3000, 0.015),
      cordas: (q, f, d, v) => {
        osc(q, f * 0.996, d, v, 'sawtooth', 1100, 0.25);
        osc(q, f * 1.004, d, v, 'sawtooth', 1100, 0.25);
      },
      corte: (q, f, d, v) => osc(q, f, d, v, 'sawtooth', 2400, 0.008),
      arpejo: (q, f, d, v) => osc(q, f, d, v, 'square', 4500, 0.006),
      baixo: (q, f, d, v) => {
        osc(q, f, d, v, 'triangle', 900, 0.008);
        osc(q, f, d, v * 0.5, 'sawtooth', 900, 0.008);
      },
      tambor: (q, f, d, v) => osc(q, 130, 0.22, v, 'sine', 8000, 0.004, 48),
      caixa: (q, f, d, v) => {
        ruido(q, 0.1, v, 1700);
        osc(q, 200, 0.05, v * 0.5, 'triangle', 8000, 0.003);
      },
      prato: (q, f, d, v) => ruido(q, Math.max(0.04, d), v, 6000),
    };
    return (e, quando, segundos) => {
      INSTRUMENTOS[e.canal](quando, 440 * 2 ** ((e.nota - 69) / 12), e.dur * segundos, e.volume);
    };
  }

  return { compor, criarInstrumentos };
}());

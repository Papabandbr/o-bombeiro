// O estilo 'espiao' da trilha (ver engine/systems/trilha.js): filme de espião com cyberpunk, em
// compasso de 4 tempos e com balanço. Guitarra, sintetizadores de neon, baixo, vibrafone, golpes
// de metais, estalo de dedos e bateria, arranjados a partir da melodia e dos acordes.

const TrilhaEspiao = (function () {
  const NOTAS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  // o primeiro som de cada acorde é a fundamental
  const ACORDES = {
    Am: [9, 0, 4, 7], F: [5, 9, 0, 4], Dm: [2, 5, 9, 0], E7: [4, 8, 11, 2], Bb: [10, 2, 5, 9],
  };
  // "Bb3", "D#4" -> número da nota (C4 = 60)
  function numeroDaNota(nome) {
    const acidente = nome[1] === '#' ? 1 : nome[1] === 'b' ? -1 : 0;
    return NOTAS[nome[0]] + acidente + 12 * (Number(nome.slice(-1)) + 1);
  }
  // o balanço: o contratempo atrasa mais que as semicolcheias
  const atrasoDoBalanco = (o) => (o % 1 === 0.5 ? 0.09 : o % 0.5 ? 0.04 : 0);

  function compor(musica) {
    const eventos = [];
    let t = 0;
    musica.secoes.forEach(({ modo, acordes, melodia }) => {
      const lista = acordes.split(' ');
      const compassos = melodia.split('|');
      const espreita = modo === 'espreita';
      const rede = modo === 'rede';
      const pe = modo === 'pontaDosPes';
      const fuga = modo === 'fuga';
      const agitado = rede || fuga;
      lista.forEach((nome, i) => {
        const acorde = ACORDES[nome];
        const ultimo = i === lista.length - 1;
        const por = (o, canal, nota, dur, volume) => {
          eventos.push({ tempo: t + o + atrasoDoBalanco(o), canal, nota, dur, volume });
        };
        // a k-ésima nota do acorde, subindo a partir da nota "piso"
        const doAcorde = (k, piso) => {
          const n = acorde.length;
          return piso + ((((acorde[k % n] - piso) % 12) + 12) % 12) + 12 * Math.floor(k / n);
        };

        // a melodia: guitarra; na rede, neon; na ponta dos pés, cordas beliscadas
        const partes = compassos[i].split(' ').filter(Boolean);
        let x = 0;
        for (let j = 0; j < partes.length; j += 2) {
          const dur = Number(partes[j + 1]);
          if (partes[j] !== 'r') {
            const nota = numeroDaNota(partes[j]);
            if (rede) {
              por(x, 'neon', nota, dur * 0.92, 0.085);
              por(x, 'neon', nota - 12, dur * 0.92, 0.035);
            } else if (pe) {
              por(x, 'belisco', nota, 0.3, 0.17);
              por(x, 'vibra', nota + 12, 1, 0.05);
            } else {
              por(x, 'guitarra', nota, dur, 0.17);
              if (fuga) {
                por(x, 'guitarra', nota - 12, dur, 0.12);
                por(x, 'neon', nota, dur * 0.8, 0.035);
              }
            }
          }
          x += dur;
        }

        // o baixo
        const grave = doAcorde(0, 33);
        if (pe) {
          [[0, 0], [1, 7], [2, 12], [3, 7]].forEach(([o, s]) => por(o, 'baixo', grave + s, 0.3, 0.15));
        } else if (agitado) {
          [0, 0, 12, 0, 0, 12, 7, 10].forEach((s, k) => por(k / 2, 'baixo', grave + s, 0.36, k % 2 ? 0.15 : 0.12));
        } else {
          [[0, 0, 0.9], [1.5, 0, 0.3], [2, 7, 0.4], [2.5, 10, 0.4], [3, 12, 0.4], [3.5, 7, 0.3]]
            .forEach(([o, s, d]) => por(o, 'baixo', grave + s, d, 0.17));
        }

        // os enfeites: o arpejo e a nuvem da rede, o vibrafone e os golpes da fuga
        if (rede) {
          for (let k = 0; k < 16; k++) {
            por(k / 4, 'arpejo', doAcorde([0, 2, 1, 3, 4, 2, 3, 1][k % 8], 69), 0.2, k % 4 ? 0.018 : 0.028);
          }
          [0, 1, 2, 3].forEach((k) => por(0, 'nuvem', doAcorde(k, 52), 4, 0.016));
        }
        if (!rede && !pe && i % 2 === 0) {
          [[1.5, 1], [2, 3], [2.75, 4]].forEach(([o, k]) => por(o, 'vibra', doAcorde(k, 69), 1, 0.05));
        }
        if (fuga) [0.5, 2.5].forEach((o) => [0, 1, 2, 3].forEach((k) => por(o, 'corte', doAcorde(k, 57), 0.18, 0.035)));

        // a percussão: o estalo de dedos sempre; na ponta dos pés, só ele
        [1, 3].forEach((o) => por(o, 'estalo', 0, 0.1, agitado ? 0.1 : 0.16));
        if (!pe) {
          (agitado ? [0, 1, 2, 3] : [0, 2.5]).forEach((o) => por(o, 'bumbo', 0, 1, 0.3));
          if (!espreita) {
            for (let k = 0; k < 8; k++) por(k / 2, 'prato', 0, k % 2 && agitado ? 0.15 : 0.05, k % 2 ? 0.04 : 0.022);
          }
          if (agitado) [1, 3].forEach((o) => por(o, 'caixa', 0, 0.1, 0.13));
        }
        if (ultimo && !fuga) [3, 3.25, 3.5, 3.75].forEach((o, k) => por(o, 'caixa', 0, 0.1, 0.05 + k * 0.025));
        if (i === 0 && !espreita && !pe) por(0, 'prato', 0, 2, 0.09);
        t += 4;
      });
    });
    eventos.sort((a, b) => a.tempo - b.tempo);
    return { eventos, total: t };
  }

  // Os instrumentos: devolve tocar(evento, quando, segundosPorTempo)
  function criarInstrumentos(ac, destino, ondas, chiado) {
    // o eco da guitarra e dos sintetizadores, a três quartos de tempo
    const mesa = ac.createGain();
    const eco = ac.createGain();
    const atraso = ac.createDelay(1);
    const repete = ac.createGain();
    mesa.gain.value = 1.3;
    eco.gain.value = 0.3;
    repete.gain.value = 0.35;
    mesa.connect(destino);
    eco.connect(atraso);
    atraso.connect(repete);
    repete.connect(atraso);
    atraso.connect(mesa);

    // opcoes: q e fecha (o filtro que fecha), de e em (a nota que escorrega), cai (som que
    // morre, como corda beliscada) e eco
    function osc(q, freq, dur, volume, tipo, corte, ataque, opcoes = {}) {
      const o = ac.createOscillator();
      const env = ac.createGain();
      const filtro = ac.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.Q.value = opcoes.q || 0.7;
      filtro.frequency.setValueAtTime(corte, q);
      if (opcoes.fecha) filtro.frequency.exponentialRampToValueAtTime(opcoes.fecha, q + Math.min(0.25, dur));
      o.type = tipo;
      o.frequency.setValueAtTime(freq * (opcoes.de || 1), q);
      if (opcoes.de) o.frequency.exponentialRampToValueAtTime(freq, q + (opcoes.em || 0.1));
      env.gain.setValueAtTime(0, q);
      env.gain.linearRampToValueAtTime(volume, q + Math.min(ataque, dur / 2));
      if (opcoes.cai) env.gain.exponentialRampToValueAtTime(0.0002, q + dur);
      else env.gain.linearRampToValueAtTime(volume * 0.7, q + dur);
      env.gain.linearRampToValueAtTime(0, q + dur + 0.05);
      o.connect(filtro);
      filtro.connect(env);
      env.connect(mesa);
      if (opcoes.eco) env.connect(eco);
      o.start(q);
      o.stop(q + dur + 0.07);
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
      env.connect(mesa);
      src.start(q, Math.random() * chiado.duration * 0.9);
      src.stop(q + dur + 0.02);
    }

    const INSTRUMENTOS = {
      guitarra: (q, f, d, v) => {
        osc(q, f, Math.max(0.7, d), v, 'sawtooth', 3800, 0.003, { cai: true, fecha: 900, de: 0.985, em: 0.05, eco: true });
        osc(q, f * 2, 0.3, v * 0.3, 'triangle', 6000, 0.003, { cai: true });
      },
      neon: (q, f, d, v) => [0.995, 1.005].forEach((k) => {
        osc(q, f * k, d, v * 0.7, 'sawtooth', 3400, 0.02, { de: 0.96, em: 0.06, eco: true });
      }),
      nuvem: (q, f, d, v) => [0.994, 1.006].forEach((k) => osc(q, f * k, d, v, 'sawtooth', 1000, 0.4)),
      corte: (q, f, d, v) => osc(q, f, d, v, 'sawtooth', 2800, 0.006),
      arpejo: (q, f, d, v) => osc(q, f, d, v, 'square', 3500, 0.004, { cai: true, eco: true }),
      belisco: (q, f, d, v) => osc(q, f, d, v, 'triangle', 5000, 0.003, { cai: true, eco: true }),
      vibra: (q, f, d, v) => {
        osc(q, f, 1.1, v, 'sine', 8000, 0.004, { cai: true, eco: true });
        osc(q, f * 4, 0.25, v * 0.25, 'sine', 9000, 0.002, { cai: true });
      },
      baixo: (q, f, d, v) => {
        osc(q, f, d, v, 'sawtooth', 1400, 0.005, { q: 6, fecha: 260 });
        osc(q, f, d, v * 0.7, 'triangle', 700, 0.005);
      },
      bumbo: (q, f, d, v) => osc(q, 46, 0.22, v, 'sine', 8000, 0.003, { de: 3, em: 0.07, cai: true }),
      estalo: (q, f, d, v) => {
        ruido(q, 0.06, v, 'bandpass', 2100);
        osc(q, 1500, 0.03, v * 0.3, 'triangle', 6000, 0.001, { cai: true });
      },
      caixa: (q, f, d, v) => ruido(q, 0.13, v, 'highpass', 1500),
      prato: (q, f, d, v) => ruido(q, Math.max(0.04, d), v, 'highpass', 7000),
    };
    return (e, quando, segundos) => {
      atraso.delayTime.value = segundos * 0.75;
      INSTRUMENTOS[e.canal](quando, 440 * 2 ** ((e.nota - 69) / 12), e.dur * segundos, e.volume);
    };
  }

  return { compor, criarInstrumentos };
}());

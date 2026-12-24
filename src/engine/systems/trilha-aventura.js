// O estilo 'aventura' da trilha (ver engine/systems/trilha.js): uma pequena orquestra de
// videogame. Trompete e trompa levam o tema; cordas, arpejo, sinos, baixo e bateria mudam de
// desenho conforme o modo da seção (suspense, coragem, respiro, alegria e final).

const TrilhaAventura = (function () {
  const NOTAS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  // o primeiro som de cada acorde é a fundamental
  const ACORDES = {
    C: [0, 4, 7], D: [2, 6, 9], Dm: [2, 5, 9], F: [5, 9, 0], 'F#m': [6, 9, 1], G: [7, 11, 2], Gm: [7, 10, 2],
    A: [9, 1, 4], A7: [9, 1, 4, 7], Bb: [10, 2, 5], Bm: [11, 2, 6],
  };
  // "Bb3", "C#4", "D4" -> número da nota (C4 = 60)
  function numeroDaNota(nome) {
    const acidente = { b: -1, '#': 1 }[nome[1]] || 0;
    return NOTAS[nome[0]] + acidente + 12 * (Number(nome.slice(-1)) + 1);
  }

  const COLCHEIAS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5];
  // [quando, volume] da caixa
  const CAIXA_GALOPE = [
    [0, 0.05], [0.5, 0.03], [0.75, 0.03], [1, 0.08], [1.5, 0.03], [1.75, 0.03],
    [2, 0.05], [2.5, 0.03], [2.75, 0.03], [3, 0.08], [3.5, 0.04], [3.75, 0.05],
  ];

  function compor(musica) {
    const eventos = [];
    let t = 0;
    const por = (o, canal, nota, dur, volume) => eventos.push({ tempo: t + o, canal, nota, dur, volume });
    // o rufo da caixa, em semicolcheias, crescendo
    const rufo = (batidas, volume, cresce) => {
      for (let k = 0; k < batidas; k++) por(k * 0.25, 'caixa', 0, 0.1, volume + k * cresce);
    };

    musica.secoes.forEach(({ modo, acordes, melodia }) => {
      const lista = acordes.split(' ');
      const compassos = melodia.split('|');
      lista.forEach((nome, i) => {
        const acorde = ACORDES[nome];
        // a k-ésima nota do acorde, subindo a partir da nota "piso"
        const doAcorde = (k, piso) => {
          const n = acorde.length;
          return piso + ((((acorde[k % n] - piso) % 12) + 12) % 12) + 12 * Math.floor(k / n);
        };
        const grave = doAcorde(0, 33);
        const cordas = (volume) => [0, 1, 2].forEach((k) => por(0, 'cordas', doAcorde(k, 52), 4, volume));

        // a melodia, com quem a dobra em cada seção
        const partes = compassos[i].split(' ').filter(Boolean);
        let x = 0;
        for (let j = 0; j < partes.length; j += 2) {
          const dur = Number(partes[j + 1]);
          if (partes[j] !== 'r') {
            const nota = numeroDaNota(partes[j]);
            const som = dur * (dur >= 1 ? 0.92 : 0.8);
            if (modo === 'suspense') {
              por(x, 'trompa', nota, som, 0.075 + i * 0.004);
            } else if (modo === 'respiro') {
              por(x, i ? 'trompete' : 'trompa', nota, som, 0.06 + x * 0.012);
            } else {
              const maior = modo !== 'coragem';
              por(x, 'trompete', nota, som, maior ? 0.1 : 0.09);
              por(x, 'trompa', nota - 12, som, 0.06);
              let segunda = nota - 3; // a nota do acorde logo abaixo da melodia
              while (!acorde.includes(segunda % 12)) segunda--;
              por(x, 'segunda', segunda, som, 0.035);
              if (maior) por(x, 'sino', nota + 12, 1, 0.035);
            }
          }
          x += dur;
        }

        if (modo === 'suspense') {
          // a espreita: cordas beliscadas, um tique-taque e o coração, crescendo aos poucos
          [0, 0, 7, 0, 12, 0, 7, 0].forEach((o, k) => por(k * 0.5, 'belisco', grave + o, 0.3, (k ? 0.1 : 0.14) + i * 0.005));
          cordas(0.014 + i * 0.003);
          COLCHEIAS.forEach((o, k) => por(o, 'prato', 0, 0.05, (k % 2 ? 0.012 : 0.02) + i * 0.002));
          por(0, 'tambor', 0, 1, 0.2 + i * 0.015);
          if (i > 3) por(2.5, 'tambor', 0, 1, 0.13 + i * 0.01);
          if (i % 2 === 0) [[1, 2], [1.5, 4], [2.5, 3]].forEach(([o, k]) => por(o, 'sino', doAcorde(k, 72), 1, 0.035));
          if (i === lista.length - 1) rufo(16, 0.015, 0.005);
        } else if (modo === 'coragem') {
          [0, 0, 12, 0, 7, 0, 12, 7].forEach((o, k) => por(k * 0.5, 'baixo', grave + o, 0.4, k % 4 ? 0.12 : 0.16));
          cordas(0.024);
          COLCHEIAS.forEach((o, k) => { if (k % 4) por(o, 'corte', doAcorde(k % 3, 62), 0.22, 0.03); });
          [0, 2].forEach((o) => por(o, 'tambor', 0, 1, 0.3));
          CAIXA_GALOPE.forEach(([o, v]) => por(o, 'caixa', 0, 0.1, v));
          if (i === 0) por(0, 'prato', 0, 1.6, 0.09);
        } else if (modo === 'respiro' && i === 0) {
          cordas(0.022);
          por(0, 'baixo', grave, 3.5, 0.12);
          [[0, 0.26], [0.5, 0.14], [2, 0.2], [2.5, 0.11]].forEach(([o, v]) => por(o, 'tambor', 0, 1, v));
        } else if (modo === 'respiro') {
          rufo(10, 0.02, 0.007);
        } else if (modo === 'alegria') {
          [0, 7, 12, 7].forEach((o, k) => por(k, 'baixo', grave + o, 0.55, k % 2 ? 0.13 : 0.17));
          por(3.5, 'baixo', grave + 7, 0.35, 0.11);
          cordas(0.02);
          [0.5, 1.5, 2.5, 3.5].forEach((o) => [0, 1, 2].forEach((k) => por(o, 'corte', doAcorde(k, 59), 0.22, 0.018)));
          [0, 1, 2, 3, 4, 3, 2, 1].forEach((k, j) => por(j * 0.5, 'arpejo', doAcorde(k, 69), 0.38, 0.022));
          [0, 2, 2.5].forEach((o) => por(o, 'tambor', 0, 1, 0.3));
          [1, 3].forEach((o) => por(o, 'caixa', 0, 0.15, 0.12));
          COLCHEIAS.forEach((o, k) => por(o, 'prato', 0, 0.05, k % 2 ? 0.03 : 0.018));
          if (i % 8 === 0) por(0, 'prato', 0, 1.8, 0.11);
          if (i % 4 === 3) [2, 2.5, 3, 3.25, 3.5, 3.75].forEach((o, k) => por(o, 'caixa', 0, 0.1, 0.05 + k * 0.012));
          if (i % 8 === 7) for (let k = 0; k < 6; k++) por(1 + k * 0.5, 'sino', doAcorde(k, 74), 1, 0.05);
        } else if (i < lista.length - 1) {
          // o final: os acordes da vitória
          cordas(0.034);
          por(0, 'baixo', grave, 3.6, 0.18);
          por(0, 'tambor', 0, 1, 0.34);
          por(2, 'tambor', 0, 1, 0.26);
          por(0, 'prato', 0, 2.2, 0.11);
          [0, 1, 2, 3, 4, 5, 4, 3].forEach((k, j) => por(j * 0.5, 'arpejo', doAcorde(k, 69), 0.38, 0.026));
          if (i === lista.length - 2) rufo(16, 0.02, 0.006);
        } else {
          // a batida seca que encerra, e três sininhos lá no alto
          [0, 1, 2].forEach((k) => por(0, 'corte', doAcorde(k, 59), 0.5, 0.05));
          por(0, 'baixo', grave, 0.6, 0.2);
          por(0, 'tambor', 0, 1, 0.36);
          por(0, 'prato', 0, 2.6, 0.1);
          [[2, 74, 0.05], [2.5, 81, 0.04], [3, 86, 0.035]].forEach(([o, nota, v]) => por(o, 'sino', nota, 1, v));
        }
        t += 4;
      });
    });
    eventos.sort((a, b) => a.tempo - b.tempo);
    return { eventos, total: t };
  }

  // Os instrumentos: devolve tocar(evento, quando, segundosPorTempo)
  function criarInstrumentos(ac, destino, ondas, chiado) {
    // o eco de uma sala grande: um rastro de chiado abafado que vai sumindo
    const ECO = 1.6; // segundos
    const mesa = ac.createGain();
    const envio = ac.createGain();
    const eco = ac.createConvolver();
    const tam = Math.floor(ac.sampleRate * ECO);
    const rastro = ac.createBuffer(2, tam, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = rastro.getChannelData(c);
      let y = 0;
      for (let i = 0; i < tam; i++) {
        y += 0.45 * (Math.random() * 2 - 1 - y);
        d[i] = y * Math.exp((-6 * i) / tam);
      }
    }
    eco.buffer = rastro;
    envio.gain.value = 0.3;
    mesa.connect(destino);
    mesa.connect(envio);
    envio.connect(eco);
    eco.connect(destino);

    function abafado(freq) {
      const f = ac.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = freq;
      f.Q.value = 0.6;
      f.connect(mesa);
      return f;
    }
    const SAIDAS = {
      trompete: abafado(3600), trompa: abafado(1500), cordas: abafado(1100),
      corte: abafado(2400), arpejo: abafado(5000), baixo: abafado(900),
    };

    // uma nota sustentada
    function voz(quando, freq, dur, volume, onda, saida, { ataque, solta = 0.05, vibrato = 0, desafino = 0 }) {
      const osc = ac.createOscillator();
      const env = ac.createGain();
      const fim = quando + dur + solta;
      const sobe = Math.min(ataque, dur * 0.5);
      if (ondas[onda]) osc.setPeriodicWave(ondas[onda]);
      else osc.type = onda;
      osc.frequency.value = freq;
      osc.detune.value = desafino;
      // o vibrato só entra nas notas longas, depois do ataque
      if (vibrato && dur > 0.4) {
        const lfo = ac.createOscillator();
        const quanto = ac.createGain();
        lfo.frequency.value = 5.4;
        quanto.gain.setValueAtTime(0, quando + 0.18);
        quanto.gain.linearRampToValueAtTime(vibrato, quando + 0.4);
        lfo.connect(quanto);
        quanto.connect(osc.detune);
        lfo.start(quando);
        lfo.stop(fim);
      }
      env.gain.setValueAtTime(0, quando);
      env.gain.linearRampToValueAtTime(volume, quando + sobe);
      env.gain.linearRampToValueAtTime(volume * 0.75, quando + Math.max(sobe + 0.01, dur * 0.8));
      env.gain.linearRampToValueAtTime(0, fim);
      osc.connect(env);
      env.connect(SAIDAS[saida]);
      osc.start(quando);
      osc.stop(fim + 0.02);
    }

    // uma nota batida, que só decai
    function batida(quando, freq, dur, volume, onda = 'sine', freqFinal = null) {
      const osc = ac.createOscillator();
      const env = ac.createGain();
      osc.type = onda;
      osc.frequency.setValueAtTime(freq, quando);
      if (freqFinal) osc.frequency.exponentialRampToValueAtTime(freqFinal, quando + 0.1);
      env.gain.setValueAtTime(0, quando);
      env.gain.linearRampToValueAtTime(volume, quando + 0.004);
      env.gain.exponentialRampToValueAtTime(0.0001, quando + dur);
      osc.connect(env);
      env.connect(mesa);
      osc.start(quando);
      osc.stop(quando + dur + 0.02);
    }

    function ruido(quando, dur, volume, freq) {
      const src = ac.createBufferSource();
      const filtro = ac.createBiquadFilter();
      const env = ac.createGain();
      src.buffer = chiado;
      src.loop = true;
      filtro.type = 'highpass';
      filtro.frequency.value = freq;
      env.gain.setValueAtTime(volume, quando);
      env.gain.exponentialRampToValueAtTime(0.0001, quando + dur);
      src.connect(filtro);
      filtro.connect(env);
      env.connect(mesa);
      src.start(quando, Math.random() * chiado.duration * 0.9);
      src.stop(quando + dur + 0.02);
    }

    const INSTRUMENTOS = {
      trompete: (q, f, d, v) => {
        voz(q, f, d, v, 'pulso25', 'trompete', { ataque: 0.012, solta: 0.06, vibrato: 12 });
        voz(q, f, d, v * 0.4, 'sawtooth', 'trompete', { ataque: 0.02, solta: 0.06, vibrato: 12, desafino: 5 });
      },
      trompa: (q, f, d, v) => {
        voz(q, f, d, v, 'triangle', 'trompa', { ataque: 0.03, solta: 0.12, vibrato: 9 });
        voz(q, f, d, v * 0.6, 'sawtooth', 'trompa', { ataque: 0.04, solta: 0.12, vibrato: 9, desafino: 4 });
      },
      segunda: (q, f, d, v) => voz(q, f, d, v, 'pulso25', 'trompete', { ataque: 0.015, solta: 0.06 }),
      cordas: (q, f, d, v) => {
        [-7, 7].forEach((desafino) => voz(q, f, d, v, 'sawtooth', 'cordas', { ataque: 0.35, solta: 0.3, desafino }));
      },
      corte: (q, f, d, v) => voz(q, f, d, v, 'sawtooth', 'corte', { ataque: 0.008, solta: 0.04 }),
      arpejo: (q, f, d, v) => voz(q, f, d, v, 'pulso12', 'arpejo', { ataque: 0.006, solta: 0.04 }),
      baixo: (q, f, d, v) => {
        voz(q, f, d, v, 'triangle', 'baixo', { ataque: 0.01, solta: 0.04 });
        voz(q, f, d, v * 0.35, 'sawtooth', 'baixo', { ataque: 0.01, solta: 0.04 });
      },
      belisco: (q, f, d, v) => {
        batida(q, f, 0.24, v, 'triangle');
        batida(q, f * 2, 0.1, v * 0.35, 'triangle');
      },
      sino: (q, f, d, v) => {
        batida(q, f, 0.9, v);
        batida(q, f * 2.76, 0.2, v * 0.3);
      },
      tambor: (q, f, d, v) => batida(q, 120, 0.28, v, 'sine', 50),
      caixa: (q, f, d, v) => {
        ruido(q, 0.09, v, 1700);
        batida(q, 200, 0.06, v * 0.6, 'triangle');
      },
      prato: (q, f, d, v, tempos) => ruido(q, Math.max(0.03, tempos * 0.6), v, 6000),
    };
    return (e, quando, segundos) => {
      INSTRUMENTOS[e.canal](quando, 440 * 2 ** ((e.nota - 69) / 12), e.dur * segundos, e.volume, e.dur);
    };
  }

  return { compor, criarInstrumentos };
}());

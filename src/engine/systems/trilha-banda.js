// O estilo 'banda' da trilha (ver engine/systems/trilha.js): uma banda militar em 8 bits, em
// compasso de 2 tempos. Trompetes, clarinetes, flautim, bombardino, trompas no contratempo,
// tuba, bumbo, caixa e pratos, arranjados a partir da melodia e dos acordes.

const TrilhaBanda = (function () {
  const NOTAS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  // o primeiro som de cada acorde é a fundamental
  const ACORDES = {
    Cm: [0, 3, 7], C7: [0, 4, 7, 10], Db: [1, 5, 8], Eb: [3, 7, 10], Eb7: [3, 7, 10, 1], Fm: [5, 8, 0],
    G7: [7, 11, 2, 5], Ab: [8, 0, 3], Ab7: [8, 0, 3, 6], Bb7: [10, 2, 5, 8],
  };
  // "Bb3", "D4" -> número da nota (C4 = 60)
  function numeroDaNota(nome) {
    return NOTAS[nome[0]] - (nome[1] === 'b' ? 1 : 0) + 12 * (Number(nome.slice(-1)) + 1);
  }

  // [quando, volume] da caixa: a batida da marcha e o rufo que fecha as frases
  const CAIXA_MARCHA = [[0, 0.09], [0.5, 0.075], [0.75, 0.05], [1, 0.09], [1.25, 0.045], [1.5, 0.075], [1.75, 0.05]];
  const CAIXA_RUFO = [0, 0.25, 0.5, 0.75, 1, 1.125, 1.25, 1.375, 1.5, 1.625, 1.75, 1.875].map((o, k) => [o, 0.05 + k * 0.006]);

  function compor(musica) {
    const eventos = [];
    const por = (tempo, canal, nota, dur, volume) => eventos.push({ tempo, canal, nota, dur, volume });
    let t = 0;
    musica.secoes.forEach(({ modo, acordes, melodia }) => {
      const lista = acordes.split(' ');
      const compassos = melodia.split('|');
      const chamada = modo === 'chamada';
      const graves = modo === 'graves';
      const trio = modo === 'trio'; // a parte suave
      const trioCheio = modo === 'trioCheio';
      const temas = modo === 'tema' || modo === 'temaCheio';
      const cheio = trioCheio || modo === 'temaCheio';
      lista.forEach((nome, i) => {
        const acorde = ACORDES[nome];
        const fimDeFrase = i % 4 === 3;
        // a k-ésima nota do acorde, subindo a partir da nota "piso"
        const doAcorde = (k, piso) => {
          const n = acorde.length;
          return piso + ((((acorde[k % n] - piso) % 12) + 12) % 12) + 12 * Math.floor(k / n);
        };

        // a melodia, com quem a dobra em cada seção
        const partes = compassos[i].split(' ');
        let x = 0;
        for (let j = 0; j < partes.length; j += 2) {
          const dur = Number(partes[j + 1]);
          if (partes[j] !== 'r') {
            const nota = numeroDaNota(partes[j]);
            const som = dur * (trio ? 0.96 : dur >= 1 ? 0.88 : 0.66); // marcado; no trio, ligado
            if (graves) {
              por(t + x, 'bombardino', nota, som, 0.15);
              por(t + x, 'tuba', nota - 12, som, 0.13);
            } else if (trio) {
              por(t + x, 'clarinete', nota, som, 0.075);
            } else {
              por(t + x, 'trompete', nota, som, x === 0 ? 0.105 : 0.09);
              if (chamada) {
                por(t + x, 'bombardino', nota - 12, som, 0.1);
                por(t + x, 'tuba', nota - 24, som, 0.12);
              } else {
                let segunda = nota - 3; // a nota do acorde logo abaixo da melodia
                while (!acorde.includes(segunda % 12)) segunda--;
                por(t + x, 'trompete', segunda, som, 0.045);
                if (cheio) por(t + x, 'flautim', nota + 12, som, 0.03);
              }
            }
          }
          x += dur;
        }

        // as respostas, nas notas longas do fim de cada frase
        if (graves && fimDeFrase) {
          [[0, 0.25, 0], [0.25, 0.25, 0], [0.5, 0.5, 1], [1, 0.5, 2], [1.5, 0.5, 1]].forEach(([o, dur, k]) => {
            por(t + o, 'trompete', doAcorde(k, 67), dur * 0.6, 0.06);
            por(t + o, 'trompete', doAcorde(k, 67) - 12, dur * 0.6, 0.03);
          });
        }
        if (temas && fimDeFrase && i < 15) {
          [[0.5, 0], [0.75, 1], [1, 2], [1.25, 1], [1.5, 2], [1.75, 3]].forEach(([o, k]) => {
            por(t + o, 'bombardino', doAcorde(k, 48), 0.2, 0.1);
          });
        }
        // o contracanto do bombardino no trio, e o floreio do flautim na repetição
        if (trio || trioCheio) {
          (i % 2 ? [3, 2, 1, 2] : [0, 1, 2, 1]).forEach((k, j) => {
            por(t + j * 0.5, 'bombardino', doAcorde(k, 50), 0.44, trio ? 0.065 : 0.1);
          });
        }
        if (trioCheio && fimDeFrase) {
          [2, 1, 2, 3, 2, 3, 4, 3].forEach((k, j) => por(t + j * 0.25, 'flautim', doAcorde(k, 79), 0.17, 0.032));
        }

        // tuba no tempo, trompas no contratempo
        if (!chamada) {
          if (!graves) {
            const r = 36 + acorde[0] - (acorde[0] > 5 ? 12 : 0);
            por(t, 'tuba', r, 0.62, trio ? 0.12 : 0.17);
            por(t + 1, 'tuba', r + (r + 7 > 43 ? -5 : 7), 0.62, trio ? 0.1 : 0.15);
          }
          [0.5, 1.5].forEach((o) => {
            for (let k = 0; k < 3; k++) por(t + o, 'trompa', 58 + ((acorde[k] - 58 + 120) % 12), 0.26, trio ? 0.017 : 0.026);
          });
        }

        // a percussão (mais leve no trio)
        const forca = trio ? 0.42 : 1;
        if (chamada && i % 2 === 0) {
          por(t, 'bumbo', 0, 0.3, 0.3);
          por(t, 'prato', 0, 1, 0.08);
        }
        if (!chamada) {
          por(t, 'bumbo', 0, 0.3, 0.34 * forca);
          por(t + 1, 'bumbo', 0, 0.3, 0.22 * forca);
          if (!trio) por(t, 'prato', 0, 0.6, cheio ? 0.05 : 0.03);
        }
        const rufo = i % 8 === 7 || (chamada && i === lista.length - 1);
        (rufo ? CAIXA_RUFO : CAIXA_MARCHA).forEach(([o, v]) => por(t + o, 'caixa', 0, 0.1, v * forca));
        if (trioCheio && i === 0) por(t, 'prato', 0, 2, 0.12);
        t += 2;
      });
    });
    eventos.sort((a, b) => a.tempo - b.tempo);
    return { eventos, total: t };
  }

  // Os instrumentos: devolve tocar(evento, quando, segundosPorTempo)
  function criarInstrumentos(ac, destino, ondas, chiado) {
    // um eco curto, de pátio
    const mesa = ac.createGain();
    const atraso = ac.createDelay(0.5);
    const repete = ac.createGain();
    const eco = ac.createGain();
    atraso.delayTime.value = 0.13;
    repete.gain.value = 0.28;
    eco.gain.value = 0.16;
    mesa.connect(destino);
    mesa.connect(atraso);
    atraso.connect(repete);
    repete.connect(atraso);
    atraso.connect(eco);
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
      trompete: abafado(3400), bombardino: abafado(1500), tuba: abafado(700),
      clarinete: abafado(2200), trompa: abafado(1500), flautim: abafado(6000),
    };

    function sopro(quando, freq, dur, volume, onda, saida, ataque, vibrato = 0) {
      const osc = ac.createOscillator();
      const env = ac.createGain();
      if (ondas[onda]) osc.setPeriodicWave(ondas[onda]);
      else osc.type = onda;
      osc.frequency.value = freq;
      // o vibrato só entra nas notas longas, depois do ataque
      if (vibrato && dur > 0.4) {
        const lfo = ac.createOscillator();
        const quanto = ac.createGain();
        lfo.frequency.value = 5.5;
        quanto.gain.setValueAtTime(0, quando + 0.15);
        quanto.gain.linearRampToValueAtTime(vibrato, quando + 0.35);
        lfo.connect(quanto);
        quanto.connect(osc.detune);
        lfo.start(quando);
        lfo.stop(quando + dur + 0.05);
      }
      env.gain.setValueAtTime(0, quando);
      env.gain.linearRampToValueAtTime(volume, quando + ataque);
      env.gain.linearRampToValueAtTime(volume * 0.7, quando + Math.max(ataque + 0.01, dur * 0.6));
      env.gain.linearRampToValueAtTime(0, quando + dur + 0.04);
      osc.connect(env);
      env.connect(SAIDAS[saida]);
      osc.start(quando);
      osc.stop(quando + dur + 0.06);
    }

    function ruido(quando, dur, volume, tipoFiltro, freq) {
      const src = ac.createBufferSource();
      const filtro = ac.createBiquadFilter();
      const env = ac.createGain();
      src.buffer = chiado;
      src.loop = true;
      filtro.type = tipoFiltro;
      filtro.frequency.value = freq;
      env.gain.setValueAtTime(volume, quando);
      env.gain.exponentialRampToValueAtTime(0.0001, quando + dur);
      src.connect(filtro);
      filtro.connect(env);
      env.connect(mesa);
      src.start(quando, Math.random() * chiado.duration * 0.9);
      src.stop(quando + dur + 0.02);
    }

    // a pele do tambor: um tom que cai depressa
    function pele(quando, freq, freqFinal, dur, volume) {
      const osc = ac.createOscillator();
      const env = ac.createGain();
      osc.frequency.setValueAtTime(freq, quando);
      osc.frequency.exponentialRampToValueAtTime(freqFinal, quando + dur * 0.6);
      env.gain.setValueAtTime(volume, quando);
      env.gain.exponentialRampToValueAtTime(0.0001, quando + dur);
      osc.connect(env);
      env.connect(mesa);
      osc.start(quando);
      osc.stop(quando + dur + 0.02);
    }

    const INSTRUMENTOS = {
      trompete: (q, f, d, v) => {
        sopro(q, f, d, v, 'pulso25', 'trompete', 0.012, 12);
        sopro(q, f * 1.003, d, v * 0.45, 'sawtooth', 'trompete', 0.02, 12);
      },
      clarinete: (q, f, d, v) => {
        sopro(q, f, d, v, 'square', 'clarinete', 0.03, 10);
        sopro(q, f / 2, d, v * 0.5, 'triangle', 'clarinete', 0.03);
      },
      bombardino: (q, f, d, v) => {
        sopro(q, f, d, v * 0.7, 'sawtooth', 'bombardino', 0.025, 10);
        sopro(q, f, d, v * 0.6, 'triangle', 'bombardino', 0.02, 10);
      },
      tuba: (q, f, d, v) => {
        sopro(q, f, d, v, 'triangle', 'tuba', 0.015);
        sopro(q, f, d, v * 0.4, 'sawtooth', 'tuba', 0.02);
      },
      trompa: (q, f, d, v) => sopro(q, f, d, v, 'pulso25', 'trompa', 0.015),
      flautim: (q, f, d, v) => sopro(q, f, d, v, 'pulso12', 'flautim', 0.01, 14),
      bumbo: (q, f, d, v) => {
        pele(q, 105, 48, 0.2, v);
        ruido(q, 0.03, v * 0.2, 'lowpass', 900);
      },
      caixa: (q, f, d, v) => {
        ruido(q, 0.085, v, 'highpass', 1800);
        pele(q, 230, 170, 0.05, v * 0.6);
      },
      prato: (q, f, d, v, tempos) => ruido(q, Math.min(1.2, 0.35 * tempos + 0.2), v, 'highpass', 5500),
    };
    return (e, quando, segundos) => {
      INSTRUMENTOS[e.canal](quando, 440 * 2 ** ((e.nota - 69) / 12), e.dur * segundos, e.volume, e.dur);
    };
  }

  return { compor, criarInstrumentos };
}());

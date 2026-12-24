// O estilo 'noturno' da trilha (ver engine/systems/trilha.js): timbres macios e com eco, à moda
// do SNES. Trompa, cordas, harpa, baixo, um tambor como um coração, o sino da igreja e o vento.

const TrilhaNoturna = (function () {
  const NOTAS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  // "Bb3", "C#4", "D4" -> número da nota (C4 = 60)
  function numeroDaNota(nome) {
    const acidente = { b: -1, '#': 1 }[nome[1]] || 0;
    return NOTAS[nome[0]] + acidente + 12 * (Number(nome.slice(-1)) + 1);
  }

  // volumes de cada parte
  const MODOS = {
    silencio: { cordas: 0.03, baixo: 0.1, trompa: 0 },
    vigilia: { cordas: 0.034, baixo: 0.13, trompa: 0.12 },
    coragem: { cordas: 0.05, baixo: 0.17, trompa: 0.15 },
    firmeza: { cordas: 0.032, baixo: 0.12, trompa: 0.11 },
  };

  function compor(musica) {
    const eventos = [];
    const por = (tempo, canal, nota, dur, volume) => eventos.push({ tempo, canal, nota, dur, volume });
    let t = 0;
    musica.partes.forEach(({ modo, compassos }) => {
      const forca = MODOS[modo];
      const coragem = modo === 'coragem';
      compassos.forEach(([baixo, acorde, melodia], i) => {
        // o acorde final fica soando pelo último compasso, que é vazio
        const ultimo = compassos[i + 1] && !compassos[i + 1][0];
        const vCordas = forca.cordas * (coragem && (i === 2 || i === 3) ? 1.15 : 1);
        const notas = acorde && acorde !== 'sus' ? acorde.split(' ').map(numeroDaNota).sort((a, b) => a - b) : null;
        if (baixo) por(t, 'baixo', numeroDaNota(baixo), ultimo ? 7 : 3.9, forca.baixo);
        if (acorde === 'sus') {
          por(t, 'cordas', numeroDaNota('A2'), 3.8, vCordas);
          por(t, 'cordas', numeroDaNota('E3'), 3.8, vCordas);
          por(t, 'cordas', numeroDaNota('D3'), 2, vCordas);
          por(t + 2, 'cordas', numeroDaNota('C#3'), 1.8, vCordas);
        } else if (notas) {
          notas.forEach((n) => {
            por(t, 'cordas', n, ultimo ? 7 : 4, vCordas);
            if (coragem) por(t, 'cordas', n + 12, 4, vCordas * 0.4);
          });
        }
        const partes = melodia.split(' ').filter(Boolean);
        let x = 0;
        for (let j = 0; j < partes.length; j += 2) {
          por(t + x, 'trompa', numeroDaNota(partes[j]), Number(partes[j + 1]), forca.trompa);
          x += Number(partes[j + 1]);
        }
        // a harpa e o coração entram na metade da vigília
        if (coragem || (modo === 'vigilia' && i > 3)) {
          if (notas) {
            [0, 1, 2, 3, 2, 1].forEach((k, j) => {
              por(t + 1 + j * 0.5, 'harpa', k === 3 ? notas[0] + 24 : notas[k] + 12, 1.5, coragem ? 0.045 : 0.032);
            });
          }
          por(t, 'tambor', 0, 1, coragem ? 0.26 : 0.14);
          por(t + 0.5, 'tambor', 0, 1, coragem ? 0.15 : 0.08);
          if (coragem) por(t + 2, 'tambor', 0, 1, 0.16);
        }
        t += 4;
      });
    });
    musica.sinos.forEach(([tempo, volume]) => por(tempo, 'sino', numeroDaNota('D4'), 1, volume));
    por(0, 'vento', 0, t, 0.05);
    eventos.sort((a, b) => a.tempo - b.tempo);
    return { eventos, total: t };
  }

  // Os instrumentos: devolve tocar(evento, quando, segundosPorTempo)
  function criarInstrumentos(ac, destino, ondas, chiado) {
    // o eco de um lugar aberto, à noite: um rastro de chiado abafado que vai sumindo
    const ECO = 3.2; // segundos
    const seco = ac.createGain();
    const envio = ac.createGain();
    const eco = ac.createConvolver();
    const tam = Math.floor(ac.sampleRate * ECO);
    const rastro = ac.createBuffer(2, tam, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = rastro.getChannelData(c);
      let y = 0;
      for (let i = 0; i < tam; i++) {
        y += 0.35 * (Math.random() * 2 - 1 - y);
        d[i] = y * Math.exp((-5.76 * i) / tam);
      }
    }
    eco.buffer = rastro;
    envio.gain.value = 0.55;
    seco.connect(destino);
    seco.connect(envio);
    envio.connect(eco);
    eco.connect(destino);

    function abafado(freq) {
      const f = ac.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = freq;
      f.Q.value = 0.4;
      f.connect(seco);
      return f;
    }
    const saidaCordas = abafado(620);
    const saidaMetal = abafado(1300);
    const saidaTrompa = abafado(4000);

    // uma nota sustentada, que entra e sai devagar
    function voz(quando, freq, dur, volume, onda, { ataque, solta, saida, desafino = 0, vibrato = 0 }) {
      const osc = ac.createOscillator();
      const env = ac.createGain();
      const fim = quando + dur + solta;
      const sobe = Math.min(ataque, dur * 0.5);
      if (ondas[onda]) osc.setPeriodicWave(ondas[onda]);
      else osc.type = onda;
      osc.frequency.value = freq;
      osc.detune.value = desafino;
      if (vibrato && dur > 1) {
        const lfo = ac.createOscillator();
        const quanto = ac.createGain();
        lfo.frequency.value = 4.6;
        quanto.gain.setValueAtTime(0, quando + 0.5);
        quanto.gain.linearRampToValueAtTime(vibrato, quando + 1.2);
        lfo.connect(quanto);
        quanto.connect(osc.detune);
        lfo.start(quando);
        lfo.stop(fim);
      }
      env.gain.setValueAtTime(0, quando);
      env.gain.linearRampToValueAtTime(volume, quando + sobe);
      env.gain.setValueAtTime(volume, quando + Math.max(sobe, dur * 0.75));
      env.gain.linearRampToValueAtTime(0, fim);
      osc.connect(env);
      env.connect(saida);
      osc.start(quando);
      osc.stop(fim + 0.02);
    }

    // uma nota batida, que só decai
    function batida(quando, freq, dur, volume, freqFinal = null) {
      const osc = ac.createOscillator();
      const env = ac.createGain();
      osc.frequency.setValueAtTime(freq, quando);
      if (freqFinal) osc.frequency.exponentialRampToValueAtTime(freqFinal, quando + 0.12);
      env.gain.setValueAtTime(0, quando);
      env.gain.linearRampToValueAtTime(volume, quando + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, quando + dur);
      osc.connect(env);
      env.connect(seco);
      osc.start(quando);
      osc.stop(quando + dur + 0.02);
    }

    // o vento: chiado num filtro que passeia devagar
    function vento(quando, dur, volume) {
      const src = ac.createBufferSource();
      const filtro = ac.createBiquadFilter();
      const env = ac.createGain();
      const lfo = ac.createOscillator();
      const quanto = ac.createGain();
      src.buffer = chiado;
      src.loop = true;
      filtro.type = 'bandpass';
      filtro.frequency.value = 420;
      filtro.Q.value = 1.2;
      lfo.frequency.value = 0.09;
      quanto.gain.value = 180;
      lfo.connect(quanto);
      quanto.connect(filtro.frequency);
      env.gain.setValueAtTime(0, quando);
      env.gain.linearRampToValueAtTime(volume, quando + 3);
      env.gain.setValueAtTime(volume, quando + dur - 6);
      env.gain.linearRampToValueAtTime(0, quando + dur);
      src.connect(filtro);
      filtro.connect(env);
      env.connect(destino);
      [src, lfo].forEach((s) => {
        s.start(quando);
        s.stop(quando + dur);
      });
    }

    // os harmônicos do sino: [múltiplo, força, duração]
    const SINO = [[0.5, 1, 5], [1, 0.8, 4], [1.2, 0.35, 2.6], [1.5, 0.25, 2.2], [2, 0.4, 1.8], [2.67, 0.15, 1]];
    const INSTRUMENTOS = {
      cordas: (q, f, d, v) => {
        voz(q, f, d, v, 'sawtooth', { ataque: 1, solta: 1.1, saida: saidaCordas, desafino: -6 });
        voz(q, f, d, v, 'sawtooth', { ataque: 1.2, solta: 1.1, saida: saidaCordas, desafino: 6 });
      },
      baixo: (q, f, d, v) => voz(q, f, d, v, 'triangle', { ataque: 0.15, solta: 0.5, saida: seco }),
      trompa: (q, f, d, v) => {
        voz(q, f, d * 0.96, v, 'triangle', { ataque: 0.09, solta: 0.22, saida: saidaTrompa, vibrato: 9 });
        voz(q, f, d * 0.96, v * 0.3, 'pulso25', { ataque: 0.12, solta: 0.2, saida: saidaMetal, desafino: 3, vibrato: 9 });
      },
      harpa: (q, f, d, v) => {
        batida(q, f, 1.4, v);
        batida(q, f * 2, 0.5, v * 0.3);
      },
      sino: (q, f, d, v) => SINO.forEach(([multiplo, forca, dur]) => batida(q, f * multiplo, dur, v * forca)),
      tambor: (q, f, d, v) => batida(q, 82, 0.55, v, 55),
      vento: (q, f, d, v) => vento(q, d, v),
    };
    return (e, quando, segundos) => {
      INSTRUMENTOS[e.canal](quando, 440 * 2 ** ((e.nota - 69) / 12), e.dur * segundos, e.volume);
    };
  }

  return { compor, criarInstrumentos };
}());

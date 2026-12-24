// O estilo 'sonho' da trilha (ver engine/systems/trilha.js): caixinha de música, voz que flutua,
// vidro, nuvens, gotas e um som que desce sem fim, numa sala com muito eco, em compasso de
// 4 tempos, arranjados a partir da melodia e dos acordes.

const TrilhaSonho = (function () {
  const NOTAS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  // o primeiro som de cada acorde é a fundamental (W1 e W2: tons inteiros, sem chão)
  const ACORDES = {
    C: [0, 4, 7, 11], Ab: [8, 0, 3, 7], E: [4, 8, 11, 3], Am: [9, 0, 4, 7], Fm: [5, 8, 0, 3],
    'C#m': [1, 4, 8, 11], W1: [0, 4, 6, 10], W2: [2, 6, 8, 0],
  };
  // "Bb4", "D#5" -> número da nota (C4 = 60)
  function numeroDaNota(nome) {
    const acidente = nome[1] === '#' ? 1 : nome[1] === 'b' ? -1 : 0;
    return NOTAS[nome[0]] + acidente + 12 * (Number(nome.slice(-1)) + 1);
  }

  function compor(musica) {
    const eventos = [];
    let t = 0;
    let compasso = 0;
    let passoArpejo = 0;
    musica.secoes.forEach(({ modo, acordes, melodia }) => {
      const lista = acordes.split(' ');
      const compassos = melodia.split('|');
      const descida = modo === 'descida';
      const caixinha = modo === 'caixinha';
      const correnteza = modo === 'correnteza';
      const reflexo = modo === 'reflexo';
      const semSaida = modo === 'semSaida';
      lista.forEach((nome, i) => {
        const acorde = ACORDES[nome];
        const por = (o, canal, nota, dur, volume) => eventos.push({ tempo: t + o, canal, nota, dur, volume });
        // a k-ésima nota do acorde, subindo a partir da nota "piso"
        const doAcorde = (k, piso) => {
          const n = acorde.length;
          return piso + ((((acorde[k % n] - piso) % 12) + 12) % 12) + 12 * Math.floor(k / n);
        };

        // a melodia: caixinha de música ou a voz (no reflexo, com a caixinha respondendo)
        const partes = compassos[i].split(' ').filter(Boolean);
        let x = 0;
        for (let j = 0; j < partes.length; j += 2) {
          const dur = Number(partes[j + 1]);
          if (partes[j] !== 'r') {
            const nota = numeroDaNota(partes[j]);
            if (caixinha || semSaida) {
              por(x, 'caixinha', nota, 2, 0.13);
              if (semSaida) por(x + 0.5, 'caixinha', nota - 12, 2, 0.05);
            } else {
              por(x, 'voz', nota, dur, correnteza ? 0.1 : 0.085);
              if (reflexo) por(x + 1, 'caixinha', nota + 12, 2, 0.05);
            }
          }
          x += dur;
        }

        [0, 1, 2, 3].forEach((k) => por(0, 'nuvem', doAcorde(k, 50), 4, 0.026));
        por(0, 'fundo', doAcorde(0, 33), 3.8, 0.15);
        if (!descida) {
          for (let k = 0; k < 8; k++, passoArpejo++) {
            const grau = [0, 2, 4, 1, 3, 5][passoArpejo % 6];
            por(k / 2, 'vidro', doAcorde(grau, 62), 1, passoArpejo % 3 ? 0.022 : 0.04);
          }
        }
        // o coração batendo na correnteza
        if (correnteza) [0, 0.4].forEach((o, k) => por(o, 'pulso', 0, 1, k ? 0.1 : 0.17));
        // as gotas, cada hora num canto do compasso
        [[1.3 + ((compasso * 1.7) % 2), 3], [0.6 + ((compasso * 2.3) % 3), 5]].forEach(([o, k], j) => {
          if ((compasso + j) % 2 === 0) por(o, 'gota', doAcorde(k, 74), 1, 0.07);
        });
        // o abismo: cinco vozes em oitavas descendo devagar; a mais grave some e outra nasce em cima
        const volta = (compasso / 8) % 1;
        for (let k = 0; k < 5; k++) {
          const nota = 36 + 12 * (k + 1 - volta);
          por(0, 'abismo', nota, 4, 0.035 * Math.sin((Math.PI * (nota - 36)) / 60) ** 2);
        }
        t += 4;
        compasso++;
      });
    });
    eventos.sort((a, b) => a.tempo - b.tempo);
    return { eventos, total: t };
  }

  // a resposta da sala: 4 s de chiado abafado que vai morrendo
  function criarSala(ac) {
    const buffer = ac.createBuffer(2, ac.sampleRate * 4, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const b = buffer.getChannelData(c);
      let y = 0;
      for (let i = 0; i < b.length; i++) {
        y += 0.35 * (Math.random() * 2 - 1 - y);
        b[i] = y * Math.exp((-6 * i) / b.length);
      }
    }
    return buffer;
  }

  // Os instrumentos: devolve tocar(evento, quando, segundosPorTempo)
  function criarInstrumentos(ac, destino) {
    const mesa = ac.createGain();
    const sala = ac.createConvolver();
    const molhado = ac.createGain();
    const eco = ac.createGain();
    const atraso = ac.createDelay(2);
    const repete = ac.createGain();
    mesa.gain.value = 1.4;
    molhado.gain.value = 0.5;
    eco.gain.value = 0.4;
    repete.gain.value = 0.5;
    sala.buffer = criarSala(ac);
    mesa.connect(destino);
    mesa.connect(molhado);
    molhado.connect(sala);
    sala.connect(destino);
    eco.connect(atraso);
    atraso.connect(repete);
    repete.connect(atraso);
    atraso.connect(mesa);

    // opcoes: ate e em (a nota que escorrega), vib (vibrato), cai (som que morre) e eco
    function osc(q, freq, dur, volume, tipo, corte, ataque, solta, opcoes = {}) {
      const o = ac.createOscillator();
      const env = ac.createGain();
      const filtro = ac.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.value = corte;
      o.type = tipo;
      o.detune.value = 9 * Math.sin(q * 1.3); // a afinação boiando
      o.frequency.setValueAtTime(freq, q);
      if (opcoes.ate) o.frequency.exponentialRampToValueAtTime(freq * opcoes.ate, q + (opcoes.em || dur + solta));
      if (opcoes.vib) {
        const lfo = ac.createOscillator();
        const quanto = ac.createGain();
        lfo.frequency.value = 4.6;
        quanto.gain.setValueAtTime(0, q);
        quanto.gain.linearRampToValueAtTime(opcoes.vib, q + 0.6);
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
        env.gain.setValueAtTime(volume, q + dur);
        env.gain.linearRampToValueAtTime(0, q + dur + solta);
      }
      o.connect(filtro);
      filtro.connect(env);
      env.connect(mesa);
      if (opcoes.eco) env.connect(eco);
      o.start(q);
      o.stop(q + dur + solta + 0.02);
    }

    const INSTRUMENTOS = {
      caixinha: (q, f, d, v) => {
        osc(q, f, d, v, 'sine', 9000, 0.003, 0, { cai: true, eco: true });
        osc(q, f * 3.01, d * 0.3, v * 0.22, 'sine', 9000, 0.002, 0, { cai: true });
        osc(q, f * 5.4, 0.12, v * 0.12, 'sine', 9000, 0.001, 0, { cai: true });
      },
      voz: (q, f, d, v) => {
        osc(q, f, d * 0.9, v, 'sine', 5000, 0.12, 0.25, { vib: 16, eco: true });
        osc(q, f, d * 0.9, v * 0.3, 'triangle', 1600, 0.15, 0.25, { vib: 16 });
      },
      vidro: (q, f, d, v) => osc(q, f, d, v, 'triangle', 3500, 0.004, 0, { cai: true, eco: true }),
      nuvem: (q, f, d, v) => [0.995, 1.005].forEach((k) => osc(q, f * k, d, v, 'sawtooth', 650, 1.2, 1.2)),
      fundo: (q, f, d, v) => osc(q, f, d, v, 'triangle', 300, 0.3, 0.4),
      pulso: (q, f, d, v) => osc(q, 62, 0.35, v, 'sine', 8000, 0.01, 0, { cai: true, ate: 0.7 }),
      gota: (q, f, d, v) => osc(q, f * 0.6, 0.16, v, 'sine', 9000, 0.003, 0, { cai: true, eco: true, ate: 1.67, em: 0.07 }),
      abismo: (q, f, d, v) => osc(q, f, d, v, 'sine', 8000, 0.5, 0.5, { ate: 2 ** (-(d + 0.5) / d / 8) }),
    };
    return (e, quando, segundos) => {
      atraso.delayTime.value = segundos * 0.75;
      INSTRUMENTOS[e.canal](quando, 440 * 2 ** ((e.nota - 69) / 12), e.dur * segundos, e.volume);
    };
  }

  return { compor, criarInstrumentos };
}());

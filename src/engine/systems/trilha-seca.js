// O estilo 'seca' da trilha (ver engine/systems/trilha.js): sertão em tempo de estiagem, em
// compasso de 4 tempos. Viola, pife, zabumba, vareta, ferrinho, guizo, baixo, bordão e vento,
// arranjados a partir da melodia e dos acordes.

const TrilhaSeca = (function () {
  const NOTAS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const ACORDES = {
    Dm: [2, 5, 9], D: [2, 6, 9], C: [0, 4, 7], F: [5, 9, 0], G: [7, 11, 2], Am: [9, 0, 4],
  };
  // "G#5", "D4" -> número da nota (C4 = 60)
  const numeroDaNota = (nome) => NOTAS[nome[0]] + (nome[1] === '#' ? 1 : 0) + 12 * (Number(nome.slice(-1)) + 1);

  function compor(musica) {
    const eventos = [];
    let t = 0;
    musica.secoes.forEach(({ modo, acordes, melodia }) => {
      const lista = acordes.split(' ');
      const compassos = melodia.split('|');
      const vazio = modo === 'mormaco' || modo === 'estiagem';
      const vento = modo === 'vento';
      const acao = modo === 'faisca';
      lista.forEach((nome, i) => {
        const acorde = ACORDES[nome];
        const ultimo = i === lista.length - 1;
        const por = (o, canal, nota, dur, volume) => eventos.push({ tempo: t + o, canal, nota, dur, volume });
        // a k-ésima nota do acorde, subindo a partir da nota "piso"
        const doAcorde = (k, piso) => piso + ((((acorde[k % 3] - piso) % 12) + 12) % 12) + 12 * Math.floor(k / 3);
        const grave = doAcorde(0, 33);

        // a melodia: viola; no vento e na estiagem, pife
        const partes = compassos[i].split(' ').filter(Boolean);
        let x = 0;
        for (let j = 0; j < partes.length; j += 2) {
          const dur = Number(partes[j + 1]);
          if (partes[j] !== 'r') {
            const nota = numeroDaNota(partes[j]);
            if (vento || modo === 'estiagem') por(x, 'pife', nota, dur * 0.93, vento ? 0.11 : 0.08);
            else {
              por(x, 'viola', nota, dur, 0.3);
              por(x + 0.02, 'viola', nota - 12, dur, acao ? 0.16 : 0.1);
            }
            if (acao && dur >= 1) por(x, 'pife', nota + (nota < 74 ? 12 : 0), dur * 0.9, 0.05);
          }
          x += dur;
        }

        // o vento e o bordão, sempre por baixo
        if (i % 2 === 0) por(0, 'vento', 0, 8, vazio ? 0.1 : 0.04);
        por(0, 'bordao', 38, 4, vazio ? 0.05 : 0.03);

        if (vazio) {
          por(0, 'viola', grave, 4, 0.2);
          if (i % 2) por(2.5, 'guizo', 0, 1.4, 0.035);
          if (ultimo) [2, 2.75, 3, 3.5, 3.75].forEach((o, k) => por(o, 'zabumba', 0, 1, 0.16 + k * 0.03));
        } else {
          [0, 0.75, 2, 2.75].forEach((o, k) => por(o, 'zabumba', 0, 1, k % 2 ? 0.24 : 0.36));
          [1.5, 3.5].forEach((o) => por(o, 'vareta', 0, 1, 0.09));
          if (acao) [1, 3].forEach((o) => por(o, 'vareta', 0, 1, 0.13));
          for (let k = 0; k < 16; k++) {
            por(k / 4, 'ferrinho', 0, k % 4 === 2 ? 0.3 : 0.05, k % 4 === 2 ? 0.03 : 0.014);
          }
          [[0, 0], [0.75, 0], [1.5, 7], [2, 0], [2.75, 0], [3.5, 7]]
            .forEach(([o, s]) => por(o, 'baixo', grave + s, 0.45, 0.17));
          if (vento) {
            [0, 2, 1, 2, 0, 2, 1, 2].forEach((k, j) => por(j / 2, 'viola', doAcorde(k, 57), 0.5, j % 2 ? 0.07 : 0.1));
          } else {
            [0.5, 1.25, 2.5, 3.25].forEach((o) => [0, 1, 2].forEach((k) => {
              por(o + k * 0.015, 'viola', doAcorde(k, 55), 0.3, acao ? 0.08 : 0.055);
            }));
          }
          if (ultimo) [3, 3.25, 3.5, 3.75].forEach((o, k) => por(o, 'vareta', 0, 1, 0.08 + k * 0.025));
        }
        t += 4;
      });
    });
    eventos.sort((a, b) => a.tempo - b.tempo);
    return { eventos, total: t };
  }

  // Os instrumentos: devolve tocar(evento, quando, segundosPorTempo)
  function criarInstrumentos(ac, destino, ondas, chiado) {
    // o eco da viola e do pife, a três quartos de tempo
    const mesa = ac.createGain();
    const eco = ac.createGain();
    const atraso = ac.createDelay(1);
    const repete = ac.createGain();
    mesa.gain.value = 1;
    eco.gain.value = 0.22;
    repete.gain.value = 0.3;
    mesa.connect(destino);
    eco.connect(atraso);
    atraso.connect(repete);
    repete.connect(atraso);
    atraso.connect(mesa);

    // opcoes: de (a nota que escorrega), vib (vibrato), cai (som que morre) e eco
    function osc(q, freq, dur, volume, tipo, corte, ataque, solta, opcoes = {}) {
      const o = ac.createOscillator();
      const env = ac.createGain();
      const filtro = ac.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.value = corte;
      o.type = tipo;
      o.frequency.setValueAtTime(freq * (opcoes.de || 1), q);
      if (opcoes.de) o.frequency.exponentialRampToValueAtTime(freq, q + 0.08);
      if (opcoes.vib && dur > 0.5) {
        const m = ac.createOscillator();
        const g = ac.createGain();
        m.frequency.value = 5.2;
        g.gain.setValueAtTime(0, q + 0.2);
        g.gain.linearRampToValueAtTime(opcoes.vib, q + 0.5);
        m.connect(g);
        g.connect(o.detune);
        m.start(q);
        m.stop(q + dur + solta);
      }
      env.gain.setValueAtTime(0, q);
      env.gain.linearRampToValueAtTime(volume, q + Math.min(ataque, dur / 2));
      if (opcoes.cai) env.gain.exponentialRampToValueAtTime(0.0001, q + dur);
      else {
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

    // sobe: o filtro e o volume crescem e voltam (a rajada de vento)
    function ruido(q, dur, volume, tipo, freq, sobe) {
      const src = ac.createBufferSource();
      const filtro = ac.createBiquadFilter();
      const env = ac.createGain();
      src.buffer = chiado;
      src.loop = true;
      filtro.type = tipo;
      filtro.frequency.setValueAtTime(freq, q);
      if (sobe) {
        filtro.Q.value = 2.5;
        filtro.frequency.linearRampToValueAtTime(freq * 2, q + dur / 2);
        filtro.frequency.linearRampToValueAtTime(freq, q + dur);
        env.gain.setValueAtTime(0, q);
        env.gain.linearRampToValueAtTime(volume, q + dur / 2);
        env.gain.linearRampToValueAtTime(0, q + dur);
      } else {
        env.gain.setValueAtTime(volume, q);
        env.gain.exponentialRampToValueAtTime(0.0001, q + dur);
      }
      src.connect(filtro);
      filtro.connect(env);
      env.connect(mesa);
      src.start(q, Math.random() * chiado.duration * 0.9);
      src.stop(q + dur + 0.02);
    }

    // a corda dedilhada (Karplus-Strong): um buffer pronto para cada altura
    const cordas = {};
    function corda(q, freq, dur, volume) {
      const sr = ac.sampleRate;
      const n = Math.round(sr / freq);
      if (!cordas[n]) {
        const buffer = ac.createBuffer(1, Math.floor(sr * 1.6), sr);
        const b = buffer.getChannelData(0);
        for (let i = 0; i < n; i++) b[i] = Math.random() * 2 - 1;
        for (let i = n; i < b.length; i++) b[i] = 0.4975 * (b[i - n] + b[i - n + 1]);
        let pico = 0;
        for (let i = 0; i < b.length; i++) pico = Math.max(pico, Math.abs(b[i]));
        for (let i = 0; i < b.length; i++) b[i] /= pico;
        cordas[n] = buffer;
      }
      const src = ac.createBufferSource();
      const env = ac.createGain();
      const dura = Math.min(1.5, dur + 0.35);
      src.buffer = cordas[n];
      src.playbackRate.value = (freq * (n + 0.5)) / sr;
      env.gain.setValueAtTime(volume, q);
      env.gain.setValueAtTime(volume, q + dura * 0.6);
      env.gain.linearRampToValueAtTime(0, q + dura);
      src.connect(env);
      env.connect(mesa);
      env.connect(eco);
      src.start(q);
      src.stop(q + dura + 0.02);
    }

    const INSTRUMENTOS = {
      viola: (q, f, d, v) => {
        corda(q, f, d, v * 0.6);
        corda(q + 0.008, f * 1.004, d, v * 0.5);
      },
      pife: (q, f, d, v) => {
        osc(q, f, d, v, 'triangle', 5000, 0.03, 0.06, { de: 0.95, vib: 22, eco: true });
        osc(q, f * 2, d, v * 0.2, 'sine', 9000, 0.04, 0.06, { vib: 22 });
        ruido(q, 0.12, v * 0.35, 'bandpass', 3500);
      },
      bordao: (q, f, d, v) => [1, 1.004, 1.5].forEach((k) => osc(q, f * k, d, v, 'sawtooth', 420, 0.4, 0.4)),
      baixo: (q, f, d, v) => {
        osc(q, f, d, v, 'triangle', 700, 0.008, 0.05);
        osc(q, f, d * 0.5, v * 0.4, 'sawtooth', 600, 0.008, 0.05);
      },
      zabumba: (q, f, d, v) => {
        osc(q, 54, 0.3, v, 'sine', 8000, 0.004, 0, { de: 2, cai: true });
        ruido(q, 0.03, v * 0.3, 'lowpass', 900);
      },
      vareta: (q, f, d, v) => {
        ruido(q, 0.045, v, 'bandpass', 2600);
        osc(q, 820, 0.04, v * 0.5, 'triangle', 6000, 0.001, 0, { cai: true });
      },
      ferrinho: (q, f, d, v) => [4150, 6270].forEach((h) => {
        osc(q, h, Math.max(0.05, d), v * 0.6, 'sine', 12000, 0.001, 0, { cai: true });
      }),
      guizo: (q, f, d, v) => {
        for (let o = 0; o < d; o += 0.045) {
          ruido(q + o, 0.03, v * Math.sin((Math.PI * (o + 0.02)) / (d + 0.04)) + 0.0002, 'highpass', 6000);
        }
      },
      vento: (q, f, d, v) => ruido(q, d, v, 'bandpass', 420, true),
    };
    return (e, quando, segundos) => {
      atraso.delayTime.value = segundos * 0.75;
      INSTRUMENTOS[e.canal](quando, 440 * 2 ** ((e.nota - 69) / 12), e.dur * segundos, e.volume);
    };
  }

  return { compor, criarInstrumentos };
}());

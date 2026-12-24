// Trilha sonora sintetizada na hora: toca as músicas escritas em notas (data/musica-*.js) com os
// timbres dos canais do NES. Quem cria e comanda é o Som (engine/systems/audio.js), que passa o
// contexto de áudio, a saída e as ondas de pulso; o jogo pede a música com Som.trilha().
//
// Cada música pode ter um estilo próprio de arranjo (musica.estilo, ver ESTILOS); o de sempre é o
// de baixo. Com loop: false ela toca uma vez e fica em silêncio enquanto continuar sendo pedida.
//
// Os instrumentos são montados a partir da melodia e dos acordes: melodia (pulso 25%), segunda
// voz, acompanhamento e arpejo (pulso 12,5%), baixo (triângulo), sinos, guizos e bateria.

const Trilha = (function () {
  const NOTAS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const ACORDES = { C: [0, 4, 7], D: [2, 6, 9], F: [5, 9, 0], G: [7, 11, 2] };
  const SUBIDA_ARPEJO = [0, 1, 2, 3, 2, 1, 2, 1];

  const numeroDaNota = (nome) => NOTAS[nome[0]] + 12 * (Number(nome[1]) + 1); // C4 = 60
  const frequencia = (nota) => 440 * 2 ** ((nota - 69) / 12);
  // as colcheias fora do tempo atrasam um pouquinho: o balanço da música
  const balanco = (tempo) => (Math.abs((tempo % 1) - 0.5) < 0.01 ? tempo + 0.08 : tempo);

  // Transforma a música na lista de eventos { tempo, canal, nota, dur, volume }, em ordem
  function compor(musica) {
    const eventos = [];
    const por = (tempo, canal, nota, dur, volume) => eventos.push({ tempo, canal, nota, dur, volume });
    let inicio = 0;
    musica.secoes.forEach(({ tom, modo, acordes, melodia }) => {
      const lista = acordes.split(' ');
      const compassos = melodia.split('|');
      const final = modo === 'final';
      const cheio = final || modo === 'refrao';
      const virada = modo === 'virada';
      const abre = modo === 'abre';
      lista.forEach((nome, i) => {
        const t = inicio + i * 4;
        const acorde = ACORDES[nome];
        const grave = (a) => 36 + ACORDES[a][0] + tom;
        // a k-ésima nota do acorde, subindo a partir da nota "piso"
        const doAcorde = (k, piso) => piso + ((((acorde[k % 3] + tom - piso) % 12) + 12) % 12) + 12 * Math.floor(k / 3);

        // melodia, segunda voz e sinos
        const partes = compassos[i].split(' ').filter(Boolean);
        let x = 0;
        for (let j = 0; j < partes.length; j += 2) {
          const escrita = numeroDaNota(partes[j]);
          const dur = Number(partes[j + 1]);
          const nota = escrita + tom;
          if (abre) por(t + x, 'sino', nota + 12, dur, 0.09);
          else por(t + x, 'melodia', nota, dur * (dur > 1 ? 0.92 : 0.72), 0.085);
          if (cheio) {
            let segunda = escrita - 3; // a nota do acorde logo abaixo da melodia
            while (!acorde.includes(segunda % 12)) segunda--;
            por(t + x, 'segunda', segunda + tom, dur * 0.7, 0.04);
            por(t + x, 'sino', nota + 12, 1, final ? 0.05 : 0.03);
          }
          // numa nota longa, os sininhos respondem
          if (dur >= 3 && !abre) for (let k = 0; k < 4; k++) por(t + 1 + k * 0.5, 'sino', doAcorde(k, 72), 0.8, 0.06);
          x += dur;
        }

        // baixo saltitante, que caminha para o acorde seguinte quando ele muda
        if (!abre || i > 1) {
          const r = grave(nome) - (acorde[0] > 7 ? 12 : 0);
          const proximo = lista[i + 1] || nome;
          por(t, 'baixo', r, 0.8, 0.2);
          por(t + 1, 'baixo', r + 12, 0.4, 0.13);
          por(t + 2, 'baixo', r + 7, 0.8, 0.19);
          if (proximo !== nome) {
            por(t + 3, 'baixo', grave(proximo) - 2, 0.4, 0.16);
            por(t + 3.5, 'baixo', grave(proximo) - 1, 0.4, 0.16);
          } else {
            por(t + 3, 'baixo', r + 12, 0.4, 0.13);
          }
          // o acompanhamento, no contratempo
          if (!virada) {
            [0.5, 1.5, 2.5, 3.5].forEach((o) => {
              for (let k = 0; k < 3; k++) por(t + o, 'acompanhamento', doAcorde(k, 55), 0.28, 0.02);
            });
          }
        }
        if (final) SUBIDA_ARPEJO.forEach((k, c) => por(t + c * 0.5, 'arpejo', doAcorde(k, 67), 0.35, 0.022));

        // guizos o tempo todo e a bateria
        for (let k = 0; k < 8; k++) por(t + k * 0.5, 'guizo', 0, 0.4, k % 2 ? 0.035 : 0.07);
        if (virada) {
          for (let k = 0; k < 8; k++) por(t + k * 0.5, 'caixa', 0, 0.2, 0.04 + 0.008 * (i * 8 + k));
          por(t, 'bumbo', 0, 0.3, 0.3);
          por(t + 2, 'bumbo', 0, 0.3, 0.3);
        } else if (!abre) {
          por(t, 'bumbo', 0, 0.3, 0.32);
          por(t + 2, 'bumbo', 0, 0.3, 0.32);
          if (cheio) por(t + 2.5, 'bumbo', 0, 0.3, 0.2);
          por(t + 1, 'caixa', 0, 0.2, 0.13);
          por(t + 3, 'caixa', 0, 0.2, 0.13);
          if (i % 8 === 7) [2.5, 3.5].forEach((o) => por(t + o, 'caixa', 0, 0.2, 0.09));
        }
        if (i === 0 && cheio) por(t, 'prato', 0, 3, 0.1);
      });
      inicio += lista.length * 4;
    });
    eventos.sort((a, b) => a.tempo - b.tempo);
    return { eventos, total: inicio };
  }

  // Os instrumentos: devolve tocar(evento, quando, segundosPorTempo)
  function criarInstrumentos(ac, destino, ondas, chiado) {
    function nota(quando, freq, dur, volume, onda, { freqFinal = null, sustenta = false, vibrato = false } = {}) {
      const osc = ac.createOscillator();
      const env = ac.createGain();
      if (ondas[onda]) osc.setPeriodicWave(ondas[onda]);
      else osc.type = onda;
      osc.frequency.setValueAtTime(freq, quando);
      if (freqFinal) osc.frequency.exponentialRampToValueAtTime(freqFinal, quando + dur);
      // o vibrato só entra nas notas longas, depois do ataque
      if (vibrato && dur > 0.4) {
        const lfo = ac.createOscillator();
        const quanto = ac.createGain();
        lfo.frequency.value = 6;
        quanto.gain.setValueAtTime(0, quando + 0.18);
        quanto.gain.linearRampToValueAtTime(freq * 0.007, quando + 0.35);
        lfo.connect(quanto);
        quanto.connect(osc.frequency);
        lfo.start(quando);
        lfo.stop(quando + dur);
      }
      env.gain.setValueAtTime(0.0001, quando);
      env.gain.linearRampToValueAtTime(volume, quando + 0.005);
      if (sustenta) {
        env.gain.linearRampToValueAtTime(volume * 0.6, quando + dur * 0.8);
        env.gain.linearRampToValueAtTime(0.0001, quando + dur);
      } else {
        env.gain.exponentialRampToValueAtTime(0.0001, quando + dur);
      }
      osc.connect(env);
      env.connect(destino);
      osc.start(quando);
      osc.stop(quando + dur + 0.02);
    }

    function sopro(quando, dur, volume, tipoFiltro, freq) {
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
      env.connect(destino);
      src.start(quando, Math.random() * chiado.duration * 0.9);
      src.stop(quando + dur + 0.02);
    }

    const pulso12 = (q, f, d, v) => nota(q, f, d, v, 'pulso12', { sustenta: true });
    const INSTRUMENTOS = {
      melodia: (q, f, d, v) => nota(q, f, d, v, 'pulso25', { sustenta: true, vibrato: true }),
      segunda: pulso12,
      acompanhamento: pulso12,
      arpejo: pulso12,
      baixo: (q, f, d, v) => nota(q, f, d, v, 'triangle', { sustenta: true }),
      sino: (q, f, d, v) => {
        nota(q, f, 0.6, v, 'sine');
        nota(q, f * 2.76, 0.18, v * 0.35, 'sine');
      },
      guizo: (q, f, d, v) => {
        sopro(q, 0.07, v, 'highpass', 7500);
        nota(q, 5400, 0.06, v * 0.12, 'sine');
        nota(q, 6730, 0.06, v * 0.1, 'sine');
      },
      bumbo: (q, f, d, v) => nota(q, 150, 0.13, v, 'sine', { freqFinal: 45 }),
      caixa: (q, f, d, v) => {
        sopro(q, 0.11, v, 'bandpass', 2200);
        nota(q, 190, 0.06, v * 0.5, 'triangle');
      },
      prato: (q, f, d, v) => sopro(q, 1.1, v, 'highpass', 5000),
    };
    return (e, quando, segundos) => INSTRUMENTOS[e.canal](quando, frequencia(e.nota), e.dur * segundos, e.volume);
  }

  // o arranjo de cada estilo (os outros estilos ficam em arquivos próprios)
  const ESTILOS = {
    chiptune: () => ({ compor, criarInstrumentos }),
    noturno: () => TrilhaNoturna,
    banda: () => TrilhaBanda,
    aventura: () => TrilhaAventura,
    acao: () => TrilhaAcao,
    epico: () => TrilhaEpica,
    espiao: () => TrilhaEspiao,
    sonho: () => TrilhaSonho,
    seca: () => TrilhaSeca,
    caminhada: () => TrilhaCaminhada,
  };

  // Um tocador: atualizar(musica, volume), a cada quadro, toca a música em loop; com
  // musica null, ela some num fade e para (pedida de novo depois, recomeça do início)
  const ADIANTE = 0.25; // segundos de notas agendados à frente do relógio
  const FADE = 0.8;

  function criarTocador(ac, saida, ondas, chiado) {
    let atual = null; // { musica, eventos, total, ganho, tocar, inicio, i, volta, alvo, fim }

    function comecar(musica) {
      const ganho = ac.createGain();
      ganho.gain.value = 0;
      ganho.connect(saida);
      const estilo = ESTILOS[musica.estilo || 'chiptune']();
      atual = {
        musica, ...estilo.compor(musica), ganho, tocar: estilo.criarInstrumentos(ac, ganho, ondas, chiado),
        inicio: ac.currentTime + 0.1, i: 0, volta: 0, alvo: 0, fim: null, acabou: false,
      };
    }

    function volumePara(alvo, constante) {
      if (atual.alvo === alvo) return;
      atual.alvo = alvo;
      atual.ganho.gain.cancelScheduledValues(ac.currentTime);
      atual.ganho.gain.setTargetAtTime(alvo, ac.currentTime, constante);
    }

    function atualizar(musica, volume) {
      const agora = ac.currentTime;
      if (!atual && musica) comecar(musica);
      if (!atual) return;
      if (musica === atual.musica) {
        atual.fim = null;
        volumePara(volume, 0.12);
      } else {
        volumePara(0, FADE / 5);
        if (atual.fim === null) atual.fim = agora + FADE;
        if (agora >= atual.fim) {
          atual.ganho.disconnect();
          atual = null;
          return;
        }
      }
      const segundos = 60 / atual.musica.bpm;
      while (!atual.acabou) {
        const e = atual.eventos[atual.i];
        const quando = atual.inicio + ((atual.musica.balanco ? balanco(e.tempo) : e.tempo) + atual.volta * atual.total) * segundos;
        if (quando > agora + ADIANTE) break;
        // o que ficou para trás (o jogo engasgou) é pulado, para a música não embolar
        if (quando > agora - 0.05) atual.tocar(e, Math.max(quando, agora), segundos);
        atual.i++;
        if (atual.i === atual.eventos.length) {
          atual.i = 0;
          atual.volta++;
          atual.acabou = atual.musica.loop === false;
        }
      }
    }

    // em que segundo da música ela está (null se não é ela que está tocando); segue contando depois do fim
    const posicao = (musica) => (atual && atual.musica === musica && atual.fim === null ? Math.max(0, ac.currentTime - atual.inicio) : null);

    return { atualizar, posicao, estado: () => atual && { nome: atual.musica.nome, volta: atual.volta, acabou: atual.acabou, i: atual.i, alvo: atual.alvo } };
  }

  return { criarTocador, compor };
}());

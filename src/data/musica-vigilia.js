// "Vigília": composição original, noturna. Foi a música da abertura; hoje toca na igreja, em loop (a
// da abertura é a "Prontidão", data/musica-prontidao.js).
// Lenta e quase em silêncio: coragem e resistência, sem agressividade. Em loop.
//
// Aqui só ficam as notas; o arranjo é de engine/systems/trilha-noturna.js. Cada parte tem os
// compassos (4 tempos) no formato [baixo, acorde das cordas, melodia]; a melodia vai em pares
// "nota duração" (em tempos), e o acorde 'sus' é o lá suspenso que se resolve no meio do compasso.

const MUSICA_VIGILIA = {
  nome: 'vigilia',
  estilo: 'noturno',
  bpm: 72,
  loop: true,
  volume: 1.8, // para soar perto da altura do dobrado
  partes: [
    // o vento, uma nota grave parada e o sino da igreja ao longe
    { modo: 'silencio', compassos: [['D2', 'D3 A3', ''], ['D2', 'D3 A3', '']] },
    // a trompa sozinha apresenta o tema
    {
      modo: 'vigilia',
      compassos: [
        ['D2', 'D3 A3 F3', 'A3 1 D4 2 E4 1'],
        ['Bb1', 'D3 F3 Bb3', 'F4 3 E4 .5 D4 .5'],
        ['F2', 'C3 F3 A3', 'C4 2 F4 1 G4 1'],
        ['C2', 'C3 G3 E3', 'E4 3.5'],
        ['D2', 'D3 A3 F3', 'A3 1 D4 2 E4 1'],
        ['Bb1', 'D3 F3 Bb3', 'F4 2 G4 1 A4 1'],
        ['G1', 'D3 G3 Bb3', 'Bb4 2 A4 1 G4 1'],
        ['A1', 'sus', 'A4 2 E4 2'],
      ],
    },
    // o tema no tom maior, até a nota mais alta; termina num respiro
    {
      modo: 'coragem',
      compassos: [
        ['F2', 'C3 F3 A3', 'C4 1 F4 2 G4 1'],
        ['E2', 'C3 G3 E3', 'G4 3 A4 1'],
        ['D2', 'D3 A3 F3', 'A4 1 D5 2 E5 1'],
        ['Bb1', 'D3 F3 Bb3', 'F5 3 E5 .5 D5 .5'],
        ['C2', 'C3 F3 A3', 'C5 2 A4 2'],
        ['G1', 'D3 G3 Bb3', 'Bb4 2 A4 1 G4 1'],
        ['A1', 'sus', 'A4 3'],
      ],
    },
    // a trompa volta sozinha, e o fim é em ré maior
    {
      modo: 'firmeza',
      compassos: [
        ['D2', 'D3 A3 F3', 'A3 1 D4 2 E4 1'],
        ['Bb1', 'D3 F3 Bb3', 'F4 2 E4 1 D4 1'],
        ['G1', 'D3 G3 Bb3', 'D4 2 E4 2'],
        ['D2', 'D3 A3 F#3', 'D4 6'],
        ['', '', ''],
      ],
    },
  ],
  // as badaladas: [tempo, volume]
  sinos: [[0, 0.09], [4, 0.06], [40, 0.05], [68, 0.06], [80, 0.08], [84, 0.045]],
};

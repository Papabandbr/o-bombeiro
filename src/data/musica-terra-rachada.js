// "Terra Rachada": o tema de seca das salas do parque da fase 12, com um leve tom de ação.
// Composição original, em ré: mormaço, chão rachado, vento quente, faísca e estiagem. Em loop.
//
// Aqui só ficam as notas; o arranjo é de engine/systems/trilha-seca.js.
// Compasso de 4 tempos:
// acordes: um por compasso; melodia: compassos separados por '|', com pares "nota duração"
// (em tempos; 'r' é pausa); modo: o arranjo da seção.

const MUSICA_TERRA_RACHADA = {
  nome: 'terra-rachada',
  estilo: 'seca',
  bpm: 100,
  volume: 1.5, // para soar perto da altura do dobrado
  secoes: [
    {
      modo: 'mormaco', acordes: 'Dm Dm Dm C',
      melodia: '|A4 .5 C5 .5 D5 3|r 2 F5 .5 E5 .5 D5 1|C5 .5 D5 .5 G4 3',
    },
    {
      modo: 'chao', acordes: 'Dm Dm C Dm F C Am Dm',
      melodia: 'D4 .75 F4 .25 A4 1 r .5 A4 .5 C5 .5 A4 .5|G4 .5 F4 .5 D4 1 r 2|E4 .75 G4 .25 C5 1 r .5 B4 .5 G4 .5 E4 .5|F4 .5 E4 .5 D4 1 r 2|A4 .75 C5 .25 F5 1 r .5 E5 .5 C5 .5 A4 .5|G4 .5 A4 .5 C5 1 E5 1 r 1|E5 .75 D5 .25 C5 .5 B4 .5 A4 1 C5 1|D5 3 r 1',
    },
    {
      modo: 'vento', acordes: 'D D C D G D C Am',
      melodia: 'A5 1.5 G#5 .5 F#5 1 E5 1|F#5 2 D5 1 r 1|E5 .5 F#5 .5 G5 1 E5 1 C5 1|D5 3 r 1|B5 1.5 A5 .5 G5 1 B5 1|A5 2 F#5 1 D5 1|C5 .5 D5 .5 E5 1 G5 1 E5 1|A5 3 r 1',
    },
    {
      modo: 'faisca', acordes: 'Dm C Dm Dm F C Am Dm',
      melodia: 'D5 .5 A4 .5 D5 .5 F5 .5 E5 .5 D5 .5 C5 .5 A4 .5|C5 .5 G4 .5 C5 .5 E5 .5 D5 .5 C5 .5 B4 .5 G4 .5|A4 .75 D5 .25 F5 1 A5 1.5 r .5|G5 .5 F5 .5 D5 1 r 2|F5 .5 C5 .5 F5 .5 A5 .5 G5 .5 F5 .5 E5 .5 C5 .5|E5 .5 C5 .5 E5 .5 G5 .5 F5 .5 E5 .5 D5 .5 C5 .5|A4 .5 C5 .5 E5 1 D5 .5 C5 .5 B4 .5 C5 .5|D5 3 r 1',
    },
    {
      modo: 'estiagem', acordes: 'Dm C G Dm',
      melodia: 'D5 3 C5 1|G4 4|B4 2 D5 2|A4 3 r 1',
    },
  ],
};

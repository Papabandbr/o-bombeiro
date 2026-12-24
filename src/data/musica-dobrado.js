// O dobrado da sala de treinamento do quartel: uma marcha de banda militar, em 8 bits.
// Composição original, na forma tradicional: chamada, tema em dó menor, canto dos graves,
// o tema de novo, trio em lá bemol maior (suave e depois com a banda toda) e a volta. Em loop.
//
// Aqui só ficam as notas; o arranjo é de engine/systems/trilha-banda.js. Compasso de 2 tempos:
// acordes: um por compasso; melodia: compassos separados por '|', com pares "nota duração"
// (em tempos; 'r' é pausa); modo: que instrumentos tocam na seção.

const MUSICA_DOBRADO = (function () {
  const TEMA = 'G4 .75 C5 .25 C5 .5 D5 .5|Eb5 1 D5 .5 C5 .5|B4 .75 D5 .25 D5 .5 Eb5 .5|F5 1.5 r .5'
    + '|F5 .75 D5 .25 B4 .5 G4 .5|Ab4 .5 B4 .5 D5 .5 F5 .5|Eb5 .75 D5 .25 C5 .5 Eb5 .5|G5 1.5 r .5'
    + '|G4 .75 C5 .25 C5 .5 D5 .5|E5 1 D5 .5 C5 .5|F5 .75 G5 .25 Ab5 .5 F5 .5|C5 1.5 r .5'
    + '|Eb5 .75 D5 .25 C5 .5 G5 .5|F5 .75 D5 .25 B4 .5 D5 .5|C5 .5 G4 .25 G4 .25 C5 .5 Eb5 .5|C5 1 r 1';
  const GRAVES = 'Eb3 .75 Bb2 .25 Eb3 .5 G3 .5|Bb3 1 G3 .5 Eb3 .5|F3 .75 D3 .25 Bb2 .5 D3 .5|F3 1.5 r .5'
    + '|Bb3 .75 Ab3 .25 F3 .5 D3 .5|Bb2 .5 C3 .5 D3 .5 F3 .5|G3 .75 F3 .25 Eb3 .5 F3 .5|G3 1.5 r .5'
    + '|Eb3 .75 Bb2 .25 Eb3 .5 G3 .5|Bb3 1 Db4 .5 Bb3 .5|C4 .75 Bb3 .25 Ab3 .5 C4 .5|Eb4 1.5 r .5'
    + '|Bb3 .75 G3 .25 Eb3 .5 G3 .5|F3 .75 D3 .25 Bb2 .5 D3 .5|Eb3 .5 Bb2 .25 Bb2 .25 Eb3 .5 G3 .5|Eb3 1 r 1';
  const TRIO = 'C5 1 Eb5 1|Ab5 1.5 G5 .5|F5 1 Db5 1|Bb4 2|Bb4 1 Db5 1|G5 1.5 F5 .5|Eb5 1 C5 1|Eb5 2'
    + '|C5 1 Eb5 1|Gb5 1.5 F5 .5|F5 1 Ab5 1|Db5 2|C5 1 Eb5 1|Db5 1 Bb4 1|Ab4 1 C5 1|Ab4 1.5 r .5';
  const ACORDES_TEMA = 'Cm Cm G7 G7 G7 G7 Cm Cm Cm C7 Fm Fm Cm G7 Cm Cm';
  const ACORDES_GRAVES = 'Eb Eb Bb7 Bb7 Bb7 Bb7 Eb Eb Eb Eb7 Ab Ab Eb Bb7 Eb Eb';
  const ACORDES_TRIO = 'Ab Ab Eb7 Eb7 Eb7 Eb7 Ab Ab Ab Ab7 Db Db Ab Eb7 Ab Ab';

  return {
    nome: 'dobrado',
    estilo: 'banda',
    bpm: 116,
    secoes: [
      {
        modo: 'chamada', acordes: 'Cm Cm G7 G7',
        melodia: 'G4 .5 G4 .25 G4 .25 C5 .5 Eb5 .5|D5 .5 C5 .5 B4 .5 C5 .5|G4 .5 G4 .25 G4 .25 D5 .5 F5 .5|G5 1 G4 .5 r .5',
      },
      { modo: 'tema', acordes: ACORDES_TEMA, melodia: TEMA },
      { modo: 'graves', acordes: ACORDES_GRAVES, melodia: GRAVES },
      { modo: 'temaCheio', acordes: ACORDES_TEMA, melodia: TEMA },
      { modo: 'trio', acordes: ACORDES_TRIO, melodia: TRIO },
      { modo: 'trioCheio', acordes: ACORDES_TRIO, melodia: TRIO },
      // de volta ao dó menor, e a música recomeça
      { modo: 'chamada', acordes: 'G7 G7', melodia: 'G4 .5 G4 .25 G4 .25 B4 .5 D5 .5|F5 .5 D5 .5 G4 1' },
    ],
  };
}());

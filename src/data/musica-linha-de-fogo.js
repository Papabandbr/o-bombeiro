// "Linha de Fogo": o tema de ação das missões com fogo (fases 1 - F, 2 - F, 4 e 11).
// Composição original, em mi menor: alerta, ação (duas vezes), perigo, coragem e a corrida que
// devolve ao começo. Em loop.
//
// Aqui só ficam as notas; o arranjo é de engine/systems/trilha-acao.js. Compasso de 4 tempos:
// acordes: um por compasso; melodia: compassos separados por '|', com pares "nota duração"
// (em tempos; 'r' é pausa); modo: o arranjo da seção.

const MUSICA_LINHA_DE_FOGO = (function () {
  const TEMA = 'E4 .5 G4 .5 B4 1 r .5 B4 .5 A4 .5 G4 .5|B4 1.5 E5 1.5 D5 1|C5 .5 B4 .5 G4 1 r .5 G4 .5 C5 .5 E5 .5'
    + '|D5 1.5 A4 1.5 F#4 1|E4 .5 G4 .5 B4 1 r .5 B4 .5 D5 .5 B4 .5|';

  return {
    nome: 'linha-de-fogo',
    estilo: 'acao',
    bpm: 156,
    volume: 0.65, // para soar na mesma altura do dobrado
    secoes: [
      { modo: 'alerta', acordes: 'Em Em C B7', melodia: '||r 2 E4 .5 G4 1.5|F#4 1 A4 1 B4 1 D#5 1' },
      {
        modo: 'acao', acordes: 'Em Em C D Em G Am B7',
        melodia: TEMA + 'G5 1.5 F#5 .5 D5 1 B4 1|C5 .5 D5 .5 E5 1 C5 .5 B4 .5 A4 1|B4 1 D#5 1 F#5 1.5 r .5',
      },
      {
        modo: 'acao', acordes: 'Em Em C D Em C D Em',
        melodia: TEMA + 'E5 1.5 D5 .5 C5 1 G4 1|A4 .5 B4 .5 D5 1 F#5 1 D5 1|E5 3 r 1',
      },
      {
        modo: 'perigo', acordes: 'Am Am Em Em F F B7 B7',
        melodia: 'A4 .5 r .5 A4 .5 C5 .5 r .5 B4 .5 A4 1|E4 2 r 2|G4 .5 r .5 G4 .5 B4 .5 r .5 A4 .5 G4 1|E4 2 r 2'
          + '|A4 .5 r .5 A4 .5 C5 .5 r .5 C5 .5 F5 1|E5 1 C5 1 A4 2|D#5 1 F#5 1 A5 1 F#5 1'
          + '|B4 .5 C#5 .5 D#5 .5 E5 .5 F#5 .5 G5 .5 A5 .5 B5 .5',
      },
      {
        modo: 'coragem', acordes: 'C D Em G C D Em B7',
        melodia: 'G5 2.5 E5 .5 C5 1|F#5 2.5 D5 .5 A4 1|G5 1.5 F#5 .5 E5 1 B4 1|D5 3 r 1'
          + '|E5 1.5 F#5 .5 G5 2|A5 1.5 G5 .5 F#5 1 D5 1|B5 3 A5 .5 G5 .5|F#5 2 D#5 1 B4 1',
      },
      { modo: 'corrida', acordes: 'Em Em C B7', melodia: '|||r 2 B4 .5 D#5 .5 F#5 .5 A5 .5' },
    ],
  };
}());

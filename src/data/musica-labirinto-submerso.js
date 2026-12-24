// "Labirinto Submerso": o tema de sonho e mistério do esgoto da fase 10, exclusivo dele (a rua
// fica só com a chuva). Composição original: acordes que andam em círculo sem chegar em casa,
// um som que desce sem fim, caixinha de música e gotas. Em loop.
//
// Aqui só ficam as notas; o arranjo é de engine/systems/trilha-sonho.js. Compasso de 4 tempos:
// acordes: um por compasso; melodia: compassos separados por '|', com pares "nota duração"
// (em tempos; 'r' é pausa); modo: o arranjo da seção.

const MUSICA_LABIRINTO_SUBMERSO = {
  nome: 'labirinto-submerso',
  estilo: 'sonho',
  bpm: 66,
  volume: 0.4, // para soar na altura das outras músicas
  secoes: [
    { modo: 'descida', acordes: 'C Ab E C', melodia: '|||' },
    {
      modo: 'caixinha', acordes: 'C Ab E C Ab E C Ab E',
      melodia: 'E5 1 G5 1 B5 2|C6 1.5 G5 .5 Eb5 2|D#5 1 G#5 1 B5 2|B5 1 G5 1 E5 1 D5 1|Eb5 1.5 G5 .5 C6 2'
        + '|B5 1 G#5 1 F#5 2|G5 1 E5 1 B4 2|C5 1 Eb5 1 G5 1 Bb5 1|G#5 3 r 1',
    },
    {
      modo: 'correnteza', acordes: 'Am Fm C#m Am Fm C#m',
      melodia: 'E4 2 C5 1 B4 1|Ab4 3 C5 1|G#4 2 E5 1 D#5 1|E5 2 C5 1 A4 1|C5 3 Eb5 1|E5 1 D#5 1 C#5 2',
    },
    {
      modo: 'reflexo', acordes: 'C Ab E C Ab E C Ab E',
      melodia: 'B4 1 G4 1 E4 2|Eb4 1.5 G4 .5 C5 2|B4 1 G#4 1 D#5 2|E5 1 G5 1 B5 1 G5 1|G5 1.5 Eb5 .5 C5 2'
        + '|D#5 1 B4 1 G#4 2|E5 2 B4 2|G5 2 Eb5 1 C5 1|B4 3 r 1',
    },
    {
      modo: 'semSaida', acordes: 'W1 W2 W1 W2',
      melodia: 'E5 1 F#5 1 G#5 1 Bb5 1|C6 2 Bb5 1 G#5 1|F#5 1 E5 1 D5 1 C5 1|Bb4 3 r 1',
    },
  ],
};

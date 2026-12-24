// "Sigilo Absoluto": o tema de espionagem das fases 5, 6 e 9. Composição original, em lá menor,
// com balanço: espreita, disfarce, rede, na ponta dos pés e fuga. Em loop.
//
// Aqui só ficam as notas; o arranjo (e o balanço) é de engine/systems/trilha-espiao.js.
// Compasso de 4 tempos:
// acordes: um por compasso; melodia: compassos separados por '|', com pares "nota duração"
// (em tempos; 'r' é pausa); modo: o arranjo da seção.

const MUSICA_SIGILO_ABSOLUTO = {
  nome: 'sigilo-absoluto',
  estilo: 'espiao',
  bpm: 118,
  volume: 0.6, // para soar na mesma altura do dobrado
  secoes: [
    { modo: 'espreita', acordes: 'Am Am Bb E7', melodia: '|||' },
    {
      modo: 'disfarce', acordes: 'Am Am F E7 Am Am Bb E7',
      melodia: 'r .5 A3 .5 C4 .5 E4 1 D#4 .5 E4 1|C4 .5 A3 .5 r 1 G3 .5 G#3 .5 A3 1|r .5 F3 .5 A3 .5 C4 1 B3 .5 C4 1'
        + '|B3 .5 G#3 .5 r 1 E3 .5 G#3 .5 B3 1|r .5 A3 .5 C4 .5 E4 1 D#4 .5 E4 1|G4 .5 E4 .5 r 1 D4 .5 D#4 .5 E4 1'
        + '|F4 1.5 D4 .5 Bb3 1 D4 1|E4 .5 F4 .5 E4 .5 D4 .5 G#3 1 r 1',
    },
    {
      modo: 'rede', acordes: 'Am F Dm E7 Am F Bb E7',
      melodia: 'E5 1.5 C5 .5 A4 1 B4 .5 C5 .5|A4 2.5 r .5 G4 .5 A4 .5|F5 1.5 D5 .5 A4 1 C5 .5 D5 .5|B4 2.5 r 1.5'
        + '|E5 1.5 C5 .5 A4 1 C5 .5 E5 .5|A5 2 G5 .5 F5 .5 C5 1|D5 1 F5 1 Bb5 1 A5 .5 F5 .5|G#5 2 E5 1 r 1',
    },
    {
      modo: 'pontaDosPes', acordes: 'Am Am Dm E7',
      melodia: 'A4 .5 r .5 C5 .5 r .5 B4 .5 r .5 G#4 .5 r .5|A4 .5 r .5 E4 .5 r 2.5'
        + '|D5 .5 r .5 F5 .5 r .5 E5 .5 r .5 D5 .5 r .5|B4 .5 r .5 G#4 .5 r .5 E4 .5 r 1.5',
    },
    {
      modo: 'fuga', acordes: 'Am Am F E7 Am Dm E7 Am',
      melodia: 'A4 .5 C5 .5 E5 1 r .5 D#5 .5 E5 1|G5 .5 E5 .5 r 1 C5 .5 B4 .5 A4 1|F5 1 C5 .5 A4 .5 r 1 C5 .5 A4 .5'
        + '|G#4 .5 B4 .5 E5 1 r 2|A4 .5 C5 .5 E5 1 r .5 D#5 .5 E5 1|F5 .5 A5 .5 r .5 F5 .5 D5 1 A4 1'
        + '|B4 .5 D5 .5 E5 .5 G#5 .5 B5 1 G#5 1|A5 .5 r .5 E5 .5 r .5 A4 .5 r 1.5',
    },
  ],
};

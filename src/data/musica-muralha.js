// "Muralha": o tema de ação e coragem, sem pressa, das fases 7 e 8. Composição original, em si
// menor e ré maior: tambores, tema, avanço, a muralha (o auge) e um fôlego. Em loop.
//
// Aqui só ficam as notas; o arranjo é de engine/systems/trilha-epica.js. O "tempo" é uma
// tercina (104 batidas por minuto, 12 tercinas por compasso):
// acordes: um por compasso; melodia: compassos separados por '|', com pares "nota duração"
// ('r' é pausa); modo: o arranjo da seção.

const MUSICA_MURALHA = {
  nome: 'muralha',
  estilo: 'epico',
  bpm: 312, // 104 x 3
  volume: 0.5, // para soar na mesma altura do dobrado
  secoes: [
    { modo: 'tambores', acordes: 'Bm Bm G A', melodia: '|||' },
    {
      modo: 'tema', acordes: 'Bm G D A Bm G Em F#',
      melodia: 'B3 6 F#4 6|G4 6 D4 6|F#4 6 A4 6|E4 12|B3 6 F#4 6|B4 9 A4 3|G4 6 F#4 3 E4 3|F#4 12',
    },
    {
      modo: 'avanco', acordes: 'Bm A G A Bm D Em F#',
      melodia: 'D5 6 C#5 3 B4 3|C#5 6 A4 6|B4 6 A4 3 G4 3|A4 9 r 3|D5 6 C#5 3 D5 3|F#5 9 D5 3|E5 6 D5 3 B4 3|C#5 9 r 3',
    },
    {
      modo: 'muralha', acordes: 'D A Bm G D A G A',
      melodia: 'F#5 9 E5 3|E5 6 C#5 6|D5 9 C#5 3|B4 12|A4 3 D5 3 F#5 6|A5 9 E5 3|G5 6 D5 6|E5 9 r 3',
    },
    { modo: 'folego', acordes: 'Bm G Em F#', melodia: 'B3 12|D4 12|E4 6 G4 6|F#4 9 r 3' },
  ],
};

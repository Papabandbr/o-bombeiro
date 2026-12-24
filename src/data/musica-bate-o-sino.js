// "Bate o Sino" (Jingle Bells, J. Pierpont, 1857: domínio público), em versão animada de 8 bits.
// Toca no quartel enfeitado para o Natal (ver Natal.musica em data/natal-quartel.js).
//
// Aqui só ficam as notas; quem toca é engine/systems/trilha.js. Cada seção:
// - tom: semitons acima do dó (o refrão final sobe um tom);
// - acordes: um por compasso (4 tempos);
// - melodia: compassos separados por '|', cada um com pares "nota duração" (em tempos);
// - modo: 'abre' (só guizos e sinos), 'verso', 'refrao', 'virada' (rufar da caixa) ou 'final'.

const MUSICA_BATE_O_SINO = (function () {
  const VERSO = 'G4 1 E5 1 D5 1 C5 1|G4 3 G4 .5 G4 .5|G4 1 E5 1 D5 1 C5 1|A4 4'
    + '|A4 1 F5 1 E5 1 D5 1|B4 4|G5 1 G5 1 F5 1 D5 1|E5 4'
    + '|G4 1 E5 1 D5 1 C5 1|G4 4|G4 1 E5 1 D5 1 C5 1|A4 3 A4 1'
    + '|A4 1 F5 1 E5 1 D5 1|G5 1 G5 1 G5 1 G5 1|A5 1 G5 1 F5 1 D5 1|C5 2 G5 2';
  const REFRAO = 'E5 1 E5 1 E5 2|E5 1 E5 1 E5 2|E5 1 G5 1 C5 1.5 D5 .5|E5 4'
    + '|F5 1 F5 1 F5 1.5 F5 .5|F5 1 E5 1 E5 1 E5 .5 E5 .5|E5 1 D5 1 D5 1 E5 1|D5 2 G5 2'
    + '|E5 1 E5 1 E5 2|E5 1 E5 1 E5 2|E5 1 G5 1 C5 1.5 D5 .5|E5 4'
    + '|F5 1 F5 1 F5 1.5 F5 .5|F5 1 E5 1 E5 1 E5 .5 E5 .5|G5 1 G5 1 F5 1 D5 1|C5 4';
  const ACORDES_VERSO = 'C C C F F G G C C C C F F G G C';
  const ACORDES_REFRAO = 'C C C C F C D G C C C C F C G C';

  return {
    nome: 'bate-o-sino',
    bpm: 196,
    balanco: true, // as colcheias com um leve balanço
    secoes: [
      // os dois primeiros compassos: só os guizos do trenó chegando
      { tom: 0, modo: 'abre', acordes: 'C C G C', melodia: '||G5 1 G5 1 F5 1 D5 1|C5 4' },
      { tom: 0, modo: 'verso', acordes: ACORDES_VERSO, melodia: VERSO },
      { tom: 0, modo: 'refrao', acordes: ACORDES_REFRAO, melodia: REFRAO },
      { tom: 2, modo: 'virada', acordes: 'G G', melodia: 'G4 .5 B4 .5 D5 .5 F5 .5 G5 1 F5 1|G5 1 F5 1 D5 1 B4 1' },
      { tom: 2, modo: 'final', acordes: ACORDES_REFRAO, melodia: REFRAO },
      // de volta ao tom do começo, e a música recomeça
      { tom: 0, modo: 'virada', acordes: 'G G', melodia: 'G5 .5 F5 .5 D5 .5 B4 .5 G4 1 G4 1|A4 1 B4 1 G4 2' },
    ],
  };
}());

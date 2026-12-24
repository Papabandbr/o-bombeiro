// "Mão Estendida": a música dos créditos finais. Composição original, em fá maior (o fim sobe para
// sol maior): alguém caminha assobiando na calçada, outros vão se juntando, volta o tema do herói
// da "Prontidão" e, no fim, a rua inteira canta. Toca uma vez só, com final próprio: é ela que dá a
// duração dos créditos (engine/scenes/creditos.js).
//
// Aqui só ficam as notas; o arranjo é de engine/systems/trilha-caminhada.js. Compasso de 4 tempos:
// acordes: um por compasso; melodia: compassos separados por '|' (podem ser vazios), com pares
// "nota duração" (em tempos; 'r' é pausa); modo: o arranjo da seção; tom: semitons acima.

const MUSICA_MAO_ESTENDIDA = (function () {
  const TEMA = 'r .5 C5 .5 C5 .5 D5 .5 C5 1 A4 1|C#5 1.5 D5 .5 E5 2|r .5 F5 .5 F5 .5 E5 .5 D5 1 A4 1'
    + '|C5 1.5 D5 .5 Eb5 2|D5 1 F5 1.5 D5 .5 Bb4 1|Db5 1 F5 1.5 Db5 .5 Bb4 1|';
  // o tema termina de dois jeitos: em aberto e concluído
  const ABRE = { acordes: 'F A7 Dm F7 Bb Bbm F C7', melodia: `${TEMA}C5 .5 A4 .5 F4 1 G4 1 A4 1|G4 3 r 1` };
  const FECHA = { acordes: 'F A7 Dm F7 Bb Bbm C7 F', melodia: `${TEMA}A4 1 C5 1 Bb4 1 G4 1|F4 3 r 1` };

  return {
    nome: 'mao-estendida',
    estilo: 'caminhada',
    bpm: 96,
    loop: false,
    volume: 2,
    secoes: [
      { modo: 'passos', tom: 0, acordes: 'F A7 Dm C7', melodia: '|||' },
      { modo: 'assobio', tom: 0, ...ABRE },
      { modo: 'dupla', tom: 0, ...FECHA },
      // o tema do herói, da abertura do jogo
      {
        modo: 'heroi',
        tom: 0,
        acordes: 'F Bb F C7 Dm Bb C7 F',
        melodia: 'F4 1.5 C5 .5 C5 2|D5 1.5 C5 .5 Bb4 1 D5 1|C5 2 A4 1 F4 1|G4 3 r 1'
          + '|F4 1.5 D5 .5 D5 2|F5 1.5 E5 .5 D5 1 Bb4 1|C5 1 D5 1 E5 1 G5 1|F5 3 r 1',
      },
      {
        modo: 'rua',
        tom: 0,
        acordes: 'Bb C7 Am Dm Gm C7 F C7',
        melodia: 'D5 1.5 C5 .5 Bb4 1 D5 1|E5 1.5 D5 .5 C5 1 E5 1|G5 1 E5 1 C5 1.5 E5 .5|F5 2 D5 1 r 1'
          + '|Bb4 .5 D5 .5 G5 1 F5 1 D5 1|E5 1 G5 1 Bb5 1 G5 1|A5 3 G5 .5 F5 .5|G5 1 E5 1 C5 1 r 1',
      },
      { modo: 'todos', tom: 0, ...ABRE },
      { modo: 'todosComSinos', tom: 2, ...FECHA },
      // os outros se despedem, e o assobio segue sozinho
      {
        modo: 'despedida',
        tom: 2,
        acordes: 'Bb Bbm F C7 F F',
        melodia: 'D5 1 F5 1.5 D5 .5 Bb4 1|Db5 1 F5 1.5 Db5 .5 Bb4 1|C5 .5 A4 .5 F4 1 G4 1 A4 1|C5 2 r 2'
          + '|r .5 C5 .5 C5 .5 D5 .5 C5 1 F5 1|A5 3.5 r .5',
      },
    ],
  };
}());

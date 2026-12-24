// "Prontidão": a música da abertura (a tela inicial, com a cidade à noite). Composição original.
// O suspense do próximo desafio, a coragem e a alegria da vitória: o tema do herói nasce em ré
// menor e volta em ré maior. Toca uma vez só, com final próprio.
//
// Aqui só ficam as notas; o arranjo é de engine/systems/trilha-aventura.js. Compasso de 4 tempos:
// acordes: um por compasso; melodia: compassos separados por '|' (podem ser vazios), com pares
// "nota duração" (em tempos; 'r' é pausa); modo: o arranjo da seção.

const MUSICA_PRONTIDAO = {
  nome: 'prontidao',
  estilo: 'aventura',
  bpm: 128,
  loop: false,
  volume: 3, // na tela inicial não há falas para encobrir: mais alta que a música das salas
  secoes: [
    {
      modo: 'suspense',
      acordes: 'Dm Dm Bb Bb Gm Gm A7 A7',
      melodia: '|r 2 D4 .5 A4 1.5||r 2 D4 .5 Bb4 1.5||r 2 D4 .5 G4 1.5'
        + '|E4 1 F4 1 E4 1 C#4 1|A3 .5 B3 .5 C#4 .5 D4 .5 E4 .5 F4 .5 G4 .5 A4 .5',
    },
    {
      modo: 'coragem',
      acordes: 'Dm Bb F C Dm Bb Gm A7',
      melodia: 'D4 1.5 A4 .5 A4 2|Bb4 1.5 A4 .5 F4 1 Bb4 1|A4 2 F4 1 C4 1|E4 3 r 1'
        + '|D4 1.5 A4 .5 A4 2|D5 1.5 C5 .5 Bb4 1 F4 1|Bb4 1 A4 1 G4 1 Bb4 1|A4 2 C#5 1 E5 1',
    },
    // tudo recua, sobe correndo e silencia: o fôlego antes de entrar
    {
      modo: 'respiro',
      acordes: 'A7 A7',
      melodia: 'E5 2 r 2|A4 .5 B4 .5 C#5 .5 D5 .5 E5 .5 r 1.5',
    },
    {
      modo: 'alegria',
      acordes: 'D G D A Bm G A D G A F#m Bm G A D D',
      melodia: 'D4 1.5 A4 .5 A4 2|B4 1.5 A4 .5 G4 1 B4 1|A4 2 F#4 1 D4 1|E4 3 r 1'
        + '|D4 1.5 B4 .5 B4 2|D5 1.5 C#5 .5 B4 1 G4 1|A4 1 B4 1 C#5 1 E5 1|D5 3 r 1'
        + '|B4 .5 C#5 .5 D5 1 D5 1 B4 1|C#5 .5 D5 .5 E5 1 E5 1 C#5 1|A4 .5 B4 .5 C#5 1 F#5 1 C#5 1|D5 2 B4 2'
        + '|B4 1 D5 1 G5 1.5 F#5 .5|E5 1 C#5 1 E5 1 F#5 .5 G5 .5|F#5 1 D5 1 A4 1 D5 1|D5 3 r 1',
    },
    {
      modo: 'final',
      acordes: 'Bb C D D',
      melodia: 'D5 2 F5 2|E5 2 G5 2|F#5 3.5 r .5|D5 .5 r 3.5',
    },
  ],
};

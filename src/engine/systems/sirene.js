// Sirene de emergência do quartel: acionada pela botoeira da parede, fica uivando e
// girando o giroflex até alguém desligar. Enquanto toca, a luz do ambiente pulsa entre
// a luz natural e o vermelho.

const Sirene = (function () {
  const CICLO_LUZ = 1.2; // segundos entre um pico de vermelho e o próximo
  const DEGRAUS_LUZ = 5; // a luz muda em degraus, como as paletas do SNES, e não num degradê liso
  const PARTIDA = 0.6; // o vermelho vai "acendendo" nos primeiros instantes
  const GIROS_POR_SEGUNDO = 1.6; // velocidade do espelho do giroflex

  let ligada = false;
  let t = 0;
  let volume = 1; // 0..1: baixa aos poucos na ida para a missão (ver main.js)

  function reiniciar() {
    ligada = false;
    t = 0;
    volume = 1;
  }

  // silenciosa: sem o "clac" da botoeira (ex.: um jogo carregado com a sirene da missão acionada)
  function ligar(silenciosa = false) {
    ligada = true;
    t = 0;
    volume = 1;
    if (!silenciosa) Som.botaoAlarme();
  }

  function desligar() {
    ligada = false;
    Som.botaoAlarme();
  }

  // chamado a cada quadro de jogo (fora do menu): conta o tempo e pede o uivo
  function atualizar(dt) {
    if (!ligada) return;
    t += dt;
    Som.sirene({ t, volume });
  }

  // força do vermelho no ambiente agora: 0 (luz natural) .. 1 (vermelho pleno)
  function luz() {
    if (!ligada) return 0;
    const onda = 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / CICLO_LUZ);
    const partida = Math.min(1, t / PARTIDA);
    return Math.round(onda * partida * DEGRAUS_LUZ) / DEGRAUS_LUZ;
  }

  // ângulo do espelho do giroflex (radianos): de frente para a tela quando o cosseno é 1
  const giro = () => t * GIROS_POR_SEGUNDO * 2 * Math.PI;

  return {
    reiniciar,
    ligar,
    desligar,
    atualizar,
    luz,
    giro,
    ligada: () => ligada,
    definirVolume: (v) => { volume = Math.max(0, Math.min(1, v)); },
  };
}());

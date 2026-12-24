// Central de rádio do quartel: com a estação ligada, as chamadas de emergência caem
// no telefone vermelho da mesa. Depois de um tempo sorteado ele toca ("triiim", pausa,
// "triiim"...) e vibra na mesa; se ninguém atender até o último toque, o sargento
// fica sabendo.
//
// desligada -> (On) sintonizando -> aguardando -> tocando -> atendida (desliga sozinha)
//                                                         -> ninguém atendeu (desligada)

const CentralRadio = (function () {
  const DURACAO_CHIADO = 2; // chiado do rádio ao ligar, antes da mensagem
  const DURACAO_TRIM = 1.2; // cada toque do telefone
  const DURACAO_PAUSA = 1; // silêncio entre um toque e outro
  const MAX_TOQUES = 5;
  // quanto tempo (em segundos) o telefone demora para tocar depois que a estação liga
  const ESPERAS = [
    { segundos: 10, chance: 0.35 },
    { segundos: 15, chance: 0.35 },
    { segundos: 20, chance: 0.2 },
    { segundos: 30, chance: 0.1 },
  ];

  let estado = 'desligada'; // desligada | sintonizando | aguardando | tocando
  let tempo = 0;
  let toques = 0;
  let t = 0;

  function sortearEspera() {
    let r = Math.random();
    for (const e of ESPERAS) {
      if (r < e.chance) return e.segundos;
      r -= e.chance;
    }
    return ESPERAS[ESPERAS.length - 1].segundos;
  }

  function reiniciar() {
    estado = 'desligada';
    tempo = 0;
    toques = 0;
  }

  function ligar() {
    estado = 'sintonizando';
    tempo = DURACAO_CHIADO;
    Som.chiadoRadio(DURACAO_CHIADO);
  }

  function desligar() {
    estado = 'desligada';
    Som.radioDesliga();
  }

  // regra geral: atendido o telefone, a estação desliga; para tocar de novo, é preciso ligá-la
  function atender() {
    estado = 'desligada';
    Som.telefoneAtender();
  }

  function tocar() {
    toques += 1;
    tempo = DURACAO_TRIM + DURACAO_PAUSA;
    Som.telefoneTrim(DURACAO_TRIM);
  }

  // devolve o que aconteceu neste quadro: 'sintonizou', 'ninguemAtendeu' ou null
  function atualizar(dt) {
    t += dt;
    if (estado === 'desligada') return null;
    tempo -= dt;
    if (tempo > 0) return null;

    if (estado === 'sintonizando') {
      estado = 'aguardando';
      tempo = sortearEspera();
      return 'sintonizou';
    }
    if (estado === 'aguardando') {
      estado = 'tocando';
      toques = 0;
      tocar();
    } else if (estado === 'tocando') {
      if (toques >= MAX_TOQUES) {
        estado = 'desligada';
        return 'ninguemAtendeu';
      }
      tocar();
    }
    return null;
  }

  // o "triiim" está soando agora (e não na pausa entre dois toques)
  const vibrando = () => estado === 'tocando' && tempo > DURACAO_PAUSA;

  // deslocamento do telefone vermelho: treme de um lado para o outro e o fone pula
  function tremorTelefone() {
    if (!vibrando()) return { x: 0, y: 0 };
    return {
      x: Math.floor(t * 30) % 2 ? 1 : -1,
      y: Math.floor(t * 15) % 2 ? -1 : 0,
    };
  }

  return {
    reiniciar,
    ligar,
    desligar,
    atender,
    atualizar,
    vibrando,
    tremorTelefone,
    ligada: () => estado !== 'desligada',
    sintonizando: () => estado === 'sintonizando',
    tocando: () => estado === 'tocando',
    tempo: () => t,
  };
}());

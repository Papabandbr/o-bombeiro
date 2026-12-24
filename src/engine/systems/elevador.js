// Elevador: uma cabine só, que anda entre os andares de um prédio. Os mapas que têm a
// porta dele trazem "elevador" nos dados (ver fase.js); aqui fica só o estado da cabine:
// em que andar está, para onde vai e quanto a porta está aberta.
//
// parado (porta fechada) -> (chamado de outro andar) andando -> abrindo -> aberto
// aberto -> (escolhido um andar lá dentro, ou ninguém na porta por um tempo) fechando
// fechando -> com passageiro: andando -> trocando (a cena muda para o hall de chegada)
//             -> abrindo -> aberto; sem passageiro: parado
//
// Sem energia, a cabine fica como está: não anda, não abre e não fecha.

const Elevador = (function () {
  const TEMPO_ANDAR = 1.5; // segundos para subir ou descer um andar
  const TEMPO_PORTA = 0.7; // segundos para a porta abrir ou fechar
  const ESPERA_FECHAR = 4; // aberta e sem ninguém na porta, fecha sozinha depois disso

  let pos; // andar em que a cabine está (quebrado enquanto anda entre dois)
  let destino;
  let estado;
  let porta; // 0 = fechada, 1 = toda aberta
  let passageiro; // o herói vai dentro: a porta fecha e a viagem só termina no hall de chegada
  let ocioso;

  function reiniciar() {
    pos = 0;
    destino = 0;
    estado = 'parado';
    porta = 0;
    passageiro = false;
    ocioso = 0;
  }
  reiniciar();

  // ao entrar no prédio, a cabine está parada num andar qualquer
  function sortear(andares) {
    reiniciar();
    pos = Math.floor(Math.random() * andares);
    destino = pos;
  }

  function abrir() {
    estado = 'abrindo';
    Som.elevadorChegou();
    Som.elevadorPorta();
  }

  function fechar() {
    estado = 'fechando';
    Som.elevadorPorta();
  }

  // a sala mudou e a porta tinha ficado aberta: ela se fecha sem ninguém ver
  function fecharLonge() {
    if (passageiro || estado === 'parado' || estado === 'andando') return;
    estado = 'parado';
    porta = 0;
  }

  // chamado pela botoeira do andar "andar": a cabine vem até ele e abre a porta
  function chamar(andar) {
    if (estado !== 'parado') return;
    if (pos === andar) {
      abrir();
      return;
    }
    destino = andar;
    estado = 'andando';
  }

  // escolhido um andar no painel de dentro: a porta fecha e a cabine leva o herói
  function partir(andar) {
    if (estado !== 'aberto' || andar === pos) return;
    destino = andar;
    passageiro = true;
    fechar();
  }

  // a cena já mudou para o hall de chegada: agora sim a porta abre
  function chegar() {
    passageiro = false;
    abrir();
  }

  // andar: o andar do hall em que o herói está (null fora dos halls); energia: se o
  // prédio tem energia; naPorta: o herói está no vão da porta ou dentro da cabine.
  // Devolve 'trocar' quando a cabine chega com o herói dentro (hora de mudar de sala)
  // e 'fechou' no quadro em que a porta termina de fechar com ele dentro (a viagem começa)
  function atualizar(dt, { andar, energia, naPorta }) {
    if (!energia) return null;
    if (estado === 'andando') {
      const antes = pos;
      const falta = destino - pos;
      const passo = dt / TEMPO_ANDAR;
      pos = Math.abs(falta) <= passo ? destino : pos + Math.sign(falta) * passo;
      // um toque a cada andar por que a cabine passa
      if (pos !== destino && Math.floor(antes) !== Math.floor(pos)) Som.elevadorAndar();
      if (pos !== destino) return null;
      if (passageiro) {
        estado = 'trocando';
        return 'trocar';
      }
      if (andar === pos) abrir();
      else estado = 'parado';
    } else if (estado === 'abrindo') {
      porta = Math.min(1, porta + dt / TEMPO_PORTA);
      if (porta >= 1) {
        estado = 'aberto';
        ocioso = 0;
      }
    } else if (estado === 'aberto') {
      ocioso = naPorta ? 0 : ocioso + dt;
      if (ocioso >= ESPERA_FECHAR) fechar();
    } else if (estado === 'fechando') {
      porta = Math.max(0, porta - dt / TEMPO_PORTA);
      if (porta <= 0) {
        estado = passageiro ? 'andando' : 'parado';
        if (passageiro) return 'fechou';
      }
    }
    return null;
  }

  // o último andar por que a cabine passou (é o que o visor mostra)
  function andarAtual() {
    if (destino > pos) return Math.floor(pos);
    return Math.ceil(pos);
  }

  // como a porta do andar "andar" aparece: o que vai no visor (null = apagado), para
  // onde a cabine vai (-1 desce, 0 parada, 1 sobe) e quanto a porta dali está aberta
  function retrato(andar, energia) {
    return {
      visor: energia ? andarAtual() : null,
      sentido: energia && estado === 'andando' ? Math.sign(destino - pos) : 0,
      abertura: pos === andar ? porta : 0,
    };
  }

  return {
    reiniciar,
    sortear,
    chamar,
    partir,
    chegar,
    fecharLonge,
    atualizar,
    retrato,
    andar: andarAtual,
    abertoEm: (andar) => estado === 'aberto' && pos === andar,
    levando: () => passageiro,
    trocando: () => estado === 'trocando',
    ocupado: () => estado !== 'parado' && estado !== 'aberto',
  };
}());

// Missões da patente: o telefone vermelho sorteia a próxima fase (ver data/missoes.js).
// A fase sorteada fica sendo a missão atual até ser concluída: o herói precisa terminar a
// fase ("MISSÃO CONCLUÍDA") e voltar ao quartel. Só então ela conta como feita, e a
// próxima ligação sorteia outra. Tudo isso vai no jogo salvo.
//
// Promoção: feitas todas as missões da patente, falar com o sargento convoca o herói
// ('convocado'); rezar o terço (que salva o jogo) libera a prova na mesa da biblioteca
// ('rezou'); passando na prova, ele sobe de patente e começa a lista da nova.

const Missoes = (function () {

  let patente = 'recruta'; // o jogo começa de recruta: sem missões do telefone (as dele serão outras)
  let feitas = []; // ids das fases já concluídas, na ordem
  let atual = null; // a fase sorteada que ainda não foi concluída
  let promocao = null; // null | 'convocado' (o sargento falou) | 'rezou' (a prova está liberada)
  let promovidoAgora = false; // acabou de passar na prova: o jogo salva no quadro seguinte


  // salvo (opcional): o que o jogo salvo guardou (ver retrato)
  function iniciar(salvo) {
    patente = (salvo && salvo.patente) || 'recruta';
    feitas = salvo && salvo.feitas ? [...salvo.feitas] : [];
    atual = (salvo && salvo.atual) || null;
    promocao = (salvo && salvo.promocao) || null;
    promovidoAgora = false;
  }

  // as fases que podem sair agora: o bolo das etapas até esta missão, menos as já feitas;
  // com o bolo vazio, a próxima de "depois"
  function candidatas() {
    const m = MISSOES[patente];
    if (!m) return [];
    const bolo = m.etapas.slice(0, feitas.length + 1).flat().filter((f) => !feitas.includes(f));
    if (bolo.length) return bolo;
    const seguinte = m.depois.find((f) => !feitas.includes(f));
    return seguinte ? [seguinte] : [];
  }

  // a missão da ligação: a atual, se ainda não foi concluída; senão, sorteia uma nova
  // (null quando a patente não tem mais missões)
  function sortear() {
    if (!atual) {
      const lista = candidatas();
      atual = lista.length ? lista[Math.floor(Math.random() * lista.length)] : null;
    }
    return atual;
  }

  // de volta ao quartel depois do "MISSÃO CONCLUÍDA" em mapaNome: se é a fase da missão
  // atual, ela conta como feita
  function concluir(mapaNome) {
    if (!atual || !mapaNome.startsWith(FASES_MISSAO[atual].prefixo)) return;
    feitas.push(atual);
    atual = null;
  }

  // todas as missões da patente feitas
  function completas() {
    const m = MISSOES[patente];
    return !!m && [...m.etapas.flat(), ...m.depois].every((f) => feitas.includes(f));
  }

  const proximaPatente = () => PATENTES[PATENTES.indexOf(patente) + 1] || null;

  // passou na prova: sobe de patente e começa do zero a lista de missões da nova
  function promover() {
    patente = proximaPatente();
    feitas = [];
    atual = null;
    promocao = null;
    promovidoAgora = true;
    return patente;
  }


  // devolve (uma vez só) se o herói acabou de ser promovido
  function tomarPromocao() {
    const p = promovidoAgora;
    promovidoAgora = false;
    return p;
  }

  return {
    iniciar,
    sortear,
    concluir,
    promover,
    tomarPromocao,
    atual: () => atual,
    feitas: () => [...feitas],
    patente: () => patente,
    proximaPatente,
    // pode ser convocado para a prova: tudo feito e ainda há patente acima
    apto: () => completas() && !!proximaPatente(),
    promocao: () => promocao,
    convocar: () => { if (!promocao) promocao = 'convocado'; },
    rezar: () => { if (promocao === 'convocado') promocao = 'rezou'; },
    retrato: () => ({ patente, feitas: [...feitas], atual, promocao }),
  };
}());

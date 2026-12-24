// Jogos salvos: três espaços (1, 2 e 3), guardados no próprio navegador (localStorage).
// Cada espaço guarda um "retrato" do jogo, montado pela fase e pelo equipamento.
// Se o navegador não deixar gravar (modo anônimo, bloqueio...), tudo falha em silêncio.

const Save = (function () {
  const ESPACOS = [1, 2, 3];
  const VERSAO = 1;
  const chave = (espaco) => `o-bombeiro:jogo-${espaco}`;

  function ler(espaco) {
    try {
      const texto = localStorage.getItem(chave(espaco));
      if (!texto) return null;
      const dados = JSON.parse(texto);
      return dados && dados.versao === VERSAO ? dados : null;
    } catch (e) {
      return null;
    }
  }

  function gravar(espaco, dados) {
    try {
      localStorage.setItem(chave(espaco), JSON.stringify({ ...dados, versao: VERSAO, quando: Date.now() }));
      return true;
    } catch (e) {
      return false;
    }
  }

  function apagar(espaco) {
    try {
      localStorage.removeItem(chave(espaco));
      return true;
    } catch (e) {
      return false;
    }
  }

  // copia o jogo como ele está (com a data em que foi salvo) para um espaço vazio; um espaço
  // com jogo nunca é sobrescrito
  function copiar(de, para) {
    if (!ler(de) || ler(para)) return false;
    try {
      localStorage.setItem(chave(para), localStorage.getItem(chave(de)));
      return true;
    } catch (e) {
      return false;
    }
  }

  const algumSalvo = () => ESPACOS.some((e) => ler(e));

  return { ESPACOS, ler, gravar, copiar, apagar, algumSalvo };
}());

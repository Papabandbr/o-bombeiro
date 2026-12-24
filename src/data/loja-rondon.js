// Loja Rondon (quest 2 do cabo, os enfeites de Natal do quartel): o catálogo, os fundos e a
// avaliação da compra. A tela da loja fica em engine/ui/loja-rondon.js.
//
// Nada é bloqueado por regra: o jogador põe na sacola o que quiser (cada produto uma vez só),
// e o que limita é o dinheiro. Os preços foram escolhidos para que a conta ensine a gerir o
// orçamento de FUNDOS_QUARTEL:
// - árvore grande + presépio = 750: cabem 3 enfeites quaisquer (os 3 mais caros: 245), nunca 4
//   (os 4 mais baratos: 300);
// - árvore pequena + presépio = 650: cabem 4 enfeites quaisquer (os 4 mais caros: 320), nunca 5
//   (os 5 mais baratos: 375);
// - com o jogo, o mínimo da missão sai por 300 + 450 + 200 + 70 + 75 + 75 = 1170: nunca fecha;
// - as duas árvores (550 + 450 = 1000) dá para comprar, mas acaba o dinheiro do presépio.

const FUNDOS_QUARTEL = 1000;

// tipo: 'arvore' | 'presepio' | 'enfeite' | 'jogo'; curto: o nome no cartão da vitrine
const PRODUTOS_RONDON = [
  { id: 'arvoreGrande', tipo: 'arvore', nome: 'Árvore de Natal Grande (1,80 m)', curto: 'Árvore G.', preco: 550 },
  { id: 'arvorePequena', tipo: 'arvore', nome: 'Árvore de Natal Pequena (1,20 m)', curto: 'Árvore P.', preco: 450 },
  { id: 'presepio', tipo: 'presepio', nome: 'Presépio completo', curto: 'Presépio', preco: 200 },
  { id: 'jogo', tipo: 'jogo', nome: 'Rei e Rainha 3 (video game)', curto: 'Jogo RR3', preco: 300 },
  { id: 'pisca', tipo: 'enfeite', nome: 'Pisca-pisca colorido', curto: 'Pisca-pisca', preco: 85 },
  { id: 'estrela', tipo: 'enfeite', nome: 'Estrela de Natal (ponta)', curto: 'Estrela', preco: 80 },
  { id: 'festao', tipo: 'enfeite', nome: 'Festão dourado', curto: 'Festão', preco: 80 },
  { id: 'bolas', tipo: 'enfeite', nome: 'Bolas de Natal (caixa)', curto: 'Bolas', preco: 75 },
  { id: 'lacos', tipo: 'enfeite', nome: 'Laços vermelhos', curto: 'Laços', preco: 75 },
  { id: 'canudos', tipo: 'enfeite', nome: 'Canudos natalinos (bengalas)', curto: 'Canudos', preco: 70 },
];

// a missão pede árvore, presépio e pelo menos 3 enfeites (com qualquer das árvores, os 3 cabem)
const ENFEITES_MINIMOS = 3;

const produtoRondon = (id) => PRODUTOS_RONDON.find((p) => p.id === id);
const totalRondon = (ids) => ids.reduce((s, id) => s + produtoRondon(id).preco, 0);

// "$ 1.000" (e "- $ 50" quando falta dinheiro)
function dinheiro(valor) {
  const n = Math.abs(valor).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return valor < 0 ? `- $ ${n}` : `$ ${n}`;
}

// a compra finalizada cumpre a missão? null se sim; senão o motivo da bronca do sargento,
// na ordem de gravidade: 'jogo' (gastou com video game), 'duasArvores', 'semArvore',
// 'semPresepio', 'semNada' (nem árvore nem presépio), 'poucosEnfeites'
function avaliarCompraNatal(ids) {
  const tem = (tipo) => ids.filter((id) => produtoRondon(id).tipo === tipo).length;
  if (tem('jogo')) return 'jogo';
  if (tem('arvore') >= 2) return 'duasArvores';
  if (!tem('arvore') && !tem('presepio')) return 'semNada';
  if (!tem('arvore')) return 'semArvore';
  if (!tem('presepio')) return 'semPresepio';
  if (tem('enfeite') < ENFEITES_MINIMOS) return 'poucosEnfeites';
  return null;
}

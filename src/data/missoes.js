// Missões de cada patente: quais fases o telefone vermelho do quartel pode sortear.
//
// etapas: a cada missão, as fases da etapa daquela missão entram no "bolo" do sorteio; a
//   fase sorteada sai do bolo, e as que sobram continuam valendo nas próximas missões.
//   Passadas as etapas, segue sorteando o que sobrou, até esgotar o bolo.
// depois: esgotado o bolo, estas fases vêm, uma por missão, sempre nesta ordem.
//
// Cada fase é identificada pelo id de FASES_MISSAO, logo abaixo.

const MISSOES = {
  soldado: {
    etapas: [
      ['fase-2a', 'fase-2b'], // 1ª missão
      ['fase-1'], // 2ª missão: entra a Fase 1
      ['fase-3'], // 3ª missão: entra a Fase 3
    ],
    depois: ['fase-2f', 'fase-1f'], // 5ª e 6ª missões
  },
  cabo: {
    etapas: [
      ['fase-4', 'fase-5', 'fase-6'], // 1ª missão (nunca a Fase 3 - 2)
      ['fase-32'], // 2ª missão: entra a Fase 3 - 2
    ],
    depois: ['fase-7'], // a última, com as outras quatro já feitas
  },
  sargento: {
    etapas: [
      ['fase-8', 'fase-9', 'fase-10'], // 1ª a 3ª missões: sorteio entre as três, até esgotar
    ],
    depois: ['fase-11', 'fase-12'], // 4ª e 5ª missões (a 12 é a última do sargento)
  },
};

// prefixo: o começo do nome dos mapas da fase (é por ele que se sabe em que fase a
// missão foi concluída); a fala da ligação de cada uma está em FALAS_CHAMADAS (quartel.js)
const FASES_MISSAO = {
  'fase-1': { nome: 'Fase 1', prefixo: 'fase-1-', mapa: 'fase-1-rua' },
  'fase-1f': { nome: 'Fase 1 - F', prefixo: 'fase-1f-', mapa: 'fase-1f-rua' },
  'fase-2a': { nome: 'Fase 2 - A', prefixo: 'fase-2a-', mapa: 'fase-2a-rua' },
  'fase-2b': { nome: 'Fase 2 - B', prefixo: 'fase-2b-', mapa: 'fase-2b-rua' },
  'fase-2f': { nome: 'Fase 2 - F', prefixo: 'fase-2f-', mapa: 'fase-2f-rua' },
  'fase-3': { nome: 'Fase 3', prefixo: 'fase-3-', mapa: 'fase-3-parque' },
  'fase-32': { nome: 'Fase 3 - 2', prefixo: 'fase-32-', mapa: 'fase-32-parque' },
  'fase-4': { nome: 'Fase 4', prefixo: 'fase-4-', mapa: 'fase-4-rua' },
  'fase-5': { nome: 'Fase 5', prefixo: 'fase-5-', mapa: 'fase-5-rua' },
  'fase-6': { nome: 'Fase 6', prefixo: 'fase-6-', mapa: 'fase-6-rua' },
  'fase-7': { nome: 'Fase 7', prefixo: 'fase-7-', mapa: 'fase-7-rua' },
  'fase-8': { nome: 'Fase 8', prefixo: 'fase-8-', mapa: 'fase-8-rua' },
  'fase-9': { nome: 'Fase 9', prefixo: 'fase-9-', mapa: 'fase-9-rua' },
  'fase-10': { nome: 'Fase 10', prefixo: 'fase-10-', mapa: 'fase-10-rua' },
  'fase-11': { nome: 'Fase 11', prefixo: 'fase-11-', mapa: 'fase-11-rua' },
  'fase-12': { nome: 'Fase 12', prefixo: 'fase-12-', mapa: 'fase-12-entrada' },
};
// (mapa: onde o herói chega ao partir do quartel para a missão, ver main.js)

// De soldado para cima, cada ligação do telefone vermelho tem esta chance de ser trote (um dos
// trotes de LIGACOES_RECRUTA, em data/ligacoes-recruta.js, podendo repetir); no resto, vale o
// sorteio da missão acima, sem mudança nenhuma
const CHANCE_TROTE = 0.1;

// A carreira, em ordem: concluídas todas as missões de uma patente, o sargento convoca o
// herói para a prova de promoção (ver FALAS_PROMOCAO, em quartel.js) e ele sobe para a
// seguinte. Patente sem lista em MISSOES ainda não tem missões (o telefone só chia).
const PATENTES = ['recruta', 'soldado', 'cabo', 'sargento', 'capitão'];

// Gente do Município (fase 10): o funcionário que espera o bombeiro na calçada do centro, de
// capa de chuva amarela (está chovendo) com a faixa refletiva e o capacete branco. O mesmo
// corpo dos operários da fase 6.

NPCS.funcionarioMunicipio = criarNpcEmPe(OPERARIO_CORPO, {
  ...OPERARIO_PALETA_BASE,
  Y: '#f0f4f8', // capacete branco
  y: '#ffffff',
  O: '#f8d038', // capa de chuva amarela
  o: '#c09818',
  B: '#e8c028', // a capa desce até os joelhos
  b: '#a88410',
}, 7);

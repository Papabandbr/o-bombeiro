// Santos estudados na estante da Biblioteca do quartel.
//
// Cada santo tem:
//   nome      — como aparece na lista da estante
//   voceSabia — o texto lido na biblioteca (cada item é uma página da caixa de texto)
//   fatos     — as mesmas informações, uma por campo. É daqui que sairão as perguntas
//               sobre os santos (por exemplo, as da prova de promoção na carreira), então
//               tudo o que for perguntado deve estar contado também no "voceSabia".
//   titulo    — como o santo é chamado no anúncio da prova ("Esse teste será sobre o ...")
//   artigo    — (opcional) "a" para santa: "Esse teste será sobre a ..."; sem ele, "o"
//   prova     — as perguntas da prova de promoção: o enunciado, as alternativas e o
//               índice da certa (0 = a). Santos sem "prova" não entram no sorteio da prova.
//   patente   — a patente a que a prova dá acesso: na promoção, a prova sai entre os santos
//               da próxima patente do herói (ex.: 'cabo' = a prova do soldado para cabo).
//
// Para acrescentar um santo, basta incluir mais um item nesta lista.

const SANTOS = [
  {
    id: 'carlo-acutis',
    nome: 'Carlo Acutis',
    titulo: 'São Carlo Acutis',
    patente: 'soldado',
    voceSabia: [
      'CARLO ACUTIS - VOCÊ SABIA?\nCarlo nasceu em Londres, na Inglaterra, em 3 de maio de 1991, mas cresceu em Milão, na Itália.',
      'Ele era um menino como você: jogava videogame, gostava de futebol, de animais e era craque no computador!',
      'Carlo aprendeu sozinho a programar e criou um site que mostrava os Milagres Eucarísticos e aparições marianas do mundo inteiro.',
      'Ele ia à missa todos os dias e rezava o terço. Dizia que a Eucaristia era a sua "autoestrada para o Céu".',
            'Com a sua mesada, comprava comida e sacos de dormir para os moradores de rua de Milão.',
      'Carlo dizia: "Todos nascem originais, mas muitos morrem como fotocópias." Ou seja: seja você mesmo, do jeito que Deus te fez!',
      'Ele faleceu de leucemia com apenas 15 anos, em 12 de outubro de 2006. Por isso, a sua festa é no dia 12 de outubro.',
      'No seu processo de canonização, o primeiro milagre com sua intercessão aconteceu no Brasil, na cidade de Campo Grande, capital do Mato Grosso do Sul, em 2013.',
      'Em 7 de setembro de 2025, o Papa Leão XIV o declarou santo. Ele é chamado de "padroeiro da internet"!',
    ],
    fatos: {
      nascimento: { data: '3 de maio de 1991', cidade: 'Londres', pais: 'Inglaterra' },
      cresceuEm: 'Milão, Itália',
      morte: { data: '12 de outubro de 2006', idade: 15, causa: 'leucemia' },
      festa: '12 de outubro',
      canonizacao: { data: '7 de setembro de 2025', papa: 'Leão XIV' },
      apelido: 'padroeiro da internet',
      gostava: ['videogame', 'futebol', 'animais', 'computador'],
      obra: 'site sobre os milagres eucarísticos do mundo',
      devocoes: ['missa todos os dias', 'terço'],
      frase: 'Todos nascem originais, mas muitos morrem como fotocópias.',
      eucaristia: 'autoestrada para o Céu',
      caridade: 'comida e sacos de dormir para os moradores de rua, comprados com a mesada',
    },
    prova: [
      {
        pergunta: '1. Qual foi a idade de Carlo Acutis?',
        opcoes: ['a) 5 anos.', 'b) 15 anos.', 'c) 30 anos.', 'd) 60 anos.'],
        certa: 1,
      },
      {
        pergunta: '2. Qual dessas histórias está associada a Carlo Acutis?',
        opcoes: [
          'a) Foi um doutor da Igreja Católica, tendo escrito diversos livros.',
          'b) Teve uma vida mística e visões do purgatório.',
          'c) Caridade e divulgação do cristianismo por meio da internet.',
          'd) Um dos santos mártires da Igreja.',
        ],
        certa: 2,
      },
      {
        pergunta: '3. O primeiro milagre da sua intercessão ocorreu em qual país?',
        opcoes: ['a) Brasil.', 'b) Polônia.', 'c) Estados Unidos.', 'd) Itália.'],
        certa: 0,
      },
      {
        pergunta: '4. Ele é conhecido como padroeiro do quê?',
        opcoes: ['a) Médicos.', 'b) Estadistas.', 'c) Bombeiros.', 'd) Internet.'],
        certa: 3,
      },
    ],
  },
  {
    id: 'thomas-more',
    nome: 'Thomas More',
    titulo: 'São Thomas More',
    patente: 'cabo',
    voceSabia: [
      'THOMAS MORE - VOCÊ SABIA?\nThomas More nasceu em Londres, na Inglaterra, em 7 de fevereiro de 1478. Em português, também é chamado de São Tomás Morus.',
      'Atenção para não confundir! São Tomás de Aquino é outro santo: um frade italiano dos anos 1200, grande Doutor da Igreja, que escreveu a Suma Teológica.',
      'Já Thomas More viveu uns 250 anos depois, na Inglaterra. Não era padre nem frade: era um leigo, advogado, casado e pai de quatro filhos.',
      'Ele estudou muito, gostava de livros e era famoso pelo bom humor. Escreveu o livro "Utopia", sobre uma ilha imaginária com um governo perfeito.',
      'Thomas More chegou a Lorde Chanceler da Inglaterra, o cargo mais alto do governo depois do rei Henrique VIII. Mesmo assim, ia à missa e rezava todos os dias.',
      'Henrique VIII quis se separar da esposa e se declarou chefe da Igreja na Inglaterra, no lugar do Papa. Thomas More não aceitou e deixou o cargo.',
      'Por não jurar contra a sua fé, foi preso na Torre de Londres e, em 6 de julho de 1535, foi decapitado. Ele é um santo mártir!',
      'Antes de morrer, disse: "Morro como bom servo do rei, mas de Deus primeiro." Ou seja: obedecer a Deus vem antes de tudo, até antes do rei!',
      'Em 1935, o Papa Pio XI o declarou santo. Sua festa é no dia 22 de junho. São João Paulo II o proclamou padroeiro dos governantes e políticos.',
    ],
    fatos: {
      nascimento: { data: '7 de fevereiro de 1478', cidade: 'Londres', pais: 'Inglaterra' },
      outroNome: 'São Tomás Morus',
      naoConfundir: 'São Tomás de Aquino, frade italiano dos anos 1200 e Doutor da Igreja',
      estado: 'leigo, casado, pai de quatro filhos',
      profissao: 'advogado',
      cargo: 'Lorde Chanceler da Inglaterra',
      rei: 'Henrique VIII',
      livro: 'Utopia',
      devocoes: ['missa todos os dias', 'oração'],
      morte: { data: '6 de julho de 1535', causa: 'decapitado (mártir)', local: 'Londres' },
      prisao: 'Torre de Londres',
      frase: 'Morro como bom servo do rei, mas de Deus primeiro.',
      canonizacao: { ano: 1935, papa: 'Pio XI' },
      festa: '22 de junho',
      padroeiro: 'governantes e políticos',
    },
    prova: [
      {
        pergunta: '1. Quem foi São Thomas More?',
        opcoes: [
          'a) Um frade italiano, Doutor da Igreja, autor da Suma Teológica.',
          'b) Um advogado inglês, casado e pai de família.',
          'c) Um menino que criou um site sobre milagres.',
          'd) Um papa de Roma.',
        ],
        certa: 1,
      },
      {
        pergunta: '2. Qual cargo Thomas More ocupou no governo?',
        opcoes: ['a) Rei da Inglaterra.', 'b) Capitão dos bombeiros.', 'c) Lorde Chanceler da Inglaterra.', 'd) Bispo de Londres.'],
        certa: 2,
      },
      {
        pergunta: '3. Por que Thomas More foi preso e morto?',
        opcoes: [
          'a) Porque roubou o tesouro do rei.',
          'b) Porque não aceitou o rei como chefe da Igreja no lugar do Papa.',
          'c) Porque perdeu uma guerra.',
          'd) Porque escreveu um livro proibido.',
        ],
        certa: 1,
      },
      {
        pergunta: '4. Ele é padroeiro de quem?',
        opcoes: ['a) Médicos.', 'b) Governantes e políticos.', 'c) Internet.', 'd) Marinheiros.'],
        certa: 1,
      },
    ],
  },
  {
    id: 'faustina',
    nome: 'Faustina Kowalska',
    titulo: 'Santa Faustina',
    artigo: 'a', // "Esse teste será sobre a Santa Faustina."
    patente: 'sargento',
    voceSabia: [
      'SANTA FAUSTINA - VOCÊ SABIA?\nHelena Kowalska nasceu na Polônia, em 25 de agosto de 1905, numa família pobre do campo. Era a terceira de dez irmãos.',
      'Helena estudou menos de três anos na escola. Ainda mocinha, foi trabalhar como empregada doméstica para ajudar a família.',
      'Aos 20 anos, entrou no convento das Irmãs de Nossa Senhora da Misericórdia, em Varsóvia, e recebeu o nome de Irmã Maria Faustina.',
      'No convento, fazia trabalhos simples: era cozinheira, jardineira e porteira. Mas rezava muito e amava Jesus de todo o coração.',
      'A MISERICÓRDIA DIVINA\nJesus apareceu a Faustina e lhe deu uma missão: contar ao mundo inteiro sobre a Misericórdia Divina.',
      'Misericórdia é o amor de Deus que perdoa. Jesus disse que ninguém deve ter medo de voltar para Ele: a Sua misericórdia é maior do que qualquer pecado!',
      'A IMAGEM\nEm 1931, Jesus apareceu vestido de branco, com uma mão erguida, abençoando, e a outra sobre o peito.',
      'Do coração de Jesus saíam dois raios: um pálido e um vermelho. O pálido é a Água, que purifica as almas. O vermelho é o Sangue, que dá vida às almas.',
      'Jesus pediu que essa imagem fosse pintada, com uma frase embaixo: "Jesus, eu confio em Vós!"',
      'Faustina não sabia pintar. Em 1934, com a ajuda do seu confessor, o Padre Miguel Sopocko, o pintor Eugeniusz Kazimirowski pintou a imagem, na cidade de Vilnius.',
      'A ORAÇÃO\nJesus ensinou a Faustina o Terço da Misericórdia, que se reza nas contas do terço comum. Nas contas grandes, rezamos:',
      '"Eterno Pai, eu Vos ofereço o Corpo e Sangue, Alma e Divindade de Vosso diletíssimo Filho, Nosso Senhor Jesus Cristo, em expiação dos nossos pecados e dos do mundo inteiro."',
      'Nas dez contas pequenas: "Pela Sua dolorosa Paixão, tende misericórdia de nós e do mundo inteiro."',
      'E no final, três vezes: "Deus Santo, Deus Forte, Deus Imortal, tende piedade de nós e do mundo inteiro."',
      'Jesus morreu na cruz às 3 horas da tarde. Por isso, as 3 da tarde são a Hora da Misericórdia, um momento especial para rezar.',
      'Faustina escreveu num diário tudo o que Jesus lhe dizia. Ela morreu de tuberculose, com apenas 33 anos, em 5 de outubro de 1938, em Cracóvia, na Polônia.',
      'Sua festa é no dia 5 de outubro. No ano 2000, o Papa São João Paulo II, que também era polonês, a declarou santa.',
      'No mesmo dia, ele criou a Festa da Divina Misericórdia, celebrada no domingo seguinte à Páscoa. Jesus, eu confio em Vós!',
    ],
    fatos: {
      nomeDeBatismo: 'Helena Kowalska',
      nomeReligioso: 'Irmã Maria Faustina',
      nascimento: { data: '25 de agosto de 1905', pais: 'Polônia' },
      familia: 'pobre, do campo; terceira de dez irmãos',
      estudo: 'menos de três anos de escola',
      convento: 'Irmãs de Nossa Senhora da Misericórdia, em Varsóvia (aos 20 anos)',
      trabalhos: ['cozinheira', 'jardineira', 'porteira'],
      missao: 'contar ao mundo sobre a Misericórdia Divina, o amor de Deus que perdoa',
      imagem: {
        aparicao: 1931,
        descricao: 'Jesus de branco, uma mão abençoando e a outra sobre o peito',
        raios: { palido: 'Água, que purifica as almas', vermelho: 'Sangue, que dá vida às almas' },
        frase: 'Jesus, eu confio em Vós!',
        pintura: { ano: 1934, pintor: 'Eugeniusz Kazimirowski', cidade: 'Vilnius', confessor: 'Padre Miguel Sopocko' },
      },
      oracao: 'Terço da Misericórdia',
      horaDaMisericordia: '3 horas da tarde',
      diario: 'escreveu num diário o que Jesus lhe dizia',
      morte: { data: '5 de outubro de 1938', idade: 33, causa: 'tuberculose', cidade: 'Cracóvia' },
      festa: '5 de outubro',
      canonizacao: { ano: 2000, papa: 'São João Paulo II' },
      festaDaDivinaMisericordia: 'domingo seguinte à Páscoa',
    },
    prova: [
      {
        pergunta: '1. Qual foi a grande missão que Jesus deu a Santa Faustina?',
        opcoes: [
          'a) Cuidar dos animais e da natureza.',
          'b) Não aceitar o rei como chefe da Igreja.',
          'c) Contar ao mundo sobre a Misericórdia Divina.',
          'd) Criar um site sobre milagres.',
        ],
        certa: 2,
      },
      {
        pergunta: '2. Qual frase está escrita embaixo da imagem de Jesus Misericordioso?',
        opcoes: [
          'a) "Jesus, eu confio em Vós!"',
          'b) "Glória a Deus nas alturas!"',
          'c) "Ave Maria, cheia de graça!"',
          'd) "Amai-vos uns aos outros!"',
        ],
        certa: 0,
      },
      {
        pergunta: '3. Na imagem, o que sai do coração de Jesus?',
        opcoes: [
          'a) Uma pomba branca.',
          'b) Dois raios: um pálido e um vermelho.',
          'c) Chamas de fogo.',
          'd) Estrelas douradas.',
        ],
        certa: 1,
      },
      {
        pergunta: '4. Qual oração Jesus ensinou a Santa Faustina?',
        opcoes: ['a) A Salve-Rainha.', 'b) O Credo.', 'c) O Santo Anjo.', 'd) O Terço da Misericórdia.'],
        certa: 3,
      },
    ],
  },
  {
    id: 'edwiges',
    nome: 'Edwiges da Silésia',
    titulo: 'Santa Edwiges',
    artigo: 'a', // "Esse teste será sobre a Santa Edwiges."
    patente: 'capitão',
    voceSabia: [
      'SANTA EDWIGES - VOCÊ SABIA?\nEdwiges nasceu por volta de 1174, no castelo de Andechs, na Baviera, que hoje faz parte da Alemanha. Era filha de um duque.',
      'Atenção para não confundir! Existe outra Santa Edwiges: uma rainha da Polônia que viveu uns 200 anos depois, nos anos 1300. A nossa Santa Edwiges é a duquesa da Silésia.',
      'Com apenas 12 anos, Edwiges se casou com Henrique, o Barbudo, que depois se tornou duque da Silésia, uma região que hoje fica na Polônia. O casal teve sete filhos.',
      'Mesmo sendo duquesa, rica e poderosa, Edwiges vivia com simplicidade. Usava roupas pobres e passava muitas horas rezando.',
      'Ela andava descalça, até no frio do inverno! Quando mandaram que ela usasse sapatos, Edwiges obedeceu do seu jeito: passou a carregá-los nas mãos.',
      'AMIGA DOS POBRES\nEdwiges gastava a sua riqueza com quem precisava. Junto com o marido, fundou hospitais e um mosteiro em Trzebnica, e cuidava dos doentes com as próprias mãos.',
      'Visitava os presos nas cadeias e muitas vezes pagava as dívidas deles para que fossem libertados. Todos os dias, servia comida aos pobres na sua mesa.',
      'Edwiges sofreu muito, pois perdeu o marido e vários filhos.',
      'Mesmo com tanta dor, ela nunca perdeu a fé. Dizia que tudo devia ser aceito como vontade de Deus.',
      'Viúva, foi morar no mosteiro de Trzebnica, onde sua filha Gertrudes era a abadessa. Ali morreu em 15 de outubro de 1243.',
      'Em 1267, o Papa Clemente IV a declarou santa. Sua festa é no dia 16 de outubro.',
      'No Brasil, Santa Edwiges é muito querida: é a padroeira dos pobres e dos endividados. No dia 16 de cada mês, muitos fiéis visitam as suas igrejas para rezar e agradecer.',
    ],
    fatos: {
      nascimento: { data: 'por volta de 1174', local: 'castelo de Andechs, na Baviera', pais: 'Alemanha' },
      familia: 'filha de um duque',
      naoConfundir: 'Santa Edwiges, rainha da Polônia, dos anos 1300',
      casamento: { idade: 12, marido: 'Henrique, o Barbudo, duque da Silésia' },
      filhos: 7,
      vida: 'duquesa rica que vivia com simplicidade, de roupas pobres e muita oração',
      sapatos: 'andava descalça, até no inverno, e carregava os sapatos nas mãos',
      obras: ['hospitais', 'mosteiro de Trzebnica', 'cuidava dos doentes'],
      presos: 'visitava as cadeias e pagava as dívidas dos presos',
      pobres: 'servia comida aos pobres na sua mesa',
      perdas: 'perdeu o marido e vários filhos, sem perder a fé',
      viuvez: 'mosteiro de Trzebnica, onde a filha Gertrudes era abadessa',
      morte: { data: '15 de outubro de 1243', local: 'Trzebnica' },
      canonizacao: { ano: 1267, papa: 'Clemente IV' },
      festa: '16 de outubro',
      padroeira: 'pobres e endividados (no Brasil)',
      devocao: 'no dia 16 de cada mês',
    },
    prova: [
      {
        pergunta: '1. Quem foi Santa Edwiges?',
        opcoes: [
          'a) Uma freira polonesa que viu Jesus Misericordioso.',
          'b) Uma duquesa rica que viveu com simplicidade e ajudou os pobres.',
          'c) Uma rainha que governou a Inglaterra.',
          'd) Uma menina que criou um site sobre milagres.',
        ],
        certa: 1,
      },
      {
        pergunta: '2. Como Santa Edwiges lidou com suas perdas?',
        opcoes: [
          'a) Liderou revoltas e guerras.',
          'b) Tratamento em casas de saúde.',
          'c) Recolhimento espiritual e serviço aos pobres.',
          'd) Parou de rezar.',
        ],
        certa: 2,
      },
      {
        pergunta: '3. Como Santa Edwiges ajudava os presos?',
        opcoes: [
          'a) Visitava as cadeias e pagava as dívidas deles.',
          'b) Ensinava os presos a ler.',
          'c) Pedia ao rei que fechasse as cadeias.',
          'd) Levava os presos para morar no castelo.',
        ],
        certa: 0,
      },
      {
        pergunta: '4. No Brasil, Santa Edwiges é padroeira de quem?',
        opcoes: ['a) Dos bombeiros.', 'b) Dos governantes e políticos.', 'c) Da internet.', 'd) Dos pobres e dos endividados.'],
        certa: 3,
      },
    ],
  },
];

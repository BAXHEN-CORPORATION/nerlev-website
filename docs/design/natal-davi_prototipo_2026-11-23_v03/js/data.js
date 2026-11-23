/* Dados reais dos livros e da amostra. Nada aqui é inventado: o que falta fica como "a confirmar" na interface. */
(function () {
  'use strict';
  const NL = (window.NL = window.NL || {});

  NL.books = {
    s01: {
      id: 'S01',
      slug: 'he-took-my-place-davi',
      title: 'Ele tomou o meu lugar',
      subtitle: 'Uma história de Davi',
      author: 'Leonardo Rebouças Batista',
      editionLang: 'pt',
      pages: 36,
      cover: { lg: 'assets/s01-capa-candidata-1200.jpg', sm: 'assets/s01-capa-candidata-600.jpg', w: 1200, h: 1218 },
      unitPrice: 10, // referência de trabalho, a confirmar antes da cobrança
    },
    b01: {
      id: 'B01',
      slug: 'when-i-am-afraid-davi',
      title: 'Quando tenho medo',
      subtitle: 'Uma história de Davi',
      author: 'Leonardo Rebouças Batista',
      editionLang: 'pt',
      cover: { lg: 'assets/b01-capa-pt-1200.jpg', sm: 'assets/b01-capa-pt-600.jpg', w: 1200, h: 1218 },
      // Destinos registados no site atual (src/modules/catalog/domain/books.ts)
      amazon: { pt: 'https://www.amazon.es/dp/B0HKYZ1LHN', en: 'https://www.amazon.com/dp/B0HLP4SH2D' },
      theme: 'fear',
    },
  };

  /* Amostra proposta: duplas 1–3 (páginas 4–9), sem o desfecho.
     Transcrição literal do texto impresso nas duplas finais (pontuação como na arte). */
  NL.sample = [
    {
      pages: [4, 5],
      img: { sm: 'assets/s01-dupla-01-1200.jpg', lg: 'assets/s01-dupla-01-2400.jpg' },
      text: {
        4: [
          'Era tempo de Natal.',
          'Na igreja havia músicas, luzes e bonequinhos de Maria, José e do bebê Jesus.',
          'Olhei para o bebê deitado na palha.',
          '“Papai... por que Jesus veio?”',
          'Papai me chamou para perto.',
          '“Vou contar uma história. Imagine que você estuda numa escola...”',
        ],
        5: [],
      },
    },
    {
      pages: [6, 7],
      img: { sm: 'assets/s01-dupla-02-1200.jpg', lg: 'assets/s01-dupla-02-2400.jpg' },
      text: {
        6: [
          'Na história de papai, eu estudava com crianças pequenas e maiores.',
          'No centro da escola havia um jardim cercado de vidro.',
          'Tinha flores, frutos e pequenos bichinhos.',
        ],
        7: [
          'Nuel, um dos maiores, abriu espaço para eu ver as flores.',
          'O diretor-pelicano tinha avisado:',
          '“Nenhuma criança deve abrir esta porta. Quem desobedecer perderá de vez seu lugar nesta turma.”',
          'Assim fiquei sabendo da regra.',
        ],
      },
    },
    {
      pages: [8, 9],
      img: { sm: 'assets/s01-dupla-03-1200.jpg', lg: 'assets/s01-dupla-03-2400.jpg' },
      text: {
        8: [
          'Um dia, parei diante da porta.',
          'Vi um fruto bonito lá dentro.',
          'Queria saber como era.',
          '“Por que você não entra?” uma voz sussurrou atrás de mim.',
          'Olhei em volta.',
          'Não vi ninguém.',
        ],
        9: [
          '“O diretor disse que não pode.”',
          '“Mas nem explicou por quê. Abra só um pouquinho. Você fecha depois.”',
          'Uma ponta de bico desapareceu atrás da parede.',
          'Olhei de novo para o fruto.',
        ],
      },
    },
  ];

  NL.assets = {
    logo: 'assets/nerlev-logo-horizontal.png',
    icon: 'assets/nerlev-icone-240.png',
    coverApproved: 'assets/s01-capa-aprovada-v01-600.jpg',
  };

  /* Questionário: pontuação igual à ScoringV1 do site (soma de deltas; empate pela ordem canónica dos temas). */
  NL.scoreQuiz = function (answers) {
    const totals = {};
    NL.quiz.questions.forEach((q) => {
      const opt = q.options.find((o) => o.id === answers[q.id]);
      if (!opt) return;
      Object.entries(opt.deltas).forEach(([k, v]) => { totals[k] = (totals[k] || 0) + v; });
    });
    const ranked = NL.quiz.themes
      .map((t) => ({ id: t.id, score: totals[t.id] || 0 }))
      .filter((e) => e.score > 0)
      .sort((a, b) => b.score - a.score);
    return { primary: ranked[0] ? ranked[0].id : null, secondary: ranked[1] ? ranked[1].id : null };
  };
  NL.themeById = (id) => NL.quiz.themes.find((t) => t.id === id);
  NL.bookForTheme = (id) => Object.values(NL.books).find((b) => b.theme === id) || null;
  NL.quizLang = () => (NL.S.locale === 'pt' ? 'pt-BR' : NL.loc().meta.htmlLang);
  NL.qt = (obj) => (obj && (obj[NL.S.locale] || obj.pt)) || '';

  /* Respostas de demonstração (identificadas no painel de revisão) */
  NL.demoAnswers = {
    'q1-age': 'age-5-7', 'q2-fear-reaction': 'fear-cry-cling', 'q3-wanting-reaction': 'want-sad',
    'q4-sharing-reaction': 'share-tell-adult', 'q5-mistake-reaction': 'mistake-hide',
    'q6-waiting-reaction': 'wait-cry', 'q7-preference': 'prefer-fear',
  };
})();

/* Textos existentes do ecrã de perguntas abertas do questionário (src/lib/i18n/messages/*.json), preservados. */
window.NL.quizOpen = {
  pt: {
    title: 'Mais duas perguntas opcionais',
    consentLabel: 'Posso usar essas respostas (sem identificar você ou seu filho) para ajudar a melhorar os próximos livros da coleção?',
    privacyNotice: 'Não inclua nomes, escola, endereço ou informações que possam identificar a criança.',
    question1: 'Existe alguma situação específica que tem sido difícil para vocês recentemente?',
    question2: 'Existe algo que você gostaria especialmente de ajudar seu filho a aprender ou desenvolver?',
  },
  en: {
    title: 'Two more optional questions',
    consentLabel: 'Can we use these answers (without identifying you or your child) to help improve future books in the collection?',
    privacyNotice: 'Please don’t include names, school, address, or anything that could identify your child.',
    question1: 'Is there a specific situation that’s been difficult for you both recently?',
    question2: 'Is there something you’d especially like to help your child learn or develop?',
  },
};

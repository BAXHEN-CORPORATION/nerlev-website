# Privacidade e condições propostas para o lançamento

01/12/2026. **Proposta de trabalho, sem publicação ou alteração de gates.** `PENDENTE` identifica informação ou decisão ainda não definida pelo responsável. Este documento não declara um regime fiscal para a entidade brasileira nem transforma um rascunho em condições vigentes.

O interesse gratuito pode abrir antes da compra. Para isso, é necessário concluir a informação e a operação de privacidade do próprio registo. Faturação e condições de devolução da compra permanecem dependências da pré-venda paga; não são motivo para exigir pagamento ou aceitação de um contrato de compra no formulário gratuito.

## 1. O que existe no código e o que falta

| Área | Constatação na leitura | Trabalho concreto |
| --- | --- | --- |
| `PrivacyPage.tsx` | Identifica o vendedor e descreve interesse, compra, campanhas, marketing, questionário, cookies e contacto. | Acrescentar bases jurídicas por finalidade, retenção, destinatários/transferências, direitos aplicáveis e reclamação; publicar data/versão. |
| `TermsPage` em `PublicPages.tsx` | Identifica vendedor, obra, preço, interesse gratuito, levantamento e ausência de garantia de Natal. Cancelamento/reembolso resumem-se a contactar o atendimento. | Completar as condições materiais antes de cobrar; o contacto genérico não as substitui. |
| Versões do lançamento | `registerInterest` exige `privacyVersion` válida, mas não transmite essa versão ao repositório. O recibo guarda a submissão e o indicador de marketing, sem versão da informação exibida. | Vincular o registo à informação e à finalidade vigentes, com data e prova da ação. Para consentimento, assegurar prova recuperável do texto e do opt-in. Não inventar versões para o histórico. |
| Compra | O pedido guarda versões de termos e privacidade, além do snapshot da oferta. | As versões devem corresponder aos textos efetivamente publicados; não basta preencher o CMS. |
| Legado | Leads e feedback ainda usam `POLICY_VERSION = 'v1-draft'`. | Rever esses percursos separadamente; não declarar que a nova versão já cobre ou atualiza retroativamente os registos antigos. |
| Navegador | O formulário gratuito mantém email, nome, quantidade e ponto em `sessionStorage` para facilitar a passagem à compra. | Informar esse uso local e definir a sua limpeza; não o apresentar como medição ou consentimento de marketing. |

Os artigos 12 e 13 do [RGPD](https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=pt) exigem informação acessível no momento da recolha, incluindo fundamento jurídico, conservação, destinatários, transferências e direitos. Uma página com finalidades genéricas e um email não completa esses elementos.

## 2. Mínimo para receber interesse gratuito

### Responsável e contacto

Usar a entidade já confirmada: **LEONARDO REBOUCAS BATISTA & CIA LTDA**, marca Baxhen/NerLev, CNPJ 44.388.658/0001-98, Avenida Paulista, 1636, Conj. 4, Bela Vista, São Paulo — SP, CEP 01310-200, Brasil. Contacto: **baxhentech@gmail.com**, WhatsApp **+351 932 529 986**.

**PENDENTE:** verificar a eventual necessidade de representante na UE e de encarregado de proteção de dados; informar os contactos quando aplicáveis. A oferta dirigida a pessoas na UE requer avaliação do âmbito territorial do RGPD; a sede no Brasil não dispensa essa avaliação. Não atribuir esses cargos à igreja ou a Leonardo sem definição correspondente. Referência: RGPD, artigos 3, 27 e 37.

### Finalidades e bases propostas — ainda por fechar

| Tratamento | Proposta de finalidade e enquadramento | Estado |
| --- | --- | --- |
| Interesse gratuito em S01 | Proposta: consentimento específico para registar a intenção e enviar confirmação/avisos solicitados sobre esta campanha, com retirada fácil e prova da ação. | **PENDENTE:** fechar essa opção e a redação exata. Se for escolhida base pré-contratual, justificar estritamente o necessário ao pedido; não a estender a promoções. Não chamar ao registo um contrato de compra. |
| Novidades no país | Enviar os avisos do livro expressamente pedidos para esse país. | **PENDENTE:** texto de opt-in específico e mecanismo de retirada. Não o confundir com a newsletter geral. |
| Futuros lançamentos | Marketing facultativo, separado da intenção/compra. | Proposta: consentimento específico, opção desmarcada e recusa/retirada fácil em cada comunicação. Não converter `marketingConsent=false` em permissão. |
| Compra e levantamento | Executar o contrato e organizar a entrega. | Proposta: execução contratual para os dados necessários; obrigações documentais/fiscais dependem das regras efetivamente aplicáveis, ainda **PENDENTES**. |
| Ajuda e parceria | Tratar a solicitação recebida, sem inscrição automática em marketing. | **PENDENTE:** documentar a base adequada à natureza do pedido, o acesso e a conservação. |

O [EDPB](https://www.edpb.europa.eu/sme/be-compliant/process-personal-data-lawfully_en) distingue pedido pré-contratual de consentimento e exige que a base corresponda ao tratamento real. A [CNPD, Diretriz 2022/1](https://www.cnpd.pt/umbraco/surface/cnpdDecision/download/121958), esclarece o consentimento e a informação prévia no marketing eletrónico. Não é necessário transformar a política de privacidade numa aceitação indiscriminada de todas as finalidades.

### Dados, conservação, destinatários e direitos

- **Dados do gratuito:** email; país/idioma; em Portugal, quantidade e preferência de ponto/campanha; nome e outra igreja quando indicados. Referência e registo temporal servem para comprovar a solicitação. Não pedir nomes de crianças, documentos, data de nascimento ou convicções religiosas.
- **Conservação — PENDENTE:** proposta operacional de apagar ou anonimizar interesses não convertidos até **90 dias após o encerramento da campanha**, salvo pedido anterior ou necessidade concreta documentada. Esse prazo é uma proposta, não um prazo legal já aprovado. Separar retenção de marketing, suporte, logs e backups; pedidos pagos terão política própria, sem presumir um prazo fiscal português para a empresa brasileira.
- **Prestadores — PENDENTE:** confirmar entidades contratadas, funções, regiões, contratos de tratamento e transferências para hospedagem, banco, email e medição. O código integra Netlify, Supabase, Resend e PostHog; Stripe aplica-se à compra. Cloudflare e os canais externos devem ser descritos conforme o uso efetivo. Não prometer que tudo fica na UE sem conferir a configuração real.
- **Brasil:** a Comissão já lista uma decisão de adequação para o Brasil em 2026. Não publicar a afirmação desatualizada de que toda transferência para o Brasil exige cláusulas contratuais por ausência de adequação. Conferir os destinatários e o alcance concreto; adequação não elimina transparência, minimização ou segurança. [Comissão Europeia](https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/adequacy-decisions_en).
- **Direitos:** explicar acesso, correção, apagamento/limitação, oposição, portabilidade e retirada de consentimento quando aplicáveis; indicar contacto e direito de reclamação à autoridade de controlo, incluindo a [CNPD](https://www.cnpd.pt/). Preparar resposta, em regra, no prazo de um mês. O [guia do EDPB](https://www.edpb.europa.eu/sme/be-compliant/respect-individuals-rights_en) descreve os direitos e o tratamento das solicitações.
- **Operação — PENDENTE:** definir quem recebe e executa esses pedidos e como localizar dados também em recibos, outbox, CMS e prestadores. Retirar marketing não cancela uma compra; apagar um interesse não autoriza apagar provas de um pedido pago sujeito a conservação própria.
- **Igrejas:** a preferência de levantamento não equivale a filiação religiosa. Não usar ponto/origem para perfilar crenças nem entregar às igrejas listas de interessados. Avaliar o risco de inferência religiosa no contexto real; se houver tratamento de categoria especial, o artigo 9 do RGPD exige análise própria. A entrega deve partilhar apenas os dados operacionais necessários.

### Texto curto proposto junto ao formulário

> Este registo é gratuito e não é uma compra: não garante exemplar, data nem levantamento. A Baxhen/NerLev usa os dados indicados para tratar o seu interesse no Natal de Davi e enviar os avisos que solicitar sobre esta campanha. A newsletter de futuros lançamentos é opcional. Consulte a Política de privacidade para conhecer os dados tratados, a conservação e os seus direitos. Pode contactar baxhentech@gmail.com para retirar pedidos de comunicação ou exercer os direitos aplicáveis.

**PENDENTE antes de publicar:** ajustar esse texto à base escolhida, ao alcance dos avisos e à política de retenção/prestadores efetivamente definida. O aviso completo deve estar ligado ao formulário em cada idioma oferecido.

Rótulo de versão sugerido, ainda não vigente: `privacy-2026-12-01-v1`. Publicar texto, data e arquivo da versão antes de o usar no CMS. Manter `legalReady=false`, `paymentEnabled=false` e checkout/live desligados ao abrir apenas o gratuito.

## 3. Proposta mínima para a compra — não publicar com pendências

### Conteúdo já confirmado que pode compor os termos

S01 «Ele tomou o meu lugar — Uma história de Davi», edição física em português, 36 páginas, a **€10 por exemplar**, total proporcional à quantidade, sem portes ao comprador para o ponto acordado. Compra antecipada com fornecimento assegurado pelo vendedor, sem meta mínima. Pré-venda apenas em Portugal; não há envio postal nesta fase.

Encerramento em **25/12/2026 às 23:59, Europe/Lisbon**. O limite de **23:28** para abrir uma nova sessão é técnico, calculado para acomodar a duração mínima Stripe e margem de um minuto; não é um horário comercial adicional confirmado pelo usuário. Publicar apenas os métodos realmente habilitados e testados na conta Stripe da entidade brasileira.

O levantamento inicial será na **Unanimis Setúbal, Estrada da Graça, 192, Setúbal**, por marcação após aviso. Pagamento não significa livro pronto. A impressão pode demorar até cinco dias úteis após início confirmado pela gráfica; esse prazo não é uma promessa de entrega ou de levantamento antes do Natal.

### Decisões operacionais ainda necessárias

| Tema | Proposta concreta | Decisão pendente |
| --- | --- | --- |
| Data de cumprimento | Informar uma data ou prazo real de disponibilização antes da compra; avisar o comprador de atraso e oferecer solução. | **PENDENTE:** calendário da tiragem, chegada ao ponto e prazo máximo assumido. O fecho da pré-venda não define esse prazo. |
| Fiscalidade | Manter o total anunciado de €10 e emitir os documentos devidos. | **PENDENTE:** validar faturação, tributos e obrigações transfronteiriças com quem acompanha a entidade BR. Não anunciar isenção/taxa de IVA ou NIF português inventados. |
| Cancelamento antes do levantamento | Receber a declaração com a referência, bloquear a entrega e tratar o reembolso pelo meio original, sem penalização comercial inventada. | **PENDENTE:** procedimento, responsável e texto final; respeitar direitos legais aplicáveis. |
| Devolução após entrega | Disponibilizar informação e formulário de livre resolução, canal online e local concreto para devolver. Separar desistência de defeito/conformidade. | **PENDENTE:** pessoa autorizada, endereço português de devolução/recolha e quem suporta os custos, informado antes da compra. Não presumir que a igreja aceita devoluções. |
| Terceiro autorizado | Proposta: adulto autorizado apresenta o código privado; confirmar referência, nome e quantidade, sem guardar cópia de documento. | **PENDENTE:** regra de autorização e forma de conferir identidade. O QR público da campanha não autoriza entrega. |
| Prazo de levantamento | Proposta a decidir: janela de 30 dias após o aviso, com contacto/lembrete e acordo para impedimentos. | **PENDENTE:** prazo e solução para não levantamento. Não prever perda automática do dinheiro, do exemplar ou do direito legal. |
| Falta de disponibilidade | Preservar o compromisso do vendedor; não substituir obra/edição unilateralmente. | **PENDENTE:** fluxo para atraso, alternativa aceite pelo comprador e eventual reembolso. |
| Reclamação e conflitos | Publicar os canais e mecanismos que correspondam ao enquadramento real. | **PENDENTE:** apurar obrigações aplicáveis à operação BR/PT; não inventar adesão a entidade portuguesa. |

### Direitos que o texto atual ainda não explica

O [DL 24/2014 consolidado](https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/2014-73222992) prevê informação pré-contratual, confirmação em suporte duradouro e, para a compra à distância comum de bens, livre resolução em 14 dias após posse física pelo consumidor/terceiro indicado. O reembolso ocorre, em regra, até 14 dias após comunicação da decisão, pelo meio original; quando aplicável, pode aguardar receção do bem ou prova da devolução. O consumidor dispõe de 14 dias após a comunicação para devolver; os custos dependem da informação prévia e do que o vendedor assumir. Sem prazo de cumprimento acordado, o artigo 19 prevê o máximo de 30 dias. Não presumir exceção para um livro padronizado só porque é impresso após encomendas. A chegada do lote ao ponto do vendedor não equivale ao levantamento pelo comprador. Preservar também os direitos por defeito/conformidade.

**Função online de livre resolução:** a Diretiva (UE) 2023/2673 acrescenta o artigo 11-A à Diretiva 2011/83: declaração online, confirmação pelo consumidor e comprovativo duradouro, com aplicação prevista desde **19/06/2026**. Não é apenas uma regra de serviços financeiros. A interface atual não apresenta esse percurso. Prepará-lo para a compra; **PENDENTE** confirmar a transposição/enquadramento nacional na revisão final, sem assumir que um link genérico para ajuda o implementa. [Texto da diretiva](https://eur-lex.europa.eu/eli/dir/2023/2673/oj), [Comissão Europeia](https://commission.europa.eu/law/law-topic/consumer-protection-law/consumer-contract-law/consumer-rights-directive_en).

Rótulo sugerido, ainda não vigente: `terms-2026-12-01-v1`. O finalizador de pagamento e a confirmação devem corresponder a esses termos e preço; o email do processador de pagamentos não substitui automaticamente toda a confirmação contratual.

## 4. Separação prática dos bloqueios

**Para o gratuito:** concluir aviso de privacidade e suas decisões, forma de provar pedidos/opt-ins e procedimento de retirada/direitos; publicar a versão correspondente; conferir persistência e comunicações que forem prometidas. Não são necessários Stripe live, um contrato pago aceite ou um indicador `legalReady` verdadeiro.

**Para a compra:** somar condições completas, prazo de cumprimento, devolução/levantamento, enquadramento fiscal, métodos de pagamento, função online aplicável e confirmação duradoura. Publicar versões e homologar as integrações antes de ligar cobrança. Este documento não altera as páginas, o CMS, as bases de dados ou os indicadores de disponibilidade.

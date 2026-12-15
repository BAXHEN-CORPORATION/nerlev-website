# Revisão dos termos, privacidade e emails — v02

15/12/2026. A instrução do proprietário autoriza concluir a revisão e testar emails de pedido, mantendo a cobrança real desligada. Esta revisão não publica uma versão comercial aprovada na base nem abre pagamentos. O documento anterior, [preparação jurídica](legal-readiness_2026-12-15.md), preserva o levantamento inicial.

## Alterações concretas

- Termos e privacidade revistos em português, inglês, espanhol e francês, com informação correspondente aos fluxos reais.
- Modelo completo de comunicação de livre resolução, disponível para guardar em TXT. A sede brasileira identifica o vendedor para receber a comunicação; a morada de retorno em Setúbal é apresentada separadamente. O proprietário autorizou expressamente a publicação dessa morada nos termos e nos documentos do comprador nesta revisão. O modelo não é uma função automática de resolução contratual.
- Cada nova cotação guarda a cópia integral dos termos, privacidade e modelo apresentados, respetivas versões, idioma e SHA-256. A encomenda conserva esse JSON. O comprador pode consultar e guardar os documentos da sua cotação antes de continuar.
- O email de confirmação usa os documentos persistidos na encomenda, como três anexos TXT UTF-8. A tarefa não reconstrói o contrato a partir de páginas que podem ter mudado. Um snapshot corrompido, incompleto ou com versão/idioma diferentes impede o envio em vez de substituir silenciosamente o texto. Pedidos antigos sem snapshot não recebem textos atuais retroativamente.
- Confirmação e expedição apresentam livros, língua física, quantidades, subtotal, portes, total, destino e remessa aplicável. A atualização financeira informa o estado concreto. Estes emails não são apresentados como fatura fiscal.
- O consentimento facultativo no checkout usa a mesma informação de newsletter que o servidor regista. Quando a recolha de audiência está fechada, o checkout não mostra uma opção que faria a compra falhar.
- O questionário explica que as respostas ficam associadas à sessão e podem ser ligadas ao email posteriormente fornecido. Os pontos de recolha passam a mostrar ligação à privacidade; deixam de sugerir anonimato ou prometer novidades sem consentimento.
- A nova versão do aviso do questionário identifica apenas novas submissões. Os registos históricos não são reclassificados nem recebem consentimento retroativo.
- Fora de Portugal, o destino Amazon verificado para o país e a edição é apresentado sem exigir nome ou email. O proprietário aprovou esta alteração. A inscrição facultativa mantém as suas escolhas e controlos próprios e não condiciona o link externo. Em Portugal não se apresenta compra Amazon.

## Condições comerciais utilizadas

O lançamento continua limitado ao livro físico B01 em português, €10 por exemplar, com entrega própria em Portugal continental, Madeira e Açores. Expedição de livros em stock em até cinco dias úteis após pagamento confirmado; expedição e entrega são momentos diferentes. O prazo supletivo de entrega de 30 dias não é uma promessa de entrega natalícia. Portes por remessa, cotados antes do pagamento; subtotal global de livros a partir de €40 isenta todas as remessas da encomenda.

A redação preserva comunicação de livre resolução em 14 dias, retorno em 14 dias após comunicação e reembolso nos termos legais, incluindo a possibilidade legal de retenção até receber os livros ou prova de envio. A proposta operacional para um retorno sem defeito é o consumidor suportar somente o custo direto do envio; a solução de defeito ou erro de expedição não lhe transfere custos. O texto não exige embalagem inviolada nem autorização prévia para comunicar a decisão. [DL 24/2014, artigos 4.º, 6.º e 10.º–14.º e anexo](https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/2014-73222992).

O regime de falta de conformidade é tratado separadamente da desistência. A redação preserva os meios legais para um livro novo danificado, errado ou defeituoso e não apresenta um prazo comercial mais curto como substituto desses direitos. [DL 84/2021](https://diariodarepublica.pt/dr/detalhe/decreto-lei/84-2021-172938301).

## Informação e escolhas de privacidade

A compra e a distribuição usam os dados necessários à encomenda. Novidades exigem escolha separada; no fluxo da loja, a inscrição depende da confirmação do email. O pedido de resultado do questionário e as respostas editoriais têm informação e escolhas próprias. Dar um email para receber um resultado ou uma resposta não constitui, por si só, autorização promocional.

Os prazos de cookies e tokens não são descritos como apagamento da base. A informação usa critérios de necessidade, atendimento, cumprimento e defesa de direitos; o procedimento de exercício de direitos é manual, pelo contacto público. Não se promete uma eliminação automática ainda inexistente. A associação de um UUID ao email não é descrita como anonimização. [RGPD, artigos 5.º, 6.º e 12.º–14.º](https://eur-lex.europa.eu/eli/reg/2016/679/oj), [CNPD: direitos](https://www.cnpd.pt/cidadaos/direitos/).

Stripe, Resend, alojamento, base de dados, medição facultativa, distribuição e contactos externos são identificados conforme o uso efetivo. A localização do vendedor no Brasil não é convertida numa promessa de tratamento exclusivamente na UE. Documentação pública de um prestador não é registada como prova de um DPA assinado ou da região concreta da conta.

## Definições confirmadas e pendências da operação

1. **Faturação e fiscalidade:** o proprietário confirmou que ainda não estão definidas a entidade emitente nem a documentação fiscal das vendas expedidas de Portugal. Essa é uma pendência efetiva que mantém a cobrança fechada. Não foram inventados NIF português, taxa ou isenção de IVA, representação fiscal, documento nem prazo fiscal de arquivo.
2. **Instruções físicas de retorno:** morada de Setúbal confirmada e publicação expressamente autorizada pelo proprietário nesta etapa. A fonte única é `publicSite.returnsAddress`; é apresentada nos termos e no modelo anexo, distinguindo-a da sede brasileira. Integra também os documentos congelados da cotação e da confirmação de novos pedidos. Não é reutilizada como um dado pessoal de compradores.
3. **Acesso internacional:** o proprietário aprovou link Amazon livre e inscrição opcional. A projeção no servidor exige destino verificado, país correspondente e URL Amazon validada; a loja não recolhe nome/email para disponibilizar esse link. A inscrição continua fechada enquanto os seus próprios controlos de privacidade/publicação estiverem fechados.
4. **Estrutura e prestadores:** confirmar o enquadramento de reclamações/RAL, eventual representação do responsável na UE, regiões, contratos e conservação fiscal efetivos. A revisão não inventa adesão a um centro, registo de Livro de Reclamações ou nomeação. O modelo de comunicação não é tratado como prova de uma função online de retratação; a transposição/aplicação nacional da Diretiva (UE) 2023/2673 permanece identificada para validação.

Estes pontos são separados das correções de código e da entrega técnica de emails. Continuam a impedir declarar a operação pronta para cobrança. Nenhuma resposta pendente é presumida por passagem de tempo.

## Evidência e abertura

Os testes desta etapa usam encomendas fictícias e base isolada. Qualquer envio real de teste é limitado ao email do proprietário, com identificação explícita de TESTE. Aceitação pela API de envio e receção no Gmail são verificações distintas e devem ser registadas separadamente na prova final.

Os resultados concretos, destinatário, hashes dos documentos, verificações de repetição e receção, e limites do ensaio são registados nas provas externas e no relatório de conclusão. Não se usa um pagamento LIVE para validar emails ou textos.

`NERLEV_STORE_CHECKOUT_ENABLED`, `NERLEV_STORE_LIVE_PAYMENTS_ENABLED` e os controlos legados permanecem desligados. A política de produção mantém `publicationStatus=draft`, `checkoutEnabled=false`, `legalReady=false`, `acceptsAudience=false` e versões comerciais nulas. A eventual aprovação dos textos e a decisão de abrir cobrança são etapas posteriores e explícitas.

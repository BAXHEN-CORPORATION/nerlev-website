# Preparação jurídica e de privacidade — loja postal B01

Este é o levantamento inicial. As decisões posteriores do proprietário, a redação revista e as correções de documentos/emails estão em [revisão v02](legal-review-2026-12-15-v02.md); os pontos deste levantamento não devem ser tratados como pendências atuais sem essa leitura.

Data: 15/12/2026. **Proposta para revisão; não aprovada pelo proprietário.**

A autorização desta etapa permite preparar os textos. Não permite declarar concluídos o enquadramento fiscal, os contratos com prestadores ou a análise jurídica, nem abrir cobrança ou marketing. `legalReady`, versões comerciais de termos/privacidade e controlos de produção não são alterados por este trabalho. O aviso público de revisão permanece nos quatro idiomas.

## Entrega concreta

- `src/modules/launch/content/legal-draft.ts`: proposta PT/EN/ES/FR, com 11 secções de termos e 12 de privacidade por idioma, referências oficiais e dos serviços.
- `src/modules/launch/content/institutional.ts`: reutiliza essa fonte, preservando missão, parcerias, ajuda e perguntas frequentes.
- `src/modules/launch/ui/InstitutionalPages.tsx`: apresenta a introdução também na privacidade, mantém identificação e contactos públicos do vendedor e mostra as referências. Não grava versões nem altera configuração.
- Este documento: decisões propostas, factos, lacunas de implementação e evidência necessária para uma decisão futura de abertura.

A data editorial desta proposta não é uma versão de política publicada. Não se carimba consentimento histórico com este texto. As traduções têm a mesma estrutura e não escolhem foro nem retiram direitos obrigatórios.

## Base comercial confirmada para a redação

| Tema             | Definição utilizada                                                                           | Limite da afirmação                                                                                                                                           |
| ---------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lançamento       | B01, edição física portuguesa, €10 por exemplar                                               | Não atribuir o preço de Portugal às ofertas Amazon de outras edições                                                                                          |
| Stock            | Proprietário confirmou 90 exemplares existentes                                               | Não escrever um contador fixo de 90 no texto público; o servidor confirma disponibilidade atual. Este documento não provisiona nem certifica o saldo do banco |
| Destino          | Portugal continental, Açores e Madeira                                                        | Não anunciar envio próprio para outros países                                                                                                                 |
| Expedição        | Até cinco dias úteis após pagamento confirmado para livros em stock                           | Não equivale a entrega em cinco dias. Prazo máximo de transporte/entrega ainda deve ser definido e mostrado antes de pagar                                    |
| Portes           | Cotação do servidor, por remessa, com serviço postal, embalagem e preparação                  | Estimativas autorizadas no [plano comercial](store-launch-2026-12-15.md); não chamar pesos estimados de medidos                                               |
| Gratuidade       | Subtotal global de livros da encomenda a partir de €40                                        | Isenta todas as remessas do pedido; portes não contam para atingir €40                                                                                        |
| Pagamento        | Stripe, confirmação pelo estado validado do processador                                       | Comprovativo Stripe e email do pedido não são apresentados como fatura fiscal                                                                                 |
| Atendimento      | `baxhentech@gmail.com` e WhatsApp público já confirmado                                       | Não publicar morada residencial de expedição nem tokens de acesso                                                                                             |
| Identificação    | Baxhen / LEONARDO REBOUCAS BATISTA & CIA LTDA, CNPJ e sede pública existentes em `publicSite` | É a identificação declarada pelo proprietário; não prova registo IVA, representação fiscal ou estabelecimento português                                       |
| Fora de Portugal | Amazon por país e edição verificados, precedida de nome/email no desenho atual                | A base e a necessidade dessa recolha continuam pendentes; marketing é separado                                                                                |

## Termos: o que foi preparado e o que falta

### Direitos que a proposta preserva

Para o livro físico normal vendido à distância, a proposta descreve a comunicação de livre resolução em 14 dias seguidos desde a receção, contando da última entrega quando vários bens da mesma encomenda chegam separadamente. Há mais 14 dias após a comunicação para devolver. Não se exige autorização prévia nem embalagem inviolada; manuseamento excessivo pode causar desvalorização. No caso de resolução integral, incluem-se os portes normais pagos no reembolso, admitindo a retenção até receção/prova de envio nos termos legais. O pagamento é restituído pelo mesmo meio, sem custos, salvo acordo expresso do consumidor. [DL 24/2014, artigos 10.º–14.º e anexo](https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/2014-73222992).

A falta de conformidade é tratada separadamente da desistência: garantia legal de três anos para bens novos, presunção de dois anos e direito de rejeição nos primeiros 30 dias, com os meios de ressarcimento e custos do profissional previstos na lei. A proposta também preserva o risco do vendedor até à receção, quando é ele a organizar o transporte. [DL 84/2021, artigos 11.º–20.º](https://diariodarepublica.pt/dr/detalhe/decreto-lei/84-2021-172938301).

### Escolhas operacionais propostas, ainda sem aprovação

1. **Devolução sem defeito:** custo direto do retorno pelo consumidor, desde que informado antes da compra. A NerLev suporta os custos que lhe incumbam em caso de defeito, livro errado ou erro de expedição. O proprietário ainda precisa de confirmar esta escolha e o procedimento de receção.
2. **Morada de devolução:** disponibilizar um endereço operacional válido em Portugal antes da abertura. A sede brasileira existente não deve ser assumida como destino de retorno e a morada residencial de expedição não é publicada nesta preparação. A ausência da morada é uma pendência a resolver, não uma condição para o consumidor poder comunicar desistência.
3. **Entrega:** escolher um prazo máximo concreto para continente e ilhas, compatível com a expedição em até cinco dias úteis, e incorporá-lo na informação pré-contratual/confirmada. A referência supletiva de 30 dias na proposta não transforma o prazo de expedição numa previsão de trânsito. Não prometer entrega natalícia.
4. **Cancelamento/reembolso:** atendimento recebe o pedido, identifica apenas os dados necessários, distingue desistência de defeito, acompanha datas e regista a decisão. Eventual reembolso Stripe deve ser uma operação autorizada e reconciliada. Não foi implementado nesta etapa um portal automático de devolução/reembolso; a cláusula não afirma que exista.
5. **Documento duradouro:** confirmar que a informação final, formulário e versão aceite ficam disponíveis ao cliente em suporte duradouro. Um link para uma página editável, sozinho, não deve ser tratado como prova completa do que foi contratado.

### Formulário de livre resolução: proposta de conteúdo

Modelo a finalizar com o endereço operacional confirmado. Pode ser usado por email; o consumidor continua livre de usar outra declaração inequívoca. Não é uma submissão funcional nem a função online de retratação.

```text
Para: Baxhen / LEONARDO REBOUCAS BATISTA & CIA LTDA
Email de atendimento: baxhentech@gmail.com
Morada operacional de devolução: [POR CONFIRMAR E PUBLICAR ANTES DA ABERTURA]

Comunico que pretendo exercer a livre resolução da compra dos seguintes livros:
Livros e quantidades:
Referência da encomenda:
Data da encomenda:
Data de receção:
Nome do consumidor:
Morada do consumidor:
Data da comunicação:
Assinatura (apenas se a comunicação for em papel):
```

A Diretiva (UE) 2023/2673 acrescenta uma função de retratação para contratos à distância celebrados por interface online, com aplicação prevista desde 19/06/2026. **A pesquisa desta etapa não comprovou a transposição portuguesa nem resolve a aplicação concreta à operação.** Validar juridicamente o requisito e preparar a implementação necessária antes de abrir vendas; não afirmar que um `mailto`, o WhatsApp ou este modelo já cumprem a função. [Texto oficial, artigo 1.º, que introduz o artigo 11.º-A, e artigo 2.º](https://eur-lex.europa.eu/eli/dir/2023/2673/oj).

Identificar o regime aplicável de Livro de Reclamações e resolução alternativa de litígios, a entidade competente e as referências a publicar, conforme a estrutura efetiva da operação. Não inventar adesão ou número de registo. Não reinserir o antigo link obrigatório da plataforma europeia RLL/ODR: a plataforma foi encerrada em 20/07/2025. [Regulamento (UE) 2024/3228](https://eur-lex.europa.eu/eli/reg/2024/3228/oj).

## Fiscalidade e faturação: decisão ainda necessária

O código da loja e os textos não substituem o enquadramento do vendedor brasileiro que mantém ou expede livros em Portugal. Obter com o contabilista/assessor uma definição registada sobre entidade que transmite os livros, titularidade e origem jurídica do stock, eventual estabelecimento, registo e representação IVA, imposto aplicável aos livros e portes no continente/ilhas, documento a emitir e arquivo fiscal. Não concluir que o CNPJ basta, nem que a estrutura é proibida, sem os factos e a análise aplicável.

O CIVA relaciona a localização da transmissão com o início do transporte e contém regras condicionais de representação para sujeitos não residentes. As obrigações e formalidades de faturação devem ser avaliadas para a operação concreta. Fontes AT: [artigo 6.º](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/civa_rep/Pages/iva6.aspx), [artigo 30.º](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/civa_rep/Pages/iva30.aspx), [artigo 29.º](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/civa_rep/Pages/iva29.aspx), [artigo 36.º](https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/civa_rep/Pages/iva36.aspx).

Não foram fixados IVA de 6%, isenção, fatura portuguesa automática, regime de importação ou prazo fiscal de retenção. O preço anunciado de €10 e o total da cotação não resolvem essas questões. A pendência fiscal mantém o aviso público e a cobrança desligada.

## Privacidade: inventário e fundamentos a validar

| Finalidade                | Dados/fonte no desenho atual                                                                       | Fundamento proposto e ponto de validação                                                                                                                                                                                                                        |
| ------------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cotação, compra e entrega | Adulto, email, morada, telefone opcional, SKU/quantidades, valores, referências, estados, remessas | Contrato/diligências solicitadas; dever legal fiscal apenas depois de apurado. A morada é necessária para expedir, não para novidades                                                                                                                           |
| Acesso Amazon             | Nome/email obrigatórios, país, idioma, SKU, data                                                   | **Pendente.** Não há prova de necessidade para executar um contrato Amazon. Documentar finalidade, necessidade e equilíbrio se se pretender interesse legítimo; confrontar alternativas menos intrusivas. Não converter esta recolha em autorização promocional |
| Novidades                 | Nome/email, idioma, escolha, confirmação, versão/texto e datas                                     | Consentimento separado, desmarcado, com confirmação por email e retirada. Double opt-in ajuda na prova, mas não sana outra finalidade sem base                                                                                                                  |
| Sugestões/ajuda/parcerias | Contacto e texto enviado                                                                           | Pré-contrato quando relacionado com compra solicitada; nas restantes mensagens, documentar o fundamento e eventual interesse legítimo de responder. Prevenir inclusão desnecessária de dados sensíveis                                                          |
| Informação familiar       | Quantidade de filhos/faixas etárias opcionais ligadas ao adulto                                    | Finalidade editorial distinta, necessidade/minimização e base ainda a decidir. A associação ao email não é anónima. O opt-in para novidades não autoriza automaticamente segmentação familiar                                                                   |
| Questionário e resultado  | Sessão UUID, respostas/resultado e email se fornecido no fluxo                                     | A informação específica do questionário requer revisão própria. UUID pode ser ligado ao email; não chamar o conjunto de anónimo nem presumir consentimento promocional da loja                                                                                  |
| Operação e segurança      | Metadados técnicos e registos de pedidos/tarefas/eventos; limitador legado inclui chave com IP     | Interesse legítimo de segurança a documentar, além dos deveres aplicáveis. Não declarar “não recolhemos IP” nem transferir conteúdo de formulários para analytics                                                                                               |
| Medição pública           | PostHog, apenas após autorização; configuração sem autocapture/session recording                   | Consentimento para medição facultativa, alterável pelo controlo de cookies existente. Verificar conta/região/DPA e duração dos eventos                                                                                                                          |

O RGPD exige finalidade, minimização, base e informação sobre destinatários, conservação e transferências; não basta acrescentar “aceito a privacidade”. Para o interesse legítimo, documentar os três testes cumulativos antes do tratamento, incluindo alternativas menos intrusivas. [RGPD, artigos 5.º, 6.º, 12.º–14.º e 28.º](https://eur-lex.europa.eu/eli/reg/2016/679/oj), [EDPB, Diretrizes 1/2024, versão final 2.0 de 10/11/2026](https://www.edpb.europa.eu/system/files/2026-11/edpb_guidelines_202401_legitimateinterest_v2_en.pdf).

Comunicações promocionais a pessoas singulares sem relação prévia exigem consentimento prévio expresso no enquadramento estudado. Interesse em medir procura não é autorização de marketing. A condicionalidade do consentimento e os dados desnecessários ao serviço também têm de ser avaliados. [CNPD, Diretriz 2022/1](https://www.cnpd.pt/umbraco/surface/cnpdDecision/download/121958), [Lei 41/2004, artigo 13.º-A](https://diariodarepublica.pt/dr/legislacao-consolidada/lei/2004-106523049-183878511), [EDPB, Diretrizes 05/2020 sobre consentimento](https://www.edpb.europa.eu/documents/guideline/guidelines-052020-on-consent-under-regulation-2016679_en).

## Prestadores e transferências: não confundir documentação pública com prova da conta

| Serviço                         | Função observada no código/desenho                                                    | Documentos oficiais e evidência em falta                                                                                                                                                                                                                                                                                                                      |
| ------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Stripe                          | Checkout, identificadores/estados, reconciliação de pagamento                         | [Privacidade](https://stripe.com/privacy), [DPA](https://stripe.com/legal/dpa). Pode atuar como subcontratante e/ou responsável consoante a finalidade; confirmar entidade contratante e termos efetivos                                                                                                                                                      |
| Resend                          | Mensagens transacionais, confirmação e novidades autorizadas, por tarefas persistidas | [Privacidade](https://resend.com/legal/privacy-policy), [DPA](https://resend.com/legal/dpa). Confirmar conta/termos aplicáveis, subcontratantes e tratamento do conteúdo/destinatários                                                                                                                                                                        |
| Supabase                        | PostgreSQL/PostgREST para dados da aplicação                                          | [Privacidade](https://supabase.com/privacy), [DPA](https://supabase.com/legal/customer-resources/data-processing-addendum), [residência e transferências](https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq). Região real e acesso de suporte por confirmar; escolher região não garante ausência de outros tratamentos fora dela |
| Netlify                         | Alojamento, execução e tarefas programadas                                            | [Privacidade](https://www.netlify.com/privacy/), [DPA](https://www.netlify.com/pdf/netlify-dpa.pdf/). Confirmar contrato, funções/regiões/logs e subcontratantes da conta                                                                                                                                                                                     |
| Payload                         | Software de CMS/autenticação e painel restrito alojado pela operação                  | Não presumir serviço Payload Cloud nem novo destinatário externo. Rever acesso dos operadores e infraestrutura efetiva onde é executado                                                                                                                                                                                                                       |
| PostHog                         | Medição facultativa de páginas públicas permitidas                                    | [Privacidade](https://posthog.com/privacy), [DPA](https://posthog.com/dpa). A página do DPA é uma prévia: o próprio prestador exige acordo gerado e assinado na organização para ser vinculativo. Não há evidência nesta tarefa de assinatura/região/retenção da conta                                                                                        |
| CTT                             | Distribuição postal com os dados necessários do destinatário                          | [Privacidade](https://www.ctt.pt/home/politica-privacidade/index). Confirmar a modalidade e os dados transmitidos no procedimento real, sem presumir integração API automática                                                                                                                                                                                |
| Amazon                          | Destino externo verificado, onde ocorre outra compra                                  | Confirmar vendedor/oferta e informação da plataforma de destino por país. Não enviar nome/email em parâmetros do link nem atribuir à NerLev a política comercial da oferta externa                                                                                                                                                                            |
| Email de atendimento e WhatsApp | Contactos públicos existentes, resposta fora do formulário                            | Inventariar também Google/Gmail e WhatsApp/Meta conforme uso efetivo, acessos, arquivo, contratos e transferências. Os prestadores técnicos da loja não cobrem automaticamente estes canais                                                                                                                                                                   |

A Comissão reconheceu o Brasil por decisão de adequação em janeiro de 2026; isso pode ser relevante para transferências abrangidas, mas não prova base legal, DPA, região dos serviços ou toda a cadeia de tratamento. Não prometer “dados apenas na UE”. A avaliação de eventuais garantias/transferências ulteriores depende dos destinatários e das contas efetivas. [Comissão Europeia, decisões de adequação](https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/adequacy-decisions_en), [Decisão de Execução (UE) 2026/179](https://eur-lex.europa.eu/eli/dec_impl/2026/179/oj).

Avaliar ainda a necessidade de representante do responsável na UE e de encarregado de proteção de dados, sem publicar nomeações inexistentes. O email geral serve de canal proposto de exercício de direitos; não é apresentado como um encarregado nomeado.

## Conservação: proposta interna, não política aprovada nem automatismo existente

**Os prazos abaixo são opções de trabalho para decisão e validação; não são prazos legais afirmados, não estão aprovados pelo proprietário e não foram programados nesta etapa.** Não os publicar como garantia de apagamento. A aplicação atual não tem um processo geral de eliminação agendada dos registos pessoais. Cancelar marketing cancela subscrição/tarefas abrangidas, sem apagar encomendas, prova ou todos os históricos.

| Categoria                                 | Proposta para discutir                                                                                             | Implementação/decisão necessária                                                                                             |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| Pedido de acesso Amazon sem compra NerLev | Rever/apagar o registo identificável 90 dias depois do pedido, salvo solicitação em curso ou obrigação justificada | Primeiro resolver se é necessário recolher. Definir anonimização real de contagem agregada, não apenas trocar email por hash |
| Informação familiar opcional              | Rever/remover dados identificáveis após 90 dias da análise editorial                                               | Fixar finalidade/base separadas, reduzir dados e evitar conservar perfis familiares sem necessidade                          |
| Novidades ainda não confirmadas           | Remover contacto pendente após sete dias sem confirmação                                                           | O token atual de confirmação vale 48 horas; expiração do token não apaga o registo. Necessita tarefa e testes próprios       |
| Novidades confirmadas                     | Até retirada; rever a necessidade após 24 meses sem interação voluntária verificável                               | Não presumir leitura de emails nem usar abertura rastreada como novo consentimento. Definir o que acontece após revisão      |
| Prova de consentimento e supressão        | Avaliar conservação mínima por três anos após retirada, separada do uso promocional                                | Validar prazo de defesa de direitos e minimização; registo de supressão também é dado pessoal, mesmo pseudonimizado          |
| Sugestões/ajuda/parcerias encerradas      | Rever após 12 meses do encerramento                                                                                | Distinguir conversas em curso, compromissos contratuais e dados dispensáveis. Incluir Gmail/WhatsApp no procedimento         |
| Cotação/pedido não pago                   | Rever dados dispensáveis 30 dias após encerramento efetivamente reconciliado                                       | Não apagar tentativas pendentes/incertas, prova necessária a disputas ou referências de integridade antes de reconciliação   |
| Pedido pago e documentos fiscais          | **Prazo numérico por definir com o enquadramento fiscal e as obrigações de garantia/defesa de direitos**           | Separar arquivo obrigatório dos dados operacionais dispensáveis; não aplicar automaticamente 10 anos por analogia            |
| Registos técnicos, IP e filas/eventos     | Propor revisão em 30 dias, com exceções justificadas para incidentes/disputas e integridade                        | Inventariar aplicação, backups e retenção dos prestadores. Uma janela de rate limit não demonstra eliminação física da linha |

O carrinho local contém somente SKU/quantidade e permanece até alteração/limpeza no navegador. Cookies observados: país até um ano; acesso loja até 180 dias, legado até 90; escolha de medição 180 dias. Estes limites, os 15 minutos da cotação e os 48 horas do token de newsletter **não constituem uma política de conservação da base**.

## Exercício de direitos e resposta operacional

Proposta de procedimento: receber pelo contacto público; localizar o registo com dados mínimos; verificar identidade apenas proporcionalmente; classificar acesso, retificação, oposição, limitação, portabilidade, retirada ou apagamento; verificar obrigação de arquivo/defesa de direitos; executar e registar a resposta, incluindo serviços externos quando aplicável. Nenhuma operação de apagamento foi executada por esta preparação. A resposta é devida, em regra, num mês; a prorrogação legal deve ser motivada dentro desse prazo. [CNPD, direitos e modo de exercício](https://www.cnpd.pt/cidadaos/direitos/).

A pessoa pode reclamar à CNPD ou à autoridade competente sem esperar aprovação do vendedor. Disponibilizar ligação direta ao [canal oficial de participações da CNPD](https://www.cnpd.pt/cidadaos/participacoes/). Não exigir cópia integral de documento de identidade por defeito, não tornar pagamento/compra condição de exercício e não prometer apagamento de elementos que devam ser conservados por lei.

## Decisão futura de abertura

Antes de submeter uma versão final à aprovação do proprietário, consolidar resposta fiscal, prazo máximo de entrega, endereço operacional de devolução, escolha dos custos de retorno, procedimento de reembolso, informação em suporte duradouro, reclamações/RAL e função de retratação aplicável. Para recolha de dados, consolidar bases/minimização do gate e família, prazos, destinatários/contratos/regiões, exercício de direitos e informação dos fluxos antigos.

A aprovação futura deve referir o texto efetivo PT e as traduções correspondentes e gerar versões comerciais próprias através do fluxo previsto. Preparar esta proposta não altera `legalReady`, `termsVersion`, `privacyVersion`, consentimento de marketing, stock, configuração de pagamentos, email, prestadores ou dados reais. A decisão de ativação continua separada desta entrega.

# Conteúdo e dados aplicados no protótipo v04

23 de novembro de 2026. Atualização das informações do design com os dados confirmados pelo usuário. A v04 aplica os dados públicos de preço, vendedor, contacto, igreja e campanha, preservando a v03. Os dados estruturados preparam a futura integração; nenhum CMS ou banco foi alterado.

## Preço e campanha

Aplicar **€10 por exemplar** como preço final da pré-venda direta. Remover “preço de referência”, “preço final a confirmar” e a marcação correspondente. O total dos livros é a quantidade multiplicada por €10. O transporte até a igreja fica por conta da NerLev, sem cotação de portes ao comprador.

O usuário definiu Natal como limite da pré-venda: usar **25 de dezembro de 2026** como data de encerramento no calendário Europe/Lisbon. A disponibilidade e a marcação do levantamento continuam por aviso, sem transformar esse encerramento em promessa de retirada até o Natal.

**Alteração do modelo comercial:** a compra não depende de atingir uma meta mínima. A NerLev assegura o fornecimento, usando impressão local para o volume que justificar a tiragem e aquisição alternativa dos exemplares quando o volume for baixo. A origem alternativa fica somente na gestão interna; a Amazon continua oculta no percurso público Portugal.

Trocar “Participe na primeira tiragem” por uma formulação que corresponda à oferta: **“Reserve o seu exemplar do Natal de Davi e escolha onde vai levantá-lo.”** O comprador adquire o livro descrito; não uma promessa de que a impressão necessariamente virá de um lote local específico.

## Vendedor e contato

Usar os dados de `02-dados-iniciais.json`:

- Baxhen, razão social **LEONARDO REBOUCAS BATISTA & CIA LTDA**, CNPJ **44.388.658/0001-98**.
- Sede na **Avenida Paulista, 1636, Conj. 4, Bela Vista, São Paulo — SP, CEP 01310-200, Brasil**.
- Email **baxhentech@gmail.com**.
- WhatsApp **+351 932 529 986**, ligação `https://wa.me/351932529986`.

Apresentar o país e a identificação fiscal corretos no vendedor. O endereço da empresa e o ponto de levantamento são campos diferentes. O contato é público; não é necessário copiar dados pessoais de sócios, documentos integrais ou credenciais para o site.

## Primeira igreja real

Substituir o primeiro registro real de lançamento por **Unanimis Setúbal**, em **Estrada da Graça, 192, Setúbal, Portugal**. O endereço foi confirmado pelo usuário. Não inventar código postal.

Condição: **levantamento por marcação prévia, após o aviso de disponibilidade**, combinado com a NerLev/Leonardo pelo email ou WhatsApp acima. Não apresentar horários gerais de culto como horários de retirada. Não atribuir a uma pessoa da igreja a responsabilidade sem sua designação.

Manter igrejas e perfis de demonstração apenas na camada de testes. Na base para importação real, há somente a Unanimis Setúbal; não importar igrejas A/B/C ou pedidos fictícios do protótipo.

## Aplicação por tela

| Tela | Atualização |
| --- | --- |
| P01/P02 | Preço final, prazo da pré-venda e oferta sem condição de meta mínima. Preservar regra de país. |
| P02 | Bloco de levantamento real na Unanimis. A impressão de até cinco dias úteis continua como referência de produção local, sem prazo automático de retirada. |
| P03 | Amostra sem alteração. As opções no fim usam preço/condições atuais. |
| P04/P06 | Interesse gratuito continua sem garantia de exemplar. A preferência real passa a ser Unanimis; a compra paga continua a partir do interesse. |
| P05 | Remover preço provisório e a pendência “se a produção não avançar”. Substituir por fornecimento assegurado pelo vendedor e levantamento por aviso/agendamento. Manter condições legais específicas ainda em preparação. |
| P05b/P07 | Total de €10 por exemplar; Stripe como prestador selecionado, com integração ainda pendente; ponto e contato corretos. Nenhum canal interno de abastecimento aparece na confirmação Portugal. |
| P08/P09 | Não transportar automaticamente a oferta do S01 para o B01. Dados sem confirmação específica devem ser omitidos na versão pública, em vez de mostrar “A confirmar”. |
| P10/P11 | Contato real e informação de parceria. A solicitação de cadastro de outra igreja passa por análise antes de virar ponto. |
| P12 | Contacto real, agendamento por email/WhatsApp, instrução de indicar referência do pedido e separação entre prazo de impressão e levantamento. |
| P13/P14 | Preencher vendedor e contatos; reservar para revisão final as regras legais de cancelamento/devolução, faturação e tratamento de dados. |
| P18 | Campanha da Unanimis com endereço/contatos reais apenas na variante Portugal; no exterior, conservar só a origem da divulgação e a opção comercial internacional. |
| P19 | Endereço real, aviso e marcação; código do próprio pedido somente quando pronto. |
| P20 | Preservar a entrega única validada. Responsáveis reais dependem de cadastro e autenticação na implementação. |

## Administração das igrejas

O próximo escopo de implementação inclui lista, criação, edição, ativação, suspensão e arquivo de igrejas/pontos, além da campanha por igreja. O [desenho técnico do painel](01-payload-e-cadastro-igrejas.md) especifica campos, estados e permissões.

## Pendências que não devem ser preenchidas por suposição

Configuração da conta e integração do Stripe; configuração de faturação/impostos; cancelamento/devolução/reembolso e prazo de não levantamento; calendário físico do primeiro lote; domínio remetente verificado; autenticação e convites de responsáveis; destinos de compra por país/edição; capa final.

O Stripe foi escolhido pelo usuário como prestador de cobrança. A escolha deixou de ser pendência; conta e integração ainda precisam ser configuradas.

Não repetir como pendências o preço, o vendedor, o email, o WhatsApp, o nome/endereço da primeira igreja, o modo de agendamento, quem assume o transporte, o limite de calendário informado ou a condição de fornecimento: esses pontos já foram respondidos pelo usuário.

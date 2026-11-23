# Pedido de revisão para o Claude Design

Revise o protótipo NerLev em `docs/design/natal-davi_prototipo_2026-11-23_v01`, aberto pela configuração `prototipo-natal` de `.claude/launch.json`. Preserve a v01 e entregue uma nova versão identificada. Esta etapa continua sendo design para validação do usuário. Só depois do design validado faremos a implementação no site.

Use também `00-parecer.md` e `02-fluxo-igrejas-e-regras.md`. O planejamento de 18/11 continua válido onde não conflitar com as novas decisões abaixo.

## Decisões novas do usuário

1. A pré-venda NerLev ocorre **apenas em Portugal**.
2. Nesta fase **não há envio por correio**. Uma futura operação para países europeus permanece fora da oferta atual.
3. O cliente deve poder escolher uma **igreja participante para levantar o livro**, com referência e controle da entrega.
4. Cada igreja pode ter uma campanha própria de divulgação, com link/QR e identificação da origem do pedido.
5. **A Amazon só aparece para países diferentes de Portugal.** O S01 já está disponível nesse canal. Não mostrar menções Amazon no percurso Portugal.

Não confundir idioma com país: alguém que lê em inglês pode comprar em Portugal; alguém que lê em português pode estar no Brasil. Use uma escolha visível de país, que possa ser alterada. Não pedir localização do dispositivo. Antes da escolha, manter a amostra acessível e pedir o país para apresentar a opção de compra.

## Direção visual

Preserve a identidade editorial atual: creme e azul NerLev, vinho do S01, dourado nos destaques, logo e imagens reais. Mantenha o título e as ações antes da capa grande no telemóvel. A capa à direita segue identificada como candidata nas notas, sem nova aprovação inferida.

No percurso Portugal, apresente a síntese **“Pré-venda em Portugal · levantamento em igrejas participantes”** junto da oferta. Isso substitui a expectativa de envio postal. O nome de uma igreja só aparece como ponto real depois de confirmado; no protótipo, use “Igreja Exemplo — demonstração”. Não invente endereço, pastor, parceria ou data.

## Compra em Portugal

Percurso proposto:

**Campanha da igreja ou página do livro → amostra opcional → interesse gratuito ou pré-venda → igreja de levantamento → revisão → pagamento hospedado simulado → confirmação → acompanhamento → pronto para levantar → entregue.**

Na compra, mostrar título/edição, quantidade, nome do adulto que vai levantar, email, igreja e localidade, endereço/instruções confirmados, preço final e condições. Não pedir morada de entrega em casa. Dados de faturação necessários podem pertencer ao prestador, sem serem apresentados como morada de envio.

O resumo antes do pagamento repete o ponto escolhido e o total. Remover “Portes no passo seguinte”, “Envio” e promessa de correio. Não anunciar “levantamento gratuito” nem cobrar uma taxa sem decisão comercial. Se houver custo obrigatório, o total deve mostrá-lo antes do pagamento; caso contrário, não inventar taxa.

Se não houver ponto ativo, a igreja estiver indisponível ou o país não for Portugal, impedir a continuação da pré-venda local. Oferecer interesse gratuito/aviso ou outro ponto ativo, conforme o caso. “A minha igreja não está na lista” regista uma solicitação; não cria automaticamente um ponto de retirada.

## Interesse gratuito

É um registo sem pagamento, sem garantia de exemplar ou de entrega. Em Portugal, a igreja pode ser uma preferência opcional; ela só será validada como ponto no percurso pago. Fora de Portugal, o eventual cadastro é **“Receber novidades no meu país”**, separado da pré-venda e sem promessa de remessa futura.

Não tratar interesse gratuito como venda, financiamento ou autorização para levantar. Se a pessoa decidir pagar depois, continuar a partir do seu interesse sem duplicar pedidos ou somar duas vezes a quantidade.

## Campanha por igreja e controle

Proponha um modelo reutilizável de página de campanha, com nome e localidade da igreja, livro, amostra, condições de levantamento e ações. O link e o QR identificam a campanha. A igreja indicada pelo link pode vir selecionada, mas o cliente confirma o ponto antes de pagar.

Separe dois conceitos no desenho e nas notas:

- **Origem da divulgação:** a campanha/igreja que trouxe a pessoa.
- **Local de levantamento:** a igreja que receberá o lote destinado àquele pedido.

Uma indicação da igreja A não garante que a pessoa vai retirar na A. Alterar o local não deve reescrever a origem. Não presumir comissão ou desconto por referência.

Desenhe acompanhamento privado com referência do pedido, título, quantidade, ponto e estados. Uma compra paga ainda pode estar em produção: **“Pagamento confirmado” não é “Pronto para levantar”**. Só a confirmação de disponibilidade no ponto habilita a retirada.

Inclua uma tela restrita simples para o responsável pela entrega: localizar referência/ler código, ver apenas o pedido da sua igreja e confirmar a entrega. Prever pedido pendente, pago mas não pronto, ponto diferente, já entregue e referência inválida. O código de retirada deve ser diferente da referência pública da campanha; use apenas códigos de demonstração no protótipo. Ações simuladas devem ficar identificadas.

## Fora de Portugal

Mostrar **“Comprar na Amazon”** como acesso principal de compra, com edição e aviso de saída do site. Manter **“Ler a amostra”**. Não apresentar checkout NerLev, preço da tiragem portuguesa, retirada em igrejas portuguesas ou promessa de envio europeu.

Usar somente destinos comerciais conferidos para o país e a edição. O registro editorial identifica ASIN PT `B0HRPJVH9S` e EN `B0HRPNB6K3`; isso não substitui a conferência da página de venda/entrega. Não copiar o link do B01 para o S01. Não afirmar que a Amazon é sempre mais cara ou que entrega em todo país. Quando não houver destino confirmado, mostrar ajuda e opção de aviso, sem botão enganoso.

Ao trocar o país durante uma compra portuguesa, avisar que a pré-venda local só funciona em Portugal. Não converter o pedido nem iniciar outro pagamento silenciosamente. Preservar os dados enquanto a pessoa decide voltar.

## Correções do protótipo

As miniaturas de P02 estão visualmente quebradas: mensagens de erro e “Tentar novamente” aparecem sobre imagens carregadas. Remova a ação interativa aninhada e mantenha os estados de mídia separados do rótulo da miniatura. Validar três miniaturas alinhadas em 1440 e 360 px, com leitura acessível correta.

No leitor móvel, proponha página como modo inicial e preserve dupla, texto e ampliação. Ajuste os três passos da compra para não deixar a terceira etapa isolada. Use rótulos simples: “Registar interesse — gratuito”, “Comprar em pré-venda”, “Escolher igreja” e “Acompanhar pedido”.

## Entrega e validação

Entregar P01–P17 revisadas e os modelos novos P18 (campanha da igreja), P19 (acompanhamento privado) e P20 (entrega pela igreja, restrita), conforme a matriz anexa. Não duplicar manualmente páginas por igreja. Apresentar desktop 1440 e telemóvel 390/360, variantes Portugal/outros países e estados vazios/erros/indisponíveis.

Testar especialmente: português + Brasil; inglês + Portugal; link de campanha com país internacional; igreja ainda não participante; link direto para pré-venda sem ponto; pagamento pendente; pagamento confirmado sem livros no ponto; pedido pronto; pedido já entregue; fim da amostra em ambos os mercados.

Os cinco dias úteis são de impressão após o início confirmado pela gráfica, não uma data de retirada. Não prometer entrega antes do Natal. Preço, pontos reais, transporte do lote para cada igreja, calendário, vendedor e condições finais continuam pendentes de definição. Identifique pendências na camada de revisão, sem apresentar dados inventados como reais. O protótipo permanece sem integrações, cobrança, mensagens reais ou publicação.

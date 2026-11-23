# Protótipo NerLev · Natal de Davi (v02)

Data: 23 de novembro de 2026. Revisão do protótipo v01 a partir de
[`natal-davi_revisao_2026-11-23_v01`](../natal-davi_revisao_2026-11-23_v01/00-parecer.md) e das decisões do utilizador:
pré-venda só em Portugal, sem correio, levantamento em igrejas participantes, campanhas por igreja e Amazon só fora de Portugal.
A v01 fica intacta em [`natal-davi_prototipo_2026-11-23_v01`](../natal-davi_prototipo_2026-11-23_v01/README.md).
Continua a ser design para validação: sem integrações, cobrança, mensagens reais nem publicação.

## Como abrir

Na raiz do repositório:

```powershell
python -m http.server 4518 --bind 127.0.0.1 --directory docs/design/natal-davi_prototipo_2026-11-23_v02
```

Depois abrir `http://127.0.0.1:4518/`. No painel do Claude, a configuração `prototipo-natal-v02` de `.claude/launch.json` faz o mesmo
(a `prototipo-natal` continua a abrir a v01 na porta 4517).

## O que mudou

- **País de compra** visível e alterável no cabeçalho, no menu, junto das ofertas e nos formulários. Não depende do idioma e não usa a
  localização do dispositivo. Sem país escolhido, a história e a amostra ficam livres e a oferta pede o país.
- **Portugal:** síntese “Pré-venda em Portugal · levantamento em igrejas participantes”. A pré-venda (P05) só avança com igreja ativa
  escolhida antes de pagar, nome de quem levanta e email. Sem morada de casa, portes, “Envio” ou promessa de correio. O total não inclui
  taxa enquanto não houver custo obrigatório decidido.
- **Fora de Portugal:** “Comprar na Amazon” (edição indicada, aviso de saída) e “Receber novidades no meu país”. Sem checkout NerLev,
  preço da tiragem portuguesa ou igrejas. País sem destino conferido mostra ajuda e aviso, sem botão.
- **Interesse gratuito (P04):** em Portugal, igreja preferida opcional (“Ainda não sei”, lista, “A minha igreja não está na lista”);
  só é validada no percurso pago. Comprar depois continua a partir do interesse sem somar quantidades.
- **Origem vs. levantamento:** a campanha que trouxe a pessoa e a igreja onde levanta são guardadas separadamente; mudar o ponto não
  muda a origem.
- **Novos modelos:** P18 campanha da igreja (`#pt-p18--c-igreja-exemplo`), P19 acompanhamento privado (`#pt-p19--st-ready`),
  P20 entregas da igreja, área restrita (`#pt-p20`).
- **Correções:** miniaturas de P02 (uma ação por miniatura, estados de imagem separados, rótulo “Dupla N · páginas”), leitor móvel abre
  em modo página, passos da compra estáveis no telemóvel (“Passo 1 de 3”), rótulos “Registar interesse — gratuito”,
  “Comprar em pré-venda”, “Escolher igreja”, “Acompanhar pedido”.
- **Revisão:** a barra grafite ganhou país e as simulações “Destinos Amazon conferidos”, “Sem pontos ativos” e “Marcações a confirmar
  visíveis” (para avaliar a dobra pública sem as marcações).

## Dados de demonstração

- Igrejas: “Igreja Exemplo — demonstração” (ativa), “Igreja Exemplo B — demonstração” (ativa), uma comunidade com nome comprido (suspensa).
  Localidade, endereço e instruções aparecem como “a confirmar”.
- Campanhas: `igreja-exemplo` (com ponto), `divulgacao-exemplo` (só divulga), `suspensa-exemplo` (ponto suspenso),
  `encerrada-exemplo` (encerrada); outro valor = campanha inválida.
- Códigos de levantamento (P20): `DEMO-7K4Q-2MX` (pronto), `DEMO-PEND`, `DEMO-PROD`, `DEMO-OUTRO`, `DEMO-ENTR`, `DEMO-CANC`.
  São diferentes da referência do pedido e da ligação da campanha.
- Destinos Amazon do S01 (ASIN PT `B0HRPJVH9S`, EN `B0HRPNB6K3`) para BR, ES, FR, DE, GB e US tratados como “conferidos (demonstração)”.
  Precisam de conferência real da página e da entrega antes de ativar.

## Cenários de validação

Estão ligados no índice de telas (`#pt-telas`, secção “Cenários de validação”): português + Brasil, inglês + Portugal, país por
escolher, campanha + país internacional, origem A + levantamento B, igreja não participante, link direto para a pré-venda sem país,
sem igreja escolhida, ponto suspenso, sem pontos ativos, mudar de país a meio, interesse convertido em compra, pagamento pendente,
pago sem livros no ponto, pedido pronto, entrega pela igreja, já entregue, fim da amostra nos dois mercados e miniaturas com falha.

Verificação feita: navegador sem interface a 360, 390 e 1440 px, em PT e EN, com países “por escolher”, Portugal, Brasil e Suíça e cerca
de 70 estados — sem deslocamento horizontal, chaves em falta, erros de consola, botões dentro de botões ou menções Amazon com Portugal
escolhido; e 31 testes de percurso (campanha → interesse → compra → prestador → confirmado → acompanhamento → entrega única).

## Decisões pendentes

A lista completa está em `#pt-revisao`. As principais: igrejas participantes e responsáveis; transporte dos lotes e calendário de
levantamento; pedido não levantado, terceiro a levantar e mudança de ponto; preço final e custos obrigatórios; prestador, vendedor e
atendimento; modelo da campanha e reembolso; conferência dos destinos Amazon por país e edição; acesso privado ao acompanhamento e
autenticação dos responsáveis; capa final; textos jurídicos.

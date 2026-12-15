# Configuração dos provedores — preparação e pendências

01/12/2026. Registro posterior a [00-estado.md](00-estado.md), preservado como histórico. **A abertura das reservas e da pré-venda continua pendente.** Esta etapa preparou configuração e validações; não salvou variáveis na Netlify nem criou os registos DNS propostos.

## Netlify

O acesso foi autenticado pelo GitHub, com instrução explícita do usuário. A sessão apresenta a pessoa Leo; o projeto NerLev foi identificado na equipa corporativa **Baxhen** pela associação ao repositório, presença e identificador do deploy.

A tela de importação de variáveis foi preparada com:

- campo de texto ainda vazio;
- opção **Contains Secrets** marcada;
- contexto limitado a **Production**.

Nenhum valor foi salvo nessa tela. Foram preparados **dois arquivos de ambiente protegidos, fora do Git**, separando cinco credenciais e quatro configurações públicas. Este documento não contém valores, caminhos desses arquivos, URLs de autorização ou dados de sessão.

Foi solicitada ao usuário a autorização para salvar a configuração na Netlify. **A resposta permanece pendente no momento deste registro.** A preparação da tela e dos arquivos não equivale a configuração aplicada ou novo deploy.

## Resend e DNS

O domínio **nerlev.com** foi cadastrado no Resend, com identificador `f38eb75b-3e27-4277-9dbe-1add6b81b3a5`. A região selecionada é **eu-west-1 — Irlanda**. Rastreamento de abertura e de cliques permanece desativado; receção de emails também não foi habilitada. O domínio **aguarda DNS**, sem afirmar verificação ou entrega operacional.

Há três registos DNS propostos na [evidência sanitizada de DNS do Resend](C:/Users/Leonardo/.codex/visualizations/2026/11/16/01a1e1df-fad3-78a2-b40c-f816838512fd/nerlev-activation_2026-12-01/resend-dns-proposed.json). Seis consultas DNS-over-HTTPS, usando os resolvedores Google e Cloudflare, responderam `NXDOMAIN` para os nomes/tipos consultados. A [verificação de conflito](C:/Users/Leonardo/.codex/visualizations/2026/11/16/01a1e1df-fad3-78a2-b40c-f816838512fd/nerlev-activation_2026-12-01/dns-conflict-check.json) registra essa observação; ela não substitui a conferência da zona nem a validação posterior à criação.

Foi solicitada autorização para criar os registos DNS na Cloudflare. **A resposta permanece pendente.** Nenhum registo proposto foi aplicado nesta etapa.

### Alcance da chave e do diagnóstico

A chave existente, identificada no painel como **Onboarding**, tem permissão de envio para todos os domínios. Não foi criada uma nova chave. O HTTP 401 observado em `GET /domains` não demonstra, por si só, que uma chave limitada a envio seja inválida.

Uma chamada a `POST /emails`, com corpo vazio, retornou **HTTP 422 — `missing_required_field`**. O payload não continha os campos necessários para enviar uma mensagem. Isso registra a resposta dessa rota, sem representar teste de entrega ou garantia de um remetente já verificado. Ver [diagnóstico sanitizado da permissão de envio](C:/Users/Leonardo/.codex/visualizations/2026/11/16/01a1e1df-fad3-78a2-b40c-f816838512fd/nerlev-activation_2026-12-01/resend-send-permission-check.json).

Continuam pendentes: aplicar e verificar DNS após a resposta do usuário, conferir o remetente e a configuração da aplicação e executar o teste de comunicação adequado. **Nenhum email foi enviado nesta etapa.**

## Stripe

O contexto consultado pelo MCP foi confirmado como **teste**, conta identificada na configuração protegida do servidor, com `livemode=false`. A entidade brasileira e a existência da conta foram confirmadas pelo usuário. Não foram criados recursos Stripe nesta etapa e a conta de produção não foi alterada.

A versão padrão da API da conta permanece **2022-08-01**. O SDK e o destino de webhook da integração NerLev precisam usar explicitamente **`2026-11-18.endive`**. Isso deve ser configurado para a integração, sem uma atualização global da versão padrão da conta.

A confirmação do contexto não equivale à homologação de checkout, webhook, métodos de pagamento, reembolso ou tratamento fiscal. Essas verificações permanecem por concluir em ambiente de teste isolado. **Nenhuma cobrança foi efetuada.**

## Ambiente isolado para a homologação

A preferência é usar um **segundo projeto Supabase de teste**, com Data API própria. A disponibilidade da quota do plano Free — incluindo a possibilidade de dois projetos ativos — ainda não foi inspecionada nesta etapa; não há garantia de uma vaga disponível.

Criar apenas outro database no mesmo servidor PostgreSQL não fornece, por si só, a Data API/PostgREST isolada que esta aplicação utiliza. O destino escolhido precisa separar dados, credenciais e integrações de teste dos pedidos reais. A escolha e a preparação desse ambiente continuam pendentes.

## Código, publicação e condições

A alteração de consentimento preparada nesta retomada passou **176 testes** e **typecheck**. Ela ainda **não estava publicada** no momento deste registro. Os achados de [01-condicoes-propostas.md](01-condicoes-propostas.md) descrevem a leitura anterior à alteração; uma correção local não deve ser apresentada como comportamento já verificado em produção.

Permanecem desligados checkout e pagamentos live. As condições fiscais, os termos finais, os métodos e a homologação completa continuam pendentes. A preparação do CMS ou das credenciais não substitui a publicação do aviso de privacidade necessário ao gratuito nem as condições adicionais da compra.

As próximas ações dependem das respostas já solicitadas para Netlify e DNS e da conclusão das integrações/condições descritas. Depois de aplicar a configuração correspondente, será necessário conferir o runtime publicado e a comunicação real. **Neste registro, não houve envio de emails, cobrança, salvamento de variáveis Netlify ou aplicação dos DNS propostos.**

As provas vinculadas são metadados sanitizados fora do repositório. Nenhum arquivo de credenciais, diretório privado, log OAuth ou token foi anexado ou vinculado.

> Registro histórico do README até 20/12/2026. Pode estar desatualizado; a versão atual é o [README](../README.md).

# Organiza AI

**O único app de finanças que conversa com você, entende seu salário e te diz quanto você pode gastar para terminar o mês no verde.**

Organiza AI é um organizador de gastos inteligente projetado para separar as finanças de uma pessoa com base no salário que ela ganha — fixo ou variável. Ao contrário de agregadores passivos de mercado, ele atua como um coach financeiro proativo, construído sobre uma **Arquitetura Monolítica Modular (KofLith)** 100% em KOF.

---

## Sumário

- [Laboratório de Validação Científica](#-laboratório-de-validação-científica-work-in-progress)
  - [Frente A: validação da linguagem KOF](#frente-a-validação-da-linguagem-kof)
  - [Frente B: padrões enganosos em apps de finanças (scrapping-organiza)](#frente-b-padrões-enganosos-em-apps-de-finanças-scrapping-organiza)
- [Screenshots](#screenshots) · [Diferenciais](#diferenciais) · [Stack](#stack)
- [Arquitetura Monolítica Modular (KofLith)](#arquitetura-monolítica-modular-koflith)
- [Modelo de Negócio](#modelo-de-negócio) · [Modelagem de Dados](#modelagem-de-dados) · [Design System](#design-system)
- [Roadmap & Plano de Ataque MVP 1](#roadmap--plano-de-ataque-mvp-1-spec-driven-development)
- [Rodar local](#rodar-local) · [QA local](#qa-local) · [Documentação](#documentação-docs)
- [Como Contribuir](#como-contribuir) · [Guideline de Uso de IA](#guideline-de-uso-de-ia)
- [Licença](#licença) · [Créditos](#créditos-e-referências-de-padrão-mit) · [Atualizações recentes](#atualizações-de-23112026-chat-education-first-privacidade-e-higienização)

---

## 🔬 Laboratório de Validação Científica (Work in Progress)

O **Organiza IA** é também um laboratório de validação científica, organizado em duas frentes de pesquisa conduzidas com a metodologia da equipe e pesquisadores (UFPA). Nas duas, afirmações são tratadas como **hipóteses testáveis**, não como fatos de marketing.

| Frente | Pergunta de pesquisa | Onde vive |
|---|---|---|
| **A. Linguagem KOF** | Produtividade, performance e DX de um monólito full-stack em KOF (KofLith) | Este repositório ([`docs/BENCHMARKS.md`](BENCHMARKS.md), Issues #41 e #42) |
| **B. Padrões enganosos em finanças pessoais** | Quais críticas os usuários fazem a apps de finanças e educação financeira, e que padrões enganosos aparecem nelas | [luizaleblanc/scrapping-organiza](https://github.com/luizaleblanc/scrapping-organiza) |

### Frente A: validação da linguagem KOF

O Organiza atua como caso de estudo para a linguagem **KOF** (KofLang): produtividade, performance e DX (*Developer Experience*) são hipóteses medidas, não premissas.

**Estado Atual e Limitações (Disclaimer):**
Atualmente, o projeto possui a *arquitetura monolítica modular* e o *produto funcional* operando em KOF (Domínio e UI). No entanto, **a infraestrutura empírica de medição ainda está em construção**. Ainda não possuímos no repositório (mas estamos implementando em Issues ativas):
- Suítes de extração e análise da AST (*Abstract Syntax Tree*).
- ~~CI/CD instrumentado para coletar métricas exatas de compilação~~ -- ✅ pipeline inicial no ar (`.github/workflows/benchmarks.yml`), ver [docs/BENCHMARKS.md](BENCHMARKS.md) para metodologia e limitações conhecidas.
- Benchmarks de alocação de memória e execução (KofJS vs JVM) -- parcial: typecheck (`kof check`), transpilação KofJS (mediana ± desvio), tamanho do bundle e LOC/módulos já medidos na Kof 0.5.0-beta (versão do benchmark; o projeto usa a 0.6.3 de `KOF_VERSION`; ver tabela em [docs/BENCHMARKS.md](BENCHMARKS.md)); memória de runtime sob carga segue bloqueada por bugs do Kof4j e `kof check backend` pela [Issue #41](https://github.com/luizaleblanc/organiza-ai/issues/41).
- Análises estatísticas quantitativas de *LLM-friendliness*.
- Protocolo de validação científica (hipóteses H1–H4, reprodutibilidade e ameaças à validade) -- em definição na [Issue #42](https://github.com/luizaleblanc/organiza-ai/issues/42).

> ⚠️ Qualquer afirmação técnica sobre "superioridade" de código ou arquitetura gerada por este projeto, sem estar lastreada por esses futuros *benchmarks*, deve ser interpretada como proposta arquitetural e hipótese de design, e não como resultado experimental comprovado.

### Frente B: padrões enganosos em apps de finanças (scrapping-organiza)

O repositório **[scrapping-organiza](https://github.com/luizaleblanc/scrapping-organiza)** é o pipeline de dados da pesquisa sobre **padrões enganosos em apps de finanças pessoais e educação financeira**. Ele dá a base empírica para decisões de produto do Organiza: em vez de supor o que frustra quem usa apps de finanças, partimos das críticas públicas dos próprios usuários.

**O que o pipeline faz** (detalhes em [`docs/pipeline_explicativo.md`](https://github.com/luizaleblanc/scrapping-organiza/blob/main/docs/pipeline_explicativo.md)):

- **Amostra:** busca e tria apps de finanças pessoais e educação financeira na Google Play e na App Store, no Brasil (`br`) e em três mercados internacionais (Estados Unidos `us`, Espanha `es` e México `mx`), com seis buscas (S1–S6) traduzidas por mercado e sem buscas por marca.
- **Críticas:** coleta avaliações públicas e mantém as **críticas** (nota ≤ 3 e sentimento negativo ou neutro: LeIA em português, VADER em inglês, `pysentimiento` em espanhol).
- **Codificação qualitativa:** protocolo em [`docs/protocolo_codificacao_qualitativa.md`](https://github.com/luizaleblanc/scrapping-organiza/blob/main/docs/protocolo_codificacao_qualitativa.md).
- **Censura e dados públicos:** pessoas, apps, marcas, lugares, e-mails, telefones, CPFs, URLs e @ são censurados antes da publicação; só `data/publico/` é versionada, com apps mascarados (`APP_xxx`) e verificação que interrompe a gravação se sobrar dado identificável.

**Como a Frente B se conecta ao produto:**

| Achado buscado na pesquisa | Decisão correspondente no Organiza |
|---|---|
| Dados pessoais expostos ou mal tratados | Censura determinística de dados sensíveis de faturas antes de gravar ([`backend/privacy.kf`](../backend/privacy.kf)) e aviso de segurança no chat |
| Números que confundem ou somam coisas diferentes | Resumo financeiro com naturezas separadas (gastos, crédito, pendências) e período real impresso na fatura |
| Ações automáticas sem consentimento | Prévia + confirmação explícita antes de qualquer gravação; nenhum checkbox pré-marcado em decisões do usuário |
| Pressão em vez de explicação | **Education First**: "Entender meus gastos" como primeira opção, microexplicações em cada card |

> ⚠️ **Escopo e ética.** A pesquisa usa só avaliações publicamente acessíveis; nome, foto e identificador do avaliador não são coletados, e a chave de máscaras (`data/chave_apps_mascarados_NAO_COMPARTILHAR/`) nunca é compartilhada. O uso do feed RSS da App Store está registrado como risco metodológico a verificar com a orientação. A tabela acima descreve **hipóteses de design** que a pesquisa deve confirmar ou refutar, não resultados já publicados.
>
> **Linguagem:** o scrapping-organiza é um projeto de pesquisa separado, em Python (ecossistema de NLP: `google-play-scraper`, LeIA, VADER, `pysentimiento`, `transformers`). Ele **não faz parte do runtime** do Organiza, que é KOF (ver [Arquitetura](#arquitetura-koflith--monólito-100-nativo-sobre-a-jvm-issue-37)). Código MIT © 2026 Luiza Ferraz Leblanc; a licença não cobre os textos das avaliações nem os dados das lojas.

---

## Screenshots

Conheça a interface do Organiza IA:

| Tela | Descrição |
|---|---|
| **Onboarding** | Configuração inicial de salário e modelo de orçamento |
| **Chat** | Coach de IA conversacional com pulso diário |
| **Dashboard** | Visão geral dos envelopes e gastos |
| **Envelopes** | Gerenciamento de categorias e limites de gastos |
| **Histórico** | Lista de transações com filtros |
| **Configurações** | Perfil e preferências do usuário |

> **📌 Para adicionar screenshots:**
> 1. Capture imagens das telas em HD (360×640px para mobile)
> 2. Nomeie como: `screenshot-onboarding.png`, `screenshot-chat.png`, etc.
> 3. Coloque em `docs/screenshots/`
> 4. Atualize a tabela acima com links: `![Onboarding](screenshots/screenshot-onboarding.png)`

---

## Diferenciais

**Modelos adaptativos** -- o Organiza não força um modelo único. Com base na sua renda, tipo de trabalho e situação financeira, o sistema sugere o modelo que faz sentido pra você: Anti-Dívida, 70/20/10 (sobrevivência), 80/20 (simplificado), Kakeibo (reflexivo) ou 50/30/20 (padrão). Você pode trocar a qualquer momento.

**Renda fixa + variável** -- diferente de concorrentes que só orçam sobre o fixo, o Organiza separa automaticamente renda variável (freela, shows, mentorias) e direciona para reserva de emergência até atingir sua meta.

**Dashboard intuitivo** -- o foco é o dashboard de controle financeiro. Entrada por voz é um atalho opcional, não pré-requisito. O app foi desenhado para ser simples a ponto de não precisar de tutorial.

**Anti-alucinação** -- o coach de IA usa tool calling para consultar seus dados reais (transações, envelopes, pulso diário) antes de responder. A IA nunca inventa números: ela fala sobre o que existe de fato no seu histórico financeiro.

**Caixinhas de nome livre.** As caixinhas não são pré-definidas: o usuário digita o nome (1 a 40 caracteres, sem caracteres de controle; vazio ou maior = 400 `Dê um nome de até 40 caracteres para a caixinha.`). Nome repetido para o mesmo usuário, sem diferenciar maiúsculas, acentos nem espaços sobrando = 409 `Você já tem uma caixinha com esse nome.` `PUT /api/envelopes/:id` renomeia só caixinha livre; a ligada a uma das 12 categorias é automática (400 `Esta caixinha é automática e não pode ser renomeada.`) e aceita mudar só o limite. No chat, "gastei 40 na caixinha Viagem" chega pela tool `persistTransaction` com o argumento opcional `caixinha`; se o nome não existir, nada é gravado e o coach recebe `Não achei a caixinha X. Suas caixinhas: A, B, C.`

## Stack

| Camada | Tecnologia |
|---|---|
| **Arquitetura** | **Monólito Modular (KofLith)** — Unidade de execução coesa com separação estrita por módulos de domínio e de interface |
| **Monólito Modular Backend** | KOF (`backend/*.kf`) -- Módulos de Domínio (`models.kf`, `auth.kf`, `services.kf`, `coach.kf`, `overview.kf`, `invoice.kf`, `privacy.kf`, `outbound.kf`, `email.kf`, `coach_llm.kf`, `qa.kf`, `store.kf`, `main.kf`) |
| **Ponte do navegador (não-KOF, mínima)** | `frontend/assets/voice_bridge.js`: só voz (Web Speech) e upload de arquivo, que ainda não têm equivalente em KOF (lacuna UIW006 do kof-ui-widgets); estilos de responsividade em `frontend/assets/chat_interactions.css` |
| **Monólito Modular Frontend** | KOF (`kof.ui`, `frontend/*.kf`) -- Módulos de Core (`core/`), Componentes (`components/`) e Telas (`screens/`) |
| **Back-end Legado (arquivado)** | Java 17, Spring Boot 3.3.x, Spring AI -- arquivado em `archive/legacy-backend-java/` (tag histórica `legacy/java-spring-boot`), mantido apenas como referência histórica |
| **Banco de Dados** | `kof.orm` em `backend/store.kf`: MySQL 8.4 na Aiven em produção (driver MariaDB Connector/J fixado em `kofdeps`), com o app no Render; H2 em arquivo (`./data`) fora de produção. Persistência concluída e em produção desde 12/10/2026, ver [`.specs/features/persistence-kof-orm/`](../.specs/features/persistence-kof-orm/): usuários, envelopes, transações, chat, renda variável e Kakeibo no banco |
| **Build & Tooling** | `kof-cli` / Kof Compiler **0.6.6**, fixado em [`KOF_VERSION`](../KOF_VERSION) (Java 25 JDK) |

**Versão do Kof:** fixada em `0.6.6` no arquivo [`KOF_VERSION`](../KOF_VERSION), fonte única do `Dockerfile` e do CI (`.github/workflows/kof-check.yml`). Trocar a versão é um commit próprio em `KOF_VERSION`, feito só depois de passar todos os gates; releases prerelease são recusados. As trocas 0.6.3 → 0.6.5 (16/10/2026) e 0.6.5 → 0.6.6 (19/10/2026) e o que mudou nos contornos estão em [`docs/MVP1_HOMOLOGACAO.md`](MVP1_HOMOLOGACAO.md), seções 7 e 8.

## Arquitetura Monolítica Modular (KofLith)

O projeto trata-se especificamente de uma **Arquitetura Monolítica Modular** batizada de **KofLith** (*Menos segregação, mais intenção*). Em vez de fragmentar o sistema em microsserviços distribuídos com overhead de rede, ou manter um monólito espaguete sem fronteiras, o Organiza IA combina **implantação unificada** com **alto desacoplamento modular interno**:

- **Modularidade de Domínio (`backend/`):** Cada contexto delimitado reside em seu próprio módulo `.kf` com responsabilidades estritas — `models.kf` (Contratos, Records e Enums), `auth.kf` (Segurança e JWT HS256), `services.kf` (Regras de Negócio: `mod_user`, `mod_transaction`, `mod_budget`, `mod_variable_income`, `TierEnforcement`), `coach.kf` (Motor Cognitivo, Pulso Diário e Kakeibo), `overview.kf` (visões do Desktop: dashboard, caixinhas com status, chips da Tela 7, notificações, preferências e Open Finance demo) e `main.kf` (Gateway HTTP na porta 3000).
- **Modularidade de Interface (`frontend/`):** A UI em `kof.ui` é estruturada como um monólito modular dividido em `core/` (Design Tokens, Estado Reativo Estático e Cliente HTTP), `components/` (Widgets reutilizáveis de UI e Canvas 2D: `brand_mark.kf` com a logomarca de 3 ondas e `form_widgets.kf` com botões, campos, cards de escolha, pontos de progresso e barras, todos estilizados com `Style("css")`) e `screens/` (11 telas do MVP 1 em Dual Viewport Mobile/Desktop).

```
┌────────────────────────────────────────────────────────────────────────┐
│            ORGANIZA IA — ARQUITETURA MONOLÍTICA MODULAR (KOFLITH)      │
│                                                                        │
│   ┌───────────────────────────┐      ┌──────────────────────────────┐  │
│   │  Módulos Frontend (kof.ui)│      │  Módulos de Domínio (kof.web)│  │
│   │                           │      │                              │  │
│   │  • core/ (Theme, State)   │─────>│  • main.kf (Gateway :3000)   │  │
│   │  • components/ (Canvas)   │      │  • auth.kf (Segurança JWT)   │  │
│   │  • screens/ (Auth, Onb,   │      │  • services.kf (Core Rules)  │  │
│   │    Dashboard, Chat, Boxes)│      │  • coach.kf (AI & Pulso)     │  │
│   └───────────────────────────┘      └──────────────────────────────┘  │
│                                                                        │
│             Bytecode JVM Nativo com Execução em Virtual Threads        │
└────────────────────────────────────────────────────────────────────────┘
```

## Modelo de Negócio

| Tier | Preço | Inclui |
|---|---|---|
| Free | R$0 | Chat com IA (30 msgs/mês), pulso diário, 3 envelopes |
| Premium | R$9,90/mês | Chat ilimitado, voz, insights semanais, simulador, envelopes ilimitados |

## Modelagem de Dados

O modelo relacional completo está disponível em: [docs/DATA_MODEL.md](DATA_MODEL.md)

Resumo das entidades principais: **User** (dados do usuário, salário mensal, indicador de renda variável e meta de reserva de emergência), **Envelope** (tetos de gastos por categoria, com limite fixo ou por média móvel), **Transaction** (movimentações financeiras associadas a um envelope e a um usuário) e **VariableIncome** (entradas extras -- freela, show, mentoria -- direcionadas automaticamente para reserva de emergência ou para o orçamento 50/30/20).

## Design System

Identidade visual completa (paleta `#0A0D18` / `#00D4FF`, tipografia system-ui, marca e fundo oficiais em SVG, componentes, ícones, badges e tokens) documentada em [docs/DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), com as inconsistências entre os artefatos e o valor adotado; os widgets de formulário em [docs/FORM_WIDGETS.md](FORM_WIDGETS.md). O [`docs/DESIGN_SYSTEM_LEGACY.md`](DESIGN_SYSTEM_LEGACY.md) é histórico.

**Artefatos Oficiais do MVP 1 (Claude Artifacts):**
- **Design System (Tokens & Componentes):** [https://claude.ai/artifact/JVjueTmHeJsnHLsow3LDVb](https://claude.ai/artifact/JVjueTmHeJsnHLsow3LDVb)
- **Protótipo Desktop (Web Responsivo):** [https://claude.ai/artifact/64FYjX5UiveVxTtRGYurQP](https://claude.ai/artifact/64FYjX5UiveVxTtRGYurQP)
- **Protótipo Mobile (Viewport 360×640):** [https://claude.ai/artifact/8b3jFV4BrGj4YkDQAwDvDF](https://claude.ai/artifact/8b3jFV4BrGj4YkDQAwDvDF)

## Roadmap & Plano de Ataque MVP 1 (Spec-Driven Development)

O fechamento ponta a ponta do **MVP 1** segue a metodologia **tlc-spec-driven (4 fases)**, com especificações formais em [`.specs/features/mvp1-koflith-attack/`](../.specs/features/mvp1-koflith-attack/) ([`spec.md`](../.specs/features/mvp1-koflith-attack/spec.md), [`design.md`](../.specs/features/mvp1-koflith-attack/design.md), [`tasks.md`](../.specs/features/mvp1-koflith-attack/tasks.md)) e plano executivo em [`docs/MVP1_EXECUTION_PLAN.md`](MVP1_EXECUTION_PLAN.md).

### Lotes de Execução (`mvp1-koflith-attack`)

| Lote | Escopo (`frontend/*.kf` + `backend/*.kf`) | Entregáveis & Gate de Verificação | Status |
|---|---|---|---|
| **Batch 0 — Baseline & Spec** | Expurgo de código alucinado (`5d58ca9150`), Tríade Design System, CI de Benchmarks e SDD (`spec.md`, `design.md`, `tasks.md`) | `kof check backend` (0 erros) + `kof check frontend` (0 erros) | ✅ feito |
| **Batch 1 — Fundação Core** | `core/theme.kf` (tokens Manrope + funções top-level `Color(r,g,b)`), `core/app_state.kf` (estado `static` + `window.bind`), `core/api_client.kf` (`kof.http` na porta `:3000`) `components/brand_header.kf` + `nav_bar.kf` e `core/navigation.kf` + `main.kf` (Dual Viewport Mobile / Desktop; desde a A3 o app abre em Desktop e ocupa a janela toda nas duas viewports, com o controle "Ver como Mobile / Ver como Desktop") | `kof check frontend` (0 erros) | ✅ feito |
| **Batch 2 — Auth & Onboarding** | `screens/welcome_screen.kf` (alinhada aos artefatos Desktop e Mobile), `screens/login_screen.kf`, `screens/signup_screen.kf`, `screens/onb_*.kf` (5 etapas: Salário, Renda, Dívida/Valor, Chips de gastos `onb_chips_screen.kf`, Resultado) e `core/onb_api.kf` | Fluxo `/api/auth/register` → `/api/auth/login` → `/api/users/me` → `/api/users/onboarding` → `/api/envelopes/from-chips`, com `kof build frontend --target js` + G-UI headless (0.6.6 e 0.7.2) contra H2 local | ✅ feito (boas-vindas, login/cadastro com "Esqueci a senha" e onboarding 5 etapas + chips; seções 18, 19, 21 e 25–27 de `docs/MVP1_HOMOLOGACAO.md`) |
| **Batch 3 — Dashboard & Canvas 2D** | `core/dashboard_api.kf`, `screens/dashboard_screen.kf` (abas Semana/Mês/Ano na topbar, pulse-cards, transações e donut 4× interativo em Canvas 2D via legenda clicável e centro dinâmico) | Consumo real de `/api/dashboard?period=`; G-BUILD js + G-UI headless 1280×800 e 360×640 em `kof 0.6.6` e `0.7.2` (45/45) | ✅ feito |
| **Batch 4 — AI Coach & Caixinhas** | `screens/chat_screen.kf` (Tela 10, chat interativo com cards), `screens/envelopes_screen.kf` (Tela 11, Caixinhas por bucket com nome livre) e `screens/notifications_screen.kf` (Tela 12, 5 modelos de notificação) | `kof build frontend --target js` + G-UI headless (0.6.6 e 0.7.2); seções 20, 22, 23 e 34 de `docs/MVP1_HOMOLOGACAO.md` | ✅ feito. *Diferente do plano:* os componentes `chat_bubble.kf`, `envelope_card.kf` e `notification_toast.kf` não foram criados; a renderização ficou dentro das próprias telas |
| **Batch 5 — Homologação E2E & Benchmarks** | Testes ponta a ponta (`scripts/test_e2e_flow.ps1`) e coleta empírica (`scripts/benchmark_kof.ps1` → `docs/BENCHMARKS.md`) | Monólito KofLith + UI Mobile/Desktop 100% homologados | 🚧 parcial: scripts e primeira coleta de benchmarks existem; homologação completa de UI Mobile/Desktop ainda não registrada |

**Regra de segurança:** nenhum commit ou push é executado por agentes de IA — cada lote é validado com `kof check` e entregue para revisão e commit manual da maintainer.

### Homologação Java → Kof e roadmap do MVP 1

Inspeção de 16/10/2026 em [`docs/MVP1_HOMOLOGACAO.md`](MVP1_HOMOLOGACAO.md). Ela compara as 52 funções do backend Java arquivado com o backend Kof: **28 homologadas, 13 parciais, 11 ausentes** depois da Fase 3 (eram 12, 24 e 16 na inspeção).

- **Funciona e persiste no banco** (E2E 37/38 e reinício 25/25 em MySQL 8.4 local e H2): cadastro, login, onboarding, envelopes, gasto com desconto atômico, pulso diário e renda variável.
- **Datas reais e freemium (Fase 2, #44, feita):** transações, mensagens do chat, envelopes e renda variável gravam o instante real em UTC. O pulso usa os dias que faltam no mês, e o início do mês é a meia-noite local do dia 1. O fuso é o do servidor (variável `TZ`, `America/Sao_Paulo` em produção). No plano Gratuito, a 31ª mensagem do mês no chat recebe 402 com a mensagem do legado e não é gravada. O E2E passa 100% em H2 e MySQL.
- **`app.security` avaliado e não adotado (kof 0.6.6):** a política declarativa do Kof não confere `iss`/`aud` do JWT e recusa login quando chega um token velho no cabeçalho (medido). O middleware próprio continua. As coleções idiomáticas (`setOf`, `any`, `map`/`filter`/`reduce`) entraram onde reduzem código sem mudar o resultado.
- **Rotas do Desktop (Fase 3, feita):** dashboard em JSON real com filtro Semana/Mês/Ano, saldo por bucket (`GetBalance`), caixinhas com status Em dia/Alerta/Estourada, editar e excluir caixinha, chips da Tela 7 → caixinhas por regra fixa, troca de salário com migração de modelo, troca manual de modelo (#11), meta da reserva de emergência, notificações com "marcar todas como lidas", preferências de e-mail e Open Finance **demonstrativo** (marcado `demo: true`, sem conexão real). Contratos em [`docs/MVP1_HOMOLOGACAO.md`](MVP1_HOMOLOGACAO.md) (Fase 3). Dois bugs novos do compilador Kof 0.6.6 (`List.find` de record e `forEach` com `Map.put` de `Double`) têm contorno e repro.
- **HTTP externo com certificado validado (d0):** o `kof.http` 0.6.6 aceita qualquer certificado TLS (medido), então as chamadas com segredo (e-mail e OpenAI) passam por `backend/outbound.kf`, que usa o `HttpURLConnection` da JVM por interop. Ele recusa certificado autoassinado e host errado, e entrega 4xx/5xx/timeout ao código Kof. Gate em `scripts/test_outbound_tls.ps1` (8/8, só local). Detalhes na seção 9 de [`docs/MVP1_HOMOLOGACAO.md`](MVP1_HOMOLOGACAO.md).
- **E-mail (d1):** "esqueci a senha" com token de uso único (só o hash no banco, 30 minutos, mesma resposta 202 para e-mail cadastrado ou não, limite por e-mail e por IP) e resumo diário às 20h no fuso `TZ`, sem repetir o envio depois de um reinício. Provedor Resend via `backend/outbound.kf`. Sem `KOF_EMAIL_API_KEY`, as rotas respondem 503 e o resumo fica desligado. Teste contra mock HTTPS local: 9/9 (seção 10 de [`docs/MVP1_HOMOLOGACAO.md`](MVP1_HOMOLOGACAO.md)).
- **Coach com OpenAI (d2):** `gpt-4o-mini` com o prompt do legado, memória das últimas 20 mensagens e as 8 tools do legado por tool calling manual (registrar gasto, listar e somar por categoria, renda, pulso, saldo, troca de modelo, reflexão Kakeibo). Falha do provedor = 503 honesto, sem gravar nem gastar mensagem do plano. Sem `OPENAI_API_KEY`, continua a resposta fixa com o pulso. Teste contra mock HTTPS local: 17/17 junto com o e-mail (seção 11 de [`docs/MVP1_HOMOLOGACAO.md`](MVP1_HOMOLOGACAO.md)).
- **Chat em JSON e histórico (Batch 3, B1/B2):** `POST /api/chat/message` responde `{"reply","messagesUsed","messagesLimit"}` (antes era texto puro), com o mesmo 400/402/503 e a mesma resposta fixa sem `OPENAI_API_KEY`. `GET /api/chat/messages?page=&limit=` devolve o histórico do usuário do token, paginado com `pageRequest` (padrão 50, teto 100): a página 1 traz as mensagens mais recentes, em ordem cronológica. Contrato na seção 12 de [`docs/MVP1_HOMOLOGACAO.md`](MVP1_HOMOLOGACAO.md).
- **Falta:** Kakeibo agendado. *(Atualizado em 23/11/2026: voz pela ponte do navegador, leitura de fatura integrada ao chat e as telas do frontend já foram entregues.)*
- **Reconexão ao banco (Fase 0.1, feita):** se o MySQL reiniciar, o backend reabre a conexão sozinho, e o login volta a 200 em cerca de 6 s, sem reiniciar o app. Enquanto o banco está fora, as rotas respondem 503. O boot com o banco inacessível falha em menos de 10 s.
- **Transações isoladas (Fase 0.2, feita):** a gravação de um gasto usa uma conexão própria, uma transação por vez. Antes, com carga paralela, um rollback desfazia cadastros e gastos de outras requisições que tinham recebido 200.
- **Health com banco (Fase 0):** o `/health` faz `SELECT 1` e responde 503 quando o banco não responde. Antes, ele dizia `OK` mesmo com o banco fora. Com isso, o health check do Render reinicia o serviço quando o banco cai ([`docs/DEPLOY.md`](DEPLOY.md)).
- **Entrada inválida (Fase 0.4, feita):** JSON malformado, campo ausente ou de tipo errado agora dá 400 `{"error":"Dados inválidos."}`, e não mais 500. Um e-mail duplicado dá 409, inclusive quando dois cadastros chegam ao mesmo tempo. As validações de negócio do batch 2 (F2) continuam pendentes.
- **Roadmap em fases:** 0 estabilidade, 1 batch 2 backend, 2 #44, 3 rotas faltantes + e-mail (esqueci a senha e resumo diário às 20h), 4 coach com OpenAI gpt-4o-mini + leitura de fatura PDF, 6 telas (incluindo o Open Finance demo). A voz fica para o MVP 2. Cada item tem critério de aceite e badge; as decisões de escopo estão na seção 6 do documento.

### Batch 2: autenticação e onboarding (`mvp1-batch2-auth-onboarding`) -- em implementação (backend)

Especificação e design em [`.specs/features/mvp1-batch2-auth-onboarding/`](../.specs/features/mvp1-batch2-auth-onboarding/) ([`spec.md`](../.specs/features/mvp1-batch2-auth-onboarding/spec.md), [`design.md`](../.specs/features/mvp1-batch2-auth-onboarding/design.md)), issue #33. As decisões vêm de medições com o Kof 0.6.3 num navegador real (Edge headless):

- **Mesmo domínio:** o backend serve o frontend (`app.serveDir("/", KOF_WEB_OUT)`) e o frontend chama `/api/...` por caminho relativo. O backend não tem CORS, e fora de `/api/` tudo passa a ser público.
- **Navegação** continua com `mountScreen` e campos `static`: `Router` e `Component` existem no `kof.ui`, mas no Chromium o re-render deixa a tela em branco.
- **Correção da navegação (16/10/2026):** depois do PR #43, `main.kf` montava a tela inicial com `window.bind` direto, e o primeiro clique deixava duas telas no DOM. Agora `main.kf` começa em `welcome` com `applyViewport` + `mountScreen`; `welcome` e `onboarding` usam o layout de entrada (cabeçalho com a logomarca de 3 ondas em `Canvas`, sem nav bar) e `dashboard` volta a ser placeholder. Medido no Edge headless em 360×640 com Kof 0.6.3 e 0.6.5: uma tela montada antes e depois do clique em "Começar". As telas reais seguem nas tarefas F6–F8.
- **Janela inteira (A3, 12/11/2026):** o shell e as telas de entrada ocupam todo o viewport, só o conteúdo rola e o rodapé da sidebar fica visível. O backend escolhe automaticamente o bundle Desktop ou Mobile pelo `User-Agent`; o seletor manual existe apenas em `/dev`. A moldura do Kof fica oculta antes do primeiro frame.
- **Onboarding completo em 5 etapas (B5, 12/11/2026):** indicador de 5 pontos em `onb_*.kf`, `bigMoneyField`/`bigMoneyAmount` + `moneyHint` em Salário e Valor da dívida, `radioChoiceCard` (18 px) em Renda e Dívidas, nova etapa `onb_chips` (`screens/onb_chips_screen.kf`) com `chip`/`chipGroup` e envio sequencial `POST /api/users/onboarding` → `POST /api/envelopes/from-chips` via `core/onb_api.kf`, e resultado fiel ao artefato (`onb_result_screen.kf`). Detalhes e gates (0.6.6 e 0.7.2) na seção 18 de [`docs/MVP1_HOMOLOGACAO.md`](MVP1_HOMOLOGACAO.md).
- **HTTP** sempre com `spawn` + `await`: no navegador, `http.post` síncrono devolve uma Promise.
- **Estilo novo** com `Style("css")` (gradiente, borda, altura de 48px).
- **Backend** ganha `GET /api/users/me`, o nome no cadastro, a dívida (`debtAmount` gravado em `debtCents`) e validação com 400.
- **Login e Cadastro (12/11/2026):** sem faixa de topo nem linha de separação, painel da marca com mais respiro, checklist de regras da senha com medidor na paleta do DS e e-mail normalizado em minúsculas (sem contas duplicadas). O layout é escolhido automaticamente; o botão de viewport não aparece nas rotas públicas.
- **Login e Cadastro escuro/claro (12/11/2026):** painel de 37% com divisória de 2 px e ondas dentro do painel, área do formulário lisa, botão "Modo claro / Modo escuro" e textos do artefato. Seção 26 de [`docs/MVP1_HOMOLOGACAO.md`](MVP1_HOMOLOGACAO.md).
- **Gate** é `kof build frontend --target js`, porque `kof check frontend` dá PKG006.
- **Regras de validação (backend e cliente):** nome, sobrenome, idade (mínimo `MIN_AGE()` = 18, máximo 120), e-mail e senha obrigatórios; senha de 8 a 128 caracteres com maiúscula, minúscula, número e caractere especial, sem conter o e-mail nem o primeiro nome (A2, seção 16 de [`docs/MVP1_HOMOLOGACAO.md`](MVP1_HOMOLOGACAO.md); o corpo legado `{"name","email","password"}` segue aceito com a mesma política); salário maior que 0; com `hasDebt=true`, dívida maior que 0. Entrada inválida responde 400 com `ApiError` em JSON, nunca 500.
- **Onboarding concluído** = salário maior que 0, exposto em `GET /api/users/me` (`onboardingCompleted`). Após o login, o app vai para a Tela 4 se for `false` e para a Tela 8 se for `true`.
- **Coluna `name`** entra por migração condicional (só adiciona se faltar), porque `orm.create` não altera tabela existente. Antes do deploy, ela passa por gate num MySQL local.
- **Índice do frontend:** o build pós-processa o `index.html` gerado para ocultar a moldura do Kof, aplicar o título Organiza AI e manter a escala responsiva sem flash visual.
- **Plano:** F1–F4 no backend (nome, validações, dívida e `/me`, mesmo domínio + Dockerfile), F5 cliente HTTP assíncrono, F6–F8 telas 1–7, F9 ferramentas de screenshot em `scripts/ui/`.

**Estado da implementação (Kof 0.6.5, revalidado na 0.6.6):**

- **F1 (feito):** `POST /api/auth/register` recebe `{"name","email","password"}`, grava o nome na coluna nova `name` de `userrow` e grava `hasSalary = false` (o salário só chega no onboarding). No boot, logo depois do `orm.create`, o backend procura a coluna em `INFORMATION_SCHEMA.COLUMNS` (filtrada por `TABLE_SCHEMA = SCHEMA()`, que vale no H2 e no MySQL) e, só se ela faltar, roda um `ALTER TABLE "userrow" ADD COLUMN "name" VARCHAR(255) DEFAULT '' NOT NULL` fixo. Se o `ALTER` falhar, o boot é abortado. Testado em H2 e num MySQL 8.4 local com `ANSI_QUOTES`, em 3 cenários: banco novo (sem `ALTER`), banco antigo com dados (um `ALTER`, contas antigas com `name = ''`, dump das 5 tabelas idêntico) e segunda execução (sem `ALTER`).
- **F2 (feito):** cadastro, login e onboarding recusam entrada inválida com 400 e `{"error":"..."}`, sem gravar nada: nome, e-mail ou senha vazios (`Preencha nome, e-mail e senha.`), e-mail sem um único `@` com texto dos dois lados ou com espaço (`Digite um e-mail válido.`), senha com menos de 8 caracteres, login com campo vazio (antes do limite de tentativas), salário menor ou igual a 0, dívida negativa ou igual a 0 com `hasDebt=true` e `incomeType` fora de `FIXED`/`VARIABLE`. Nome e e-mail com mais de 255 caracteres dão `Dados inválidos.` (antes davam 500 no banco). O e-mail é gravado e procurado sem espaços nas pontas. `debtAmount` entra no corpo do onboarding como opcional (ausente = 0), então o corpo antigo `{"salary","incomeType","hasDebt":false}` continua valendo.
- **F3 (feito):** `GET /api/users/me` devolve `{"name","email","onboardingCompleted","tier"}` em JSON, com `onboardingCompleted = hasSalary && salaryCents > 0` (contas antigas, gravadas com `hasSalary = true` e salário 0, ficam `false`). O onboarding grava `debtCents` (só com `hasDebt=true`) e passa a responder JSON: `{"suggestedModel","description","buckets":[{"name","percentage","amount"}]}` no lugar do texto `MODELO|descrição|...` (nenhum cliente usava o formato antigo; contrato no `design.md` §4.1).
- **F4 (feito):** com `KOF_WEB_OUT` (na imagem: `/app/web`), o backend serve o frontend em `/` com `app.serveDir` e o frontend chama `/api/...` no mesmo domínio. Só `/api/*` exige token (menos login e cadastro); `/`, `/index.html`, `/Default.mjs` e `/health` são públicos. Os arquivos do frontend abrem mesmo com o banco fora (o ping ao banco ficou só nas rotas `/api/*`). O `Dockerfile` compila `frontend/` com `--target js` e o `.dockerignore` deixou de excluir `frontend/`. Testado no `docker run` local com H2: `/index.html` 200 e `/api/users/me` 401 sem token, e a Tela 1 abre no Edge headless em 360×640.
- **F5 (feito):** cliente HTTP do frontend assíncrono (`spawn` + `await`, caminhos relativos) em `frontend/core/api_client.kf`; `frontend/core/auth_api.kf` com `login`, `register`, `me` e `submitOnboarding`, que lançam a mensagem fixa da spec (rede/5xx → "Não consegui falar com o servidor…"; `{"error"...}` classificado por trecho ASCII; token inválido limpa a sessão); `frontend/core/format.kf` com `brl`, `parseMoney` e `isEmailLike`. Medido no navegador (Edge headless, mesmo domínio, H2) no kof 0.6.6 e 0.6.7: `json.encode` de records e `json.decode<MeResponse>`/`<OnboardingResponse>` corretos, inclusive com acento; com o backend fora, toda chamada cai no `catch`. Contorno: no KofJS `String.toLong()` devolve BigInt e o `toDouble()` seguinte lança (`parseMoney` usa `Int`).
- **F7 (feito):** Telas 2 (Login) e 3 (Cadastro) em `frontend/screens/login_screen.kf` e `signup_screen.kf`. O `Form` é dono do envio (`onSubmit` com `spawn { ... }`: handler de UI não pode usar `await`, CONC003-JS-01); validações locais sem chamar o backend; erro em `AppState.formError` (a Tela 2 mostra a mensagem que outra tela gravou antes de navegar, ex.: sessão expirada); "Entrando…"/"Criando conta…" com o botão `disabled` durante a chamada. Login → `/me` → Tela 4 ou `dashboard`. `auth_api.kf`: só um corpo com forma de JWT (`eyJ` + 3 partes) vira token; HTML, texto ou JSON fora de `{"error"...}` viram erro (rede ou mensagem genérica). Medido no Edge headless (360×640, backend local H2) no kof 0.6.6 e 0.6.7, sem `UNCAUGHT`/`REJECT`: vazio, senha errada, 6ª tentativa (429), 409, 4 validações locais, cadastro → Tela 4, conta concluída → `dashboard`, backend fora.
- **F8a (feito):** Telas 4 (Salário) e 5 (Tipo de renda) em `frontend/screens/onb_salary_screen.kf` e `onb_income_screen.kf`. A Tela 4 valida com `parseMoney` (aceita `3000`, `3000,50`, `3.000,50`, `3000.50`; vazio, texto, 0, mais de 1.000.000 ou 3 casas mostram "Digite um valor entre R$ 1 e R$ 1.000.000." e mantêm o texto) e grava o texto em `OnboardingState.salary`. A Tela 5 abre sem card marcado e com "Próximo" `disabled`; o toque grava `OnboardingState.incomeType` (`FIXED`/`VARIABLE`) e `incomeChosen = true`; "Próximo" vai para `onb_debt` (Tela 6). Erro de formulário em `AppState.formError`. Medido no Edge headless (360×640) no kof 0.6.6 e 0.6.7, sem `UNCAUGHT`/`REJECT`.
- **F8b (feito):** Telas 6 (Dívidas), 6.1 (Valor da dívida) e 7 (Resultado) em `frontend/screens/onb_debt_screen.kf`, `onb_debt_amount_screen.kf` e `onb_result_screen.kf`. "Sim" leva à 6.1 (validação de `parseMoney`, mensagem "Digite um valor entre R$ 1 e R$ 1.000.000."); "Não" envia `hasDebt=false`, `debtAmount=0.0` direto. O envio (`sendOnboarding`) usa `submitOnboarding` da F5 dentro de `spawn { }` (lambda de botão não pode ter `await`: `CONC003-JS-01`), ignora toque duplo (`OnboardingState.submitting`) e, com token inválido, grava "Sua sessão expirou. Entre de novo." em `AppState.formError` e abre a Tela 2. A Tela 7 mostra nome amigável, descrição e uma barra por bucket ("70% · R$ 2.100,00"). `bucketBar` corrigido: `setFlexBasis` grava `flex: 1 1 Npx` e a barra enchia o trilho (ver design.md §3). Medido no Edge headless contra o backend local (H2) no kof 0.6.6 e 0.6.7.
- **Batch 3, F0 (feito):** fundações das telas do shell. `frontend/core/theme.kf` ganhou os tokens do DS que faltavam (`colorCanvas` #05060B, `colorChartDes` #0066FF, `borderSoft`), o logomark passou às opacidades do DS (.78/.58) e entraram os `Style("css")` de sidebar, item ativo, topbar, cards (pulso e comum), grades g2/g3, tabs, badges, trilhos de notificação, toggle, select, modal, bolhas do chat e barras de progresso por tom. As cores `colorCat*` estão marcadas "fora do DS — pendente". `frontend/core/format.kf`: `modelFriendlyName` (movido da Tela 7) e `distributionTitle` (título do card pelo modelo do usuário), `categoryLabel`/`categoryColor`, rótulo e tom de status de caixinha e de `kind` de notificação, `relativeTime` e `monthYear`/`monthYearFromIso`. `frontend/core/api_client.kf`: `apiPut` e `apiDelete` (`spawn` + `await`). Medido no Edge headless contra o backend local (H2) no kof 0.6.6 e 0.6.7: `PUT /api/users/me/preferences` grava e o `GET` seguinte devolve o valor novo; `PUT` inválido devolve o `{"error"...}` (400); `DELETE /api/envelopes/:id` devolve corpo vazio (204) e o segundo `DELETE` dá 404. `Style("css")` não aceita texto calculado (`SEM077` medido nas duas versões), então os hex se repetem nos literais.
- **Batch 3, T0 (feito):** shell autenticado. Desktop 1280: `Row(sidebar 190, conteúdo)` sem a antiga coluna "AI Coach"; a sidebar (`components/nav_bar.kf`, `buildSidebar`) tem logo Canvas 90, Dashboard / Organiza AI / Caixinhas / Notificações, rodapé com Configurações e o bloco do usuário (inicial, nome, e-mail vindos de `me()`). Mobile 360: barra inferior de 5 abas (`buildNavBar`: Dashboard / Organiza AI / Caixinhas / Alertas / Config), como no artefato Mobile. Ícones em Canvas; item ativo com o accent (Desktop) ou `#F0F0F0` (Mobile). `core/navigation.kf` despacha `"dashboard"`, `"chat"`, `"envelopes"`, `"notifications"` e `"settings"` para `<rota>Screen(w)` em `screens/` (stubs com a topbar `components/topbar.kf`); `navigateTo` limpa `AppState.loadError`/`loading`; ao entrar no shell sem e-mail na sessão, `me()` preenche `SessionState` e 401 volta ao login. G-UI no Edge headless contra H2 (0.6.6 e 0.6.7): login real, clique nas 5 rotas com o item ativo certo, sem UNCAUGHT.
- **Batch 3, F3 (feito):** Tela 11 Caixinhas (`screens/envelopes_screen.kf` + `core/envelopes_api.kf`, estado em `EnvState`). Lê `GET /api/envelopes/overview` e agrupa por `bucket` (Necessidades/Desejos/Futuro primeiro, depois os grupos de outros modelos; bucket nulo cai em "Outras", DECISÃO-8 provisória). Cada card: rótulo PT da categoria, badge `Em dia`/`Alerta`/`Estourada` (`envelopeStatusLabel`/`envelopeStatusTone`), gasto na cor do status, barra limitada a 100% e legenda `p% · R$ gasto/R$ limite`; estados carregando, erro (com "Tentar de novo") e vazio. `+ Nova caixinha` abre o formulário **definitivo** (DECISÃO-9): modal centrado no Desktop e sheet de baixo no Mobile (padrão do "Rever meu salário"), com categoria (`Select` em PT, escolha mantida por `setSelected` no re-render), limite (`parseMoney`) e grupo como cards de escolha com os buckets reais do modelo (`GET /api/budgets/balance`) → `POST /api/envelopes {categoryName, limitAmount, bucket}`. Validação local (limite e grupo), erro do backend dentro do modal sem perder o que foi preenchido, fecha e recarrega a lista ao salvar. "Excluir" pede confirmação no próprio card ("Manter" / "Sim, excluir"). `Excluir` em cada card → `DELETE /api/envelopes/:id`. `limitType` não é lido (JSON em correção). G-UI no Edge headless contra H2 (0.6.6 e 0.6.7, Desktop 1280 e Mobile 360): 80/64/90/120/20% semeados mostram os 3 status, barra de 120% fica em 100%, criar, excluir e bucket inválido conferidos, sem UNCAUGHT.
- **Batch 3, F1 / B2 (feito):** Tela 9 Dashboard (`frontend/screens/dashboard_screen.kf`, `frontend/core/dashboard_api.kf` com `DashState` e `selectedSlice`). Abas `Semana`/`Mês`/`Ano` à direita da topbar via slot `action` de `topbar()` refazem `GET /api/dashboard?period=week|month|year`. Desktop: 3 `pulse-card` (`Pode gastar hoje`, `Gastos do ...`, `Reserva acumulada`) em `g3` + `g2` (`Distribuição <modelo>` e `Últimas transações`). Mobile: hero card `Pode gastar hoje` (`36 px`) + 2 cards em `g2` + cards empilhados. Donut em `Canvas` 2D 4× (`576×576` com `zoom: 0.25`, só `setFill` + `fill`): como `Canvas` no `kof 0.6.6` e `0.7.2` não aceita `.on()` com coordenadas locais (`issue-canvas-events.md`), a interação sincroniza por clique nos itens da legenda (`#legend-i`) e clique cíclico em `#dash-donut`, destacando a fatia selecionada radialmente, esmaecendo as demais (`dimSliceColor`) e atualizando o centro dinâmico (`%` / nome / valor). G-BUILD js e G-UI headless contra H2 semeado em reais (`0.6.6` e `0.7.2-a3`, Desktop 1280 e Mobile 360): 45/45 checks e 0 `UNCAUGHT`.
- **Batch 3, F2 (feito; B1 fidelidade em 12/11/2026):** Tela 10 Organiza AI (`frontend/screens/chat_screen.kf` + `frontend/core/chat_api.kf`, estado `ChatUi`). Topbar `"Organiza AI"` + `"Assistente online"` com ponto verde (`#topbar-online-dot`, em `topbar.kf`); bolhas fiéis ao artefato (`max-width: 75%`, `13px`, `line-height: 1.45em`, IA em `#1A1F3A` sem borda e raio `12px 12px 12px 3px`, usuária em `#00D4FF` com texto `#06121C`, peso `600` e raio `12px 12px 3px 12px`); saudação `"Oi, <Nome>! Me fala seus gastos aí que eu organizo tudo pra você."` sem prometer voz nem PDF; lista flexível (`flex: 1 1 0; min-height: 0; column-reverse`) sem `max-height: 60vh` nem `min-height: 240`, mantendo o composer preso ao rodapé (no Desktop `1280×800`, container com `height: 690` para acomodar o contador dentro do viewport); composer em linha única (caixa `rgba(255,255,255,.04)`, borda `border-soft`, raio `14`) nos dois viewports com botão `+` (`30×30`, `plus-secondary.svg`) e microfone (`26×26`, `mic-muted.svg`) desativados, campo transparente e botão enviar (`30×30`, gradiente `135deg #00D4FF → #0066FF` com `send-onaccent.svg`, ou `#1A1F3A` com `send-muted.svg` quando bloqueado), sem a legenda `#chat-soon`; contador `"N de 30 mensagens neste mês"` visível apenas quando faltam `<= 5` mensagens (`limit - used <= 5`) ou quando bloqueado (`30 de 30`). Ao abrir a rota `"chat"`, lê `GET /api/users/tier-status` e a página 1 de `GET /api/chat/messages` (50 mais recentes) e grava em `ChatState.messages` via `chatAppend` (quebras de linha viram `¶`, e `|` na mensagem vira `¦` em `chatEncode`/`chatDecode` para nunca partir o delimitador `ROLE|texto`). Enviar (`POST /api/chat/message`) limpa o campo imediatamente, mostra a bolha do usuário e `"Organiza AI está digitando…"`, bloqueia o campo durante o envio e, em erro (402 ou 503/rede), restaura o rascunho. G-UI no Edge headless contra H2 sem `OPENAI_API_KEY` (Kof `0.6.6` e `0.7.2`, Desktop `1280×800` e Mobile `360×640`): 36/36 asserções verdes (0 falhas, 0 `UNCAUGHT`, 0 `console.error`). Ainda não há "carregar anteriores" (só a página 1).
- **Batch 3, F5 / B4 (feito):** Tela 13 Configurações em `frontend/screens/settings_screen.kf` e `frontend/core/settings_api.kf` (estado `SettingsState` próprio). Largura máxima de 620 px no Desktop e 100% no Mobile; seis seções fiéis aos artefatos com rótulo em caixa alta fora do card (`Aparência`, `Notificações`, `Salário`, `Envio de fatura`, `Integrações` e `Conta`), switches 44×24 com indicador de 20 px e checklists com ícone `check` em SVG (`components/icons.kf`). Notificações: toggles de e-mail/push e select `Diário`/`Semanal`/`Nunca` (↔ `DAILY/WEEKLY/NEVER`) lidos de `GET /api/users/me/preferences` e salvos na hora por `PUT` (`apiPut`); se o PUT falhar (400 ou rede), o valor volta e aparece o aviso. Modal "Rever meu salário": `Editar` abre, `Cancelar` fecha e `Salvar` valida com `parseMoney` e envia `PATCH /api/users/me/salary`. `Sair` limpa a sessão e vai para `welcome`. Inertes com a dica "Em breve": "Modo escuro" e "Seguir tema do dispositivo" (o MVP 1 é só escuro), "Refazer configuração" e "Conectar banco"; `Conta` inerte com badge `MVP 2`. G-UI no Edge headless contra H2 (Kof 0.6.6 e 0.7.2, Desktop 1280×800 e Mobile 360×640): salvar e recarregar mantém o valor, modal valida e atualiza salário via PATCH, Sair vai para welcome, 0 rolagem horizontal, `system-ui` em todos os botões, 0 `UNCAUGHT` e 0 `console.error`.
- **Batch 3, F4 / B4 (feito):** Tela 12 Notificações (`screens/notifications_screen.kf` + `core/notifications_api.kf`). Topbar de 56 px com o botão `"Marcar todas como lidas"` no slot `action`, que chama `POST /api/notifications/read-all` (`204`), atualiza `read = true` e muda o visual de não lida (`notif-unread`) para lida (`notif-read`, esmaecido). Lista de `GET /api/notifications` (largura máx. 560); cada item tem trilho colorido de 56 px com borda esquerda de 3 px no tom do `kind` e ícone SVG de `components/icons.kf` (`warn`, `pulse`, `check`, `bell`), badge de `notificationBadge`/`notificationTone` (`REMINDER` sem badge, com o tempo ao lado do título), título 13/700, texto 12/400 e tempo relativo (`relativeTime` sobre `secondsSince`). Estados: carregando, erro (`#notif-error`) e vazio (`#notif-empty`, `Nenhuma notificação por enquanto.`). G-UI no Edge headless contra H2 (Kof 0.6.6 e 0.7.2, Desktop 1280×800 e Mobile 360×640): os 5 tipos semeados, ícones SVG carregados (`complete && naturalWidth > 0`), `read-all` (`204`) atualizando visual e backend, estados vazio e erro, 0 rolagem horizontal, `system-ui` nos botões, 0 `UNCAUGHT` e 0 `console.error`.
- **Batch 3, Z (integração final):** shell em `Row` com `flex-wrap: nowrap` (textos longos não jogam mais a tela para baixo da sidebar no Desktop; saiu o contorno `width: 0; min-width: 100%` de Configurações). `apiPatch` em `core/api_client.kf` (`http.patch` vira `kofHttpPatchHeaders` → `fetch` com `PATCH` no alvo js, 0.6.6 e 0.6.7); o modal "Rever meu salário" valida com `parseMoney` e faz `PATCH /api/users/me/salary` (sucesso: "Salário atualizado."; erro: a mensagem do backend). Chat: só o texto do limite de mensagens bloqueia o envio; outro `{"error"}` mostra a mensagem do backend e mantém o rascunho. A resposta fixa do coach sem chave sai em BRL (`R$ 116,67`, `formatBrl`). Mobile 360: a barra de entrada do chat quebra em duas linhas (campo inteiro em cima, botões embaixo) e o placeholder não é mais cortado. Gates na seção 14 de [`docs/MVP1_HOMOLOGACAO.md`](MVP1_HOMOLOGACAO.md).
- **B3 (Login e Cadastro fiéis Desktop + Mobile):** `frontend/screens/login_screen.kf`, `frontend/screens/signup_screen.kf` e `frontend/core/auth_api.kf` entregam `LoginWin`/`SignupWin` em duas colunas no Desktop (painel da marca à esquerda + formulário à direita) e coluna única no Mobile, usando `labeled`, `formField` e `passwordBox` (toggle de olho). Cadastro envia `{firstName, lastName, age, email, password}` (`MIN_AGE = 18`), espelha as validações locais P1–P8 da A2 e exibe barra medidora de força de senha em tempo real (`on("input")`, 0–4: Fraca / Razoável / Boa / Forte). Login integra o fluxo "Esqueci minha senha" e "Redefinir senha" com `POST /api/auth/forgot-password` e `POST /api/auth/reset-password`. Gates em Kof 0.6.6 e 0.7.2 documentados em [`docs/MVP1_HOMOLOGACAO.md`](MVP1_HOMOLOGACAO.md).
- **Caixinhas com nome digitado (CXF):** o formulário "Nova caixinha" não tem mais o `Select` das 12 categorias: o nome é um campo de texto livre (1 a 40 caracteres, validado antes de chamar o backend; erros 400 e 409 aparecem dentro do formulário sem perder o que foi digitado). Na edição, o limite muda em todas e o nome só nas livres; as de categoria mostram o rótulo em português e "Caixinha automática". `envelopeLabel` (`core/format.kf`) mostra o rótulo em português para nome de `Category` e o texto digitado para os demais. Dica no formulário e no estado vazio: "gastei 40 na caixinha Viagem". Contraste AA nos textos (sem `#4A5578` nem `#AAB9D3`). G-UI Desktop 1280 e Mobile 360 em [`docs/MVP1_HOMOLOGACAO.md`](MVP1_HOMOLOGACAO.md) (seção 34).
- **Caixinhas (A4, correção de estado, sessão e fidelidade visual):** `core/envelopes_api.kf`, `core/navigation.kf` e `screens/envelopes_screen.kf` agora reiniciam `EnvState` ao entrar na rota e ao voltar para `welcome`/`login`, validam o JSON de `/api/envelopes/overview` dentro de `try/catch` (evitando trava em "Carregando..." com respostas não-JSON), redirecionam 401 para `login` com `"Sua sessão expirou. Entre de novo."` e permitem criar caixinha sem grupo. A Tela 11 (`screens/envelopes_screen.kf`) foi alinhada aos artefatos Desktop e Mobile: botão da topbar com ícone `plus` (`+ Nova caixinha` no Desktop e `+ Nova` no Mobile), grade Desktop `g3` e pilha Mobile, cards com os 3 estados (`Em dia` em `#00E5A0`/valor e barra em `#00D4FF`, `Alerta` em `#FFB800`, `Estourada` em `#FF4A6E`), barra limitada a 100%, modal/sheet de criação e confirmação de exclusão no próprio card. Gates 17/17 PASS no Kof 0.6.6 e 0.7.2 (Desktop + Mobile) na seção A4 de [`docs/MVP1_HOMOLOGACAO.md`](MVP1_HOMOLOGACAO.md).

### Leitura de fatura PDF (Fase 4) -- feita e integrada ao chat (ver [Atualizações de 23/11/2026](#atualizações-de-23112026-chat-education-first-privacidade-e-higienização))

`POST /api/invoices/parse` (com token) recebe `{"fileBase64": "<PDF em base64>"}` (aceita o prefixo `data:...;base64,`) e devolve `{"streams","text","transactions":[{"date","description","amount"}]}`. O código fica em `backend/invoice.kf`. O coach pode chamar `parseInvoicePdf(base64)` direto; em erro, a função lança uma String.

- **Sem dependência nova:** usa só o JDK (`java.util.Base64` estrito e `java.util.zip.Inflater`), então o `--fat` e o `Dockerfile` não mudam. O `encoding.base64Decode` do Kof não serve aqui porque é tolerante e devolve UTF-8, o que corrompe binário. O PDFBox ficaria para PDFs fora do escopo abaixo.
- **Cobertura:** PDF de texto com streams sem filtro ou `/FlateDecode`, strings literais e hex de `Tj`/`TJ`, e uma linha por `Td`/`TD`/`T*`/`Tm`. Uma transação é uma linha `DD/MM[/AAAA] DESCRIÇÃO VALOR` com valor em formato BR (`1.234,56`, `R$ 23,90`, `-39,90`, `10,00-`), ou data, descrição e valor em 3 linhas seguidas. PDF escaneado, criptografado ou com fonte CID (Identity-H) devolve `transactions` vazio. Nesse caso, o cliente pede a confirmação manual.
- **Respostas:** 401 sem token; 413 acima de 2 MB de PDF (2.800.000 caracteres em base64); 400 para JSON inválido, campo ausente, base64 inválido, arquivo que não é PDF ou stream corrompido.
- **Stream corrompido:** a descompressão fica num `catch (Exception e)`, porque a `DataFormatException` do Inflater é checked e o `catch (String e)` não a pega. A rota responde 400 `PDF inválido: PDF corrompido`.
- **Limitações medidas no Kof 0.6.6 e 0.6.7:** `new java.util.zip.InflaterInputStream(new java.io.ByteArrayInputStream(...))` compila, mas quebra no runtime com `NoSuchMethodError`, porque o descritor usa o tipo estático do argumento. O runtime web também lê o corpo inteiro antes da rota, sem teto de tamanho, então o 413 só sai depois da leitura.
- **Confirmar e gravar em lote (B3):** `POST /api/invoices/confirm` (com token) recebe `{"items":[{"description","amount","category"}]}` (1 a 100 itens; `amount` em reais > 0; `category` do enum `Category`) e responde 201 `{"saved","transactions":[TransactionOutput]}`. Cada item vira uma transação `Source.INVOICE` na caixinha do usuário com o nome da categoria (se existir). Tudo num único `transaction {}` (em função própria, fora de `try`, por causa do COMP002), na conexão de transação sob o `DbConn.lock`. Um item inválido = 400 com o índice (`"Item 1: categoria inválida: X"`) e nada é gravado; corpo > 64 KB = 413. Os avisos de caixinha (`notifyEnvelopeCrossing`) saem depois do commit, um por caixinha com o total do lote.

### Persistência (`persistence-kof-orm`) -- concluída, em produção desde 12/10/2026

Especificação e design em [`.specs/features/persistence-kof-orm/`](../.specs/features/persistence-kof-orm/) ([`spec.md`](../.specs/features/persistence-kof-orm/spec.md), [`design.md`](../.specs/features/persistence-kof-orm/design.md)). Banco de produção: **MySQL 8.4 na Aiven** (database `organiza_kof`), com o app rodando no Render. O driver é o MariaDB Connector/J (`org.mariadb.jdbc:mariadb-java-client:3.5.10` em `kofdeps`, o mesmo que o Kof 0.6.3 usa para `mysql://`).

**Estado:** o backend já abre o banco no boot (`backend/store.kf`, `kof.orm`) e cria as 6 tabelas `*Row` de forma idempotente. **Usuários** (cadastro, login, onboarding) já são gravados no banco (T2): id gerado pelo banco (o JWT `sub` é esse número em texto, ex. `"1"`), senha só como `passwords.hash`, salário em centavos e e-mail repetido barrado com 409 antes de gravar. **Envelopes** também (T4): id do banco, limite e gasto em centavos (a API segue em reais), leitura e gravação sempre filtradas pelo usuário do token (envelope de outro usuário = inexistente). **Transações** também (T5): id do banco, valor em centavos (`amount` 600 grava 60000 e volta `value` 600.0), desconto do envelope gravado no banco **na mesma transação** (`transaction {}` do `kof.db`: se uma das duas gravações falha, nenhuma fica) e texto sempre por bind (gravado literal). **Chat, renda variável e Kakeibo** também (T6), com ids do banco e renda em centavos. A classe `BackendDb` (memória) foi removida (T7): nenhum id por `size + 1` e nenhum SQL montado com `+`. Faltam T8 (build/CI) e T9 (banco de produção).

| Variável | Uso |
|---|---|
| `KOF_DB_URL` | URL **sem credenciais** (ex.: `mysql://host:19636/organiza_kof?sslMode=trust`). Sem ela, fora de produção, usa H2 em `./data` |
| `KOF_DB_USER` / `KOF_DB_PASSWORD` | Credenciais, passadas separadas da URL |
| `KOF_ENV` | `production` torna `KOF_DB_URL` obrigatória (a imagem Docker já define `KOF_ENV=production`) |

**MySQL:** em produção a URL precisa de `sslMode=` (`trust`, `verify-ca` ou `verify-full`); sem isso o boot falha. O `ssl-mode=REQUIRED` do cliente `mysql` é ignorado pelo driver e a sessão subiria sem TLS (medido na Aiven). O backend acrescenta sozinho `sessionVariables=sql_mode=CONCAT(@@sql_mode,',ANSI_QUOTES')`, porque a Query DSL do `kof.orm` usa aspas duplas em tabelas e colunas. Medido num MySQL 8.4 local: as 6 tabelas, o E2E (só a #44 falha) e o G-RESTART passam.

**Teste de reinício (G-RESTART):** `scripts/test_restart.ps1 -ClassesDir <classes> -ExtraClasspath <jar do H2>` sobe o servidor com H2 em arquivo (pasta temporária, `-DbDir`), cria conta + onboarding 3000 + envelope FOOD 1200 + transação de 600, encerra o processo (Ctrl+C e, depois, kill à força), sobe outro e confere login = 200, `daily-pulse` com `salary` = 3000.0 e `pulse` = 80.0, exatamente 1 envelope FOOD (limite 1200.0, gasto 600.0) e exatamente 1 transação com `value` = 600.0. Com `-DbUrl <url>` (usuário e senha em `KOF_DB_USER`/`KOF_DB_PASSWORD`), o mesmo teste roda contra um banco externo, como o MySQL.

A imagem Docker gera um fat jar com os drivers JDBC do `kofdeps` (H2 e MariaDB, com o registro `java.sql.Driver` mesclado no build) e roda em JRE 25. Validada em 12/10/2026 contra o MySQL da Aiven: E2E 37/38 (só a #44 falha) e dados intactos após `docker restart` e `docker kill`. Passo a passo do Render em [`docs/DEPLOY.md`](DEPLOY.md).

**Em produção desde 12/10/2026:** o backend Kof (commit `708fc17`) roda no Render em <https://organiza-ai-5qzv.onrender.com> com o MySQL da Aiven (`organiza_kof`). Conferido de fora: `GET /health` = 200 `OK` e rota protegida sem token = 401. O backend Spring antigo saiu do ar. O workflow `keep-alive.yml` pinga `/health` a cada 10 minutos (`curl -f`: fica vermelho se o serviço cair).

## Arquitetura KofLith — Monólito 100% Nativo sobre a JVM (Issue #37)

Em alinhamento com a filosofia da linguagem KOF (`training/idioms/architecture.md`), o Organiza IA concluiu a transição do backend Spring Boot para o padrão **KofLith**: o monólito de domínio (`backend/*.kf`) e a interface (`frontend/*.kf`) rodam de forma autônoma e exclusiva em KOF sobre a JVM e KofJS, sem depender do backend Java em runtime.

Na visão KOF, segregar o frontend e o backend em dois mundos artificiais com proxies HTTP intermediários adiciona complexidade acidental desnecessária. O padrão KofLith unifica intenção: entidades viram `record`, comportamento vira `class`, e regras de negócio viram `funções top-level` diretas.

### Estado do Monólito KOF (`backend/` & `frontend/`):
- **Entidades e Enums (`backend/models.kf`):** transpilado e validado via `kof check`.
- **Serviços e Repositórios Core (`backend/services.kf`):** transpilado (`mod_user`, `mod_transaction`, `mod_budget`, `mod_variable_income`, `TierEnforcement`).
- **Módulo de IA Coach (`backend/coach.kf`):** transpilado (`CategoryBucketMapper`, `calculateDailyPulse`, `calculateBalance`, `registerUserIncome`, `suggestModelChange`, `KakeiboReflection`).
- **Conexão e schema do banco (`backend/store.kf`):** `main.kf` abre o banco no boot e cria, de forma idempotente, as 6 tabelas `*Row` com `kof.orm`; falha derruba o boot. Usuários, envelopes, transações, chat, renda variável e Kakeibo (`*Row`) já são lidos e gravados ali.
- **Gateway HTTP & Auth JWT (`backend/main.kf`, `backend/auth.kf`):** operando na porta `3000` com 9/9 fluxos E2E validados (`scripts/test_e2e_flow.ps1`).
- **Firewall Anti-Alucinação KofUI (`frontend/`):** uso exclusivo de primitivas reais do compilador Kof4j (`Window`, `View`, `Column`, `Row`, `Label`, `Button`, `Input`, `Canvas`, `Style`, `Color`, `Theme`), estado em campos `static` de classe e funções top-level para cores (`Color(r,g,b)`), contornando o bug de inicialização estática no `Default.mjs`.
- **Código Java legado:** arquivado em `archive/legacy-backend-java/` (não compila mais como parte do projeto), preservado como *Ground Truth* histórico via tag `legacy/java-spring-boot`.
- **Pendência conhecida de validação de bytecode:** `scripts/validate_architecture.ps1` está atualmente bloqueado por um bug do compilador Kof4j na geração de bytecode JVM (`ASM COMPUTE_FRAMES`) ao construir `record`s com campos `Double` seguidos de um campo `String?` nulo -- ver Issue #41. O `kof check` (typecheck) passa normalmente; o bloqueio é só na fase de emissão de bytecode.


## Rodar local

O backend serve o frontend compilado (`KOF_WEB_OUT`), mas o `kof build frontend --target js` **não copia** `frontend/assets`. Sem essa cópia, ícones e o símbolo da marca ficam quebrados no build local (no Docker já funciona). Depois de compilar, copie os assets para a pasta de saída (PowerShell):

```powershell
kof build frontend --target js --output <pasta-de-saida>\web
Copy-Item -Recurse -Force frontendssets <pasta-de-saida>\webssets
$env:KOF_WEB_OUT = "<pasta-de-saida>\web"   # e suba o backend como em docs/DEPLOY.md
```

## QA local

**Bundles por dispositivo:** com o servidor no ar, `kof run scripts/test_viewport_bundles.kf` pede a raiz e os arquivos da UI com User-Agent de celular e de computador e sai com erro se algum não responder (outro endereço: variável `BASE_URL`; padrão `http://localhost:8000`).

O ambiente isolado de QA usa H2 persistente, dados sintéticos e nunca acessa serviços de produção:

```powershell
.\scripts\qa.ps1 -Rebuild
```

O comando imprime o endereço, cria as contas `qa@organiza.local` e `qa-novo@organiza.local` (senha `Qa@Organiza1`) e libera atalhos como `/qa/dashboard`, `/qa/chat`, `/qa/caixinhas`, `/qa/configuracoes` e as versões `/qa/mobile/...`. Use `-Reset` para recriar somente os dados de demonstração e `-Stop` para encerrar exclusivamente o processo dessa pasta. O modo depende de `KOF_QA=true`, fica desativado por padrão e é recusado quando `KOF_ENV=production`.

## Documentação (`docs/`)

Todos os documentos de governança, arquitetura, design system, especificações e referências técnicas do KOF ficam centralizados na pasta [`docs/`](./):

| Categoria | Documento | Descrição |
|---|---|---|
| **Governança & Comunidade** | [`docs/CONTRIBUTING.md`](CONTRIBUTING.md) | Guia de contribuição, setup do ambiente, padrões de código e fluxo de PR |
| | [`docs/CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) | Código de conduta da comunidade (Contributor Covenant 2.1) |
| **Status & Decisões** | [`docs/PROJECT_STATUS.md`](PROJECT_STATUS.md) | Estado atual dos módulos, roadmap e issues ativas |
| | [`docs/DECISIONS.md`](DECISIONS.md) | Log histórico de decisões arquiteturais e de produto (ADRs) |
| | [`docs/ARCHITECTURE_DECISIONS.md`](ARCHITECTURE_DECISIONS.md) | Decisões de arquitetura da transição KofLith |
| | [`docs/MVP1_HOMOLOGACAO.md`](MVP1_HOMOLOGACAO.md) | Homologação Java → Kof, contratos de API, testes E2E e gates |
| | [`docs/MVP1_EXECUTION_PLAN.md`](MVP1_EXECUTION_PLAN.md) | Plano executivo de ataque do MVP 1 (Spec-Driven Development) |
| | [`docs/AI_FINANCIAL_COACH_GUIDELINE.md`](AI_FINANCIAL_COACH_GUIDELINE.md) | Diretriz de comportamento da IA, tom de voz e modelos de educação financeira |
| | [`docs/PLANO_DE_ATAQUE_E_COMMITS.md`](PLANO_DE_ATAQUE_E_COMMITS.md) | Plano de evolução do chat (triagem contábil, indicador `... pensando`) e commits |
| **Design System & UI** | [`docs/DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) | Design System oficial do MVP 1 (paleta, tipografia, ícones, ondas e tokens) |
| | [`docs/FORM_WIDGETS.md`](FORM_WIDGETS.md) | Catálogo de widgets de formulário em `kof.ui` |
| | [`docs/FRONTEND_PATTERNS.md`](FRONTEND_PATTERNS.md) | Padrões de interface e arquitetura em `kof.ui` |
| | [`docs/DESIGN_SYSTEM_LEGACY.md`](DESIGN_SYSTEM_LEGACY.md) | Especificação anterior do Design System (registro histórico) |
| **Dados, Deploy & Pesquisa** | [`docs/DATA_MODEL.md`](DATA_MODEL.md) | Modelagem relacional completa e entidades |
| | [`docs/DEPLOY.md`](DEPLOY.md) | Configuração de produção (Render + MySQL Aiven) e variáveis de ambiente |
| | [`docs/BENCHMARKS.md`](BENCHMARKS.md) | Metodologia e resultados empíricos de compilação e runtime KOF |
| | [`docs/EDUCATION_VISION.md`](EDUCATION_VISION.md) | Visão pedagógica e de educação financeira do produto |
| | [`docs/pesquisa/GUIA-ARTIGO-CIENTIFICO.md`](pesquisa/GUIA-ARTIGO-CIENTIFICO.md) | Guia de pesquisa científica e validação empírica |
| **Referências KOF & IA** | [`docs/KOF_REFERENCE.md`](KOF_REFERENCE.md) | Referência geral da linguagem KOF e `kof.ui` |
| | [`docs/KOF_WEB_REFERENCE.md`](KOF_WEB_REFERENCE.md) | Referência de `kof.web` e cliente HTTP `kof.http` |
| | [`docs/LLM_KOF_UI_GUIDELINES.md`](LLM_KOF_UI_GUIDELINES.md) | Firewall anti-alucinação para geração de `kof.ui` |
| | [`docs/AGENT_GUIDELINES.md`](AGENT_GUIDELINES.md) | Diretrizes para agentes de IA no frontend |
| | [`docs/kof4j/`](kof4j/README.md) | Espelho local da documentação de segurança, módulos e web do Kof4j |
| | [`docs/handoff/ANTIGRAVITY_HANDOFF.md`](handoff/ANTIGRAVITY_HANDOFF.md) | Handoff operacional para agentes |
| **Issues & Specs de Fase** | [`docs/ISSUES_GUIDE.md`](ISSUES_GUIDE.md) | Guia de implementação passo a passo por issue ativa |
| | [`docs/ISSUES.md`](ISSUES.md) | Registro de issues de arquitetura e bloqueios upstream |
| | [`docs/specs/`](specs/) | Especificações de fases (`PHASE_0_FOUNDATION.md`, `PHASE_1_CORE_MVP.md`, `PHASE_2_DASHBOARD.md`) |
| **Histórico & Auditorias** | [`docs/ARCHITECTURE_AUDIT_2026-09-08.md`](ARCHITECTURE_AUDIT_2026-09-08.md) | Auditoria histórica da arquitetura |
| | [`docs/ISSUES_BACKLOG_2026-09-08.md`](ISSUES_BACKLOG_2026-09-08.md) | Backlog histórico de issues |
| | [`docs/RELATORIO-TECNICO.md`](RELATORIO-TECNICO.md) | Relatório técnico da fase inicial (Spring Boot / Next.js) |
| | [`docs/KOF_VS_FLUTTER.md`](KOF_VS_FLUTTER.md) | Comparativo histórico KOF vs Flutter |
| | [`docs/PR_MELISSA.md`](PR_MELISSA.md) | Proposta histórica de melhorias de UI para o Kof4j |

## Como Contribuir

Veja [docs/CONTRIBUTING.md](CONTRIBUTING.md) para o guia completo de setup, padrões de código e fluxo de PR. Todo participante deve seguir o [Código de Conduta](CODE_OF_CONDUCT.md).

## Guideline de Uso de IA

Este projeto adota regras rígidas para o uso de assistentes de IA (Claude Code, Antigravity IDE, Copilot ou qualquer LLM). O objetivo é garantir autoria humana, árvore de commits limpa e reproducibilidade.

### IDEs e Ferramentas Permitidas

- **Claude Code** (CLI) — modelo principal para tarefas complexas
- **Antigravity IDE** — recomendado para estudantes e contribuidores iniciantes
- Qualquer LLM pode ser usado como consulta, mas o código commitado é de responsabilidade do contribuidor

### Gerenciamento de Skills: tech-leads-club/agent-skills

Este projeto utiliza o registry **tech-leads-club/agent-skills** (https://github.com/tech-leads-club/agent-skills) para padronizar as capacidades dos agentes de IA.

**Instalação:**

```bash
npx @tech-leads-club/agent-skills
```

**Skills obrigatórias para contribuidores:**

| Skill | Função | Obrigatório |
|-------|--------|-------------|
| tlc-spec-driven | SDLC em 4 fases com memória persistente | Sim |
| security-best-practices | Detecção de vulnerabilidades | Sim |

**Instalação direta:**

```bash
agent-skills install -s tlc-spec-driven -a claude-code
agent-skills install -s security-best-practices -a claude-code
```

Para Antigravity IDE:

```bash
agent-skills install -s tlc-spec-driven -a antigravity
```

Mantenha as skills atualizadas:

```bash
agent-skills update
```

### Regras de Sessão (SDLC Estrito - Orquestrador)

Nesta etapa de maturidade do projeto, a IA deve operar sob as seguintes diretrizes absolutas:
1. **A IA atua estritamente como mentor e orquestrador.**
2. **NENHUM COMMIT DEVE SER DADO PELA IA.** Apenas a usuária digita os comandos de commit e push.
3. **Árvore limpa e organizada.** Sem binários, sem lock files pesados, sem scratchpads residuais. Manter a árvore do Git estritamente limpa durante todo o processo.
4. **Treinamento Inegociável para Subagentes:** Todos os subagentes devem cumprir a regra de ler o readme principal e a pasta training do repositório Kof (https://github.com/KofLang/Kof4j) antes de sugerir qualquer código.

### Regras de Commit e Push

1. **Push é sempre manual.** Nenhum agente de IA tem permissão para executar `git push`. Inclua no CLAUDE.md ou prompt do agente: *NUNCA faça git push*
2. **Zero Co-Authored-By de IA em commits de contribuidores externos.** Commits gerados por agentes locais não devem conter linhas `Co-Authored-By` a menos que a ferramenta do contribuidor exija por padrão
3. **Árvore limpa antes de push.** Rode `git status` antes de cada push. Nenhum arquivo untracked indesejado, nenhuma pasta de configuração de IA (`.claude/`, `.antigravity/`, `.cursor/`) deve ir para o remoto
4. **Gitignore atualizado a cada push.** Antes de dar push, confirme que o `.gitignore` contém no mínimo:

```
.claude/
.antigravity/
.cursor/
.copilot/
CLAUDE.md
*.log
.env
node_modules/
build/
.gradle/
```

5. **Nenhuma pasta corrompida ou pesada.** Agentes de IA podem gerar pastas grandes (cache, embeddings, checkpoints). Verifique com `git diff --stat` antes do push. Se um arquivo ultrapassa 1MB sem ser código, ele não entra no repositório

### Metodologia: Spec-Driven SDLC

O desenvolvimento segue um workflow de 4 fases rígidas, com memória persistente entre sessões. IA participa como ferramenta, não como decisor:

| Fase | Responsável | IA pode |
|------|------------|---------|
| F1 Design | Maintainer | Gerar diagramas Mermaid, sugerir specs — maintainer aprova |
| F2 Desenvolvimento | Contribuidor | Gerar código, rodar testes, sugerir refactors — contribuidor revisa e commita |
| F3 Code Review | Maintainer | Analisar diff, apontar problemas — maintainer decide merge |
| F4 Deploy | CI/CD | Build automático — nenhum agente faz deploy manual |

**A IA nunca decide merge, nunca aprova PR, nunca faz push, nunca faz deploy.**

### Treinamento KOF para Agentes de IA

KOF é uma linguagem relativamente nova e pouco representada em corpora de treinamento de LLMs. Antes de pedir código KOF a qualquer agente:

1. Consulte o repositório oficial: [KofLang/Kof4j](https://github.com/KofLang/Kof4j)
2. Alimente o agente com os materiais de treinamento na ordem: `README.md` do repositório, `training/README.md`, arquivos em `training/` (reference, idioms, patterns, migration, examples), `learn/` (capítulos), `docs/stdlib-web.md` e `docs/stdlib-db.md`
3. Valide com `kof check` antes de commitar qualquer arquivo `.kf`
4. Anti-patterns KOF que agentes cometem com frequência:
   - Usar `fun`/`fn`/`func` (funções em KOF não têm keyword)
   - Usar `async`/`await` (KOF usa `spawn`/`await`)
   - Usar `var` em assinatura de função no lugar do tipo real
   - Gerar getters/setters Java-style (KOF acessa campos direto)
   - Usar `.equals()` em vez de `==` para comparação de strings

### Prompt Base para Agentes

Todo agente ou subagente de IA usado no projeto deve receber este contexto mínimo:

```
Você é um agente de código no projeto organiza-ai (Arquitetura Monolítica KofLith).
Stack: KOF 100% Nativo (backend/*.kf em kof.web na porta 3000 + frontend/*.kf em kof.ui), MySQL (Aiven) em produção.
REGRAS ABSOLUTAS:
1. NUNCA faça git commit ou git push (apenas a maintainer executa commits e push)
2. Leia obrigatoriamente docs/kof4j/ (README + training/), docs/KOF_REFERENCE.md e docs/LLM_KOF_UI_GUIDELINES.md antes de tocar em qualquer arquivo .kf
3. Rode kof check backend e kof check frontend antes de entregar qualquer lote
4. Use estritamente primitivas reais do compilador Kof4j (Window, View, Column, Row, Label, Button, Input, Canvas, Style, Color, Theme)
5. Não crie arquivos fora de .specs/, docs/, scripts/, backend/ ou frontend/
```

### Delegação por Modelo e Subagentes

| Complexidade | Modelo Recomendado | Exemplos |
|---|---|---|
| Execução de Lotes KOF (Subagentes) | **Gemini Flash (Effort Alto)** | Implementação paralela dos Batches 1–5 (`frontend/*.kf`), validação `kof check` e testes E2E |
| Baixa | Haiku / Gemini Flash | Fix de teste, docs, rename, formatação |
| Média | Sonnet / Gemini Pro | Refactor null safety, CRUD, scripts de automação e benchmarks |
| Alta (Orquestração & Specs) | Opus / Gemini Pro (Orquestrador) | Arquitetura KofLith, Spec-Driven Design (`.specs/`), revisão de paridade de compilador |

## Tecnologia

O Organiza IA usa a linguagem **KOF** -- uma linguagem de programação geral, fortemente tipada e compilada para JVM e KofJS (https://github.com/KofLang/Kof4j). Usamos KOF tanto no front-end (`kof.ui`) quanto no monólito de domínio (`kof.web`), eliminando Node.js, Flutter e Spring Boot do runtime e unificando tudo no padrão **KofLith**.

## Licença

MIT License. Veja [LICENSE](../LICENSE).

## Créditos e Referências de Padrão (MIT)

A arquitetura do catálogo declarativo de subagentes anti-alucinação (`agents/*.md`) e o protocolo de meta-orquestração determinística em KOF foram adaptados e inspirados nos seguintes projetos open-source sob licença MIT:

- **[wshobson/agents](https://github.com/wshobson/agents)** (MIT License) — pelo formato declarativo de catálogo de agentes em arquivos Markdown (`agents/*.md`) com cabeçalho YAML frontmatter (`name`, `description`, `model`, `temperature`) e prompts de sistema focados em responsabilidade única.
- **[VoltAgent/awesome-claude-code-subagents](https://github.com/VoltAgent/awesome-claude-code-subagents)** (`agent-organizer`, MIT License) — pelo padrão de meta-orquestração em que o agente planejador (`agents/organizer.md`) apenas classifica a intenção e decompõe o plano `{intencao, agentes[]}` sem executar ferramentas diretamente, delegando ao código determinístico em KOF (`backend/coach.kf` e `backend/coach_llm.kf`) a validação estrita do catálogo e a execução segura dos Fallbacks F1 (roteamento determinístico), F2 (`fora_de_escopo`) e F3 (descarte de agentes não catalogados).
- **[KofLang/kof-agent](https://github.com/KofLang/kof-agent)** (MIT License) — pelo protocolo de programação orientada à intenção em Markdown estruturado (`@task`, `@requirement`, `@explanation`, `instructions:`, `constraint:`, `state:`) e pelas diretrizes de migração 100% KOF sem Java manual (`corpus/`).

## Comunidade e Evolução KOF (Sugestões de PRs)

Sendo o Organiza AI um dos projetos pioneiros a implementar a arquitetura **Full-Stack KofLith (`backend/*.kf` + `frontend/*.kf`)** em escala real, somos os principais *beta testers* empíricos da linguagem criada pela Melissa. 

Contribuidores são bem-vindos para implementar as issues documentadas em [`docs/PROJECT_STATUS.md`](PROJECT_STATUS.md). Além disso, encorajamos que as dores que encontramos aqui sejam levadas como propostas de Pull Requests para o repositório oficial do [Kof4j](https://github.com/KofLang/Kof4j):

1. **Suporte CI Headless:** Lançar uma flag --headless ou --ci no CLI do KOF para evitar crashes da máquina virtual Java no GitHub Actions.
2. **Mensagens de Erro Semânticas:** Traduzir erros agressivos de geração de bytecode da JVM (ex: ArrayIndexOutOfBoundsException no ASM COMPUTE_FRAMES) para *SyntaxErrors* humanos apontando linha/coluna no parser.
3. **Router Nativo (kof.ui.Router):** Absorver nativamente nossas abstrações customizadas de roteamento para garantir uma geração de bytecode mais fluida nas trocas de tela.
4. **Estado Reativo (State<T>):** Prover suporte oficial a variáveis de estado reativo, reduzindo nossa dependência de instâncias *static* nas classes da arquitetura.

### Tema por usuário (API)

`GET /api/users/me/preferences` devolve `{emailEnabled, frequency, pushEnabled, theme}` com `theme` igual a `"DARK"` ou `"LIGHT"` (padrão `DARK`, também para quem já tinha preferências). `PUT /api/users/me/preferences` aceita `theme` opcional: ausente não muda; maiúsculas e minúsculas são aceitas na entrada, a saída é sempre em maiúsculas; outro valor devolve 400 `{"error":"Tema inválido. Use DARK ou LIGHT."}`. `GET /api/users/me` não muda.
- **Tema claro no app inteiro (13/11/2026):** `AppState.themeMode` ("dark" ou "light"; o app abre escuro) vale para todas as telas. A troca existe só em Configurações > Aparência e é guardada no servidor por usuário (`GET/PUT /api/users/me/preferences`, campo `theme` "DARK" | "LIGHT"); ao entrar, o app lê a preferência antes de mostrar o shell. O controle `#dev-viewport` existe somente no bundle servido por `/dev`. Como o `Style` não aceita `var()`, cada token é `pickColor(claro, escuro)` e cada estilo é `themed(claro, escuro)`.

### Atualizações de interface, OCR de extratos e QA local (15/11/2026)

- **Dashboard e Caixinhas (`dashboard_screen.kf`, `envelopes_screen.kf`, `services.kf`, `settings_screen.kf`):** gráfico de distribuição convertido em barras verticais centralizadas (sem aba `Ano` e sem dados simulados estáticos); remoção da trava que impedia renomear caixinhas automáticas; tela de Configurações centralizada em até 680 px sem a etiqueta `"Em breve"`.
- **Chat, Marca e Microfone (`chat_screen.kf`, `nav_bar.kf`, `theme.kf`, `brand_mark.kf`, `organiza-simbolo.svg`):** saudação inicial mantida fixa no topo do histórico, placeholder atualizado para `"Fale com o Organiza e ele te explicará seus gastos..."`, remoção do mascote legado (`kof-voice.png`) em favor dos ícones oficiais do Design System e remoção do item de notificações na barra lateral no MVP 1.
- **Parser OCR determinístico e Coach (`backend/invoice.kf`, `frontend/assets/voice_bridge.js`, `backend/coach.kf`, `backend/store.kf`):** leitura determinística de extratos e faturas em PDF, DOCX, JPEG, PNG e TXT com persistência dinâmica, máquina de estados conversacional offline em 3 etapas e método `deleteChatMessagesByUserId`. *Correção (23/11/2026):* o pipeline é 100% KOF em `backend/invoice.kf`; `scripts/parse_pdf.py` não participa do fluxo (o gate5 confere isso) e está marcado para remoção.

### Atualizações de 23/11/2026: chat Education First, privacidade e higienização

- **Chat interativo (`backend/invoice.kf`, `frontend/screens/chat_screen.kf`):** "Entender meus gastos (recomendado)" é sempre a primeira opção e lista cada gasto com filtro por categoria; "Ver meus gastos" reúne **todos** os gastos (registrados + lidos das faturas) pelos subagentes KOF `auditor-faturas` e `triador-gastos`, sem duplicar; cada gasto vem com a caixinha sugerida pelo parser e o usuário confirma ou troca, com prévia antes de registrar; revisão de movimentações item a item, sem contadores, com **+ Criar caixinha**; resumo com naturezas separadas (gastos identificados, operações de crédito, aguardando revisão), sem total misturado.
- **Período real da fatura:** o subagente `auditor-faturas` lê o período impresso no documento ("Período de 01/11/2026 a 14/11/2026"); só sem ele o período vem das datas das transações.
- **Privacidade (`backend/privacy.kf`):** CPF, CNPJ, cartão (mantém os 4 finais), telefone, e-mail, conta, chaves Pix, números longos e nomes de pessoas em Pix são censurados de forma determinística **antes de gravar**; o chat avisa: "Para sua segurança, censurei todos os dados sensíveis que possam comprometer o usuário Organiza 💙".
- **Reserva declarada:** "Tenho R$ X de reserva/investidos" abre um checklist (Reserva acumulada recomendada, meta, caixinha ou só informar), vinculado a uma proposta do servidor e idempotente.
- **Dashboard responsivo:** gráficos fluidos em telas menores que desktop; "Personalizar gráficos" no card da Prévia do Modelo de Economia, com tipos pizza, barras verticais, horizontais e laterais; aba Ano só com gastos confirmados (vazia e convidando ao chat quando não há dados).
- **Higienização:** removido o painel interativo duplicado em JavaScript de `voice_bridge.js` (3.576 → 1.529 linhas) e 60 classes CSS sem uso (`chat_interactions.css` 911 → 222 linhas); os cards do chat existem só em KOF.
- **Rotas diretas, QA local e diretrizes (`backend/main.kf`, `backend/qa.kf`, `docs/AI_FINANCIAL_COACH_GUIDELINE.md`, `docs/PLANO_DE_ATAQUE_E_COMMITS.md`):** rotas diretas (`/organizaai`, `/dashboard`, `/caixinhas`, `/configuracoes`, `/notificacoes`, `/qa/view/:screen`, `/qa/reset-all`), simulação dos 5 modelos de notificação (`/api/qa/notifications/simulate`), limpeza via QA (`/api/qa/clear-chat`, `/api/qa/clear-transactions`), guia de tom de voz/modelos do coach e plano de evolução do chat para a próxima iteração (incluindo triagem contábil em 3 pilares e indicador `... pensando`).

### Atualizações de 13/12/2026: mais KOF no chat

- **Ponte do navegador menor (`frontend/assets/voice_bridge.js`, 1.529 → 366 linhas):** ficam só voz e anexo. As ondas de "pensando" passaram para `chat_screen.kf` (com os SVGs `assets/brand/organiza-ondas-carregando-*.svg`), a frase contextual e o tempo mínimo de 700 ms para `chat_api.kf`, e o `<link>` de `chat_interactions.css` para `backend/main.kf`.
- **Confirmação "sim" só no backend (`backend/invoice.kf`, `backend/coach.kf`):** a ponte deixou de chamar `/api/invoices/confirm` em paralelo com a mensagem do chat. Um "sim" solto logo após a análise abre a prévia; a gravação vem do botão do card ou de "sim, pode distribuir".
- **Limite conhecido:** o `kof.ui` não tem `role`/`aria-live`, então o indicador de resposta não é anunciado por leitores de tela.

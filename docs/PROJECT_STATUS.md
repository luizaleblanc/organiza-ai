# PROJECT_STATUS.md -- Organiza IA

> Atualizado em: 25/09/2026
> Fase atual: 3 -- **Arquitetura Monolítica Modular (KofLith)** 100% Nativa sobre a JVM e KofJS (Issue #37 concluída: legado Java arquivado)

## Estado do Backend (ATUAL — Monólito Modular Puro KOF)
- Java: 17 -- **arquivado** na tag histórica `legacy/java-spring-boot` (a pasta `archive/` foi removida em 20/12/2026), não faz mais parte do build do projeto. Preservado só como Ground Truth histórico.
- Monólito Modular KOF (`backend/*.kf`): **100% dos módulos de domínio unificados**, operando de forma autônoma e exclusiva (sem o backend Java) com separação modular estrita:
  - `backend/models.kf`: Módulo de Entidades, Records e Enums com tipos monetários de 64 bits (`Double`) — `kof check` OK.
  - `backend/services.kf`: Módulo de Repositórios e Serviços Core (User, Transaction, Budget, Envelope, VariableIncome, Tier) — `kof check` OK.
  - `backend/coach.kf`: Módulo de Lógica Cognitiva, Daily Pulse, Balance, SuggestModel e Kakeibo — `kof check` OK.
  - `backend/auth.kf`: Módulo de Middleware e segurança JWT unificados no pacote raiz do domínio — `kof check` OK.
  - `backend/main.kf`: Módulo de Gateway HTTP nativo KOF na porta 3000 sem proxy ou segregação de processos.
- Filosofia Arquitetural: **Arquitetura Monolítica Modular — KofLith (*Menos segregação, mais intenção*)**. O projeto se trata especificamente de um **Monólito Modular**: unidade de deploy única com fronteiras modulares bem definidas entre domínio (`backend/*.kf`) e interface (`frontend/core/`, `frontend/components/`, `frontend/screens/`), eliminando microsserviços e proxies HTTP desnecessários.
- Validação Automatizada: `scripts/validate_architecture.ps1` valida check de tipo, compilação de bytecode JVM e smoke test do endpoint `GET /health` na porta 3000.
- ⚠️ **Bloqueio conhecido (Issue #41):** a etapa de geração de bytecode JVM do `validate_architecture.ps1` crasha atualmente por um bug do compilador Kof4j (`ASM COMPUTE_FRAMES`, `ArrayIndexOutOfBoundsException`) ao construir `record`s com campo `Double` antes de um `String?` nulo (reproduzido isoladamente em `backend/coach.kf::calculateDailyPulse`). O `kof check` (typecheck) passa normalmente; o bloqueio é só na emissão de bytecode. Sem workaround seguro só em `.kf` (records são imutáveis — `SEM038` — e atribuição de `null` fora de narrowing é proibida — `SEM048`). Precisa de correção no compilador Kof4j.


## Estado do Frontend + BFF (ATUAL)
- BFF em KOF (`kof.web`, `bff/*.kf`): concluído -- health check, rotas públicas, middleware JWT, rotas protegidas e rota de tier-status. (Integrado no monólito `backend/main.kf` na porta 3000; o diretório `bff/` foi removido em 20/12/2026 e segue no histórico do Git e na tag `legacy/java-spring-boot`).
- Frontend em KOF (`kof.ui`, `frontend/*.kf`): **BASELINE LIMPA PÓS-AUDITORIA DE COMPILADOR** -- Os arquivos com componentes alucinados (`Router`, `Component`, `Spacer`) foram expurgados no commit `5d58ca9150` para garantir compilação 100% real em `--target=js`. Atualmente contém `frontend/main.kf` e `frontend/core/theme.kf`, prontos para a reconstrução modular das 11 telas no Execution Plan do MVP 1.
- Design System (MVP 1 Fechado): **CONCLUÍDO** -- `DESIGN_SYSTEM.md` atualizado com a tríade oficial de artefatos do Claude Design:
  - **Design System:** `https://claude.ai/artifact/JVjueTmHeJsnHLsow3LDVb`
  - **Desktop:** `https://claude.ai/artifact/64FYjX5UiveVxTtRGYurQP`
  - **Mobile:** `https://claude.ai/artifact/8b3jFV4BrGj4YkDQAwDvDF`
- Frontend legado (`frontend-voice`, Next.js): **REMOVIDO** -- expurgado por vulnerabilidades de segurança (commits `551eec4e`, `af6568eb`).
- Consulte `docs/KOF_REFERENCE.md`, `docs/KOF_WEB_REFERENCE.md`, `docs/LLM_KOF_UI_GUIDELINES.md` e `docs/kof4j/` antes de escrever qualquer código `.kf`.

## O que está concluído

### Backend
- [x] Auth (login/register com JWT, roles)
- [x] CRUD de transações
- [x] CRUD de envelopes
- [x] Salary (renda fixa) e onboarding com sugestão automática de modelo de orçamento
- [x] Onboarding com campo de valor da dívida (`debtAmount`) para modelagem personalizada
- [x] Renda variável (freela, shows, mentorias) direcionada para reserva de emergência
- [x] Tools de IA: getDailyPulse, getBalance, suggestModelChange
- [x] Prompt anti-alucinação com grounding de data no system prompt
- [x] Chat persistido no banco de dados (continuidade entre sessões)
- [x] Tier enforcement FREE/PREMIUM

### BFF (KOF)
- [x] Health check
- [x] Rotas públicas
- [x] Middleware JWT
- [x] Rotas protegidas
- [x] Rota de tier-status

### Frontend KOF (kof.ui) -- Monolito Modular (`docs/MVP1_EXECUTION_PLAN.md`)
- [x] Baseline limpa validada em `--target=js` (`frontend/main.kf` e `frontend/core/theme.kf` pós-expurgo de `Router`/`Component`/`Spacer` no commit `5d58ca9150`)
- [x] Especificação SDD e Execution Plan do MVP 1 (`.specs/features/mvp1-koflith-attack/{spec.md,design.md,tasks.md}` e `docs/MVP1_EXECUTION_PLAN.md`)
- [x] **Lote 1 (`T1–T5`, Issue #38)**: Tokens `theme.kf`, estado `app_state.kf`, cliente HTTP `api_client.kf`, `brand_header.kf` + `nav_bar.kf`, dispatcher `core/navigation.kf` e `main.kf`
- [ ] **Lote 2 (`T5–T9`)**: Componentes (`cards.kf`, `visual_widgets.kf`), Auth (`auth_screens.kf` — Telas 1–3) e Onboarding Adaptativo (`onboarding_steps_screens.kf` + `onboarding_result_screen.kf` — Telas 4–7, Issues #11 e #33)
- [ ] **Lote 3 (`T10–T15`)**: Dashboard (`dashboard_screen.kf` — Tela 8, Issue #32), Chat Coach (`chat_screen.kf` — Tela 9, Issue #34), Caixinhas & Push Toast (`envelopes_screen.kf` — Telas 10–11), Shell Dual Mobile/Desktop (`main.kf`) e fix `ASM COMPUTE_FRAMES` (Issue #41)
  - Batch 3, F2 (feito): Tela 10 Organiza AI (`screens/chat_screen.kf` + `core/chat_api.kf`): histórico, contador do plano, "digitando", erros 402/503; anexo e voz desativados ("Em breve"). Issue #34. As decisões 5 e 6 foram aprovadas, mas estão bloqueadas upstream no Kof 0.6.7, que não lê arquivo nem microfone no alvo js (ver [docs/ISSUES.md](ISSUES.md), "Pendente: anexo e voz").

### Design System
- [x] Paleta de cores (base, accent, texto, estado, categoria)
- [x] Tipografia (Manrope, pesos 400/600, 5 estilos)
- [x] Marca (logomark com 3 ondas, variante mono)
- [x] Componentes (botões, inputs, cards, barras de progresso, nav bar, bolhas de chat, choice cards, gráfico de pizza, dots, notificação push)
- [x] Layout (grid 8px, estrutura mobile 360×640)
- [x] Especificação de 11 telas (boas-vindas, login, cadastro, onboarding salário, tipo de renda, dívidas, valor da dívida, resultado, dashboard, chat, caixinhas, notificação)
- [x] Mapeamento de componentes para KOF (`kof.ui`)

## 📍 Roadmap — Arquitetura Monolítica Modular em KOF

- [x] **Etapa 0**: Estabelecer base de conhecimento (DESIGN_SYSTEM.md, KOF_REFERENCE.md)
- [x] **Etapa 1**: Estrutura de Pastas (core/, models/, components/, screens/)
- [x] **Etapa 2**: DTOs e Modelos Base
- [x] **Etapa 3**: Design System base em componentes reutilizáveis
- [x] **Etapa 4**: Core (Theme, Router, HTTP Client, Service Locator)
- [x] **Etapa 5**: Telas Core (Welcome, Autenticação)
- [x] **Etapa 6**: Telas Onboarding (Salary, Income, Debt, Debt Amount, Result)
- [x] **Etapa 7**: Telas Principais (Dashboard, Chat, Envelopes)
- [x] **Etapa 8**: Auditoria de Sintaxe KOF e Resolução de Erros de CI
- [x] **Etapa 9**: Transição KofLith — Unificação de Domínio e Gateway HTTP, Geração de Bytecode JVM Nativo e Validação de Runtime na porta 3000
- [x] **Etapa 10**: Validação de Paridade Diferencial KOF vs. Java Legado — Suíte formal de 5 testes de paridade (`tests/parity_test.kf` e `scripts/run_parity_tests.ps1`) com 100% de aprovação comprovando equivalência aritmética e de regras cognitivas.
- [x] **Etapa 11**: Homologação E2E Completa do Monólito KofLith e Dedução de Envelopes (Issues #24 e #36) — Suíte de 9 testes ponta a ponta (`scripts/test_e2e_flow.ps1`) com 100% de aprovação GREEN na porta 3000 cobrindo Auth JWT, Onboarding 50/30/20, Envelopes, Transações vinculadas com dedução automática, Pulso Diário e AI Coach.
- [x] **Etapa 12**: Arquivamento do Legado Java (Issue #37) — `src/main/java` e `src/main/resources` movidos para `archive/legacy-backend-java/`, tag histórica `legacy/java-spring-boot` criada. Organiza IA agora é um monólito puro KOF sobre a JVM. Validação completa de bytecode segue bloqueada por bug de compilador rastreado na Issue #41.

## Documentação
- [x] Todos os arquivos `.md` atualizados (README, CLAUDE.md, CONTRIBUTING.md, DATA_MODEL.md, ARCHITECTURE_DECISIONS.md, PROJECT_STATUS.md, DESIGN_SYSTEM.md)

## O que está pendente (Features para Contribuidores)
  
  ### Frontend KOF (Integração API)
  - [x] **Integração de Login/Sessão**: Ligar a tela de Login ao endpoint BFF (`/auth`), armazenar o Token no estado global (`SessionState`) e aplicar em todas as requisições subsequentes.
  - [x] **Integração do Dashboard** (Batch 3, F1: `GET /api/dashboard`, donut em Canvas 2D): Conectar os limites dos envelopes (Buckets) resgatados da API de orçamento aos widgets do KOF (atualizando barras de progresso e gráfico de pizza dinamicamente).
  - [ ] **Fluxo Onboarding -> SuggestModel**: Integrar a captura das perguntas (salário, renda variável, dívidas) e submeter ao `/api/users/me/onboarding`, aplicando o modelo de orçamento sugerido pela IA ao state local.
  - [ ] **Motor de Ação do Chat**: Integrar o input de texto/voz do `ChatScreen` com a rota recém-movida `/api/coach` (ou `/transactions`), renderizando o fluxo de bolhas com base na resposta de persistência do backend.
  
  ### Melhorias futuras
  - [ ] Flyway (substituir Hibernate `ddl-auto=update` por migrations versionadas)
  - [ ] Target Android (APK) usando a compilação cruzada do KOF
  - [ ] Screenshots da aplicação no README - Issue #16
  
  ## Issues ativas no GitHub
  - #11: `feat(frontend): tela de seleção/troca de modelo de orçamento`
  - #16: `Sugiro add print(s) da aplicação no README`
  - #24: `feat(backend): Adicionar envelope_id na TransactionEntity e atualizar IA Tool`
  - #25: `docs: Atualizar spec do MVP 1 por estar obsoleto`
  - #26: `pesquisa: CI pipeline para medir tempo de compilação do KOF`
  - #27: `pesquisa: Benchmarks automatizados de alocação de memória KofJS vs JVM`
  - #31: `docs: Iniciar Artigo 1 - Mapeamento Sistemático da Literatura (MSL)`
  - #32: `feat(frontend): Integrar Dashboard com API de Envelopes/Buckets`
  - #33: `feat(frontend): Integrar fluxo de Onboarding com SuggestModel`
  - #34: `feat(frontend): Integrar Motor de Ação do Chat`
  - #35: `chore(kof4j): isolar RawView e submeter PR em conformidade com CONTRIBUTING.md do KofLang`
  - #36: `test(e2e): homologação do fluxo completo do usuário no monólito KofLith (porta 3000)`
  - #37: `refactor(arch): arquivar legado Java (src/main/java) após homologação E2E do KofLith` -- **fechada**
  - #38: `feat(frontend): integrar componentes e telas kof.ui com o novo widget RawView (Kof4j #451)`
  - #39: `ci(benchmarks): pipeline de execucao e coleta de metricas de memoria JVM vs KofJS`
  - #40: `docs(readme): gerar capturas de tela das 11 telas do Design System para o README`
  - #41: `bug(kof4j): ASM COMPUTE_FRAMES crasha ao construir record com Double antes de String? nulo`

## Decisões tomadas
- Frontend + BFF em KOF (kof.ui / kof.web)
- Backend migrado de Java/Spring Boot para monólito KOF (`backend/*.kf`); Java preservado na tag `legacy/java-spring-boot` (Issue #37)
- 6 modelos de orçamento adaptativos, selecionados automaticamente no onboarding
- Monetização: freemium (R$9,90/mês premium)
- Dashboard é a interface principal; entrada por voz é opcional
- Chat persistido no banco de dados, para continuidade do coach entre sessões
- Tipografia refinada: pesos 500 para títulos/subtítulos/choice cards e 600 para valores monetários (alinhamento visual mais fino)
- Design system fechado com passe de responsividade mobile/desktop, alinhamento entre telas e catálogo de modelos de notificação (ver Changelog em `DESIGN_SYSTEM.md`)

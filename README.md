# Organiza AI

**O app de finanças que conversa com você, entende sua renda e mostra quanto dá para gastar hoje e terminar o mês no verde.**

O Organiza AI ajuda a organizar os gastos a partir da renda de cada pessoa, seja ela fixa ou variável. Você registra gastos conversando, envia faturas para leitura e acompanha tudo em um dashboard. Backend e interface são escritos em [KOF](https://github.com/KofLang/Kof4j).

**Status:** MVP 1 em homologação · **Produção:** <https://organiza-ai-5qzv.onrender.com> · **Licença:** MIT

## Sumário

- [O que o app faz](#o-que-o-app-faz)
- [Stack](#stack)
- [Arquitetura](#arquitetura)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Rodar local](#rodar-local)
- [Testes e validação](#testes-e-validação)
- [Estado do MVP 1](#estado-do-mvp-1)
- [Pesquisa](#pesquisa)
- [Documentação](#documentação)
- [Como contribuir](#como-contribuir)
- [Atualizações recentes](#atualizações-recentes)
- [Créditos](#créditos)
- [Licença](#licença)

## O que o app faz

- **Pulso diário:** calcula quanto você pode gastar hoje com base na renda, nos gastos e nos dias que faltam no mês.
- **Modelos de orçamento:** sugere Anti-Dívida, 70/20/10, 80/20, Kakeibo ou 50/30/20. Você pode trocar quando quiser.
- **Renda fixa e variável:** separa entradas extras, como freelas, e as direciona para a reserva de emergência.
- **Coach por chat:** registra gastos e responde com base nos dados da sua conta, consultados por ferramentas.
- **Leitura de faturas:** identifica as transações e mostra uma prévia. Nada é gravado sem a sua confirmação.
- **Privacidade:** censura dados sensíveis das faturas, como CPF, cartão e telefone, antes de gravar.
- **Caixinhas:** você cria categorias com o nome que quiser e acompanha o limite de cada uma.

### Planos previstos

| Plano | Preço | Inclui |
|---|---|---|
| Gratuito | R$ 0 | Chat com IA (30 mensagens por mês), pulso diário e 3 caixinhas |
| Premium | R$ 9,90/mês | Chat e caixinhas ilimitados, voz, insights semanais e simulador |

## Stack

| Camada | Tecnologia |
|---|---|
| Backend | KOF (`kof.web`) sobre a JVM |
| Frontend | KOF (`kof.ui`) compilado para JavaScript |
| Ponte do navegador | `frontend/assets/voice_bridge.js`, só para voz e anexos |
| Banco de dados | TiDB Cloud em produção; H2 em arquivo no desenvolvimento |
| IA | OpenAI `gpt-4o-mini`; sem chave configurada, o chat usa respostas determinísticas |
| Hospedagem | Aplicação no Render e banco no TiDB Cloud |
| Compilador | Kof 0.8.1, fixado em [`KOF_VERSION`](KOF_VERSION) |

## Arquitetura

O projeto é um monólito modular, no padrão que chamamos de **KofLith**: uma única aplicação para implantar, com módulos separados por responsabilidade.

```
Navegador (kof.ui)
      │  HTTP + JWT
      ▼
backend/main.kf ── rotas e entrega da interface
      ├── auth.kf                      autenticação
      ├── services.kf · overview.kf    regras de negócio e visões
      ├── coach.kf · coach_llm.kf      pulso, orçamento e chat
      ├── invoice.kf · privacy.kf      leitura de faturas e censura
      ├── outbound.kf · email.kf       chamadas externas e e-mail
      └── store.kf                     banco de dados
```

O primeiro backend, em Java e Spring Boot, foi substituído. O código dele continua disponível na tag [`legacy/java-spring-boot`](https://github.com/luizaleblanc/organiza-ai/tree/legacy/java-spring-boot).

## Estrutura do repositório

| Pasta | Conteúdo |
|---|---|
| `backend/` | API, regras de negócio e persistência |
| `frontend/` | Telas, componentes, núcleo da interface e assets |
| `agents/` | Catálogo de agentes usado pelo coach |
| `scripts/` | QA, testes de integração e benchmarks |
| `tests/` | Teste de paridade com as regras do backend antigo |
| `docs/` | Documentação técnica e de produto |
| `.specs/` | Especificações das funcionalidades |

## Rodar local

O caminho mais simples é o ambiente de QA, que usa banco H2 e dados sintéticos e não acessa a produção. No PowerShell:

```powershell
$env:KOF_QA_PASSWORD = "<senha de QA definida para esta execução>"
.\scripts\qa.ps1 -Rebuild
```

O script mostra o endereço e cria duas contas de demonstração:

| Conta | Senha |
|---|---|
| `qa@organiza.local` | Valor de `KOF_QA_PASSWORD` no servidor de QA |
| `qa-novo@organiza.local` | Valor de `KOF_QA_PASSWORD` no servidor de QA |

Use `-Reset` para recriar os dados e `-Stop` para encerrar. O modo de QA é recusado quando `KOF_ENV=production`.

Para compilar só a interface, copie também os assets, porque o `kof build` não faz isso:

```powershell
kof build frontend --target js --output <saida>\web
Copy-Item -Recurse -Force frontend\assets <saida>\web\assets
$env:KOF_WEB_OUT = "<saida>\web"
```

As variáveis de ambiente estão em [`.env.example`](.env.example). A subida do backend e a configuração de produção estão em [`docs/DEPLOY.md`](docs/DEPLOY.md).

## Testes e validação

| Comando | O que verifica |
|---|---|
| `kof check backend` | Tipos do backend |
| `kof build frontend --target js` | Compilação da interface |
| `scripts/test_e2e_flow.ps1` | Fluxo principal da API |
| `scripts/test_restart.ps1` | Persistência depois de reiniciar |
| `scripts/test_gate5_finance_import.ps1` | Importação de faturas |
| `kof run scripts/test_viewport_bundles.kf` | Raiz e arquivos da interface no celular e no computador, com o servidor no ar |

Alguns scripts exigem um build prévio ou parâmetros. Os resultados mais recentes e as falhas conhecidas estão em [`docs/PROJECT_STATUS.md`](docs/PROJECT_STATUS.md).

## Estado do MVP 1

| Etapa | Status |
|---|---|
| Fundação, autenticação e onboarding | Concluída |
| Dashboard | Concluída |
| Chat, caixinhas e notificações | Concluída |
| Leitura de faturas integrada ao chat | Concluída |
| Persistência em MySQL | Em produção desde 12/10/2026 |
| Homologação completa e benchmarks | Parcial |
| Kakeibo agendado | Pendente |

**Limites conhecidos**

- O Open Finance é apenas demonstrativo e não se conecta a bancos.
- A imagem Docker ainda não inclui `agents/*.md`. Em produção, o coach usa as descrições curtas embutidas no código.
- Leitores de tela não anunciam o indicador de resposta do chat, por uma limitação do `kof.ui`.

## Pesquisa

O projeto também é um laboratório de pesquisa, com pesquisadores da UFPA, em duas frentes:

- **Linguagem KOF:** estuda produtividade, desempenho e experiência de desenvolvimento em um projeto real. Metodologia e resultados parciais em [`docs/BENCHMARKS.md`](docs/BENCHMARKS.md).
- **Padrões enganosos em apps de finanças:** analisa críticas públicas de usuários nas lojas de aplicativos. O código, em Python, fica em [scrapping-organiza](https://github.com/luizaleblanc/scrapping-organiza) e não faz parte do app.

Afirmações sobre desempenho ou qualidade sem medição publicada devem ser lidas como hipóteses, não como resultados.

## Documentação

| Assunto | Documento |
|---|---|
| Estado e próximos passos | [`PROJECT_STATUS.md`](docs/PROJECT_STATUS.md) |
| Contratos da API e testes | [`MVP1_HOMOLOGACAO.md`](docs/MVP1_HOMOLOGACAO.md) |
| Decisões | [`DECISIONS.md`](docs/DECISIONS.md) |
| Modelo de dados | [`DATA_MODEL.md`](docs/DATA_MODEL.md) |
| Design System | [`DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) · [`FORM_WIDGETS.md`](docs/FORM_WIDGETS.md) |
| Importação de faturas | [`IMPLEMENTATION_GUIDE.md`](docs/finance-import/IMPLEMENTATION_GUIDE.md) |
| Comportamento do coach | [`AI_FINANCIAL_COACH_GUIDELINE.md`](docs/AI_FINANCIAL_COACH_GUIDELINE.md) |
| Referência de KOF | [`KOF_REFERENCE.md`](docs/KOF_REFERENCE.md) · [`LLM_KOF_UI_GUIDELINES.md`](docs/LLM_KOF_UI_GUIDELINES.md) |

Protótipos: [Design System](https://claude.ai/artifact/JVjueTmHeJsnHLsow3LDVb) · [Desktop](https://claude.ai/artifact/64FYjX5UiveVxTtRGYurQP) · [Mobile](https://claude.ai/artifact/8b3jFV4BrGj4YkDQAwDvDF)

## Como contribuir

Comece pelo [guia de contribuição](docs/CONTRIBUTING.md) e pelas [issues abertas](https://github.com/luizaleblanc/organiza-ai/issues). Todos os participantes seguem o [Código de Conduta](docs/CODE_OF_CONDUCT.md).

Você pode usar ferramentas de IA, com estas regras:

- Commits, pushes, merges e deploys são decisões de pessoas, nunca de agentes.
- Quem envia o código é responsável por revisá-lo e testá-lo.
- Antes de gerar código `.kf`, o agente deve ler a pasta `training/` do [Kof4j](https://github.com/KofLang/Kof4j) e as [diretrizes do projeto](docs/LLM_KOF_UI_GUIDELINES.md).
- Segredos, configurações locais de IA, builds e arquivos temporários não entram no repositório.

## Atualizações recentes

**20/12/2026: limpeza do repositório**

- Removidos `bff/`, que o app não usava mais, e `archive/`, com o backend antigo. O conteúdo continua na tag `legacy/java-spring-boot`.
- Scripts, templates e documentação ajustados à estrutura atual.
- `.gitignore` sem regras duplicadas ou herdadas do projeto Java.
- Kof atualizado do 0.6.6 para o 0.8.1.
- README resumido e documentação reduzida ao que está em uso. As versões antigas continuam no histórico do Git.

**13/12/2026: mais KOF no chat**

- A ponte JavaScript ficou só com voz e anexos.
- A confirmação de faturas passou a ser feita só pelo backend.
- A raiz do site voltou a abrir o app em produção.

## Créditos

O catálogo de agentes e a orquestração do coach foram inspirados nestes projetos, todos sob licença MIT:

- [wshobson/agents](https://github.com/wshobson/agents): formato do catálogo em Markdown.
- [VoltAgent/awesome-claude-code-subagents](https://github.com/VoltAgent/awesome-claude-code-subagents): padrão do agente organizador.
- [KofLang/kof-agent](https://github.com/KofLang/kof-agent): programação orientada à intenção e migração para KOF.

## Licença

MIT. Veja [LICENSE](LICENSE).

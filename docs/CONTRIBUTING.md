# Guia de contribuição

Obrigado pelo interesse em contribuir. Este guia mostra como preparar o ambiente, validar uma mudança e abrir um PR.

## 1. Escolha uma tarefa

Veja as [issues abertas](https://github.com/luizaleblanc/organiza-ai/issues). As marcadas como `good first issue` são boas para começar. Comente na issue antes de iniciar, para evitar trabalho repetido.

Para uma ideia nova, abra uma issue explicando o problema antes de escrever o código.

## 2. Prepare o ambiente

Você precisa de:

- Git;
- o Kof na versão indicada em [`KOF_VERSION`](../KOF_VERSION), baixado dos [releases oficiais](https://github.com/KofLang/Kof4j/releases). O pacote já inclui o Java;
- Windows com PowerShell para rodar os scripts de teste.

Coloque a pasta `bin` do Kof no `PATH` e confira a versão:

```powershell
git clone https://github.com/luizaleblanc/organiza-ai.git
cd organiza-ai
kof version
```

Para abrir o app com banco local e dados de demonstração:

```powershell
.\scripts\qa.ps1 -Rebuild
```

## 3. Conheça o código

| Pasta | O que fica nela |
|---|---|
| `backend/` | Rotas, regras de negócio, coach, faturas e banco |
| `frontend/core/` | Estado, navegação, tema e chamadas à API |
| `frontend/components/` | Componentes reutilizáveis |
| `frontend/screens/` | Telas |
| `agents/` | Catálogo de agentes usado pelo coach |

Regras principais:

- O código do app é escrito em KOF. A exceção é `frontend/assets/voice_bridge.js`, usado para voz e anexos.
- Siga o padrão dos arquivos vizinhos: `snake_case.kf` para arquivos, `PascalCase` para classes e `camelCase` para funções.
- O banco guarda valores em centavos. A API usa reais.
- Toda consulta é filtrada pelo usuário do token e usa parâmetros, nunca SQL montado com texto.
- Use `passwords.hash()` e `passwords.verify()` para senhas. Nunca registre segredos em logs.
- Mudanças em faturas ou no coach seguem o [guia de importação](finance-import/IMPLEMENTATION_GUIDE.md).
- Textos para o usuário são simples, acolhedores e sem julgamento.

## 4. Valide a mudança

```powershell
kof check backend
kof build backend --target jvm
kof build frontend --target js --output <pasta-fora-do-repositorio>
```

Rode também os testes de `scripts/` ligados à sua mudança. Os parâmetros estão no início de cada arquivo. Alguns testes têm falhas conhecidas, listadas em [`PROJECT_STATUS.md`](PROJECT_STATUS.md): compare o resultado com o da `main`.

## 5. Abra o PR

1. Crie uma branch a partir da `main`, como `fix/nome-curto` ou `feat/nome-curto`.
2. Faça commits pequenos, com mensagens como `fix(backend): corrige o limite da caixinha`.
3. Abra o PR para a `main` e cite a issue relacionada.
4. Explique o que mudou, como testou e o que ficou sem testar.

O PR precisa passar no CI e ser aprovado pela mantenedora. Não inclua builds, segredos nem configurações locais.

## Uso de IA

Você pode usar ferramentas de IA, mas responde pelo código enviado. Commits, pushes, merges e deploys são feitos por pessoas.

Modelos costumam inventar sintaxe de KOF. Antes de gerar código, forneça a pasta [`training/`](https://github.com/KofLang/Kof4j/tree/main/training) do compilador e as [diretrizes do projeto](LLM_KOF_UI_GUIDELINES.md). Depois, valide com o compilador.

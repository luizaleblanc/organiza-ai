# Estado do projeto

> Atualizado em 29/12/2026. Tarefas em aberto ficam nas [issues do GitHub](https://github.com/luizaleblanc/organiza-ai/issues).

## Resumo

O MVP 1 está em homologação e em produção em <https://organiza-ai-5qzv.onrender.com>. Backend e interface são escritos em KOF, na versão fixada em [`KOF_VERSION`](../KOF_VERSION).

| Área | Estado |
|---|---|
| Autenticação, recuperação de senha e onboarding | Concluída |
| Dashboard, caixinhas, notificações e configurações | Concluída |
| Chat, voz pelo navegador e leitura de faturas | Concluída |
| Persistência em TiDB Cloud | Configuração atual; testes desta rodada em TiDB 8.5.2 local, sem teste declarado na nuvem |
| Homologação completa e benchmarks | Parcial ([#39](https://github.com/luizaleblanc/organiza-ai/issues/39)) |
| Capturas de tela no README | Pendente ([#40](https://github.com/luizaleblanc/organiza-ai/issues/40)) |
| Kakeibo agendado | Pendente |

## Troca para o Kof 0.8.1

Em 20/12/2026, os mesmos testes rodaram no Windows com o Kof 0.6.6 e o 0.8.1, usando bancos H2 separados:

| Teste | 0.6.6 | 0.8.1 |
|---|---|---|
| `kof check backend`, build do backend e do frontend | Passou | Passou |
| `test_e2e_flow.ps1` | 119 de 130 | 119 de 130 |
| `test_restart.ps1` | 23 de 28 | 24 de 28 |
| `test_integrations_mock.ps1` | 14 de 21 | 14 de 21 |
| `test_outbound_tls.ps1` | 7 de 7 | 7 de 7 |
| `test_gate5_finance_import.ps1` | 27 de 30 | 27 de 30 |
| `tests/parity_test.kf` | 4 de 4 | 4 de 4 |

Toda falha vista no 0.8.1 também ocorre no 0.6.6. A imagem Docker com o 0.8.1 foi compilada e respondeu na raiz, em `/health` e nos arquivos da interface, para computador e celular. No MySQL 8.4 local, `test_restart.ps1` com o 0.8.1 também deu 24 de 28, e os dados continuaram íntegros depois de cada reinício.

## Pendências técnicas

- **Testes desatualizados.** Vários casos esperam comportamentos antigos, como a categoria `FOOD` em vez de "Alimentação" e link em vez de código na recuperação de senha. Cada falha precisa ser classificada como teste antigo ou defeito.
- **Catálogo do coach.** A imagem Docker não inclui `agents/*.md`. Em produção, valem as descrições curtas embutidas em `backend/coach.kf`.
- **Paridade.** `tests/parity_test.kf` testa um espelho das regras, não os módulos de `backend/`.
- **Contornos do compilador.** Os comentários do código citam limites medidos no Kof 0.6.6. Falta verificar quais ainda são necessários no 0.8.1.

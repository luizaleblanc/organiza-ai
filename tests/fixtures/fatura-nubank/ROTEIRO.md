# Fatura no formato do Nubank: respostas certas

Fatura **sintética** (nenhum dado real), gerada em Kof por `tests/geradores/faturas/Nubank.kf` → `fatura-nubank-jan2026.pdf`.
Para gerar de novo, na raiz do repositório: `kof run tests/geradores/gerar_fixtures.kf`.
Imita o PDF do Nubank: capa, simulações, resumo com limites e a seção TRANSAÇÕES, com o texto em células soltas.
Os testes automáticos estão em `tests/faturas_test.kf` (casos NU) e `scripts/test_gate5_finance_import.ps1` ("Nubank PDF").

Fatura de **janeiro de 2026** (vence em 10/01/2026), período de 03/12/2025 a 03/01/2026.

| Data | Lançamento | Valor | Conta como gasto? |
|---|---|---|---|
| 05/12/2025 | Supermercado Exemplo | 210,40 | sim |
| 08/12/2025 | Loja Ficticia - Parcela 2/5 | 89,90 | sim, só a parcela |
| 12/12/2025 | Farmacia Modelo | 45,30 | sim |
| 15/12/2025 | Netflix.Com | 44,90 | sim |
| 20/12/2025 | Loja Virtual Teste | 60,00 | sim |
| 22/12/2025 | Estorno de Loja Virtual Teste | -60,00 | crédito (anula a compra) |
| 28/12/2025 | Servico Exterior | 55,00 | sim |
| 28/12/2025 | IOF de Servico Exterior | 1,93 | sim, tarifa |
| 02/01/2026 | Restaurante Exemplo | 72,15 | sim |
| 10/12/2025 | Pagamento recebido | -430,25 | **não** (fatura anterior) |
| 10/12/2025 | Pessoa Ficticia - Parcela 1/3 | 36,50 | sim, só a parcela |
| | **Total** | **556,08** | |

Não podem aparecer: limites, pagamento mínimo, simulação de parcelamento, fatura anterior e saldo restante de R$ 0,01.

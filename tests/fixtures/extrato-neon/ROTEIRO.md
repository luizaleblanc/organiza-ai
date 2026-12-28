# Extrato no formato do Neon: respostas certas

Extrato **sintético** (nenhum dado real), gerado em Kof por `tests/geradores/faturas/Neon.kf` → `extrato-neon-nov2026.pdf`.
Para gerar de novo, na raiz do repositório: `kof run tests/geradores/gerar_fixtures.kf`.
Período parcial de 01 a 14/11/2026, 48 linhas em 3 páginas (20 + 20 + 8). Cada linha sai em seis células: data, hora,
descrição, valor, saldo e observação. O teste automático está em `tests/faturas_test.kf` (casos NE).

| Grupo | Linhas | Valor (R$) | Conta como gasto? |
|---|---|---|---|
| Pix recebidos de empresas (possível rendimento) | 3 | 2.740,00 | não, é entrada |
| Outros Pix recebidos | 6 | 1.735,00 | não, é entrada |
| Pix a estabelecimentos, no débito | 8 | 313,64 | sim |
| Pix pessoais, no débito | 3 | 1.214,16 | candidato: pede revisão |
| Pix via cartão | 7 | 209,60 | sim |
| Crédito para Pix via cartão (contrapartida) | 7 | 209,60 | **não** (dupla contagem) |
| Pagamento de fatura | 5 | 841,70 | não |
| Pagamento Viracrédito | 1 | 1.924,29 | não, movimentação interna |
| Aplicação Viracrédito | 5 | 2.890,00 | não, movimentação interna |
| Resgate Viracrédito | 2 | 2.524,29 | não, movimentação interna |
| Cashback da mensalidade | 1 | 0,00 | não |

Candidatos a gasto: 18 linhas, **R$ 1.737,40** (313,64 + 1.214,16 + 209,60).
Os dois Pix de R$ 600,00 para a mesma pessoa, em 02/11 e 08/11, são dois gastos: não é linha repetida.
O extrato não tem vencimento.

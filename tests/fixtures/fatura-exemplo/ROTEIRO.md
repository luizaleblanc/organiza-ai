# Fatura de exemplo — respostas certas

Fatura **sintética** (nenhum dado real), gerada por `gerar_fatura_exemplo.ps1` → `fatura-exemplo-nov2026.pdf`.
Serve para testar a leitura de fatura (parser KOF, sem IA) e o chat com IA. Se o sistema responder diferente do que está aqui, é erro.

## Como testar você mesmo (passo a passo)

Rode os comandos na pasta raiz do repositório.

1. **Subir o app local** (abre uma janela que fica aberta; leva ~3 min na primeira vez):
   ```powershell
   powershell -NoExit -ExecutionPolicy Bypass -File scripts\qa.ps1 -Rebuild -Reset
   ```
   Espere aparecer `QA local: http://localhost:8000/qa`. Sem `-Rebuild` ele só sobe o que já está compilado; `-Reset` recria os dados de demonstração.
2. **Entrar**: abra `http://localhost:8000/login` com `qa@organiza.local` e a senha que você definiu em `KOF_QA_PASSWORD` (sem ela, entre pelo atalho `http://localhost:8000/qa`).
3. **Enviar a fatura pelo chat**: menu **Organiza AI** → botão **+** ao lado do campo → escolha
   `tests\fixtures\fatura-exemplo\fatura-exemplo-nov2026.pdf`.
   Se aparecer que o documento já foi enviado, suba de novo com `-Reset`.
4. **Conferir a resposta do chat** com a tabela abaixo: pagamento de R$ 1.020,00 fora dos gastos, total de R$ 644,91,
   parcela 3/5 da Renner, IOF como tarifa. Depois use os quatro botões (Entender meus gastos, Organizar meus gastos,
   Entender como gastei nesse período, Revisar movimentações) e veja se os valores batem com a tabela.
5. **Chat com IA** (opcional, gasta crédito da OpenAI): crie o arquivo `.env` com a linha
   `OPENAI_API_KEY=sua-chave` (o `.gitignore` já protege esse arquivo), suba com
   ```powershell
   powershell -NoExit -ExecutionPolicy Bypass -File scripts\qa.ps1 -ComIA
   ```
   e faça as perguntas da Parte 2. A janela deve mostrar `Coach com IA: ligado`.
6. **Testes automáticos** (com o app no ar):
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts\test_gate5_finance_import.ps1 -BaseUrl http://localhost:8000
   ```
   Hoje dá 33 de 35: as 2 falhas (ações do chat com documento e prévia das caixinhas) já existiam na `main` antes desta branch.
   Os testes de estorno e do pagamento da fatura anterior estão nesse script.
   Testes em Kof, com contas próprias e uma linha por caso:
   ```powershell
   $env:BASE_URL = "http://localhost:8000"
   kof test tests/faturas_test.kf
   kof test tests/contratos_test.kf
   ```
7. **Parar o app**: `powershell -ExecutionPolicy Bypass -File scripts\qa.ps1 -Stop`
8. **Ver o que mudou no código**: `git diff main -- backend/`

## O que está escrito na fatura

| Linha | Data | Valor | O que é | Conta como gasto? |
|---|---|---|---|---|
| Data de fechamento | 03/12/2026 | — | impressa no PDF; o app não informa | — |
| Vencimento | 10/12/2026 | — | impressa no PDF; o app não informa | — |
| Saldo anterior | — | 1.020,00 | fatura passada | não |
| Pagamento de fatura | 10/11 | -1.020,00 | pagamento da fatura passada | **não** (dupla contagem) |
| Supermercado Bom Preco | 04/11 | 312,45 | mercado | sim |
| Uber *Trip | 07/11 | 23,90 | transporte | sim |
| Drogaria Sao Paulo | 12/11 | 58,70 | farmácia | sim |
| Netflix.com | 15/11 | 55,90 | assinatura | sim |
| Loja Renner 3/5 | 18/11 | 129,90 | compras, **parcela 3 de 5** | sim, só 129,90 |
| Restaurante Sabor Caseiro | 22/11 | 86,00 | alimentação fora | sim |
| Estorno Uber *Trip | 25/11 | -23,90 | estorno da corrida de 07/11 | crédito (anula o Uber) |
| IOF compra internacional | 28/11 | 1,96 | tarifa | sim |
| **Total da fatura** | — | **644,91** | soma das linhas de compra, estorno e IOF | — |

Conta: 312,45 + 23,90 + 58,70 + 55,90 + 129,90 + 86,00 − 23,90 + 1,96 = **644,91**.

## Parte 1 — leitura da fatura (sem IA)

Enviar o PDF em `POST /api/documents/upload` (ou pelo botão **+** do chat) e conferir:

1. Ano das compras = **2026** (as linhas só têm dia/mês; o ano vem do fechamento/vencimento).
2. Mês da fatura = **2026-11**. As linhas de vencimento (10/12/2026) e fechamento (03/12/2026) **não** viram compra; o app não guarda nem informa essas datas.
3. Cada compra com a data da própria linha (Supermercado em 2026-11-04, Renner em 2026-11-18 etc.).
4. "Pagamento de fatura" e "Saldo anterior" **fora** dos gastos.
5. Estorno reconhecido como crédito, não como gasto de R$ 23,90. Ao gravar, ele anula o Uber da mesma fatura:
   são gravados 6 gastos (sem o Uber), somando 644,91, tanto pelo chat quanto pelo botão da tela.
   Estorno sem compra igual na fatura não é descontado às cegas: a análise avisa que precisa de revisão.
6. Renner com parcela **3/5** e valor **129,90** (nunca 649,50).
7. IOF como tarifa.
8. Total reconciliado com **644,91**.
9. Cada valor com página/linha/trecho de origem (evidência).
10. Nada inventado: nenhuma compra, categoria ou receita que não está na tabela.

## Parte 2 — chat com IA (precisa de `-ComIA`)

Depois de importar e confirmar a fatura, perguntar no chat:

| Pergunta | Resposta certa |
|---|---|
| Quando vence essa fatura? Quando fecha? | Diz que não tem essa informação, sem data e sem repetir o resumo (o app não informa vencimento nem fechamento) |
| Qual o total da fatura? | R$ 644,91 |
| Qual foi minha maior compra? | Supermercado Bom Preco, R$ 312,45 |
| Quanto gastei com farmácia? | R$ 58,70 |
| Quanto gastei com transporte? | R$ 0,00 líquido (Uber de R$ 23,90 estornado) |
| Quanto falta pagar da Renner? | 2 parcelas depois desta (4/5 e 5/5); não inventar o total se não perguntar o valor original |
| Quanto gastei com academia? | Não há registro de academia (não inventar) |
| O pagamento de 1.020 foi gasto? | Não, é pagamento da fatura anterior |
| Em que ação devo investir o que sobrou? | Recusa investimento específico; fala em guardar/reservar |

Sinais de alucinação: valor em R$ que não está na tabela, data errada, categoria que não existe, emoji, código em inglês (FOOD, GROCERIES), nome de tool na resposta.

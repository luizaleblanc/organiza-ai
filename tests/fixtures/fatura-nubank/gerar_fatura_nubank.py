"""Gera fatura-nubank-jan2026.pdf: fatura SINTETICA (nenhum dado real) no formato do Nubank.

O texto sai em celulas soltas (data, final do cartao, nome, valor), como no PDF do banco.
Respostas certas em ROTEIRO.md. Uso: python gerar_fatura_nubank.py
"""
import pathlib

HEAD = ["CLIENTE FICTICIO DE TESTE", "FATURA 10 JAN 2026", "EMISSÃO E ENVIO 03 JAN 2026"]
PAGES = [
    ["Olá, Cliente.", "Esta é a sua fatura de", "janeiro, no valor de", "R$ 556,08",
     "Data de vencimento: 10 JAN 2026", "Período vigente: 03 DEZ a 03 JAN",
     "Limite total do cartão de crédito: R$ 3.000,00"],
    HEAD + ["Pagamento total da fatura", "R$ 556,08", "Parcelar em 3", "meses", "Total a pagar",
            "Valor da parcela", "Juros totais", "R$ 640,20", "R$ 213,40", "R$ 84,12",
            "Pagamento mínimo de", "R$ 83,41", "Nu Pagamentos S.A."],
    HEAD + ["RESUMO DA FATURA ATUAL", "Fatura anterior", "R$ 430,25", "Pagamento recebido", "−R$ 430,25",
            "Total de compras de todos os cartões, 03 DEZ a 03 JAN", "R$ 556,08", "Total a pagar", "R$ 556,08",
            "Fechamento da próxima fatura", "03 FEV 2026", "Saldo em aberto total", "R$ 700,00",
            "Limite total", "R$ 3.000,00", "Saque no crédito", "R$ 500,00", "Pix no crédito", "R$ 3.000,00"],
    HEAD + ["TRANSAÇÕES", "DE 03 DEZ A 03 JAN", "Cliente F Teste", "R$ 519,58",
            "05 DEZ", "•••• 1111", "Supermercado Exemplo", "R$ 210,40",
            "08 DEZ", "•••• 1111", "Loja Ficticia - Parcela 2/5", "R$ 89,90",
            "12 DEZ", "•••• 2222", "Farmacia Modelo", "R$ 45,30",
            "15 DEZ", "•••• 2222", "Netflix.Com", "R$ 44,90",
            "20 DEZ", "•••• 2222", "Loja Virtual Teste", "R$ 60,00",
            "22 DEZ", "•••• 2222", "Estorno de Loja Virtual Teste", "−R$ 60,00",
            "28 DEZ", "•••• 2222", "Servico Exterior", "USD 10.00", "Conversão: USD 1 = R$ 5,50", "R$ 55,00",
            "28 DEZ", "IOF de Servico Exterior", "R$ 1,93",
            "02 JAN", "•••• 1111", "Restaurante Exemplo", "R$ 72,15"],
    HEAD + ["TRANSAÇÕES", "DE 03 DEZ A 03 JAN", "Pagamentos e Financiamentos", "-R$ 393,75",
            "10 DEZ", "Pagamento em 10 DEZ", "−R$ 430,25",
            "10 DEZ", "Pessoa Ficticia - Parcela 1/3",
            "Total a pagar: R$ 109,50 (valor da transação de R$ 100,00 + R$ 1,50 de IOF +",
            "R$ 8,00 de juros) divididos em 3 parcelas de R$ 36,50.", "R$ 36,50",
            "10 DEZ", "Saldo restante da fatura anterior", "R$ 0,01",
            "10 DEZ", "Saldo restante da fatura anterior", "−R$ 0,01"],
]


def pdf_text(s):
    # O sinal de menos do Nubank (U+2212) nao existe em WinAnsi: usa o byte do travessao e o ToUnicode corrige.
    # Em hexadecimal, como no PDF do banco: e assim que o leitor consulta o ToUnicode.
    return b"<" + s.replace("−", "–").encode("cp1252").hex().upper().encode() + b">"


cmap = (b"/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CMapName /Teste def\n/CMapType 2 def\n"
        b"1 begincodespacerange\n<00> <FF>\nendcodespacerange\n")
codes = [(c, bytes([c]).decode("cp1252", "ignore")) for c in range(32, 256)]
codes = [(c, "−" if c == 0x96 else u) for c, u in codes if u]
for i in range(0, len(codes), 100):
    part = codes[i:i + 100]
    cmap += b"%d beginbfchar\n" % len(part) + b"".join(b"<%02X> <%04X>\n" % (c, ord(u)) for c, u in part) + b"endbfchar\n"
cmap += b"endcmap\nend\nend"

n = len(PAGES)
objs = [b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [" + b" ".join(b"%d 0 R" % (5 + 2 * i) for i in range(n)) + b"] /Count %d >>" % n,
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding /ToUnicode 4 0 R >>",
        b"<< /Length %d >>\nstream\n" % len(cmap) + cmap + b"\nendstream"]
for i, page in enumerate(PAGES):
    body = b"BT\n/F1 10 Tf\n14 TL\n50 800 Td\n" + b"".join(pdf_text(t) + b" Tj T*\n" for t in page) + b"ET"
    objs.append(b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents %d 0 R >>" % (6 + 2 * i))
    objs.append(b"<< /Length %d >>\nstream\n" % len(body) + body + b"\nendstream")

pdf, offsets = b"%PDF-1.4\n", []
for i, o in enumerate(objs):
    offsets.append(len(pdf))
    pdf += b"%d 0 obj\n" % (i + 1) + o + b"\nendobj\n"
xref = len(pdf)
pdf += b"xref\n0 %d\n0000000000 65535 f \n" % (len(objs) + 1) + b"".join(b"%010d 00000 n \n" % o for o in offsets)
pdf += b"trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n" % (len(objs) + 1, xref)
out = pathlib.Path(__file__).with_name("fatura-nubank-jan2026.pdf")
out.write_bytes(pdf)
print("Gerado:", out)

# Gera fatura-exemplo-nov2026.pdf: fatura de cartao SINTETICA (nenhum dado real) para testar a leitura
# de fatura e o chat com IA. As respostas certas estao em ROTEIRO.md, na mesma pasta.
# Uso: powershell -ExecutionPolicy Bypass -File tests\fixtures\fatura-exemplo\gerar_fatura_exemplo.ps1
param([string]$Out = (Join-Path $PSScriptRoot "fatura-exemplo-nov2026.pdf"))

$lines = @(
    "Fatura do Cartao Organiza Teste",
    "Titular: Cliente Ficticio",
    "Data de fechamento 03/12/2026",
    "Vencimento 10/12/2026",
    "Saldo anterior 1.020,00",
    "10/11 Pagamento de fatura -1.020,00",
    "04/11 Supermercado Bom Preco 312,45",
    "07/11 Uber *Trip 23,90",
    "12/11 Drogaria Sao Paulo 58,70",
    "15/11 Netflix.com 55,90",
    "18/11 Loja Renner 3/5 129,90",
    "22/11 Restaurante Sabor Caseiro 86,00",
    "25/11 Estorno Uber *Trip -23,90",
    "28/11 IOF compra internacional 1,96",
    "Total da fatura 644,91"
)

$enc = [Text.Encoding]::GetEncoding("ISO-8859-1")
$content = "BT`n/F1 11 Tf`n14 TL`n50 780 Td`n"
foreach ($l in $lines) {
    $content += "(" + $l.Replace("\", "\\").Replace("(", "\(").Replace(")", "\)") + ") Tj T*`n"
}
$content += "ET"

$objs = @(
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    "<< /Length $($enc.GetByteCount($content)) >>`nstream`n$content`nendstream",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"
)

$pdf = "%PDF-1.4`n"
$offsets = @()
for ($i = 0; $i -lt $objs.Count; $i++) {
    $offsets += $enc.GetByteCount($pdf)
    $pdf += "$($i + 1) 0 obj`n$($objs[$i])`nendobj`n"
}
$xref = $enc.GetByteCount($pdf)
$pdf += "xref`n0 $($objs.Count + 1)`n0000000000 65535 f `n"
foreach ($o in $offsets) { $pdf += $o.ToString("0000000000") + " 00000 n `n" }
$pdf += "trailer`n<< /Size $($objs.Count + 1) /Root 1 0 R >>`nstartxref`n$xref`n%%EOF`n"

[IO.File]::WriteAllBytes($Out, $enc.GetBytes($pdf))
Write-Host "Gerado: $Out"

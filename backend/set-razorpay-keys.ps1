# Asks for your Razorpay TEST keys and writes backend\secrets.properties (ignored by git).
$id = (Read-Host 'Razorpay test Key ID (starts with rzp_test_)').Trim()
if ($id -notmatch '^rzp_test_[A-Za-z0-9]+$') {
    Write-Host 'That is not a test Key ID. Nothing was changed.' -ForegroundColor Red
    return
}
$secure = Read-Host 'Razorpay Key Secret (hidden as you paste)' -AsSecureString
$secret = ([System.Net.NetworkCredential]::new('', $secure)).Password.Trim()
if ($secret -notmatch '^[A-Za-z0-9]+$') {
    Write-Host 'The secret is empty or has unexpected characters. Nothing was changed.' -ForegroundColor Red
    return
}
$lines = @(
    "nexora.razorpay.key-id=$id"
    "nexora.razorpay.key-secret=$secret"
    "nexora.razorpay.webhook-secret="
)
$path = Join-Path $PSScriptRoot 'secrets.properties'
Set-Content -LiteralPath $path -Value $lines -Encoding ascii
Write-Host "Saved to $path" -ForegroundColor Green

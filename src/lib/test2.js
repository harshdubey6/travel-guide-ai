$secret = "reviewscope_secret_123"
$payloadPath = "$env:TEMP\reviewscope-webhook.json"

@'
{"action":"opened","repository":{"id":1,"full_name":"harshdubey6/travel-guide-ai"},"installation":{"id":1},"pull_request":{"number":1,"draft":false,"user":{"type":"User"},"head":{"sha":"abc123"},"base":{"sha":"def456"},"title":"test"}}
'@ | Set-Content -Path $payloadPath -Encoding utf8NoBOM

$bytes = [System.IO.File]::ReadAllBytes($payloadPath)
$hmac = [System.Security.Cryptography.HMACSHA256]::new([Text.Encoding]::UTF8.GetBytes($secret))
$hash = $hmac.ComputeHash($bytes)
$signature = "sha256=" + (($hash | ForEach-Object { $_.ToString("x2") }) -join "")

curl.exe -i -X POST "https://wimp-eclair-thinning.ngrok-free.dev/api/webhooks/github" `
  -H "Content-Type: application/json" `
  -H "X-GitHub-Event: pull_request" `
  -H "X-GitHub-Delivery: test-delivery-001" `
  -H "X-Hub-Signature-256: $signature" `
  --data-binary "@$payloadPath"
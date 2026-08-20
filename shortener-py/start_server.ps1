$backendDir = "E:\wpd\project\30 days challenge\URL Shortener\shortener-py"
$pythonExe = Join-Path $backendDir ".venv\Scripts\python.exe"
$mainScript = Join-Path $backendDir "main.py"

Write-Host "Starting Shortly API server..."
Write-Host "Working directory: $backendDir"

 & $pythonExe $mainScript
Write-Host "Server started"
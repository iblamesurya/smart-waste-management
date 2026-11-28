$ErrorActionPreference = "Stop"

# Auto-detect JAVA_HOME if java is not on PATH
if (-not (Get-Command java -ErrorAction SilentlyContinue)) {
    $candidates = @(
        "$env:USERPROFILE\Downloads\sts-*\plugins\org.eclipse.justj.openjdk.hotspot.jre.full.*\jre",
        "$env:USERPROFILE\SpringToolSuite\sts-*\plugins\org.eclipse.justj.openjdk.hotspot.jre.full.*\jre",
        "C:\Program Files\Java\jdk*"
    )
    foreach ($pattern in $candidates) {
        $found = Get-Item $pattern -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($found) {
            $env:JAVA_HOME = $found.FullName
            $env:Path = "$env:JAVA_HOME\bin;$env:Path"
            break
        }
    }
}

$backendRoot = Join-Path $PSScriptRoot "backend"
$frontendRoot = Join-Path $PSScriptRoot "frontend"

$services = @(
    "MS-EUREKA-SERVER",
    "AUTH-SERVICE",
    "BIN-MONITORING-SERVICE",
    "COLLECTION-SERVICE",
    "ROUTE-SERVICE",
    "REPORT-SERVICE",
    "API-GATEWAY"
)

$javaPrefix = if ($env:JAVA_HOME) { "`$env:JAVA_HOME='$env:JAVA_HOME'; `$env:Path='$env:JAVA_HOME\bin;' + `$env:Path; " } else { "" }

foreach ($service in $services) {
    Write-Host "Starting $service..." -ForegroundColor Green
    $svcDir = Join-Path $backendRoot $service
    $mvnCmd = if (Get-Command mvn -ErrorAction SilentlyContinue) { "mvn" } else { ".\mvnw.cmd" }
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "${javaPrefix}Set-Location '$svcDir'; & '$mvnCmd' spring-boot:run"
    if ($service -eq "MS-EUREKA-SERVER") {
        Start-Sleep -Seconds 10
    } else {
        Start-Sleep -Seconds 2
    }
}

Write-Host "Starting Frontend (Vite)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$frontendRoot'; if (-not (Test-Path 'node_modules')) { npm install }; npm run dev"
Write-Host "All services launched! Open http://localhost:5173 in your browser." -ForegroundColor Yellow

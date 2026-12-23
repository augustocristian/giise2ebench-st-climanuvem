<#
.SYNOPSIS
    Deploys the ClimaNuvem SUT with Docker Compose. All GIISE2EBench demonstrators share this interface.

.DESCRIPTION
    Documentation: https://github.com/augustocristian/giise2ebench#deployment-of-the-suts

    up       fetch the SUT if needed, build, start and wait until it answers (default)
    down     stop the SUT and delete its data
    logs     print the logs of the SUT
    build    build the images of the SUT
    images   list the images built by "build"
    fetch    download the SUT again (only for SUTs that are not committed)

.EXAMPLE
    .\deploy.ps1
.EXAMPLE
    .\deploy.ps1 down
#>
param(
    [Parameter(Position = 0)]
    [ValidateSet("up", "down", "logs", "build", "images", "fetch")]
    [string]$Command = "up",
    [switch]$NoBuild
)

Set-Location $PSScriptRoot

# -- SUT configuration (the only block that differs between demonstrators) ----
$Project = "climanuvem-test"
$Url = "http://localhost:5173"
$ComposeArgs = @("--env-file", "testselenium-java/test.env", "-f", "sut/backend/docker-compose.yml", "-f", "sut/backend/docker-compose.dev.override.yml", "-f", "testselenium-java/docker-compose.test.override.yml")
$Services = @("db", "firebase-emulator", "backend", "frontend")
$Images = @("climanuvem-backend:test", "climanuvem-frontend:test", "climanuvem-firebase-emulator:test")
function Test-Ready {
    (Test-Url "http://localhost:8000/api/v1/ping") -and (Test-Url $Url) -and (Test-Url "http://localhost:9099")
}
# $env:WITH_OLLAMA="true" also starts the real image-analysis worker (downloads the model).
if ($env:WITH_OLLAMA -eq "true") {
    $ComposeArgs += @("-f", "testselenium-java/docker-compose.ollama-test.yml")
}
function Test-SutPresent { Test-Path "sut/backend/docker-compose.yml" }
function Get-Sut([switch]$Force) {
    if (-not (Test-SutPresent)) { Write-Error "sut/backend/docker-compose.yml not found."; exit 1 }
}

# The suites read their accounts from accounts.local.csv: create them in the Firebase Auth emulator.
function Complete-Up {
    $api = "http://localhost:9099/identitytoolkit.googleapis.com/v1"
    $password = "Test-pass-123"
    foreach ($role in "login_user", "profile_user") {
        $body = @{ email = "$role@example.test"; password = $password; returnSecureToken = $true } | ConvertTo-Json
        try { $user = Invoke-RestMethod -Method Post -Uri "$api/accounts:signUp?key=demo-api-key" -ContentType "application/json" -Body $body }
        catch { $user = Invoke-RestMethod -Method Post -Uri "$api/accounts:signInWithPassword?key=demo-api-key" -ContentType "application/json" -Body $body }
        # Only the emulator's admin endpoint ("Bearer owner") may set emailVerified.
        $update = @{ localId = $user.localId; emailVerified = $true } | ConvertTo-Json
        Invoke-RestMethod -Method Post -Uri "$api/projects/demo-climanuvem/accounts:update" -ContentType "application/json" `
            -Headers @{ Authorization = "Bearer owner" } -Body $update | Out-Null
    }
    $csv = @(
        "role,email,password,verified,description",
        "login_user,login_user@example.test,$password,true,Existing account for login tests",
        "profile_user,profile_user@example.test,$password,true,Verified account for profile tests",
        "unknown_user,missing@example.test,wrong-password,false,Non-existing account for negative login tests"
    ) -join "`n"
    foreach ($dir in "testselenium-java/src/test/resources", "testplaywright-csharp/Resources",
                     "testcypress-js/cypress/fixtures", "testpuppeteer-python/tests/resources") {
        $file = "$dir/accounts.local.csv"
        # Never overwrite a file with your own (real) accounts.
        if ((Test-Path $file) -and -not (Select-String -Path $file -Pattern "login_user@example\.test" -Quiet)) { continue }
        [System.IO.File]::WriteAllText((Join-Path $PSScriptRoot $file), "$csv`n")
    }
}

# -- Common to every demonstrator ---------------------------------------------
function Invoke-Compose {
    docker compose -p $Project @ComposeArgs @args
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

# curl.exe accepts the self-signed certificates of the SUTs on every PowerShell version.
function Test-Url([string]$Address) {
    curl.exe -ksf -o NUL --max-time 5 $Address
    return $LASTEXITCODE -eq 0
}

switch ($Command) {
    "images" { $Images }
    "fetch"  { Get-Sut -Force }
    "build"  { Get-Sut; Invoke-Compose build }
    "logs"   { if (Test-SutPresent) { Invoke-Compose logs --no-color } }
    "down"   { if (Test-SutPresent) { Invoke-Compose down -v --remove-orphans } }
    "up" {
        Get-Sut
        $buildFlag = if ($NoBuild) { "--no-build" } else { "--build" }
        Invoke-Compose up -d $buildFlag @Services
        Write-Host "==> Waiting for the SUT ($Url)"
        $watch = [System.Diagnostics.Stopwatch]::StartNew()
        while (-not (Test-Ready)) {
            if ($watch.Elapsed.TotalSeconds -ge 300) {
                Invoke-Compose ps -a
                Invoke-Compose logs --no-color --tail 100
                Write-Error "The SUT did not become ready within 5 minutes."
                exit 1
            }
            Start-Sleep -Seconds 5
        }
        Complete-Up
        Write-Host "==> SUT ready after $([int]$watch.Elapsed.TotalSeconds)s: $Url"
    }
}

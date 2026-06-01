$ErrorActionPreference = "Stop"
$VERSION = "1.3.0"
$PROJECT_ROOT = Split-Path -Parent $MyInvocation.MyCommand.Path
while (-not (Test-Path "$PROJECT_ROOT\server\pom.xml")) {
    $PROJECT_ROOT = Split-Path -Parent $PROJECT_ROOT
}
$SERVER_DIR = "$PROJECT_ROOT\server"
$DIST_DIR = "$PROJECT_ROOT\dist"

function Write-Header($text) {
    Write-Host ""
    Write-Host "================================================================" -ForegroundColor Cyan
    Write-Host "  $text" -ForegroundColor Cyan
    Write-Host "================================================================" -ForegroundColor Cyan
    Write-Host ""
}

function Write-Step($text) { Write-Host "[STEP] $text" -ForegroundColor Blue }
function Write-Ok($text)   { Write-Host "[OK]   $text" -ForegroundColor Green }
function Write-Warn($text) { Write-Host "[WARN] $text" -ForegroundColor Yellow }
function Write-Err($text)  { Write-Host "[ERR]  $text" -ForegroundColor Red }

function Step-Compile {
    Write-Header "Compile Server"
    Push-Location $SERVER_DIR
    try {
        Write-Step "Running Maven build..."
        $savedPref = $ErrorActionPreference
        $ErrorActionPreference = "Continue"
        mvn clean package -DskipTests -B 2>&1 | ForEach-Object { Write-Host $_ }
        $ErrorActionPreference = $savedPref
        if ($LASTEXITCODE -ne 0) {
            Write-Err "Maven build failed!"
            return $false
        }
        $jarFile = Get-Item "$SERVER_DIR\target\autowin-studio-$VERSION.jar" -ErrorAction SilentlyContinue
        if ($jarFile) {
            $sizeMB = [math]::Round($jarFile.Length / 1MB, 1)
            Write-Ok "Build success: $($jarFile.FullName) ($sizeMB MB)"
            return $true
        } else {
            Write-Err "JAR file not found!"
            return $false
        }
    } finally {
        Pop-Location
    }
}

function Step-License {
    Write-Header "License Tool"
    Push-Location $SERVER_DIR
    try {
        $licenseSrc = "src\main\java\com\autowin\studio\license"
        $licenseClasses = "target\license-classes"
        New-Item -ItemType Directory -Force -Path $licenseClasses | Out-Null

        Write-Step "Compiling License tool..."
        $javaFiles = Get-ChildItem "$licenseSrc\*.java" | ForEach-Object { $_.FullName }
        $savedPref = $ErrorActionPreference
        $ErrorActionPreference = "Continue"
        javac -d $licenseClasses -source 17 -target 17 @javaFiles 2>&1 | ForEach-Object { Write-Host $_ }
        $ErrorActionPreference = $savedPref
        if ($LASTEXITCODE -ne 0) {
            Write-Err "License tool compile failed!"
            return
        }

        Write-Step "Starting License tool..."
        $ErrorActionPreference = "Continue"
        java -cp $licenseClasses com.autowin.studio.license.LicenseTool
        $ErrorActionPreference = $savedPref
    } finally {
        Pop-Location
    }
}

function Step-LicenseCLI {
    param([string[]]$CliArgs)
    Push-Location $SERVER_DIR
    try {
        $licenseSrc = "src\main\java\com\autowin\studio\license"
        $licenseClasses = "target\license-classes"
        New-Item -ItemType Directory -Force -Path $licenseClasses | Out-Null

        $javaFiles = Get-ChildItem "$licenseSrc\*.java" | ForEach-Object { $_.FullName }
        $savedPref = $ErrorActionPreference
        $ErrorActionPreference = "Continue"
        javac -d $licenseClasses -source 17 -target 17 @javaFiles 2>&1 | Out-Null
        $ErrorActionPreference = $savedPref

        $argList = @("-cp", $licenseClasses, "com.autowin.studio.license.LicenseTool") + $CliArgs
        $ErrorActionPreference = "Continue"
        & java @argList
        $ErrorActionPreference = $savedPref
    } finally {
        Pop-Location
    }
}

function Step-Package {
    Write-Header "Package Distribution (tar.gz)"

    $jarFile = "$SERVER_DIR\target\autowin-studio-$VERSION.jar"
    if (-not (Test-Path $jarFile)) {
        Write-Err "Build artifact not found, please compile first!"
        return
    }

    $distName = "autowin-server-$VERSION"
    $distPath = "$DIST_DIR\$distName"

    Write-Step "Cleaning old distribution..."
    if (Test-Path $distPath) { Remove-Item -Recurse -Force $distPath }
    if (Test-Path "$DIST_DIR\$distName.tar.gz") { Remove-Item -Force "$DIST_DIR\$distName.tar.gz" }

    Write-Step "Creating directory structure..."
    @("bin","config","lib","license-keys","data","logs","deploy","db","db\init","db\update") | ForEach-Object {
        New-Item -ItemType Directory -Force -Path "$distPath\$_" | Out-Null
    }

    Write-Step "Copying application JAR..."
    Copy-Item $jarFile "$distPath\lib\app.jar"

    Write-Step "Copying config files..."
    @("application.yml","application-dev.yml","application-prod.yml") | ForEach-Object {
        $src = "$SERVER_DIR\src\main\resources\$_"
        if (Test-Path $src) { Copy-Item $src "$distPath\config\" }
    }

    Write-Step "Copying database scripts..."
    Get-ChildItem "$SERVER_DIR\src\main\resources\db\migration\*.sql" | ForEach-Object {
        $targetDir = "$distPath\db\update"
        if ($_.BaseName -match '^V(\d+)__') {
            $versionNumber = [int]$Matches[1]
            if ($versionNumber -le 2) {
                $targetDir = "$distPath\db\init"
            }
        }
        Copy-Item $_.FullName $targetDir
    }
    if (Test-Path "$PROJECT_ROOT\deploy\patchDatabase.sh") {
        Copy-Item "$PROJECT_ROOT\deploy\patchDatabase.sh" "$distPath\db\"
    }

    Write-Step "Copying deploy files..."
    if (Test-Path "$PROJECT_ROOT\deploy\autowin-server.service") {
        Copy-Item "$PROJECT_ROOT\deploy\autowin-server.service" "$distPath\deploy\"
    }
    if (Test-Path "$PROJECT_ROOT\deploy\install.sh") {
        Copy-Item "$PROJECT_ROOT\deploy\install.sh" "$distPath\deploy\"
    }
    if (Test-Path "$PROJECT_ROOT\deploy\uninstall.sh") {
        Copy-Item "$PROJECT_ROOT\deploy\uninstall.sh" "$distPath\deploy\"
    }
    if (Test-Path "$PROJECT_ROOT\deploy\nginx\autowin.conf") {
        Copy-Item "$PROJECT_ROOT\deploy\nginx\autowin.conf" "$distPath\deploy\"
    }
    Copy-Item "$SERVER_DIR\docker-compose.yml" "$distPath\deploy\"
    Copy-Item "$SERVER_DIR\Dockerfile" "$distPath\deploy\"

    Write-Step "Generating scripts..."
    $startSh = @'
#!/bin/bash
cd "$(dirname "$0")/.."
APP_HOME=`pwd`
LIB_DIR=$APP_HOME/lib
CONFIG_DIR=$APP_HOME/config
DATA_DIR=$APP_HOME/data
LOG_DIR=$APP_HOME/logs

JAVA_OPTS="${JAVA_OPTS:--Xms256m -Xmx512m}"
AUTOWIN_DATA_DIR="$DATA_DIR"
export AUTOWIN_DATA_DIR

java $JAVA_OPTS -jar $LIB_DIR/app.jar --spring.config.location=file:$CONFIG_DIR/ --spring.profiles.active=${SPRING_PROFILES_ACTIVE:-prod} 2>&1 | tee $LOG_DIR/autowin-server.log
'@
    [System.IO.File]::WriteAllText("$distPath\bin\start.sh", $startSh, [System.Text.Encoding]::UTF8)

    $stopSh = @'
#!/bin/bash
PID=`pgrep -f "autowin-studio.*app.jar"`
if [ -z "$PID" ]; then echo "AutoWin Server is not running"; exit 0; fi
kill $PID
echo "AutoWin Server stopped (PID: $PID)"
'@
    [System.IO.File]::WriteAllText("$distPath\bin\stop.sh", $stopSh, [System.Text.Encoding]::UTF8)

    $startBat = @'
@echo off
cd /d "%~dp0\.."
set APP_HOME=%cd%
set LIB_DIR=%APP_HOME%\lib
set CONFIG_DIR=%APP_HOME%\config
set DATA_DIR=%APP_HOME%\data
set LOG_DIR=%APP_HOME%\logs
if not exist "%LOG_DIR%" mkdir "%LOG_DIR%"
if "%JAVA_OPTS%"=="" set JAVA_OPTS=-Xms256m -Xmx512m
set AUTOWIN_DATA_DIR=%DATA_DIR%
java %JAVA_OPTS% -jar "%LIB_DIR%\app.jar" --spring.config.location=file:%CONFIG_DIR%/ --spring.profiles.active=%SPRING_PROFILES_ACTIVE%
'@
    [System.IO.File]::WriteAllText("$distPath\bin\start.bat", $startBat, [System.Text.Encoding]::UTF8)

    $stopBat = @'
@echo off
for /f "tokens=2" %%a in ('tasklist /fi "imagename eq java.exe" /nh 2^>nul ^| find "java"') do (
    taskkill /pid %%a /f 2>nul
    echo AutoWin Server stopped
)
'@
    [System.IO.File]::WriteAllText("$distPath\bin\stop.bat", $stopBat, [System.Text.Encoding]::UTF8)

    $licenseSh = @'
#!/bin/bash
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
APP_HOME="$SCRIPT_DIR/.."
java -cp "$APP_HOME/lib/app.jar" com.autowin.studio.license.LicenseTool "$@"
'@
    [System.IO.File]::WriteAllText("$distPath\bin\license-tool.sh", $licenseSh, [System.Text.Encoding]::UTF8)

    $licenseBat = @'
@echo off
set SCRIPT_DIR=%~dp0
set APP_HOME=%SCRIPT_DIR%..
java -cp "%APP_HOME%\lib\app.jar" com.autowin.studio.license.LicenseTool %*
'@
    [System.IO.File]::WriteAllText("$distPath\bin\license-tool.bat", $licenseBat, [System.Text.Encoding]::UTF8)

    Write-Step "Generating env template..."
    $envLines = @(
        "# AutoWin Studio Server v$VERSION Environment Config",
        "# Copy to .env and modify values",
        "",
        "AUTOWIN_DB_HOST=127.0.0.1",
        "AUTOWIN_DB_PORT=3306",
        "AUTOWIN_DB_NAME=autowin_studio",
        "AUTOWIN_DB_USER=autowin",
        "AUTOWIN_DB_PASSWORD=autowin_pass",
        "AUTOWIN_DB_ROOT_USER=root",
        "AUTOWIN_DB_ROOT_PASSWORD=",
        "AUTOWIN_DB_POOL_SIZE=20",
        "",
        "AUTOWIN_REDIS_HOST=127.0.0.1",
        "AUTOWIN_REDIS_PORT=6379",
        "AUTOWIN_REDIS_PASSWORD=",
        "",
        "AUTOWIN_RABBITMQ_HOST=127.0.0.1",
        "AUTOWIN_RABBITMQ_PORT=5672",
        "AUTOWIN_RABBITMQ_USER=guest",
        "AUTOWIN_RABBITMQ_PASSWORD=guest",
        "",
        "AUTOWIN_MINIO_ENDPOINT=http://127.0.0.1:9000",
        "AUTOWIN_MINIO_ACCESS_KEY=minioadmin",
        "AUTOWIN_MINIO_SECRET_KEY=minioadmin",
        "",
        "AUTOWIN_JWT_SECRET=autowin-studio-jwt-secret-key-change-me-in-production",
        "",
        "JAVA_OPTS=""-Xms256m -Xmx512m""",
        "SPRING_PROFILES_ACTIVE=prod"
    )
    [System.IO.File]::WriteAllLines("$distPath\config\env.example", $envLines, [System.Text.Encoding]::UTF8)

    Write-Step "Generating README..."
    $readmeContent = @"
# AutoWin Studio Server v$VERSION

## Quick Start

### 1. Requirements
* JDK 17+, MySQL 8.0+, Redis 7+, RabbitMQ 3+ (optional), MinIO (optional)

### 2. Initialize Database
``````bash
bash db/patchDatabase.sh
``````

### 3. Configure Environment
``````bash
cp config/env.example .env
``````

### 4. Generate License
``````bash
./bin/license-tool.sh
``````

### 5. Start Server
``````bash
./bin/start.sh
``````

### 6. Access
* Workbench: http://localhost:8680
* Admin: http://localhost:8681
* Client API: http://localhost:8080
* PaaS: http://localhost:8081

## Docker Deployment
``````bash
cd deploy && docker-compose up -d
``````

## License Tool
* Interactive: ./bin/license-tool.sh
* Gen keys: ./bin/license-tool.sh gen-keys
* Gen license: ./bin/license-tool.sh gen-license --days 365 --output data/license.lic
* Verify: ./bin/license-tool.sh verify data/license.lic license-keys
"@
    [System.IO.File]::WriteAllText("$distPath\README.md", $readmeContent, [System.Text.Encoding]::UTF8)

    Write-Step "Creating tar.gz..."
    New-Item -ItemType Directory -Force -Path $DIST_DIR | Out-Null

    Push-Location $DIST_DIR
    try {
        $gzPath = Join-Path $DIST_DIR "$distName.tar.gz"
        if (Get-Command tar -ErrorAction SilentlyContinue) {
            tar -czf $gzPath -C $DIST_DIR $distName 2>&1 | ForEach-Object { Write-Host $_ }
            if (Test-Path $gzPath) {
                $gzFile = Get-Item $gzPath
                $sizeMB = [math]::Round($gzFile.Length / 1MB, 1)
                Write-Ok "Package created: $($gzFile.FullName) ($sizeMB MB)"
            } else {
                Write-Err "tar.gz packaging failed!"
            }
        } else {
            Write-Warn "tar command not found. Distribution directory ready: $distPath"
        }
    } finally {
        Pop-Location
    }
}

function Step-Docker {
    Write-Header "Build Docker Image"
    Push-Location $SERVER_DIR
    try {
        $imageName = "autowin-server:$VERSION"
        Write-Step "Building image: $imageName ..."
        $savedPref = $ErrorActionPreference
        $ErrorActionPreference = "Continue"
        docker build -t $imageName . 2>&1 | ForEach-Object { Write-Host $_ }
        $ErrorActionPreference = $savedPref
        if ($LASTEXITCODE -eq 0) {
            Write-Ok "Docker image built: $imageName"
            Write-Step "Exporting image..."
            $dockerTar = "$DIST_DIR\autowin-server-$VERSION-docker.tar"
            New-Item -ItemType Directory -Force -Path $DIST_DIR | Out-Null
            $ErrorActionPreference = "Continue"
            docker save -o $dockerTar $imageName 2>&1 | ForEach-Object { Write-Host $_ }
            $ErrorActionPreference = $savedPref
            if (Test-Path $dockerTar) {
                $f = Get-Item $dockerTar
                $sizeMB = [math]::Round($f.Length / 1MB, 1)
                Write-Ok "Docker image exported: $($f.FullName) ($sizeMB MB)"
            }
        } else {
            Write-Err "Docker image build failed!"
        }
    } finally {
        Pop-Location
    }
}

function Step-Full {
    Write-Header "Full Build Pipeline"
    if (-not (Step-Compile)) { return }
    Step-Package
    Write-Header "Build Complete!"
}

if ($args.Count -gt 0) {
    switch ($args[0]) {
        "build"       { Step-Compile }
        "package"     { Step-Package }
        "full"        { Step-Full }
        "license"     { Step-License }
        "gen-keys"    { Step-LicenseCLI -CliArgs @("gen-keys", $(if ($args.Count -gt 1) { $args[1] } else { "license-keys" })) }
        "gen-license" {
            $licArgs = [System.Collections.ArrayList]@("gen-license")
            for ($i = 1; $i -lt $args.Count; $i++) { $licArgs.Add($args[$i]) | Out-Null }
            Step-LicenseCLI -CliArgs $licArgs.ToArray()
        }
        "verify"      {
            $verArgs = [System.Collections.ArrayList]@("verify")
            for ($i = 1; $i -lt $args.Count; $i++) { $verArgs.Add($args[$i]) | Out-Null }
            Step-LicenseCLI -CliArgs $verArgs.ToArray()
        }
        "docker"      { Step-Docker }
        default {
            Write-Host "Usage: .\build.ps1 [build|package|full|license|gen-keys|gen-license|verify|docker]"
        }
    }
    exit
}

while ($true) {
    Write-Host ""
    Write-Host "================================================" -ForegroundColor Cyan
    Write-Host "  AutoWin Studio Server v$VERSION Build Tool" -ForegroundColor Cyan
    Write-Host "================================================" -ForegroundColor Cyan
    Write-Host "  1. Full build + package (compile + tar.gz)" -ForegroundColor Cyan
    Write-Host "  2. Compile server only" -ForegroundColor Cyan
    Write-Host "  3. Package tar.gz only (need compile first)" -ForegroundColor Cyan
    Write-Host "  4. License tool (interactive)" -ForegroundColor Cyan
    Write-Host "  5. Generate License key pair" -ForegroundColor Cyan
    Write-Host "  6. Generate License file" -ForegroundColor Cyan
    Write-Host "  7. Verify License file" -ForegroundColor Cyan
    Write-Host "  8. Build Docker image" -ForegroundColor Cyan
    Write-Host "  9. All (compile + tar.gz + Docker)" -ForegroundColor Cyan
    Write-Host "  0. Exit" -ForegroundColor Cyan
    Write-Host "================================================" -ForegroundColor Cyan
    Write-Host ""

    $choice = Read-Host "Select [0-9]"
    switch ($choice) {
        "1" { Step-Full }
        "2" { Step-Compile }
        "3" { Step-Package }
        "4" { Step-License }
        "5" { Step-LicenseCLI -CliArgs @("gen-keys", "license-keys") }
        "6" { Step-LicenseCLI -CliArgs @("gen-license") }
        "7" {
            $licFile = Read-Host "License file path"
            $keyDir = Read-Host "Key dir [license-keys]"
            if ([string]::IsNullOrWhiteSpace($keyDir)) { $keyDir = "license-keys" }
            Step-LicenseCLI -CliArgs @("verify", $licFile, $keyDir)
        }
        "8" { Step-Docker }
        "9" { Step-Full; Step-Docker }
        "0" { Write-Host "Bye!"; exit }
        default { Write-Err "Invalid choice" }
    }
    Write-Host ""
    Read-Host "Press Enter to continue..."
}

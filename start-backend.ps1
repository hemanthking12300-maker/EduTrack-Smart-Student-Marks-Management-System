# Auto-detect JAVA_HOME if not set
if (-not $env:JAVA_HOME) {
    $jdk = Get-ChildItem "C:\Program Files\Java\jdk-*" -Directory -ErrorAction SilentlyContinue |
           Sort-Object Name -Descending |
           Select-Object -First 1
    if ($jdk) {
        $env:JAVA_HOME = $jdk.FullName
    }
}

if (-not $env:JAVA_HOME) {
    Write-Error "JAVA_HOME not found. Please install JDK 17+ or set JAVA_HOME."
    exit 1
}

# Load environment variables from .env in repo root if present
$envFile = Join-Path $PSScriptRoot ".env"
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        $line = $_.Trim()
        if ($line -and -not $line.StartsWith("#") -and $line -match '^\s*([^=]+?)\s*=\s*(.*)\s*$') {
            $key = $matches[1].Trim()
            $val = $matches[2].Trim()
            if (($val.StartsWith('"') -and $val.EndsWith('"')) -or ($val.StartsWith("'") -and $val.EndsWith("'"))) {
                $val = $val.Substring(1, $val.Length - 2)
            }
            if (-not [Environment]::GetEnvironmentVariable($key, "Process")) {
                [Environment]::SetEnvironmentVariable($key, $val, "Process")
            }
        }
    }
}

if (-not $env:DB_URL -and -not $env:SUPABASE_DB_HOST) {
    Write-Host "Supabase connection not found in .env or environment." -ForegroundColor Yellow
    $inputHost = Read-Host "Enter Supabase DB Host (e.g. aws-0-ap-south-1.pooler.supabase.com) or full JDBC DB_URL"
    if ($inputHost -like "jdbc:postgresql://*") {
        $env:DB_URL = $inputHost
    } else {
        $env:SUPABASE_DB_HOST = $inputHost
        if (-not $env:SUPABASE_DB_PORT) {
            $env:SUPABASE_DB_PORT = "6543"
        }
    }
}

if (-not $env:DB_USERNAME) {
    $userInput = Read-Host "Enter Supabase DB Username (e.g. postgres.<project-ref>, default: postgres)"
    $env:DB_USERNAME = if ($userInput) { $userInput } else { "postgres" }
}

if (-not $env:DB_PASSWORD -or $env:DB_PASSWORD -eq "YOUR_SUPABASE_DB_PASSWORD") {
    $secPass = Read-Host "Enter Supabase DB password for '$($env:DB_USERNAME)'" -AsSecureString
    $bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secPass)
    $env:DB_PASSWORD = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
    [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}

if (-not $env:SPRING_PROFILES_ACTIVE) {
    $env:SPRING_PROFILES_ACTIVE = "dev"
}

Write-Host "Starting EduTrack Backend with Supabase PostgreSQL (Profile: $($env:SPRING_PROFILES_ACTIVE))..." -ForegroundColor Cyan
Push-Location (Join-Path $PSScriptRoot "backend")
.\mvnw.cmd spring-boot:run
Pop-Location

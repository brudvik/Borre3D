<#
.SYNOPSIS
    Makes a release of the model of Borre in the 1960s for IIS: the model, the admin and the API in one ZIP file.

.DESCRIPTION
    Runs the quick tests, builds everything into an empty folder, makes
    releases\borre-kartet-60-tallet-<version>-<yyyy-MM-dd>.zip, and starts the site from the ZIP file to see that it answers.
    Then removes releases older than 30 days, but always keeps the newest one. Written for Windows PowerShell 5.1.
    How to install it is explained in INSTALLER.txt in the ZIP file.

.PARAMETER Version
    A new version, such as 1.1.0, which is also written to package.json. Without it, the version there is used.

.PARAMETER RetentionDays
    How many days a release is kept.

.PARAMETER MinimumReleases
    How many of the newest releases are kept however old they are.

.EXAMPLE
    .\create-release.ps1 -Version 1.1.0
#>
[CmdletBinding()]
param(
    [ValidatePattern('^\d+\.\d+\.\d+$')] [string]$Version,
    [ValidateRange(1, 3650)] [int]$RetentionDays = 30,
    [ValidateRange(1, 1000)] [int]$MinimumReleases = 1
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem

$Root = $PSScriptRoot
$Releases = Join-Path $Root 'releases'
$Name = 'borre-kartet-60-tallet'

function Write-Step([string]$Message) { Write-Host "==> $Message" -ForegroundColor Cyan }

# Runs a program in the top folder, and stops the release if it fails.
function Invoke-Program([string]$Program, [string[]]$Arguments) {
    & $Program @Arguments | Out-Host
    if ($LASTEXITCODE -ne 0) { throw "'$Program $Arguments' failed with exit code $LASTEXITCODE." }
}

# Starts the site from a folder with an empty data folder, and asks for each part of it.
function Test-Site([string]$Folder, [string]$Data) {
    $listener = New-Object System.Net.Sockets.TcpListener ([System.Net.IPAddress]::Loopback, 0)
    $listener.Start()
    $address = "http://localhost:$($listener.LocalEndpoint.Port)"
    $listener.Stop()
    $arguments = 'Borre3D.Api.dll', "--urls=$address", "`"--Borre3D:DataPath=$Data`""
    $site = Start-Process dotnet -ArgumentList $arguments -WorkingDirectory $Folder -WindowStyle Hidden -PassThru
    try {
        foreach ($page in '/api/setup', '/', '/admin/') {
            for ($try = 1; ; $try++) {
                try {
                    $answer = Invoke-WebRequest "$address$page" -UseBasicParsing -TimeoutSec 20
                    break
                }
                catch {
                    if ($try -ge 30 -or $site.HasExited) { throw "The site does not answer at ${page}: $_" }
                    Start-Sleep -Seconds 1
                }
            }
            if ($page -ne '/api/setup' -and $answer.Content -notmatch '<html') { throw "$page is not a page." }
            Write-Host "    ok $page"
        }
    }
    finally {
        if (-not $site.HasExited) { $site.Kill(); $site.WaitForExit() }
    }
}

# Removes old releases, by the date in the name. The first ones were called 1960. Other files in the folder are left alone.
function Remove-OldReleases {
    $limit = (Get-Date).Date.AddDays(-$RetentionDays)
    $pattern = "^borre-kartet-(?:1960|60-tallet)-\d+\.\d+\.\d+-(\d{4}-\d{2}-\d{2})\.zip$"
    Get-ChildItem -LiteralPath $Releases -File | Where-Object { $_.Name -match $pattern } | ForEach-Object {
        $null = $_.Name -match $pattern
        $made = [datetime]::ParseExact($Matches[1], 'yyyy-MM-dd', [cultureinfo]::InvariantCulture)
        [pscustomobject]@{ File = $_; Made = $made }
    } | Sort-Object Made, { $_.File.LastWriteTime } -Descending | Select-Object -Skip $MinimumReleases |
        Where-Object { $_.Made -lt $limit } | ForEach-Object {
            Write-Host "    removes $($_.File.Name)"
            Remove-Item -LiteralPath $_.File.FullName
        }
}

$packageFile = Join-Path $Root 'package.json'
$package = [System.IO.File]::ReadAllText($packageFile)
if ($Version) {
    $package = ([regex]'("version":\s*")[^"]+').Replace($package, "`${1}$Version", 1)
    [System.IO.File]::WriteAllText($packageFile, $package)
}
else { $Version = ($package | ConvertFrom-Json).version }

$date = Get-Date -Format 'yyyy-MM-dd'
$zip = Join-Path $Releases "$Name-$Version-$date.zip"
$work = Join-Path ([System.IO.Path]::GetTempPath()) "$Name-$([guid]::NewGuid().ToString('N'))"
$site = Join-Path $work 'site'
$null = New-Item -ItemType Directory -Force $site, $Releases

Push-Location $Root
try {
    $commit = (& git rev-parse --short HEAD)
    if (& git status --porcelain) {
        Write-Warning 'There are changes that are not committed. They will be in the release.'
        $commit += ' with changes'
    }
    if (-not (Test-Path 'admin\node_modules')) {
        Write-Step 'Fetching the packages of the admin'
        Invoke-Program 'npm.cmd' @('ci', '--prefix', 'admin')
    }
    Write-Step 'Testing'
    Invoke-Program 'npm.cmd' @('test', '--silent')
    Invoke-Program 'npm.cmd' @('run', 'test:admin', '--silent')

    Write-Step "Building version $Version"
    $env:SITE_FOLDER = $site
    Invoke-Program 'node' @('pilot/tools/site.mjs')
    Get-ChildItem -LiteralPath $site -File -Filter 'Borre3D.*.xml' | Remove-Item
    Copy-Item 'backend\INSTALLER.txt' $site
    [System.IO.File]::WriteAllText((Join-Path $site 'VERSION.txt'), "Borre p$([char]0xE5) 60-tallet $Version, $date, $commit`r`n")
    if (Test-Path (Join-Path $site 'App_Data')) { throw 'App_Data must never be in a release.' }

    Write-Step 'Packing'
    $newZip = Join-Path $work 'release.zip'
    [System.IO.Compression.ZipFile]::CreateFromDirectory($site, $newZip)

    Write-Step 'Trying the site in the ZIP file'
    $unpacked = Join-Path $work 'unpacked'
    [System.IO.Compression.ZipFile]::ExtractToDirectory($newZip, $unpacked)
    Test-Site $unpacked (Join-Path $work 'data')
    Move-Item -LiteralPath $newZip -Destination $zip -Force

    Write-Step "Removing releases older than $RetentionDays days"
    Remove-OldReleases
}
finally {
    $env:SITE_FOLDER = $null
    Pop-Location
    Remove-Item -LiteralPath $work -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host "`nThe release is ready: $zip ($([math]::Round((Get-Item $zip).Length / 1MB, 1)) MB)" -ForegroundColor Green

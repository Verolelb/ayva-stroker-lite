# Builds release\AyvaStrokerLite-v<version>.exe: a single exe that embeds the dist
# folder, serves it on 127.0.0.1 and opens Microsoft Edge in app mode.
# Run "npm run build" first so dist\ is up to date.
# The version comes from package.json. After a new version, update the download
# link in README.md and README.fr.md and attach the exe to the GitHub release.
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $root 'dist'
$source = Join-Path $PSScriptRoot 'AyvaLauncher.cs'
$icon = Join-Path $root 'public\ayva.ico'
$zip = Join-Path $env:TEMP 'ayva-dist.zip'

if (-not (Test-Path (Join-Path $dist 'index.html'))) {
    throw "dist\index.html not found. Run 'npm run build' first."
}
if (Test-Path $zip) { Remove-Item $zip }

Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory($dist, $zip, [System.IO.Compression.CompressionLevel]::Optimal, $false)

$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path $csc)) {
    $csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework\v4.0.30319\csc.exe'
}
if (-not (Test-Path $csc)) { throw "csc.exe (.NET Framework) not found." }

$outDir = Join-Path $root 'release'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$pkg = Get-Content (Join-Path $root 'package.json') -Raw | ConvertFrom-Json
$version = $pkg.version
$out = Join-Path $outDir "AyvaStrokerLite-v$version.exe"

$versionSource = Join-Path $env:TEMP 'ayva-version.cs'
Set-Content -Path $versionSource -Value ('[assembly: System.Reflection.AssemblyInformationalVersion("' + $version + '")]') -Encoding ASCII

& $csc /nologo /target:winexe /optimize+ /codepage:65001 /win32icon:$icon /out:$out `
    /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:System.IO.Compression.dll /r:System.IO.Compression.FileSystem.dll `
    /r:System.Management.dll `
    /r:System.Web.Extensions.dll `
    "/resource:$zip,Ayva.dist.zip" $source $versionSource
if ($LASTEXITCODE -ne 0) { throw "csc failed with exit code $LASTEXITCODE" }

Remove-Item $zip
Remove-Item $versionSource -ErrorAction SilentlyContinue
$size = [math]::Round((Get-Item $out).Length / 1MB, 1)
Write-Host "Built $out ($size MB)"

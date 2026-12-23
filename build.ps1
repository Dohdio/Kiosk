$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$env:JAVA_HOME = (Get-ChildItem .tools -Directory -Filter 'jdk17*' | Select-Object -First 1).FullName
$env:Path = "$env:JAVA_HOME\bin;$PWD\.tools\android-15;$env:Path"
$android = "$PWD\.tools\android-35\android.jar"
function Invoke-BuildTool {
    $command, $params = $args
    & $command @params
    if ($LASTEXITCODE) { throw "$command failed ($LASTEXITCODE)" }
}
New-Item -ItemType Directory -Force build | Out-Null
function Get-KioskFingerprint {
    $files = @(Get-Item Main.java,AndroidManifest.xml) + @(Get-ChildItem assets,res -Recurse -File)
    $entries = $files | Sort-Object FullName | ForEach-Object {
        $_.FullName.Substring($PSScriptRoot.Length) + ':' + (Get-FileHash -LiteralPath $_.FullName).Hash
    }
    $bytes = [Text.Encoding]::UTF8.GetBytes(($entries -join "`n"))
    (Get-FileHash -InputStream ([IO.MemoryStream]::new($bytes))).Hash
}
$stamp = Join-Path $PSScriptRoot 'version.sha256'
$manifestPath = Join-Path $PSScriptRoot 'AndroidManifest.xml'
$manifest = [IO.File]::ReadAllText($manifestPath)
$appName = ([xml]$manifest).manifest.application.label
$version = [version]([xml]$manifest).manifest.versionName
$code = [int]([xml]$manifest).manifest.versionCode
$changed = (Test-Path $stamp) -and ((Get-Content $stamp) -ne (Get-KioskFingerprint))
if ($changed) {
    $next = '{0}.{1}.{2}' -f $version.Major,$version.Minor,($version.Build + 1)
    $updated = $manifest.Replace("versionCode=""$code""", "versionCode=""$($code+1)""").Replace("versionName=""$version""", "versionName=""$next""")
    [IO.File]::WriteAllText($manifestPath, $updated)
    $version = $next
}
try {
    Invoke-BuildTool javac -encoding UTF-8 --release 8 -classpath $android -d build Main.java
    $classes = (Get-ChildItem build/kr/practice/kiosk -Filter 'Main*.class').FullName
    Invoke-BuildTool d8.bat --min-api 26 --lib $android --output build @classes
    Invoke-BuildTool aapt.exe package -f -M AndroidManifest.xml -I $android -S res -A assets -F build/base.apk
    Push-Location build
    try {
        Invoke-BuildTool aapt.exe add base.apk classes.dex
        Invoke-BuildTool zipalign.exe -f 4 base.apk aligned.apk
        if (!(Test-Path practice.jks)) {
            Invoke-BuildTool keytool -genkeypair -keystore practice.jks -storepass android -keypass android -alias practice -keyalg RSA -validity 10000 -dname CN=Practice
        }
        Invoke-BuildTool apksigner.bat sign --ks practice.jks --ks-pass pass:android --out Kiosk.apk aligned.apk
        Invoke-BuildTool apksigner.bat verify --verbose Kiosk.apk
        $apk = "$appName v$version.apk"
        Move-Item -LiteralPath Kiosk.apk -Destination $apk -Force
        if (Test-Path Kiosk.apk.idsig) {
            Move-Item -LiteralPath Kiosk.apk.idsig -Destination "$apk.idsig" -Force
        }
        Write-Output "build/$apk"
    } finally { Pop-Location }
    [IO.File]::WriteAllText($stamp, (Get-KioskFingerprint))
} catch {
    if ($changed) {
        [IO.File]::WriteAllText($manifestPath, $manifest)
    }
    throw
}

# Clean up only after signing, verification and publication have succeeded.
$releasePattern = '^' + [regex]::Escape($appName) + ' v([0-9]+\.[0-9]+\.[0-9]+)\.apk(?:\.idsig)?$'
foreach ($file in Get-ChildItem -LiteralPath build -File) {
    if ($file.Name -match $releasePattern -and [version]$Matches[1] -lt [version]$version) {
        Remove-Item -LiteralPath $file.FullName
    }
}
Remove-Item -LiteralPath build/base.apk,build/aligned.apk

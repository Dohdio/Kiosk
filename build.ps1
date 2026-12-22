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
} finally { Pop-Location }

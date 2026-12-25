# Install the published release, update it silently with a new setup, check what is
# left on the machine, start the updated app, uninstall.
#
#   pwsh brand/scripts/test-installer.ps1 -Setup release-out/OxeeOffice-X-setup.exe -Version X
#
# For a throwaway machine only (the release workflow's Windows runner): it replaces and
# removes the OxeeOffice installed for this user, so it refuses to run anywhere else.
#
# Why: since 0.15.549 an automatic update installs into "<folder>.update" and swaps it in
# with two renames. Unit tests only read installer.nsh; an update that leaves a shortcut,
# a registry entry or a file type pointing at the staging folder breaks every installed
# copy, and a broken updater cannot be repaired by another update.
param(
  [Parameter(Mandatory)][string]$Setup,
  [Parameter(Mandatory)][string]$Version,
  [string]$Repo = 'Oxeegen/OxeeOffice'
)
$ErrorActionPreference = 'Stop'
if ($env:GITHUB_ACTIONS -ne 'true') { throw 'test-installer: only for a GitHub Actions runner (it replaces the installed OxeeOffice)' }

$problems = [System.Collections.Generic.List[string]]::new()
function Test-That([bool]$Ok, [string]$Message) {
  if ($Ok) { Write-Host "  ok   $Message" } else { Write-Host "  FAIL $Message"; $problems.Add($Message) }
}
function Invoke-Setup([string]$File, [string[]]$Arguments) {
  $p = Start-Process -FilePath $File -ArgumentList $Arguments -PassThru
  if (-not $p.WaitForExit(240000)) { $p.Kill(); throw "$File $Arguments did not finish in 4 minutes" }
  Write-Host "$(Split-Path $File -Leaf) $Arguments -> exit $($p.ExitCode)"
  $p.ExitCode
}
function Get-Installed {
  foreach ($root in 'HKCU:', 'HKLM:') {
    Get-ChildItem "$root\Software\Microsoft\Windows\CurrentVersion\Uninstall" -ErrorAction SilentlyContinue |
      ForEach-Object { Get-ItemProperty $_.PSPath } |
      Where-Object { $_.PSObject.Properties['DisplayName'] -and $_.DisplayName -like 'OxeeOffice*' }
  }
}
function Get-DefaultClass([string]$Ext) {
  $key = Get-Item "HKCU:\Software\Classes\.$Ext" -ErrorAction SilentlyContinue
  if ($key) { "$($key.GetValue(''))" } else { '' }
}
function Get-ShortcutTargets {
  $shell = New-Object -ComObject WScript.Shell
  Get-ChildItem "$env:APPDATA\Microsoft\Windows\Start Menu\Programs", "$env:USERPROFILE\Desktop" -Recurse -Filter 'OxeeOffice*.lnk' -ErrorAction SilentlyContinue |
    ForEach-Object { $shell.CreateShortcut($_.FullName).TargetPath }
}

$old = Join-Path $env:RUNNER_TEMP 'previous-release'
New-Item -ItemType Directory -Force $old | Out-Null
gh release download --repo $Repo --pattern '*-setup.exe' --dir $old --clobber
if ($LASTEXITCODE) { throw 'could not download the published setup' }
$previous = (Get-ChildItem $old -Filter '*-setup.exe' | Select-Object -First 1).FullName

Write-Host "`n== install $(Split-Path $previous -Leaf)"
Test-That ((Invoke-Setup $previous @('/S')) -eq 0) 'the published release installs'
$app = @(Get-Installed)
if ($app.Count -ne 1) { throw "expected one installed OxeeOffice, found $($app.Count)" }
$dir = Split-Path ($app[0].UninstallString -replace '^"([^"]+)".*$', '$1')
Write-Host "  installed $($app[0].DisplayVersion) in $dir"

Write-Host "`n== silent update to $Version, as the app does it"
Test-That ((Invoke-Setup (Resolve-Path $Setup).Path @('--updated', '/S')) -eq 0) 'the update succeeds'
$app = @(Get-Installed)
Test-That ($app.Count -eq 1) "one OxeeOffice is registered ($($app.Count))"
Test-That ($app[0].DisplayVersion -eq $Version) "registered version is $($app[0].DisplayVersion)"
$exe = Join-Path $dir 'OxeeOffice.exe'
Test-That (Test-Path $exe) 'the app is where it was'
Test-That ((Get-Item $exe).VersionInfo.ProductVersion -like "$Version*") "its version is $((Get-Item $exe).VersionInfo.ProductVersion)"
foreach ($suffix in '.update', '.previous') { Test-That (-not (Test-Path "$dir$suffix")) "no $suffix folder is left" }
$staged = @($app[0].PSObject.Properties | Where-Object { "$($_.Value)" -match '\.(update|previous)\\' })
Test-That ($staged.Count -eq 0) "no uninstall entry names the staging folder $($staged.Name)"
$targets = @(Get-ShortcutTargets)
Test-That ($targets.Count -gt 0) "shortcuts exist ($($targets.Count))"
Test-That (@($targets | Where-Object { $_ -ne $exe }).Count -eq 0) "shortcuts open the app: $($targets -join ', ')"

Write-Host "`n== file types"
foreach ($ext in 'docx', 'xlsx', 'pptx', 'pdf', 'md', 'board') {
  $class = Get-DefaultClass $ext
  $command = if ($class) { "$((Get-Item "HKCU:\Software\Classes\$class\shell\open\command" -ErrorAction SilentlyContinue)?.GetValue(''))" } else { '' }
  Test-That ($command -like "*$exe*") ".$ext opens in the app ($class)"
}
foreach ($ext in 'txt', 'json', 'doc', 'ppt') {
  $class = Get-DefaultClass $ext
  $command = if ($class) { "$((Get-Item "HKCU:\Software\Classes\$class\shell\open\command" -ErrorAction SilentlyContinue)?.GetValue(''))" } else { '' }
  Test-That ($command -notlike '*OxeeOffice*') ".$ext is left to the system ('$class')"
}
Test-That ($null -ne (Get-ItemProperty 'HKCU:\Software\RegisteredApplications' -Name 'OxeeOffice' -ErrorAction SilentlyContinue)) 'listed under Default apps as OxeeOffice'

Write-Host "`n== start the updated app"
node brand/scripts/smoke-launch.mjs $dir
Test-That ($LASTEXITCODE -eq 0) 'the updated app starts'

Write-Host "`n== uninstall"
$uninstaller = $app[0].UninstallString -replace '^"([^"]+)".*$', '$1'
Invoke-Setup $uninstaller @('/S') | Out-Null
for ($i = 0; $i -lt 60 -and ((Test-Path $exe) -or @(Get-Installed).Count); $i++) { Start-Sleep 1 }
Test-That (-not (Test-Path $exe)) 'the app is gone'
Test-That (@(Get-Installed).Count -eq 0) 'nothing is registered any more'
Test-That ((Get-DefaultClass 'docx') -eq '') ".docx no longer names a removed app ('$(Get-DefaultClass 'docx')')"

if ($problems.Count) { Write-Host "`ntest-installer: $($problems.Count) problem(s)`n - $($problems -join "`n - ")"; exit 1 }
Write-Host "`ntest-installer: ok - installs, updates silently to $Version, starts and uninstalls"

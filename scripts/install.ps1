# Install GitHub CLI Switch with Git and GitHub CLI. / Cài app cùng Git và GitHub CLI.
# $env:REPO = "owner/name" chọn nơi tải bản phát hành.
$ErrorActionPreference = "Stop"
$repo = if ($env:REPO) { $env:REPO } else { "dungnt3095/github-cli-switch" }
$vi = (Get-UICulture).TwoLetterISOLanguageName -eq "vi"
function Say($viText, $enText) { if ($vi) { Write-Host $viText } else { Write-Host $enText } }

foreach ($tool in @(@("git", "Git.Git"), @("gh", "GitHub.cli"))) {
    if (-not (Get-Command $tool[0] -ErrorAction SilentlyContinue)) {
        winget install --id $tool[1] --exact --source winget --accept-package-agreements --accept-source-agreements
    }
}

$release = Invoke-RestMethod "https://api.github.com/repos/$repo/releases/latest"
$asset = $release.assets | Where-Object { $_.name -like "*-setup.exe" } | Select-Object -First 1
if (-not $asset) { throw "No Windows installer in $repo" }
$setup = Join-Path $env:TEMP $asset.name
Invoke-WebRequest $asset.browser_download_url -OutFile $setup
Start-Process $setup -Wait
Say "Xong. Mở GitHub CLI Switch từ menu Start." "Done. Open GitHub CLI Switch from the Start menu."

# ==============================================================================
# EVEREST PASAL - CLIENT REPOSITORY AUTOMATED PUSH TOOL
# Target Organization: Everest-Pasal
# Author: nirmal9089 <nirmal@everestpasal.com>
# Repositories:
#   1. https://github.com/Everest-Pasal/EP-Admin-WebPanel.git
#   2. https://github.com/Everest-Pasal/EP-Vendor-WebPanel.git
#   3. https://github.com/Everest-Pasal/EP-Customer-WebPanel.git
#   4. https://github.com/Everest-Pasal/EP-Customer-Application.git
# ==============================================================================

param (
    [Parameter(Mandatory=$false)]
    [string]$Org = "Everest-Pasal",

    [Parameter(Mandatory=$false)]
    [string]$GitUser = "nirmal9089",

    [Parameter(Mandatory=$false)]
    [string]$GitEmail = "nirmal@everestpasal.com",

    [Parameter(Mandatory=$false)]
    [string]$Token = "",

    [Parameter(Mandatory=$false)]
    [string]$TargetRepo = "ALL" # ALL | Admin | Vendor | CustomerWeb | CustomerApp
)

Write-Host "================================================================" -ForegroundColor Cyan
Write-Host " Everest Pasal - Client Repositories Push Tool" -ForegroundColor Cyan
Write-Host " Organization: $Org" -ForegroundColor Green
Write-Host " Author:       $GitUser <$GitEmail>" -ForegroundColor Green
Write-Host "================================================================" -ForegroundColor Cyan

# Check if token is passed via environment or prompt if in interactive session
if (-not $Token -and $env:GITHUB_TOKEN) {
    $Token = $env:GITHUB_TOKEN
    Write-Host "Using GitHub Token from GITHUB_TOKEN environment variable." -ForegroundColor Gray
}

if (-not $Token) {
    Write-Host "`n[NOTE] If Windows Git Credential Manager has cached an old account (e.g. dynamatrixsolution-hash)," -ForegroundColor Yellow
    Write-Host "       GitHub will return 'Repository not found' on private repos." -ForegroundColor Yellow
    Write-Host "       Providing a GitHub Personal Access Token (PAT) avoids this issue completely.`n" -ForegroundColor Yellow
    
    $inputToken = Read-Host "Enter GitHub Personal Access Token for $GitUser (or press Enter for browser auth)"
    if ($inputToken) {
        $Token = $inputToken.Trim()
    }
}

$repos = @(
    @{
        Name = "EP-Admin-WebPanel"
        Path = "client-repos/EP-Admin-WebPanel"
        Description = "Admin Control Center Web Panel"
    },
    @{
        Name = "EP-Vendor-WebPanel"
        Path = "client-repos/EP-Vendor-WebPanel"
        Description = "Vendor Seller Center Web Panel"
    },
    @{
        Name = "EP-Customer-WebPanel"
        Path = "client-repos/EP-Customer-WebPanel"
        Description = "Customer E-Commerce Storefront Web Panel"
    },
    @{
        Name = "EP-Customer-Application"
        Path = "client-repos/EP-Customer-Application"
        Description = "Customer Mobile Application & PWA"
    }
)

$successCount = 0
$failCount = 0

foreach ($repo in $repos) {
    if ($TargetRepo -ne "ALL" -and $repo.Name -notlike "*$TargetRepo*") {
        continue
    }

    $repoDir = Join-Path $PSScriptRoot $repo.Path
    # Clean remote URL for display and git config
    $canonicalUrl = "https://github.com/$Org/$($repo.Name).git"
    $userRemoteUrl = "https://${GitUser}@github.com/$Org/$($repo.Name).git"

    Write-Host "`n----------------------------------------------------------------" -ForegroundColor Yellow
    Write-Host "Processing: $($repo.Name) ($($repo.Description))" -ForegroundColor Green
    Write-Host "Target:     $canonicalUrl" -ForegroundColor Gray
    Write-Host "Directory:  $repoDir" -ForegroundColor Gray
    Write-Host "----------------------------------------------------------------" -ForegroundColor Yellow

    if (-not (Test-Path $repoDir)) {
        Write-Host "Directory $repoDir does not exist. Run 'node scripts/distribute-client-repos.js' first." -ForegroundColor Red
        $failCount++
        continue
    }

    Push-Location $repoDir
    try {
        # Initialize Git if not present
        if (-not (Test-Path ".git")) {
            Write-Host "Initializing new git repository..." -ForegroundColor Cyan
            git init
            git branch -M main
        }

        # Set specific user identity
        git config user.name "$GitUser"
        git config user.email "$GitEmail"

        # Determine push destination URL
        if ($Token) {
            $pushDestination = "https://${GitUser}:${Token}@github.com/$Org/$($repo.Name).git"
        } else {
            # Including the username forces Git Credential Manager to prompt/use $GitUser instead of defaulting to cached user
            $pushDestination = $userRemoteUrl
        }

        # Set origin remote cleanly (without exposing token in git config)
        $existingRemote = git remote get-url origin 2>$null
        if ($LASTEXITCODE -eq 0 -and $existingRemote) {
            git remote set-url origin $userRemoteUrl
        } else {
            git remote add origin $userRemoteUrl
        }

        # Stage and commit
        Write-Host "Staging files..." -ForegroundColor Cyan
        git add .
        $status = git status --porcelain
        if ($status) {
            git commit --author="$GitUser <$GitEmail>" -m "feat: initial release of $($repo.Name)"
            Write-Host "Committed changes for $($repo.Name)." -ForegroundColor Green
        } else {
            Write-Host "Working tree clean. Ready to push." -ForegroundColor Gray
        }

        # Push to remote
        Write-Host "Pushing $($repo.Name) to $Org/$($repo.Name) (main)..." -ForegroundColor Cyan
        
        # Execute push
        $pushOutput = git push $pushDestination main:refs/heads/main --force 2>&1
        $pushOutputStr = $pushOutput | Out-String

        if ($LASTEXITCODE -eq 0) {
            Write-Host "✓ Successfully pushed $($repo.Name) to $canonicalUrl!" -ForegroundColor Green
            $successCount++
        } else {
            Write-Host "✗ Push failed for $($repo.Name)." -ForegroundColor Red
            Write-Host $pushOutputStr -ForegroundColor DarkRed
            $failCount++
        }
    } finally {
        Pop-Location
    }
}

Write-Host "`n================================================================" -ForegroundColor Cyan
Write-Host " SUMMARY: $successCount succeeded, $failCount failed." -ForegroundColor $(if ($failCount -eq 0) { "Green" } else { "Yellow" })
if ($failCount -gt 0) {
    Write-Host "`nTroubleshooting 'Repository not found' / 403 Forbidden:" -ForegroundColor Yellow
    Write-Host "1. Create a GitHub Personal Access Token (PAT) with 'repo' scope at:" -ForegroundColor Gray
    Write-Host "   https://github.com/settings/tokens" -ForegroundColor Gray
    Write-Host "2. Re-run this script passing the token:" -ForegroundColor Gray
    Write-Host "   .\push-to-client-repos.ps1 -Token <YOUR_GITHUB_TOKEN>" -ForegroundColor White
    Write-Host "3. Alternatively, clear cached Windows credentials for github.com by running:" -ForegroundColor Gray
    Write-Host "   cmdkey /delete:LegacyGeneric:target=git:https://github.com" -ForegroundColor White
    Write-Host "   and sign into GitHub as '$GitUser' when prompted." -ForegroundColor Gray
}
Write-Host "================================================================" -ForegroundColor Cyan

<#
.SYNOPSIS
  Pre-push and GitHub professionalism auditor for the github-craft skill.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File audit-github-repo.ps1 -RepoPath "."
  powershell -ExecutionPolicy Bypass -File audit-github-repo.ps1 -Owner "Mufath"
#>
param(
  [string]$RepoPath = "",
  [string]$Owner = ""
)

$ErrorActionPreference = "Stop"
$issues = New-Object System.Collections.Generic.List[string]
$emdash = [char]0x2014

function Add-Issue([string]$msg) {
  $issues.Add($msg)
  Write-Output "[ISSUE] $msg"
}

function Add-Pass([string]$msg) {
  Write-Output "[OK]    $msg"
}

if ($RepoPath -ne "") {
  $fullPath = (Resolve-Path $RepoPath).Path
  Write-Output "=== Local Repository Audit: $fullPath ==="

  # 1. Required root files
  if (Test-Path (Join-Path $fullPath "LICENSE")) { Add-Pass "LICENSE present" }
  else { Add-Issue "Missing root LICENSE file" }

  if (Test-Path (Join-Path $fullPath ".gitignore")) { Add-Pass ".gitignore present" }
  else { Add-Issue "Missing root .gitignore file" }

  if (Test-Path (Join-Path $fullPath "README.md")) { Add-Pass "README.md present" }
  else { Add-Issue "Missing README.md" }

  # 2. Scan README files for em-dashes, boilerplate, and broken file:/// links
  foreach ($doc in @("README.md", "README.id.md")) {
    $docPath = Join-Path $fullPath $doc
    if (-not (Test-Path $docPath)) { continue }
    $content = [System.IO.File]::ReadAllText($docPath)

    $emCount = ([regex]::Matches($content, $emdash)).Count
    if ($emCount -gt 0) { Add-Issue "$doc contains $emCount em-dash character(s)" }
    else { Add-Pass "$doc has zero em-dashes" }

    if ($content -match "file:///") { Add-Issue "$doc contains broken local file:/// link(s)" }
    else { Add-Pass "$doc has no local file:/// links" }

    if ($content -match "bootstrapped with \[`create-next-app`\]|This is a \[Next\.js\]\(https://nextjs\.org\) project") {
      Add-Issue "$doc still contains default create-next-app boilerplate"
    }
  }

  # 3. Git tracked hygiene checks
  if (Test-Path (Join-Path $fullPath ".git")) {
    Push-Location $fullPath
    try {
      $tracked = git ls-files
      $badPatterns = @(
        "^node_modules/",
        "^dist/",
        "^\.next/",
        "^venv/",
        "^\.venv/",
        "^\.env$",
        "^\.env\.local$",
        "^\.dev\.vars$",
        "\.db$",
        "\.sqlite3?$",
        "\.exe$",
        "\.dll$",
        "\.tsbuildinfo$",
        "(^|/)temp_[^/]+$"
      )
      $badHits = @()
      $largeHits = @()
      $hasShellScript = $false
      $hasBatScript = $false
      foreach ($f in $tracked) {
        if ($f -match "\.(sh|command)$") { $hasShellScript = $true }
        if ($f -match "\.bat$") { $hasBatScript = $true }
        foreach ($pat in $badPatterns) {
          if ($f -match $pat) { $badHits += $f; break }
        }
        $localFile = Join-Path $fullPath $f
        if (Test-Path -LiteralPath $localFile -PathType Leaf) {
          $len = (Get-Item -LiteralPath $localFile).Length
          if ($len -gt 52428800) { $largeHits += "$f ($([math]::Round($len / 1MB, 1)) MB)" }
        }
      }
      if ($badHits.Count -gt 0) {
        $sample = ($badHits | Select-Object -First 5) -join ", "
        Add-Issue "Tracked bloat/secret/binary/scratch files detected ($($badHits.Count)): $sample"
      } else {
        Add-Pass "No tracked node_modules, build outputs, local DBs, executables, temp files, or .env files"
      }
      if ($largeHits.Count -gt 0) {
        $sample = ($largeHits | Select-Object -First 5) -join ", "
        Add-Issue "Tracked files larger than 50 MB detected ($($largeHits.Count)): $sample"
      }
      if ($hasShellScript -and $hasBatScript -and -not (Test-Path (Join-Path $fullPath ".gitattributes"))) {
        Add-Issue "Repo tracks both POSIX (.sh/.command) and Windows (.bat) scripts but lacks .gitattributes EOL pinning"
      }

      # Check disabled Next.js build gates
      foreach ($cfg in @("next.config.ts", "next.config.mjs", "next.config.js")) {
        if (Test-Path $cfg) {
          $cfgText = Get-Content $cfg -Raw
          if ($cfgText -match "ignoreBuildErrors\s*:\s*true|ignoreDuringBuilds\s*:\s*true") {
            Add-Issue "$cfg disables TypeScript or ESLint build gates (ignoreBuildErrors/ignoreDuringBuilds)"
          } else {
            Add-Pass "$cfg keeps TypeScript and ESLint build gates enabled"
          }
        }
      }

      # Check env usage vs .env.example
      $hasEnvExample = (Test-Path ".env.example") -or (Test-Path ".dev.vars.example")
      $usesEnv = $false
      if (Test-Path "prisma\schema.prisma") {
        if ((Get-Content "prisma\schema.prisma" -Raw) -match 'env\("') { $usesEnv = $true }
      }
      if ($usesEnv -and -not $hasEnvExample) {
        Add-Issue "Repository uses environment variables in Prisma schema but lacks .env.example"
      }

      # Check SQL files for disabled Row Level Security
      $rlsOffHits = @()
      foreach ($f in ($tracked | Where-Object { $_ -match '\.sql$' })) {
        if (-not (Test-Path $f)) { continue }
        $lines = Get-Content $f
        for ($i = 0; $i -lt $lines.Count; $i++) {
          $line = $lines[$i]
          if ($line -match '^\s*--') { continue }
          if ($line -match '\bdisable\s+row\s+level\s+security\b') {
            $rlsOffHits += "$f`:$($i + 1)"
          }
        }
      }
      if ($rlsOffHits.Count -gt 0) {
        $sample = ($rlsOffHits | Select-Object -First 5) -join ", "
        Add-Issue "SQL file disables Row Level Security ($($rlsOffHits.Count)): $sample"
      }

      # Check non-test source files for hardcoded default secret constants
      $secretFallbackHits = @()
      $srcFiles = $tracked | Where-Object {
        $_ -match '\.(ts|tsx|js|jsx|mjs|cjs)$' -and
        $_ -notmatch '(^|/)(examples?|tests?|__tests__|docs)/' -and
        $_ -notmatch '\.(test|spec)\.'
      }
      foreach ($f in $srcFiles) {
        if (-not (Test-Path $f)) { continue }
        $lines = Get-Content $f
        for ($i = 0; $i -lt $lines.Count; $i++) {
          $line = $lines[$i]
          if ($line -match '^\s*(//|\*)') { continue }
          if ($line -match '\bDEFAULT_[A-Z0-9_]*(SECRET|API_KEY|PASSWORD|PIN)\s*=\s*[''"][^''"]+[''"]') {
            $secretFallbackHits += "$f`:$($i + 1)"
          }
        }
      }
      if ($secretFallbackHits.Count -gt 0) {
        $sample = ($secretFallbackHits | Select-Object -First 5) -join ", "
        Add-Issue "Hardcoded default secret constant detected ($($secretFallbackHits.Count)): $sample"
      }
    } finally {
      Pop-Location
    }
  }
}

if ($Owner -ne "") {
  Write-Output "=== GitHub Account Audit: $Owner ==="
  $repos = gh api "/users/$Owner/repos?per_page=100" | ConvertFrom-Json
  foreach ($r in $repos) {
    $name = $r.name
    if ([string]::IsNullOrWhiteSpace($r.description)) {
      Add-Issue "$name : missing GitHub description"
    } elseif ($r.description.Contains($emdash)) {
      Add-Issue "$name : GitHub description contains em-dash"
    }

    if (-not $r.topics -or $r.topics.Count -lt 3) {
      $cnt = if ($r.topics) { $r.topics.Count } else { 0 }
      Add-Issue "$name : only $cnt topic(s) configured (recommend 5-9)"
    }

    if (-not [string]::IsNullOrWhiteSpace($r.homepage) -and $r.homepage -notmatch "^https://") {
      Add-Issue "$name : homepage '$($r.homepage)' missing https:// prefix"
    }

    if (-not $r.license -or [string]::IsNullOrWhiteSpace($r.license.spdx_id)) {
      Add-Issue "$name : no detected LICENSE"
    }

    $runs = (gh api "/repos/$Owner/$name/actions/runs?per_page=1" | ConvertFrom-Json).workflow_runs
    if ($runs -and $runs.Count -gt 0) {
      $latest = $runs[0]
      if ($latest.status -eq "completed" -and $latest.conclusion -ne "success") {
        Add-Issue "$name : latest workflow '$($latest.name)' failed ($($latest.conclusion))"
      }
    }
  }
  if ($issues.Count -eq 0) {
    Add-Pass "All $($repos.Count) public repositories passed GitHub metadata and CI checks"
  }
}

Write-Output ""
if ($issues.Count -eq 0) {
  Write-Output "AUDIT PASSED: 0 issues found."
  exit 0
} else {
  Write-Output "AUDIT FINISHED: $($issues.Count) issue(s) found."
  exit 1
}

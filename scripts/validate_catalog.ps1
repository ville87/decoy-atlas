$root = Split-Path -Parent $PSScriptRoot
$errors = @()

function Read-Catalog([string]$Name) {
    $path = Join-Path $root "data\$Name.json"
    $data = Get-Content $path -Raw | ConvertFrom-Json
    return @($data)
}

$techniques = Read-Catalog "techniques"
$scenarios = Read-Catalog "scenarios"
$mechanisms = Read-Catalog "mechanisms"
$projects = Read-Catalog "projects"

$requirements = @{
    techniques=@("id","name","tactics","platforms","summary","url","mechanismIds","scenarioIds","lastVerified")
    scenarios=@("id","title","summary","startingPosition","environment","techniqueIds","mechanismIds","assumptions","lastVerified")
    mechanisms=@("id","name","summary","goal","howItWorks","example","implementation","detection","limitations","projectIds","techniqueIds","scenarioIds","sources","lastVerified")
    projects=@("id","name","description","useCases","categories","platforms","protocols","documentationUrl","license","maintenance","mechanismIds","scenarioIds","sources","lastVerified")
}

function Check-Entries([string]$CatalogName, [object[]]$Entries) {
    $seen = @{}
    for ($i = 0; $i -lt $Entries.Count; $i++) {
        $entry = $Entries[$i]
        $names = @($entry.PSObject.Properties.Name)
        foreach ($field in $requirements[$CatalogName]) {
            if ($names -notcontains $field) {
                $script:errors += "${CatalogName}/$($entry.id): missing required field '$field'"
            }
        }
        if ($entry.id) {
            if ($seen.ContainsKey([string]$entry.id)) {
                $script:errors += "${CatalogName}: duplicate id '$($entry.id)'"
            } else {
                $seen[[string]$entry.id] = $true
            }
        }
        if ($entry.lastVerified -and ([string]$entry.lastVerified -notmatch '^\d{4}-\d{2}-\d{2}$')) {
            $script:errors += "${CatalogName}/$($entry.id): lastVerified must be YYYY-MM-DD"
        }
    }
}

Check-Entries "techniques" $techniques
Check-Entries "scenarios" $scenarios
Check-Entries "mechanisms" $mechanisms
Check-Entries "projects" $projects

function Check-Refs([string]$SourceName, [object[]]$SourceEntries, [string]$Field, [object[]]$TargetEntries) {
    $validIds = @()
    for ($i = 0; $i -lt $TargetEntries.Count; $i++) { $validIds += [string]$TargetEntries[$i].id }
    for ($i = 0; $i -lt $SourceEntries.Count; $i++) {
        $entry = $SourceEntries[$i]
        $names = @($entry.PSObject.Properties.Name)
        if ($names -contains $Field) {
            $property = $entry.PSObject.Properties | Where-Object { $_.Name -eq $Field } | Select-Object -First 1
            foreach ($ref in @($property.Value)) {
                if ($ref -and $validIds -notcontains [string]$ref) {
                    $script:errors += "${SourceName}/$($entry.id): broken $Field reference '$ref'"
                }
            }
        }
    }
}

Check-Refs "techniques" $techniques "mechanismIds" $mechanisms
Check-Refs "techniques" $techniques "scenarioIds" $scenarios
Check-Refs "scenarios" $scenarios "techniqueIds" $techniques
Check-Refs "scenarios" $scenarios "mechanismIds" $mechanisms
Check-Refs "scenarios" $scenarios "projectIds" $projects
Check-Refs "mechanisms" $mechanisms "projectIds" $projects
Check-Refs "mechanisms" $mechanisms "techniqueIds" $techniques
Check-Refs "mechanisms" $mechanisms "scenarioIds" $scenarios
Check-Refs "projects" $projects "mechanismIds" $mechanisms
Check-Refs "projects" $projects "scenarioIds" $scenarios

$minimums = @(@("techniques",$techniques,15),@("scenarios",$scenarios,6),@("mechanisms",$mechanisms,12),@("projects",$projects,8))
foreach ($minimum in $minimums) {
    if ($minimum[1].Count -lt $minimum[2]) { $errors += "$($minimum[0]): initial catalog must contain at least $($minimum[2]) entries" }
}

if ($errors.Count -gt 0) {
    Write-Host "Catalog validation failed:" -ForegroundColor Red
    foreach ($error in $errors) { Write-Host "- $error" }
    exit 1
}

Write-Host "Catalog validation passed: $($techniques.Count) techniques, $($scenarios.Count) scenarios, $($mechanisms.Count) mechanisms, $($projects.Count) projects."

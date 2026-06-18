# Fix FK columns in all entity files by adding type: 'uuid' to @Column() on *Id properties
$ErrorActionPreference = "Stop"
$root = "D:\Systems\ISO Systems\ims-platform\backend\apps\api\src\modules"
$entityFiles = Get-ChildItem -Path $root -Filter "*.entity.ts" -Recurse

$fixedCount = 0
$fixedFiles = @()

foreach ($entityFile in $entityFiles) {
    $lines = Get-Content -Path $entityFile.FullName
    $modified = $false
    $newLines = @()
    $i = 0

    while ($i -lt $lines.Count) {
        $line = $lines[$i]
        
        # Check if current line is an @Column decorator without type
        if ($line -match '^\s*@Column\(([^)]*)\)\s*$') {
            $argsPart = $Matches[1]
            
            # Skip if type is already specified
            if ($argsPart -notmatch '\btype\s*:') {
                
                # Look ahead to find the property name (skip other decorator lines)
                $propIdx = $i + 1
                $propLine = $null
                
                while ($propIdx -lt $lines.Count) {
                    $lookahead = $lines[$propIdx]
                    # Skip comment and decorator lines
                    if ($lookahead.TrimStart() -match '^(@|//|/\*)') {
                        $propIdx++
                        continue
                    }
                    $propLine = $lookahead
                    break
                }
                
                if ($propLine) {
                    # Check if property is a FK column
                    $isFk = $false
                    if ($propLine -match '^\s*(\w+Id)\s*[:;]') {
                        $isFk = $true
                        $propName = $Matches[1]
                    }
                    elseif ($propLine -match '^\s*(entityId|sourceId|configId)\s*[:;]') {
                        $isFk = $true
                        $propName = $Matches[1]
                    }
                    
                    if ($isFk) {
                        # Don't add uuid type if the column has a 'default' value
                        if ($argsPart -notmatch '\bdefault\b') {
                            $modified = $true
                            if ([string]::IsNullOrWhiteSpace($argsPart)) {
                                # @Column() -> @Column({ type: 'uuid' })
                                $line = $line -replace '@Column\(\)', "@Column({ type: 'uuid' })"
                            }
                            else {
                                # Add type: 'uuid' as first option
                                $newArgs = $argsPart -replace '^\s*\{\s*', "{ type: 'uuid', "
                                $line = "  @Column($newArgs)"
                            }
                        }
                    }
                }
            }
        }
        
        $newLines += $line
        $i++
    }
    
    if ($modified) {
        $newContent = $newLines -join "`r`n"
        Set-Content -Path $entityFile.FullName -Value $newContent -NoNewline
        $fixedCount++
        $fixedFiles += $entityFile.Name
        Write-Host "Fixed: $($entityFile.Name)"
    }
}

Write-Host ""
Write-Host "Total files fixed: $fixedCount"
if ($fixedFiles.Count -gt 0) {
    $fixedFiles | ForEach-Object { Write-Host "  $_" }
}

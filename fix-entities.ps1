# Fix entity type issues in TypeORM entity files
# Handles: 1) Nullable columns without explicit type (string->varchar, Date->timestamp, number->integer)
#          2) FK columns (*Id) without explicit type='uuid'

$entities = Get-ChildItem -Path "D:\Systems\ISO Systems\ims-platform\backend\apps\api\src\modules" -Filter "*.entity.ts" -Recurse
$count = 0

foreach ($file in $entities) {
    $content = Get-Content $file.FullName -Raw
    $original = $content
    
    # Fix 1: Date | null without explicit type -> add type: 'timestamp'
    $content = $content -replace '@Column\(\{ nullable: true \}\)[\r\n]+\s+(\w+): Date \| null', '@Column({ type: ''timestamp'', nullable: true })`n  $1: Date | null'
    
    # Fix 2: string | null without explicit type -> add type: 'varchar'
    $content = $content -replace '@Column\(\{ nullable: true \}\)[\r\n]+\s+(\w+): string \| null', '@Column({ type: ''varchar'', nullable: true })`n  $1: string | null'
    
    # Fix 3: number | null without explicit type -> add type: 'integer'
    $content = $content -replace '@Column\(\{ nullable: true \}\)[\r\n]+\s+(\w+): number \| null', '@Column({ type: ''integer'', nullable: true })`n  $1: number | null'

    # Fix 4: boolean | null without explicit type -> add type: 'boolean'
    $content = $content -replace '@Column\(\{ nullable: true \}\)[\r\n]+\s+(\w+): boolean \| null', '@Column({ type: ''boolean'', nullable: true })`n  $1: boolean | null'

    # Note: FK column fixes (type: 'uuid') are handled by fix-fk-uuid.ps1
    
    if ($content -ne $original) {
        $count++
        Set-Content -Path $file.FullName -Value $content -NoNewline
        Write-Host "Fixed types: $($file.Name)"
    }
}
Write-Host "Total files fixed: $count"

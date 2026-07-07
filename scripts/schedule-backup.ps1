# IMS Platform - Schedule Database Backups (Windows Task Scheduler)
# Run this script as Administrator to schedule daily backups

$ScriptPath = Join-Path $PSScriptRoot "..\database\backup-db.ps1"
$TaskName = "IMS-DailyBackup"
$Action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$ScriptPath`""
$Trigger = New-ScheduledTaskTrigger -Daily -At "02:00AM"
$Settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
$Principal = New-ScheduledTaskPrincipal -UserId "SYSTEM" -LogonType ServiceAccount -RunLevel Highest

Register-ScheduledTask -TaskName $TaskName -Action $Action -Trigger $Trigger -Settings $Settings -Principal $Principal -Force

Write-Host "✅ Daily backup scheduled: $TaskName runs daily at 02:00 AM"
Write-Host "   Backups saved to: $PSScriptRoot\..\database\backups\"

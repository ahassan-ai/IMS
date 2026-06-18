Set-Location "D:\Systems\ISO Systems\ims-platform\backend"
$logFile = "D:\Systems\ISO Systems\ims-platform\backend\backend-console.log"
$errFile = "D:\Systems\ISO Systems\ims-platform\backend\backend-error.log"
node dist/apps/api/main *>> "$logFile"

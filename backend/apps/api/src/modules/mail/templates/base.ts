export function baseTemplate(title: string, body: string): string {
  return `
<!DOCTYPE html>
<html dir="ltr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  body{margin:0;padding:0;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;background:#f4f4f6;color:#333}
  .container{max-width:600px;margin:40px auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08)}
  .header{background:#1a56db;padding:24px 32px}
  .header h1{margin:0;color:#fff;font-size:20px;font-weight:600}
  .body{padding:32px}
  .footer{background:#f9fafb;padding:16px 32px;font-size:12px;color:#6b7280;text-align:center;border-top:1px solid #e5e7eb}
  .footer a{color:#1a56db;text-decoration:none}
</style></head>
<body>
<div class="container">
  <div class="header"><h1>${title}</h1></div>
  <div class="body">${body}</div>
  <div class="footer">
    <p>IMS Platform &mdash; Integrated Management System</p>
    <p>This is an automated message. Please do not reply directly.</p>
  </div>
</div>
</body>
</html>`;
}

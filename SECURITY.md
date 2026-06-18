# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.x     | :white_check_mark: |

## Reporting a Vulnerability

Report vulnerabilities by emailing **security@ims-system.com**.

Please include:
- Description of the vulnerability
- Steps to reproduce
- Affected version(s)
- Any proof of concept (if available)

You should receive a response within **48 hours**. If the issue is confirmed, a fix will be released as soon as possible.

## Security Practices

- **JWT Secrets**: Must be at least 32 characters. Never commit `.env` files.
- **Database Passwords**: Min 8 characters, set via environment variables.
- **Helmet**: Security headers enabled via `helmet` middleware.
- **CORS**: Restricted to allowed origins from `CORS_ORIGINS` env var.
- **Rate Limiting**: 100 requests/60s global, 5 requests/60s on auth endpoints.
- **Input Validation**: All inputs validated via `class-validator` DTOs.
- **No Secrets in Code**: All credentials passed through environment variables.

# Workflow Documentation

## Audit Lifecycle (7 states)
`planned → in_progress → completed → reviewed → closed`

## NCR Workflow (5 states)
`open → investigation → corrective_action → verification → closed`

## CAPA Workflow (6 states)
`identified → analysis → action_planned → implemented → effectiveness_check → closed`

## Authentication Flow
1. User provides credentials → JWT access + refresh tokens issued
2. Access token used for API calls (short-lived: 1d default)
3. Refresh token used to obtain new access tokens (long-lived: 7d)
4. Account lockout after configurable failed login attempts

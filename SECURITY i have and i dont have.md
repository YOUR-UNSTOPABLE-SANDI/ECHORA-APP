**Have**
- 144-bit random access codes (SHA-256 hashed, shown once)
- Pseudonymous visitor tokens (SHA-256 hashed)
- Forced RLS on all tables (`anon`/`authenticated` revoked)
- Service-role access restricted to the Edge Function
- Duplicate-reply unique constraint and self-reply DB trigger
- Per-token and global rate limits (`consume_rate_limit_v2`)
- Risk-triggered Cloudflare Turnstile with server-side verification
- Exact `APP_ORIGINS` CORS allowlist
- 16 KiB body limit, strict UTF-8, NFC normalization, control-char rejection
- XSS protection via DOM `textContent` rendering
- `Cache-Control: no-store` and `X-Content-Type-Options: nosniff`
- Expired rate-limit row pruning

**Don't have**
- User accounts, login, or MFA
- IP-based rate limiting or bot blocking
- Access code recovery or revocation
- Self-service edit or delete
- In-product report button or moderation queue
- Automated content/toxicity/PII moderation
- Automatic expiry/retention for thoughts and replies
- Content Security Policy (CSP) header in static hosting config
- Age verification
- Encryption at rest beyond provider defaults (no E2EE)
- Verified/published monitored safety & privacy contact channel
- Automated abuse alerts or security audit logging in app logic


| Don't Have | Rate | Priority (Do First → Last) |
| --- | --- | --- |
| Verified/published monitored safety & privacy contact channel | Easy | 1 — Highest (required before public launch for legal/safety requests) |
| Content Security Policy (CSP) header in static hosting config (`vercel.json`) | Easy | 2 — High (cheap, strong extra XSS & script-injection defense) |
| Automatic expiry/retention for thoughts and replies | Easy–Medium | 3 — High (limits long-term PII exposure and storage bloat) |
| In-product report button & moderation queue | Medium | 4 — High (essential for handling doxxing, harassment, or illegal content) |
| Automated content/toxicity/PII moderation | Medium | 5 — Medium–High (catches sensitive data or abuse before it reaches strangers) |
| Self-service delete (e.g., via access code) | Medium | 6 — Medium (lets users remove accidental PII immediately) |
| Automated abuse alerts or security audit logging | Medium | 7 — Medium (visibility into attacks, spikes, and incidents) |
| IP-based rate limiting or bot blocking | Medium | 8 — Medium (stops token-reset bypasses; requires privacy-policy update) |
| Access code revocation/rotation | Medium | 9 — Low–Medium (useful if a code leaks, less urgent than deletion) |
| Age verification | Medium–Hard | 10 — Low–Medium (depends on jurisdiction and audience policy) |
| End-to-end encryption (E2EE) beyond provider defaults | Hard | 11 — Lowest (conflicts with anonymous discovery and moderation workflows) |
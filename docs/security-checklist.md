# Security Checklist v0.1 (OWASP Top 10, 2021)

| Risk | What we did | Where | Test |
|---|---|---|---|
| A01 Broken access control | RBAC on every route; server re-checks role and status from the DB on every request; ownership filters (userId, supplierId); 404 instead of 403 for others' data | middleware/auth.js, controllers | smoke tests in M2, M4, M6, M7, M8 |
| A02 Cryptographic failures | bcrypt cost 12; JWT HS256 with a 32+ character secret; secrets only in .env | auth.controller.js, config/env.js | auth.smoke.test.js |
| A03 Injection | Zod strict schemas (strings only, no operators); regex-escaped search; ObjectId format checks | validators/ | NoSQL and query-string injection tests |
| A04 Insecure design | Citation-gated data; demo data blocked from real users; suppliers verified before listing; sensitivity and warnings shown to users | models, seed scripts | model and API tests |
| A05 Security misconfiguration | Helmet; strict CORS origin; NODE_ENV allow-list; body size limit; no-store on API; test mode only by explicit NODE_ENV=test | app.js, env.js | hardening.smoke.test.js |
| A06 Vulnerable components | npm audit and pip-audit before each release | server, client, ml-service | record date and result |
| A07 Authentication failures | Rate limits; generic login error; dummy hash to equalise timing; 1-hour tokens; password rules | auth routes | brute-force demo |
| A08 Integrity failures | Seed pipeline is all-or-nothing; four-eyes data check; JWT algorithm pinned | scripts/, auth.js | alg-none test |
| A09 Logging and monitoring | Audit log with actor, action, target, IP; admin viewer; 180-day retention | AuditLog, /api/admin/audit | hardening tests |
| A10 SSRF | The ML URL comes from our own .env, never from a request | selection.controller.js | review |

## Known limitations
- Token in localStorage: an XSS bug could steal it. Upgrade path: httpOnly cookie plus CSRF protection.
- Rate limiter counters are in memory: they reset on restart and are not shared across server copies.
- The audit log is in the same database as the data.
- No password reset or email verification in this MVP.
- Supplier verification is a manual check outside the app.

## Test mode
`NODE_ENV=test` switches the rate limiters off so test files can run back to back. It must never be set on a deployed server.

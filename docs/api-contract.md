# API Contract (final, as implemented)

Base path `/api`. Success: `{ "success": true, "data": {...} }`. Error: `{ "success": false, "error": { "code", "message", "details"? } }`.
`details` items have the shape `{ "field", "message" }`. All `/api` responses send `Cache-Control: no-store`.
Authentication: `Authorization: Bearer <JWT>` (HS256, 1 hour). The server re-reads the user from the database on every request.

| Method and path | Role | Notes |
|---|---|---|
| GET /api/health | public | Server status |
| GET /api/health/ml | admin | ML service link status |
| POST /api/auth/register | public | `{ name, email, password, role: engineer or supplier }`. 409 if the email exists |
| POST /api/auth/login | public | Returns `{ token, user }`. Generic 401 for wrong email or password. 403 if blocked |
| GET /api/auth/me | any logged-in | Current user |
| GET /api/materials | any logged-in | Query: category, application, q, page, limit, admin-only includeDemo. Non-admins never receive demo materials |
| GET /api/materials/compare | any logged-in | `?ids=a,b,c` (2 to 4 distinct ids). Declared before `/:id` |
| GET /api/materials/:id | any logged-in | Demo materials return 404 for non-admins |
| POST /api/materials | admin | Full body, no isDemo field. 201 |
| PUT /api/materials/:id | admin | Full body replaces the material. Demo materials return 409 |
| DELETE /api/materials/:id | admin | 409 if products reference it, or if it is a demo material |
| GET /api/admin/users | admin | Query: role, status, page, limit |
| PATCH /api/admin/users/:id/status | admin | `{ status: active or blocked }`. Admins cannot be blocked, nobody can change their own status |
| GET /api/admin/suppliers | admin | Query: verified, page, limit |
| PATCH /api/admin/suppliers/:id/verification | admin | `{ verified: true or false }` |
| GET /api/admin/audit | admin | Query: action (UPPER_SNAKE), page, limit (max 100). Read-only. Records expire after 180 days |
| POST /api/selections | engineer, admin | `{ application, weights{5 keys, 0-100}, constraints?, strengthBasisFilter?, includeDemo? }`. Candidates are read from the database. 404 if no material, 503 if the ML service is down |
| GET /api/selections | engineer, admin | Own selections only |
| GET /api/selections/:id | engineer, admin | Own selection only, otherwise 404 |
| DELETE /api/selections/:id | engineer, admin | Own selection only |
| GET /api/suppliers/me | supplier | `{ supplier }` or null |
| PUT /api/suppliers/me | supplier | `{ company }` only. Changing the name resets `verified` |
| GET /api/products | any logged-in | `?materialId=` required. Offers from verified suppliers with active accounts, cheapest first |
| GET /api/products/mine | supplier | Own listings |
| POST /api/products | verified supplier | `{ materialId, grade, price (INR, max 2 decimals), unit, stock }` |
| PUT /api/products/:id | verified supplier | `{ grade, price, unit, stock }`, own product only |
| DELETE /api/products/:id | supplier | Own product only, allowed while unverified |

## Internal (ML service, not for browsers)
| Method and path | Caller | Notes |
|---|---|---|
| GET /internal/ping | Express only, header `x-internal-key` | Liveness |
| POST /internal/rank | Express only, header `x-internal-key` | Body: `{ candidates[{ materialId, name, strengthBasis, properties }], weights, constraints?, strengthBasisFilter?, includeSensitivity? }`. Returns `{ method, weightsUsed, excluded[], ranking[], warnings[], sensitivity? }`. 401 bad key, 422 invalid input |

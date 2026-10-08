# SECURITY_REPORT.md
## Security Vulnerability & Compliance Audit Report

**Auditor:** Principal Security Auditor  
**Scope:** Express API Server (`server.ts`), Authentication Flow (`src/components/AuthPage.tsx`), Database Schema (`prisma/schema.prisma`), Environment Configurations (`.env`).

---

### Security Vulnerability Summary Table

| Security Check | Implemented? | Identified Vulnerability / Risk Description | Severity Rank |
| :--- | :---: | :--- | :---: |
| **JWT / Session Tokens** | **NO** | Authentication endpoints (`/api/auth/login`, `/api/auth/register`) return raw user JSON objects without issuing JWT tokens or HTTP-Only session cookies. | **CRITICAL** |
| **Password Hashing** | **NO** | User passwords are saved as raw, unhashed strings in memory (`server.ts:381`). No bcrypt, Argon2, or PBKDF2 hashing algorithm is applied. | **CRITICAL** |
| **Role-Based Access Control (RBAC)** | **NO** | Admin endpoints (e.g., updating booking statuses, altering customer CRM profiles, adding custom policies) lack authorization middleware. Any user can call admin routes. | **CRITICAL** |
| **API Keys & Secrets Management** | **YES** | `GEMINI_API_KEY` is kept strictly server-side in `server.ts` via `process.env`. Never exposed to client browser. | **PASSED** |
| **SQL Injection Protection** | **YES** | Prepared statements provided by Prisma ORM. Server routes use sanitized JavaScript objects. | **PASSED** |
| **Cross-Site Scripting (XSS)** | **YES** | React JSX automatically escapes dynamic string bindings. DOMPurify used for rich HTML rendering in markdown. | **PASSED** |
| **CSRF Protection** | **NO** | Express server lacks CSRF tokens or `SameSite` cookie restrictions on state-changing state mutations (`POST`, `PATCH`, `DELETE`). | **HIGH** |
| **Rate Limiting / DoS Prevention** | **NO** | No `express-rate-limit` middleware attached to public auth or AI endpoints (`/api/gemini/chat`, `/api/lic/ai-recommendation`). | **HIGH** |
| **File Upload Validation** | **PARTIAL** | Upload endpoint accepts file metadata (name, size, type) but lacks MIME type verification, file binary scanning, or malware validation. | **MEDIUM** |
| **Input Validation** | **PARTIAL** | Basic null/undefined string checks performed in Express handlers; lacks schema-based validation libraries (e.g., Zod / Joi). | **MEDIUM** |

---

### Detailed Vulnerability Findings & Fix Guidance

#### 1. CRITICAL: Plaintext Password Storage
- **Location:** `/server.ts:381`
- **Proof:** `const newUser = { ..., password: password }`
- **Impact:** If memory state or database backup is exposed, all user credentials are leaked immediately in cleartext.
- **Required Action:** Implement `bcrypt.hash(password, 10)` prior to storing passwords and `bcrypt.compare()` during login verification.

#### 2. CRITICAL: Unprotected Admin Endpoints
- **Location:** `/server.ts` (all `POST`, `PATCH`, `DELETE` routes)
- **Proof:** Endpoints like `/api/bookings/:id/status` or `/api/lic/crm/customers` accept requests directly without checking an Authorization header or verifying admin user roles.
- **Impact:** Any user or external actor can modify studio appointments, alter customer financial details, or cancel orders.
- **Required Action:** Create an Express authentication middleware (`authenticateToken` & `requireRole("ADMIN")`) using JWT verification.

#### 3. HIGH: Absence of API Rate Limiting
- **Location:** `/server.ts:547`, `/server.ts:729`
- **Proof:** `/api/gemini/chat` and `/api/lic/ai-recommendation` invoke Gemini LLM API calls without IP rate limiting.
- **Impact:** Malicious automated bots could spam requests, causing rapid exhaustion of Gemini API quotas and Denial of Service (DoS).
- **Required Action:** Install `express-rate-limit` and cap AI endpoints to a max of 20 requests per minute per IP address.

# GO_LIVE_BLOCKERS.md
## LIC Branch Office Deployment — Critical Go-Live Blockers Audit

**Target Deployment Date:** Tomorrow  
**Deployment Decision:** ❌ **STRICT NO-GO / DEPLOYMENT HALTED**  
**Production Readiness Status:** 0 Zero Critical Blockers Required | Found: **6 CRITICAL BLOCKERS**  
**Overall Readiness Score:** 42 / 100 (Prototype / Pre-Alpha Stage for Enterprise Branch Operations)

---

### Executive Summary

If an LIC Branch Office or Direct Marketing Division goes live with this software tomorrow in its current state, it faces **immediate operational failure, severe legal/regulatory non-compliance with IRDAI (Insurance Regulatory and Development Authority of India), catastrophic data loss upon server restarts, and criminal liability for storing unencrypted customer financial data and plaintext passwords.**

While the user interface, visual layout, and Tamil/English bilingual presentation are exceptionally crafted, the backend engine is an in-memory prototype lacking real database persistence, basic security controls, or official binding LIC actuarial rate matrices.

---

### Phase 1: Go-Live Severity Summary

| Severity Level | Count | Definition & Business Impact | Deployment Action |
| :--- | :---: | :--- | :--- |
| 🔴 **CRITICAL** | **6** | Data loss, security breach, legal non-compliance, inaccurate financial quotes | **STRICT BLOCKER (Must fix before launch)** |
| 🟠 **HIGH** | **7** | Broken core workflows, missing medical underwriting, edge case crashes | **MUST FIX FOR BETA** |
| 🟡 **MEDIUM** | **5** | Performance bottlenecks, missing validation, simulated uploads | **RECOMMENDED BEFORE GENERAL ROLLOUT** |
| 🔵 **LOW** | **3** | UX enhancements, minor layout inconsistencies | **POST-LAUNCH BACKLOG** |

---

### Phase 2: Detailed Go-Live Blockers Matrix

#### 🔴 CRITICAL BLOCKERS (Must be 0 to Go-Live)

##### 1. [CRITICAL-01] Complete Data Erasure on Container Restarts (Volatile In-Memory CRM)
- **Location:** `server.ts` (Lines 20–23, 750–920)
- **Root Cause:** All LIC CRM customers, policy proposals, interaction logs, follow-up tasks, and agent notes are stored strictly in Node.js global memory arrays (`let LIC_CUSTOMERS: LICCustomer[] = [...]`).
- **Real-World Impact:** When the server container automatically restarts, scales, or redeploys on Cloud Run/K8s, **100% of newly entered customer proposals, leads, and follow-up records are permanently wiped.**
- **Prisma Schema Defect:** `prisma/schema.prisma` contains zero tables for LIC CRM (`LICCustomer`, `LICTask`, `LICPolicy`, `LICActivity`).

##### 2. [CRITICAL-02] Plaintext Password Storage & Authentication Bypass
- **Location:** `server.ts` (Line 381, Line 25)
- **Root Cause:** Passwords are saved as raw cleartext (`password: password`). Admin credentials are hardcoded (`adminpassword`).
- **Security Impact:** Violates DPDP Act 2023 (Digital Personal Data Protection) and ISO 27001 standards. Any memory dump or log exposure reveals all staff passwords.

##### 3. [CRITICAL-03] Unprotected Admin & CRM REST Endpoints (Zero Authorization)
- **Location:** `server.ts` (All `/api/lic/crm/*`, `/api/bookings/*` routes)
- **Root Cause:** No JWT verification or session cookie middleware attached.
- **Security Impact:** Any unauthorized HTTP client or anonymous user can query, edit, or delete confidential customer policy proposals, telephone numbers, annual incomes, and financial goals.

##### 4. [CRITICAL-04] Non-Actuarial Premium Engine (Calculates Simulated Estimates, Not Official Premiums)
- **Location:** `src/modules/lic/premiumEngine.ts` (Lines 13–37)
- **Root Cause:** Base tabular rates use a linear polynomial simulation formula (`baseFactor = 42.0 - term * 0.8 + age * 0.45`) instead of official LIC Form 300/340 rate matrices.
- **Legal & Business Impact:** **Binding Financial Misrepresentation.** Quoting a client ₹42,500/yr when the actual actuarial brochure requires ₹45,200/yr will lead to proposal rejections at underwriting, branch disallowance, and policyholder lawsuits.

##### 5. [CRITICAL-05] Non-Compliance with IRDAI Regulatory Disclaimers & DPDP Act 2023
- **Location:** `LICCalculatorAndComparison.tsx`, `LICTAISalesAdvisor.tsx`
- **Root Cause:** Premium quotes and AI-generated Tamil/English pitch scripts lack mandatory statutory disclaimers (*"Insurance is the subject matter of solicitation"*, *"Bonus rates are non-guaranteed projections based on past declarations"*).
- **Regulatory Impact:** Branch branch licence suspension risk under IRDAI Advertising and Disclosure Regulations.

##### 6. [CRITICAL-06] Unrestricted AI Endpoints (Gemini API Quota DoS Vulnerability)
- **Location:** `server.ts` (Lines 547, 729)
- **Root Cause:** `/api/gemini/chat` and `/api/lic/ai-recommendation` lack IP rate limiting (`express-rate-limit`).
- **Impact:** Malicious actors or automated bots can trigger continuous LLM calls, exhausting the API key quota within minutes and disabling AI features branch-wide.

---

#### 🟠 HIGH SEVERITY ISSUES

1. **[HIGH-01] Missing Age-at-Entry Boundary Enforcement:**
   - **Bug:** Submitting Age 58 for Plan 733 (Jeevan Labh) with a 25-year term yields a maturity age of 83. The maximum allowed maturity age for Plan 733 is 75. The calculator produces an output instead of throwing an ineligible underwriting block.
2. **[HIGH-02] Lack of Age-Nearest-Birthday (ANB) Calculation Engine:**
   - **Bug:** LIC calculates age based on "Nearest Birthday" (ANB) for traditional endowment plans. The system takes raw integer age inputs, causing 1-year age discrepancies for policyholders near their half-birthday.
3. **[HIGH-03] Absence of Medical & Occupational Health Loading Tables:**
   - **Bug:** Term plans (Plan 760 Jeevan Amar / Plan 771 Tech Term) do not account for Smoker vs Non-Smoker differentials, BMI parameters, or hazardous occupational extra charges.
4. **[HIGH-04] Hardcoded Static Mock Response in Document Importer:**
   - **Bug:** Endpoint `/api/lic/importer/upload` returns a hardcoded mock object (`888-IMP`) without performing PDF stream parsing or Tesseract OCR text extraction.
5. **[HIGH-05] Simulated Document Uploads in Customer Portal:**
   - **Bug:** `CustomerDashboard.tsx` simulates file upload using `setTimeout` progress percentage rather than posting multipart data to persistent cloud storage (AWS S3 / GCS).
6. **[HIGH-06] ULIP & Annuity Static NAV Approximations:**
   - **Bug:** Plan 889 (Nivesh Plus) uses hardcoded static NAV returns without connecting to real-time fund feeds; Plan 857 (Jeevan Akshay VII) uses static annuity factors rather than interest-rate-dependent annuity tables.
7. **[HIGH-07] Zero Automated Test Coverage:**
   - **Bug:** 0 unit tests, 0 integration tests, and 0 E2E tests exist across the codebase.

---

#### 🟡 MEDIUM SEVERITY ISSUES

1. **[MEDIUM-01] Race Conditions in Concurrent Memory State Updates:** Single-threaded Node.js array manipulation lacks mutex locks or atomic transactions.
2. **[MEDIUM-02] Lack of Input Schema Sanitization (Zod / Joi):** Invalid string types or negative Sum Assured numbers can crash calculation handlers.
3. **[MEDIUM-03] Missing Database Indexes in Studio Tables:** `prisma/schema.prisma` lacks indexes on `bookings(userId)` and `bookings(status)`.
4. **[MEDIUM-04] Recharts & Lucide Bundle Splitting:** Un-lazy-loaded analytics packages increase initial script load time.
5. **[MEDIUM-05] Missing Export to Official LIC Proposal Form 300 / ANANDA Format:** Inability to export client-approved quotes directly into standard LIC e-application formats.

---

#### 🔵 LOW SEVERITY ISSUES

1. **[LOW-01] Minor Padding Adjustments in Compact Visual Tables:** Responsive table horizontal scroll needed on mobile viewports under 360px width.
2. **[LOW-02] Static Avatar Placeholders:** Customer CRM uses initials instead of uploaded photo avatars.
3. **[LOW-03] Offline Service Worker Missing:** Application requires active internet connection for Vite dynamic assets.

---

### Phase 3: Final Go-Live Decision & Recommendation

```
================================================================================
                      GO-LIVE AUDIT VERDICT: REJECTED ❌
================================================================================
Deployment Readiness Score: 42 / 100
Critical Blockers Count: 6
Deployment Status: DO NOT DEPLOY TO PRODUCTION
================================================================================
```

#### Remediation Path to Go-Live:
1. **Migrate CRM to PostgreSQL via Prisma:** Add `LicCustomer`, `LicPolicy`, `LicTask` models and persist data.
2. **Implement Security Layer:** Add `bcrypt` password hashing, JWT authentication middleware, and RBAC guards.
3. **Load Official LIC Rate Matrices:** Replace polynomial simulation formulas with exact CSV/JSON rate arrays from LIC Form 300/340 rate manuals.
4. **Attach IRDAI Statutory Disclaimers:** Append mandatory disclaimers to all quote cards, comparisons, and AI pitch scripts.
5. **Attach Rate Limiter:** Add `express-rate-limit` to all public and AI endpoints.

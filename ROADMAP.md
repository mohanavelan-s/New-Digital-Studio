# ROADMAP.md
## Production Release Engineering Roadmap

**Goal:** Elevate system readiness score from **62/100 (Beta)** to **100/100 (Enterprise Production Ready)**  
**Target Execution Timeline:** 4 Weeks  

---

### Phase 1: Security & Authentication Hardening (Week 1 — Priority Critical)

- [ ] **Bcrypt Password Hashing:** Update `/server.ts` auth routes to hash passwords using `bcrypt.hash(password, 10)` during registration and verify via `bcrypt.compare()` on login.
- [ ] **JWT Token Authorization:** Implement JSON Web Token (JWT) issuance on login. Attach HTTP Authorization header (`Bearer <token>`) middleware to protect all private and admin routes.
- [ ] **Role-Based Access Control (RBAC):** Restrict `/api/bookings/:id/status`, `/api/lic/crm/*`, and `/api/lic/knowledge` to users with `ADMIN` or `STAFF` roles.
- [ ] **Rate Limiting:** Attach `express-rate-limit` middleware to `/api/auth/login` (5 attempts/min) and `/api/gemini/*` (20 requests/min).
- [ ] **Zod Schema Validation:** Add Zod request body validation to Express API routes to reject malformed inputs.

---

### Phase 2: Database Persistence & LIC CRM Migration (Week 2 — Priority High)

- [ ] **Prisma Schema Expansion:** Add `LicCustomer`, `LicPolicy`, `LicTask`, `LicActivity`, and `LicPlan` models to `/prisma/schema.prisma`.
- [ ] **Database Migration:** Execute `npx prisma db push` to synchronize PostgreSQL tables on Cloud SQL / local Postgres.
- [ ] **Server Persistence Integration:** Refactor `/server.ts` LIC CRM API handlers to execute Prisma ORM queries (`prisma.licCustomer.findMany()`, `prisma.licTask.create()`) instead of modifying in-memory arrays.
- [ ] **Database Indexing:** Add composite indexes on `bookings(userId, status)`, `appointments(userId, scheduledDate)`, and `lic_customers(phone, email)`.

---

### Phase 3: Actuarial Rate Tables & Document Importer (Week 3 — Priority Medium)

- [ ] **Exact Tabular Rates:** Import official LIC tabular rate matrices (JSON arrays per plan, age 18-65, term 10-35) into `/src/modules/lic/tables/` to replace polynomial formula approximations in `premiumEngine.ts`.
- [ ] **OCR PDF Parsing:** Integrate `pdf-parse` or Tesseract OCR in `scripts/brochure-importer/parseBrochure.ts` to convert uploaded PDF policy circulars into structured plan records automatically.
- [ ] **S3 / Cloud Storage Integration:** Configure AWS S3 or Google Cloud Storage buckets for customer document uploads instead of local metadata storage.

---

### Phase 4: Automated Testing & CI/CD Pipeline (Week 4 — Priority Medium)

- [ ] **Unit Testing:** Write Vitest unit tests for `calculateLICPremium()`, `compareLICPlans()`, and `parseBrochureText()`. Target >90% code coverage.
- [ ] **API Testing:** Implement Supertest API integration suites testing authentication, booking workflows, and LIC CRM endpoints.
- [ ] **End-to-End Testing:** Add Playwright / Cypress UI automated tests verifying appointment booking, document upload, and LIC premium calculation interactions.
- [ ] **CI/CD Pipeline:** Configure GitHub Actions / Cloud Build workflow running `npm run lint`, `npm run test`, and `npm run build` on every push.

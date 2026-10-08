# MASTER_TASKLIST.md
## Enterprise LIC Premium CRM & Studio Service Desk — Master Implementation Task List

---

### Milestone 1: Infrastructure & Core Server Framework
- [ ] **Task 1.1:** Add global error handling middleware and standard API response formatter in `server.ts`.
- [ ] **Task 1.2:** Configure environment variable validation and typed config service.
- [ ] **Task 1.3:** Create custom logger service for structured audit & error logging.
- [ ] **Task 1.4:** Define generic validation middleware (Zod/Joi style schema validators).

### Milestone 2: Security & Authentication Hardening
- [ ] **Task 2.1:** Install & configure `bcryptjs` and `jsonwebtoken` for secure auth.
- [ ] **Task 2.2:** Refactor user registration and login endpoints (`/api/auth/register`, `/api/auth/login`) to hash passwords and return signed JWT tokens.
- [ ] **Task 2.3:** Implement `authenticateToken` JWT authentication middleware.
- [ ] **Task 2.4:** Implement `requireRole(["ADMIN", "STAFF"])` Role-Based Access Control (RBAC) middleware for admin and CRM routes.
- [ ] **Task 2.5:** Add API rate limiting middleware (`express-rate-limit`) on public and AI endpoints.
- [ ] **Task 2.6:** Secure HTTP headers and CORS policies.

### Milestone 3: Database Architecture & Prisma Schema Expansion
- [ ] **Task 3.1:** Update `/prisma/schema.prisma` to add models for LIC CRM:
  - `LicCustomer`
  - `LicPolicy`
  - `LicTask`
  - `LicActivity`
  - `LicPlan` (Knowledge Base)
- [ ] **Task 3.2:** Define database foreign keys, composite indexes, and constraints.
- [ ] **Task 3.3:** Run database synchronization (`npx prisma db push` / migration).
- [ ] **Task 3.4:** Create database repository layer in `server.ts` to replace all in-memory arrays (`LIC_CUSTOMERS`, `BOOKINGS`, `USERS`).
- [ ] **Task 3.5:** Build database seed script for default studio services and 32+ LIC policy knowledge base records.

### Milestone 4: Enterprise CRM Module Enhancement
- [ ] **Task 4.1:** Connect CRM customer list, creation, editing, and status filters to Prisma database repository.
- [ ] **Task 4.2:** Implement customer search by name, phone, email, and policy number.
- [ ] **Task 4.3:** Build activity timeline logging and note tracking backend APIs.
- [ ] **Task 4.4:** Connect task board, priority queues, and follow-up schedules to database state.
- [ ] **Task 4.5:** Implement duplicate customer lead detection based on phone/email matching.
- [ ] **Task 4.6:** Build CRM CSV export and import utilities.

### Milestone 5: Complete Database-Driven LIC Knowledge Base
- [ ] **Task 5.1:** Populate database with structured records for 32+ LIC policies across all 8 categories (Endowment, Money Back, Whole Life, Child, Term, Annuity, ULIP, Micro).
- [ ] **Task 5.2:** Build database-backed `/api/lic/knowledge` API supporting category queries, UIN search, and full-text keyword matching.
- [ ] **Task 5.3:** Build Advanced Filtering API supporting multi-criteria search (Entry Age, Term, PPT, Min/Max SA, Loan, Tax, Child, Retirement, Goals).
- [ ] **Task 5.4:** Update `LICKnowledgeBase.tsx` UI to render instant multi-criteria filter bar alongside standard category tabs.
- [ ] **Task 5.5:** Build policy detail drawer rendering official eligibility, benefits, loan/surrender terms, rider lists, and brochure links.

### Milestone 6: Pluggable Actuarial Premium Engine
- [ ] **Task 6.1:** Architect pluggable `PremiumProvider` interface (`OfficialTableProvider`, `FallbackEstimateProvider`).
- [ ] **Task 6.2:** Implement rate provider lookup that explicitly flags when official tabular matrices are loaded vs displaying *"Official premium data unavailable — displaying estimated calculation."*
- [ ] **Task 6.3:** Connect GST, Mode rebates, High SA rebates, and rider logic to the pluggable architecture.
- [ ] **Task 6.4:** Update `LICCalculatorAndComparison.tsx` UI to show official rate availability badge and mandatory IRDAI statutory disclaimers.

### Milestone 7: AI Policy Intelligence & Pitch Generator
- [ ] **Task 7.1:** Upgrade Gemini integration (`@google/genai`) to generate tailored plan fits based on client age, income, budget, and goals.
- [ ] **Task 7.2:** Implement bilingual (Tamil & English) sales pitch generation with WhatsApp message draft export.
- [ ] **Task 7.3:** Build AI meeting summary and client follow-up draft generator.

### Milestone 8: Production Hardening, Verification & Performance
- [ ] **Task 8.1:** Optimize bundle with code splitting and lazy loading.
- [ ] **Task 8.2:** Add system health check endpoint (`/api/health`).
- [ ] **Task 8.3:** Verify end-to-end build compilation and type safety.

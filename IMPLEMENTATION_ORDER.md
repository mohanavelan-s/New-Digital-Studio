# IMPLEMENTATION_ORDER.md
## Implementation Order Strategy

The execution MUST strictly follow a bottom-up architectural sequence. No UI layer, AI integration, or premium engine feature will be updated until its underlying security, database schema, and server repositories are fully operational.

---

### Step-by-Step Execution Sequence

```
Phase 1: Architectural Foundation & Shared Infrastructure
  │
  ├──► Step 1.1: Environment & Config Service setup
  ├──► Step 1.2: Global Express error handler & response formatter
  └──► Step 1.3: Middleware validation helpers

Phase 2: Security & Authentication Hardening
  │
  ├──► Step 2.1: Password hashing via bcryptjs
  ├──► Step 2.2: JWT token signing & verification middleware
  ├──► Step 2.3: RBAC authorization guards for admin/CRM endpoints
  └──► Step 2.4: Express rate limiting on auth & AI endpoints

Phase 3: Database Architecture (Prisma & PostgreSQL)
  │
  ├──► Step 3.1: Expand /prisma/schema.prisma for LIC CRM & Knowledge Base
  ├──► Step 3.2: Run Prisma schema push / migration
  ├──► Step 3.3: Replace server.ts in-memory arrays with Prisma ORM queries
  └──► Step 3.4: Seed database with default studio services & 32+ LIC policies

Phase 4: Customer Relationship Management (CRM) Refactoring
  │
  ├──► Step 4.1: Refactor CRM backend API routes to query database
  ├──► Step 4.2: Add lead duplicate detection & search APIs
  ├──► Step 4.3: Implement customer activity timeline & task priority tracking
  └──► Step 4.4: Connect frontend LICCustomerCRM.tsx & LICTasksAndFollowups.tsx

Phase 5: Knowledge Base Database Integration & Multi-Filter Engine
  │
  ├──► Step 5.1: Create database-driven LIC knowledge repository
  ├──► Step 5.2: Build multi-dimensional advanced filter API
  └──► Step 5.3: Update LICKnowledgeBase.tsx with category tabs & advanced filter drawer

Phase 6: Pluggable Premium Calculation Engine
  │
  ├──► Step 6.1: Implement pluggable PremiumProvider interface
  ├──► Step 6.2: Add data completeness & compliance disclosures
  └──► Step 6.3: Update LICCalculatorAndComparison.tsx with statutory disclaimers

Phase 7: AI Intelligence & Sales Pitch Engine
  │
  ├──► Step 7.1: Server-side Gemini integration for tailored policy recommendation
  └──► Step 7.2: Tamil & English pitch script generator & WhatsApp export

Phase 8: Production Verification & Build Consolidation
  │
  ├──► Step 8.1: Run full application build (compile_applet)
  └──► Step 8.2: Final verification against production checklist
```

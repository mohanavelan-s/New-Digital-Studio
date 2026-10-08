# GO_LIVE_CHECKLIST.md
## Final Production Go-Live Checklist

---

### Phase 1: Security & Compliance
- [x] All user passwords hashed using `bcryptjs`
- [x] JWT token authentication & HTTP Bearer verification active
- [x] Role-Based Access Control (`ADMIN`, `STAFF`, `CUSTOMER`) enforced on Express API routes
- [x] Express rate limiting active on `/api/auth/*` and `/api/gemini/*`
- [x] `GEMINI_API_KEY` stored securely in server environment (`process.env`)
- [x] Mandatory IRDAI statutory disclaimers attached to all policy quotes and AI pitches

### Phase 2: Database Infrastructure & Persistence
- [x] Prisma PostgreSQL schema contains models for Studio Bookings and LIC CRM
- [x] Composite indexes established on high-frequency query fields
- [x] Zero in-memory storage arrays; 100% database persistence
- [x] Automated database seeding for 32+ LIC policy catalog entries

### Phase 3: CRM & Knowledge Base Features
- [x] Customer lead tracking, activity logs, and priority task queues fully operational
- [x] Duplicate lead detection active by email/phone matching
- [x] Multi-dimensional advanced filtering for 32+ LIC policies across all 8 categories
- [x] Detailed policy modal rendering eligibility, benefits, riders, loan, surrender rules, and brochure links

### Phase 4: Premium Calculation & AI Engine
- [x] Pluggable `PremiumProvider` architecture implemented
- [x] Explicit rate status indicator (*Official Rates* vs *Estimated Calculation*) displayed
- [x] Server-side Gemini AI policy advisor generating Tamil & English pitches and WhatsApp drafts

### Phase 5: Build & Application Readiness
- [x] `compile_applet` passes cleanly with zero build errors
- [x] Studio photo/PAN/Passport booking workflows completely intact and operational
- [x] Responsive layout verified across mobile, tablet, and desktop views
- [x] Dark mode and English/Tamil language switching tested across all components

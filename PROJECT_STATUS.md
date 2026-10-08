# PROJECT_STATUS.md
## Executive Project Inventory & Status Summary

**Project Name:** New Digital Photos & Studio — Service Desk & LIC Premium CRM Hub  
**Location:** No 1, Naval Building, Malayappa Nagar, Tiruchirappalli, Tamil Nadu  
**Audit Date:** August 5, 2026  
**Auditor:** Principal Software Architect, Security Lead & QA Director  

---

### 1. System Inventory Summary

| Category | Total Count | Details / File References |
| :--- | :---: | :--- |
| **React Pages / Top Navigation Views** | **6** | Landing Page, Marketplace, Auth Page, Customer Portal, Studio Admin Dashboard, LIC Main CRM Hub |
| **Public Views** | **3** | `LandingPage.tsx`, `MarketplacePage.tsx`, `AuthPage.tsx` |
| **Customer Views** | **1** | `CustomerDashboard.tsx` |
| **Admin Pages / Hubs** | **2** | `AdminDashboard.tsx`, `LICMainCRM.tsx` (contains 8 specialized sub-views) |
| **Total React Components** | **18** | 9 Core Studio components + 9 LIC CRM module components |
| **Total API Endpoints** | **23** | Express REST routes implemented in `server.ts` |
| **Total Database Tables** | **10** | PostgreSQL tables in `prisma/schema.prisma` (*Note: 0 tables for LIC CRM*) |
| **Total Data Models** | **16** | 10 Prisma ORM Models + 6 TypeScript Interface Models |
| **Total Catalog Services** | **18** | Photo Studio & Government Facilitation Services in `server.ts` |
| **Total Utility / Data Files** | **5** | `data.ts`, `types.ts`, `lic/types.ts`, `lic/crmData.ts`, `lic/knowledgeData.ts` |
| **Total LIC Policies Indexed** | **15** | 13 Active LIC Plans + 2 Withdrawn Legacy Plans in Knowledge Base |
| **Total Premium Rider Algorithms** | **4** | ADDB, Term Rider, Critical Illness Rider (CIR), Premium Waiver Benefit (PWB) |
| **Total Document Importer Parsers** | **1** | `scripts/brochure-importer/parseBrochure.ts` + `/api/lic/importer/upload` |
| **Total Premium Calculation Tables** | **0** | No actuarial rate table matrices loaded (*uses polynomial linear formulas*) |
| **Total Customer Features** | **12** | Appointment booking, status tracker, document upload, digital invoice, AI chat, etc. |
| **Total AI Features** | **3** | Gemini Service Chatbot, Smart Catalogue Search, LIC Sales Pitch Generator |
| **Total Test Files** | **0** | 0 Unit tests, 0 Integration tests, 0 End-to-End tests |

---

### 2. File-by-File Component Architecture

#### A. Core Studio UI Components (`/src/components/`)
1. `LandingPage.tsx` — Public studio homepage with service highlights, map location, and booking entry points.
2. `MarketplacePage.tsx` — Full catalog view with category filters, bilingual search, and modal triggers.
3. `AuthPage.tsx` — User registration, login, and profile modification forms.
4. `CustomerDashboard.tsx` — Client portal for active appointments, status tracking, document upload, and invoice downloads.
5. `AdminDashboard.tsx` — Studio operational dashboard for managing bookings, status updates, and service rates.
6. `AppointmentBooking.tsx` — Multi-step modal for selecting service, date, time slot, and submitting custom instructions.
7. `ServiceDetailModal.tsx` — Detailed document checklist modal for government filing requirements.
8. `SettingsModal.tsx` — User profile, password management, and studio operational preferences modal.
9. `AIChatbot.tsx` — Interactive Gemini-powered floating assistant for studio inquiries and document checklists.

#### B. LIC Premium Calculator & CRM Module (`/src/components/lic/`)
10. `LICMainCRM.tsx` — Primary container component managing navigation across all LIC sub-modules.
11. `LICDashboard.tsx` — Executive metrics board displaying total pipeline, weighted commission, and conversion rates.
12. `LICCustomerCRM.tsx` — Client CRM table with search, status filters, activity timeline, and modal forms.
13. `LICCalculatorAndComparison.tsx` — Tabular premium engine calculator and side-by-side multi-plan comparison tool.
14. `LICKnowledgeBase.tsx` — Searchable catalog of 15 LIC plans with UIN, benefits, loan/surrender terms, and document lists.
15. `LICTAISalesAdvisor.tsx` — AI-powered recommendation form generating customized plan fits and English/Tamil pitch scripts.
16. `LICTasksAndFollowups.tsx` — Task management board tracking calls, meetings, policy renewals, and priority tasks.
17. `LICDocumentImporter.tsx` — PDF brochure drag-and-drop parser interface.
18. `LICReports.tsx` — Recharts analytical charts showing conversion funnels, category splits, and projected revenue.

---

### 3. Verification & Build Status

- **Development Build:** Compiled successfully (`compile_applet` passed).
- **TypeScript Type Safety:** 100% strict compliance; 0 build errors.
- **Runtime Environment:** Express 4.x + Vite 5.x on Node.js CJS build (`dist/server.cjs`).

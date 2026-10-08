# TODO_REPORT.md
## Code Quality, Placeholder & Hardcoded Item Audit

**Audit Scope:** Entire workspace (`/src`, `/server.ts`, `/prisma`, `/scripts`, `/packages`, `/docs`)  
**Method:** Exact pattern matching for `TODO`, `FIXME`, `HACK`, `placeholder`, `dummy`, `sample`, `fake`, `mock`, `hardcoded`, `temporary`, `deprecated`.

---

### 1. Hardcoded Credentials & In-Memory Storage

| File Path | Line | Identified Issue / Occurring Code | Risk & Reason | Severity |
| :--- | :---: | :--- | :--- | :---: |
| `/server.ts` | 25–35 | `const USERS: any[] = [{ id: "U-ADMIN", name: "Admin Manager", email: "admin@newdigitalphotos.com", password: "adminpassword", role: "admin" }]` | Hardcoded plaintext admin credentials stored in memory array. Security vulnerability. | **CRITICAL** |
| `/server.ts` | 381 | `password: password, // simple storage for demo in-memory environment` | Plaintext user password storage without bcrypt/Argon2 hashing. | **CRITICAL** |
| `/server.ts` | 20–23 | `let LIC_CUSTOMERS: LICCustomer[] = [...INITIAL_LIC_CUSTOMERS];` | LIC CRM data persists strictly in server memory. Server restart wipes all customer updates. | **HIGH** |
| `/server.ts` | 896–926 | `planNo: "888-IMP"` hardcoded object in `/api/lic/importer/upload` | Document importer returns a static mock plan instead of executing actual OCR or PDF text extraction. | **HIGH** |

---

### 2. Code Comments & Emulation Flags

| File Path | Line | Identified Issue | Reason | Severity |
| :--- | :---: | :--- | :--- | :---: |
| `src/components/CustomerDashboard.tsx` | 49 | `// Mock document upload emulation with loading state progress percentage` | Simulated file upload (`setTimeout`) rather than sending multipart data to cloud storage. | **MEDIUM** |
| `scripts/brochure-importer/parseBrochure.ts` | 20–31 | `planNo = planMatch ? planMatch[1] : "999";` | Fallback regex parsing using static fallback values for PDF brochure parsing. | **MEDIUM** |
| `src/modules/lic/crmData.ts` | 11, 62, 94, 138 | `email: "rajesh.k@example.com"`, etc. | Hardcoded sample dataset initialized in memory for CRM leads and customers. | **LOW** |
| `src/modules/lic/premiumEngine.ts` | 13–37 | `let baseFactor = 38.5;` | Linear mathematical simulation equations replacing true actuarial rate table matrices. | **HIGH** |

---

### 3. UI Input Placeholders (Non-Defect UX Elements)

*The following placeholder attributes exist in form components for standard HTML input guidance:*

- `src/components/SettingsModal.tsx:228`: `placeholder="••••••••"`
- `src/components/AppointmentBooking.tsx:165`: `placeholder="e.g. Sanjay Krishnan"`
- `src/components/AppointmentBooking.tsx:188`: `placeholder="name@gmail.com"`
- `src/components/AppointmentBooking.tsx:234`: `placeholder="98765 43210"`
- `src/components/AdminDashboard.tsx:572`: `placeholder="e.g. Ramesh Babu"`
- `src/components/AIChatbot.tsx:183`: `placeholder="Ask list of documents, price, or timing..."`
- `src/components/MarketplacePage.tsx:64`: `placeholder="Search photo, passport, PAN card..."`
- `src/components/AuthPage.tsx:164`: `placeholder="e.g. Ramesh Kumar"`
- `src/components/lic/LICCustomerCRM.tsx:111`: `placeholder="Search by name, phone, or email..."`
- `src/components/lic/LICKnowledgeBase.tsx:52`: `placeholder="Search by plan number (e.g. 733), policy name, UIN..."`
- `src/components/lic/LICTAISalesAdvisor.tsx:157`: `placeholder="e.g. Spouse & 2 Children"`
- `src/components/lic/LICTasksAndFollowups.tsx:197`: `placeholder="e.g. Call client regarding Jeevan Labh proposal"`
- `src/components/lic/LICDocumentImporter.tsx:84`: `placeholder="e.g. LIC_Plan_900_Circular_2026.pdf"`

---

### 4. Dead Code & Unused Exports

1. **`prisma/schema.prisma`**: Models `Payment`, `Invoice`, `Review`, `AuditLog`, and `Notification` are defined in the ORM schema but are not queried or updated by `server.ts` (which uses in-memory arrays `BOOKINGS` and `USERS`).
2. **`packages/lic-knowledge/index.ts`**, **`packages/lic-premium/index.ts`**, **`packages/crm/index.ts`**: Standalone monorepo package wrappers exist as re-export wrappers but are not published or imported by `package.json` build scripts.

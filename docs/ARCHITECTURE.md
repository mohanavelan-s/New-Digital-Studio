# LIC Premium CRM & Knowledge Base - System Architecture

## 1. System Overview
The **LIC Premium CRM & Knowledge Base** is an enterprise-grade solution built for LIC (Life Insurance Corporation of India) financial advisors and insurance agencies. It combines:
- **`lic_knowledge`**: Normalized product database covering active and withdrawn LIC policy tables.
- **`lic_premium`**: High-speed, tabular premium calculation engine supporting HSA rebates, mode rebates, riders, and 2-tier GST rules.
- **`crm`**: Customer Relationship Management system tracking client financial goals, policy portfolios, activity timelines, and follow-ups.
- **AI Advisory Layer**: Gemini-powered recommendations, goal-oriented allocation, tax optimization under Section 80C & 10(10D), and bi-lingual sales pitch scripts (English & Tamil).
- **Document & ANANDA Importer**: Automated pipeline for parsing official brochures, benefit illustrations, and exported ANANDA portal policy records.

---

## 2. Monorepo Package Topology

```text
lic-premium-crm/
├── apps/
│   ├── web/                     # Client application (Vite + React)
│   └── admin/                   # Admin & Staff Console (Express API + Dashboard)
├── packages/
│   ├── lic-knowledge/           # LIC Policy catalog, rules, eligibility & benefits schema
│   ├── lic-premium/             # Premium calculation matrix & cashflow projection engine
│   ├── crm/                     # Customer profiles, lead pipeline & task scheduler
│   ├── shared-ui/               # Reusable UI controls, metric cards & modal dialogs
│   └── utils/                   # Phone formatters, GST calculators & currency formatters
├── scripts/
│   ├── brochure-importer/       # OCR & PDF parser for official LIC sales brochures
│   ├── policy-extractor/        # Rule extractor converting text to structured JSON
│   ├── premium-importer/        # Bulk tabular rate sheet parser
│   └── pdf-parser/              # Benefit illustration PDF document reader
└── docs/
    ├── ARCHITECTURE.md          # System Architecture & Monorepo Topology
    ├── DATABASE.md              # Relational & Knowledge Base Schemas
    ├── API.md                   # REST API Endpoints Specification
    └── ROADMAP.md               # Product Roadmap & Capability Matrix
```

---

## 3. Data Flow & Security Architecture
1. **Zero Raw KYC Policy**: Aadhaar, PAN, and sensitive banking data are NEVER saved in raw CRM records. Instead, document upload requests generate signed, temporary links with explicit consent tracking.
2. **Server-Side AI Proxy**: All calls to the Gemini AI models (`gemini-3.6-flash`) run exclusively through secure Node.js server endpoints (`/api/lic/ai-recommendation`). No API keys are exposed to client browsers.
3. **Audit Log & Activity Timelines**: Every CRM interaction (Lead Created, Proposal Generated, Plan Compared, Policy Issued, Task Rescheduled) is logged with timestamped audit entries.

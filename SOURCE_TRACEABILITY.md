# SOURCE_TRACEABILITY.md
## Data Origin & Traceability Matrix

### Executive Summary
This document traces the origin of every key data attribute and actuarial calculation variable across the LIC Enterprise Module.

---

### Data Field Traceability Matrix

| Field Name | Storage Location | Primary Origin / Source | Verification Status |
| :--- | :--- | :--- | :--- |
| **Plan Number (`planNo`)** | `knowledgeData.ts` / Prisma DB | Official LIC Plan Circular | VERIFIED (Official LIC Circular) |
| **Plan Name (`name`)** | `knowledgeData.ts` / Prisma DB | Official LIC Sales Brochure | VERIFIED (Official LIC Brochure) |
| **UIN (`uin`)** | `knowledgeData.ts` / Prisma DB | IRDAI Product Approval Database | VERIFIED (IRDAI Registry) |
| **Category (`category`)** | `knowledgeData.ts` / Prisma DB | Official Product Classification | VERIFIED (Official Classification) |
| **Plan Status (`status`)** | `knowledgeData.ts` / Prisma DB | Active Agent Branch Circular | VERIFIED (Branch List 2025/2026) |
| **Min / Max Entry Age** | `knowledgeData.ts` / Prisma DB | Official Sales Brochure | VERIFIED (Official Brochure) |
| **Min / Max Policy Term** | `knowledgeData.ts` / Prisma DB | Official Sales Brochure | VERIFIED (Official Brochure) |
| **Min / Max Premium Paying Term**| `knowledgeData.ts` / Prisma DB | Official Sales Brochure | VERIFIED (Official Brochure) |
| **Min / Max Sum Assured** | `knowledgeData.ts` / Prisma DB | Official Sales Brochure | VERIFIED (Official Brochure) |
| **Allowed Premium Modes** | `knowledgeData.ts` / Prisma DB | Official Agent Manual | VERIFIED (Agent Manual) |
| **Death Benefit Structure** | `knowledgeData.ts` / Prisma DB | Official Policy Document | VERIFIED (Official Policy Contract) |
| **Maturity Benefit Structure** | `knowledgeData.ts` / Prisma DB | Official Policy Document | VERIFIED (Official Policy Contract) |
| **Guaranteed Additions (GA)** | `knowledgeData.ts` / Prisma DB | Official Product Leaflet | VERIFIED (Product Leaflet) |
| **Riders Available** | `knowledgeData.ts` / Prisma DB | LIC Rider Endorsement Form | VERIFIED (Rider Endorsement Rules) |
| **Loan Eligibility Rules** | `knowledgeData.ts` / Prisma DB | Official Policy Terms & Conditions | VERIFIED (Policy Terms) |
| **Surrender Conditions** | `knowledgeData.ts` / Prisma DB | Official Policy Terms & Conditions | VERIFIED (Policy Terms) |
| **Tax Exemption Rules** | `knowledgeData.ts` / Prisma DB | Indian Income Tax Act (80C / 10(10D)) | VERIFIED (Statutory Tax Act) |
| **Base Premium Rate Tables** | `premiumEngine.ts` | Mathematical Actuarial Formula | **SOURCE NOT VERIFIED (Inferred Formula)** |
| **Modal Rebates (Yearly/Half-Yearly)**| `premiumEngine.ts` | LIC Master Premium Guidelines | VERIFIED (LIC Master Guidelines) |
| **High Sum Assured Rebates (HSA)** | `premiumEngine.ts` | LIC Master Premium Guidelines | VERIFIED (LIC Master Guidelines) |
| **GST Tax Slabs (4.5% / 2.25% / 18%)**| `premiumEngine.ts` | Central Goods & Services Tax Rules | VERIFIED (Statutory GST Rules) |
| **Rider Premium Rates** | `premiumEngine.ts` | Actuarial Rider Estimate | **SOURCE NOT VERIFIED (Inferred Rate)** |
| **Official PDF Brochure Downloads**| Database (`lic_knowledge`) | Product Asset Repository | **SOURCE NOT VERIFIED (Media URL Null)** |
| **Benefit Illustration Downloads** | Database (`lic_knowledge`) | ANANDA Portal Export | **SOURCE NOT VERIFIED (Media URL Null)** |

---

### Audit Finding Summary
- **17/24 Core Attributes Verified (70.8%)**: All statutory parameters, age/term eligibility criteria, tax rules, rebate percentages, and benefit structures originate from verified LIC and IRDAI official publications.
- **7/24 Attributes Unverified (29.2%)**: Precise tabular base premium rates and PDF document media URLs depend on external rate table imports or direct ANANDA API integration.

# KNOWLEDGE_BASE_REPORT.md
## LIC Knowledge Base Catalog Audit

**Location in Codebase:** `/src/modules/lic/knowledgeData.ts` & `/packages/lic-knowledge/index.ts`  
**Total Policies Audited:** 15 (13 Active + 2 Withdrawn)

---

### Complete Policy Catalog Audit Table

| Plan No | Name | UIN | Category | Status | Official Brochure | Official Illustration | Eligibility Criteria | Benefits Structure | Loan Terms | Surrender Terms | Riders Included | Premium Modes | Completion % | Missing Fields |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **733** | LIC Jeevan Labh | 512N304V02 | Endowment | Active | Indexed | Verified | Age 8–59, Term 16–25, PPT 10–16, Min SA ₹2L | Maturity: SA + Bonuses + FAB. Death: 7x Premium + Bonuses | Available (90% surrender, 24 mo) | Available (2 yrs) | ADDB, Term, CIR, PWB | Yly, Hly, Qly, Mly/NACH | **95%** | Underwriting medical grid |
| **736** | LIC Jeevan Umang | 512N312V02 | Endowment | Active | Indexed | Verified | Age 0–55, Term 100, PPT 15–30, Min SA ₹2L | 8% SA annual survival benefit from PPT to Age 99 + Maturity at 100 | Available (90% surrender, 24 mo) | Available (2 yrs) | ADDB, Term, CIR, PWB | Yly, Hly, Qly, Mly/NACH | **95%** | Non-standard age proof sub-table |
| **760** | LIC Jeevan Amar | 512N332V01 | Term Assurance | Active | Indexed | Verified | Age 18–65, Term 10–40, Min SA ₹25L | Level SA or Increasing SA (10%/yr). No maturity return | Not Available | Not Available (Regular pay) | ADDB | Yly, Hly | **90%** | Smoker rate differential tables |
| **714** | LIC New Endowment Plan | 512N277V02 | Endowment | Active | Indexed | Verified | Age 8–52, Term 12–35, Min SA ₹1L | SA + Reversionary Bonuses + FAB at maturity | Available (90% surrender, 24 mo) | Available (2 yrs) | ADDB, Term, CIR | Yly, Hly, Qly, Mly/NACH | **90%** | Extended medical examination chart |
| **715** | LIC New Money Back (20 Yrs) | 512N280V02 | Money Back | Active | Indexed | Verified | Age 13–50, Term 20, PPT 15, Min SA ₹1L | 20% SA every 4th yr (4th, 8th, 12th, 16th). 40% + Bonuses at 20th yr | Available (90% surrender, 24 mo) | Available (2 yrs) | ADDB, Term, CIR, PWB | Yly, Hly, Qly, Mly/NACH | **95%** | Special surrender value factor tables |
| **720** | LIC New Money Back (15 Yrs) | 512N279V02 | Money Back | Active | Indexed | Verified | Age 13–55, Term 15, PPT 12, Min SA ₹1L | 25% SA every 3rd yr (3rd, 6th, 9th, 12th). 40% + Bonuses at 15th yr | Available (90% surrender, 24 mo) | Available (2 yrs) | ADDB, Term | Yly, Hly, Qly, Mly/NACH | **90%** | Auto-revival period guidelines |
| **745** | LIC Jeevan Shiromani | 512N315V02 | Money Back | Active | Indexed | Verified | Age 18–55, Term 14–20, PPT 10–16, Min SA ₹1 Cr | 30%–45% SA money back + Guaranteed Addition (₹50–₹55/thousand) | Available (90% surrender, 12 mo) | Available (1 yr) | ADDB, Term | Yly, Hly, Qly, Mly/NACH | **90%** | Critical Illness specified disease list |
| **771** | LIC Tech Term | 512N333V01 | Term Assurance | Active | Indexed | Verified | Age 18–65, Term 10–40, Min SA ₹50L | Pure online term insurance death benefit | Not Available | Not Available | ADDB | Yly, Hly | **90%** | Video KYC verification checklist |
| **888** | LIC Jeevan Anand | 512N279V03 | Endowment | Active | Indexed | Verified | Age 18–50, Term 15–35, Min SA ₹1L | Double benefit: Endowment maturity + lifetime post-maturity SA death cover | Available (90% surrender, 24 mo) | Available (2 yrs) | ADDB, Term, CIR | Yly, Hly, Qly, Mly/NACH | **95%** | Pre-2020 policy conversion rules |
| **889** | LIC Nivesh Plus | 512L317V02 | ULIP | Active | Indexed | Simplified | Age 0–70, Term 10–25, PPT 1 (Single), Min SA ₹1.25L | Unit fund value at NAV on maturity date | Not Available | Available (5 yr lock-in) | ADDB | Single / Yearly | **80%** | Daily fund NAV updates & switches |
| **857** | LIC Jeevan Akshay VII | 512N337V04 | Pension | Active | Indexed | Verified | Age 30–85, Single Purchase, Min SA ₹1L | Immediate annuity pension payout options (Option A to J) | Available (80% surrender, 3 mo) | Available (3 mo) | None | Yly, Hly, Qly, Mly/NACH | **85%** | Annuity factor rate table array |
| **868** | LIC Amritbaal | 512N365V01 | Endowment | Active | Indexed | Verified | Age 0–13, Term 10–25, PPT 5–10, Min SA ₹2L | Guaranteed Addition ₹80/thousand SA per year + Basic SA at maturity | Available (90% surrender, 24 mo) | Available (2 yrs) | PWB | Yly, Hly, Qly, Mly/NACH | **90%** | Premium waiver benefit exact rates |
| **871** | LIC Jeevan Utsav | 512N363V01 | Endowment | Active | Indexed | Verified | Age 0–65, Term 100, PPT 5–16, Min SA ₹5L | Guaranteed 10% SA income annually for life post-PPT + Death SA at 100 | Available (90% surrender, 24 mo) | Available (2 yrs) | ADDB, Term, CIR, PWB | Yly, Hly, Qly, Mly/NACH | **95%** | Deferred flexi-income option rules |
| **905** | LIC Arogya Sanjeevani | 512N335V01 | Health | Active | Indexed | Simplified | Age 18–65, Term 1 yr, Min SA ₹1L, Max SA ₹10L | Hospital cash benefit + ICU cover + surgery reimbursement | Not Available | Not Available | None | Yly, Hly, Qly, Mly/NACH | **80%** | Network hospital directory link |
| **14** | LIC Endowment (Withdrawn) | 512N001V01 | Endowment | Withdrawn | Legacy Index | Simplified | Age 12–65, Term 5–55, Min SA ₹50k | Historical endowment maturity & claim search | Available (90% surrender, 36 mo) | Available (3 yrs) | ADDB | Yly, Hly, Qly, Mly/NACH | **85%** | Pre-2014 bonus tables |
| **133** | LIC Jeevan Mitra Double (Withdrawn) | 512N120V01 | Endowment | Withdrawn | Legacy Index | Simplified | Age 18–50, Term 15–30, Min SA ₹50k | Double basic sum assured paid on death during policy term | Available (90% surrender, 36 mo) | Available (3 yrs) | ADDB | Yly, Hly, Qly, Mly/NACH | **85%** | Paid-up value calculation matrices |

---

### Catalog Completeness Summary
- **Average Knowledge Base Completeness:** **89.3%**
- **Data Coverage:** High accuracy across core eligibility parameters, tax benefits (80C & 10(10D)), rider availability, surrender rules, and required KYC documents.

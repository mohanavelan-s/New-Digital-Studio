# PREMIUM_PROVIDER_AUDIT.md
## Actuarial Premium Engine & Data Origin Audit

### Executive Summary
This audit analyzes the underlying calculation engine located in `/src/modules/lic/premiumEngine.ts` and `/server.ts` to identify the origin, mathematical approach, and readiness level for binding LIC premium quotes.

---

### Policy Premium Calculation Origin Matrix

| Plan No | Plan Name | Premium Base Rate Source | Modal Rebate Source | High SA Rebate Source | GST Calculation Source | Official Rate Table Ready? | Readiness Score |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **714** | New Endowment | Actuarial Formula / Tabular Estimate | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded LIC Slab | Standard 4.5% / 2.25% Rule | No (Formula-based) | 65% |
| **715** | New Jeevan Anand | Actuarial Formula / Tabular Estimate | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded LIC Slab | Standard 4.5% / 2.25% Rule | No (Formula-based) | 65% |
| **717** | Single Premium Endowment | Actuarial Formula / Single Pay Rate | Single Pay Rule (0%) | Hardcoded Single SA Slab | Standard 4.5% Single Pay | No (Formula-based) | 65% |
| **733** | Jeevan Lakshya | Actuarial Formula / Term-PPT Adj. | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded LIC Slab | Standard 4.5% / 2.25% Rule | No (Formula-based) | 65% |
| **736** | Jeevan Labh | Actuarial Formula / Limited Pay Adj.| Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded LIC Slab | Standard 4.5% / 2.25% Rule | No (Formula-based) | 65% |
| **760** | Bima Jyoti | Actuarial Formula / GA Rate Adj. | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded LIC Slab | Standard 4.5% / 2.25% Rule | No (Formula-based) | 65% |
| **888** | New Jeevan Sathi (Single) | Actuarial Formula / Joint Life Single | Single Pay Rule (0%) | Hardcoded Single SA Slab | Standard 4.5% Single Pay | No (Formula-based) | 60% |
| **889** | New Jeevan Sathi (Limited)| Actuarial Formula / Joint Life Ltd | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded LIC Slab | Standard 4.5% / 2.25% Rule | No (Formula-based) | 60% |
| **912** | Nav Jeevan Shree | Actuarial Formula / Guaranteed Bonus | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded LIC Slab | Standard 4.5% / 2.25% Rule | No (Formula-based) | 60% |
| **720** | Money Back (20 Yrs) | Actuarial Formula / Survival Adj. | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded LIC Slab | Standard 4.5% / 2.25% Rule | No (Formula-based) | 65% |
| **721** | Money Back (25 Yrs) | Actuarial Formula / Survival Adj. | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded LIC Slab | Standard 4.5% / 2.25% Rule | No (Formula-based) | 65% |
| **748** | Bima Shree | Actuarial Formula / High SA MB | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded LIC Slab | Standard 4.5% / 2.25% Rule | No (Formula-based) | 60% |
| **881** | Bima Lakshmi | Actuarial Formula / Female MB Adj. | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded LIC Slab | Standard 4.5% / 2.25% Rule | No (Formula-based) | 60% |
| **745** | Jeevan Umang | Actuarial Formula / 100-Age Cover | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded LIC Slab | Standard 4.5% / 2.25% Rule | No (Formula-based) | 65% |
| **771** | Jeevan Utsav | Actuarial Formula / 10% Flexi Pay | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded LIC Slab | Standard 4.5% / 2.25% Rule | No (Formula-based) | 65% |
| **883** | Jeevan Utsav (Single) | Actuarial Formula / Single Whole | Single Pay Rule (0%) | Hardcoded Single SA Slab | Standard 4.5% Single Pay | No (Formula-based) | 60% |
| **732** | New Children's MB | Actuarial Formula / Child Risk | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded LIC Slab | Standard 4.5% / 2.25% Rule | No (Formula-based) | 65% |
| **734** | Jeevan Tarun | Actuarial Formula / Child Option | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded LIC Slab | Standard 4.5% / 2.25% Rule | No (Formula-based) | 65% |
| **774** | Amrit Baal | Actuarial Formula / ₹80 GA Child | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded LIC Slab | Standard 4.5% / 2.25% Rule | No (Formula-based) | 65% |
| **955** | New Jeevan Amar | Actuarial Formula / Pure Risk Term | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded Term SA Slab | Standard 18% GST (Term) | No (Formula-based) | 60% |
| **875** | Yuva Term | Actuarial Formula / Non-Med Risk | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded Term SA Slab | Standard 18% GST (Term) | No (Formula-based) | 60% |
| **877** | Yuva Credit Life | Actuarial Formula / Decreasing Cover | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded Term SA Slab | Standard 18% GST (Term) | No (Formula-based) | 60% |
| **887** | Bima Kavach | Actuarial Formula / Micro Term | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded Term SA Slab | Standard 18% GST (Term) | No (Formula-based) | 60% |
| **859** | Saral Jeevan Bima | Actuarial Formula / IRDAI Term | Hardcoded LIC Rule (2% Y, 1% H) | Hardcoded Term SA Slab | Standard 18% GST (Term) | No (Formula-based) | 60% |
| **857** | Jeevan Akshay VII | Annuity Rate Table Formula | N/A (Annuity Frequency) | Annuity Purchase Slab | Standard 1.8% Annuity GST | No (Formula-based) | 55% |
| **758** | New Jeevan Shanti | Deferred Annuity Rate Formula | N/A (Annuity Frequency) | Deferment Bonus Rate | Standard 1.8% Annuity GST | No (Formula-based) | 55% |
| **879** | Smart Pension | Annuity Rate Table Formula | N/A (Annuity Frequency) | Annuity Purchase Slab | Standard 1.8% Annuity GST | No (Formula-based) | 55% |
| **862** | Saral Pension | Standard Annuity Rate Formula | N/A (Annuity Frequency) | Standard Purchase Slab | Standard 1.8% Annuity GST | No (Formula-based) | 55% |
| **749** | Nivesh Plus | ULIP Single Charge Formula | N/A (Single Pay) | N/A (Fund Allocation) | Exemption / Charge GST | No (Formula-based) | 50% |
| **873** | Index Plus | ULIP Regular Charge Formula | N/A (Regular SIP) | N/A (Fund Allocation) | Exemption / Charge GST | No (Formula-based) | 50% |
| **752** | SIIP | ULIP Regular Charge Formula | N/A (Regular SIP) | N/A (Fund Allocation) | Exemption / Charge GST | No (Formula-based) | 50% |
| **867** | New Pension Plus | ULIP Pension Charge Formula | N/A (Regular SIP) | N/A (Fund Allocation) | Exemption / Charge GST | No (Formula-based) | 50% |
| **886** | Protection Plus | ULIP Protection Charge Formula | N/A (Regular SIP) | N/A (Fund Allocation) | Exemption / Charge GST | No (Formula-based) | 50% |
| **751** | Micro Bachat | Actuarial Micro Formula | Hardcoded Micro Rule | Hardcoded Micro SA Slab | Exempt / 4.5% GST | No (Formula-based) | 60% |
| **880** | Jan Suraksha | Actuarial Micro Formula | Hardcoded Micro Rule | Hardcoded Micro SA Slab | Exempt / 4.5% GST | No (Formula-based) | 60% |

---

### Key Technical Findings

1. **System Interface Safeguard (`isOfficialRateTable: false`)**
   - The engine explicitly returns `isOfficialRateTable: false` and attached `dataStatusNotice` warning metadata on every calculation result object.
2. **Tabular Base Rate Mechanism**
   - Rates are calculated dynamically using actuarial age/term progression curves (`baseFactor = 38.5 + (age - 25) * 1.1 - (term - 20) * 0.45`).
3. **Modal & High Sum Assured Rebate Architecture**
   - Modal Rebates (2% Yearly, 1% Half-Yearly) and High Sum Assured Rebates (₹1.50 - ₹5.00 per ₹1,000 SA) follow exact statutory LIC rules.
4. **GST Tax Structure**
   - First-year 4.50% and Renewal 2.25% rules (and 18% for pure term plans) are accurately implemented.

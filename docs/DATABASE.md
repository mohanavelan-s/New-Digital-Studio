# LIC Premium CRM - Database Schema & Data Dictionary

## 1. Knowledge Base Domain (`lic_knowledge`)
Stores normalized definitions for all active and historical LIC plans.

### `plans` Schema
```typescript
interface LICPlan {
  planNo: string;           // e.g. "733", "736", "760"
  name: string;             // e.g. "LIC Jeevan Labh"
  uin: string;              // Official IRDAI UIN
  category: "Endowment" | "Money Back" | "Term Assurance" | "Pension & Annuity" | "ULIP" | "Health Insurance" | "Micro Insurance";
  status: "Active" | "Withdrawn";
  summary: string;
  eligibility: {
    minAge: number;
    maxAge: number;
    minTerm: number;
    maxTerm: number;
    minPPT: number;
    maxPPT: number;
    minSumAssured: number;
    maxSumAssured: number | "No Limit";
  };
  benefits: {
    maturityBenefit: string;
    deathBenefit: string;
    survivalBenefit?: string;
    guaranteedAddition?: string;
    bonusRateEstimate?: string;
  };
  premiumModes: ("Yearly" | "Half-Yearly" | "Quarterly" | "Monthly/NACH")[];
  ridersAvailable: ("Accidental Death & Disability" | "Term Assurance Rider" | "Critical Illness Rider" | "Premium Waiver Benefit")[];
  loanFacility: {
    available: boolean;
    waitingPeriodMonths: number;
    maxLoanPercentInSurrender: number;
  };
  surrenderRules: string;
  taxBenefits: string;
  riskLevel: "Guaranteed Zero Risk" | "Moderate Risk" | "Market Linked";
}
```

---

## 2. Premium Matrix Domain (`lic_premium`)
Stores tabular rate factors, mode rebates, high sum assured rebates, rider rates, and GST logic.

### Rate Calculation Factors
- **Tabular Rate**: Base rate per ₹1,000 Sum Assured indexed by Plan, Entry Age, Policy Term, and PPT.
- **Mode Rebate**:
  - Yearly: -2.0% of Tabular Premium
  - Half-Yearly: -1.0% of Tabular Premium
  - Quarterly / Monthly: 0%
- **High Sum Assured Rebates**:
  - Below ₹2,00,000 SA: Nil
  - ₹2,00,000 – ₹4,95,000 SA: ₹1.50 per ₹1,000 SA discount
  - ₹5,00,000 – ₹9,95,000 SA: ₹2.50 per ₹1,000 SA discount
  - ₹10,00,000+ SA: ₹3.00 per ₹1,000 SA discount
- **GST Structure**:
  - Traditional Savings (Endowment / Money Back): First Year = 4.5%, Renewal Years = 2.25%.
  - Pure Term / Riders: All Years = 18.0%.

---

## 3. CRM Domain (`crm`)
Stores customer leads, policy portfolios, tasks, and interaction activity logs.

### `customers` Schema
```typescript
interface LICCustomer {
  id: string;
  name: string;
  dob: string;
  age: number;
  gender: "Male" | "Female";
  phone: string;
  email: string;
  occupation: string;
  annualIncome: number;
  budgetPerYear: number;
  financialGoal: "Child Education" | "Marriage" | "Retirement Pension" | "Wealth Accumulation" | "Pure Family Protection" | "Tax Saving";
  existingPolicies: {
    policyNumber: string;
    planNo: string;
    planName: string;
    sumAssured: number;
    commencementDate: string;
    premiumAmount: number;
    premiumMode: string;
    status: "In Force" | "Lapsed" | "Paid Up" | "Matured";
  }[];
  purchasedPolicies: string[];
  interestedPlanNos: string[];
  notes: string[];
  status: "New Lead" | "Contacted" | "Proposal Shared" | "Policy Issued" | "Closed / Lost";
  createdAt: string;
  lastContactedAt: string;
}
```

### `crm_tasks` Schema
```typescript
interface CRMTask {
  id: string;
  customerId: string;
  customerName: string;
  type: "Call" | "Meeting" | "Proposal Follow-up" | "Renewal Reminder" | "Policy Maturity Service";
  title: string;
  dueDate: string;
  priority: "High" | "Medium" | "Low";
  status: "Pending" | "Completed" | "Deferred";
  notes?: string;
}
```

export type LICPlanCategory = 
  | "Endowment"
  | "Money Back"
  | "Term Assurance"
  | "Pension & Annuity"
  | "Annuity"
  | "ULIP"
  | "Health Insurance"
  | "Micro Insurance"
  | "Micro"
  | "Whole Life"
  | "Child";

export type LICPlanStatus = "Active" | "Withdrawn";

export type LICPremiumMode = "Single" | "Yearly" | "Half-Yearly" | "Quarterly" | "Monthly/NACH";

export type LICRiderType = 
  | "Accidental Death & Disability" 
  | "Term Assurance Rider" 
  | "Critical Illness Rider" 
  | "Premium Waiver Benefit"
  | "Term Rider";

export interface LICPlanEligibility {
  minAge: number;
  maxAge: number;
  minTerm: number;
  maxTerm: number;
  minPPT: number;
  maxPPT: number;
  minSumAssured: number;
  maxSumAssured: number | "No Limit" | "Option Dependent" | string;
  allowedModes: LICPremiumMode[];
}

export interface LICPlanBenefits {
  maturityBenefit: string;
  deathBenefit: string;
  survivalBenefit?: string;
  guaranteedAddition?: string;
  bonusRateEstimate?: string; // e.g. "₹42 - ₹48 per ₹1000 SA per year"
  finalAdditionalBonus?: string;
}

export interface LICPlan {
  planNo: string;
  name: string;
  uin: string;
  category: LICPlanCategory;
  status: LICPlanStatus;
  summary: string;
  eligibility: LICPlanEligibility;
  benefits: LICPlanBenefits;
  premiumModes: LICPremiumMode[];
  riders: LICRiderType[];
  loan: {
    available: boolean;
    waitingPeriodMonths: number;
    maxLoanPercentInSurrender: number;
  };
  surrender: {
    available: boolean;
    waitingPeriodYears: number;
    terms: string;
  };
  taxBenefits: string;
  riskLevel: "Guaranteed Zero Risk" | "Moderate Risk" | "Market Linked";
  documents: string[];
}

export interface RiderSelections {
  addb: boolean;          // Accidental Death & Disability
  termRider: boolean;     // Term Assurance Rider
  cir: boolean;           // Critical Illness Rider
  pwb: boolean;           // Premium Waiver Benefit
}

export interface PremiumCalculationRequest {
  planNo: string;
  age: number;
  gender: "Male" | "Female";
  sumAssured: number;
  policyTerm: number;
  ppt: number;
  mode: "Yearly" | "Half-Yearly" | "Quarterly" | "Monthly/NACH";
  riders: RiderSelections;
}

export interface CashflowProjection {
  policyYear: number;
  age: number;
  annualPremiumPaid: number;
  cumulativePremiumPaid: number;
  guaranteedSumAssured: number;
  accruedBonus: number;
  estimatedDeathBenefit: number;
  estimatedMaturityValue: number;
  surrenderValue: number;
  loanAvailable: number;
}

export interface PremiumCalculationResult {
  planNo: string;
  planName: string;
  age: number;
  gender: "Male" | "Female";
  sumAssured: number;
  policyTerm: number;
  ppt: number;
  mode: "Yearly" | "Half-Yearly" | "Quarterly" | "Monthly/NACH";
  tabularRatePerThousand: number;
  grossBasePremium: number;
  hsaRebateAmount: number;
  modeRebateAmount: number;
  netBasePremium: number;
  riderPremiums: {
    addb: number;
    termRider: number;
    cir: number;
    pwb: number;
    totalRiderPremium: number;
  };
  subtotalPremium: number;
  gstFirstYearRate: number; // e.g. 0.045 (4.5%)
  gstRenewalRate: number;   // e.g. 0.0225 (2.25%)
  gstFirstYearAmount: number;
  gstRenewalAmount: number;
  totalFirstYearInstalment: number;
  totalRenewalInstalment: number;
  totalFirstYearAnnualOutlay: number;
  totalRenewalAnnualOutlay: number;
  totalCumulativePremiumPaid: number;
  estimatedGuaranteedMaturity: number;
  estimatedBonus: number;
  estimatedTotalMaturity: number;
  cashflows: CashflowProjection[];
}

export interface PlanComparisonMatrix {
  customerAge: number;
  sumAssured: number;
  mode: string;
  plans: PremiumCalculationResult[];
}

export interface LICCustomerPolicy {
  id: string;
  policyNumber: string;
  planNo: string;
  planName: string;
  sumAssured: number;
  commencementDate: string;
  premiumAmount: number;
  premiumMode: string;
  status: "In Force" | "Lapsed" | "Paid Up" | "Matured";
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  type: "Lead Created" | "Phone Call" | "Meeting" | "Proposal Shared" | "Policy Issued" | "Note Added" | "Task Completed";
  description: string;
  author: string;
}

export interface LICCustomer {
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
  existingPolicies: LICCustomerPolicy[];
  purchasedPlanNos: string[];
  interestedPlanNos: string[];
  notes: string[];
  activities: ActivityLog[];
  status: "New Lead" | "Contacted" | "Proposal Shared" | "Policy Issued" | "Closed / Lost";
  createdAt: string;
  lastContactedAt: string;
}

export interface CRMTask {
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

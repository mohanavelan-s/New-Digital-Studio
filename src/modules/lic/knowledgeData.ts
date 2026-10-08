import { LICPlan } from "./types";

export const LIC_KNOWLEDGE_BASE: LICPlan[] = [
  // ENDOWMENT
  {
    planNo: "714",
    name: "LIC New Endowment Plan",
    uin: "512N277V02",
    category: "Endowment",
    status: "Active",
    summary: "Standard participating endowment assurance plan offering a combination of protection, savings, and loan facilities.",
    eligibility: {
      minAge: 8,
      maxAge: 52,
      minTerm: 12,
      maxTerm: 35,
      minPPT: 12,
      maxPPT: 35,
      minSumAssured: 100000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Basic Sum Assured + Simple Reversionary Bonuses + Final Additional Bonus.",
      deathBenefit: "Sum Assured on Death (higher of Basic SA or 7x Annual Premium) + Accrued Reversionary Bonuses."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability", "Term Assurance Rider", "Critical Illness Rider"],
    loan: { available: true, waitingPeriodMonths: 24, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 2, terms: "Payable after 2 full years of premium payment." },
    taxBenefits: "Deduction under Section 80C up to ₹1.5L/yr. Maturity tax-free u/s 10(10D).",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Identity Proof", "Address Proof", "Photograph", "Age Proof"]
  },
  {
    planNo: "715",
    name: "LIC New Jeevan Anand",
    uin: "512N279V03",
    category: "Endowment",
    status: "Active",
    summary: "Double benefit policy: Endowment maturity payout during life PLUS lifetime death cover even after maturity.",
    eligibility: {
      minAge: 18,
      maxAge: 50,
      minTerm: 15,
      maxTerm: 35,
      minPPT: 15,
      maxPPT: 35,
      minSumAssured: 100000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Basic Sum Assured + Reversionary Bonuses + FAB on survival to end of term.",
      deathBenefit: "During Term: 125% SA + Bonuses. After Term: Additional Basic Sum Assured paid whenever death occurs."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability", "Term Assurance Rider", "Critical Illness Rider"],
    loan: { available: true, waitingPeriodMonths: 24, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 2, terms: "Surrender allowed after 2 full years." },
    taxBenefits: "Section 80C & Section 10(10D) tax exemption.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Standard Age, Identity & Address Proof"]
  },
  {
    planNo: "717",
    name: "LIC Single Premium Endowment",
    uin: "512N283V02",
    category: "Endowment",
    status: "Active",
    summary: "Single premium lump-sum investment endowment policy offering guaranteed return plus reversionary bonuses.",
    eligibility: {
      minAge: 0,
      maxAge: 65,
      minTerm: 10,
      maxTerm: 25,
      minPPT: 1,
      maxPPT: 1,
      minSumAssured: 50000,
      maxSumAssured: "No Limit",
      allowedModes: ["Single"]
    },
    benefits: {
      maturityBenefit: "Basic Sum Assured + Simple Reversionary Bonuses + Final Additional Bonus.",
      deathBenefit: "Before Risk Commencement: Return of single premium. After Risk Commencement: Basic Sum Assured + Accrued Bonuses."
    },
    premiumModes: ["Single"],
    riders: ["Accidental Death & Disability"],
    loan: { available: true, waitingPeriodMonths: 12, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 1, terms: "Allowed anytime after 1 year." },
    taxBenefits: "Section 80C rebate on single premium (up to 10% or 20% of SA). Maturity tax-free u/s 10(10D).",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Identity Proof", "Address Proof", "PAN Card"]
  },
  {
    planNo: "733",
    name: "LIC Jeevan Lakshya",
    uin: "512N297V02",
    category: "Endowment",
    status: "Active",
    summary: "Participating policy providing annual income benefit to family in case of untimely demise of proposer during term, plus full maturity.",
    eligibility: {
      minAge: 18,
      maxAge: 50,
      minTerm: 13,
      maxTerm: 25,
      minPPT: 10,
      maxPPT: 22,
      minSumAssured: 100000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Basic Sum Assured + Simple Reversionary Bonus + FAB.",
      deathBenefit: "10% of Basic Sum Assured paid EVERY YEAR from death until maturity + 110% Basic SA at maturity + Bonuses."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability", "Term Assurance Rider", "Critical Illness Rider", "Premium Waiver Benefit"],
    loan: { available: true, waitingPeriodMonths: 24, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 2, terms: "Surrender allowed after 2 years." },
    taxBenefits: "Section 80C & 10(10D) tax exemption.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Proposer Age Proof", "Address Proof", "Income Proof"]
  },
  {
    planNo: "736",
    name: "LIC Jeevan Labh",
    uin: "512N304V02",
    category: "Endowment",
    status: "Active",
    summary: "High financial yield limited premium paying endowment plan with top bonus accumulation rates.",
    eligibility: {
      minAge: 8,
      maxAge: 59,
      minTerm: 16,
      maxTerm: 25,
      minPPT: 10,
      maxPPT: 16,
      minSumAssured: 200000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Basic Sum Assured + Simple Reversionary Bonuses + FAB.",
      deathBenefit: "Sum Assured on Death + Accrued Bonuses."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability", "Term Assurance Rider", "Critical Illness Rider", "Premium Waiver Benefit"],
    loan: { available: true, waitingPeriodMonths: 24, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 2, terms: "Payable after 2 years." },
    taxBenefits: "Section 80C & 10(10D) benefits.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Identity Proof", "Address Proof", "PAN Card"]
  },
  {
    planNo: "760",
    name: "LIC Bima Jyoti",
    uin: "512N339V02",
    category: "Endowment",
    status: "Active",
    summary: "Guaranteed Addition endowment policy accruing guaranteed ₹50 per ₹1,000 Sum Assured at the end of each policy year.",
    eligibility: {
      minAge: 0,
      maxAge: 60,
      minTerm: 15,
      maxTerm: 20,
      minPPT: 10,
      maxPPT: 15,
      minSumAssured: 100000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Basic Sum Assured + Guaranteed Additions of ₹50/thousand SA per year.",
      deathBenefit: "125% of Basic Sum Assured + Accrued Guaranteed Additions."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability", "Term Assurance Rider", "Critical Illness Rider", "Premium Waiver Benefit"],
    loan: { available: true, waitingPeriodMonths: 24, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 2, terms: "Surrender allowed after 2 full years." },
    taxBenefits: "Section 80C & 10(10D) tax benefits.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Standard Identity, Age & Address Proof"]
  },
  {
    planNo: "888",
    name: "LIC New Jeevan Sathi (Single)",
    uin: "512N340V01",
    category: "Endowment",
    status: "Active",
    summary: "Joint life single premium policy covering both spouses under a single endowment umbrella.",
    eligibility: {
      minAge: 18,
      maxAge: 55,
      minTerm: 10,
      maxTerm: 25,
      minPPT: 1,
      maxPPT: 1,
      minSumAssured: 200000,
      maxSumAssured: "No Limit",
      allowedModes: ["Single"]
    },
    benefits: {
      maturityBenefit: "Sum Assured + Accrued Bonuses on survival of either/both spouses.",
      deathBenefit: "Sum Assured payable on 1st death + Sum Assured on 2nd death."
    },
    premiumModes: ["Single"],
    riders: ["Accidental Death & Disability"],
    loan: { available: true, waitingPeriodMonths: 12, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 1, terms: "Surrender after 1 year." },
    taxBenefits: "Section 80C & 10(10D) tax exemption.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Marriage Proof", "KYC of both Spouses"]
  },
  {
    planNo: "889",
    name: "LIC New Jeevan Sathi (Limited)",
    uin: "512N341V01",
    category: "Endowment",
    status: "Active",
    summary: "Limited premium joint life endowment protection for husband and wife.",
    eligibility: {
      minAge: 18,
      maxAge: 50,
      minTerm: 12,
      maxTerm: 25,
      minPPT: 8,
      maxPPT: 15,
      minSumAssured: 200000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Sum Assured + Reversionary Bonuses + FAB at end of term.",
      deathBenefit: "Sum Assured on 1st death + Future premiums waived + Sum Assured on 2nd death."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability"],
    loan: { available: true, waitingPeriodMonths: 24, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 2, terms: "Allowed after 2 full years." },
    taxBenefits: "Section 80C & 10(10D) tax exempt.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["KYC & Marriage Proof"]
  },
  {
    planNo: "912",
    name: "LIC Nav Jeevan Shree",
    uin: "512N342V01",
    category: "Endowment",
    status: "Active",
    summary: "High Sum Assured guaranteed addition endowment plan tailored for affluent professionals and business owners.",
    eligibility: {
      minAge: 18,
      maxAge: 55,
      minTerm: 10,
      maxTerm: 20,
      minPPT: 5,
      maxPPT: 10,
      minSumAssured: 1000000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Basic Sum Assured + Guaranteed Addition ₹60/thousand SA + Loyalty Additions.",
      deathBenefit: "125% Sum Assured + Guaranteed Additions."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability", "Critical Illness Rider"],
    loan: { available: true, waitingPeriodMonths: 12, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 1, terms: "Surrender allowed after 1 year." },
    taxBenefits: "Section 80C & 10(10D) coverage.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["3 Years ITR / Audited Financials", "Medical Checkup Reports"]
  },

  // MONEY BACK
  {
    planNo: "720",
    name: "LIC New Money Back Plan (20 Years)",
    uin: "512N280V02",
    category: "Money Back",
    status: "Active",
    summary: "Periodic liquidity returns every 4 years along with financial protection throughout 20-year term.",
    eligibility: {
      minAge: 13,
      maxAge: 50,
      minTerm: 20,
      maxTerm: 20,
      minPPT: 15,
      maxPPT: 15,
      minSumAssured: 100000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "40% Basic SA + Simple Reversionary Bonuses + FAB.",
      deathBenefit: "125% Basic SA + Bonuses without deduction of survival payouts.",
      survivalBenefit: "20% SA at end of 4th, 8th, 12th, and 16th years."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability", "Term Rider", "Critical Illness Rider"],
    loan: { available: true, waitingPeriodMonths: 24, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 2, terms: "Surrender after 2 years." },
    taxBenefits: "Section 80C & 10(10D) benefits.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Identity & Age Proof", "Address Proof"]
  },
  {
    planNo: "721",
    name: "LIC New Money Back Plan (25 Years)",
    uin: "512N281V02",
    category: "Money Back",
    status: "Active",
    summary: "Long-term money back liquidity assurance with cash returns every 5 years.",
    eligibility: {
      minAge: 13,
      maxAge: 45,
      minTerm: 25,
      maxTerm: 25,
      minPPT: 20,
      maxPPT: 20,
      minSumAssured: 100000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "40% Basic SA + Simple Reversionary Bonuses + FAB at 25th year.",
      deathBenefit: "125% Basic SA + Bonuses.",
      survivalBenefit: "15% SA at end of 5th, 10th, 15th, and 20th policy years."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability", "Term Rider"],
    loan: { available: true, waitingPeriodMonths: 24, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 2, terms: "Surrender allowed after 2 full years." },
    taxBenefits: "Section 80C & 10(10D) tax exempt.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Standard Identity, Age & Address Proof"]
  },
  {
    planNo: "748",
    name: "LIC Bima Shree",
    uin: "512N316V02",
    category: "Money Back",
    status: "Active",
    summary: "HNI money back guaranteed addition plan for sum assured starting from ₹10 Lakhs.",
    eligibility: {
      minAge: 18,
      maxAge: 55,
      minTerm: 14,
      maxTerm: 20,
      minPPT: 10,
      maxPPT: 16,
      minSumAssured: 1000000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Remaining SA % + Guaranteed Additions (₹50/thousand) + FAB.",
      deathBenefit: "125% SA + Guaranteed Additions.",
      survivalBenefit: "30% - 45% SA money back payouts depending on term."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability", "Term Rider"],
    loan: { available: true, waitingPeriodMonths: 12, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 1, terms: "Payable after 1 year." },
    taxBenefits: "Section 80C & 10(10D) tax benefits.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Income Proof (ITR)", "Medical Checkup"]
  },
  {
    planNo: "881",
    name: "LIC Bima Lakshmi",
    uin: "512N343V01",
    category: "Money Back",
    status: "Active",
    summary: "Special women-centric money back plan offering frequent survival payouts and health rider benefits.",
    eligibility: {
      minAge: 18,
      maxAge: 50,
      minTerm: 15,
      maxTerm: 20,
      minPPT: 10,
      maxPPT: 15,
      minSumAssured: 200000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "40% SA + Bonuses + FAB.",
      deathBenefit: "125% SA + Accrued Bonuses.",
      survivalBenefit: "20% SA every 3rd or 4th year."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability", "Critical Illness Rider"],
    loan: { available: true, waitingPeriodMonths: 24, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 2, terms: "Allowed after 2 years." },
    taxBenefits: "Section 80C & 10(10D) exemption.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["KYC & Age Proof"]
  },

  // WHOLE LIFE
  {
    planNo: "745",
    name: "LIC Jeevan Umang",
    uin: "512N312V02",
    category: "Whole Life",
    status: "Active",
    summary: "Whole life participating plan offering 8% guaranteed annual survival income payouts till Age 100 plus lump sum maturity.",
    eligibility: {
      minAge: 0,
      maxAge: 55,
      minTerm: 100,
      maxTerm: 100,
      minPPT: 15,
      maxPPT: 30,
      minSumAssured: 200000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Sum Assured + Simple Reversionary Bonuses + Final Additional Bonus at Age 100.",
      deathBenefit: "Sum Assured on Death + Accrued Bonuses.",
      survivalBenefit: "8% of Basic Sum Assured paid every year starting from end of PPT till Age 99."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability", "Term Rider", "Critical Illness Rider", "Premium Waiver Benefit"],
    loan: { available: true, waitingPeriodMonths: 24, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 2, terms: "Surrender allowed after 2 full years." },
    taxBenefits: "Section 80C & 8% annual tax-free income u/s 10(10D).",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Age Proof", "Address Proof", "Bank Mandate"]
  },
  {
    planNo: "771",
    name: "LIC Jeevan Utsav",
    uin: "512N363V01",
    category: "Whole Life",
    status: "Active",
    summary: "Guaranteed 10% annual income for life after PPT completion, plus high life protection till age 100.",
    eligibility: {
      minAge: 0,
      maxAge: 65,
      minTerm: 100,
      maxTerm: 100,
      minPPT: 5,
      maxPPT: 16,
      minSumAssured: 500000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "10% of Basic SA annually for life after PPT + Sum Assured on Death at Age 100.",
      deathBenefit: "Sum Assured on Death + Accrued Guaranteed Additions (₹40/thousand SA during PPT)."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability", "Term Rider", "Critical Illness Rider", "Premium Waiver Benefit"],
    loan: { available: true, waitingPeriodMonths: 24, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 2, terms: "Surrender allowed after 2 years." },
    taxBenefits: "Section 80C & 10(10D) tax benefits.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Identity & Address Proof", "Bank Mandate for Direct Deposit"]
  },
  {
    planNo: "883",
    name: "LIC Jeevan Utsav (Single Premium)",
    uin: "512N364V01",
    category: "Whole Life",
    status: "Active",
    summary: "Single premium whole life guaranteed 10% annual income payout plan.",
    eligibility: {
      minAge: 0,
      maxAge: 65,
      minTerm: 100,
      maxTerm: 100,
      minPPT: 1,
      maxPPT: 1,
      minSumAssured: 500000,
      maxSumAssured: "No Limit",
      allowedModes: ["Single"]
    },
    benefits: {
      maturityBenefit: "10% of SA paid annually for life starting 3rd policy year + Basic SA at Age 100.",
      deathBenefit: "125% of Single Premium + Guaranteed Additions."
    },
    premiumModes: ["Single"],
    riders: ["Accidental Death & Disability"],
    loan: { available: true, waitingPeriodMonths: 12, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 1, terms: "Allowed after 1 year." },
    taxBenefits: "Section 80C & 10(10D) tax exempt.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Identity Proof", "PAN Card", "Bank Cheque"]
  },

  // CHILD PLANS
  {
    planNo: "732",
    name: "LIC New Children's Money Back Plan",
    uin: "512N296V02",
    category: "Child",
    status: "Active",
    summary: "Participating child money back plan for educational and career milestones at ages 18, 20, and 22.",
    eligibility: {
      minAge: 0,
      maxAge: 12,
      minTerm: 13,
      maxTerm: 25,
      minPPT: 13,
      maxPPT: 25,
      minSumAssured: 100000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "40% Basic SA + Simple Reversionary Bonuses + FAB at age 25.",
      deathBenefit: "Sum Assured on Death + Bonuses.",
      survivalBenefit: "20% Basic SA paid at child age 18, 20, and 22."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Premium Waiver Benefit"],
    loan: { available: true, waitingPeriodMonths: 24, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 2, terms: "Surrender allowed after 2 years." },
    taxBenefits: "Section 80C & 10(10D) exemption.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Child Birth Certificate", "Proposer KYC"]
  },
  {
    planNo: "734",
    name: "LIC Jeevan Tarun",
    uin: "512N299V02",
    category: "Child",
    status: "Active",
    summary: "Flexible educational child plan offering 4 survival benefit payout options from ages 20 to 24.",
    eligibility: {
      minAge: 0,
      maxAge: 12,
      minTerm: 13,
      maxTerm: 25,
      minPPT: 8,
      maxPPT: 20,
      minSumAssured: 75000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Remaining SA % + Bonuses + FAB at age 25.",
      deathBenefit: "Sum Assured on Death + Accrued Bonuses.",
      survivalBenefit: "5% to 15% SA annually from age 20 to 24 as per chosen option."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Premium Waiver Benefit"],
    loan: { available: true, waitingPeriodMonths: 24, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 2, terms: "Payable after 2 years." },
    taxBenefits: "Section 80C & 10(10D) tax benefits.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Child Birth Certificate", "Proposer Aadhaar & PAN"]
  },
  {
    planNo: "774",
    name: "LIC Amrit Baal",
    uin: "512N365V01",
    category: "Child",
    status: "Active",
    summary: "High guaranteed addition child endowment plan accruing ₹80 per ₹1,000 SA for higher education funds.",
    eligibility: {
      minAge: 0,
      maxAge: 13,
      minTerm: 10,
      maxTerm: 25,
      minPPT: 5,
      maxPPT: 10,
      minSumAssured: 200000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Sum Assured + Guaranteed Additions of ₹80/thousand SA per year.",
      deathBenefit: "Sum Assured on Death + Accrued Guaranteed Additions."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Premium Waiver Benefit"],
    loan: { available: true, waitingPeriodMonths: 24, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 2, terms: "Surrender allowed after 2 full years." },
    taxBenefits: "Section 80C & 10(10D) benefits.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Child Birth Certificate", "Proposer Income Proof"]
  },

  // TERM ASSURANCE
  {
    planNo: "955",
    name: "LIC New Jeevan Amar",
    uin: "512N332V02",
    category: "Term Assurance",
    status: "Active",
    summary: "Pure offline protection term plan offering level or increasing sum assured options.",
    eligibility: {
      minAge: 18,
      maxAge: 65,
      minTerm: 10,
      maxTerm: 40,
      minPPT: 10,
      maxPPT: 40,
      minSumAssured: 2500000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly"]
    },
    benefits: {
      maturityBenefit: "Nil.",
      deathBenefit: "Level Sum Assured OR Increasing Sum Assured (increases 10% per year from 6th to 15th year)."
    },
    premiumModes: ["Yearly", "Half-Yearly"],
    riders: ["Accidental Death & Disability"],
    loan: { available: false, waitingPeriodMonths: 0, maxLoanPercentInSurrender: 0 },
    surrender: { available: false, waitingPeriodYears: 0, terms: "No surrender value for regular pay." },
    taxBenefits: "Section 80C deduction & tax-free death claim u/s 10(10D).",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["ITR / Form 16", "Comprehensive Medical Exam", "KYC"]
  },
  {
    planNo: "875",
    name: "LIC Yuva Term",
    uin: "512N366V01",
    category: "Term Assurance",
    status: "Active",
    summary: "Affordable pure protection term plan tailored specifically for young adults aged 18 to 45.",
    eligibility: {
      minAge: 18,
      maxAge: 45,
      minTerm: 15,
      maxTerm: 40,
      minPPT: 10,
      maxPPT: 40,
      minSumAssured: 5000000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly"]
    },
    benefits: {
      maturityBenefit: "Nil.",
      deathBenefit: "Sum Assured paid to nominee upon demise during policy term."
    },
    premiumModes: ["Yearly", "Half-Yearly"],
    riders: ["Accidental Death & Disability"],
    loan: { available: false, waitingPeriodMonths: 0, maxLoanPercentInSurrender: 0 },
    surrender: { available: false, waitingPeriodYears: 0, terms: "No surrender value for regular pay." },
    taxBenefits: "Section 80C & 10(10D) tax benefits.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Salary Slips / Bank Statement", "Identity & Address Verification"]
  },
  {
    planNo: "877",
    name: "LIC Yuva Credit Life",
    uin: "512N367V01",
    category: "Term Assurance",
    status: "Active",
    summary: "Decreasing term cover policy designed to shield home loan, education loan, or vehicle loan liabilities.",
    eligibility: {
      minAge: 18,
      maxAge: 60,
      minTerm: 5,
      maxTerm: 30,
      minPPT: 5,
      maxPPT: 30,
      minSumAssured: 500000,
      maxSumAssured: "No Limit",
      allowedModes: ["Single", "Yearly"]
    },
    benefits: {
      maturityBenefit: "Nil.",
      deathBenefit: "Decreasing Sum Assured matching outstanding loan principal balance."
    },
    premiumModes: ["Single", "Yearly"],
    riders: [],
    loan: { available: false, waitingPeriodMonths: 0, maxLoanPercentInSurrender: 0 },
    surrender: { available: false, waitingPeriodYears: 0, terms: "Pro-rata refund on single pay." },
    taxBenefits: "Section 80C tax rebate.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Loan Sanction Letter", "KYC"]
  },
  {
    planNo: "887",
    name: "LIC Bima Kavach",
    uin: "512N368V01",
    category: "Term Assurance",
    status: "Active",
    summary: "Micro-term insurance offering basic life risk cover for lower income segments at nominal premiums.",
    eligibility: {
      minAge: 18,
      maxAge: 50,
      minTerm: 5,
      maxTerm: 20,
      minPPT: 5,
      maxPPT: 20,
      minSumAssured: 200000,
      maxSumAssured: "2000000",
      allowedModes: ["Yearly", "Half-Yearly"]
    },
    benefits: {
      maturityBenefit: "Nil.",
      deathBenefit: "Sum Assured paid to nominee."
    },
    premiumModes: ["Yearly", "Half-Yearly"],
    riders: [],
    loan: { available: false, waitingPeriodMonths: 0, maxLoanPercentInSurrender: 0 },
    surrender: { available: false, waitingPeriodYears: 0, terms: "No surrender value." },
    taxBenefits: "Section 80C rebate.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Aadhaar Card", "Ration Card / Voter ID"]
  },
  {
    planNo: "859",
    name: "LIC Saral Jeevan Bima",
    uin: "512N338V01",
    category: "Term Assurance",
    status: "Active",
    summary: "IRDAI standard pure term insurance plan with standard terms and simple eligibility criteria.",
    eligibility: {
      minAge: 18,
      maxAge: 65,
      minTerm: 5,
      maxTerm: 40,
      minPPT: 5,
      maxPPT: 40,
      minSumAssured: 500000,
      maxSumAssured: "2500000",
      allowedModes: ["Yearly", "Half-Yearly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Nil.",
      deathBenefit: "Sum Assured on Death (10x Annual Premium)."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability"],
    loan: { available: false, waitingPeriodMonths: 0, maxLoanPercentInSurrender: 0 },
    surrender: { available: false, waitingPeriodYears: 0, terms: "No surrender value." },
    taxBenefits: "Section 80C & 10(10D) tax benefits.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Aadhaar & PAN", "Income Proof"]
  },

  // ANNUITY & PENSION
  {
    planNo: "857",
    name: "LIC Jeevan Akshay VII",
    uin: "512N337V04",
    category: "Annuity",
    status: "Active",
    summary: "Immediate Annuity plan providing guaranteed lifelong pension starting immediately from single lumpsum purchase.",
    eligibility: {
      minAge: 30,
      maxAge: 85,
      minTerm: 1,
      maxTerm: 1,
      minPPT: 1,
      maxPPT: 1,
      minSumAssured: 100000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "No maturity benefit. Lifelong guaranteed pension.",
      deathBenefit: "Return of Purchase Price to nominee under Option F."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: [],
    loan: { available: true, waitingPeriodMonths: 3, maxLoanPercentInSurrender: 80 },
    surrender: { available: true, waitingPeriodYears: 0, terms: "Allowed under return of purchase price options after 3 months." },
    taxBenefits: "Purchase price u/s 80CCC. Pension taxable as per slab.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Age Proof", "Bank Mandate for Pension Direct Credit"]
  },
  {
    planNo: "758",
    name: "LIC New Jeevan Shanti",
    uin: "512N338V02",
    category: "Annuity",
    status: "Active",
    summary: "Deferred Annuity plan allowing lock-in of guaranteed high pension rates today for retirement 1 to 12 years later.",
    eligibility: {
      minAge: 30,
      maxAge: 79,
      minTerm: 1,
      maxTerm: 12,
      minPPT: 1,
      maxPPT: 1,
      minSumAssured: 150000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Guaranteed deferred pension payout for life after deferment period.",
      deathBenefit: "Purchase Price + Death Benefit Addition accrued during deferment."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: [],
    loan: { available: true, waitingPeriodMonths: 3, maxLoanPercentInSurrender: 80 },
    surrender: { available: true, waitingPeriodYears: 0, terms: "Allowed after 3 months." },
    taxBenefits: "Section 80CCC tax deduction on purchase.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Age Proof", "Bank Mandate", "KYC"]
  },
  {
    planNo: "879",
    name: "LIC Smart Pension",
    uin: "512N369V01",
    category: "Annuity",
    status: "Active",
    summary: "Joint life pension plan with flexible deferment and increasing annuity options.",
    eligibility: {
      minAge: 35,
      maxAge: 75,
      minTerm: 1,
      maxTerm: 10,
      minPPT: 1,
      maxPPT: 1,
      minSumAssured: 200000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Lifelong joint pension to self & spouse.",
      deathBenefit: "Return of Purchase Price to children/nominee."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: [],
    loan: { available: true, waitingPeriodMonths: 3, maxLoanPercentInSurrender: 80 },
    surrender: { available: true, waitingPeriodYears: 0, terms: "Surrender allowed after 3 months." },
    taxBenefits: "Section 80CCC tax rebate.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Spouse KYC & Bank Account Details"]
  },
  {
    planNo: "862",
    name: "LIC Saral Pension",
    uin: "512N342V01",
    category: "Annuity",
    status: "Active",
    summary: "IRDAI standard immediate annuity plan with 100% return of purchase price on death.",
    eligibility: {
      minAge: 40,
      maxAge: 80,
      minTerm: 1,
      maxTerm: 1,
      minPPT: 1,
      maxPPT: 1,
      minSumAssured: 100000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Lifelong guaranteed pension payout.",
      deathBenefit: "100% Return of Purchase Price."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: [],
    loan: { available: true, waitingPeriodMonths: 6, maxLoanPercentInSurrender: 80 },
    surrender: { available: true, waitingPeriodYears: 0, terms: "Surrender allowed after 6 months on critical illness diagnosis." },
    taxBenefits: "Section 80CCC tax rebate.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Age Proof", "Bank Mandate"]
  },

  // ULIP
  {
    planNo: "749",
    name: "LIC Nivesh Plus",
    uin: "512L317V02",
    category: "ULIP",
    status: "Active",
    summary: "Single premium unit-linked investment plan offering choice of Equity, Growth, Balanced, or Bond funds.",
    eligibility: {
      minAge: 0,
      maxAge: 70,
      minTerm: 10,
      maxTerm: 25,
      minPPT: 1,
      maxPPT: 1,
      minSumAssured: 125000,
      maxSumAssured: "Option Dependent",
      allowedModes: ["Single"]
    },
    benefits: {
      maturityBenefit: "Unit Fund Value at prevailing NAV.",
      deathBenefit: "Higher of Basic Sum Assured or Unit Fund Value."
    },
    premiumModes: ["Single"],
    riders: ["Accidental Death & Disability"],
    loan: { available: false, waitingPeriodMonths: 0, maxLoanPercentInSurrender: 0 },
    surrender: { available: true, waitingPeriodYears: 5, terms: "5 year lock-in period. Zero surrender penalty post 5 years." },
    taxBenefits: "Section 80C & 10(10D) tax exempt.",
    riskLevel: "Market Linked",
    documents: ["PAN Card", "Demat / KYC Details"]
  },
  {
    planNo: "873",
    name: "LIC Index Plus",
    uin: "512L347V01",
    category: "ULIP",
    status: "Active",
    summary: "Regular premium market-linked policy tracking Nifty 50 and Nifty 100 benchmark indices.",
    eligibility: {
      minAge: 0,
      maxAge: 60,
      minTerm: 10,
      maxTerm: 25,
      minPPT: 10,
      maxPPT: 25,
      minSumAssured: 300000,
      maxSumAssured: "Option Dependent",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Unit Fund Value + Guaranteed Additions accrued to fund.",
      deathBenefit: "Higher of Basic Sum Assured or Unit Fund Value."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability"],
    loan: { available: false, waitingPeriodMonths: 0, maxLoanPercentInSurrender: 0 },
    surrender: { available: true, waitingPeriodYears: 5, terms: "5 year lock-in." },
    taxBenefits: "Section 80C & 10(10D) coverage.",
    riskLevel: "Market Linked",
    documents: ["Identity & Address Verification", "PAN Card"]
  },
  {
    planNo: "752",
    name: "LIC SIIP (SIP ULIP)",
    uin: "512L334V02",
    category: "ULIP",
    status: "Active",
    summary: "Systematic investment plan style regular premium ULIP offering four investment fund options.",
    eligibility: {
      minAge: 0,
      maxAge: 65,
      minTerm: 10,
      maxTerm: 25,
      minPPT: 10,
      maxPPT: 25,
      minSumAssured: 400000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Unit Fund Value + Guaranteed Additions (up to 25% of annual premium).",
      deathBenefit: "Higher of Sum Assured or Fund Value."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability"],
    loan: { available: false, waitingPeriodMonths: 0, maxLoanPercentInSurrender: 0 },
    surrender: { available: true, waitingPeriodYears: 5, terms: "5 year statutory lock-in." },
    taxBenefits: "Section 80C & 10(10D) tax exempt.",
    riskLevel: "Market Linked",
    documents: ["Bank Account Mandate for Monthly SIP", "KYC"]
  },
  {
    planNo: "867",
    name: "LIC New Pension Plus",
    uin: "512L348V01",
    category: "ULIP",
    status: "Active",
    summary: "Unit-linked pension accumulation policy for creating retirement corpus via equity and debt funds.",
    eligibility: {
      minAge: 25,
      maxAge: 75,
      minTerm: 10,
      maxTerm: 42,
      minPPT: 10,
      maxPPT: 42,
      minSumAssured: 100000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Fund Value utilized to purchase immediate annuity or commute up to 60% tax free.",
      deathBenefit: "Higher of Fund Value or 105% of Total Premiums Paid."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: [],
    loan: { available: false, waitingPeriodMonths: 0, maxLoanPercentInSurrender: 0 },
    surrender: { available: true, waitingPeriodYears: 5, terms: "5 year lock-in." },
    taxBenefits: "Section 80CCC tax deduction.",
    riskLevel: "Market Linked",
    documents: ["Age & Identity Proof", "PAN Card"]
  },
  {
    planNo: "886",
    name: "LIC Protection Plus",
    uin: "512L349V01",
    category: "ULIP",
    status: "Active",
    summary: "High life protection unit-linked policy giving 20x annual premium life cover with fund growth.",
    eligibility: {
      minAge: 18,
      maxAge: 50,
      minTerm: 10,
      maxTerm: 20,
      minPPT: 10,
      maxPPT: 20,
      minSumAssured: 1000000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Unit Fund Value at prevailing NAV.",
      deathBenefit: "Sum Assured PLUS Unit Fund Value."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability"],
    loan: { available: false, waitingPeriodMonths: 0, maxLoanPercentInSurrender: 0 },
    surrender: { available: true, waitingPeriodYears: 5, terms: "5 year lock-in." },
    taxBenefits: "Section 80C & 10(10D) tax benefits.",
    riskLevel: "Market Linked",
    documents: ["Income Proof (ITR)", "Medical Checkup", "KYC"]
  },

  // MICRO INSURANCE
  {
    planNo: "751",
    name: "LIC Micro Bachat",
    uin: "512N329V02",
    category: "Micro",
    status: "Active",
    summary: "Low cost micro-insurance endowment plan for low-income households with auto-cover features.",
    eligibility: {
      minAge: 18,
      maxAge: 55,
      minTerm: 10,
      maxTerm: 15,
      minPPT: 10,
      maxPPT: 15,
      minSumAssured: 50000,
      maxSumAssured: "200000",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Basic Sum Assured + Simple Reversionary Bonuses + Loyalty Addition.",
      deathBenefit: "Sum Assured on Death + Accrued Bonuses."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability"],
    loan: { available: true, waitingPeriodMonths: 24, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 2, terms: "Allowed after 2 years." },
    taxBenefits: "Section 80C & 10(10D) tax exempt.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Aadhaar Card", "Bank Account Details"]
  },
  {
    planNo: "880",
    name: "LIC Jan Suraksha",
    uin: "512N370V01",
    category: "Micro",
    status: "Active",
    summary: "Affordable micro-endowment plan designed for agricultural workers and self-help group members.",
    eligibility: {
      minAge: 18,
      maxAge: 50,
      minTerm: 12,
      maxTerm: 20,
      minPPT: 12,
      maxPPT: 20,
      minSumAssured: 30000,
      maxSumAssured: "150000",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Sum Assured + Guaranteed Additions (₹30/thousand per year).",
      deathBenefit: "Sum Assured on Death + Accrued Additions."
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability"],
    loan: { available: true, waitingPeriodMonths: 24, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 2, terms: "Allowed after 2 years." },
    taxBenefits: "Section 80C tax rebate.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Aadhaar Card", "Ration Card"]
  }
];

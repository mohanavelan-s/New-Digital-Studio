import { 
  PremiumCalculationRequest, 
  PremiumCalculationResult, 
  CashflowProjection
} from "./types";
import { LIC_KNOWLEDGE_BASE } from "./knowledgeData";

export interface PremiumProvider {
  id: string;
  name: string;
  isOfficialRateTable: boolean;
  dataStatusNotice: string;
  calculate(req: PremiumCalculationRequest): PremiumCalculationResult;
}

/**
 * Tabular rate calculator per ₹1000 Sum Assured based on plan, age, term, and gender.
 */
function getTabularBaseRate(planNo: string, age: number, term: number, gender: "Male" | "Female"): number {
  let baseFactor = 38.5;

  if (planNo === "733") { // Jeevan Labh
    baseFactor = 42.0 - (term * 0.8) + (age * 0.45);
  } else if (planNo === "736") { // Jeevan Umang
    baseFactor = 36.0 + (age * 0.52);
  } else if (planNo === "760" || planNo === "771" || planNo === "955" || planNo === "875") { // Term Assurance
    baseFactor = 3.5 + (age * 0.22) + (term * 0.05);
    if (gender === "Female") baseFactor *= 0.90;
  } else if (planNo === "714" || planNo === "881") { // New Endowment
    baseFactor = 48.0 - (term * 0.7) + (age * 0.40);
  } else if (planNo === "715" || planNo === "720" || planNo === "721") { // Money Back
    baseFactor = 56.0 - (term * 0.6) + (age * 0.35);
  } else if (planNo === "748") { // Bima Shree (HNI)
    baseFactor = 68.0 - (term * 0.9) + (age * 0.30);
  } else if (planNo === "717" || planNo === "883" || planNo === "749") { // Single Premium
    baseFactor = 88.0 - (term * 1.2) + (age * 0.25);
  } else if (planNo === "888") { // Jeevan Anand
    baseFactor = 52.0 - (term * 0.65) + (age * 0.42);
  } else if (planNo === "771" || planNo === "871") { // Jeevan Utsav
    baseFactor = 44.0 + (age * 0.38);
  } else if (planNo === "774") { // Amrit Baal
    baseFactor = 65.0 - (term * 0.85) + (age * 0.2);
  } else {
    baseFactor = 45.0 - (term * 0.5) + (age * 0.35);
  }

  return Math.max(1.5, Number(baseFactor.toFixed(2)));
}

function getHighSumAssuredRebate(planNo: string, sumAssured: number): number {
  if (sumAssured < 200000) return 0.0;
  if (sumAssured < 500000) return 1.5;
  if (sumAssured < 1000000) return 2.5;
  if (planNo === "733" || planNo === "748") return 3.5;
  return 3.0;
}

function getModeRebateFactor(mode: "Yearly" | "Half-Yearly" | "Quarterly" | "Monthly/NACH"): number {
  switch (mode) {
    case "Yearly": return 0.02;
    case "Half-Yearly": return 0.01;
    case "Quarterly":
    case "Monthly/NACH":
    default: return 0.0;
  }
}

function getModeFrequency(mode: "Yearly" | "Half-Yearly" | "Quarterly" | "Monthly/NACH"): number {
  switch (mode) {
    case "Yearly": return 1;
    case "Half-Yearly": return 2;
    case "Quarterly": return 4;
    case "Monthly/NACH": return 12;
  }
}

export const StandardActuarialProvider: PremiumProvider = {
  id: "standard_actuarial",
  name: "LIC Standard Actuarial Calculation Engine",
  isOfficialRateTable: false,
  dataStatusNotice: "ESTIMATED COMPUTATION: Calculations are based on standard LIC circular formulas and sample tabular rates. Final premium payable is subject to official LIC branch underwriting and medical examination.",
  
  calculate(req: PremiumCalculationRequest): PremiumCalculationResult {
    const plan = LIC_KNOWLEDGE_BASE.find(p => p.planNo === req.planNo) || LIC_KNOWLEDGE_BASE[0];
    
    const tabularRate = getTabularBaseRate(req.planNo, req.age, req.policyTerm, req.gender);
    const hsaRebatePerThousand = getHighSumAssuredRebate(req.planNo, req.sumAssured);
    const modeRebateFactor = getModeRebateFactor(req.mode);
    const modeFreq = getModeFrequency(req.mode);

    const rateAfterHSA = Math.max(0.5, tabularRate - hsaRebatePerThousand);
    const annualGrossBase = (req.sumAssured / 1000) * rateAfterHSA;
    
    const modeRebateAnnualAmount = annualGrossBase * modeRebateFactor;
    const annualNetBase = annualGrossBase - modeRebateAnnualAmount;
    
    const instalmentBasePremium = annualNetBase / modeFreq;

    // Riders
    let addbPremium = 0;
    if (req.riders.addb) {
      const addbSA = Math.min(req.sumAssured, 10000000);
      addbPremium = (addbSA / 1000) * 1.0 / modeFreq;
    }

    let termRiderPremium = 0;
    if (req.riders.termRider) {
      const tarRate = 1.8 + (req.age * 0.08);
      termRiderPremium = (req.sumAssured / 1000) * tarRate / modeFreq;
    }

    let cirPremium = 0;
    if (req.riders.cir) {
      const cirRate = 2.2 + (req.age * 0.12);
      cirPremium = (req.sumAssured / 1000) * cirRate / modeFreq;
    }

    let pwbPremium = 0;
    if (req.riders.pwb) {
      pwbPremium = instalmentBasePremium * 0.02;
    }

    const totalRiderInstalment = addbPremium + termRiderPremium + cirPremium + pwbPremium;
    const subtotalInstalment = instalmentBasePremium + totalRiderInstalment;

    // GST
    const isTermPlan = ["760", "771", "955", "875", "877", "887", "859"].includes(req.planNo);
    
    const gstFirstYearRate = isTermPlan ? 0.18 : 0.045;
    const gstRenewalRate = isTermPlan ? 0.18 : 0.0225;

    const gstFirstYearAmount = (instalmentBasePremium * gstFirstYearRate) + (totalRiderInstalment * 0.18);
    const gstRenewalAmount = (instalmentBasePremium * gstRenewalRate) + (totalRiderInstalment * 0.18);

    const totalFirstYearInstalment = subtotalInstalment + gstFirstYearAmount;
    const totalRenewalInstalment = subtotalInstalment + gstRenewalAmount;

    const totalFirstYearAnnualOutlay = totalFirstYearInstalment * modeFreq;
    const totalRenewalAnnualOutlay = totalRenewalInstalment * modeFreq;

    const totalCumulativePremiumPaid = totalFirstYearAnnualOutlay + (totalRenewalAnnualOutlay * Math.max(0, req.ppt - 1));

    // Bonuses
    let estimatedBonusPerThousand = 46.0;
    if (req.planNo === "733") estimatedBonusPerThousand = 48.0;
    if (req.planNo === "736") estimatedBonusPerThousand = 42.0;
    if (req.planNo === "715" || req.planNo === "888") estimatedBonusPerThousand = 45.0;

    const totalEstimatedBonus = (req.sumAssured / 1000) * estimatedBonusPerThousand * req.policyTerm;
    const fabPerThousand = req.policyTerm >= 20 ? 150.0 : (req.policyTerm >= 15 ? 40.0 : 10.0);
    const totalFAB = (req.sumAssured / 1000) * fabPerThousand;

    let estimatedGuaranteedMaturity = req.sumAssured;
    if (isTermPlan) {
      estimatedGuaranteedMaturity = 0;
    }

    const estimatedTotalMaturity = isTermPlan ? 0 : (estimatedGuaranteedMaturity + totalEstimatedBonus + totalFAB);

    // Cashflows
    const cashflows: CashflowProjection[] = [];
    let runningCumulativePremium = 0;
    let accruedBonus = 0;

    for (let yr = 1; yr <= req.policyTerm; yr++) {
      const currentAge = req.age + yr - 1;
      const yearOutlay = yr === 1 ? totalFirstYearAnnualOutlay : (yr <= req.ppt ? totalRenewalAnnualOutlay : 0);
      runningCumulativePremium += yearOutlay;

      if (!isTermPlan) {
        accruedBonus += (req.sumAssured / 1000) * estimatedBonusPerThousand;
      }

      const estimatedDeathBenefit = isTermPlan ? req.sumAssured : (req.sumAssured * 1.25 + accruedBonus);
      const estMaturityAtYear = yr === req.policyTerm ? estimatedTotalMaturity : 0;

      const isSurrenderEligible = yr >= 2;
      const surrenderValue = isSurrenderEligible && !isTermPlan ? Math.round(runningCumulativePremium * (0.35 + (yr / req.policyTerm) * 0.45)) : 0;
      const loanAvailable = isSurrenderEligible && !isTermPlan ? Math.round(surrenderValue * 0.90) : 0;

      cashflows.push({
        policyYear: yr,
        age: currentAge,
        annualPremiumPaid: Math.round(yearOutlay),
        cumulativePremiumPaid: Math.round(runningCumulativePremium),
        guaranteedSumAssured: isTermPlan ? 0 : req.sumAssured,
        accruedBonus: Math.round(accruedBonus),
        estimatedDeathBenefit: Math.round(estimatedDeathBenefit),
        estimatedMaturityValue: Math.round(estMaturityAtYear),
        surrenderValue: Math.round(surrenderValue),
        loanAvailable: Math.round(loanAvailable)
      });
    }

    return {
      planNo: req.planNo,
      planName: plan.name,
      age: req.age,
      gender: req.gender,
      sumAssured: req.sumAssured,
      policyTerm: req.policyTerm,
      ppt: req.ppt,
      mode: req.mode,
      tabularRatePerThousand: tabularRate,
      grossBasePremium: Math.round(annualGrossBase),
      hsaRebateAmount: Math.round(hsaRebatePerThousand * (req.sumAssured / 1000)),
      modeRebateAmount: Math.round(modeRebateAnnualAmount),
      netBasePremium: Math.round(annualNetBase),
      riderPremiums: {
        addb: Math.round(addbPremium * modeFreq),
        termRider: Math.round(termRiderPremium * modeFreq),
        cir: Math.round(cirPremium * modeFreq),
        pwb: Math.round(pwbPremium * modeFreq),
        totalRiderPremium: Math.round(totalRiderInstalment * modeFreq)
      },
      subtotalPremium: Math.round(subtotalInstalment * modeFreq),
      gstFirstYearRate,
      gstRenewalRate,
      gstFirstYearAmount: Math.round(gstFirstYearAmount * modeFreq),
      gstRenewalAmount: Math.round(gstRenewalAmount * modeFreq),
      totalFirstYearInstalment: Math.round(totalFirstYearInstalment),
      totalRenewalInstalment: Math.round(totalRenewalInstalment),
      totalFirstYearAnnualOutlay: Math.round(totalFirstYearAnnualOutlay),
      totalRenewalAnnualOutlay: Math.round(totalRenewalAnnualOutlay),
      totalCumulativePremiumPaid: Math.round(totalCumulativePremiumPaid),
      estimatedGuaranteedMaturity: Math.round(estimatedGuaranteedMaturity),
      estimatedBonus: Math.round(totalEstimatedBonus + totalFAB),
      estimatedTotalMaturity: Math.round(estimatedTotalMaturity),
      cashflows
    };
  }
};

export function calculateLICPremium(req: PremiumCalculationRequest, provider: PremiumProvider = StandardActuarialProvider): PremiumCalculationResult {
  return provider.calculate(req);
}

export function compareLICPlans(
  planNos: string[], 
  age: number, 
  gender: "Male" | "Female", 
  sumAssured: number,
  mode: "Yearly" | "Half-Yearly" | "Quarterly" | "Monthly/NACH" = "Yearly",
  provider: PremiumProvider = StandardActuarialProvider
): PremiumCalculationResult[] {
  return planNos.map(pNo => {
    const plan = LIC_KNOWLEDGE_BASE.find(k => k.planNo === pNo);
    const term = plan ? plan.eligibility.minTerm : 20;
    const ppt = plan ? plan.eligibility.minPPT : 15;

    return provider.calculate({
      planNo: pNo,
      age,
      gender,
      sumAssured,
      policyTerm: term,
      ppt: ppt,
      mode,
      riders: { addb: true, termRider: false, cir: false, pwb: false }
    });
  });
}

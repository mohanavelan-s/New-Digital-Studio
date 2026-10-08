import React, { useState, useEffect } from "react";
import { 
  Calculator, 
  Layers, 
  ShieldCheck, 
  IndianRupee, 
  Check, 
  AlertCircle, 
  ArrowRight, 
  FileSpreadsheet, 
  TrendingUp, 
  Info,
  Calendar,
  Sparkles
} from "lucide-react";
import { LICPlan, PremiumCalculationResult } from "../../modules/lic/types";

interface LICCalculatorAndComparisonProps {
  plans: LICPlan[];
  onCalculatePremium: (req: any) => Promise<PremiumCalculationResult>;
  onComparePlans: (planNos: string[], age: number, gender: "Male" | "Female", sumAssured: number, mode: any) => Promise<PremiumCalculationResult[]>;
}

export const LICCalculatorAndComparison: React.FC<LICCalculatorAndComparisonProps> = ({
  plans,
  onCalculatePremium,
  onComparePlans
}) => {
  const [activeSubTab, setActiveSubTab] = useState<"single" | "compare">("single");

  // Single Calculation Form State
  const [selectedPlanNo, setSelectedPlanNo] = useState("733");
  const [age, setAge] = useState(32);
  const [gender, setGender] = useState<"Male" | "Female">("Male");
  const [sumAssured, setSumAssured] = useState(1000000); // 10 Lakhs
  const [policyTerm, setPolicyTerm] = useState(16);
  const [ppt, setPpt] = useState(10);
  const [mode, setMode] = useState<"Yearly" | "Half-Yearly" | "Quarterly" | "Monthly/NACH">("Yearly");
  const [riders, setRiders] = useState({
    addb: true,
    termRider: false,
    cir: false,
    pwb: false
  });

  const [calculationResult, setCalculationResult] = useState<PremiumCalculationResult | null>(null);
  const [loading, setLoading] = useState(false);

  // Compare Form State
  const [comparePlanNos, setComparePlanNos] = useState<string[]>(["733", "736", "760"]);
  const [compareResults, setCompareResults] = useState<PremiumCalculationResult[]>([]);
  const [compareLoading, setCompareLoading] = useState(false);

  const selectedPlan = plans.find(p => p.planNo === selectedPlanNo) || plans[0];

  useEffect(() => {
    if (selectedPlan) {
      setPolicyTerm(selectedPlan.eligibility.minTerm);
      setPpt(selectedPlan.eligibility.minPPT);
    }
  }, [selectedPlanNo]);

  const handleCalculate = async () => {
    setLoading(true);
    try {
      const res = await onCalculatePremium({
        planNo: selectedPlanNo,
        age,
        gender,
        sumAssured,
        policyTerm,
        ppt,
        mode,
        riders
      });
      setCalculationResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleCalculate();
  }, [selectedPlanNo, age, gender, sumAssured, policyTerm, ppt, mode, riders]);

  const handleRunComparison = async () => {
    setCompareLoading(true);
    try {
      const res = await onComparePlans(comparePlanNos, age, gender, sumAssured, mode);
      setCompareResults(res);
    } catch (err) {
      console.error(err);
    } finally {
      setCompareLoading(false);
    }
  };

  const toggleComparePlan = (pNo: string) => {
    if (comparePlanNos.includes(pNo)) {
      if (comparePlanNos.length > 1) {
        setComparePlanNos(comparePlanNos.filter(p => p !== pNo));
      }
    } else {
      if (comparePlanNos.length < 4) {
        setComparePlanNos([...comparePlanNos, pNo]);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub Tab Switcher */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6">
        <button
          onClick={() => setActiveSubTab("single")}
          className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition cursor-pointer ${
            activeSubTab === "single"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <Calculator className="w-4 h-4" />
          Single Premium Calculator & Cashflow
        </button>
        <button
          onClick={() => {
            setActiveSubTab("compare");
            if (compareResults.length === 0) handleRunComparison();
          }}
          className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition cursor-pointer ${
            activeSubTab === "compare"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <Layers className="w-4 h-4" />
          Side-by-Side Multi-Plan Comparison
        </button>
      </div>

      {activeSubTab === "single" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form Inputs (5 cols) */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4 text-xs">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Calculator className="w-4 h-4 text-blue-600" />
              LIC Policy Parameters
            </h3>

            {/* Plan Select */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Select LIC Plan</label>
              <select
                value={selectedPlanNo}
                onChange={(e) => setSelectedPlanNo(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-medium"
              >
                {plans.map((p) => (
                  <option key={p.planNo} value={p.planNo}>
                    Plan {p.planNo} - {p.name} ({p.category})
                  </option>
                ))}
              </select>
            </div>

            {/* Age & Gender */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Proposer Age</label>
                <input
                  type="number"
                  min={selectedPlan?.eligibility.minAge || 0}
                  max={selectedPlan?.eligibility.maxAge || 65}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female (0.10 discount on term)</option>
                </select>
              </div>
            </div>

            {/* Sum Assured */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-slate-700 dark:text-slate-300 font-semibold">Sum Assured (₹)</label>
                <span className="font-bold text-blue-600">₹{(sumAssured).toLocaleString('en-IN')}</span>
              </div>
              <input
                type="number"
                step={50000}
                min={selectedPlan?.eligibility.minSumAssured || 100000}
                value={sumAssured}
                onChange={(e) => setSumAssured(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
              <div className="flex gap-2 mt-1.5">
                {[200000, 500000, 1000000, 2500000, 5000000].map((sa) => (
                  <button
                    key={sa}
                    type="button"
                    onClick={() => setSumAssured(sa)}
                    className="text-[10px] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-2 py-1 rounded text-slate-700 dark:text-slate-300 font-medium cursor-pointer"
                  >
                    ₹{(sa / 100000).toFixed(0)}L
                  </button>
                ))}
              </div>
            </div>

            {/* Term & PPT */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Policy Term (Yrs)</label>
                <input
                  type="number"
                  value={policyTerm}
                  onChange={(e) => setPolicyTerm(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">PPT (Paying Term)</label>
                <input
                  type="number"
                  value={ppt}
                  onChange={(e) => setPpt(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Payment Mode */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Payment Mode</label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              >
                <option value="Yearly">Yearly (2% Mode Rebate)</option>
                <option value="Half-Yearly">Half-Yearly (1% Mode Rebate)</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Monthly/NACH">Monthly / NACH Mandate</option>
              </select>
            </div>

            {/* Riders */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Optional Rider Add-ons</label>
              <div className="space-y-1.5 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={riders.addb}
                    onChange={(e) => setRiders({ ...riders, addb: e.target.checked })}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>Accidental Death & Disability Benefit (ADDB)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={riders.termRider}
                    onChange={(e) => setRiders({ ...riders, termRider: e.target.checked })}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>Term Assurance Rider (TAR)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={riders.cir}
                    onChange={(e) => setRiders({ ...riders, cir: e.target.checked })}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>Critical Illness Rider (CIR)</span>
                </label>
              </div>
            </div>
          </div>

          {/* Results Summary & Cashflow Table (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {calculationResult && (
              <>
                {/* Highlight Cards */}
                <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-xl p-5 shadow-lg space-y-4">
                  <div className="flex justify-between items-start border-b border-slate-800 pb-3">
                    <div>
                      <span className="text-amber-400 text-[10px] font-bold uppercase tracking-wider">Actuarial Quotation Summary</span>
                      <h3 className="text-lg font-bold">Plan {calculationResult.planNo} - {calculationResult.planName}</h3>
                      <p className="text-xs text-slate-400">SA: ₹{calculationResult.sumAssured.toLocaleString('en-IN')} | Term: {calculationResult.policyTerm} Yrs | PPT: {calculationResult.ppt} Yrs</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-slate-400 block">1st Year Premium</span>
                      <span className="text-xl font-extrabold text-amber-400">₹{calculationResult.totalFirstYearInstalment.toLocaleString('en-IN')}</span>
                      <span className="text-[10px] text-slate-400 block">/ {calculationResult.mode}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="bg-slate-800/60 p-2.5 rounded-lg border border-slate-700/50">
                      <span className="text-slate-400 text-[10px] block">Renewal Premium</span>
                      <strong className="text-white">₹{calculationResult.totalRenewalInstalment.toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="bg-slate-800/60 p-2.5 rounded-lg border border-slate-700/50">
                      <span className="text-slate-400 text-[10px] block">Total Investment Outlay</span>
                      <strong className="text-white">₹{calculationResult.totalCumulativePremiumPaid.toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="bg-slate-800/60 p-2.5 rounded-lg border border-slate-700/50">
                      <span className="text-slate-400 text-[10px] block">Estimated Maturity</span>
                      <strong className="text-emerald-400">₹{calculationResult.estimatedTotalMaturity.toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="bg-slate-800/60 p-2.5 rounded-lg border border-slate-700/50">
                      <span className="text-slate-400 text-[10px] block">Rebate Discount</span>
                      <strong className="text-amber-300">₹{(calculationResult.hsaRebateAmount + calculationResult.modeRebateAmount).toLocaleString('en-IN')}</strong>
                    </div>
                  </div>
                </div>

                {/* Premium Breakdown Details */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm text-xs space-y-2">
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                    <span>GST & Tax Breakdown</span>
                    <span className="text-emerald-600 font-semibold">100% Tax-Free u/s 10(10D)</span>
                  </h4>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <div>Gross Base Rate / 1000: <strong>₹{calculationResult.tabularRatePerThousand}</strong></div>
                    <div>HSA Rebate / 1000: <strong>-₹{(calculationResult.hsaRebateAmount / (calculationResult.sumAssured / 1000)).toFixed(2)}</strong></div>
                    <div>Net Base Premium: <strong>₹{calculationResult.netBasePremium.toLocaleString('en-IN')}</strong></div>
                    <div>Riders Subtotal: <strong>₹{calculationResult.riderPremiums.totalRiderPremium.toLocaleString('en-IN')}</strong></div>
                    <div>1st Year GST (4.5%): <strong>₹{calculationResult.gstFirstYearAmount.toLocaleString('en-IN')}</strong></div>
                    <div>Renewal GST (2.25%): <strong>₹{calculationResult.gstRenewalAmount.toLocaleString('en-IN')}</strong></div>
                  </div>
                </div>

                {/* Year-by-Year Cashflow Schedule Table */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                    Year-by-Year Benefit Illustration & Cashflow Projection
                  </h4>
                  <div className="overflow-x-auto max-h-72">
                    <table className="w-full text-left border-collapse text-[11px]">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                          <th className="p-2">Yr</th>
                          <th className="p-2">Age</th>
                          <th className="p-2">Annual Paid</th>
                          <th className="p-2">Cumul. Paid</th>
                          <th className="p-2">Death Cover</th>
                          <th className="p-2 text-emerald-600">Surrender Val</th>
                          <th className="p-2 text-blue-600">Max Loan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {calculationResult.cashflows.map((cf) => (
                          <tr key={cf.policyYear} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="p-2 font-medium">{cf.policyYear}</td>
                            <td className="p-2 text-slate-500">{cf.age}</td>
                            <td className="p-2">₹{cf.annualPremiumPaid.toLocaleString('en-IN')}</td>
                            <td className="p-2 font-semibold">₹{cf.cumulativePremiumPaid.toLocaleString('en-IN')}</td>
                            <td className="p-2 text-amber-600 font-medium">₹{cf.estimatedDeathBenefit.toLocaleString('en-IN')}</td>
                            <td className="p-2 text-emerald-600 font-semibold">₹{cf.surrenderValue.toLocaleString('en-IN')}</td>
                            <td className="p-2 text-blue-600">₹{cf.loanAvailable.toLocaleString('en-IN')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        /* Multi-Plan Comparison View */
        <div className="space-y-6">
          {/* Plan Selector */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" />
                Select Plans to Compare Side-by-Side (2 to 4 Plans)
              </h3>
              <button
                onClick={handleRunComparison}
                disabled={compareLoading}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-2 rounded-lg cursor-pointer flex items-center gap-1 self-start sm:self-auto"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Refresh Comparison Matrix
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {plans.map((p) => {
                const isSelected = comparePlanNos.includes(p.planNo);
                return (
                  <button
                    key={p.planNo}
                    onClick={() => toggleComparePlan(p.planNo)}
                    className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition cursor-pointer flex items-center gap-1.5 ${
                      isSelected 
                        ? "bg-blue-600 text-white border-blue-600 shadow-sm" 
                        : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3" />}
                    Plan {p.planNo} - {p.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Comparison Matrix Table */}
          {compareResults.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto p-4 shadow-sm">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th className="p-3 text-slate-400 font-medium uppercase text-[10px] w-48">Feature / Metric</th>
                    {compareResults.map((r) => (
                      <th key={r.planNo} className="p-3 bg-slate-50 dark:bg-slate-800/60 font-bold text-slate-900 dark:text-white text-sm border-l border-slate-200 dark:border-slate-700">
                        Plan {r.planNo}
                        <span className="block text-xs font-normal text-blue-600">{r.planName}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr>
                    <td className="p-3 font-semibold text-slate-600 dark:text-slate-300">1st Year Premium ({mode})</td>
                    {compareResults.map((r) => (
                      <td key={r.planNo} className="p-3 font-extrabold text-blue-600 text-sm border-l border-slate-200 dark:border-slate-700">
                        ₹{r.totalFirstYearInstalment.toLocaleString('en-IN')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-600 dark:text-slate-300">Renewal Premium ({mode})</td>
                    {compareResults.map((r) => (
                      <td key={r.planNo} className="p-3 font-bold text-slate-800 dark:text-slate-200 border-l border-slate-200 dark:border-slate-700">
                        ₹{r.totalRenewalInstalment.toLocaleString('en-IN')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-600 dark:text-slate-300">Total Outlay Over PPT</td>
                    {compareResults.map((r) => (
                      <td key={r.planNo} className="p-3 font-medium text-slate-700 dark:text-slate-300 border-l border-slate-200 dark:border-slate-700">
                        ₹{r.totalCumulativePremiumPaid.toLocaleString('en-IN')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-600 dark:text-slate-300">Estimated Total Maturity Payout</td>
                    {compareResults.map((r) => (
                      <td key={r.planNo} className="p-3 font-extrabold text-emerald-600 text-sm border-l border-slate-200 dark:border-slate-700">
                        {r.estimatedTotalMaturity > 0 ? `₹${r.estimatedTotalMaturity.toLocaleString('en-IN')}` : "Pure Term (Nil)"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-600 dark:text-slate-300">Life Death Cover (Day 1)</td>
                    {compareResults.map((r) => (
                      <td key={r.planNo} className="p-3 font-semibold text-amber-600 border-l border-slate-200 dark:border-slate-700">
                        ₹{(r.sumAssured * 1.25).toLocaleString('en-IN')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-600 dark:text-slate-300">Loan Facility</td>
                    {compareResults.map((r) => (
                      <td key={r.planNo} className="p-3 text-slate-700 dark:text-slate-300 border-l border-slate-200 dark:border-slate-700">
                        {r.planNo === "760" || r.planNo === "771" ? "Not Available" : "Available after 2 Yrs"}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

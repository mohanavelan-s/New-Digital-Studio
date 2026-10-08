import React, { useState } from "react";
import { 
  BookOpen, 
  Search, 
  ShieldCheck, 
  AlertTriangle, 
  Info, 
  FileText, 
  Filter, 
  CheckCircle,
  Clock,
  Briefcase,
  X
} from "lucide-react";
import { LICPlan } from "../../modules/lic/types";

interface LICKnowledgeBaseProps {
  plans: LICPlan[];
  onSelectPlanForCalc: (planNo: string) => void;
}

export const LICKnowledgeBase: React.FC<LICKnowledgeBaseProps> = ({
  plans,
  onSelectPlanForCalc
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [activePlanModal, setActivePlanModal] = useState<LICPlan | null>(null);

  const categories = ["All", "Endowment", "Money Back", "Term Assurance", "Pension & Annuity", "ULIP", "Health Insurance"];

  const filteredPlans = plans.filter((p) => {
    const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
    const matchesStatus = selectedStatus === "All" || p.status === selectedStatus;
    const matchesSearch = p.planNo.includes(searchTerm) || 
                          p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.uin.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 max-w-lg">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by plan number (e.g. 733), policy name, UIN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-200"
          >
            <option value="All">All Plans</option>
            <option value="Active">Active Plans Only</option>
            <option value="Withdrawn">Withdrawn Plans Only</option>
          </select>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition cursor-pointer ${
                selectedCategory === cat 
                  ? "bg-blue-600 text-white border-blue-600" 
                  : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPlans.map((plan) => (
          <div 
            key={plan.planNo} 
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm transition hover:border-blue-300 dark:hover:border-slate-700 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">{plan.category}</span>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white mt-0.5">
                    Plan {plan.planNo} - {plan.name}
                  </h3>
                  <span className="text-[10px] text-slate-400 font-mono">UIN: {plan.uin}</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  plan.status === "Active" ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700"
                }`}>
                  {plan.status}
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 mt-3 line-clamp-3 leading-relaxed">
                {plan.summary}
              </p>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-[11px] text-slate-500">
                <div>Age: <strong className="text-slate-800 dark:text-slate-200">{plan.eligibility.minAge} to {plan.eligibility.maxAge} Yrs</strong></div>
                <div>Min SA: <strong className="text-slate-800 dark:text-slate-200">₹{(plan.eligibility.minSumAssured / 100000).toFixed(1)}L</strong></div>
              </div>
            </div>

            <div className="mt-4 pt-2 flex gap-2">
              <button
                onClick={() => setActivePlanModal(plan)}
                className="flex-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs py-2 rounded-lg transition text-center cursor-pointer"
              >
                View Details & Rules
              </button>
              {plan.status === "Active" && (
                <button
                  onClick={() => onSelectPlanForCalc(plan.planNo)}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-3 py-2 rounded-lg transition cursor-pointer"
                >
                  Calculate
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Plan Detail Modal */}
      {activePlanModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto space-y-6">
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <span className="text-xs font-bold text-blue-600 uppercase">{activePlanModal.category} • IRDAI UIN {activePlanModal.uin}</span>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Plan {activePlanModal.planNo} - {activePlanModal.name}</h2>
              </div>
              <button onClick={() => setActivePlanModal(null)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
              {activePlanModal.summary}
            </p>

            {/* Eligibility & Benefits */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2 border border-slate-200 dark:border-slate-800 p-3 rounded-xl">
                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  Eligibility Criteria
                </h4>
                <div className="space-y-1 text-slate-600 dark:text-slate-300">
                  <div>Min/Max Age: <strong>{activePlanModal.eligibility.minAge} - {activePlanModal.eligibility.maxAge} Yrs</strong></div>
                  <div>Policy Term: <strong>{activePlanModal.eligibility.minTerm} - {activePlanModal.eligibility.maxTerm} Yrs</strong></div>
                  <div>Paying Term (PPT): <strong>{activePlanModal.eligibility.minPPT} - {activePlanModal.eligibility.maxPPT} Yrs</strong></div>
                  <div>Min Sum Assured: <strong>₹{activePlanModal.eligibility.minSumAssured.toLocaleString('en-IN')}</strong></div>
                </div>
              </div>

              <div className="space-y-2 border border-slate-200 dark:border-slate-800 p-3 rounded-xl">
                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  Key Policy Benefits
                </h4>
                <div className="space-y-1 text-slate-600 dark:text-slate-300">
                  <div>Maturity: <strong className="block text-slate-800 dark:text-slate-200">{activePlanModal.benefits.maturityBenefit}</strong></div>
                  <div className="pt-1">Death Benefit: <strong className="block text-slate-800 dark:text-slate-200">{activePlanModal.benefits.deathBenefit}</strong></div>
                </div>
              </div>
            </div>

            {/* Tax Rules & Required Docs */}
            <div className="space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 dark:text-white">Tax Savings & Exemption Rules</h4>
              <p className="text-slate-600 dark:text-slate-300 bg-amber-50 dark:bg-amber-950/30 p-3 rounded-lg border border-amber-200 dark:border-amber-900/40">
                {activePlanModal.taxBenefits}
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  onSelectPlanForCalc(activePlanModal.planNo);
                  setActivePlanModal(null);
                }}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-5 py-2.5 rounded-lg cursor-pointer"
              >
                Open in Premium Calculator
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

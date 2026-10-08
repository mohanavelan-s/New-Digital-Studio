import React, { useState } from "react";
import { 
  Zap, 
  Sparkles, 
  IndianRupee, 
  Award, 
  CheckCircle, 
  Copy, 
  Globe, 
  Check, 
  MessageSquare,
  ShieldAlert
} from "lucide-react";

interface LICTAISalesAdvisorProps {
  onCalculatePremium: (req: any) => Promise<any>;
}

export const LICTAISalesAdvisor: React.FC<LICTAISalesAdvisorProps> = () => {
  const [age, setAge] = useState(32);
  const [gender, setGender] = useState<"Male" | "Female">("Male");
  const [annualIncome, setAnnualIncome] = useState(1200000);
  const [budgetPerYear, setBudgetPerYear] = useState(100000);
  const [goal, setGoal] = useState("Child Education & Wealth Creation");
  const [dependents, setDependents] = useState("Spouse & 1 Daughter");
  
  const [loading, setLoading] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState<any | null>(null);
  const [copiedEng, setCopiedEng] = useState(false);
  const [copiedTam, setCopiedTam] = useState(false);

  const handleGenerateRecommendation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/lic/ai-recommendation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age,
          gender,
          annualIncome,
          budgetPerYear,
          goal,
          dependents
        })
      });

      const data = await res.json();
      setAiRecommendation(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, type: "eng" | "tam") => {
    navigator.clipboard.writeText(text);
    if (type === "eng") {
      setCopiedEng(true);
      setTimeout(() => setCopiedEng(false), 2000);
    } else {
      setCopiedTam(true);
      setTimeout(() => setCopiedTam(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 text-white rounded-2xl p-6 shadow-xl space-y-2">
        <div className="inline-flex items-center gap-2 bg-amber-400/20 text-amber-300 text-xs px-3 py-1 rounded-full border border-amber-400/30 font-semibold">
          <Zap className="w-3.5 h-3.5 fill-amber-300" />
          Gemini AI Actuarial Sales Assistant
        </div>
        <h2 className="text-xl md:text-2xl font-bold">Client Financial Goal Evaluator & Pitch Generator</h2>
        <p className="text-slate-300 text-xs max-w-2xl">
          Enter client profile details to generate matched LIC plan allocations, tax savings under Section 80C & 10(10D), and professional pitch talk tracks in English & Tamil.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile Input Form (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4 text-xs">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            Client Financial Profile
          </h3>

          <form onSubmit={handleGenerateRecommendation} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Age</label>
                <input
                  type="number"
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
                  <option value="Female">Female</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Annual Income (₹)</label>
              <input
                type="number"
                step={50000}
                value={annualIncome}
                onChange={(e) => setAnnualIncome(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Yearly Investment Budget (₹)</label>
              <input
                type="number"
                step={10000}
                value={budgetPerYear}
                onChange={(e) => setBudgetPerYear(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-bold text-indigo-600"
              />
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Primary Financial Goal</label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              >
                <option value="Child Education & Marriage">Child Education & Higher Studies</option>
                <option value="Retirement Guaranteed Pension">Retirement Lifetime Income (8%)</option>
                <option value="Pure Family Protection">Pure Family Cover (High Term SA)</option>
                <option value="Tax Saving & Wealth Accumulation">Tax Saving + Wealth Accumulation</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Dependents Summary</label>
              <input
                type="text"
                value={dependents}
                onChange={(e) => setDependents(e.target.value)}
                placeholder="e.g. Spouse & 2 Children"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold text-xs py-3 rounded-xl transition shadow-md flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              {loading ? "Analyzing Financial Parameters..." : "Generate AI Recommendation & Talk Track"}
            </button>
          </form>
        </div>

        {/* AI Output View (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {!aiRecommendation ? (
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-300 dark:border-slate-800 p-8 text-center space-y-2">
              <Sparkles className="w-8 h-8 text-indigo-400 mx-auto" />
              <h4 className="font-bold text-slate-700 dark:text-slate-300 text-sm">AI Recommendation Engine Ready</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Fill in the client financial parameters on the left and click generate to receive tailored plan suggestions and talk tracks.
              </p>
            </div>
          ) : (
            <div className="space-y-4 animate-in fade-in duration-300">
              {/* Top Recommended Plan Cards */}
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-500" />
                  Top Recommended LIC Plans
                </h3>

                <div className="space-y-3">
                  {aiRecommendation.recommendedPlans?.map((p: any) => (
                    <div key={p.planNo} className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="font-bold text-sm text-slate-900 dark:text-white">Plan {p.planNo} - {p.planName}</span>
                          <span className="text-emerald-600 font-bold block text-[11px] mt-0.5">
                            Suggested SA: ₹{(p.recommendedSumAssured || 1000000).toLocaleString('en-IN')}
                          </span>
                        </div>
                        <span className="bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 font-extrabold text-[11px] px-2.5 py-1 rounded-full">
                          {p.matchPercentage || 92}% Match
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 text-xs">{p.keyReason}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tax Savings Summary */}
              <div className="bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-900/40 p-4 text-xs space-y-1">
                <h4 className="font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  Tax Optimization Analysis
                </h4>
                <p className="text-emerald-800 dark:text-emerald-200 leading-relaxed">
                  {aiRecommendation.taxBenefitSummary}
                </p>
              </div>

              {/* Pitch Talk Track Tabs (English & Tamil) */}
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3 text-xs">
                <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-blue-600" />
                    Agent Sales Talk Track Script
                  </h4>
                </div>

                {/* English Script */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5 text-blue-500" /> English Talk Track
                    </span>
                    <button
                      onClick={() => copyToClipboard(aiRecommendation.pitchScriptEnglish, "eng")}
                      className="text-[11px] text-blue-600 hover:underline flex items-center gap-1 cursor-pointer font-semibold"
                    >
                      {copiedEng ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      {copiedEng ? "Copied!" : "Copy"}
                    </button>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 leading-relaxed font-sans">
                    {aiRecommendation.pitchScriptEnglish}
                  </div>
                </div>

                {/* Tamil Script */}
                <div className="space-y-1 pt-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5 text-amber-500" /> தமிழ் உரையாடல் வழிகாட்டி (Tamil Pitch)
                    </span>
                    <button
                      onClick={() => copyToClipboard(aiRecommendation.pitchScriptTamil, "tam")}
                      className="text-[11px] text-blue-600 hover:underline flex items-center gap-1 cursor-pointer font-semibold"
                    >
                      {copiedTam ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      {copiedTam ? "Copied!" : "Copy"}
                    </button>
                  </div>
                  <div className="p-3 bg-amber-50/50 dark:bg-slate-800/80 rounded-lg border border-amber-200/50 dark:border-slate-700 text-slate-800 dark:text-slate-200 leading-relaxed font-sans">
                    {aiRecommendation.pitchScriptTamil}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

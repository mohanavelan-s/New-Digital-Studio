import React from "react";
import { 
  Users, 
  Calculator, 
  TrendingUp, 
  CheckSquare, 
  ShieldAlert, 
  Award, 
  Zap, 
  ArrowUpRight, 
  UserPlus, 
  FileText, 
  Clock,
  Briefcase
} from "lucide-react";
import { LICCustomer, CRMTask, LICPlan } from "../../modules/lic/types";

interface LICDashboardProps {
  customers: LICCustomer[];
  tasks: CRMTask[];
  plans: LICPlan[];
  onNavigateTab: (tab: string) => void;
  onSelectCustomer: (customer: LICCustomer) => void;
}

export const LICDashboard: React.FC<LICDashboardProps> = ({
  customers,
  tasks,
  plans,
  onNavigateTab,
  onSelectCustomer
}) => {
  const pendingTasks = tasks.filter(t => t.status === "Pending");
  const todayTasks = pendingTasks.slice(0, 4);
  const totalLeads = customers.length;
  const policiesIssuedCount = customers.filter(c => c.status === "Policy Issued").length;
  const conversionRate = totalLeads > 0 ? Math.round((policiesIssuedCount / totalLeads) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 bg-amber-400/20 text-amber-300 text-xs px-3 py-1 rounded-full border border-amber-400/30 font-semibold mb-2">
              <ShieldAlert className="w-3.5 h-3.5" />
              LIC Authorized Advisor Console
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              LIC Premium CRM & Intelligent Knowledge Base
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Actuarial premium calculations, side-by-side plan comparisons, customer financial goal tracking, and Gemini AI policy recommendation engine.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onNavigateTab("calculator")}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 transition shadow-lg cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              Quick Premium Calc
            </button>
            <button
              onClick={() => onNavigateTab("ai-advisor")}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 transition border border-indigo-400/30 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-amber-300" />
              AI Sales Pitch Generator
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total CRM Clients</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{totalLeads}</h3>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1 font-medium">
              <TrendingUp className="w-3 h-3" /> Active portfolio
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Policies Issued</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{policiesIssuedCount}</h3>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 font-medium">
              {conversionRate}% Lead Conversion
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Pending Follow-ups</p>
            <h3 className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">{pendingTasks.length}</h3>
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 font-medium">
              Action items today
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <CheckSquare className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Indexed Policy Plans</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{plans.length}</h3>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              Active & Withdrawn tables
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Briefcase className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Content Grid: Recent Leads & Today's Followups */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col (2 cols): Client Pipeline */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600" />
                Active CRM Leads & Clients
              </h2>
              <p className="text-xs text-slate-500">Track client financial goals and proposal status</p>
            </div>
            <button
              onClick={() => onNavigateTab("customers")}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
            >
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {customers.map((c) => (
              <div 
                key={c.id} 
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 p-2 rounded-lg transition"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-sm flex items-center justify-center flex-shrink-0">
                    {c.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-sm text-slate-900 dark:text-white">{c.name}</h4>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        c.status === "Policy Issued" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" :
                        c.status === "Proposal Shared" ? "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300" :
                        "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      }`}>
                        {c.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-1">
                      <span>Age: {c.age} | {c.gender}</span>
                      <span>Goal: <strong className="text-slate-700 dark:text-slate-300">{c.financialGoal}</strong></span>
                      <span>Budget: ₹{(c.budgetPerYear / 1000).toFixed(0)}k/yr</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => onSelectCustomer(c)}
                    className="text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium px-3 py-1.5 rounded-lg transition cursor-pointer"
                  >
                    Open CRM Profile
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Col (1 col): Action Items & Quick Tools */}
        <div className="space-y-6">
          {/* Action Tasks */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                Follow-ups & Tasks
              </h2>
              <button 
                onClick={() => onNavigateTab("tasks")}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                Manage
              </button>
            </div>

            <div className="space-y-3">
              {todayTasks.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No pending tasks for today.</p>
              ) : (
                todayTasks.map((t) => (
                  <div key={t.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800">
                    <div className="flex items-start justify-between gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        t.priority === "High" ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"
                      }`}>
                        {t.priority}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">{t.dueDate}</span>
                    </div>
                    <h5 className="font-semibold text-xs text-slate-800 dark:text-slate-200 mt-1">{t.title}</h5>
                    <p className="text-[11px] text-slate-500 mt-0.5">Client: {t.customerName}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Featured Top Plans */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-900 dark:to-slate-800/80 rounded-xl border border-amber-200/60 dark:border-amber-900/40 p-5 shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-amber-900 dark:text-amber-200 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-600" />
              Popular High-Yield LIC Plans
            </h3>
            <div className="space-y-2 text-xs">
              <div className="bg-white/80 dark:bg-slate-900/80 p-2.5 rounded-lg border border-amber-100 dark:border-slate-800 flex justify-between items-center">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">Plan 733 - Jeevan Labh</span>
                  <p className="text-[11px] text-slate-500">16/10 Yr PPT | High Reversionary Bonus</p>
                </div>
                <button onClick={() => onNavigateTab("calculator")} className="text-amber-600 hover:underline font-bold text-[11px] cursor-pointer">Calc</button>
              </div>

              <div className="bg-white/80 dark:bg-slate-900/80 p-2.5 rounded-lg border border-amber-100 dark:border-slate-800 flex justify-between items-center">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">Plan 736 - Jeevan Umang</span>
                  <p className="text-[11px] text-slate-500">8% Lifetime Tax-Free Annual Income</p>
                </div>
                <button onClick={() => onNavigateTab("calculator")} className="text-amber-600 hover:underline font-bold text-[11px] cursor-pointer">Calc</button>
              </div>

              <div className="bg-white/80 dark:bg-slate-900/80 p-2.5 rounded-lg border border-amber-100 dark:border-slate-800 flex justify-between items-center">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">Plan 760 - Jeevan Amar</span>
                  <p className="text-[11px] text-slate-500">Pure Term Assurance | Low Rate</p>
                </div>
                <button onClick={() => onNavigateTab("calculator")} className="text-amber-600 hover:underline font-bold text-[11px] cursor-pointer">Calc</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

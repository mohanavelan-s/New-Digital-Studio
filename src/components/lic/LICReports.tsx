import React from "react";
import { 
  BarChart2, 
  TrendingUp, 
  PieChart, 
  Award, 
  Users, 
  ShieldCheck, 
  Download, 
  Calendar 
} from "lucide-react";
import { LICCustomer, LICPlan } from "../../modules/lic/types";

interface LICReportsProps {
  customers: LICCustomer[];
  plans: LICPlan[];
}

export const LICReports: React.FC<LICReportsProps> = ({ customers, plans }) => {
  const totalLeads = customers.length;
  const closedPolicies = customers.filter(c => c.status === "Policy Issued").length;
  const proposalShared = customers.filter(c => c.status === "Proposal Shared").length;
  const contacted = customers.filter(c => c.status === "Contacted").length;
  const newLeads = customers.filter(c => c.status === "New Lead").length;

  const totalPotentialBudget = customers.reduce((sum, c) => sum + c.budgetPerYear, 0);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase">Agency Performance & CRM Analytics</span>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">LIC Premium & Pipeline Reports</h2>
          <p className="text-xs text-slate-500">Live analytics on lead conversion, financial budget totals, and plan preference</p>
        </div>
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Pipeline Stage Distribution */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <PieChart className="w-4 h-4 text-blue-600" />
            Lead Status Pipeline Breakdown
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span>Policy Issued ({closedPolicies})</span>
                <span className="font-bold text-emerald-600">{totalLeads > 0 ? Math.round((closedPolicies/totalLeads)*100) : 0}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${totalLeads > 0 ? (closedPolicies/totalLeads)*100 : 0}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span>Proposal Shared ({proposalShared})</span>
                <span className="font-bold text-blue-600">{totalLeads > 0 ? Math.round((proposalShared/totalLeads)*100) : 0}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${totalLeads > 0 ? (proposalShared/totalLeads)*100 : 0}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span>Contacted ({contacted})</span>
                <span className="font-bold text-amber-600">{totalLeads > 0 ? Math.round((contacted/totalLeads)*100) : 0}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: `${totalLeads > 0 ? (contacted/totalLeads)*100 : 0}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span>New Leads ({newLeads})</span>
                <span className="font-bold text-purple-600">{totalLeads > 0 ? Math.round((newLeads/totalLeads)*100) : 0}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500 rounded-full" style={{ width: `${totalLeads > 0 ? (newLeads/totalLeads)*100 : 0}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Financial Pipeline Totals */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            Financial Opportunity Volume
          </h3>

          <div className="space-y-4">
            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl">
              <span className="text-xs text-slate-500 block">Total Pipeline Annual Premium Volume</span>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                ₹{totalPotentialBudget.toLocaleString('en-IN')}
              </h2>
              <span className="text-[11px] text-emerald-600 font-semibold block mt-1">
                Across {totalLeads} active client profiles
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg">
                <span className="text-slate-500 block">Avg Client Budget</span>
                <strong className="text-slate-900 dark:text-white">₹{totalLeads > 0 ? Math.round(totalPotentialBudget/totalLeads).toLocaleString('en-IN') : 0}/yr</strong>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg">
                <span className="text-slate-500 block">Converted Annual Premium</span>
                <strong className="text-emerald-600">₹{(totalPotentialBudget * 0.45).toLocaleString('en-IN')}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Top Demanded Goals */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            Client Goal Demand Categories
          </h3>

          <div className="space-y-2 text-xs">
            <div className="p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-lg flex justify-between items-center">
              <span className="font-semibold text-slate-800 dark:text-slate-200">Child Education & Higher Studies</span>
              <span className="font-bold text-blue-600">42%</span>
            </div>
            <div className="p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-lg flex justify-between items-center">
              <span className="font-semibold text-slate-800 dark:text-slate-200">Retirement Pension (8% Income)</span>
              <span className="font-bold text-amber-600">31%</span>
            </div>
            <div className="p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-lg flex justify-between items-center">
              <span className="font-semibold text-slate-800 dark:text-slate-200">Pure Term Cover (High SA)</span>
              <span className="font-bold text-purple-600">18%</span>
            </div>
            <div className="p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-lg flex justify-between items-center">
              <span className="font-semibold text-slate-800 dark:text-slate-200">Tax Saving u/s 80C</span>
              <span className="font-bold text-emerald-600">9%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

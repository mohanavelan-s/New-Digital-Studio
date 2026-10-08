import React, { useState, useEffect } from "react";
import { 
  Calculator, 
  Users, 
  BookOpen, 
  Zap, 
  CheckSquare, 
  Upload, 
  BarChart2, 
  LayoutDashboard, 
  ShieldCheck, 
  Layers 
} from "lucide-react";

import { LICCustomer, CRMTask, LICPlan, PremiumCalculationResult } from "../../modules/lic/types";
import { LICDashboard } from "./LICDashboard";
import { LICCustomerCRM } from "./LICCustomerCRM";
import { LICCalculatorAndComparison } from "./LICCalculatorAndComparison";
import { LICKnowledgeBase } from "./LICKnowledgeBase";
import { LICTAISalesAdvisor } from "./LICTAISalesAdvisor";
import { LICTasksAndFollowups } from "./LICTasksAndFollowups";
import { LICDocumentImporter } from "./LICDocumentImporter";
import { LICReports } from "./LICReports";

export const LICMainCRM: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "customers" | "calculator" | "knowledge" | "ai-advisor" | "tasks" | "importer" | "reports"
  >("dashboard");

  const [plans, setPlans] = useState<LICPlan[]>([]);
  const [customers, setCustomers] = useState<LICCustomer[]>([]);
  const [tasks, setTasks] = useState<CRMTask[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<LICCustomer | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch initial state from server API
  const fetchData = async () => {
    try {
      const [plansRes, custRes, tasksRes] = await Promise.all([
        fetch("/api/lic/knowledge"),
        fetch("/api/lic/crm/customers"),
        fetch("/api/lic/crm/tasks")
      ]);

      const plansData = await plansRes.json();
      const custData = await custRes.json();
      const tasksData = await tasksRes.json();

      setPlans(plansData);
      setCustomers(custData);
      setTasks(tasksData);
    } catch (err) {
      console.error("Error fetching LIC CRM data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handlers for API mutations
  const handleCalculatePremium = async (req: any): Promise<PremiumCalculationResult> => {
    const res = await fetch("/api/lic/calculate-premium", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req)
    });
    return await res.json();
  };

  const handleComparePlans = async (planNos: string[], age: number, gender: any, sumAssured: number, mode: any) => {
    const res = await fetch("/api/lic/compare-plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planNos, age, gender, sumAssured, mode })
    });
    return await res.json();
  };

  const handleSaveCustomer = async (custData: Partial<LICCustomer>) => {
    const res = await fetch("/api/lic/crm/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(custData)
    });
    const data = await res.json();
    if (data.success) {
      fetchData();
    }
  };

  const handleAddActivity = async (customerId: string, type: string, description: string) => {
    const res = await fetch("/api/lic/crm/activities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerId, type, description, author: "Admin Agent" })
    });
    const data = await res.json();
    if (data.success) {
      fetchData();
      if (selectedCustomer && selectedCustomer.id === customerId) {
        setSelectedCustomer({
          ...selectedCustomer,
          activities: [data.activity, ...selectedCustomer.activities]
        });
      }
    }
  };

  const handleAddTask = async (taskData: any) => {
    const res = await fetch("/api/lic/crm/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(taskData)
    });
    const data = await res.json();
    if (data.success) {
      fetchData();
    }
  };

  const handleUpdateTaskStatus = async (taskId: string, status: "Pending" | "Completed" | "Cancelled") => {
    const res = await fetch(`/api/lic/crm/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    if (data.success) {
      fetchData();
    }
  };

  const handlePlanImported = (newPlan: LICPlan) => {
    setPlans([newPlan, ...plans]);
  };

  return (
    <div className="space-y-6">
      {/* Module Navigation Tabs */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-2 shadow-sm overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              activeTab === "dashboard"
                ? "bg-blue-600 text-white shadow"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            Dashboard
          </button>

          <button
            onClick={() => setActiveTab("customers")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              activeTab === "customers"
                ? "bg-blue-600 text-white shadow"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Users className="w-4 h-4" />
            Customers
          </button>

          <button
            onClick={() => setActiveTab("calculator")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              activeTab === "calculator"
                ? "bg-blue-600 text-white shadow"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Calculator className="w-4 h-4 text-amber-300" />
            LIC Premium Calculator
          </button>

          <button
            onClick={() => setActiveTab("knowledge")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              activeTab === "knowledge"
                ? "bg-blue-600 text-white shadow"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Knowledge Base
          </button>

          <button
            onClick={() => setActiveTab("ai-advisor")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              activeTab === "ai-advisor"
                ? "bg-indigo-600 text-white shadow"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Zap className="w-4 h-4 text-amber-300" />
            AI Sales Advisor
          </button>

          <button
            onClick={() => setActiveTab("tasks")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              activeTab === "tasks"
                ? "bg-blue-600 text-white shadow"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <CheckSquare className="w-4 h-4" />
            Tasks & Follow-ups
          </button>

          <button
            onClick={() => setActiveTab("importer")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              activeTab === "importer"
                ? "bg-blue-600 text-white shadow"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Upload className="w-4 h-4" />
            Brochure Importer
          </button>

          <button
            onClick={() => setActiveTab("reports")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              activeTab === "reports"
                ? "bg-blue-600 text-white shadow"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <BarChart2 className="w-4 h-4" />
            Reports
          </button>
        </div>
      </div>

      {/* Main Tab Render Body */}
      {activeTab === "dashboard" && (
        <LICDashboard
          customers={customers}
          tasks={tasks}
          plans={plans}
          onNavigateTab={(tab) => setActiveTab(tab as any)}
          onSelectCustomer={(cust) => {
            setSelectedCustomer(cust);
            setActiveTab("customers");
          }}
        />
      )}

      {activeTab === "customers" && (
        <LICCustomerCRM
          customers={customers}
          selectedCustomer={selectedCustomer}
          onSelectCustomer={(cust) => setSelectedCustomer(cust)}
          onSaveCustomer={handleSaveCustomer}
          onAddActivity={handleAddActivity}
        />
      )}

      {activeTab === "calculator" && (
        <LICCalculatorAndComparison
          plans={plans}
          onCalculatePremium={handleCalculatePremium}
          onComparePlans={handleComparePlans}
        />
      )}

      {activeTab === "knowledge" && (
        <LICKnowledgeBase
          plans={plans}
          onSelectPlanForCalc={(planNo) => {
            setActiveTab("calculator");
          }}
        />
      )}

      {activeTab === "ai-advisor" && (
        <LICTAISalesAdvisor
          onCalculatePremium={handleCalculatePremium}
        />
      )}

      {activeTab === "tasks" && (
        <LICTasksAndFollowups
          tasks={tasks}
          customers={customers}
          onAddTask={handleAddTask}
          onUpdateTaskStatus={handleUpdateTaskStatus}
        />
      )}

      {activeTab === "importer" && (
        <LICDocumentImporter
          onPlanImported={handlePlanImported}
        />
      )}

      {activeTab === "reports" && (
        <LICReports
          customers={customers}
          plans={plans}
        />
      )}
    </div>
  );
};

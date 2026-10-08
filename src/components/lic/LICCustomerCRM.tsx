import React, { useState } from "react";
import { 
  Users, 
  UserPlus, 
  Search, 
  Phone, 
  Mail, 
  Briefcase, 
  IndianRupee, 
  ShieldCheck, 
  Clock, 
  Plus, 
  CheckCircle, 
  FileText, 
  Calendar,
  X,
  Send,
  Globe
} from "lucide-react";
import { LICCustomer, LICCustomerPolicy } from "../../modules/lic/types";
import { COUNTRY_CODES, splitPhone } from "../../types";

interface LICCustomerCRMProps {
  customers: LICCustomer[];
  selectedCustomer: LICCustomer | null;
  onSelectCustomer: (customer: LICCustomer | null) => void;
  onSaveCustomer: (customerData: Partial<LICCustomer>) => void;
  onAddActivity: (customerId: string, type: string, description: string) => void;
}

export const LICCustomerCRM: React.FC<LICCustomerCRMProps> = ({
  customers,
  selectedCustomer,
  onSelectCustomer,
  onSaveCustomer,
  onAddActivity
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showNewModal, setShowNewModal] = useState(false);
  const [newNote, setNewNote] = useState("");

  // Form State for creating/editing
  const [countryCode, setCountryCode] = useState("+91");
  const [localPhone, setLocalPhone] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    age: 30,
    gender: "Male" as "Male" | "Female",
    email: "",
    occupation: "Business Owner",
    annualIncome: 1000000,
    budgetPerYear: 100000,
    financialGoal: "Child Education" as const,
    status: "New Lead" as const
  });

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.phone.includes(searchTerm) || 
                          c.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenNewModal = () => {
    setCountryCode("+91");
    setLocalPhone("");
    setFormData({
      name: "",
      age: 32,
      gender: "Male",
      email: "",
      occupation: "IT Professional",
      annualIncome: 1200000,
      budgetPerYear: 100000,
      financialGoal: "Child Education",
      status: "New Lead"
    });
    setShowNewModal(true);
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const fullPhone = `${countryCode} ${localPhone.trim()}`;
    onSaveCustomer({
      ...formData,
      phone: fullPhone
    });
    setShowNewModal(false);
  };

  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !newNote.trim()) return;
    onAddActivity(selectedCustomer.id, "Note Added", newNote.trim());
    setNewNote("");
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, phone, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-200 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="New Lead">New Lead</option>
            <option value="Contacted">Contacted</option>
            <option value="Proposal Shared">Proposal Shared</option>
            <option value="Policy Issued">Policy Issued</option>
            <option value="Closed / Lost">Closed / Lost</option>
          </select>
        </div>

        <button
          onClick={handleOpenNewModal}
          className="bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs px-4 py-2 rounded-lg flex items-center gap-2 transition cursor-pointer self-start md:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          Add Customer Lead
        </button>
      </div>

      {/* Customer Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCustomers.map((cust) => (
          <div 
            key={cust.id} 
            className={`bg-white dark:bg-slate-900 rounded-xl border p-5 shadow-sm transition flex flex-col justify-between ${
              selectedCustomer?.id === cust.id 
                ? "border-blue-500 ring-2 ring-blue-500/20" 
                : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">{cust.name}</h3>
                  <p className="text-xs text-slate-500">{cust.occupation} • Age {cust.age}</p>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                  cust.status === "Policy Issued" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" :
                  cust.status === "Proposal Shared" ? "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300" :
                  "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                }`}>
                  {cust.status}
                </span>
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{cust.phone}</span>
                </div>
                {cust.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{cust.email}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
                  <span>Goal: <strong className="text-slate-900 dark:text-white">{cust.financialGoal}</strong></span>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-500">Annual Budget:</span>
                <span className="font-bold text-slate-900 dark:text-white">₹{(cust.budgetPerYear).toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              onClick={() => onSelectCustomer(cust)}
              className="mt-4 w-full bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs py-2 rounded-lg transition text-center cursor-pointer"
            >
              View Full CRM Profile
            </button>
          </div>
        ))}
      </div>

      {/* Selected Customer Detailed Drawer/Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex justify-end">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 overflow-y-auto p-6 space-y-6 animate-in slide-in-from-right duration-200">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Client CRM Profile</span>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{selectedCustomer.name}</h2>
              </div>
              <button 
                onClick={() => onSelectCustomer(null)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Overview Card */}
            <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-slate-500">Age & Gender</span>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{selectedCustomer.age} Yrs • {selectedCustomer.gender}</p>
              </div>
              <div>
                <span className="text-slate-500">Phone</span>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{selectedCustomer.phone}</p>
              </div>
              <div>
                <span className="text-slate-500">Occupation</span>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{selectedCustomer.occupation}</p>
              </div>
              <div>
                <span className="text-slate-500">Annual Income</span>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">₹{selectedCustomer.annualIncome.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <span className="text-slate-500">Yearly Investment Budget</span>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">₹{selectedCustomer.budgetPerYear.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <span className="text-slate-500">Primary Financial Goal</span>
                <p className="font-semibold text-blue-600 dark:text-blue-400 mt-0.5">{selectedCustomer.financialGoal}</p>
              </div>
            </div>

            {/* Existing Policies Portfolio */}
            <div className="space-y-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Existing LIC Policy Portfolio
              </h3>
              {selectedCustomer.existingPolicies.length === 0 ? (
                <p className="text-xs text-slate-500 italic bg-slate-50 dark:bg-slate-800/40 p-3 rounded-lg">No active policies recorded yet.</p>
              ) : (
                <div className="space-y-2">
                  {selectedCustomer.existingPolicies.map((pol) => (
                    <div key={pol.id} className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 flex justify-between items-center text-xs">
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">Plan {pol.planNo} - {pol.planName}</div>
                        <div className="text-slate-500">Policy No: {pol.policyNumber} | SA: ₹{pol.sumAssured.toLocaleString('en-IN')}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-slate-900 dark:text-white">₹{pol.premiumAmount.toLocaleString('en-IN')}/{pol.premiumMode}</div>
                        <span className="text-[10px] font-bold text-emerald-600">{pol.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Activity History Timeline */}
            <div className="space-y-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                Interaction History & Notes
              </h3>

              {/* Add Note Form */}
              <form onSubmit={handleAddNoteSubmit} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Record call summary, meeting notes, or follow-up details..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  className="flex-1 text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs px-4 py-2 rounded-lg flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Log Note
                </button>
              </form>

              {/* Activity Feed */}
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {selectedCustomer.activities.map((act) => (
                  <div key={act.id} className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-100 dark:border-slate-800 text-xs">
                    <div className="flex items-center justify-between text-slate-400 font-medium text-[10px]">
                      <span className="font-bold text-blue-600">{act.type}</span>
                      <span>{new Date(act.timestamp).toLocaleString()}</span>
                    </div>
                    <p className="text-slate-800 dark:text-slate-200 mt-1 font-medium">{act.description}</p>
                    <span className="text-[10px] text-slate-400 mt-1 block">Logged by {act.author}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Customer Lead Modal */}
      {showNewModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Add New LIC Customer Lead</h3>
              <button onClick={() => setShowNewModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh V"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Age</label>
                  <input
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Phone Number (With Country Code) *</label>
                <div className="flex gap-2">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-2 text-slate-900 dark:text-white font-mono text-xs"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>{c.label}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="98401 23456"
                    value={localPhone}
                    onChange={(e) => setLocalPhone(e.target.value)}
                    className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Annual Income (₹)</label>
                  <input
                    type="number"
                    value={formData.annualIncome}
                    onChange={(e) => setFormData({ ...formData, annualIncome: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Yearly Budget (₹)</label>
                  <input
                    type="number"
                    value={formData.budgetPerYear}
                    onChange={(e) => setFormData({ ...formData, budgetPerYear: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Primary Goal</label>
                <select
                  value={formData.financialGoal}
                  onChange={(e) => setFormData({ ...formData, financialGoal: e.target.value as any })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                >
                  <option value="Child Education">Child Education</option>
                  <option value="Marriage">Marriage</option>
                  <option value="Retirement Pension">Retirement Pension</option>
                  <option value="Wealth Accumulation">Wealth Accumulation</option>
                  <option value="Pure Family Protection">Pure Family Protection</option>
                  <option value="Tax Saving">Tax Saving</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 font-bold cursor-pointer"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect } from "react";
import { 
  FileCheck, AlertTriangle, CheckCircle2, XCircle, Search, RefreshCw, 
  Sparkles, Filter, Edit3, Eye, ArrowRight, Paperclip, User, Phone, 
  Mail, Calendar, Clock, Package, HelpCircle, FileText, Check, ChevronDown, ChevronUp, Download
} from "lucide-react";
import { DraftOrderData, DraftOrderStatus, SUPPORTED_SERVICES, SupportedService } from "../../modules/email/types";

interface DraftOrdersTabProps {
  language: "en" | "ta";
  onOrderCreated?: () => void;
}

export function DraftOrdersTab({ language, onOrderCreated }: DraftOrdersTabProps) {
  const [drafts, setDrafts] = useState<DraftOrderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [confidenceFilter, setConfidenceFilter] = useState<string>("ALL");
  
  // Extraction & Batch action state
  const [extractingBatch, setExtractingBatch] = useState(false);
  const [batchReport, setBatchReport] = useState<any | null>(null);

  // Expanded Email Accordion State
  const [expandedEmailId, setExpandedEmailId] = useState<string | null>(null);

  // Edit / Approve Modal State
  const [editingDraft, setEditingDraft] = useState<DraftOrderData | null>(null);
  const [editForm, setEditForm] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    requestedService: "Passport Photo",
    requestedQuantity: 1,
    pickupDeliveryPreference: "Pickup at studio",
    preferredDate: "",
    preferredTime: "",
    specialInstructions: "",
    customerQuestions: ""
  });
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchDraftOrders = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.append("status", statusFilter);
      if (confidenceFilter === "LOW") params.append("maxConfidence", "0.699");
      if (confidenceFilter === "HIGH") params.append("minConfidence", "0.70");
      if (searchQuery.trim()) params.append("q", searchQuery.trim());

      const res = await fetch(`/api/emails/draft-orders?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setDrafts(data);
      } else {
        console.error("Failed fetching draft orders");
      }
    } catch (err) {
      console.error("Error fetching draft orders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDraftOrders();
  }, [statusFilter, confidenceFilter, searchQuery]);

  const handleBatchExtract = async () => {
    try {
      setExtractingBatch(true);
      setSuccessMsg(null);
      setErrorMsg(null);
      const res = await fetch("/api/emails/draft-orders/batch-extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchSize: 20 })
      });
      if (res.ok) {
        const report = await res.json();
        setBatchReport(report);
        setSuccessMsg(`AI Extraction Complete: Processed ${report.processedCount} customer emails, created ${report.successCount} draft orders.`);
        await fetchDraftOrders();
      } else {
        const err = await res.json();
        setErrorMsg(`Extraction failed: ${err.details || err.error}`);
      }
    } catch (err: any) {
      setErrorMsg(`Error running AI extraction: ${err.message}`);
    } finally {
      setExtractingBatch(false);
    }
  };

  const handleOpenEditModal = (draft: DraftOrderData) => {
    setEditingDraft(draft);
    setEditForm({
      customerName: draft.customerName || "",
      customerPhone: draft.customerPhone || "",
      customerEmail: draft.customerEmail || "",
      requestedService: draft.requestedService || "Passport Photo",
      requestedQuantity: draft.requestedQuantity || 1,
      pickupDeliveryPreference: draft.pickupDeliveryPreference || "Pickup at studio",
      preferredDate: draft.preferredDate || "",
      preferredTime: draft.preferredTime || "",
      specialInstructions: draft.specialInstructions || "",
      customerQuestions: draft.customerQuestions || ""
    });
  };

  const handleSaveEdit = async () => {
    if (!editingDraft) return;
    try {
      const res = await fetch(`/api/emails/draft-orders/${editingDraft.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm)
      });
      if (res.ok) {
        setSuccessMsg("Draft Order updated successfully!");
        setEditingDraft(null);
        await fetchDraftOrders();
      } else {
        const err = await res.json();
        setErrorMsg(`Failed updating draft order: ${err.details || err.error}`);
      }
    } catch (err: any) {
      setErrorMsg(`Error updating draft order: ${err.message}`);
    }
  };

  const handleApproveDraft = async (draftId: string, editsToApply?: any) => {
    try {
      setApprovingId(draftId);
      setSuccessMsg(null);
      setErrorMsg(null);

      const res = await fetch(`/api/emails/draft-orders/${draftId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editsToApply || (editingDraft ? editForm : {}))
      });

      if (res.ok) {
        const result = await res.json();
        const orderId = result.realOrder?.orderId || result.realOrder?.id || "NDP-ORDER";
        setSuccessMsg(`Draft Order Approved! Successfully converted to Order #${orderId}`);
        setEditingDraft(null);
        if (onOrderCreated) onOrderCreated();
        await fetchDraftOrders();
      } else {
        const err = await res.json();
        setErrorMsg(`Approval failed: ${err.details || err.error}`);
      }
    } catch (err: any) {
      setErrorMsg(`Error approving draft order: ${err.message}`);
    } finally {
      setApprovingId(null);
    }
  };

  const handleRejectDraft = async (draftId: string) => {
    try {
      const res = await fetch(`/api/emails/draft-orders/${draftId}/reject`, {
        method: "POST"
      });
      if (res.ok) {
        setSuccessMsg("Draft Order marked as REJECTED.");
        await fetchDraftOrders();
      } else {
        const err = await res.json();
        setErrorMsg(`Rejection failed: ${err.details || err.error}`);
      }
    } catch (err: any) {
      setErrorMsg(`Error rejecting draft: ${err.message}`);
    }
  };

  // Stats calculation
  const totalCount = drafts.length;
  const pendingCount = drafts.filter(d => d.status === "PENDING_REVIEW").length;
  const lowConfidenceCount = drafts.filter(d => d.confidence < 0.70 && d.status === "PENDING_REVIEW").length;
  const approvedCount = drafts.filter(d => d.status === "APPROVED").length;

  return (
    <div className="space-y-6 font-sans">
      {/* Top Banner & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white p-6 rounded-3xl border border-indigo-900/50 shadow-lg">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
            <h3 className="text-xl font-display font-semibold tracking-tight">AI Draft Order Extraction Hub</h3>
          </div>
          <p className="text-xs text-slate-300">
            Automatically extracts customer contact info, requested services, quantities, & date preferences from incoming order emails.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleBatchExtract}
            disabled={extractingBatch}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${extractingBatch ? "animate-spin" : ""}`} />
            {extractingBatch ? "Extracting Emails..." : "Run AI Order Extraction"}
          </button>
          <button
            onClick={fetchDraftOrders}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all cursor-pointer"
            title="Refresh Draft Orders"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stats Summary Widgets */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#161617] border border-neutral-200/80 dark:border-neutral-800 rounded-2xl p-4 shadow-sm">
          <span className="text-[10px] font-mono uppercase text-neutral-500 dark:text-neutral-400">Total Drafts</span>
          <p className="text-2xl font-display font-bold text-neutral-900 dark:text-white mt-0.5">{totalCount}</p>
          <p className="text-[11px] text-neutral-500 mt-1">Extracted from Customer Emails</p>
        </div>

        <div className="bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/40 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-amber-700 dark:text-amber-400 font-bold">Pending Review</span>
            <FileCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="text-2xl font-display font-bold text-amber-900 dark:text-amber-200 mt-0.5">{pendingCount}</p>
          <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1">Requires Admin Action</p>
        </div>

        <div className={`rounded-2xl p-4 shadow-sm border transition-all ${
          lowConfidenceCount > 0 
            ? "bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 ring-2 ring-rose-500/20 animate-pulse" 
            : "bg-white dark:bg-[#161617] border-neutral-200/80 dark:border-neutral-800 text-neutral-900 dark:text-white"
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase font-bold text-rose-700 dark:text-rose-400">Low Confidence (&lt;70%)</span>
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <p className="text-2xl font-display font-bold text-rose-900 dark:text-rose-200 mt-0.5">{lowConfidenceCount}</p>
          <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">Manual Review Required!</p>
        </div>

        <div className="bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/40 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-emerald-700 dark:text-emerald-400 font-bold">Approved Orders</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="text-2xl font-display font-bold text-emerald-900 dark:text-emerald-200 mt-0.5">{approvedCount}</p>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1">Converted to Real Orders</p>
        </div>
      </div>

      {/* System Notifications / Alerts */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="text-emerald-500 hover:text-emerald-700 cursor-pointer">
            <XCircle className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-rose-500 hover:text-rose-700 cursor-pointer">
            <XCircle className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#161617] p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 flex flex-col md:flex-row items-center justify-between gap-3 shadow-sm">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Search customer, email, phone, service..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Status Filter */}
          <div className="flex items-center gap-1.5 bg-neutral-100 dark:bg-neutral-900 p-1 rounded-xl text-xs">
            <span className="text-[10px] font-mono text-neutral-400 uppercase px-2">Status:</span>
            {(["ALL", "PENDING_REVIEW", "APPROVED", "REJECTED"] as const).map(st => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all cursor-pointer ${
                  statusFilter === st
                    ? "bg-white dark:bg-neutral-800 text-indigo-600 dark:text-indigo-400 font-bold shadow-xs"
                    : "text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
                }`}
              >
                {st === "PENDING_REVIEW" ? "Pending" : st}
              </button>
            ))}
          </div>

          {/* Confidence Filter */}
          <div className="flex items-center gap-1.5 bg-neutral-100 dark:bg-neutral-900 p-1 rounded-xl text-xs">
            <span className="text-[10px] font-mono text-neutral-400 uppercase px-2">Confidence:</span>
            <button
              onClick={() => setConfidenceFilter("ALL")}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all cursor-pointer ${
                confidenceFilter === "ALL" ? "bg-white dark:bg-neutral-800 text-indigo-600 dark:text-indigo-400 font-bold shadow-xs" : "text-neutral-500"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setConfidenceFilter("LOW")}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all cursor-pointer ${
                confidenceFilter === "LOW" ? "bg-rose-500 text-white font-bold shadow-xs" : "text-rose-600 dark:text-rose-400"
              }`}
            >
              Low (&lt;70%)
            </button>
            <button
              onClick={() => setConfidenceFilter("HIGH")}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all cursor-pointer ${
                confidenceFilter === "HIGH" ? "bg-emerald-600 text-white font-bold shadow-xs" : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              High (≥70%)
            </button>
          </div>
        </div>
      </div>

      {/* Draft Orders Cards List */}
      {loading ? (
        <div className="p-12 text-center text-xs text-neutral-500 flex flex-col items-center gap-2">
          <RefreshCw className="w-5 h-5 animate-spin text-indigo-500" />
          <span>Loading AI Draft Orders...</span>
        </div>
      ) : drafts.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-[#161617] rounded-3xl border border-neutral-200 dark:border-neutral-800 text-neutral-500 space-y-3">
          <FileCheck className="w-8 h-8 text-neutral-400 mx-auto opacity-50" />
          <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">No Draft Orders found matching filters</p>
          <p className="text-xs text-neutral-400 max-w-md mx-auto">
            Run AI Order Extraction on incoming customer emails or change search & status filter settings above.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {drafts.map((draft) => {
            const isLowConfidence = draft.confidence < 0.70;
            const confidencePct = Math.round(draft.confidence * 100);
            const isExpandedEmail = expandedEmailId === draft.id;

            return (
              <div
                key={draft.id}
                className={`bg-white dark:bg-[#161617] rounded-2xl border transition-all shadow-sm ${
                  isLowConfidence && draft.status === "PENDING_REVIEW"
                    ? "border-rose-400 dark:border-rose-800 ring-2 ring-rose-500/20 bg-rose-50/10 dark:bg-rose-950/10"
                    : draft.status === "APPROVED"
                    ? "border-emerald-200 dark:border-emerald-900/50 opacity-90"
                    : draft.status === "REJECTED"
                    ? "border-neutral-200 dark:border-neutral-800 opacity-60 bg-neutral-50 dark:bg-neutral-900/20"
                    : "border-neutral-200 dark:border-neutral-800 hover:border-indigo-300 dark:hover:border-indigo-800"
                }`}
              >
                {/* Low Confidence Warning Header */}
                {isLowConfidence && draft.status === "PENDING_REVIEW" && (
                  <div className="bg-rose-500/10 border-b border-rose-200 dark:border-rose-900/50 px-5 py-2.5 flex items-center justify-between text-xs text-rose-700 dark:text-rose-300 font-semibold rounded-t-2xl">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-500 animate-bounce" />
                      <span>Low AI Confidence Score ({confidencePct}%) - Mandatory Manual Review Required Before Approval</span>
                    </div>
                    <span className="text-[10px] font-mono bg-rose-200 dark:bg-rose-900/60 px-2 py-0.5 rounded text-rose-900 dark:text-rose-100 uppercase">
                      Requires Review
                    </span>
                  </div>
                )}

                <div className="p-5 space-y-4">
                  {/* Card Title & Badges Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-100 dark:border-neutral-800/80 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/80 flex items-center justify-center shrink-0">
                        <User className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <div>
                        <h4 className="font-display font-semibold text-sm text-neutral-900 dark:text-white flex items-center gap-2">
                          {draft.customerName || "Unnamed Customer"}
                          <span className="text-xs font-normal text-neutral-400">
                            ({draft.customerEmail})
                          </span>
                        </h4>
                        <div className="flex items-center gap-3 text-xs text-neutral-500 mt-0.5">
                          {draft.customerPhone && (
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3 text-neutral-400" /> {draft.customerPhone}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-neutral-400" /> Extracted {new Date(draft.extractionTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      {/* Confidence score pill */}
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold flex items-center gap-1 ${
                        isLowConfidence 
                          ? "bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300" 
                          : "bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300"
                      }`}>
                        {isLowConfidence ? <AlertTriangle className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                        AI Confidence: {confidencePct}%
                      </span>

                      {/* Status Badge */}
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold ${
                        draft.status === "PENDING_REVIEW"
                          ? "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800"
                          : draft.status === "APPROVED"
                          ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800"
                          : "bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400"
                      }`}>
                        {draft.status === "APPROVED" && draft.realOrderId ? `APPROVED (#${draft.realOrderId})` : draft.status}
                      </span>
                    </div>
                  </div>

                  {/* Extracted Details Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-neutral-50 dark:bg-neutral-900/50 p-3.5 rounded-xl border border-neutral-200/60 dark:border-neutral-800/60 text-xs">
                    <div>
                      <span className="text-[10px] font-mono text-neutral-400 uppercase block">Requested Service</span>
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 mt-0.5">
                        <Package className="w-3.5 h-3.5" /> {draft.requestedService || "Other"}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono text-neutral-400 uppercase block">Requested Quantity</span>
                      <span className="font-semibold text-neutral-800 dark:text-neutral-200 mt-0.5 block">
                        {draft.requestedQuantity || 1} units
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono text-neutral-400 uppercase block">Pickup / Delivery</span>
                      <span className="font-semibold text-neutral-800 dark:text-neutral-200 mt-0.5 block">
                        {draft.pickupDeliveryPreference || "Not Specified"}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono text-neutral-400 uppercase block">Preferred Date / Time</span>
                      <span className="font-semibold text-neutral-800 dark:text-neutral-200 mt-0.5 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-neutral-400" /> {draft.preferredDate || "Not Specified"}
                      </span>
                    </div>
                  </div>

                  {/* Instructions & Questions */}
                  {(draft.specialInstructions || draft.customerQuestions) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      {draft.specialInstructions && (
                        <div className="p-3 bg-amber-50/40 dark:bg-amber-950/20 rounded-xl border border-amber-200/50 dark:border-amber-900/30 text-amber-900 dark:text-amber-200">
                          <span className="text-[10px] font-mono uppercase text-amber-700 dark:text-amber-400 font-bold block mb-1">
                            Special Instructions
                          </span>
                          <p className="leading-relaxed">{draft.specialInstructions}</p>
                        </div>
                      )}

                      {draft.customerQuestions && (
                        <div className="p-3 bg-indigo-50/40 dark:bg-indigo-950/20 rounded-xl border border-indigo-200/50 dark:border-indigo-900/30 text-indigo-900 dark:text-indigo-200">
                          <span className="text-[10px] font-mono uppercase text-indigo-700 dark:text-indigo-400 font-bold flex items-center gap-1 mb-1">
                            <HelpCircle className="w-3 h-3" /> Customer Questions Asked
                          </span>
                          <p className="leading-relaxed">{draft.customerQuestions}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Email Attachments List */}
                  {draft.email?.attachments && draft.email.attachments.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[10px] font-mono text-neutral-400 uppercase flex items-center gap-1">
                        <Paperclip className="w-3 h-3" /> Attached Photos & Files ({draft.email.attachments.length})
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {draft.email.attachments.map(att => (
                          <div
                            key={att.id}
                            className="flex items-center gap-2 px-3 py-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-800 dark:text-neutral-200"
                          >
                            <FileText className="w-3.5 h-3.5 text-indigo-500" />
                            <span className="font-medium truncate max-w-[180px]">{att.filename || att.originalFileName}</span>
                            {att.size && (
                              <span className="text-[10px] text-neutral-400">
                                ({(att.size / (1024 * 1024)).toFixed(1)} MB)
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Collapsible Original Email Body */}
                  {draft.email && (
                    <div className="border-t border-neutral-100 dark:border-neutral-800/80 pt-3">
                      <button
                        onClick={() => setExpandedEmailId(isExpandedEmail ? null : draft.id)}
                        className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-medium cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {isExpandedEmail ? "Hide Original Email Body" : "View Original Email Body"}
                        {isExpandedEmail ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>

                      {isExpandedEmail && (
                        <div className="mt-2 p-4 bg-neutral-50 dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-800 dark:text-neutral-200 space-y-2">
                          <div className="border-b border-neutral-200 dark:border-neutral-800 pb-2 text-[11px] text-neutral-500 font-mono space-y-0.5">
                            <p><strong>Subject:</strong> {draft.email.subject || "(No Subject)"}</p>
                            <p><strong>From:</strong> {draft.email.fromName} &lt;{draft.email.fromEmail}&gt;</p>
                            <p><strong>Received:</strong> {new Date(draft.email.receivedAt).toLocaleString()}</p>
                          </div>
                          <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed max-h-60 overflow-y-auto">
                            {draft.email.bodyPlain ||
                              (draft.email.bodyHtml
                                ? draft.email.bodyHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
                                : "No body text")}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Action Buttons Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 dark:border-neutral-800/80 pt-3">
                    <button
                      onClick={() => handleOpenEditModal(draft)}
                      className="px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-indigo-500" />
                      Edit Extracted Fields
                    </button>

                    <div className="flex items-center gap-2">
                      {draft.status === "PENDING_REVIEW" && (
                        <>
                          <button
                            onClick={() => handleRejectDraft(draft.id)}
                            className="px-3.5 py-1.5 rounded-xl bg-neutral-100 hover:bg-rose-50 dark:bg-neutral-800 dark:hover:bg-rose-950/40 text-neutral-600 dark:text-neutral-400 hover:text-rose-600 text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Reject
                          </button>

                          <button
                            onClick={() => handleApproveDraft(draft.id)}
                            disabled={approvingId === draft.id}
                            className={`px-4 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer ${
                              isLowConfidence 
                                ? "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700" 
                                : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500"
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            {approvingId === draft.id ? "Approving..." : "Approve & Convert to Real Order"}
                          </button>
                        </>
                      )}

                      {draft.status === "APPROVED" && (
                        <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800">
                          <CheckCircle2 className="w-4 h-4" />
                          Order Created (#{draft.realOrderId || "NDP-ORDER"})
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit / Approval Modal */}
      {editingDraft && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-[#1C1C1E] border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 max-w-xl w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-indigo-500" />
                <h3 className="font-display font-semibold text-base text-neutral-900 dark:text-white">
                  Review & Edit Draft Order Fields
                </h3>
              </div>
              <button
                onClick={() => setEditingDraft(null)}
                className="text-neutral-400 hover:text-neutral-600 dark:hover:text-white cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs max-h-[65vh] overflow-y-auto pr-1">
              <div>
                <label className="block text-[11px] font-mono uppercase text-neutral-500 mb-1">Customer Name</label>
                <input
                  type="text"
                  value={editForm.customerName}
                  onChange={(e) => setEditForm({ ...editForm, customerName: e.target.value })}
                  className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-neutral-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-neutral-500 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={editForm.customerPhone}
                    onChange={(e) => setEditForm({ ...editForm, customerPhone: e.target.value })}
                    className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-neutral-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-neutral-500 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={editForm.customerEmail}
                    onChange={(e) => setEditForm({ ...editForm, customerEmail: e.target.value })}
                    className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-neutral-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-neutral-500 mb-1">Requested Service</label>
                  <select
                    value={editForm.requestedService}
                    onChange={(e) => setEditForm({ ...editForm, requestedService: e.target.value })}
                    className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-neutral-900 dark:text-white"
                  >
                    {SUPPORTED_SERVICES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-neutral-500 mb-1">Requested Quantity</label>
                  <input
                    type="number"
                    min={1}
                    value={editForm.requestedQuantity}
                    onChange={(e) => setEditForm({ ...editForm, requestedQuantity: parseInt(e.target.value) || 1 })}
                    className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-neutral-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-neutral-500 mb-1">Pickup / Delivery</label>
                  <select
                    value={editForm.pickupDeliveryPreference}
                    onChange={(e) => setEditForm({ ...editForm, pickupDeliveryPreference: e.target.value })}
                    className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-neutral-900 dark:text-white"
                  >
                    <option value="Pickup at studio">Pickup at studio</option>
                    <option value="Home Delivery">Home Delivery</option>
                    <option value="Not Specified">Not Specified</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-neutral-500 mb-1">Preferred Date</label>
                  <input
                    type="text"
                    placeholder="e.g. 2026-08-10 or Today"
                    value={editForm.preferredDate}
                    onChange={(e) => setEditForm({ ...editForm, preferredDate: e.target.value })}
                    className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-neutral-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-neutral-500 mb-1">Preferred Time</label>
                  <input
                    type="text"
                    placeholder="e.g. 4:00 PM"
                    value={editForm.preferredTime}
                    onChange={(e) => setEditForm({ ...editForm, preferredTime: e.target.value })}
                    className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-neutral-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-neutral-500 mb-1">Special Instructions</label>
                <textarea
                  rows={2}
                  value={editForm.specialInstructions}
                  onChange={(e) => setEditForm({ ...editForm, specialInstructions: e.target.value })}
                  className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-neutral-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-neutral-500 mb-1">Customer Questions</label>
                <textarea
                  rows={2}
                  value={editForm.customerQuestions}
                  onChange={(e) => setEditForm({ ...editForm, customerQuestions: e.target.value })}
                  className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-neutral-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-neutral-100 dark:border-neutral-800">
              <button
                type="button"
                onClick={handleSaveEdit}
                className="px-4 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold cursor-pointer"
              >
                Save Edits Only
              </button>

              <button
                type="button"
                onClick={() => handleApproveDraft(editingDraft.id, editForm)}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 cursor-pointer shadow-md"
              >
                <CheckCircle2 className="w-4 h-4" />
                Save & Approve Order Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

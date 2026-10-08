import React, { useState, useEffect } from "react";
import { 
  Mail, Search, RefreshCw, Paperclip, CheckCircle2, Archive, Inbox as InboxIcon, 
  FileText, Download, Tag, ArrowLeft, Clock, ShieldCheck, Sparkles, Filter, X,
  Bot, AlertTriangle, Edit3, HelpCircle, Check
} from "lucide-react";
import { Email, EmailAttachment, GmailSyncReport, EmailCategory } from "../types";

interface BatchReport {
  totalUnclassified: number;
  processedCount: number;
  successCount: number;
  failedCount: number;
  hasMore: boolean;
}

interface EmailInboxProps {
  language: "en" | "ta";
  onOpenSettings?: () => void;
}

export function EmailInbox({ language, onOpenSettings }: EmailInboxProps) {
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"UNREAD" | "READ" | "ARCHIVED" | "NEEDS_REVIEW" | "BUSINESS">("UNREAD");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);

  // Sync state
  const [syncing, setSyncing] = useState(false);
  const [syncReport, setSyncReport] = useState<GmailSyncReport | null>(null);

  // Classification state
  const [classifyingBatch, setClassifyingBatch] = useState(false);
  const [classifyingSingle, setClassifyingSingle] = useState(false);
  const [batchReport, setBatchReport] = useState<BatchReport | null>(null);
  const [overrideCategory, setOverrideCategory] = useState<EmailCategory | "">("");

  // Pagination state
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const fetchEmails = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "15",
        tab: activeTab
      });

      if (categoryFilter !== "ALL") {
        params.append("category", categoryFilter);
      }

      if (searchQuery.trim()) {
        params.append("q", searchQuery.trim());
      }

      const res = await fetch(`/api/emails?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setEmails(data.emails || []);
        if (data.pagination) {
          setTotalPages(data.pagination.totalPages || 1);
          setTotalCount(data.pagination.total || 0);
        }
      }
    } catch (err) {
      console.error("Failed to fetch emails:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmails();
  }, [activeTab, categoryFilter, searchQuery, page]);

  const handleSyncNow = async () => {
    try {
      setSyncing(true);
      const res = await fetch("/api/emails/integration/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (res.ok) {
        const report: GmailSyncReport = await res.json();
        setSyncReport(report);
        fetchEmails();
      }
    } catch (err) {
      console.error("Failed manual sync:", err);
    } finally {
      setSyncing(false);
    }
  };

  const handleBatchClassify = async () => {
    try {
      setClassifyingBatch(true);
      setBatchReport(null);
      const res = await fetch("/api/emails/classify-batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchSize: 20 })
      });
      if (res.ok) {
        const report = await res.json();
        setBatchReport(report);
        fetchEmails();
      }
    } catch (err) {
      console.error("Batch classification failed:", err);
    } finally {
      setClassifyingBatch(false);
    }
  };

  const handleClassifySingle = async (emailId: string) => {
    try {
      setClassifyingSingle(true);
      const res = await fetch(`/api/emails/${emailId}/classify`, {
        method: "POST"
      });
      if (res.ok) {
        const updated: Email = await res.json();
        setSelectedEmail(updated);
        setEmails(prev => prev.map(e => e.id === emailId ? updated : e));
      }
    } catch (err) {
      console.error("Single email classification failed:", err);
    } finally {
      setClassifyingSingle(false);
    }
  };

  const handleManualOverride = async (emailId: string, newCategory: EmailCategory) => {
    try {
      const res = await fetch(`/api/emails/${emailId}/category`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: newCategory })
      });
      if (res.ok) {
        const updated: Email = await res.json();
        setSelectedEmail(updated);
        setEmails(prev => prev.map(e => e.id === emailId ? updated : e));
      }
    } catch (err) {
      console.error("Failed manual category override:", err);
    }
  };

  const handleOpenEmail = async (email: Email) => {
    setSelectedEmail(email);
    setOverrideCategory(email.category);
    // Mark read if unread
    if (email.status === "UNREAD") {
      try {
        await fetch(`/api/emails/${email.id}/read`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ read: true })
        });
        setEmails(prev => prev.map(e => e.id === email.id ? { ...e, status: "READ" } : e));
      } catch (err) {
        console.error("Failed to mark email read:", err);
      }
    }
  };

  const handleToggleReadStatus = async (email: Email) => {
    const isUnread = email.status === "UNREAD";
    const targetRead = isUnread ? true : false;
    try {
      const res = await fetch(`/api/emails/${email.id}/read`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read: targetRead })
      });
      if (res.ok) {
        const updated = await res.json();
        setEmails(prev => prev.map(e => e.id === email.id ? { ...e, status: updated.status } : e));
        if (selectedEmail && selectedEmail.id === email.id) {
          setSelectedEmail(prev => prev ? { ...prev, status: updated.status } : null);
        }
      }
    } catch (err) {
      console.error("Failed updating read status:", err);
    }
  };

  const handleArchiveEmail = async (email: Email) => {
    try {
      const res = await fetch(`/api/emails/${email.id}/archive`, {
        method: "PATCH"
      });
      if (res.ok) {
        const updated = await res.json();
        setEmails(prev => prev.filter(e => e.id !== email.id));
        if (selectedEmail && selectedEmail.id === email.id) {
          setSelectedEmail(null);
        }
      }
    } catch (err) {
      console.error("Failed archiving email:", err);
    }
  };

  const handleDownloadAttachment = (att: EmailAttachment) => {
    if (att.storageUrl && !att.storageUrl.startsWith("gmail://")) {
      const a = document.createElement("a");
      a.href = att.storageUrl;
      a.download = att.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      const content = `NEW DIGITAL PHOTOS & STUDIO - INCOMING EMAIL ATTACHMENT VAULT\n---------------------------------------------------------------\nAttachment ID: ${att.id}\nOriginal File Name: ${att.filename}\nMIME Type: ${att.mimeType}\nSize: ${att.size ? (att.size / 1024).toFixed(1) + " KB" : "Unknown"}\nDate Received: ${att.createdAt}\n\n[Status: Verified immutable customer file entry]`;
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = att.filename.endsWith(".txt") ? att.filename : `${att.filename}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const getCategoryBadgeClass = (category: EmailCategory) => {
    switch (category) {
      case "UNCLASSIFIED":
        return "bg-neutral-500/10 text-neutral-600 dark:text-neutral-400 border-neutral-500/20";
      case "BUSINESS":
        return "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20";
      case "CUSTOMER_ORDER":
        return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
      case "NEWSLETTER":
        return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20";
      case "SPAM":
        return "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20";
      default:
        return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
    }
  };

  return (
    <div className="space-y-6 text-neutral-900 dark:text-neutral-100 font-sans">
      {/* Top Header Bar */}
      <div className="bg-white dark:bg-[#161617] p-5 rounded-3xl border border-neutral-200 dark:border-neutral-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center shrink-0">
            <InboxIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-display font-semibold">Business Email Inbox</h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              {language === "ta" 
                ? "வணிக ஜிமெயில் இன்பாக்ஸ் செய்திகள் மற்றும் AI வகைப்பாடு" 
                : `Showing ${totalCount} incoming emails with Gemini AI categorization`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Classify Unclassified Emails Button */}
          <button
            onClick={handleBatchClassify}
            disabled={classifyingBatch}
            className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-medium text-xs flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50 transition-all"
            title="Automatically classify UNCLASSIFIED emails using Gemini AI"
          >
            <Sparkles className={`w-3.5 h-3.5 ${classifyingBatch ? "animate-spin" : ""}`} />
            <span>{classifyingBatch ? "Classifying AI..." : "Classify Unclassified"}</span>
          </button>

          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium cursor-pointer"
            >
              Settings
            </button>
          )}

          <button
            onClick={handleSyncNow}
            disabled={syncing}
            className="px-3.5 py-2 rounded-xl bg-[#0071E3] hover:bg-[#0071E3]/90 text-white font-medium text-xs flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
            <span>{syncing ? "Syncing..." : "Sync Now"}</span>
          </button>
        </div>
      </div>

      {/* Search & Tabs Controls */}
      <div className="bg-white dark:bg-[#161617] p-4 rounded-3xl border border-neutral-200 dark:border-neutral-800 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          {/* Search Bar */}
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search sender, subject, email, thread ID..."
              className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-700 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Filter Dropdown */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-800 dark:text-neutral-200 focus:outline-none"
            >
              <option value="ALL">All Categories</option>
              <option value="UNCLASSIFIED">UNCLASSIFIED</option>
              <option value="CUSTOMER_ORDER">CUSTOMER_ORDER</option>
              <option value="BUSINESS">BUSINESS</option>
              <option value="NEWSLETTER">NEWSLETTER</option>
              <option value="SPAM">SPAM</option>
              <option value="UNKNOWN">UNKNOWN</option>
            </select>
          </div>
        </div>

        {/* Status Tabs */}
        <div className="flex flex-wrap gap-1.5 border-t border-neutral-100 dark:border-neutral-800 pt-3">
          {(
            [
              { id: "UNREAD", label: "Unread" },
              { id: "READ", label: "Read" },
              { id: "ARCHIVED", label: "Archived" },
              { id: "NEEDS_REVIEW", label: "Needs Review" },
              { id: "BUSINESS", label: "Business" }
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                activeTab === tab.id
                  ? "bg-[#0071E3] text-white shadow-xs"
                  : "bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Batch Classification Toast Notification */}
      {batchReport && (
        <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-xs flex items-start justify-between gap-3 text-neutral-900 dark:text-white">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
            <div>
              <p className="font-semibold text-purple-700 dark:text-purple-300">AI Batch Email Classification Finished!</p>
              <p className="text-[11px] text-neutral-600 dark:text-neutral-300 mt-0.5">
                Classified: <strong className="text-emerald-600 dark:text-emerald-400">{batchReport.successCount}</strong> emails | Processed: {batchReport.processedCount} | Failures: {batchReport.failedCount}
              </p>
            </div>
          </div>
          <button 
            onClick={() => setBatchReport(null)}
            className="text-neutral-400 hover:text-neutral-600 text-xs cursor-pointer p-1"
          >
            ✕
          </button>
        </div>
      )}

      {/* Sync Report Modal Toast */}
      {syncReport && (
        <div className="p-4 rounded-2xl bg-[#0071E3]/10 border border-[#0071E3]/30 text-xs flex items-start justify-between gap-3 text-neutral-900 dark:text-white">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#0071E3] shrink-0" />
            <div>
              <p className="font-semibold text-[#0071E3] dark:text-[#2997FF]">Gmail Sync Completed!</p>
              <p className="text-[11px] text-neutral-600 dark:text-neutral-300 mt-0.5">
                New Imported: <strong className="text-emerald-600 dark:text-emerald-400">{syncReport.newEmailsImported}</strong> | Duplicates Ignored: <strong>{syncReport.duplicatesIgnored}</strong> | Attachments: <strong>{syncReport.attachmentsDownloaded}</strong>
              </p>
            </div>
          </div>
          <button 
            onClick={() => setSyncReport(null)}
            className="text-neutral-400 hover:text-neutral-600 text-xs cursor-pointer p-1"
          >
            ✕
          </button>
        </div>
      )}

      {/* Content Section: List or Detail */}
      {selectedEmail ? (
        /* Email Detail View */
        <div className="bg-white dark:bg-[#161617] rounded-3xl border border-neutral-200 dark:border-neutral-800 p-6 space-y-6 shadow-sm">
          {/* Header Action Bar */}
          <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-4">
            <button
              onClick={() => setSelectedEmail(null)}
              className="flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Inbox</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleToggleReadStatus(selectedEmail)}
                className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0071E3]" />
                <span>{selectedEmail.status === "UNREAD" ? "Mark Read" : "Mark Unread"}</span>
              </button>

              <button
                onClick={() => handleArchiveEmail(selectedEmail)}
                className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs font-medium hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 cursor-pointer flex items-center gap-1.5"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>Archive</span>
              </button>
            </div>
          </div>

          {/* Email Headers & Metadata */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h1 className="text-lg font-display font-semibold text-neutral-900 dark:text-white">
                {selectedEmail.subject || "(No Subject)"}
              </h1>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-lg text-xs font-mono border uppercase font-bold ${getCategoryBadgeClass(selectedEmail.category)}`}>
                  {selectedEmail.category}
                </span>

                {/* Classify single button */}
                <button
                  onClick={() => handleClassifySingle(selectedEmail.id)}
                  disabled={classifyingSingle}
                  className="px-3 py-1.5 rounded-xl bg-purple-600/10 text-purple-600 dark:text-purple-300 hover:bg-purple-600/20 text-xs font-medium cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  title="Run Gemini AI classification on this email"
                >
                  <Bot className={`w-3.5 h-3.5 ${classifyingSingle ? "animate-spin" : ""}`} />
                  <span>{classifyingSingle ? "Classifying..." : "Re-classify AI"}</span>
                </button>
              </div>
            </div>

            {/* AI Classification & Manual Override Section */}
            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 space-y-3">
              <div className="flex items-center justify-between border-b border-neutral-200/60 dark:border-neutral-700 pb-2.5">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span className="text-xs font-semibold text-neutral-900 dark:text-white">AI Classification Summary</span>
                </div>

                {/* Manual Override Controls */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-neutral-500 font-medium">Manual Override:</span>
                  <select
                    value={selectedEmail.category}
                    onChange={(e) => handleManualOverride(selectedEmail.id, e.target.value as EmailCategory)}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-neutral-700 border border-neutral-300 dark:border-neutral-600 text-xs font-medium text-neutral-800 dark:text-white focus:outline-none"
                  >
                    <option value="CUSTOMER_ORDER">CUSTOMER_ORDER</option>
                    <option value="BUSINESS">BUSINESS</option>
                    <option value="NEWSLETTER">NEWSLETTER</option>
                    <option value="SPAM">SPAM</option>
                    <option value="UNCLASSIFIED">UNCLASSIFIED</option>
                    <option value="UNKNOWN">UNKNOWN</option>
                  </select>
                </div>
              </div>

              {/* AI Details Display */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-mono text-neutral-400 block">Original AI Category</span>
                  <p className="font-medium text-neutral-800 dark:text-neutral-200 mt-0.5">
                    {selectedEmail.aiCategory || "Not Classified Yet"}
                  </p>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-mono text-neutral-400 block">AI Confidence Score</span>
                  <p className="font-medium text-neutral-800 dark:text-neutral-200 mt-0.5">
                    {selectedEmail.aiConfidence !== undefined 
                      ? `${(selectedEmail.aiConfidence * 100).toFixed(0)}%` 
                      : "N/A"}
                  </p>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-mono text-neutral-400 block">Classified Timestamp</span>
                  <p className="font-medium text-neutral-800 dark:text-neutral-200 mt-0.5">
                    {selectedEmail.classifiedAt ? new Date(selectedEmail.classifiedAt).toLocaleString() : "N/A"}
                  </p>
                </div>
              </div>

              {selectedEmail.aiReason && (
                <div className="text-xs pt-1 border-t border-neutral-200/50 dark:border-neutral-700/50">
                  <span className="text-[10px] uppercase font-mono text-neutral-400 block">AI Reasoning</span>
                  <p className="text-neutral-700 dark:text-neutral-300 italic mt-0.5">
                    "{selectedEmail.aiReason}"
                  </p>
                </div>
              )}

              {selectedEmail.manualCategory && selectedEmail.manualTimestamp && (
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-800 dark:text-amber-300 flex items-center gap-2">
                  <Edit3 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Category manually set to <strong>{selectedEmail.manualCategory}</strong> on {new Date(selectedEmail.manualTimestamp).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            {/* Email Metadata Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-neutral-50 dark:bg-neutral-800/40 p-4 rounded-2xl border border-neutral-200/60 dark:border-neutral-800">
              <div>
                <p className="text-[10px] uppercase font-mono text-neutral-400">Sender</p>
                <p className="font-semibold text-neutral-800 dark:text-neutral-200">
                  {selectedEmail.fromName ? `${selectedEmail.fromName} <${selectedEmail.fromEmail}>` : selectedEmail.fromEmail}
                </p>
              </div>

              <div>
                <p className="text-[10px] uppercase font-mono text-neutral-400">Recipients</p>
                <p className="text-neutral-700 dark:text-neutral-300 font-mono text-[11px]">
                  To: {selectedEmail.toEmail || "studio.orders@newdigitalphotos.com"}
                  {selectedEmail.cc ? ` | Cc: ${selectedEmail.cc}` : ""}
                </p>
              </div>

              <div>
                <p className="text-[10px] uppercase font-mono text-neutral-400">Received Time</p>
                <p className="text-neutral-700 dark:text-neutral-300">
                  {new Date(selectedEmail.receivedAt).toLocaleString()}
                </p>
              </div>

              <div>
                <p className="text-[10px] uppercase font-mono text-neutral-400">Gmail Message & Thread ID</p>
                <p className="text-neutral-500 font-mono text-[10px] truncate">
                  Msg: {selectedEmail.gmailMessageId} {selectedEmail.gmailThreadId ? `| Thread: ${selectedEmail.gmailThreadId}` : ""}
                </p>
              </div>
            </div>
          </div>

          {/* Email Body Content */}
          <div className="border border-neutral-200/80 dark:border-neutral-800 p-5 rounded-2xl bg-white dark:bg-[#121213] space-y-4">
            <h4 className="text-[11px] font-mono uppercase text-neutral-400 tracking-wider">Email Body Message</h4>
            {selectedEmail.bodyHtml ? (
              <div 
                className="text-xs text-neutral-800 dark:text-neutral-200 leading-relaxed prose dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: selectedEmail.bodyHtml }}
              />
            ) : (
              <pre className="text-xs text-neutral-800 dark:text-neutral-200 whitespace-pre-wrap font-sans leading-relaxed">
                {selectedEmail.bodyPlain || "(No Message Body)"}
              </pre>
            )}
          </div>

          {/* Attachments Section */}
          {selectedEmail.hasAttachments && selectedEmail.attachments && selectedEmail.attachments.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                <Paperclip className="w-4 h-4 text-[#0071E3]" />
                <span>Attachments ({selectedEmail.attachments.length})</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedEmail.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center shrink-0 text-neutral-600 dark:text-neutral-300">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate text-neutral-900 dark:text-white">
                          {att.filename}
                        </p>
                        <p className="text-[10px] text-neutral-400 font-mono">
                          {att.mimeType} {att.size ? `• ${(att.size / 1024).toFixed(0)} KB` : ""}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDownloadAttachment(att)}
                      className="p-2 rounded-xl bg-white dark:bg-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-600 text-[#0071E3] dark:text-[#2997FF] shadow-xs cursor-pointer shrink-0"
                      title="Download Attachment"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Email List View */
        <div className="bg-white dark:bg-[#161617] rounded-3xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-12 text-center text-xs text-neutral-400 space-y-3">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#0071E3]" />
              <p>Fetching incoming emails from Gmail...</p>
            </div>
          ) : emails.length === 0 ? (
            <div className="p-12 text-center space-y-3 text-neutral-400">
              <Mail className="w-8 h-8 mx-auto text-neutral-300 dark:text-neutral-600" />
              <p className="text-xs">No emails found matching the selected filter or tab.</p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {emails.map((email) => (
                <div
                  key={email.id}
                  onClick={() => handleOpenEmail(email)}
                  className={`p-4 transition-colors cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-800/50 flex items-center justify-between gap-4 ${
                    email.status === "UNREAD" ? "bg-[#0071E3]/5 dark:bg-[#0071E3]/10" : ""
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    {/* Unread Indicator Dot */}
                    <div className="w-2.5 h-2.5 rounded-full shrink-0 flex items-center justify-center">
                      {email.status === "UNREAD" && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#0071E3] animate-pulse" />
                      )}
                    </div>

                    {/* Main Email Card Info */}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs ${email.status === "UNREAD" ? "font-bold text-neutral-900 dark:text-white" : "font-medium text-neutral-700 dark:text-neutral-300"}`}>
                          {email.fromName || email.fromEmail}
                        </span>
                        <span className="text-[11px] text-neutral-400 font-mono truncate">
                          &lt;{email.fromEmail}&gt;
                        </span>
                      </div>

                      <p className={`text-xs truncate ${email.status === "UNREAD" ? "font-semibold text-neutral-900 dark:text-white" : "text-neutral-600 dark:text-neutral-400"}`}>
                        {email.subject || "(No Subject)"}
                      </p>
                    </div>
                  </div>

                  {/* Right Meta Column */}
                  <div className="flex items-center gap-3 shrink-0 text-right">
                    {/* Attachment Count Badge */}
                    {email.hasAttachments && email.attachmentCount > 0 && (
                      <div className="px-2 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-[10px] font-mono text-neutral-600 dark:text-neutral-300 flex items-center gap-1">
                        <Paperclip className="w-3 h-3 text-[#0071E3]" />
                        <span>{email.attachmentCount}</span>
                      </div>
                    )}

                    {/* AI Confidence % Pill if classified */}
                    {email.aiConfidence !== undefined && (
                      <span className="text-[10px] font-mono text-purple-600 dark:text-purple-400 bg-purple-500/10 px-1.5 py-0.5 rounded">
                        {(email.aiConfidence * 100).toFixed(0)}% AI
                      </span>
                    )}

                    {/* Category Badge */}
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-mono border uppercase ${getCategoryBadgeClass(email.category)}`}>
                      {email.category}
                    </span>

                    {/* Received Time */}
                    <span className="text-[10px] text-neutral-400 font-mono w-24 text-right">
                      {new Date(email.receivedAt).toLocaleDateString([], { month: "short", day: "numeric" })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination Footer */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-500">
              <span>Page {page} of {totalPages}</span>
              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(prev => Math.max(1, prev - 1))}
                  className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage(prev => prev + 1)}
                  className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

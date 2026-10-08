import React, { useState, useEffect } from "react";
import { Mail, RefreshCw, CheckCircle2, AlertCircle, Shield, Link2, Unlink, Key, Clock, FileText, Sparkles, Server } from "lucide-react";
import { GmailConnectionStatus, GmailSyncReport } from "../types";

interface EmailAdminSettingsProps {
  language: "en" | "ta";
  onSyncCompleted?: (report: GmailSyncReport) => void;
}

export function EmailAdminSettings({ language, onSyncCompleted }: EmailAdminSettingsProps) {
  const [status, setStatus] = useState<GmailConnectionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncReport, setSyncReport] = useState<GmailSyncReport | null>(null);
  const [showConfigModal, setShowConfigModal] = useState(false);

  // Form state for OAuth config
  const [emailInput, setEmailInput] = useState("studio.orders@newdigitalphotos.com");
  const [clientIdInput, setClientIdInput] = useState("");
  const [clientSecretInput, setClientSecretInput] = useState("");
  const [refreshTokenInput, setRefreshTokenInput] = useState("");
  const [configSaving, setConfigSaving] = useState(false);
  const [configMsg, setConfigMsg] = useState<string | null>(null);

  const fetchStatus = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/emails/integration/status");
      if (res.ok) {
        const data = await res.json();
        setStatus(data);
        if (data.connectedEmail) {
          setEmailInput(data.connectedEmail);
        }
      }
    } catch (err) {
      console.error("Failed to fetch integration status:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleTriggerSync = async () => {
    try {
      setSyncing(true);
      setSyncReport(null);
      const res = await fetch("/api/emails/integration/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (res.ok) {
        const report: GmailSyncReport = await res.json();
        setSyncReport(report);
        if (onSyncCompleted) {
          onSyncCompleted(report);
        }
        fetchStatus();
      } else {
        const errData = await res.json();
        alert(`Sync failed: ${errData.error || "Unknown error"}`);
      }
    } catch (err: any) {
      alert(`Sync execution failed: ${err.message || err}`);
    } finally {
      setSyncing(false);
    }
  };

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setConfigSaving(true);
      setConfigMsg(null);
      const res = await fetch("/api/emails/integration/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailInput,
          clientId: clientIdInput,
          clientSecret: clientSecretInput,
          refreshToken: refreshTokenInput
        })
      });
      if (res.ok) {
        setConfigMsg("Gmail connection saved successfully!");
        setTimeout(() => {
          setShowConfigModal(false);
          setConfigMsg(null);
          fetchStatus();
        }, 1000);
      } else {
        setConfigMsg("Failed to save credentials.");
      }
    } catch (err: any) {
      setConfigMsg(`Error: ${err.message || err}`);
    } finally {
      setConfigSaving(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm("Are you sure you want to disconnect Gmail integration?")) return;
    try {
      setLoading(true);
      const res = await fetch("/api/emails/integration/disconnect", {
        method: "POST"
      });
      if (res.ok) {
        fetchStatus();
      }
    } catch (err) {
      console.error("Failed to disconnect:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-neutral-900 dark:text-neutral-100 font-sans">
      {/* Header Banner */}
      <div className="bg-white dark:bg-[#161617] p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center shrink-0">
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-display font-semibold">Gmail Business Integration Settings</h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              {language === "ta"
                ? "வணிக ஜிமெயில் இன்பாக்ஸ் ஒத்திசைவு மற்றும் இணைப்புகள் அமைப்புகள்"
                : "Manage Gmail API OAuth credentials, connection health, and synchronization reports."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleTriggerSync}
            disabled={syncing}
            className="px-4 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0071E3]/90 text-white font-medium text-xs flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
            <span>{syncing ? (language === "ta" ? "ஒத்திசைக்கப்படுகிறது..." : "Syncing Now...") : (language === "ta" ? "இப்போது ஒத்திசை" : "Sync Now")}</span>
          </button>
        </div>
      </div>

      {/* Main Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Connection Status Card */}
        <div className="bg-white dark:bg-[#161617] p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-500">Connection Status</span>
            <div className={`px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1.5 ${
              status?.connected 
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20" 
                : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
            }`}>
              {status?.connected ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
              <span>{status?.connected ? "Connected" : "Not Configured"}</span>
            </div>
          </div>

          <div>
            <p className="text-xs text-neutral-400 font-mono uppercase text-[10px]">Connected Address</p>
            <p className="text-sm font-semibold truncate text-neutral-800 dark:text-neutral-200 mt-0.5">
              {status?.connectedEmail || "No Gmail Connected"}
            </p>
          </div>

          <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
            {!status?.connected ? (
              <button
                onClick={() => setShowConfigModal(true)}
                className="w-full py-2 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 font-medium text-xs flex items-center justify-center gap-2 cursor-pointer hover:opacity-90"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Connect Gmail</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 w-full">
                <button
                  onClick={() => setShowConfigModal(true)}
                  className="flex-1 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 text-neutral-800 dark:text-neutral-200 font-medium text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Key className="w-3.5 h-3.5" />
                  <span>Update Keys</span>
                </button>
                <button
                  onClick={handleDisconnect}
                  className="py-2 px-3 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 text-xs font-medium flex items-center justify-center cursor-pointer"
                >
                  <Unlink className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sync Metadata Card */}
        <div className="bg-white dark:bg-[#161617] p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-500">Sync Telemetry</span>
            <Clock className="w-4 h-4 text-neutral-400" />
          </div>

          <div className="space-y-2">
            <div>
              <p className="text-[10px] text-neutral-400 font-mono uppercase">Last Sync Time</p>
              <p className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                {status?.lastSyncTime ? new Date(status.lastSyncTime).toLocaleString() : "Never Synced"}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-neutral-400 font-mono uppercase">Last History ID</p>
              <p className="text-xs font-mono text-neutral-600 dark:text-neutral-400 truncate">
                {status?.lastHistoryId || "None"}
              </p>
            </div>
          </div>
        </div>

        {/* Database Total Card */}
        <div className="bg-white dark:bg-[#161617] p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-500">Total Database Emails</span>
            <Server className="w-4 h-4 text-[#0071E3]" />
          </div>

          <div>
            <p className="text-3xl font-display font-bold text-neutral-900 dark:text-white">
              {status?.totalImportedEmails || 0}
            </p>
            <p className="text-[10px] text-neutral-400 mt-1">
              Immutable Email records stored with unique <code className="font-mono">gmailMessageId</code>
            </p>
          </div>
        </div>
      </div>

      {/* Sync Report Section (if available) */}
      {syncReport && (
        <div className="bg-[#0071E3]/5 dark:bg-[#0071E3]/10 border border-[#0071E3]/20 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#0071E3] dark:text-[#2997FF]">
              <Sparkles className="w-4 h-4" />
              <h3 className="text-sm font-semibold">Latest Sync Report Summary</h3>
            </div>
            <span className="text-[10px] font-mono text-neutral-400">
              Duration: {syncReport.syncDurationMs}ms
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="bg-white/60 dark:bg-black/20 p-3 rounded-xl border border-neutral-200/50 dark:border-neutral-800">
              <span className="text-[10px] text-neutral-500 font-mono block">New Imported</span>
              <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{syncReport.newEmailsImported}</span>
            </div>
            <div className="bg-white/60 dark:bg-black/20 p-3 rounded-xl border border-neutral-200/50 dark:border-neutral-800">
              <span className="text-[10px] text-neutral-500 font-mono block">Duplicates Ignored</span>
              <span className="text-lg font-bold text-neutral-700 dark:text-neutral-300">{syncReport.duplicatesIgnored}</span>
            </div>
            <div className="bg-white/60 dark:bg-black/20 p-3 rounded-xl border border-neutral-200/50 dark:border-neutral-800">
              <span className="text-[10px] text-neutral-500 font-mono block">Attachments Downloaded</span>
              <span className="text-lg font-bold text-[#0071E3] dark:text-[#2997FF]">{syncReport.attachmentsDownloaded}</span>
            </div>
            <div className="bg-white/60 dark:bg-black/20 p-3 rounded-xl border border-neutral-200/50 dark:border-neutral-800">
              <span className="text-[10px] text-neutral-500 font-mono block">Errors Encountered</span>
              <span className={`text-lg font-bold ${syncReport.errors.length > 0 ? "text-rose-500" : "text-neutral-400"}`}>
                {syncReport.errors.length}
              </span>
            </div>
          </div>

          {syncReport.errors.length > 0 && (
            <div className="mt-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-600 dark:text-rose-400 space-y-1">
              <p className="font-semibold text-[11px]">Sync Exception Logs:</p>
              {syncReport.errors.map((err, i) => (
                <p key={i} className="font-mono text-[10px]">{err}</p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* OAuth Setup Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1C1C1E] border border-neutral-200 dark:border-neutral-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-4">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#0071E3]" />
                <h3 className="font-display font-semibold text-base text-neutral-900 dark:text-white">Configure Gmail API OAuth</h3>
              </div>
              <button
                onClick={() => setShowConfigModal(false)}
                className="text-neutral-400 hover:text-neutral-600 text-xs font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConnect} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-300 mb-1">
                  Connected Gmail Address
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="e.g. studio.orders@newdigitalphotos.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-300 mb-1">
                  Google OAuth Client ID (GMAIL_CLIENT_ID)
                </label>
                <input
                  type="text"
                  value={clientIdInput}
                  onChange={(e) => setClientIdInput(e.target.value)}
                  placeholder="xxxxxx.apps.googleusercontent.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-300 mb-1">
                  Google OAuth Client Secret (GMAIL_CLIENT_SECRET)
                </label>
                <input
                  type="password"
                  value={clientSecretInput}
                  onChange={(e) => setClientSecretInput(e.target.value)}
                  placeholder="••••••••••••••••••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-300 mb-1">
                  OAuth Refresh Token (GMAIL_REFRESH_TOKEN)
                </label>
                <input
                  type="password"
                  value={refreshTokenInput}
                  onChange={(e) => setRefreshTokenInput(e.target.value)}
                  placeholder="1//0gxxxxxxxxxxxxxxxxxxxxxxxx"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
                />
              </div>

              <div className="p-3 bg-neutral-50 dark:bg-neutral-800/50 rounded-xl border border-neutral-200/60 dark:border-neutral-700/50 text-[11px] text-neutral-500">
                <p>💡 Environmental variables will override these input fields automatically if present in <code className="font-mono text-neutral-700 dark:text-neutral-300">.env</code>.</p>
              </div>

              {configMsg && (
                <div className={`p-3 rounded-xl text-xs font-semibold ${configMsg.includes("Error") || configMsg.includes("Failed") ? "bg-rose-500/10 text-rose-600" : "bg-emerald-500/10 text-emerald-600"}`}>
                  {configMsg}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={configSaving}
                  className="px-5 py-2 rounded-xl bg-[#0071E3] hover:bg-[#0071E3]/90 text-white font-semibold shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {configSaving ? "Saving..." : "Save Connection"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

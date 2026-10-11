import React, { useState, useEffect } from "react";
import {
  Mail,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Link2,
  Unlink,
  Clock,
  Server,
  Sparkles,
  ShieldAlert
} from "lucide-react";
import { GmailConnectionStatus, GmailSyncReport } from "../types";

interface EmailAdminSettingsProps {
  language: "en" | "ta";
  onSyncCompleted?: (report: GmailSyncReport) => void;
}

function getCsrfTokenFromCookie(): string {
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : "";
}

async function getCsrfHeader(): Promise<Record<string, string>> {
  let token = getCsrfTokenFromCookie();
  if (!token) {
    try {
      const res = await fetch("/api/auth/csrf");
      if (res.ok) {
        const data = await res.json();
        token = data.csrfToken;
      }
    } catch (e) {}
  }
  return token ? { "x-csrf-token": token } : {};
}

export function EmailAdminSettings({ language, onSyncCompleted }: EmailAdminSettingsProps) {
  const [status, setStatus] = useState<GmailConnectionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncReport, setSyncReport] = useState<GmailSyncReport | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchStatus = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/emails/integration/status");
      if (res.ok) {
        const data = await res.json();
        setStatus(data);
      }
    } catch (err) {
      console.error("Failed to fetch integration status:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();

    // Check URL parameters for redirect feedback
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("connected") === "true") {
        const mailbox = params.get("mailbox") || "";
        setNotice({
          type: "success",
          message: language === "ta"
            ? `வணிக ஜிமெயில் இன்பாக்ஸ் வெற்றிகரமாக இணைக்கப்பட்டது: ${mailbox}`
            : `Studio Gmail inbox successfully connected: ${mailbox}`
        });
        const newUrl = window.location.pathname;
        window.history.replaceState({}, "", newUrl);
      } else if (params.get("error")) {
        const errParam = params.get("error") || "";
        setNotice({
          type: "error",
          message: language === "ta"
            ? `ஜிமெயில் அங்கீகாரப் பிழை: ${errParam}`
            : `Gmail authorization error: ${errParam}`
        });
        const newUrl = window.location.pathname;
        window.history.replaceState({}, "", newUrl);
      }
    }
  }, [language]);

  const handleInitiateOAuth = async () => {
    try {
      setActionLoading("connect");
      setNotice(null);
      const res = await fetch("/api/emails/integration/connect?format=json");
      if (res.ok) {
        const data = await res.json();
        if (data.url) {
          window.location.href = data.url;
          return;
        }
      }
      window.location.href = "/api/emails/integration/connect";
    } catch (err: any) {
      setNotice({
        type: "error",
        message: language === "ta"
          ? `இணைப்பைத் தொடங்க முடியவில்லை: ${err.message || err}`
          : `Failed to initiate Gmail connection: ${err.message || err}`
      });
      setActionLoading(null);
    }
  };

  const handleReconnect = async () => {
    try {
      setActionLoading("reconnect");
      setNotice(null);
      const csrfHeaders = await getCsrfHeader();
      const res = await fetch("/api/emails/integration/reconnect?format=json", {
        method: "POST",
        headers: {
          ...csrfHeaders,
          "Content-Type": "application/json"
        }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.url) {
          window.location.href = data.url;
          return;
        }
      }
      window.location.href = "/api/emails/integration/connect";
    } catch (err: any) {
      setNotice({
        type: "error",
        message: language === "ta"
          ? `மீண்டும் இணைக்க முடியவில்லை: ${err.message || err}`
          : `Failed to reconnect Gmail: ${err.message || err}`
      });
      setActionLoading(null);
    }
  };

  const handleDisconnect = async () => {
    const confirmPrompt = language === "ta"
      ? "ஜிமெயில் இணைப்பைத் துண்டிக்க நிச்சயமாக விரும்புகிறீர்களா? சேமிக்கப்பட்ட அங்கீகாரச் சான்றுகள் அழிக்கப்படும்."
      : "Are you sure you want to disconnect the business Gmail inbox? Stored refresh credentials will be cleanly revoked.";

    if (!confirm(confirmPrompt)) return;

    try {
      setActionLoading("disconnect");
      setNotice(null);
      const csrfHeaders = await getCsrfHeader();
      const res = await fetch("/api/emails/integration/disconnect", {
        method: "POST",
        headers: {
          ...csrfHeaders,
          "Content-Type": "application/json"
        }
      });

      if (res.ok) {
        setNotice({
          type: "success",
          message: language === "ta"
            ? "ஜிமெயில் இணைப்பு வெற்றிகரமாக துண்டிக்கப்பட்டது."
            : "Gmail inbox disconnected successfully."
        });
        await fetchStatus();
      } else {
        const errData = await res.json();
        setNotice({
          type: "error",
          message: language === "ta"
            ? `துண்டிக்க முடியவில்லை: ${errData.error || "தெரியாத பிழை"}`
            : `Disconnect failed: ${errData.error || "Unknown error"}`
        });
      }
    } catch (err: any) {
      setNotice({
        type: "error",
        message: `Failed: ${err.message || err}`
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleTriggerSync = async () => {
    try {
      setSyncing(true);
      setSyncReport(null);
      setNotice(null);
      const csrfHeaders = await getCsrfHeader();
      const res = await fetch("/api/emails/integration/sync", {
        method: "POST",
        headers: {
          ...csrfHeaders,
          "Content-Type": "application/json"
        }
      });
      if (res.ok) {
        const report: GmailSyncReport = await res.json();
        setSyncReport(report);
        if (onSyncCompleted) {
          onSyncCompleted(report);
        }
        await fetchStatus();
      } else {
        const errData = await res.json();
        setNotice({
          type: "error",
          message: `Sync failed: ${errData.error || "Unknown error"}`
        });
      }
    } catch (err: any) {
      setNotice({
        type: "error",
        message: `Sync execution failed: ${err.message || err}`
      });
    } finally {
      setSyncing(false);
    }
  };

  const isConnected = status?.connected || status?.status === "CONNECTED";
  const needsReauth = status?.status === "NEEDS_REAUTH";
  const isError = status?.status === "ERROR";

  const getStatusBadge = () => {
    if (isConnected) {
      return {
        bg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20",
        icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />,
        text: language === "ta" ? "இணைக்கப்பட்டது" : "Connected"
      };
    }
    if (needsReauth) {
      return {
        bg: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20",
        icon: <AlertCircle className="w-3.5 h-3.5 text-amber-500" />,
        text: language === "ta" ? "மீண்டும் அங்கீகரிக்க வேண்டும்" : "Needs Re-authorization"
      };
    }
    if (isError) {
      return {
        bg: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20",
        icon: <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />,
        text: language === "ta" ? "இணைப்புப் பிழை" : "Connection Error"
      };
    }
    return {
      bg: "bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700",
      icon: <AlertCircle className="w-3.5 h-3.5 text-neutral-400" />,
      text: language === "ta" ? "இணைக்கப்படவில்லை" : "Disconnected"
    };
  };

  const badge = getStatusBadge();

  return (
    <div className="space-y-6 text-neutral-900 dark:text-neutral-100 font-sans">
      {/* Header Banner */}
      <div className="bg-white dark:bg-[#161617] p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center shrink-0">
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-display font-semibold">
              {language === "ta" ? "வணிக ஜிமெயில் இணைப்பு அமைப்புகள்" : "Gmail Business Integration Settings"}
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              {language === "ta"
                ? "ஸ்டுடியோ மின்னஞ்சல் இன்பாக்ஸ், AI வகைப்பாடு மற்றும் வரைவு ஆர்டர்களை நிர்வகிக்கவும்."
                : "Manage Gmail OAuth authorization, encrypted refresh tokens, and automated inbox synchronization."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleTriggerSync}
            disabled={syncing || !isConnected}
            className="px-4 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#0071E3]/90 text-white font-medium text-xs flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
            <span>
              {syncing
                ? (language === "ta" ? "ஒத்திசைக்கப்படுகிறது..." : "Syncing Now...")
                : (language === "ta" ? "இப்போது ஒத்திசை" : "Sync Now")}
            </span>
          </button>
        </div>
      </div>

      {/* Notice Banner */}
      {notice && (
        <div className={`p-4 rounded-2xl text-xs flex items-center gap-3 ${
          notice.type === "success"
            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20"
            : "bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20"
        }`}>
          {notice.type === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" /> : <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />}
          <span className="flex-1 font-medium">{notice.message}</span>
          <button onClick={() => setNotice(null)} className="text-xs opacity-60 hover:opacity-100 cursor-pointer">✕</button>
        </div>
      )}

      {/* Main Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Connection Status Card */}
        <div className="bg-white dark:bg-[#161617] p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-500">
              {language === "ta" ? "இணைப்பு நிலை" : "Connection Status"}
            </span>
            <div className={`px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1.5 ${badge.bg}`}>
              {badge.icon}
              <span>{badge.text}</span>
            </div>
          </div>

          <div>
            <p className="text-[10px] text-neutral-400 font-mono uppercase">
              {language === "ta" ? "இணைக்கப்பட்ட ஜிமெயில் முகவரி" : "Connected Mailbox Address"}
            </p>
            <p className="text-sm font-semibold truncate text-neutral-800 dark:text-neutral-200 mt-0.5">
              {status?.mailboxEmail || status?.connectedEmail || (language === "ta" ? "ஜிமெயில் இணைக்கப்படவில்லை" : "No Gmail Connected")}
            </p>
          </div>

          <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
            {isConnected ? (
              <p>
                {language === "ta"
                  ? "ஸ்டுடியோ மின்னஞ்சல் இன்பாக்ஸ் பாதுகாப்பாக இணைக்கப்பட்டுள்ளது. புதிய ஆர்டர்கள் தானாகவே கண்காணிக்கப்படுகின்றன."
                  : "The studio business inbox is securely linked with AES-256 encrypted refresh tokens. Incoming enquiries are ingested automatically."}
              </p>
            ) : needsReauth ? (
              <p className="text-amber-600 dark:text-amber-400">
                {language === "ta"
                  ? "கூகிள் அங்கீகாரம் காலாவதியானது. ஒத்திசைவை மீட்டெடுக்க மீண்டும் இணைக்கவும்."
                  : "Google OAuth credentials have expired or require re-consent. Please reconnect."}
              </p>
            ) : (
              <p>
                {language === "ta"
                  ? "ஜிமெயில் இணைக்கப்படவில்லை. புதிய வாடிக்கையாளர் மின்னஞ்சல்களைப் பெற 'Connect Gmail' கிளிக் செய்யவும்."
                  : "No Gmail inbox is currently linked. Click 'Connect Gmail' to grant least-privileged readonly access to studio order emails."}
              </p>
            )}
          </div>

          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
            {!isConnected ? (
              <button
                onClick={handleInitiateOAuth}
                disabled={actionLoading === "connect"}
                className="w-full py-2.5 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 font-medium text-xs flex items-center justify-center gap-2 cursor-pointer hover:opacity-90 disabled:opacity-50 transition-all shadow-sm"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>
                  {actionLoading === "connect"
                    ? (language === "ta" ? "இணைக்கப்படுகிறது..." : "Connecting...")
                    : (language === "ta" ? "ஜிமெயில் இணைக்கவும்" : "Connect Gmail")}
                </span>
              </button>
            ) : (
              <div className="flex items-center gap-2 w-full">
                <button
                  onClick={handleReconnect}
                  disabled={actionLoading === "reconnect"}
                  className="flex-1 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-medium text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${actionLoading === "reconnect" ? "animate-spin" : ""}`} />
                  <span>{language === "ta" ? "மீண்டும் இணை" : "Reconnect"}</span>
                </button>
                <button
                  onClick={handleDisconnect}
                  disabled={actionLoading === "disconnect"}
                  className="py-2 px-3 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 text-xs font-medium flex items-center justify-center cursor-pointer disabled:opacity-50 transition-all"
                  title={language === "ta" ? "இணைப்பைத் துண்டி" : "Disconnect"}
                >
                  <Unlink className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sync Telemetry Card */}
        <div className="bg-white dark:bg-[#161617] p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-500">
              {language === "ta" ? "ஒத்திசைவு விவரங்கள்" : "Sync Telemetry"}
            </span>
            <Clock className="w-4 h-4 text-neutral-400" />
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-[10px] text-neutral-400 font-mono uppercase">
                {language === "ta" ? "கடைசி ஒத்திசைவு நேரம்" : "Last Sync Time"}
              </p>
              <p className="text-xs font-medium text-neutral-800 dark:text-neutral-200 mt-0.5">
                {status?.lastSyncAt || status?.lastSyncTime
                  ? new Date(status.lastSyncAt || status.lastSyncTime!).toLocaleString()
                  : (language === "ta" ? "இதுவரை ஒத்திசைக்கப்படவில்லை" : "Never Synced")}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-neutral-400 font-mono uppercase">
                {language === "ta" ? "கடைசி வரலாறு ஐடி" : "Last History ID"}
              </p>
              <p className="text-xs font-mono text-neutral-600 dark:text-neutral-400 truncate mt-0.5">
                {status?.lastHistoryId || (language === "ta" ? "இல்லை" : "None")}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-neutral-400 font-mono uppercase">
                {language === "ta" ? "பாதுகாப்பு வரம்பு" : "Access Scope"}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5 text-xs text-neutral-600 dark:text-neutral-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="font-mono text-[10px]">gmail.readonly (Least Privileged)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Database Total Card */}
        <div className="bg-white dark:bg-[#161617] p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-500">
              {language === "ta" ? "மொத்த மின்னஞ்சல்கள்" : "Total Database Emails"}
            </span>
            <Server className="w-4 h-4 text-[#0071E3]" />
          </div>

          <div>
            <p className="text-3xl font-display font-bold text-neutral-900 dark:text-white">
              {status?.totalImportedEmails || 0}
            </p>
            <p className="text-[10px] text-neutral-400 mt-1">
              {language === "ta"
                ? "தனித்துவமான gmailMessageId கொண்டு நகல் இல்லாமல் சேமிக்கப்படும்."
                : "Immutable records stored with unique gmailMessageId deduplication."}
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
              <h3 className="text-sm font-semibold">
                {language === "ta" ? "கடைசி ஒத்திசைவு அறிக்கை" : "Latest Sync Report Summary"}
              </h3>
            </div>
            <span className="text-[10px] font-mono text-neutral-400">
              {language === "ta" ? "நேரம்" : "Duration"}: {syncReport.syncDurationMs}ms
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="bg-white/60 dark:bg-black/20 p-3 rounded-xl border border-neutral-200/50 dark:border-neutral-800">
              <span className="text-[10px] text-neutral-500 font-mono block">
                {language === "ta" ? "புதியவை" : "New Imported"}
              </span>
              <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                {syncReport.newEmailsImported}
              </span>
            </div>
            <div className="bg-white/60 dark:bg-black/20 p-3 rounded-xl border border-neutral-200/50 dark:border-neutral-800">
              <span className="text-[10px] text-neutral-500 font-mono block">
                {language === "ta" ? "நகல்கள் தவிர்க்கப்பட்டன" : "Duplicates Ignored"}
              </span>
              <span className="text-lg font-bold text-neutral-700 dark:text-neutral-300">
                {syncReport.duplicatesIgnored}
              </span>
            </div>
            <div className="bg-white/60 dark:bg-black/20 p-3 rounded-xl border border-neutral-200/50 dark:border-neutral-800">
              <span className="text-[10px] text-neutral-500 font-mono block">
                {language === "ta" ? "இணைப்புகள் பதிவிறக்கம்" : "Attachments Downloaded"}
              </span>
              <span className="text-lg font-bold text-[#0071E3] dark:text-[#2997FF]">
                {syncReport.attachmentsDownloaded}
              </span>
            </div>
            <div className="bg-white/60 dark:bg-black/20 p-3 rounded-xl border border-neutral-200/50 dark:border-neutral-800">
              <span className="text-[10px] text-neutral-500 font-mono block">
                {language === "ta" ? "பிழைகள்" : "Errors Encountered"}
              </span>
              <span className={`text-lg font-bold ${syncReport.errors.length > 0 ? "text-rose-500" : "text-neutral-400"}`}>
                {syncReport.errors.length}
              </span>
            </div>
          </div>

          {syncReport.errors.length > 0 && (
            <div className="mt-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-600 dark:text-rose-400 space-y-1">
              <p className="font-semibold text-[11px]">
                {language === "ta" ? "பிழை பதிவுகள்:" : "Sync Exception Logs:"}
              </p>
              {syncReport.errors.map((err, i) => (
                <p key={i} className="font-mono text-[10px]">{err}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

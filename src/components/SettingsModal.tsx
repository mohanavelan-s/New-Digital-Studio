import { useState, FormEvent, useEffect } from "react";
import { User, Phone, Lock, X, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { UserProfile, COUNTRY_CODES, splitPhone } from "../types";

interface SettingsModalProps {
  currentUser: UserProfile;
  onUpdate: (updatedUser: UserProfile) => void;
  onClose: () => void;
  language: "en" | "ta";
}

export default function SettingsModal({ currentUser, onUpdate, onClose, language }: SettingsModalProps) {
  const [name, setName] = useState(currentUser.name);
  
  const parsedPhone = splitPhone(currentUser.phone || "");
  const [countryCode, setCountryCode] = useState(parsedPhone.code);
  const [localNumber, setLocalNumber] = useState(parsedPhone.number);
  
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Multilingual helper keys
  const langKey = (en: string, ta: string) => (language === "ta" ? ta : en);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!name.trim()) {
      setErrorMsg(langKey("Name cannot be empty.", "பெயர் காலியாக இருக்கக்கூடாது."));
      return;
    }

    if (!localNumber.trim() || localNumber.trim().length < 6) {
      setErrorMsg(langKey("Please enter a valid phone number.", "சரியான தொலைபேசி எண்ணை உள்ளிடவும்."));
      return;
    }

    if (password) {
      if (password.length < 6) {
        setErrorMsg(langKey("Password must be at least 6 characters.", "கடவுச்சொல் குறைந்தது 6 எழுத்துக்களாக இருக்க வேண்டும்."));
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg(langKey("Passwords do not match.", "கடவுச்சொற்கள் பொருந்தவில்லை."));
        return;
      }
    }

    setLoading(true);

    try {
      const combinedPhone = `${countryCode} ${localNumber.trim()}`;
      const payload: any = {
        id: currentUser.id,
        name: name.trim(),
        phone: combinedPhone,
      };

      if (password.trim() !== "") {
        payload.password = password;
      }

      const response = await fetch("/api/auth/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to update profile details");
      }

      onUpdate(data.user);
      setSuccessMsg(langKey("Your profile has been updated successfully!", "உங்கள் சுயவிவரம் வெற்றிகரமாக மாற்றப்பட்டது!"));
      setPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setErrorMsg(err.message || langKey("An error occurred. Please try again.", "ஒரு பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-[#161617] p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-neutral-800 shadow-2xl max-w-md w-full relative transition-colors max-h-[90vh] overflow-y-auto scrollbar-none">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="mb-6">
          <h2 className="text-xl font-display font-medium text-neutral-900 dark:text-white">
            {langKey("Account Settings", "சுயவிவர அமைப்புகள்")}
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-401 mt-1">
            {langKey("Manage your personal details and secure password code credentials.", "உங்கள் தனிப்பட்ட விவரங்கள் மற்றும் பாதுகாப்பான கடவுச்சொல்லை நிர்வகிக்கவும்.")}
          </p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 dark:bg-red-950/10 border border-red-150 dark:border-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-xl text-xs flex items-center gap-2 mb-4">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="bg-emerald-50 dark:bg-emerald-950/10 border border-emerald-150 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 p-3 rounded-xl text-xs flex items-center gap-2 mb-4">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Email Address (Disabled) */}
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase tracking-wider text-neutral-400 dark:text-neutral-500 block font-medium">
              {langKey("Email Address (Primary/Read-only)", "மின்னஞ்சல் முகவரி")}
            </label>
            <input
              type="text"
              disabled
              value={currentUser.email}
              className="w-full bg-neutral-100 dark:bg-[#1f1f21] border border-gray-200/50 dark:border-neutral-800/50 rounded-xl px-4 py-2.5 text-xs text-neutral-400 dark:text-neutral-500 cursor-not-allowed outline-none"
            />
          </div>

          {/* Full Name */}
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase tracking-wider text-neutral-400 dark:text-neutral-501 block font-medium">
              {langKey("Full Name", "முழு பெயர்")}
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ramesh Kumar"
                className="w-full bg-neutral-50 dark:bg-[#1a1a1c] border border-gray-200 dark:border-neutral-800/80 focus:border-[#0071E3] dark:focus:border-[#2997FF] rounded-xl pl-10 pr-4 py-2.5 text-xs font-medium text-neutral-900 dark:text-neutral-100 outline-none transition-all"
              />
            </div>
          </div>

          {/* Phone Number with Dropdown */}
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase tracking-wider text-neutral-400 block font-medium">
              {langKey("Mobile Number", "கைப்பேசி எண்")}
            </label>
            <div className="flex gap-2">
              <div className="relative w-28 shrink-0">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#1a1a1c] border border-gray-200 dark:border-neutral-800/80 focus:border-[#0071E3] dark:focus:border-[#2997FF] rounded-xl px-2 py-2.5 text-xs font-medium text-neutral-900 dark:text-neutral-100 outline-none transition-all cursor-pointer appearance-none"
                >
                  {COUNTRY_CODES.map((cc) => (
                    <option key={cc.code} value={cc.code} className="bg-white dark:bg-[#161617] text-neutral-900 dark:text-neutral-100">
                      {cc.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-400 text-[10px]">▼</div>
              </div>
              <div className="relative flex-1">
                <Phone className="absolute left-3.5 top-3 w-4 h-4 text-neutral-400" />
                <input
                  type="tel"
                  required
                  placeholder="98765 43210"
                  value={localNumber}
                  onChange={(e) => setLocalNumber(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#1a1a1c] border border-gray-200 dark:border-neutral-800/80 focus:border-[#0071E3] dark:focus:border-[#2997FF] rounded-xl pl-10 pr-4 py-2.5 text-xs font-medium text-neutral-900 dark:text-neutral-100 outline-none transition-all"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-neutral-100 dark:border-neutral-800 pt-3 mt-3">
            <h3 className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-semibold mb-3">
              {langKey("Change Secure Password (Optional)", "கடவுச்சொல்லை மாற்றவும் (விரும்பினால்)")}
            </h3>

            {/* New Password */}
            <div className="space-y-1 mb-3">
              <label className="text-[9px] font-mono uppercase tracking-wider text-neutral-400 block font-medium">
                {langKey("New Password", "புதிய கடவுச்சொல்")}
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-neutral-404" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={langKey("Leave blank to keep current", "தற்போதுள்ளதை தொடர காலியாக வைக்கவும்")}
                  className="w-full bg-neutral-50 dark:bg-[#1a1a1c] border border-gray-200 dark:border-neutral-800/80 focus:border-[#0071E3] dark:focus:border-[#2997FF] rounded-xl pl-10 pr-4 py-2.5 text-xs font-medium text-neutral-900 dark:text-neutral-100 outline-none"
                />
              </div>
            </div>

            {/* Confirm New Password */}
            {password && (
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-wider text-neutral-400 block font-medium">
                  {langKey("Confirm New Password", "புதிய கடவுச்சொல்லை உறுதிப்படுத்து")}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-neutral-404" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-neutral-50 dark:bg-[#1a1a1c] border border-gray-200 dark:border-[#1a1a1c] focus:border-[#0071E3] dark:focus:border-[#2997FF] rounded-xl pl-10 pr-4 py-2.5 text-xs font-medium text-neutral-900 dark:text-neutral-100 outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 pt-4 border-t border-neutral-100 dark:border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 text-neutral-800 dark:text-neutral-200 rounded-xl py-2.5 text-xs font-medium transition-all cursor-pointer"
            >
              {langKey("Cancel", "ரத்துசெய்")}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-[#0071E3] hover:bg-[#0077ED] text-white rounded-xl py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-[0.98] cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{langKey("Saving...", "சேமிக்கப்படுகிறது...")}</span>
                </>
              ) : (
                <span>{langKey("Save Changes", "மாற்றங்களைச் சேமி")}</span>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}

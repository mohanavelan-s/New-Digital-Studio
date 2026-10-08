import { useState, FormEvent } from "react";
import { motion } from "motion/react";
import { User, Mail, Phone, Lock, ArrowRight, ShieldCheck, CheckCircle2, AlertCircle, X } from "lucide-react";
import { UserProfile, COUNTRY_CODES } from "../types";

interface AuthPageProps {
  onSuccess: (user: UserProfile) => void;
  onClose?: () => void;
  language: "en" | "ta";
}

export default function AuthPage({ onSuccess, onClose, language }: AuthPageProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState("+91");
  const [localNumber, setLocalNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [errorObj, setErrorObj] = useState<string | null>(null);
  const [registeredSuccess, setRegisteredSuccess] = useState(false);
  const [loginSuccessMsg, setLoginSuccessMsg] = useState<string | null>(null);

  // Multilingual helper keys
  const langKey = (en: string, ta: string) => (language === "ta" ? ta : en);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorObj(null);

    // Basic Validations
    if (!email.trim() || !password.trim()) {
      setErrorObj(langKey("Please complete all required fields.", "தேவையான அனைத்து புலங்களையும் நிரப்பவும்."));
      return;
    }

    if (isSignUp) {
      if (!name.trim() || !phone.trim()) {
        setErrorObj(langKey("Name and phone number correspond to security regulations.", "பெயர் மற்றும் தொலைபேசி எண் மிகவும் முக்கியம்."));
        return;
      }
      if (password !== confirmPassword) {
        setErrorObj(langKey("Passwords do not match.", "கடவுச்சொற்கள் பொருந்தவில்லை."));
        return;
      }
      if (password.length < 6) {
        setErrorObj(langKey("Password must be at least 6 characters.", "கடவுச்சொல் குறைந்தது 6 எழுத்துக்களாக இருக்க வேண்டும்."));
        return;
      }
    }

    setLoading(true);

    try {
      if (isSignUp) {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, phone, password }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Registration failed");
        }

        setRegisteredSuccess(true);
        setIsSignUp(false);
        setPassword("");
        setConfirmPassword("");
      } else {
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Login failed");
        }

        if (data.token) {
          localStorage.setItem("ndp_auth_token", data.token);
        }

        const normalizedUser: UserProfile = {
          ...data.user,
          role: (data.user?.role || "customer").toLowerCase() as any
        };

        // Successfully authenticated!
        const successMsg = langKey(
          `Logged in successfully! Welcome, ${normalizedUser.name}.`,
          `வெற்றிகரமாக உள்நுழைந்துள்ளீர்கள்! வருக, ${normalizedUser.name}.`
        );
        setLoginSuccessMsg(successMsg);
        setTimeout(() => {
          onSuccess(normalizedUser);
        }, 500);
      }
    } catch (err: any) {
      setErrorObj(err.message || "Something went wrong. Please check your data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative bg-white dark:bg-[#161617] p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-neutral-800 shadow-xl max-w-md w-full mx-auto transition-all">
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {/* Brand Header */}
      <div className="text-center mb-6">
        <div className="w-10 h-10 rounded-full bg-[#0071E3] dark:bg-[#2997FF] text-white flex items-center justify-center font-bold text-base mx-auto mb-3 shadow-md">
          {isSignUp ? "R" : "L"}
        </div>
        <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white">
          {isSignUp
            ? langKey("Create Your Account", "புதிய கணக்கை உருவாக்கவும்")
            : langKey("Sign In to Portal", "வாடிக்கையாளர் தளம் உள்நுழைவு")}
        </h3>
        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
          {isSignUp
            ? langKey("Access personalized digital photo registers & check status.", "டிஜிட்டல் புகைப்பட பதிவேடுகள் மற்றும் நிலையை சரிபார்க்கவும்.")
            : langKey("Enter email to access physical filings & download invoice PDFs.", "பழைய அஞ்சல் கோப்புகள் & விலைப்பட்டியல்களை பதிவிறக்க மின்னஞ்சல் செய்யவும்.")}
        </p>
      </div>

      {registeredSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 rounded-xl border border-emerald-200/50 dark:border-emerald-900/40 text-xs flex items-start gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">{langKey("Registration Successful!", "கணக்கு வெற்றிகரமாக உருவாக்கப்பட்டது!")}</p>
            <p className="mt-0.5 text-[10px] opacity-90">
              {langKey("Please sign in with your new email and password.", "உங்கள் புதிய மின்னஞ்சல் மற்றும் கடவுச்சொல்லுடன் உள்நுழைக.")}
            </p>
          </div>
        </motion.div>
      )}

      {loginSuccessMsg && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-3 bg-[#0071E3]/10 text-[#0071E3] dark:text-[#2997FF] rounded-xl border border-[#0071E3]/20 text-xs flex items-center gap-2 font-semibold"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="leading-tight">{loginSuccessMsg}</span>
        </motion.div>
      )}

      {errorObj && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-3 bg-red-50 dark:bg-red-950/20 text-red-800 dark:text-red-400 rounded-xl border border-red-200/50 dark:border-red-900/40 text-xs flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span className="leading-tight">{errorObj}</span>
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {isSignUp && (
          <div className="space-y-4">
            {/* Full Name input */}
            <div className="space-y-1">
              <label className="text-[9px] font-mono uppercase tracking-wider text-neutral-400 block font-medium">
                {langKey("Your Full Name", "முழு பெயர்")}
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 w-4 h-4 text-neutral-400 pointer-events-none" />
                <input
                  type="text"
                  required
                  placeholder={langKey("e.g. Ramesh Kumar", "எ.கா. ரமேஷ் குமார்")}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-[#1a1a1c] border border-gray-200 dark:border-neutral-800/80 focus:border-[#0071E3] dark:focus:border-[#2997FF] rounded-xl pl-10 pr-4 py-2.5 text-xs font-medium text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-600 outline-none transition-all"
                />
              </div>
            </div>

            {/* Mobile number input */}
            <div className="space-y-1">
              <label className="text-[9px] font-mono uppercase tracking-wider text-neutral-400 block font-medium">
                {langKey("Mobile Number", "கைப்பேசி எண்")}
              </label>
              <div className="flex gap-2">
                <div className="relative w-28 shrink-0">
                  <select
                    value={countryCode}
                    onChange={(e) => {
                      const newCode = e.target.value;
                      setCountryCode(newCode);
                      setPhone(newCode + " " + localNumber);
                    }}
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
                  <Phone className="absolute left-3.5 top-3 w-4 h-4 text-neutral-400 pointer-events-none" />
                  <input
                    type="tel"
                    required
                    placeholder="98765 43210"
                    value={localNumber}
                    onChange={(e) => {
                      const num = e.target.value;
                      setLocalNumber(num);
                      setPhone(countryCode + " " + num);
                    }}
                    className="w-full bg-neutral-50 dark:bg-[#1a1a1c] border border-gray-200 dark:border-neutral-800/80 focus:border-[#0071E3] dark:focus:border-[#2997FF] rounded-xl pl-10 pr-4 py-2.5 text-xs font-medium text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-600 outline-none transition-all"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Email Address input */}
        <div className="space-y-1">
          <label className="text-[9px] font-mono uppercase tracking-wider text-neutral-400 block font-medium">
            {langKey("Email Address", "மின்னஞ்சல்")}
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-3 w-4 h-4 text-neutral-400 pointer-events-none" />
            <input
              type="email"
              required
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-neutral-50 dark:bg-[#1a1a1c] border border-gray-200 dark:border-neutral-800/80 focus:border-[#0071E3] dark:focus:border-[#2997FF] rounded-xl pl-10 pr-4 py-2.5 text-xs font-medium text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-600 outline-none transition-all"
            />
          </div>
        </div>

        {/* Password input */}
        <div className="space-y-1">
          <label className="text-[9px] font-mono uppercase tracking-wider text-neutral-400 block font-medium">
            {langKey("Password", "கடவுச்சொல்")}
          </label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-3 w-4 h-4 text-neutral-400 pointer-events-none" />
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-neutral-50 dark:bg-[#1a1a1c] border border-gray-200 dark:border-neutral-800/80 focus:border-[#0071E3] dark:focus:border-[#2997FF] rounded-xl pl-10 pr-4 py-2.5 text-xs font-medium text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-600 outline-none transition-all"
            />
          </div>
        </div>

        {isSignUp && (
          /* Confirm Password input */
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase tracking-wider text-neutral-400 block font-medium">
              {langKey("Confirm Password", "கடவுச்சொல்லை உறுதிப்படுத்தவும்")}
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-neutral-400 pointer-events-none" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-neutral-50 dark:bg-[#1a1a1c] border border-gray-200 dark:border-neutral-800/80 focus:border-[#0071E3] dark:focus:border-[#2997FF] rounded-xl pl-10 pr-4 py-2.5 text-xs font-medium text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-600 outline-none transition-all"
              />
            </div>
          </div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#0071E3] hover:bg-[#0077ED] text-white rounded-xl py-3 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-[0.98] cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <span>
                {isSignUp
                  ? langKey("Create Free Account", "இரு கணக்கை உருவாக்கவும்")
                  : langKey("Sign In Now", "இப்போது உள்நுழைக")}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </form>

      {/* Alternate Link */}
      <div className="mt-6 pt-4 border-t border-neutral-100 dark:border-neutral-800 text-center">
        <button
          type="button"
          onClick={() => {
            setIsSignUp(!isSignUp);
            setErrorObj(null);
          }}
          className="text-xs text-[#0071E3] dark:text-[#2997FF] hover:underline cursor-pointer"
        >
          {isSignUp
            ? langKey("Already have an account? Sign In", "ஏற்கனவே கணக்கு உள்ளதா? உள்நுழையவும்")
            : langKey("Don't have an account? Create one", "கணக்கு இல்லையா? புதிய கணக்கு உருவாக்கவும்")}
        </button>
      </div>

      {/* Safety / Compliance signature */}
      <div className="mt-4 flex items-center justify-center gap-1.5 text-[8.5px] text-neutral-400 dark:text-neutral-500 font-mono uppercase tracking-wider">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
        <span>Secure authentication. Safe registers.</span>
      </div>
    </div>
  );
}

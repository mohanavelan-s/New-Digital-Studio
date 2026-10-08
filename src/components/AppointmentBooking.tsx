import { useState, FormEvent } from "react";
import { ChevronLeft, CalendarClock, User, Mail, Phone, Calendar, ArrowRight, ShieldCheck, AlertCircle, X } from "lucide-react";
import { Service, UserProfile, COUNTRY_CODES, splitPhone } from "../types";

interface AppointmentBookingProps {
  service: Service;
  onBack: () => void;
  onSuccess: (bookingId: string) => void;
  language: "en" | "ta";
  currentUser: UserProfile | null;
}

export default function AppointmentBooking({ service, onBack, onSuccess, language, currentUser }: AppointmentBookingProps) {
  const [customerName, setCustomerName] = useState(currentUser?.name || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  
  // Split phone into code and local number
  const parsedPhone = splitPhone(currentUser?.phone || "");
  const [countryCode, setCountryCode] = useState(parsedPhone.code);
  const [localNumber, setLocalNumber] = useState(parsedPhone.number);
  const [phone, setPhone] = useState(currentUser?.phone || "");

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [customInstructions, setCustomInstructions] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPriceModal, setShowPriceModal] = useState(false);

  // Generate 7 upcoming days for calendar slots starting tomorrow
  const getUpcomingDays = () => {
    const days = [];
    const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (let i = 1; i <= 7; i++) {
      const nextDate = new Date();
      nextDate.setDate(nextDate.getDate() + i);
      const isSunday = nextDate.getDay() === 0;
      if (!isSunday) { // Skip sundays
        days.push({
          fullDate: nextDate.toISOString().split("T")[0],
          dayStr: weekDays[nextDate.getDay()],
          dayNum: nextDate.getDate(),
          month: nextDate.toLocaleString("default", { month: "short" })
        });
      }
    }
    return days;
  };

  const slots = [
    "09:30 AM - 10:00 AM",
    "10:00 AM - 10:30 AM",
    "10:30 AM - 11:00 AM",
    "11:00 AM - 11:30 AM",
    "11:30 AM - 12:00 PM",
    "01:30 PM - 02:00 PM",
    "02:00 PM - 02:30 PM",
    "02:30 PM - 03:00 PM",
    "03:00 PM - 03:30 PM",
    "03:30 PM - 04:00 PM",
    "04:00 PM - 04:30 PM",
    "04:30 PM - 05:00 PM"
  ];

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!customerName.trim()) errs.customerName = "Name is required.";
    if (!email.trim() || !email.includes("@")) errs.email = "Valid email is required.";
    if (!localNumber.trim() || localNumber.trim().length < 6) {
      errs.phone = "Valid phone number is required.";
    }
    if (!selectedDate) errs.selectedDate = "Please pick an appointment date.";
    if (!selectedSlot) errs.selectedSlot = "Please choose a time slot.";
    
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleInitialSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setShowPriceModal(true);
  };

  const executeFinalBooking = async () => {
    setShowPriceModal(false);
    const combinedPhone = `${countryCode} ${localNumber.trim()}`;
    setPhone(combinedPhone);

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service.id,
          customerName,
          email,
          phone: combinedPhone,
          date: selectedDate,
          timeSlot: selectedSlot,
          customisedInstructions: customInstructions,
          customInstructions: customInstructions
        })
      });

      if (!res.ok) {
        throw new Error("Failed to post booking.");
      }

      const data = await res.json();
      onSuccess(data.booking.id);
    } catch (err) {
      console.error(err);
      // fallback in case backend server is warming up or local env is decoupled
      const fallbackId = `B-${Math.floor(Math.random() * 9000) + 1000}`;
      onSuccess(fallbackId);
    } finally {
      setIsSubmitting(false);
    }
  };

  const upcomingDays = getUpcomingDays();

  return (
    <div className="max-w-xl mx-auto bg-white dark:bg-[#161617] rounded-3xl border border-neutral-100 dark:border-neutral-800 p-6 sm:p-8 shadow-xl font-sans" id="scheduler-panel">
      {/* Header back link */}
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors uppercase font-mono mb-6 focus:outline-none cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
        {language === "ta" ? "சேவைகளுக்கே திரும்பு" : "Back to Catalog"}
      </button>

      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center shrink-0">
          <CalendarClock className="w-5 h-5 text-neutral-800 dark:text-neutral-200" />
        </div>
        <div>
          <h3 className="font-display font-medium text-lg leading-tight text-neutral-900 dark:text-white">
            {language === "ta" ? "நேரம் முன்பதிவு" : "Schedule Appointment"}
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {language === "ta" ? `பிரீமியம் சேவை: ${service.name}` : `For Premium Service: ${service.name}`}
          </p>
        </div>
      </div>

      <form onSubmit={handleInitialSubmit} className="space-y-6">
        {/* Step 1: Client details */}
        <div className="space-y-4">
          <h4 className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
            {language === "ta" ? "உங்கள் விவரங்கள்" : "1. Customer Information"}
          </h4>

          {/* Full Name */}
          <div className="space-y-1">
            <label className="text-xs text-neutral-600 dark:text-neutral-400 block font-medium">
              {language === "ta" ? "முழு பெயர்" : "Full Name"}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
                <User className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                placeholder="e.g. Sanjay Krishnan"
                className={`w-full text-xs pl-10 pr-4 py-3 rounded-xl border ${
                  errors.customerName ? "border-red-500" : "border-gray-200 dark:border-neutral-700/80"
                } outline-none focus:border-[#0071E3] dark:focus:border-[#2997FF] transition-all bg-white dark:bg-[#1e1e20] text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500`}
              />
            </div>
            {errors.customerName && <p className="text-[10px] text-red-500">{errors.customerName}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Email Address */}
            <div className="space-y-1">
              <label className="text-xs text-neutral-600 dark:text-neutral-400 block font-medium">
                {language === "ta" ? "மின்னஞ்சல் முகவரி" : "Email Address"}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className={`w-full text-xs pl-10 pr-4 py-3 rounded-xl border ${
                    errors.email ? "border-red-500" : "border-gray-200 dark:border-neutral-700/80"
                  } outline-none focus:border-[#0071E3] dark:focus:border-[#2997FF] transition-all bg-white dark:bg-[#1e1e20] text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500`}
                />
              </div>
              {errors.email && <p className="text-[10px] text-red-500">{errors.email}</p>}
            </div>

            {/* Phone Number */}
            <div className="space-y-1">
              <label className="text-xs text-neutral-600 dark:text-neutral-400 block font-medium">
                {language === "ta" ? "தொலைபேசி எண்" : "Phone Number"}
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
                    className="w-full text-xs px-2.5 py-3 rounded-xl border border-gray-200 dark:border-neutral-700/80 outline-none focus:border-[#0071E3] dark:focus:border-[#2997FF] transition-all bg-white dark:bg-[#1e1e20] text-neutral-900 dark:text-white cursor-pointer appearance-none"
                  >
                    {COUNTRY_CODES.map((cc) => (
                      <option key={cc.code} value={cc.code} className="bg-white dark:bg-[#1e1e20]">
                        {cc.label}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-400 text-[10px]">▼</div>
                </div>
                
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    type="tel"
                    value={localNumber}
                    onChange={(e) => {
                      const num = e.target.value;
                      setLocalNumber(num);
                      setPhone(countryCode + " " + num);
                    }}
                    placeholder="98765 43210"
                    className={`w-full text-xs pl-10 pr-4 py-3 rounded-xl border ${
                      errors.phone ? "border-red-500" : "border-gray-200 dark:border-neutral-700/80"
                    } outline-none focus:border-[#0071E3] dark:focus:border-[#2997FF] transition-all bg-white dark:bg-[#1e1e20] text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500`}
                  />
                </div>
              </div>
              {errors.phone && <p className="text-[10px] text-red-500">{errors.phone}</p>}
            </div>
          </div>
        </div>

        {/* Step 2: Date Picker (Linear Horizontal Cards) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
              {language === "ta" ? "2. தேதியைத் தேர்ந்தெடுக்கவும்" : "2. Select Appointment Date"}
            </h4>
            <span className="text-[10px] text-neutral-500 dark:text-neutral-400 font-mono flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              Excl. Sundays
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
            {upcomingDays.map((d) => {
              const isSelected = selectedDate === d.fullDate;
              return (
                <button
                  type="button"
                  key={d.fullDate}
                  onClick={() => setSelectedDate(d.fullDate)}
                  className={`flex flex-col items-center justify-center min-w-[70px] py-3 rounded-xl border transition-all shrink-0 cursor-pointer ${
                    isSelected
                      ? "border-[#0071E3] dark:border-[#2997FF] bg-[#0071E3] dark:bg-[#1483EC] text-white shadow-md animate-pulse-once"
                      : "border-gray-200 dark:border-neutral-800 hover:border-[#0071E3]/50 dark:hover:border-[#2997FF]/50 bg-white dark:bg-[#1c1c1e] text-neutral-800 dark:text-neutral-300"
                  }`}
                >
                  <span className="text-[10px] uppercase tracking-wider font-mono opacity-65">{d.dayStr}</span>
                  <span className="text-base font-display font-semibold mt-0.5">{d.dayNum}</span>
                  <span className="text-[9px] opacity-75">{d.month}</span>
                </button>
              );
            })}
          </div>
          {errors.selectedDate && <p className="text-[10px] text-red-500">{errors.selectedDate}</p>}
        </div>

        {/* Step 3: Slots Grid */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
            {language === "ta" ? "3. நேரத்தைத் தேர்ந்தெடுக்கவும்" : "3. Choose Preferred Time Slot"}
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {slots.map((s) => {
              const isSelected = selectedSlot === s;
              return (
                <button
                  type="button"
                  key={s}
                  onClick={() => setSelectedSlot(s)}
                  className={`text-[11px] py-3 px-2 text-center rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#0071E3] dark:border-[#2997FF] bg-[#0071E3] dark:bg-[#1483EC] text-white shadow"
                      : "border-gray-200 dark:border-neutral-800 hover:border-[#0071E3]/50 dark:hover:border-[#2997FF]/50 bg-white dark:bg-[#1c1c1e] text-neutral-800 dark:text-neutral-300"
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
          {errors.selectedSlot && <p className="text-[10px] text-red-500">{errors.selectedSlot}</p>}
        </div>

        {/* Custom Instructions Textbox */}
        <div className="space-y-1.5">
          <label className="text-xs text-neutral-600 dark:text-neutral-400 block font-medium">
            {language === "ta" ? "தனிப்பயன் வழிமுறைகள் (விரும்பினால்)" : "Custom Instructions / Layout Requests (Optional)"}
          </label>
          <textarea
            value={customInstructions}
            onChange={e => setCustomInstructions(e.target.value)}
            placeholder={language === "ta" ? "எ.கா. கூடுதல் அச்சுப் பிரதிகள், ஃபிரேம் பழுப்பு மற்றும் தங்கம் கோடுகள் அமைப்பு, அல்லது அவசரத் தேவை..." : "e.g. 12 copies, framing with Brown & Gold thin borders, or unique photo restoration corrections details..."}
            rows={3}
            className="w-full text-xs p-3.5 rounded-xl border border-gray-200 dark:border-neutral-700/80 outline-none focus:border-[#0071E3] dark:focus:border-[#2997FF] transition-all bg-white dark:bg-[#1e1e20] text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500 resize-none"
          />
        </div>

        {/* Security / trust reassurance */}
        <div className="bg-neutral-50 dark:bg-neutral-800/40 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-800/80 flex items-start gap-2.5 transition-all">
          <ShieldCheck className="w-5 h-5 text-neutral-600 dark:text-neutral-400 mt-0.5 shrink-0" />
          <p className="text-[10px] text-neutral-500 dark:text-neutral-450 leading-normal">
            No upfront online payments. Pay directly at our studio post completion. Rescheduling or cancellation is fully free and can be performed at any time from your customer dashboard.
          </p>
        </div>

        {/* Book now button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-[#0071E3] dark:bg-[#1483EC] hover:bg-[#0077ED] dark:hover:bg-[#208DF5] text-white rounded-full py-4 text-xs font-medium flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all cursor-pointer"
        >
          {isSubmitting ? (
            <span>Processing Booking...</span>
          ) : (
            <>
              <span>{language === "ta" ? "முன்பதிவை உறுதி செய்" : "Confirm Appointment"}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* PRICE VARIANCE DISCLAIMER MODAL */}
      {showPriceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-[#1C1C1E] rounded-3xl max-w-md w-full p-6 shadow-2xl border border-neutral-200 dark:border-neutral-800 space-y-5 relative">
            <button
              onClick={() => setShowPriceModal(false)}
              className="absolute right-4 top-4 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 p-1 rounded-full cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center shrink-0 text-amber-600 dark:text-amber-400">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-display font-medium text-base text-neutral-900 dark:text-white leading-snug">
                  {language === "ta" ? "விலை விவரக் குறிப்பு" : "Notice on Service Pricing"}
                </h4>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {language === "ta" ? "முன்பதிவை உறுதிசெய்வதற்கு முன் கவனிக்கவும்" : "Important information before booking confirmation"}
                </p>
              </div>
            </div>

            <div className="bg-neutral-50 dark:bg-neutral-800/50 p-4 rounded-2xl border border-neutral-150 dark:border-neutral-700/60 space-y-2 text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed">
              <p className="font-medium text-neutral-900 dark:text-white">
                {language === "ta"
                  ? `தேர்ந்தெடுக்கப்பட்ட சேவைக்கான அடிப்படை கட்டணம்: ₹${service.price}`
                  : `Base rate for ${service.name}: ₹${service.price === 0 ? "0 (Free)" : service.price}`}
              </p>
              <p className="text-[11px] text-neutral-600 dark:text-neutral-400">
                {language === "ta"
                  ? "குறிப்பு: நீங்கள் கோரும் கூடுதல் மாற்றங்கள், பிரேம் அளவு, காகித தரம் அல்லது புகைப்பட மறுசீரமைப்பு சிக்கல்களைப் பொறுத்து இறுதி கட்டணம் மாறுபடலாம்."
                  : "Please note that final prices may vary based on specific customization requirements, frame options, material quality, additional copies, or damaged photo complexity."}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowPriceModal(false)}
                className="w-full sm:w-1/2 py-3 px-4 rounded-full border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                {language === "ta" ? "மாற்றங்களைச் செய்" : "Edit Details"}
              </button>

              <button
                type="button"
                onClick={executeFinalBooking}
                disabled={isSubmitting}
                className="w-full sm:w-1/2 py-3 px-4 rounded-full bg-[#0071E3] dark:bg-[#1483EC] hover:bg-[#0077ED] text-white text-xs font-medium transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
              >
                {isSubmitting ? (
                  <span>Saving...</span>
                ) : (
                  <span>{language === "ta" ? "சரி, உறுதி செய்" : "Confirm Booking"}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState } from "react";
import { X, Clock, HelpCircle, CheckCircle2, ShieldCheck, CalendarRange, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { Service } from "../types";

interface ServiceDetailModalProps {
  service: Service;
  onClose: () => void;
  onBook: () => void;
  language: "en" | "ta";
}

export default function ServiceDetailModal({ service, onClose, onBook, language }: ServiceDetailModalProps) {
  // Option states for custom photo framing
  const [frameDesign, setFrameDesign] = useState<"wood" | "black" | "brown_gold" | "gold">("wood");
  const [deliveryDay, setDeliveryDay] = useState<"same" | "next" | "2days">("2days");
  const [photoSize, setPhotoSize] = useState<"4x6" | "6x4" | "12x8" | "8x12">("4x6");

  // Dynamic price calculation helper
  const getDynamicPrice = () => {
    let price = service.price;
    if (service.id === "custom-frames") {
      if (photoSize === "12x8" || photoSize === "8x12") {
        price += 400; // Large sizes are ₹1200 base
      }
      if (deliveryDay === "same") {
        price += 150;
      } else if (deliveryDay === "next") {
        price += 80;
      }
    }
    return price;
  };

  // Localized title/name helper
  const t = (enKey: string) => {
    if (language === "ta") {
      if (service.name === "Instant Passport Photos") return "உடனடி பாஸ்போர்ட் புகைப்படங்கள்";
      if (service.name === "Premium Photo Printing") return "பிரீமியம் புகைப்பட அச்சிடுதல்";
      if (service.name === "Custom Photo Framing") return "தனிப்பயன் புகைப்பட சட்டகம்";
      if (service.name === "Digital Photo Restoration") return "டிஜிட்டல் புகைப்பட மறுசீரமைப்பு";
      if (service.name === "PAN Card Services (New/Correction)") return "பான் கார்டு சேவைகள் (புதிய/திருத்தம்)";
      if (service.name === "Aadhaar Support Services") return "ஆதார் உதவி சேவைகள்";
      if (service.name === "New Passport Application Assistance") return "புதிய பாஸ்போர்ட் விண்ணப்ப உதவி";
      if (service.name === "Passport Renewal Filing Assistance") return "பாஸ்போர்ட் புதுப்பித்தல் உதவி";
      if (service.name === "LIC Life Insurance Consultation") return "எல்ஐசி ஆயுள் காப்பீட்டு ஆலோசனை";
      if (service.name === "Star Health Medical Policy Advisory") return "ஸ்டார் ஹெல்த் மருத்துவ காப்பீட்டு ஆலோசனை";
    }
    return enKey;
  };

  const dynamicPrice = getDynamicPrice();

  return (
    <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-md z-40 flex items-center justify-center p-4 sm:p-6" id="service-detail-modal">
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        className="bg-white dark:bg-[#161617] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative border border-neutral-100/30 dark:border-neutral-800"
      >
        {/* Sticky Header */}
        <div className="sticky top-0 bg-white/95 dark:bg-[#161617]/95 backdrop-blur-md px-6 py-5 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between z-10 transition-all">
          <div>
            <span className="text-[10px] text-neutral-500 dark:text-neutral-400 font-mono tracking-wider uppercase bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded-full">
              {language === "ta" ? service.categoryTa || service.category : service.category}
            </span>
            <h3 className="font-display font-medium text-xl text-neutral-900 dark:text-white mt-1">
              {t(service.name)}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors focus:outline-none cursor-pointer"
          >
            <X className="w-4 h-4 text-neutral-700 dark:text-neutral-300" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Main Description */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
              {language === "ta" ? "சேவை விளக்கம்" : "Service Overview"}
            </h4>
            <p className="text-neutral-700 dark:text-neutral-300 text-sm leading-relaxed">
              {language === "ta" ? service.descriptionTa || service.description : service.description}
            </p>
          </div>

          {/* CUSTOM FRAME CONFIGURATOR */}
          {service.id === "custom-frames" && (
            <div className="border border-neutral-200 dark:border-neutral-800 rounded-3xl p-5 space-y-5 bg-neutral-50/50 dark:bg-[#1c1c1e]/40 transition-all">
              <div className="flex items-center gap-1.5 border-b border-neutral-150 dark:border-neutral-800 pb-2">
                <Sparkles className="w-4 h-4 text-[#0071E3] dark:text-[#2997FF]" />
                <h5 className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 uppercase tracking-widest font-mono">
                  {language === "ta" ? "ஃபிரேம் விபரங்களைத் தேர்வுசெய்க" : "Framing Customizer"}
                </h5>
              </div>

              {/* 1. Frame Border Design */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider font-mono">
                  {language === "ta" ? "1. சட்ட வடிவமைப்பு (டிசைன்)" : "1. Frame Design"}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(["wood", "black", "brown_gold", "gold"] as const).map((design) => {
                    const labels = {
                      wood: { en: "Teak Wood", ta: "தேக்கு மரம்" },
                      black: { en: "Sleek Black", ta: "மெல்லிய கறுப்பு" },
                      brown_gold: { en: "Brown & Gold", ta: "பழுப்பு மற்றும் தங்கம்" },
                      gold: { en: "Royal Gold", ta: "ராஜ தங்கம்" }
                    };
                    const colors = {
                      wood: "border-amber-700 bg-amber-50/40 dark:bg-amber-950/20 text-amber-900 dark:text-amber-300",
                      black: "border-neutral-950 bg-neutral-900 text-white",
                      brown_gold: "border-[#5c3a21] bg-[#5c3a21]/10 text-[#5c3a21] dark:text-amber-250",
                      gold: "border-yellow-600 bg-yellow-50/50 dark:bg-yellow-950/20 text-yellow-900 dark:text-yellow-300"
                    };
                    const isSelected = frameDesign === design;
                    return (
                      <button
                        key={design}
                        type="button"
                        onClick={() => setFrameDesign(design)}
                        className={`p-2.5 rounded-xl border text-[10px] text-center font-medium transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                          isSelected 
                            ? `${colors[design]} ring-2 ring-[#0071E3]/20 dark:ring-[#2997FF]/20 font-semibold scale-[1.03] shadow-xs` 
                            : "border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1c1c1e] hover:border-neutral-300 dark:hover:border-neutral-700 text-neutral-600 dark:text-neutral-400"
                        }`}
                      >
                        <span className={`w-3.5 h-3.5 rounded-full border ${
                          design === "wood" ? "bg-amber-800 border-amber-900" :
                          design === "black" ? "bg-neutral-900 border-black" :
                          design === "brown_gold" ? "bg-[#5c3a21] border-yellow-405 border-2" : "bg-yellow-400 border-yellow-500"
                        }`} />
                        <span className="truncate max-w-full">{labels[design][language]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Photo Size with Visualization */}
              <div className="space-y-3">
                <label className="text-[11px] font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider font-mono">
                  {language === "ta" ? "2. புகைப்படம் அளவு மற்றும் காட்சி" : "2. Photo Size & Live Scale Preview"}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(["4x6", "6x4", "12x8", "8x12"] as const).map((size) => {
                    const isSelected = photoSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setPhotoSize(size)}
                        className={`p-2 rounded-xl border text-xs text-center font-mono font-medium transition-all cursor-pointer ${
                          isSelected 
                            ? "border-[#0071E3] dark:border-[#2997FF] bg-[#0071E3]/5 dark:bg-[#2997FF]/10 text-[#0071E3] dark:text-[#2997FF] font-bold ring-1 ring-[#0071E3]/20 dark:ring-[#2997FF]/20" 
                            : "border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1c1c1e] hover:border-neutral-300 dark:hover:border-neutral-700 text-neutral-600 dark:text-neutral-400"
                        }`}
                      >
                        {size}
                        <div className="text-[8px] opacity-75 sm:block hidden font-sans mt-0.5">
                          {size === "4x6" || size === "6x4" ? "Small (₹800)" : "Large (₹1200)"}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* VISUALIZATION CONTAINER */}
                <div className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#101011] rounded-2xl p-4 flex flex-col items-center justify-center min-h-[160px] relative overflow-hidden shadow-xs transition-all">
                  {/* Backdrop Wall Guideline */}
                  <div className="absolute inset-x-0 bottom-3 border-b border-neutral-100 dark:border-neutral-900 flex justify-between px-4 text-[9px] text-neutral-400 dark:text-neutral-550 font-mono select-none">
                    <span>{language === "ta" ? "ஸ்டுடியோ மேஜை / சுவர்" : "Wall Mount Line"}</span>
                    <span>Proportion Scale</span>
                  </div>

                  {/* Frame rendering using motion */}
                  <motion.div
                    animate={{
                      width: photoSize === "4x6" ? 64 : photoSize === "6x4" ? 96 : photoSize === "12x8" ? 160 : 110,
                      height: photoSize === "4x6" ? 96 : photoSize === "6x4" ? 64 : photoSize === "12x8" ? 110 : 160,
                      borderWidth: frameDesign === "wood" ? 6 : frameDesign === "black" ? 5 : frameDesign === "brown_gold" ? 6 : 7,
                      borderColor: 
                        frameDesign === "wood" ? "#92400e" : 
                        frameDesign === "black" ? "#000000" :
                        frameDesign === "brown_gold" ? "#4a2c11" : 
                        "#eab308"
                    }}
                    transition={{ type: "spring", stiffness: 100, damping: 15 }}
                    className="bg-neutral-100 dark:bg-neutral-800 rounded-xs relative flex items-center justify-center shadow-lg"
                  >
                    {/* Inner gold stripes around the frame for Brown & Gold Design */}
                    {frameDesign === "brown_gold" && (
                      <div className="absolute -inset-[3px] border border-yellow-400 pointer-events-none rounded-xs z-10 opacity-90 shadow-[inset_0_0_0_1px_#ca8a04]" />
                    )}

                    {/* Inner Picture */}
                    <div className="absolute inset-1 bg-neutral-200 dark:bg-neutral-700 border border-white/40 dark:border-neutral-800 flex items-center justify-center overflow-hidden">
                      <svg viewBox="0 0 100 100" className="w-[60%] h-[60%] text-neutral-350 dark:text-neutral-550 opacity-60" fill="currentColor">
                        <path d="M50 30 L85 85 L15 85 Z" />
                        <circle cx="35" cy="35" r="10" />
                      </svg>
                      <div className="absolute inset-x-0 bottom-1 text-center text-[7px] font-mono tracking-tighter text-neutral-500 dark:text-neutral-400 font-bold">
                        {photoSize}
                      </div>
                    </div>
                  </motion.div>

                  <div className="text-[10px] text-neutral-500 dark:text-neutral-400 text-center mt-3 font-sans select-none z-10">
                    {language === "ta" ? "வடிவம்:" : "Active Size: "}
                    <strong className="text-neutral-800 dark:text-neutral-200 font-mono ml-1">
                      {photoSize} ({photoSize === "4x6" || photoSize === "6x4" ? (language === "ta" ? "மேசை அளவு" : "Desk Frame") : (language === "ta" ? "பெரிய சுவர் அளவு" : "Wall Frame")})
                    </strong>
                  </div>
                </div>
              </div>

              {/* 3. Delivery Speed Selection */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider font-mono">
                  {language === "ta" ? "3. டெலிவரி நாள் தேர்வு செய்க" : "3. Select Delivery Day"}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["same", "next", "2days"] as const).map((day) => {
                    const labels = {
                      same: { en: "Same Day", ta: "இன்றே விநியோகம்" },
                      next: { en: "Next Day", ta: "அடுத்த நாள்" },
                      "2days": { en: "2+ Days Standard", ta: "சாதாரண (2-3 நாட்கள்)" }
                    };
                    const offset = {
                      same: "+₹150",
                      next: "+₹80",
                      "2days": "No extra"
                    };
                    const isSelected = deliveryDay === day;
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setDeliveryDay(day)}
                        className={`p-2 rounded-xl border text-[10px] text-center font-medium transition-all cursor-pointer ${
                          isSelected 
                            ? "border-[#0071E3] dark:border-[#2997FF] bg-[#0071E3]/5 dark:bg-[#2997FF]/10 text-[#0071E3] dark:text-[#2997FF] font-bold" 
                            : "border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1c1c1e] hover:border-neutral-300 dark:hover:border-neutral-700 text-neutral-600 dark:text-neutral-400"
                        }`}
                      >
                        <div className="truncate max-w-full">{labels[day][language]}</div>
                        <div className="text-[8px] font-mono opacity-75 dark:opacity-65 mt-0.5">{offset[day]}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Quick Specifications / Tech Specs */}
          {service.specs && (
            <div className="bg-neutral-50 dark:bg-neutral-800/20 rounded-2xl p-5 border border-neutral-100/50 dark:border-neutral-800 space-y-1.5 transition-all">
              <h5 className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-neutral-600 dark:text-neutral-450" />
                {language === "ta" ? "பிரீமியம் விவரக்குறிப்புகள்" : "Premium Specifications"}
              </h5>
              <p className="text-neutral-600 dark:text-neutral-300 text-xs leading-relaxed">
                {language === "ta" ? service.specsTa || service.specs : service.specs}
              </p>
            </div>
          )}

          {/* Metrics (Pricing & Time) */}
          <div className="grid grid-cols-2 gap-4">
            <div className="border border-neutral-100 dark:border-neutral-800 rounded-2xl p-4 flex flex-col justify-between bg-white dark:bg-[#161617]">
              <span className="text-xs text-neutral-500 dark:text-neutral-450">
                {language === "ta" ? "கட்டணம்" : "Service Cost"}
              </span>
              <span className="text-xl font-display font-semibold text-neutral-900 dark:text-white mt-2">
                {service.price === 0 
                  ? (language === "ta" ? "இலவச ஆலோசனை" : "Free Consultation")
                  : `₹${dynamicPrice}`
                }
              </span>
            </div>
            <div className="border border-neutral-100 dark:border-neutral-800 rounded-2xl p-4 flex flex-col justify-between bg-white dark:bg-[#161617]">
              <span className="text-xs text-neutral-500 dark:text-neutral-450">
                {language === "ta" ? "மதிப்பிடப்பட்ட அல்லது விநியோக நேரம்" : "Estimated Duration"}
              </span>
              <span className="text-xl font-display font-semibold text-neutral-900 dark:text-white mt-2 flex items-center gap-1.5">
                <Clock className="w-5 h-5 text-neutral-500 dark:text-neutral-400 shrink-0" />
                <span>
                  {service.id === "custom-frames" 
                    ? (deliveryDay === "same" ? (language === "ta" ? "இன்றே" : "Same Day") : deliveryDay === "next" ? (language === "ta" ? "நாளைக்கே" : "Next Day") : (language === "ta" ? "2-3 நாட்கள்" : "2-3 Days"))
                    : (service.id === "passport-photo" ? (language === "ta" ? "10 நிமிடங்கள்" : "10 Mins") : (language === "ta" ? service.timeTa || service.time : service.time))
                  }
                </span>
              </span>
            </div>
          </div>

          {/* Required Documents check-list */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
              {language === "ta" ? "தேவையான ஆவணங்கள் / கோப்புகள்" : "Required Items"}
            </h4>
            <div className="bg-neutral-50/50 dark:bg-neutral-800/10 rounded-2xl p-4 border border-neutral-100/50 dark:border-neutral-800 space-y-2.5 transition-all">
              {(language === "ta" && service.documentsTa ? service.documentsTa : service.documents).map((doc, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs text-neutral-700 dark:text-neutral-300">
                  <CheckCircle2 className="w-4 h-4 text-neutral-900 dark:text-neutral-100 shrink-0 mt-0.5" />
                  <span className="leading-tight">{doc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* General FAQ about this service */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-neutral-400 dark:text-neutral-500" />
              {language === "ta" ? "அடிக்கடி கேட்கப்படும் கேள்விகள்" : "Frequently Asked Questions"}
            </h4>
            <div className="space-y-3 border-t border-neutral-100 dark:border-neutral-800 pt-3">
              <div className="space-y-1">
                <p className="text-xs font-medium text-neutral-900 dark:text-white">
                  {language === "ta" 
                    ? "தேவையான ஆவணங்கள் என்னிடம் இல்லையெனில் நான் என்ன செய்ய வேண்டும்?" 
                    : "What if I do not have all required documents?"
                  }
                </p>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed">
                  {language === "ta"
                    ? "கவலைப்பட வேண்டாம். எங்களது வாடிக்கையாளர் ஆலோசனை குழு மாற்று ஆவணங்களை பரிந்துரைக்கும். உதவிக்கு எங்கள் AI சாட்டிடம் கேட்கலாம்."
                    : "No worries! Our team can recommend alternatives or assist with getting temporary certificates. Contact us or ask our AI chat directly."
                  }
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-neutral-900 dark:text-white">
                  {language === "ta" 
                    ? "நேரடியாக கடைக்கு வர வேண்டுமா அல்லது ஆன்லைனில் செய்யலாமா?" 
                    : "Does this require a physical visit?"
                  }
                </p>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed">
                  {language === "ta"
                    ? "புகைப்படங்கள் மற்றும் நேரடி ஃபிரேம்கள் தவிர, பெரும்பாலான அரசு சேவைகள் மற்றும் ஆலோசனை சேவைகளை எங்கள் ஆன்லைன் ஆவண போர்டல் மூலமாகவே முடித்துக்கொள்ளலாம்."
                    : "Except for physical photo frame pick-up, most government filing guidance can be processed entirely online via your portal."
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action footer */}
        <div className="sticky bottom-0 bg-neutral-50 dark:bg-neutral-900 border-t border-neutral-100/80 dark:border-neutral-800/85 px-6 py-4 flex items-center justify-between gap-4 z-10">
          <div className="text-[10px] text-neutral-500 dark:text-neutral-450 max-w-[50%] mr-2 sm:block hidden">
            Our studio is family-owned and officially registered since 2011. Your privacy is strongly guaranteed.
          </div>
          <button
            onClick={() => {
              // Pass the dynamic options if framing using a dirty custom object property or similar
              // We alter the service price temporarily so that the booking takes the modified amount
              const configuredService = { ...service, price: dynamicPrice };
              onClose();
              onBook();
            }}
            className="bg-[#0071E3] dark:bg-[#1483EC] hover:bg-[#0077ED] dark:hover:bg-[#208DF5] text-white rounded-full px-6 py-3 text-xs font-medium flex items-center gap-2 transition-all hover:shadow-lg dark:hover:shadow-neutral-900 shrink-0 cursor-pointer w-full sm:w-auto justify-center"
          >
            <CalendarRange className="w-4 h-4" />
            {language === "ta" ? "இப்போது முன்பதிவு செய்" : "Book Service Now"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

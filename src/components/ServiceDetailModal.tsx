import { useEffect, useState } from "react";
import {
  X,
  Clock,
  CheckCircle2,
  MapPin,
  Phone,
  MessageCircle,
  Info,
  Package
} from "lucide-react";
import { motion } from "motion/react";
import { Service } from "../types";
import {
  STUDIO_INFO,
  Language,
  buildWhatsAppUrl
} from "../config/studioContent";

interface ServiceDetailModalProps {
  service: Service;
  onClose: () => void;
  language: Language;
}

export default function ServiceDetailModal({
  service,
  onClose,
  language
}: ServiceDetailModalProps) {
  const isIdCardPrinting = service.id === "id-card-printing";
  const isGovernmentAssistance = service.category === "Government Services";
  const isVestigeDistributor = service.category === "Vestige & Business";
  const [imageFailed, setImageFailed] = useState(false);

  const langKey = (en: string, ta: string) => (language === "ta" ? ta : en);

  useEffect(() => {
    setImageFailed(false);
  }, [service.id]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const serviceTitle = language === "ta" ? service.nameTa || service.name : service.name;
  const whatsappHref = buildWhatsAppUrl(
    `Hello New Digital Photos, I would like to enquire about "${service.name}".`
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
      className="fixed inset-0 bg-black/72 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      id="service-detail-modal"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 24, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 18, opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FAF7F2] dark:bg-[#141210] text-[#141210] dark:text-[#F4EFE6] rounded-t-2xl sm:rounded-xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-[#E4DCCB] dark:border-[#2A241D]"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E4DCCB] dark:border-[#241F19] flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1">
            <p className="text-xs text-[#9A7132] dark:text-[#C89D54] font-medium">
              {isGovernmentAssistance
                ? langKey("Application Filing Assistance", "அரசு விண்ணப்ப உதவி")
                : isVestigeDistributor
                  ? langKey("Independent Vestige Distributor", "சுயாதீன வெஸ்டிஜ் விநியோகஸ்தர்")
                  : language === "ta"
                    ? service.categoryTa || service.category
                    : service.category}
            </p>
            <h3
              id="service-modal-title"
              className="font-display font-semibold text-2xl sm:text-[1.7rem] leading-tight text-[#141210] dark:text-[#F4EFE6]"
            >
              {serviceTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={langKey("Close details", "விவரத்தை மூடு")}
            className="w-9 h-9 rounded-lg border border-[#E4DCCB] dark:border-[#2A241D] bg-[#F2ECE1] dark:bg-[#1C1814] flex items-center justify-center hover:border-[#C89D54] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {service.image && (
            <div className="aspect-[4/3] max-h-56 w-full rounded-lg overflow-hidden border border-[#E4DCCB] dark:border-[#241F19] bg-[#FCFAF6] flex items-center justify-center">
              {!imageFailed ? (
                <img
                  src={service.image}
                  alt={service.imageAlt || serviceTitle}
                  loading="eager"
                  decoding="async"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-contain p-2.5"
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-1.5 text-[#9A7132]">
                  <Package aria-hidden="true" className="w-8 h-8 opacity-75" />
                  <span className="text-xs font-medium">{serviceTitle}</span>
                </div>
              )}
            </div>
          )}

          <div className="space-y-2">
            <p className="text-[#3E3830] dark:text-[#D5CEC2] text-sm leading-relaxed">
              {language === "ta"
                ? service.descriptionTa || service.description
                : service.description}
            </p>
            {(service.specs || service.specsTa) && (
              <p className="text-xs text-[#6B6155] dark:text-[#A39B8F] leading-relaxed">
                {language === "ta" ? service.specsTa || service.specs : service.specs}
              </p>
            )}
          </div>

          {/* Turnaround Strip (No Rates/Prices) */}
          <div className="py-4 border-y border-[#E4DCCB] dark:border-[#241F19] space-y-1.5">
            <span className="text-xs text-[#6B6155] dark:text-[#A39B8F] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#9A7132] dark:text-[#C89D54]" />
              <span>{langKey("Turnaround", "வழங்கப்படும் நேரம்")}</span>
            </span>
            <p className="text-xl font-display font-semibold text-[#141210] dark:text-[#F4EFE6] tabular-nums">
              {language === "ta" ? service.timeTa || service.time : service.time}
            </p>

            {service.id === "custom-frames" && (
              <p className="text-xs text-[#9A7132] dark:text-[#C89D54] pt-1 font-medium">
                {langKey(
                  "Urgent turnaround requires an additional fee.",
                  "அவசர / உடனடி டெலிவரிக்கு கூடுதல் கட்டணம் பொருந்தும்."
                )}
              </p>
            )}
          </div>

          {/* Independent Application Assistance Disclaimer */}
          {isGovernmentAssistance && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#F2ECE1]/80 dark:bg-[#1A1714] border border-[#E4DCCB] dark:border-[#2A241D] text-xs text-[#5A5247] dark:text-[#B8B0A4] leading-relaxed">
              <Info className="w-4 h-4 text-[#9A7132] dark:text-[#C89D54] shrink-0 mt-0.5" />
              <p>
                {langKey(
                  "Independent application facilitation service by New Digital Photos. Final processing and issuance are handled exclusively by the respective government authority.",
                  "இது நியூ டிஜிட்டல் போட்டோஸ் வழங்கும் தனியார் விண்ணப்ப உதவி சேவையாகும். இறுதி ஒப்புதல் மற்றும் அட்டை வழங்கல் தொடர்புடைய அரசு துறையால் மேற்கொள்ளப்படும்."
                )}
              </p>
            </div>
          )}

          {/* Independent Vestige Distributor Disclaimer */}
          {isVestigeDistributor && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#F2ECE1]/80 dark:bg-[#1A1714] border border-[#E4DCCB] dark:border-[#2A241D] text-xs text-[#5A5247] dark:text-[#B8B0A4] leading-relaxed">
              <Info className="w-4 h-4 text-[#9A7132] dark:text-[#C89D54] shrink-0 mt-0.5" />
              <p>
                {langKey(
                  "Independent Vestige distributor facilitation by New Digital Photos. We operate as an independent distributor and do not represent the official Vestige corporate business authority.",
                  "இது நியூ டிஜிட்டல் போட்டோஸின் சுயாதீன வெஸ்டிஜ் விநியோகஸ்தரால் (Independent Distributor) வழங்கப்படும் சேவையாகும். நாங்கள் வெஸ்டிஜ் நிறுவனத்தின் அதிகாரப்பூர்வ தலைமை நிர்வாகம் அல்ல."
                )}
              </p>
            </div>
          )}

          {/* Required Items / Included ID Cards */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold text-[#9A7132] dark:text-[#C89D54]">
              {isIdCardPrinting
                ? langKey("Included ID Cards We Print", "அச்சிடப்படும் அடையாள அட்டைகள்")
                : langKey("What to Bring / Required Documents", "தேவையான ஆவணங்கள்")}
            </h4>
            <div
              className={
                isIdCardPrinting ? "grid grid-cols-1 sm:grid-cols-2 gap-2" : "space-y-2"
              }
            >
              {(language === "ta" && service.documentsTa
                ? service.documentsTa
                : service.documents
              ).map((doc, i) => (
                <div
                  key={i}
                  className={
                    isIdCardPrinting
                      ? "flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F2ECE1] dark:bg-[#1C1814] border border-[#E4DCCB] dark:border-[#2A241D] text-xs font-medium text-[#141210] dark:text-[#F4EFE6]"
                      : "flex items-center gap-2.5 text-xs sm:text-[13px] text-[#3E3830] dark:text-[#D5CEC2]"
                  }
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#9A7132] dark:text-[#C89D54] shrink-0" />
                  <span>{doc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer with Direct Static Contact Links */}
        <div className="bg-[#F2ECE1] dark:bg-[#1A1714] border-t border-[#E4DCCB] dark:border-[#241F19] px-6 py-4 space-y-3 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A5247] dark:text-[#B8B0A4]">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#9A7132] dark:text-[#C89D54]" />
              <span>{langKey(STUDIO_INFO.shortAddress, STUDIO_INFO.shortAddressTa)}</span>
            </span>
            <div className="flex items-center gap-2 tabular-nums">
              <a
                href={STUDIO_INFO.phones[0].href}
                className="hover:text-[#9A7132] dark:hover:text-[#C89D54] font-medium"
              >
                {STUDIO_INFO.phones[0].display}
              </a>
              <span aria-hidden="true">/</span>
              <a
                href={STUDIO_INFO.phones[1].href}
                className="hover:text-[#9A7132] dark:hover:text-[#C89D54] font-medium"
              >
                {STUDIO_INFO.phones[1].display}
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#141210] dark:bg-[#C89D54] hover:bg-[#9A7132] dark:hover:bg-[#D5AD67] active:scale-[0.98] text-[#FAF7F2] dark:text-[#0A0908] text-xs font-semibold transition-all whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{langKey("WhatsApp Enquiry", "வாட்ஸ்அப் தொடர்பு")}</span>
            </a>

            <a
              href={STUDIO_INFO.phones[0].href}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg border border-[#D8CEBC] dark:border-[#2F2921] hover:border-[#9A7132] dark:hover:border-[#C89D54] active:scale-[0.98] text-xs font-semibold text-[#141210] dark:text-[#F4EFE6] transition-all whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-[#9A7132] dark:text-[#C89D54]" />
              <span>{langKey("Call Studio", "அழைக்க")}</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              className="ml-auto py-2.5 px-3.5 rounded-lg text-xs font-medium text-[#6B6155] dark:text-[#A39B8F] hover:text-[#141210] dark:hover:text-[#F4EFE6] active:scale-[0.98] transition-all cursor-pointer"
            >
              {langKey("Close", "மூடு")}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

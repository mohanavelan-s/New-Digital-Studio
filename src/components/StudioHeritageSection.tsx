import { MapPin, Clock, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";
import { GOOGLE_MAPS_SUMMARY, Language, STUDIO_INFO } from "../config/studioContent";

interface StudioHeritageSectionProps {
  language: Language;
  serviceCount: number;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export default function StudioHeritageSection({
  language,
  serviceCount
}: StudioHeritageSectionProps) {
  const langKey = (en: string, ta: string) => (language === "ta" ? ta : en);

  const facts = [
    {
      value: String(STUDIO_INFO.establishedYear),
      labelEn: "Serving Malayappa Nagar & Trichy since 2011",
      labelTa: "2011 முதல் மலையப்ப நகர் & திருச்சியில் சேவை"
    },
    {
      value: `5 ${langKey("Mins", "நிமிடம்")}`,
      labelEn: "Instant passport & visa prints with digital copy",
      labelTa: "உடனடி பாஸ்போர்ட் & விசா போட்டோ + டிஜிட்டல் நகல்"
    },
    {
      value: `24 ${langKey("Hrs", "மணி நேரம்")}`,
      labelEn: "Careful renewal & fresh printing of old photographs",
      labelTa: "பழைய, மங்கிய புகைப்படம் புதுப்பித்தல் & புதிய அச்சு"
    },
    {
      value: `${GOOGLE_MAPS_SUMMARY.rating} ★`,
      labelEn: `Rated across ${GOOGLE_MAPS_SUMMARY.totalReviews} Google Maps reviews`,
      labelTa: `${GOOGLE_MAPS_SUMMARY.totalReviews} கூகுள் மேப்ஸ் விமர்சனங்களின் மதிப்பீடு`
    }
  ];

  const promises = [
    {
      en: "Walk straight in — no prior appointment needed",
      ta: "முன்பதிவு இன்றி நேரடியாக ஸ்டுடியோவிற்கு வரலாம்"
    },
    {
      en: `${serviceCount} photo, framing, PVC ID & document services under one roof`,
      ta: `போட்டோ, பிரேமிங், பிவிசி கார்டு & ஆவண உதவி என ${serviceCount} சேவைகள் ஒரே இடத்தில்`
    },
    {
      en: "Open all 7 days right at Oil Mill Bus Stop, Thanjavur Road",
      ta: "தஞ்சாவூர் ரோடு ஆயில் மில் பஸ் ஸ்டாப் அருகே வாரத்தின் 7 நாட்களும் திறந்திருக்கும்"
    }
  ];

  return (
    <section
      aria-labelledby="heritage-heading"
      className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 py-14 lg:py-18 border-b border-[#DCD0BE] dark:border-[#1E1A15] bg-[#EFE5D5]/80 dark:bg-[#12100D]"
    >
      <div className="w-full space-y-10">
        {/* Top Row: Grounded Local Identity & What to Expect When You Walk In */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.42, ease: EASE_EDITORIAL }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
        >
          <div className="lg:col-span-6 space-y-3">
            <p className="text-xs font-medium text-[#9A7132] dark:text-[#C89D54] flex items-center gap-1.5">
              <MapPin aria-hidden="true" className="w-3.5 h-3.5" />
              <span>
                {langKey(
                  "Since 2011 · Oil Mill Bus Stop, Tiruchirappalli",
                  "2011 முதல் · ஆயில் மில் பஸ் ஸ்டாப், திருச்சிராப்பள்ளி"
                )}
              </span>
            </p>
            <h2
              id="heritage-heading"
              className="font-display font-semibold text-3xl sm:text-[2.25rem] text-[#26221E] dark:text-[#F4EFE6] tracking-tight leading-[1.12]"
              style={{ textWrap: "balance" }}
            >
              {langKey(
                "A familiar neighbourhood studio for portraits, frames, and everyday paperwork.",
                "புகைப்படம், பிரேமிங் மற்றும் அன்றாட ஆவண உதவிகளுக்கான உங்கள் நம்பகமான ஸ்டுடியோ."
              )}
            </h2>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <p className="text-sm sm:text-[15px] text-[#59432C] dark:text-[#B8B0A4] leading-relaxed">
              {langKey(
                "Whether a student needs passport photos in five minutes, a family brings an old treasured photograph for renewal and teak framing, or a senior citizen needs calm assistance with PAN, Aadhaar, Voter ID, or LIC policies — we handle every visit personally at our Thanjavur Road counter.",
                "மாணவர்களுக்கு 5 நிமிடங்களில் பாஸ்போர்ட் போட்டோ தேவைப்பட்டாலும், குடும்பங்களின் பழைய புகைப்படங்களை புதுப்பித்து தேக்கு மர பிரேம் செய்ய வேண்டுமானாலும், பான், ஆதார், வாக்காளர் அட்டை, பாஸ்போர்ட் அல்லது எல்ஐசி ஆலோசனை தேவைப்பட்டாலும் — தஞ்சாவூர் ரோடு கடையில் நேரில் உதவி செய்கிறோம்."
              )}
            </p>

            <ul className="space-y-2 pt-1">
              {promises.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs sm:text-[13px] font-medium text-[#26221E] dark:text-[#E8E0D3]"
                >
                  <CheckCircle2
                    aria-hidden="true"
                    className="w-4 h-4 text-[#9A7132] dark:text-[#C89D54] shrink-0 mt-0.5"
                  />
                  <span>{langKey(item.en, item.ta)}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>

        {/* Bottom Row: Grounded Studio Ledger (Hairline-Divided, Context-Rich) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.42, delay: 0.06, ease: EASE_EDITORIAL }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 pt-8 border-t border-[#DCD0BE] dark:border-[#241F19]"
        >
          {facts.map((fact, idx) => (
            <div
              key={idx}
              className={`${
                idx < 3 ? "lg:border-r border-[#DCD0BE] dark:border-[#241F19]" : ""
              } ${idx % 2 === 0 ? "pr-4" : "pl-2 sm:pl-4"} ${
                idx === 0 ? "lg:pl-0 lg:pr-6" : idx === 3 ? "lg:pl-6 lg:pr-0" : "lg:px-6"
              }`}
            >
              <span className="block font-display font-semibold text-3xl sm:text-[2.15rem] text-[#9A7132] dark:text-[#C89D54] tabular-nums leading-none">
                {fact.value}
              </span>
              <span className="block text-xs text-[#59432C] dark:text-[#A39B8F] mt-2 leading-snug">
                {langKey(fact.labelEn, fact.labelTa)}
              </span>
            </div>
          ))}
        </motion.div>

        {/* Quiet Timing Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-[#DCD0BE]/70 dark:border-[#241F19]/80 text-xs text-[#59432C] dark:text-[#A39B8F]">
          <span className="inline-flex items-center gap-2">
            <Clock aria-hidden="true" className="w-3.5 h-3.5 text-[#9A7132] dark:text-[#C89D54]" />
            <span>
              <strong className="font-semibold text-[#26221E] dark:text-[#F4EFE6]">
                {langKey(STUDIO_INFO.hours.weekdaysEn, STUDIO_INFO.hours.weekdaysTa)}:
              </strong>{" "}
              <span className="tabular-nums">{STUDIO_INFO.hours.weekdaysTime}</span>
            </span>
          </span>
          <span>
            <strong className="font-semibold text-[#26221E] dark:text-[#F4EFE6]">
              {langKey(STUDIO_INFO.hours.sundayEn, STUDIO_INFO.hours.sundayTa)}:
            </strong>{" "}
            <span className="tabular-nums">{STUDIO_INFO.hours.sundayTime}</span>
          </span>
        </div>
      </div>
    </section>
  );
}

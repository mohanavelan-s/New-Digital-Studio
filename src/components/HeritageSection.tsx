import { MapPin, Clock, Star, ExternalLink } from "lucide-react";
import { motion } from "motion/react";
import { SERVICES } from "../data";
import {
  STUDIO_INFO,
  GOOGLE_MAPS_SUMMARY,
  Language
} from "../config/studioContent";

interface HeritageSectionProps {
  language: Language;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export default function HeritageSection({ language }: HeritageSectionProps) {
  const langKey = (en: string, ta: string) => (language === "ta" ? ta : en);

  const facts = [
    {
      value: `${STUDIO_INFO.establishedYear}`,
      labelEn: "Serving Malayappa Nagar & Trichy",
      labelTa: "மலையப்ப நகர் & திருச்சியில் சேவை",
      contextEn: "Operating from Naval Building on Thanjavur Road for over a decade.",
      contextTa: "தஞ்சாவூர் ரோடு நாவல் கட்டிடத்தில் 2011 முதல் நம்பகமான நேரடி சேவை."
    },
    {
      value: langKey("5 Mins", "5 நிமிடம்"),
      labelEn: "Instant Passport & Visa Prints",
      labelTa: "உடனடி பாஸ்போர்ட் & விசா போட்டோ",
      contextEn: "Studio-lit prints cut to official size plus a digital copy on the spot.",
      contextTa: "அரசு மற்றும் சர்வதேச விசா தரத்தில் 8 பிரதிகள் + டிஜிட்டல் நகல் உடனே."
    },
    {
      value: langKey("24 Hrs", "24 மணி நேரம்"),
      labelEn: "Renewal of Old Photographs",
      labelTa: "பழைய புகைப்படம் புதுப்பித்தல்",
      contextEn: "Faded, torn, or water-worn family photos restored and reprinted with care.",
      contextTa: "மங்கிய, கிழிந்த பழைய குடும்பப் படங்களை கவனமாக புதுப்பித்து புதிய அச்சாக."
    },
    {
      value: `${SERVICES.length}`,
      labelEn: "Walk-In Services Under One Roof",
      labelTa: "ஒரே இடத்தில் நேரடி சேவைகள்",
      contextEn: "Photo prints, custom frames, PVC ID cards, PAN/Passport filing & LIC guidance.",
      contextTa: "போட்டோ பிரிண்ட், பிரேமிங், பிவிசி கார்டு, பான்/பாஸ்போர்ட் உதவி & எல்ஐசி."
    }
  ];

  return (
    <section
      id="heritage"
      aria-labelledby="heritage-heading"
      className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 py-16 lg:py-20 border-b border-[#DCD0BE] dark:border-[#1E1A15] bg-[#EFE5D5] dark:bg-[#13110E] paper-surface"
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left 5 Cols: Authentic Neighbourhood Story & Local Trichy Grounding */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
          className="lg:col-span-5 space-y-5"
        >
          <p className="text-xs font-semibold tracking-wide text-[#9A7132] dark:text-[#C89D54]">
            {langKey(
              `Since ${STUDIO_INFO.establishedYear} · Oil Mill Bus Stop, Thanjavur Road`,
              `${STUDIO_INFO.establishedYear} முதல் · ஆயில் மில் பஸ் ஸ்டாப், தஞ்சாவூர் ரோடு`
            )}
          </p>

          <h2
            id="heritage-heading"
            className="font-display font-semibold text-3xl sm:text-[2.35rem] text-[#26221E] dark:text-[#F4EFE6] tracking-[-0.015em] leading-[1.12]"
            style={{ textWrap: "balance" }}
          >
            {language === "ta" ? (
              "மலையப்ப நகரின் நம்பிக்கைக்குரிய புகைப்படம் & ஆவண சேவை மையம்."
            ) : (
              <>
                A Familiar Neighbourhood Studio on{" "}
                <span className="italic font-medium text-[#9A7132] dark:text-[#C89D54]">
                  Thanjavur Road.
                </span>
              </>
            )}
          </h2>

          <p className="text-sm sm:text-[15px] text-[#3F352B] dark:text-[#C7BEB0] leading-[1.75]">
            {langKey(
              "Whether you need urgent passport photos before an exam or visa interview, a cherished family photograph renewed and framed, a PVC smart card printed from an official portal, or patient walk-in help with PAN, Voter ID, Passport, or LIC paperwork — everything happens across one approachable counter at Naval Building.",
              "தேர்வு அல்லது விசா நேர்காணலுக்கான அவசர பாஸ்போர்ட் போட்டோ, பழைய குடும்பப் புகைப்படம் புதுப்பித்தல் மற்றும் தேக்கு மர பிரேமிங், அரசு இணையதளத்தில் இருந்து பிவிசி அடையாள அட்டை பிரிண்ட், அல்லது பான், ஆதார், வாக்காளர் அட்டை, பாஸ்போர்ட், எல்ஐசி வழிகாட்டுதல் என அனைத்தும் நாவல் கட்டிடத்தில் ஒரே இடத்தில் பொறுமையாகவும் நேர்த்தியாகவும் செய்து தரப்படும்."
            )}
          </p>

          {/* Grounded Local Reassurance Line (No Pills, No Fake Claims) */}
          <div className="pt-3 border-t border-[#DCD0BE] dark:border-[#262019] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#59432C] dark:text-[#B8B0A4]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <MapPin aria-hidden="true" className="w-3.5 h-3.5 text-[#9A7132] dark:text-[#C89D54]" />
              <span>{langKey("Ground Floor, Naval Building", "தரைத்தளம், நாவல் கட்டிடம்")}</span>
            </span>
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Clock aria-hidden="true" className="w-3.5 h-3.5 text-[#9A7132] dark:text-[#C89D54]" />
              <span>{langKey("Open 7 Days · Walk-Ins Welcome", "வாரத்தின் 7 நாட்களும் நேரடி சேவை")}</span>
            </span>
          </div>

          {/* Direct Verified Google Maps Proof Line */}
          <div className="pt-1">
            <a
              href={GOOGLE_MAPS_SUMMARY.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#26221E] dark:text-[#F4EFE6] hover:text-[#9A7132] dark:hover:text-[#C89D54] transition-colors"
            >
              <Star aria-hidden="true" className="w-3.5 h-3.5 fill-[#A67C42] text-[#A67C42] dark:fill-[#C89D54] dark:text-[#C89D54]" />
              <span className="tabular-nums">
                {langKey(
                  `Rated ${GOOGLE_MAPS_SUMMARY.rating} on Google Maps (${GOOGLE_MAPS_SUMMARY.totalReviews} reviews)`,
                  `கூகுள் மேப்ஸில் ${GOOGLE_MAPS_SUMMARY.rating} மதிப்பீடு (${GOOGLE_MAPS_SUMMARY.totalReviews} விமர்சனங்கள்)`
                )}
              </span>
              <ExternalLink aria-hidden="true" className="w-3 h-3 opacity-70" />
            </a>
          </div>
        </motion.div>

        {/* Right 7 Cols: Architectural 2x2 Contextual Ledger (Grounded Real Facts, Zero Animated Vanity Counters) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.08, ease: EASE_EDITORIAL }}
          className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-px bg-[#DCD0BE] dark:bg-[#241F19] border border-[#DCD0BE] dark:border-[#241F19] rounded-xl overflow-hidden"
        >
          {facts.map((item, idx) => (
            <div
              key={idx}
              className="bg-[#FCFAF6] dark:bg-[#171411] p-6 sm:p-7 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-1.5">
                <span className="block font-display font-semibold text-3xl sm:text-[2.25rem] text-[#9A7132] dark:text-[#C89D54] tabular-nums leading-none">
                  {item.value}
                </span>
                <h3 className="text-sm font-semibold text-[#26221E] dark:text-[#F4EFE6] leading-snug pt-1">
                  {langKey(item.labelEn, item.labelTa)}
                </h3>
              </div>
              <p className="text-xs text-[#59432C] dark:text-[#A39B8F] leading-relaxed">
                {langKey(item.contextEn, item.contextTa)}
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

import { useState } from "react";
import { ChevronDown, MessageCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  Language,
  STUDIO_FAQS,
  buildWhatsAppUrl
} from "../config/studioContent";

interface WalkInFaqSectionProps {
  language: Language;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export default function WalkInFaqSection({ language }: WalkInFaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(STUDIO_FAQS[0].id);

  const langKey = (en: string, ta: string) => (language === "ta" ? ta : en);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-24 sm:scroll-mt-28 w-full px-5 sm:px-8 lg:px-12 xl:px-16 py-18 lg:py-22 border-b border-[#DCD0BE] dark:border-[#1E1A15] bg-[#FCFAF6] dark:bg-[#0D0C0A]"
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left 5 Cols: Calm Editorial Lead */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.42, ease: EASE_EDITORIAL }}
          className="lg:col-span-5 space-y-4 lg:sticky lg:top-28"
        >
          <p className="text-xs font-medium tracking-wide text-[#9A7132] dark:text-[#C89D54]">
            {langKey("Before You Visit", "வருகைக்கு முன் அறிய வேண்டியவை")}
          </p>
          <h2
            id="faq-heading"
            className="font-display font-semibold text-3xl sm:text-4xl text-[#26221E] dark:text-[#F4EFE6] tracking-tight leading-[1.12]"
          >
            {langKey("Common Walk-In Questions", "வழக்கமான கேள்விகள்")}
          </h2>
          <p className="text-sm text-[#59432C] dark:text-[#A39B8F] leading-relaxed max-w-md">
            {langKey(
              "Practical answers on photo timings, sending print files via WhatsApp, PVC ID cards, and finding our studio on Thanjavur Road.",
              "போட்டோ நேரம், வாட்ஸ்அப்பில் கோப்புகளை அனுப்புவது, பிவிசி அடையாள அட்டைகள் மற்றும் தஞ்சாவூர் ரோடு முகவரி குறித்த எளிய விளக்கங்கள்."
            )}
          </p>

          <div className="pt-2">
            <a
              href={buildWhatsAppUrl(
                "Hello New Digital Photos, I have a quick question before visiting the studio."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 py-2.5 px-4 rounded-lg border border-[#DCD0BE] dark:border-[#2A241D] hover:border-[#9A7132] dark:hover:border-[#C89D54] bg-[#F7F3EB] dark:bg-[#141210] text-xs font-semibold text-[#26221E] dark:text-[#F4EFE6] transition-colors whitespace-nowrap"
            >
              <MessageCircle
                aria-hidden="true"
                className="w-3.5 h-3.5 text-[#9A7132] dark:text-[#C89D54]"
              />
              <span>
                {langKey("Ask a Question on WhatsApp", "வாட்ஸ்அப்பில் கேட்க")}
              </span>
            </a>
          </div>
        </motion.div>

        {/* Right 7 Cols: Clean Hairline Accordion */}
        <div className="lg:col-span-7 divide-y divide-[#DCD0BE] dark:divide-[#241F19] border-y border-[#DCD0BE] dark:border-[#241F19]">
          {STUDIO_FAQS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group focus:outline-none"
                >
                  <span
                    className={`font-display font-semibold text-xl sm:text-[1.35rem] leading-snug transition-colors ${
                      isOpen
                        ? "text-[#9A7132] dark:text-[#C89D54]"
                        : "text-[#26221E] dark:text-[#F4EFE6] group-hover:text-[#9A7132] dark:group-hover:text-[#C89D54]"
                    }`}
                  >
                    {langKey(item.questionEn, item.questionTa)}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`w-4 h-4 text-[#9A7132] dark:text-[#C89D54] shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : "rotate-0"
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${item.id}`}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 pr-6 text-sm text-[#59432C] dark:text-[#B8B0A4] leading-relaxed">
                        {langKey(item.answerEn, item.answerTa)}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

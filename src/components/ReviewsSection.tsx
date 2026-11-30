import { useState } from "react";
import { Star, MapPin, ExternalLink, UserRound } from "lucide-react";
import { motion } from "motion/react";
import {
  GOOGLE_MAPS_REVIEWS,
  GOOGLE_MAPS_SUMMARY,
  GoogleMapsReview,
  Language
} from "../config/studioContent";

interface ReviewsSectionProps {
  language: Language;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export default function ReviewsSection({ language }: ReviewsSectionProps) {
  const [hoveredCardKey, setHoveredCardKey] = useState<string | null>(null);
  const [isTrackHovered, setIsTrackHovered] = useState(false);
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

  const langKey = (en: string, ta: string) => (language === "ta" ? ta : en);

  // Repeat the 3 strictly verbatim Google Maps review entries cleanly across two identical halves
  // so the 50% CSS marquee track scrolls smoothly at wide viewports without inventing any content.
  const halfSet = [
    ...GOOGLE_MAPS_REVIEWS.map((review) => ({
      review,
      instanceKey: `${review.id}-a1`
    })),
    ...GOOGLE_MAPS_REVIEWS.map((review) => ({
      review,
      instanceKey: `${review.id}-a2`
    }))
  ];

  const marqueeItems: Array<{ review: GoogleMapsReview; instanceKey: string }> = [
    ...halfSet,
    ...GOOGLE_MAPS_REVIEWS.map((review) => ({
      review,
      instanceKey: `${review.id}-b1`
    })),
    ...GOOGLE_MAPS_REVIEWS.map((review) => ({
      review,
      instanceKey: `${review.id}-b2`
    }))
  ];

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="scroll-mt-24 sm:scroll-mt-28 w-full py-18 lg:py-22 border-b border-[#DCD0BE] dark:border-[#1E1A15] bg-[#F7F3EB] dark:bg-[#0C0B09] overflow-hidden"
    >
      {/* Full-Width Section Header */}
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 mb-9 lg:mb-11">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.42, ease: EASE_EDITORIAL }}
            className="space-y-2 max-w-2xl"
          >
            <p className="text-xs font-medium text-[#9A7132] dark:text-[#C89D54] flex flex-wrap items-center gap-2">
              <MapPin aria-hidden="true" className="w-3.5 h-3.5" />
              <span>
                {langKey("Google Maps · Tiruchirappalli", "கூகுள் மேப்ஸ் · திருச்சிராப்பள்ளி")}
              </span>
              <span aria-hidden="true" className="opacity-45">
                ·
              </span>
              <span className="text-[#59432C] dark:text-[#A39B8F]">
                {langKey(
                  "Hover any review to pause & highlight",
                  "நிறுத்திப் படிக்க விமர்சனத்தின் மீது சுட்டியை வைக்கவும்"
                )}
              </span>
            </p>

            <h2
              id="reviews-heading"
              className="font-display font-semibold text-3xl sm:text-4xl text-[#26221E] dark:text-[#F4EFE6] tracking-tight leading-[1.12]"
            >
              {langKey(
                "What Customers Wrote on Google Maps",
                "கூகுள் மேப்ஸில் வாடிக்கையாளர்கள் எழுதியது"
              )}
            </h2>

            <p className="text-sm text-[#59432C] dark:text-[#A39B8F] leading-relaxed pt-0.5">
              {langKey(
                "Exact, unedited public review excerpts taken directly from our Google Maps listing at Naval Building, Oil Mill Bus Stop.",
                "நாவல் கட்டிடம், ஆயில் மில் பஸ் ஸ்டாப் கூகுள் மேப்ஸ் பக்கத்திலிருந்து மாற்றமின்றி எடுக்கப்பட்ட வாடிக்கையாளர்களின் நேரடி கருத்துக்கள்."
              )}
            </p>
          </motion.div>

          {/* Verified Google Maps Rating Summary & Direct Link */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.42, delay: 0.06, ease: EASE_EDITORIAL }}
            className="flex flex-wrap items-center gap-4 sm:gap-5 px-5 py-3.5 rounded-xl bg-[#FCFAF6] dark:bg-[#141210] border border-[#DCD0BE] dark:border-[#241F19] self-start lg:self-end"
          >
            <div className="flex items-center gap-3">
              <span className="font-display font-semibold text-3xl sm:text-4xl text-[#26221E] dark:text-[#F4EFE6] tabular-nums leading-none">
                {GOOGLE_MAPS_SUMMARY.rating}
              </span>
              <div className="space-y-1">
                <div
                  className="flex items-center gap-0.5 text-[#A67C42] dark:text-[#C89D54]"
                  aria-label={`${GOOGLE_MAPS_SUMMARY.rating} out of 5 stars on Google Maps`}
                >
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      aria-hidden="true"
                      className="w-3.5 h-3.5 fill-current"
                    />
                  ))}
                </div>
                <p className="text-xs font-medium text-[#59432C] dark:text-[#A39B8F] tabular-nums">
                  {langKey(
                    `${GOOGLE_MAPS_SUMMARY.totalReviews} Google Maps reviews`,
                    `${GOOGLE_MAPS_SUMMARY.totalReviews} கூகுள் மேப்ஸ் விமர்சனங்கள்`
                  )}
                </p>
              </div>
            </div>

            <span
              aria-hidden="true"
              className="hidden sm:block w-px h-8 bg-[#DCD0BE] dark:bg-[#262019]"
            />

            <a
              href={GOOGLE_MAPS_SUMMARY.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#26221E] dark:bg-[#C89D54] hover:bg-[#9A7132] dark:hover:bg-[#D5AD67] text-[#FCFAF6] dark:text-[#0C0B09] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <span>
                {langKey("Read all 104 on Google Maps", "அனைத்து 104 விமர்சனங்களையும் காண்க")}
              </span>
              <ExternalLink aria-hidden="true" className="w-3.5 h-3.5" />
            </a>
          </motion.div>
        </div>
      </div>

      {/* Auto-Scrolling Horizontal Marquee Strip (Pauses on Hover, Highlights Hovered Review) */}
      <div
        className="relative w-full"
        onMouseEnter={() => setIsTrackHovered(true)}
        onMouseLeave={() => {
          setIsTrackHovered(false);
          setHoveredCardKey(null);
        }}
      >
        {/* Subtle Edge Fade Masks matching the warm ivory / obsidian background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 sm:w-16 lg:w-24 bg-gradient-to-r from-[#F7F3EB] dark:from-[#0C0B09] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 sm:w-16 lg:w-24 bg-gradient-to-l from-[#F7F3EB] dark:from-[#0C0B09] to-transparent"
        />

        <div
          role="region"
          aria-label={langKey(
            "Verbatim customer reviews from Google Maps",
            "கூகுள் மேப்ஸ் வாடிக்கையாளர் விமர்சனங்கள்"
          )}
          className={`reviews-marquee-track gap-5 sm:gap-6 py-4 px-5 sm:px-8 ${
            isTrackHovered || hoveredCardKey !== null ? "reviews-marquee-paused" : ""
          }`}
        >
          {marqueeItems.map(({ review, instanceKey }) => {
            const isHovered = hoveredCardKey === instanceKey;
            const isAnotherHovered = hoveredCardKey !== null && !isHovered;

            return (
              <article
                key={instanceKey}
                onMouseEnter={() => setHoveredCardKey(instanceKey)}
                onMouseLeave={() => setHoveredCardKey(null)}
                onFocus={() => setHoveredCardKey(instanceKey)}
                onBlur={() => setHoveredCardKey(null)}
                className={`group relative w-[310px] sm:w-[375px] lg:w-[410px] shrink-0 rounded-xl p-6 flex flex-col justify-between transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isHovered
                    ? "bg-[#FCFAF6] dark:bg-[#191612] border-2 border-[#9A7132] dark:border-[#C89D54] -translate-y-1.5 shadow-[0_20px_40px_-16px_rgba(89,67,44,0.28)] dark:shadow-[0_20px_40px_-16px_rgba(200,157,84,0.2)] z-20"
                    : "bg-[#FCFAF6]/90 dark:bg-[#141210] border border-[#DCD0BE] dark:border-[#241F19] hover:border-[#9A7132] dark:hover:border-[#C89D54]"
                } ${isAnotherHovered ? "opacity-65" : "opacity-100"}`}
              >
                <div className="space-y-4">
                  {/* Top Row: Verified Google Avatar + Star Rating */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full overflow-hidden border border-[#DCD0BE] dark:border-[#2A241D] bg-[#EFE5D5] dark:bg-[#1F1B16] flex items-center justify-center shrink-0">
                        {!failedAvatars[review.id] ? (
                          <img
                            src={review.avatarUrl}
                            alt="Google Maps reviewer"
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedAvatars((prev) => ({ ...prev, [review.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <UserRound className="w-4 h-4 text-[#59432C] dark:text-[#C89D54]" />
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-xs font-semibold text-[#26221E] dark:text-[#F4EFE6]">
                          {langKey(review.sourceLabelEn, review.sourceLabelTa)}
                        </p>
                        <div
                          className="flex items-center gap-0.5 text-[#A67C42] dark:text-[#C89D54]"
                          aria-label={`${review.rating} out of 5 stars`}
                        >
                          {Array.from({ length: review.rating }).map((_, idx) => (
                            <Star
                              key={idx}
                              aria-hidden="true"
                              className="w-3.5 h-3.5 fill-current"
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <span className="text-[11px] font-medium text-[#59432C] dark:text-[#A39B8F]">
                      5.0 ★
                    </span>
                  </div>

                  {/* Strictly Verbatim Google Maps Quote */}
                  <blockquote className="font-display text-xl sm:text-[1.45rem] font-medium text-[#26221E] dark:text-[#F4EFE6] leading-snug pt-1">
                    “{review.exactText}”
                  </blockquote>
                </div>

                {/* Bottom Footer Link directly to Google Maps */}
                <div className="pt-4 mt-6 border-t border-[#DCD0BE]/80 dark:border-[#241F19] flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#59432C] dark:text-[#A39B8F]">
                    {langKey("Verbatim from Google Maps", "கூகுள் மேப்ஸின் நேரடி விமர்சனம்")}
                  </span>

                  <a
                    href={review.contributorUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1 font-semibold transition-colors ${
                      isHovered
                        ? "text-[#9A7132] dark:text-[#C89D54] underline underline-offset-4"
                        : "text-[#59432C] dark:text-[#A39B8F] hover:text-[#9A7132] dark:hover:text-[#C89D54]"
                    }`}
                  >
                    <span>{langKey("Verify", "சரிபார்க்க")}</span>
                    <ExternalLink aria-hidden="true" className="w-3 h-3" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

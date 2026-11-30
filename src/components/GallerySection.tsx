import { useState, useEffect, useRef } from "react";
import { Camera, X, ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  PORTFOLIO_SHOWCASE,
  ShowcaseItem,
  GalleryCategory,
  Language
} from "../config/studioContent";

interface GallerySectionProps {
  language: Language;
  onOpenServiceById: (serviceId: string) => void;
}

const GALLERY_FILTERS: { id: GalleryCategory; labelEn: string; labelTa: string }[] = [
  { id: "All", labelEn: "All Plates", labelTa: "அனைத்தும்" },
  { id: "Framing", labelEn: "Framing", labelTa: "பிரேமிங்" },
  { id: "Portraiture", labelEn: "Portraiture", labelTa: "புகைப்படம்" },
  { id: "Renewal", labelEn: "Photo Renewal", labelTa: "புதுப்பித்தல்" },
  { id: "Advisory", labelEn: "Filing & Advisory", labelTa: "விண்ணப்ப மையம்" }
];

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export default function GallerySection({ language, onOpenServiceById }: GallerySectionProps) {
  const [activeFilter, setActiveFilter] = useState<GalleryCategory>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const filterTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const langKey = (en: string, ta: string) => (language === "ta" ? ta : en);

  const visibleItems: ShowcaseItem[] =
    activeFilter === "All"
      ? PORTFOLIO_SHOWCASE
      : PORTFOLIO_SHOWCASE.filter((item) => item.filterCategory === activeFilter);

  const currentLightboxItem =
    lightboxIndex !== null && visibleItems[lightboxIndex] ? visibleItems[lightboxIndex] : null;

  // Keyboard navigation & body scroll lock for Lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visibleItems.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxIndex, visibleItems.length]);

  const handleFilterChange = (category: GalleryCategory) => {
    setActiveFilter(category);
    setLightboxIndex(null);
    const btn = filterTabRefs.current[category];
    if (btn && typeof btn.scrollIntoView === "function") {
      btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  };

  const renderOverlayPlate = (
    item: ShowcaseItem,
    idx: number,
    containerClass: string,
    titleClass: string
  ) => (
    <motion.figure
      layout="position"
      key={item.id}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: 0.48,
        delay: idx * 0.06,
        ease: EASE_EDITORIAL
      }}
      onClick={() => setLightboxIndex(idx)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setLightboxIndex(idx);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`${langKey("Inspect", "பார்க்க")} ${language === "ta" ? item.titleTa : item.title}`}
      className={`${containerClass} group relative rounded-xl overflow-hidden border border-[#E4DCCB] dark:border-[#241F19] hover:border-[#C89D54] dark:hover:border-[#C89D54] bg-[#141210] flex flex-col justify-between cursor-pointer transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#C89D54]`}
    >
      {!failedImages[item.id] ? (
        <img
          src={item.image}
          alt={item.alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
          className="absolute inset-0 w-full h-full object-cover will-change-transform group-hover:scale-[1.045] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#1A1714] text-[#C89D54]">
          <Camera className="w-8 h-8 opacity-80" />
          <span className="text-xs text-[#E4DCCB]">
            {language === "ta" ? item.titleTa : item.title}
          </span>
        </div>
      )}

      {/* Measured Contrast Scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/28 to-black/10 group-hover:from-black/90 transition-colors duration-300"
      />

      {/* Top Subtle Plate Index & Expand Cue */}
      <div className="relative z-10 p-5 sm:p-6 flex items-center justify-between text-xs text-white/85">
        <span className="font-display italic text-sm tracking-wide text-[#E7C98F]">
          {langKey("Plate", "படம்")} {item.plateNumber}
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white/80 group-hover:text-[#E7C98F] transition-colors">
          <span>{langKey("View", "விரிவாக்கு")}</span>
          <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>

      {/* Bottom Editorial Caption with Subtle Lift Transition */}
      <figcaption className="relative z-10 p-5 sm:p-7 text-white space-y-1.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
        <div className="text-xs text-[#E7C98F] flex flex-wrap items-center gap-2">
          <span className="font-medium">
            {language === "ta" ? item.categoryTa : item.category}
          </span>
          <span aria-hidden="true" className="opacity-60">
            ·
          </span>
          <span className="text-[#EAE2D3]/90 tabular-nums">
            {language === "ta" ? item.specsTa : item.specs}
          </span>
        </div>
        <h3 className={`font-display font-semibold leading-tight text-white ${titleClass}`}>
          {language === "ta" ? item.titleTa : item.title}
        </h3>
        <p className="text-xs sm:text-[13px] text-white/80 max-w-xl leading-relaxed pt-0.5 opacity-90 group-hover:opacity-100 transition-opacity">
          {language === "ta" ? item.captionTa : item.caption}
        </p>
      </figcaption>
    </motion.figure>
  );

  // Editorial Split Feature Plate (Alternates visual rhythm from image-overlay cards)
  const renderEditorialSplitPlate = (item: ShowcaseItem, idx: number) => (
    <motion.figure
      layout="position"
      key={item.id}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: 0.48,
        delay: idx * 0.06,
        ease: EASE_EDITORIAL
      }}
      className="lg:col-span-12 grid grid-cols-1 lg:grid-cols-12 rounded-xl overflow-hidden border border-[#E4DCCB] dark:border-[#241F19] hover:border-[#C89D54] dark:hover:border-[#C89D54] bg-[#FAF7F2] dark:bg-[#141210] transition-colors duration-200 group"
    >
      {/* Left 7 Cols: Clickable Photograph */}
      <div
        onClick={() => setLightboxIndex(idx)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setLightboxIndex(idx);
          }
        }}
        tabIndex={0}
        role="button"
        aria-label={`${langKey("Inspect", "பார்க்க")} ${language === "ta" ? item.titleTa : item.title}`}
        className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[340px] bg-[#141210] overflow-hidden cursor-pointer"
      >
        {!failedImages[item.id] ? (
          <img
            src={item.image}
            alt={item.alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
            className="w-full h-full object-cover will-change-transform group-hover:scale-[1.045] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#1A1714] text-[#C89D54]">
            <Camera className="w-8 h-8 opacity-80" />
          </div>
        )}
        <span className="absolute top-4 left-4 px-2.5 py-1 rounded-md bg-black/60 text-[#E7C98F] font-display italic text-sm">
          {langKey("Plate", "படம்")} {item.plateNumber}
        </span>
      </div>

      {/* Right 5 Cols: Clean Warm Ivory Editorial Monograph Panel */}
      <figcaption className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
        <div className="space-y-3">
          <div className="text-xs text-[#9A7132] dark:text-[#C89D54] flex flex-wrap items-center gap-2">
            <span className="font-semibold">
              {language === "ta" ? item.categoryTa : item.category}
            </span>
            <span aria-hidden="true" className="opacity-50">
              ·
            </span>
            <span className="text-[#6B6155] dark:text-[#A39B8F] tabular-nums">
              {language === "ta" ? item.specsTa : item.specs}
            </span>
          </div>

          <h3 className="font-display font-semibold text-2xl sm:text-3xl leading-tight text-[#141210] dark:text-[#F4EFE6]">
            {language === "ta" ? item.titleTa : item.title}
          </h3>

          <p className="text-xs sm:text-sm text-[#5A5247] dark:text-[#B8B0A4] leading-relaxed">
            {language === "ta" ? item.captionTa : item.caption}
          </p>
        </div>

        <div className="pt-4 border-t border-[#E4DCCB] dark:border-[#241F19] flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setLightboxIndex(idx)}
            className="inline-flex items-center gap-1.5 py-2 px-4 rounded-lg bg-[#141210] dark:bg-[#C89D54] hover:bg-[#9A7132] dark:hover:bg-[#D5AD67] text-[#FAF7F2] dark:text-[#0A0908] text-xs font-semibold active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            <span>{langKey("Inspect Plate", "படத்தைப் பார்க்க")}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onOpenServiceById(item.serviceId)}
            className="inline-flex items-center gap-1 py-2 px-3.5 rounded-lg border border-[#E4DCCB] dark:border-[#2A241D] hover:border-[#9A7132] dark:hover:border-[#C89D54] text-xs font-medium text-[#141210] dark:text-[#F4EFE6] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            <span>{langKey("Related Service", "தொடர்புடைய சேவை")}</span>
          </button>
        </div>
      </figcaption>
    </motion.figure>
  );

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="scroll-mt-24 sm:scroll-mt-28 w-full px-5 sm:px-8 lg:px-12 xl:px-16 py-18 lg:py-22 border-b border-[#DCD0BE] dark:border-[#1E1A15] bg-[#EFE5D5]/70 dark:bg-[#110F0C]"
    >
      <div className="w-full space-y-9">
        {/* Section Header + Horizontally Scrollable Filter Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.42, ease: EASE_EDITORIAL }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="space-y-1.5 max-w-xl">
            <p className="text-xs font-medium tracking-wide text-[#9A7132] dark:text-[#C89D54]">
              {langKey("Inside Our Work", "எங்கள் ஸ்டுடியோ பணிகள்")}
            </p>
            <h2
              id="gallery-heading"
              className="font-display font-semibold text-3xl sm:text-4xl text-[#26221E] dark:text-[#F4EFE6] tracking-tight leading-[1.12]"
            >
              {langKey("Featured Work & Craft", "சிறப்பு சேவைகள் & நேர்த்தி")}
            </h2>
            <p className="text-sm text-[#59432C] dark:text-[#A39B8F] leading-relaxed pt-0.5">
              {langKey(
                "Click any photograph to inspect it closely or open the matching walk-in service details.",
                "புகைப்படங்களைத் தெளிவாகப் பார்க்கவும், தொடர்புடைய சேவை விவரங்களை அறியவும் எந்த படத்தையும் கிளிக் செய்யவும்."
              )}
            </p>
          </div>

          {/* Gallery Category Tabs */}
          <div className="relative max-w-full">
            <div
              role="tablist"
              aria-label={langKey("Filter featured studio work", "படைப்புகளை வடிகட்டு")}
              className="flex items-center gap-1 overflow-x-auto no-scrollbar overscroll-x-contain border-b border-[#E4DCCB] dark:border-[#241F19]"
            >
              {GALLERY_FILTERS.map((filter) => {
                const isActive = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    ref={(el) => {
                      filterTabRefs.current[filter.id] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleFilterChange(filter.id)}
                    className={`relative min-h-[40px] px-3.5 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? "text-[#141210] dark:text-[#F4EFE6] font-semibold"
                        : "text-[#6B6155] dark:text-[#A39B8F] hover:text-[#141210] dark:hover:text-[#F4EFE6]"
                    }`}
                  >
                    <span>{langKey(filter.labelEn, filter.labelTa)}</span>
                    {isActive && (
                      <motion.span
                        layoutId="gallery-filter-underline"
                        transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
                        className="absolute bottom-0 inset-x-2 h-[2px] bg-[#9A7132] dark:bg-[#C89D54]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Curated Editorial Composition with Alternating Proportions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
          <AnimatePresence mode="popLayout">
            {visibleItems.map((item, idx) => {
              // Single filtered plate view
              if (visibleItems.length === 1) {
                return renderEditorialSplitPlate(item, idx);
              }

              // Plate 01: Full-width commanding wide lead monograph
              if (idx === 0) {
                return renderOverlayPlate(
                  item,
                  idx,
                  "lg:col-span-12 aspect-[16/10] sm:aspect-[21/10] min-h-[290px] sm:min-h-[360px] lg:min-h-[420px]",
                  "text-2xl sm:text-4xl"
                );
              }

              // Plate 02: Upright portrait-proportioned gallery frame
              if (idx === 1) {
                return renderOverlayPlate(
                  item,
                  idx,
                  "lg:col-span-5 aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto lg:min-h-[400px]",
                  "text-2xl sm:text-[1.75rem]"
                );
              }

              // Plate 03: Wide archival print frame with subtle editorial rhythm
              if (idx === 2) {
                return renderOverlayPlate(
                  item,
                  idx,
                  "lg:col-span-7 aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[400px]",
                  "text-2xl sm:text-3xl"
                );
              }

              // Plate 04: Editorial 2-column split feature (breaks card-overlay repetition)
              return renderEditorialSplitPlate(item, idx);
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Accessible Full-Resolution Lightbox Modal */}
      <AnimatePresence>
        {currentLightboxItem && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
            className="fixed inset-0 z-50 bg-black/88 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            onClick={() => setLightboxIndex(null)}
          >
            <motion.div
              key={currentLightboxItem.id}
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#FAF7F2] dark:bg-[#141210] border border-[#E4DCCB] dark:border-[#2A241D] rounded-xl max-w-4xl w-full overflow-hidden shadow-2xl"
            >
              {/* Image Stage */}
              <div className="relative aspect-[16/10] sm:aspect-video bg-[#0A0908] overflow-hidden">
                <img
                  src={currentLightboxItem.image}
                  alt={currentLightboxItem.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />

                {/* Top Controls */}
                <div className="absolute top-3 inset-x-3 flex items-center justify-between">
                  <span className="px-3 py-1 rounded-md bg-black/65 text-[#EAE2D3] text-xs tabular-nums">
                    {String(lightboxIndex + 1).padStart(2, "0")} /{" "}
                    {String(visibleItems.length).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(null)}
                    aria-label={langKey("Close gallery preview", "படத்தை மூடு")}
                    className="w-10 h-10 rounded-lg bg-black/70 hover:bg-black text-white flex items-center justify-center active:scale-95 transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Prev / Next Navigation Controls */}
                {visibleItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex(
                          (lightboxIndex - 1 + visibleItems.length) % visibleItems.length
                        )
                      }
                      aria-label={langKey("Previous plate", "முந்தைய படம்")}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-black/65 hover:bg-black/85 text-white flex items-center justify-center active:scale-95 transition-all cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxIndex((lightboxIndex + 1) % visibleItems.length)}
                      aria-label={langKey("Next plate", "அடுத்த படம்")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-black/65 hover:bg-black/85 text-white flex items-center justify-center active:scale-95 transition-all cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Editorial Caption & Related Service Action */}
              <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs text-[#9A7132] dark:text-[#C89D54] flex flex-wrap items-center gap-2">
                    <span className="font-medium">
                      {language === "ta"
                        ? currentLightboxItem.categoryTa
                        : currentLightboxItem.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {language === "ta" ? currentLightboxItem.specsTa : currentLightboxItem.specs}
                    </span>
                  </div>
                  <h3
                    id="lightbox-title"
                    className="font-display font-semibold text-2xl text-[#141210] dark:text-[#F4EFE6]"
                  >
                    {language === "ta" ? currentLightboxItem.titleTa : currentLightboxItem.title}
                  </h3>
                  <p className="text-xs text-[#5A5247] dark:text-[#A39B8F] max-w-xl">
                    {language === "ta"
                      ? currentLightboxItem.captionTa
                      : currentLightboxItem.caption}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const targetId = currentLightboxItem.serviceId;
                      setLightboxIndex(null);
                      onOpenServiceById(targetId);
                    }}
                    className="py-2.5 px-4 rounded-lg bg-[#141210] dark:bg-[#C89D54] hover:bg-[#9A7132] dark:hover:bg-[#D5AD67] text-[#FAF7F2] dark:text-[#0A0908] text-xs font-semibold active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                  >
                    {langKey("Service Details", "சேவை விவரம்")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(null)}
                    className="py-2.5 px-3.5 rounded-lg border border-[#E4DCCB] dark:border-[#2A241D] hover:border-[#C89D54] text-xs font-medium text-[#141210] dark:text-[#F4EFE6] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                  >
                    {langKey("Close", "மூடு")}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

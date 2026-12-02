import { useState, useRef } from "react";
import {
  Search,
  X,
  ArrowUpRight,
  Info,
  CheckCircle2,
  MessageCircle,
  Package
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Service, CategoryFilter } from "../types";
import { Language, buildWhatsAppUrl } from "../config/studioContent";

interface ServicesSectionProps {
  services: Service[];
  language: Language;
  selectedService: Service | null;
  onSelectService: (service: Service) => void;
}

const CATEGORIES: CategoryFilter[] = [
  "All",
  "Photo Services",
  "Government Services",
  "Insurance Services",
  "Vestige & Business"
];

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export default function ServicesSection({
  services,
  language,
  selectedService,
  onSelectService
}: ServicesSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredServiceId, setHoveredServiceId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const tabButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const langKey = (en: string, ta: string) => (language === "ta" ? ta : en);

  const getCategoryLabel = (cat: CategoryFilter) => {
    if (language === "ta") {
      switch (cat) {
        case "All":
          return "அனைத்தும்";
        case "Photo Services":
          return "புகைப்படம்";
        case "Government Services":
          return "விண்ணப்ப உதவி";
        case "Insurance Services":
          return "காப்பீடு";
        case "Vestige & Business":
          return "வெஸ்டிஜ்";
      }
    }
    switch (cat) {
      case "All":
        return "All Services";
      case "Government Services":
        return "Filing Assistance";
      default:
        return cat;
    }
  };

  const getServiceCategoryDisplay = (service: Service) => {
    if (service.category === "Government Services") {
      return language === "ta" ? "அரசு விண்ணப்ப உதவி" : "Application Assistance";
    }
    if (service.category === "Vestige & Business") {
      return language === "ta" ? "சுயாதீன வெஸ்டிஜ் விநியோகஸ்தர்" : "Independent Vestige Distributor";
    }
    return language === "ta" ? service.categoryTa || service.category : service.category;
  };

  const handleCategorySelect = (cat: CategoryFilter) => {
    setSelectedCategory(cat);
    const btn = tabButtonRefs.current[cat];
    if (btn && typeof btn.scrollIntoView === "function") {
      btn.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest"
      });
    }
  };

  const filteredServices = services.filter((s) => {
    const matchesCategory = selectedCategory === "All" || s.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return matchesCategory;
    return (
      matchesCategory &&
      (s.name.toLowerCase().includes(q) ||
        (s.nameTa && s.nameTa.toLowerCase().includes(q)) ||
        s.description.toLowerCase().includes(q) ||
        (s.descriptionTa && s.descriptionTa.toLowerCase().includes(q)) ||
        s.category.toLowerCase().includes(q) ||
        s.documents.some((d) => d.toLowerCase().includes(q)))
    );
  });

  const showGovNotice =
    selectedCategory === "Government Services" ||
    (selectedCategory === "All" && searchQuery.trim().length === 0);

  const showVestigeNotice = selectedCategory === "Vestige & Business";

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="scroll-mt-24 sm:scroll-mt-28 w-full px-5 sm:px-8 lg:px-12 xl:px-16 py-18 lg:py-22 border-b border-[#DCD0BE] dark:border-[#1E1A15] bg-[#FCFAF6] dark:bg-[#0D0C0A]"
    >
      <div className="w-full space-y-7 sm:space-y-8">
        {/* Section Heading & Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.42, ease: EASE_EDITORIAL }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-5"
        >
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#9A7132] dark:text-[#C89D54]">
              {langKey("Walk-In Services Directory · Tiruchirappalli", "நேரடி சேவைகள் பட்டியல் · திருச்சி")}
            </p>
            <h2
              id="services-heading"
              className="font-display font-semibold text-3xl sm:text-4xl text-[#26221E] dark:text-[#F4EFE6] tracking-tight leading-[1.12]"
            >
              {langKey("Photography, Framing & Document Desk", "புகைப்படம், பிரேமிங் & ஆவண உதவி மையம்")}
            </h2>
            <p className="text-sm text-[#59432C] dark:text-[#A39B8F] leading-relaxed pt-0.5">
              {langKey(
                "Select any service to see turnaround time, what to bring before you visit, or message us directly on WhatsApp.",
                "சேவைக்கு ஆகும் நேரம் மற்றும் நீங்கள் கொண்டு வர வேண்டிய ஆவணங்களை அறிய எந்த சேவையையும் கிளிக் செய்யவும்."
              )}
            </p>
          </div>

          {/* Search Field */}
          <div className="relative w-full md:w-80 lg:w-96 shrink-0">
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-[#9A7132] dark:text-[#C89D54] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label={langKey("Search studio services", "சேவைகளைத் தேடு")}
              placeholder={langKey(
                "Search passport, frame, RC, PAN, Voter ID...",
                "பாஸ்போர்ட், பிரேம், ஆதார், பான், வாக்காளர் அட்டை..."
              )}
              className="w-full min-h-[44px] sm:min-h-[42px] pl-10 pr-10 py-2.5 text-base sm:text-xs rounded-lg border border-[#DCD0BE] dark:border-[#2A241D] bg-[#F7F3EB] dark:bg-[#141210] text-[#26221E] dark:text-[#F4EFE6] placeholder-[#7A6B5B] focus:outline-none focus:border-[#9A7132] dark:focus:border-[#C89D54] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label={langKey("Clear search", "தேடலை அழி")}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-md text-[#59432C] hover:text-[#26221E] dark:hover:text-[#F4EFE6] cursor-pointer"
              >
                <X className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              </button>
            )}
          </div>
        </motion.div>

        {/* Horizontally Scrollable Category Bar on Mobile, Contained Segmented Bar on Desktop */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="relative max-w-full">
            <div
              aria-hidden="true"
              className="pointer-events-none sm:hidden absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#FAF7F2] dark:from-[#0A0908] to-transparent z-10 rounded-r-lg"
            />
            <div
              role="tablist"
              aria-label={langKey("Service categories", "சேவை வகைகள்")}
              className="flex items-center gap-1.5 sm:gap-1 p-1.5 sm:p-1 bg-[#F2ECE1]/85 dark:bg-[#141210] rounded-lg border border-[#E4DCCB] dark:border-[#241F19] overflow-x-auto no-scrollbar overscroll-x-contain snap-x snap-mandatory pr-8 sm:pr-1"
            >
              {CATEGORIES.map((cat) => {
                const count =
                  cat === "All"
                    ? services.length
                    : services.filter((s) => s.category === cat).length;
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    ref={(el) => {
                      tabButtonRefs.current[cat] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleCategorySelect(cat)}
                    className={`relative snap-start min-h-[40px] sm:min-h-0 px-4 sm:px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 active:scale-[0.97] cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? "text-[#FAF7F2] dark:text-[#0A0908] font-semibold"
                        : "text-[#6B6155] dark:text-[#A39B8F] hover:text-[#141210] dark:hover:text-[#F4EFE6]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="service-category-active"
                        transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
                        className="absolute inset-0 bg-[#141210] dark:bg-[#C89D54] rounded-md"
                      />
                    )}
                    <span className="relative z-10">{getCategoryLabel(cat)}</span>
                    <span className="relative z-10 ml-1.5 tabular-nums text-[11px] opacity-75">
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-xs text-[#6B6155] dark:text-[#A39B8F] tabular-nums shrink-0">
            {langKey(
              `Showing ${filteredServices.length} of ${services.length} services`,
              `${services.length}-இல் ${filteredServices.length} சேவைகள்`
            )}
          </p>
        </div>

        {/* Clear Distinction Notice for Independent Application Assistance & Vestige Distributor */}
        <AnimatePresence initial={false}>
          {(showGovNotice || showVestigeNotice) && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="flex items-start gap-2.5 px-4 py-3 rounded-lg bg-[#F2ECE1]/70 dark:bg-[#141210] border border-[#E4DCCB] dark:border-[#241F19] text-xs text-[#5A5247] dark:text-[#B8B0A4] leading-relaxed"
            >
              <Info
                aria-hidden="true"
                className="w-4 h-4 text-[#9A7132] dark:text-[#C89D54] shrink-0 mt-0.5"
              />
              <p>
                {showVestigeNotice
                  ? langKey(
                      "Note: Vestige wellness products and part-time business guidance are provided by an independent Vestige distributor at New Digital Photos — we do not represent the official Vestige corporate authority.",
                      "குறிப்பு: வெஸ்டிஜ் தயாரிப்புகள் மற்றும் பகுதி நேர தொழில் வழிகாட்டுதல் நியூ டிஜிட்டல் போட்டோஸின் சுயாதீன வெஸ்டிஜ் விநியோகஸ்தரால் (Independent Distributor) வழங்கப்படுகின்றன — நாங்கள் வெஸ்டிஜ் நிறுவனத்தின் அதிகாரப்பூர்வ தலைமை நிர்வாகம் அல்ல."
                    )
                  : langKey(
                      "Note: PAN, Aadhaar, Voter ID, and Passport entries are independent private application filing & document assistance services provided at our studio (not an official government authority), and Vestige offerings are facilitated as an independent Vestige distributor.",
                      "குறிப்பு: பான், ஆதார், வாக்காளர் அட்டை மற்றும் பாஸ்போர்ட் சேவைகள் எங்கள் ஸ்டுடியோவால் வழங்கப்படும் தனியார் விண்ணப்ப உதவி சேவைகளாகும் (அரசு அலுவலகம் அல்ல), மேலும் வெஸ்டிஜ் சேவைகள் சுயாதீன வெஸ்டிஜ் விநியோகஸ்தரால் வழங்கப்படுகின்றன."
                    )}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty State */}
        {filteredServices.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="py-16 text-center space-y-4 border border-dashed border-[#DFD5C2] dark:border-[#2A241D] rounded-xl px-4"
          >
            <p className="font-display text-2xl text-[#141210] dark:text-[#F4EFE6]">
              {langKey("No matching services found", "பொருந்தும் சேவைகள் இல்லை")}
            </p>
            <p className="text-xs text-[#6B6155] dark:text-[#A39B8F]">
              {langKey(
                "Try searching with a different keyword or browse all studio categories.",
                "வேறு வார்த்தையைத் தேடவும் அல்லது அனைத்து சேவைகளையும் காண்க."
              )}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
              className="px-5 py-2.5 rounded-lg bg-[#141210] dark:bg-[#C89D54] text-[#FAF7F2] dark:text-[#0A0908] text-xs font-semibold active:scale-[0.98] transition-transform cursor-pointer"
            >
              {langKey("Reset filters", "வடிகட்டியை மீட்டமை")}
            </button>
          </motion.div>
        ) : (
          /* Full-Width Split: Far-Left Unboxed Service Topics Index + Full-Screen Service Grid */
          <div className="flex flex-col lg:flex-row gap-8 xl:gap-12 items-start">
            {/* FAR-LEFT SERVICE TOPICS INDEX (Unboxed, just the topics, left scrollbar, hover animation highlight, click opens details) */}
            <aside
              aria-label={langKey("Service Topics", "சேவை தலைப்புகள்")}
              className="hidden lg:block lg:w-64 xl:w-72 shrink-0 lg:sticky lg:top-24"
            >
              <div className="left-scrollbar max-h-[540px] overflow-y-auto pl-3 pr-1">
                <ul className="space-y-0.5">
                  {filteredServices.map((service) => {
                    const isHighlighted =
                      hoveredServiceId === service.id || selectedService?.id === service.id;
                    return (
                      <li key={service.id}>
                        <a
                          href={`/services/${service.id}`}
                          onMouseEnter={() => setHoveredServiceId(service.id)}
                          onMouseLeave={() => setHoveredServiceId(null)}
                          onFocus={() => setHoveredServiceId(service.id)}
                          onBlur={() => setHoveredServiceId(null)}
                          onClick={(e) => {
                            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                              e.preventDefault();
                              onSelectService(service);
                            }
                          }}
                          className={`relative block w-full text-left px-3.5 py-2.5 rounded-lg transition-all duration-200 cursor-pointer overflow-hidden ${
                            isHighlighted
                              ? "text-[#FAF7F2] dark:text-[#0A0908] font-semibold translate-x-1"
                              : "text-[#5A5247] dark:text-[#A39B8F] hover:text-[#141210] dark:hover:text-[#F4EFE6]"
                          }`}
                        >
                          {isHighlighted && (
                            <motion.span
                              layoutId="service-topic-highlight"
                              transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
                              className="absolute inset-0 bg-[#141210] dark:bg-[#C89D54] rounded-lg"
                            />
                          )}
                          <span className="relative z-10 block text-xs leading-snug truncate">
                            {language === "ta" ? service.nameTa || service.name : service.name}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </aside>

            {/* SERVICE CARDS GRID (Occupies the rest of the full screen width) */}
            <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              <AnimatePresence mode="popLayout">
                {filteredServices.map((service, idx) => {
                  const isHighlighted =
                    hoveredServiceId === service.id || selectedService?.id === service.id;

                  const isInsuranceService = service.category === "Insurance Services";
                  const isVestigeService = service.category === "Vestige & Business";
                  const showDirectEnquiry = isInsuranceService || isVestigeService;
                  const docsList =
                    language === "ta" && service.documentsTa
                      ? service.documentsTa
                      : service.documents;
                  const enquiryUrl = buildWhatsAppUrl(
                    `Hello New Digital Photos, I would like to enquire about "${service.name}".`
                  );

                  return (
                    <motion.article
                      layout="position"
                      key={service.id}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      viewport={{ once: true, amount: 0.08 }}
                      transition={{
                        duration: 0.32,
                        delay: Math.min((idx % 6) * 0.04, 0.16),
                        ease: EASE_EDITORIAL
                      }}
                      onMouseEnter={() => setHoveredServiceId(service.id)}
                      onMouseLeave={() => setHoveredServiceId(null)}
                      onClick={() => onSelectService(service)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelectService(service);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-label={language === "ta" ? service.nameTa || service.name : service.name}
                      className={`bg-[#FAF7F2] dark:bg-[#141210] border rounded-xl p-5 sm:p-6 flex flex-col justify-between space-y-5 transition-all duration-200 cursor-pointer group hover:-translate-y-1 active:scale-[0.99] ${
                        isHighlighted
                          ? "border-[#9A7132] dark:border-[#C89D54] shadow-[0_14px_30px_-14px_rgba(154,113,50,0.28)]"
                          : "border-[#E4DCCB] dark:border-[#241F19] hover:border-[#C89D54] hover:shadow-[0_12px_26px_-14px_rgba(20,18,16,0.12)]"
                      }`}
                    >
                      <div className="space-y-3">
                        {/* Quiet Top Metadata Line (No Pills) */}
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-[#9A7132] dark:text-[#C89D54] font-medium truncate">
                            {getServiceCategoryDisplay(service)}
                          </span>
                          <span className="text-[11px] tabular-nums text-[#8C8275] shrink-0">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                        </div>

                        {/* Product Category Imagery (when provided) */}
                        {service.image && (
                          <div className="aspect-[4/3] w-full rounded-lg overflow-hidden border border-[#E4DCCB]/90 dark:border-[#241F19] bg-[#FCFAF6]">
                            {!failedImages[service.id] ? (
                              <img
                                src={service.image}
                                alt={
                                  service.imageAlt ||
                                  (language === "ta" ? service.nameTa || service.name : service.name)
                                }
                                loading="lazy"
                                decoding="async"
                                onError={() =>
                                  setFailedImages((prev) => ({ ...prev, [service.id]: true }))
                                }
                                className="w-full h-full object-contain p-2 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                              />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-[#9A7132] bg-[#F7F3EB]">
                                <Package aria-hidden="true" className="w-7 h-7 opacity-75" />
                                <span className="text-[11px] font-medium">
                                  {language === "ta" ? service.nameTa || service.name : service.name}
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        <h3
                          className={`font-display font-semibold text-xl sm:text-[1.35rem] leading-snug transition-colors ${
                            isHighlighted
                              ? "text-[#9A7132] dark:text-[#C89D54]"
                              : "text-[#141210] dark:text-[#F4EFE6] group-hover:text-[#9A7132] dark:group-hover:text-[#C89D54]"
                          }`}
                        >
                          {language === "ta" ? service.nameTa || service.name : service.name}
                        </h3>

                        <p className="text-xs sm:text-[13px] text-[#5A5247] dark:text-[#B8B0A4] line-clamp-3 leading-relaxed">
                          {language === "ta"
                            ? service.descriptionTa || service.description
                            : service.description}
                        </p>

                        {/* Inline Required Documents for Life Insurance & Star Health Insurance */}
                        {isInsuranceService && docsList.length > 0 && (
                          <div className="pt-2.5 border-t border-[#E4DCCB]/75 dark:border-[#241F19] space-y-1.5">
                            <p className="text-[11px] font-semibold text-[#9A7132] dark:text-[#C89D54]">
                              {langKey("Required Documents", "தேவையான ஆவணங்கள்")}
                            </p>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1">
                              {docsList.map((doc, docIdx) => (
                                <li
                                  key={docIdx}
                                  className="flex items-start gap-1.5 text-[11px] text-[#3E3830] dark:text-[#D5CEC2] leading-snug"
                                >
                                  <CheckCircle2
                                    aria-hidden="true"
                                    className="w-3.5 h-3.5 text-[#9A7132] dark:text-[#C89D54] shrink-0 mt-0.5"
                                  />
                                  <span>{doc}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {service.id === "custom-frames" && (
                          <p className="text-[11px] text-[#9A7132] dark:text-[#C89D54] font-medium">
                            {langKey(
                              "Urgent turnaround requires an additional fee.",
                              "அவசர டெலிவரிக்கு கூடுதல் கட்டணம் பொருந்தும்."
                            )}
                          </p>
                        )}

                        {service.id === "id-card-printing" && (
                          <p className="text-[11px] text-[#9A7132] dark:text-[#C89D54] font-medium">
                            {langKey(
                              "RC · Aadhaar · Voter ID · Driving License · PAN",
                              "ஆர்.சி · ஆதார் · வாக்காளர் அட்டை · லைசென்ஸ் · பான்"
                            )}
                          </p>
                        )}
                      </div>

                      {/* Hairline Footer: Turnaround · Direct Enquiry & Details Cue */}
                      <div className="pt-3.5 border-t border-[#E4DCCB]/80 dark:border-[#241F19] flex flex-wrap items-center justify-between gap-2.5 text-xs">
                        <span className="text-[#5A5247] dark:text-[#A39B8F] tabular-nums truncate">
                          {language === "ta" ? service.timeTa || service.time : service.time}
                        </span>

                        <div className="flex items-center gap-3 shrink-0">
                          {showDirectEnquiry && (
                            <a
                              href={enquiryUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#26221E] dark:bg-[#C89D54] hover:bg-[#9A7132] dark:hover:bg-[#D5AD67] text-[#FCFAF6] dark:text-[#0C0B09] text-[11px] font-semibold transition-colors whitespace-nowrap"
                            >
                              <MessageCircle aria-hidden="true" className="w-3 h-3" />
                              <span>{langKey("Enquire", "விசாரிக்க")}</span>
                            </a>
                          )}

                          <a
                            href={`/services/${service.id}`}
                            onClick={(e) => {
                              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                                e.preventDefault();
                                e.stopPropagation();
                                onSelectService(service);
                              } else {
                                e.stopPropagation();
                              }
                            }}
                            className="inline-flex items-center gap-1 font-semibold text-[#9A7132] dark:text-[#C89D54] whitespace-nowrap shrink-0"
                          >
                            <span>{langKey("Details", "விவரம்")}</span>
                            <ArrowUpRight
                              aria-hidden="true"
                              className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                          </a>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

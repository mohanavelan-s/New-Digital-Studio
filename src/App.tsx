import { useState, useEffect } from "react";
import {
  MapPin,
  Clock,
  Phone,
  Mail,
  MessageCircle,
  ExternalLink,
  Sun,
  Moon,
  ArrowRight,
  Camera,
  Navigation
} from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Service } from "./types";
import { SERVICES } from "./data";
import {
  STUDIO_INFO,
  Language,
  buildWhatsAppUrl
} from "./config/studioContent";
import {
  applyServiceSeoToDocument,
  getServiceIdFromPathname
} from "./config/serviceSeo";
import StudioNavbar from "./components/StudioNavbar";
import StudioHeritageSection from "./components/StudioHeritageSection";
import ServicesSection from "./components/ServicesSection";
import GallerySection from "./components/GallerySection";
import ReviewsSection from "./components/ReviewsSection";
import WalkInFaqSection from "./components/WalkInFaqSection";
import ServiceDetailModal from "./components/ServiceDetailModal";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export default function App() {
  const [language, setLanguage] = useState<Language>("en");
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("luxury_theme");
      if (saved === "dark") return true;
      if (saved === "light") return false;
    }
    // Default to the warm editorial ivory aesthetic
    return false;
  });

  const [selectedService, setSelectedService] = useState<Service | null>(() => {
    if (typeof window !== "undefined") {
      const initialServiceId = getServiceIdFromPathname(window.location.pathname);
      if (initialServiceId) {
        return SERVICES.find((s) => s.id === initialServiceId) ?? null;
      }
    }
    return null;
  });
  const [activeNavSection, setActiveNavSection] = useState<string>("services");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  // Sync theme class & storage
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("luxury_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("luxury_theme", "light");
    }
  }, [darkMode]);

  // Sync document language attribute for Tamil typography, screen readers & SEO
  useEffect(() => {
    document.documentElement.lang = language === "ta" ? "ta" : "en";
  }, [language]);

  // Keep <title>, canonical link, Open Graph image tags, and Service JSON-LD synced
  useEffect(() => {
    applyServiceSeoToDocument(selectedService?.id ?? null);
  }, [selectedService]);

  // Sync service modal with browser Back / Forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const serviceId = getServiceIdFromPathname(window.location.pathname);
      setSelectedService(serviceId ? (SERVICES.find((s) => s.id === serviceId) ?? null) : null);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Scroll-spy for active section indicator in the floating navbar
  useEffect(() => {
    const sectionIds = ["services", "gallery", "reviews", "location", "hours"];

    const updateActiveSection = () => {
      const scrollY = window.scrollY;
      const viewportHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      if (scrollY + viewportHeight >= docHeight - 60) {
        setActiveNavSection("hours");
        return;
      }

      const triggerLine = scrollY + viewportHeight * 0.32;
      let current = "services";

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (triggerLine >= top) {
            current = id;
          }
        }
      }
      setActiveNavSection(current);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  const langKey = (en: string, ta: string) => (language === "ta" ? ta : en);

  const handleSelectService = (service: Service | null) => {
    setSelectedService(service);
    if (typeof window === "undefined") return;

    const targetPath = service ? `/services/${service.id}` : "/";
    const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
    if (currentPath !== targetPath) {
      window.history.pushState(
        service ? { serviceId: service.id } : null,
        "",
        targetPath
      );
    }
  };

  const handleOpenServiceById = (serviceId: string) => {
    const match = SERVICES.find((s) => s.id === serviceId);
    if (match) {
      handleSelectService(match);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        id="top"
        className="min-h-screen flex flex-col bg-[#F7F3EB] dark:bg-[#0C0B09] text-[#26221E] dark:text-[#F4EFE6] font-sans selection:bg-[#C89D54]/25 transition-colors duration-200"
      >
        {/* Accessible Skip Link */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#26221E] focus:text-[#FCFAF6] focus:text-xs focus:font-semibold"
        >
          {langKey("Skip to main content", "முதன்மை உள்ளடக்கத்திற்குச் செல்")}
        </a>

        {/* FLOATING 3-ZONE NAVIGATION BAR + MOBILE DRAWER */}
        <StudioNavbar
          language={language}
          activeSection={activeNavSection}
          onSelectSection={setActiveNavSection}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
        />

        {/* MAIN CONTENT */}
        <main id="main-content" className="flex-1 w-full">
          {/* SECTION 1 — FIRST IMPRESSION: WARM IVORY HERO WITH REAL STOREFRONT */}
          <section
            aria-labelledby="hero-heading"
            className="paper-surface w-full px-5 sm:px-8 lg:px-12 xl:px-16 pt-6 sm:pt-8 pb-14 lg:pb-18 border-b border-[#DCD0BE] dark:border-[#1E1A15]"
          >
            <div className="w-full space-y-8 lg:space-y-10">
              {/* Quiet Local Utility Strip: Trichy Context, Direct Phones, Bilingual Switch & Theme */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#DCD0BE]/90 dark:border-[#1E1A15] text-xs text-[#59432C] dark:text-[#A39B8F]">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="text-[#9A7132] dark:text-[#C89D54] font-semibold">
                    {langKey(
                      "Oil Mill Bus Stop · Malayappa Nagar, Trichy",
                      "ஆயில் மில் பஸ் ஸ்டாப் · மலையப்ப நகர், திருச்சி"
                    )}
                  </span>
                  <span aria-hidden="true" className="opacity-45">
                    ·
                  </span>
                  <span className="tabular-nums">
                    {langKey(
                      `Est. ${STUDIO_INFO.establishedYear}`,
                      `${STUDIO_INFO.establishedYear} முதல்`
                    )}
                  </span>
                  <span aria-hidden="true" className="hidden md:inline opacity-45">
                    ·
                  </span>
                  <div className="hidden md:flex items-center gap-2 tabular-nums">
                    <a
                      href={STUDIO_INFO.phones[0].href}
                      className="font-medium hover:text-[#9A7132] dark:hover:text-[#C89D54] transition-colors"
                    >
                      {STUDIO_INFO.phones[0].display}
                    </a>
                    <span aria-hidden="true" className="opacity-45">
                      /
                    </span>
                    <a
                      href={STUDIO_INFO.phones[1].href}
                      className="font-medium hover:text-[#9A7132] dark:hover:text-[#C89D54] transition-colors"
                    >
                      {STUDIO_INFO.phones[1].display}
                    </a>
                  </div>
                </div>

                {/* Language & Theme Controls */}
                <div className="flex items-center gap-2">
                  <div
                    role="group"
                    aria-label="Language switch"
                    className="flex items-center gap-0.5 p-0.5 bg-[#EFE5D5] dark:bg-[#141210] border border-[#DCD0BE] dark:border-[#241F19] rounded-lg"
                  >
                    <button
                      type="button"
                      onClick={() => setLanguage("en")}
                      aria-pressed={language === "en"}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        language === "en"
                          ? "bg-[#26221E] dark:bg-[#C89D54] text-[#FCFAF6] dark:text-[#0C0B09] font-semibold"
                          : "text-[#59432C] dark:text-[#A39B8F] hover:text-[#26221E] dark:hover:text-[#F4EFE6]"
                      }`}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      onClick={() => setLanguage("ta")}
                      aria-pressed={language === "ta"}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        language === "ta"
                          ? "bg-[#26221E] dark:bg-[#C89D54] text-[#FCFAF6] dark:text-[#0C0B09] font-semibold"
                          : "text-[#59432C] dark:text-[#A39B8F] hover:text-[#26221E] dark:hover:text-[#F4EFE6]"
                      }`}
                    >
                      தமிழ்
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDarkMode(!darkMode)}
                    aria-label={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                    title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                    className="w-8 h-8 rounded-lg border border-[#DCD0BE] dark:border-[#241F19] bg-[#EFE5D5] dark:bg-[#141210] text-[#26221E] dark:text-[#F4EFE6] hover:border-[#9A7132] dark:hover:border-[#C89D54] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    {darkMode ? (
                      <Sun className="w-3.5 h-3.5 text-[#C89D54]" />
                    ) : (
                      <Moon className="w-3.5 h-3.5 text-[#9A7132]" />
                    )}
                  </button>
                </div>
              </div>

              {/* Balanced Editorial Split: Warm Neighbourhood Typography + Authentic Storefront Photograph */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                {/* Left Column: Clear Value Proposition & Direct Actions */}
                <div className="lg:col-span-6 flex flex-col justify-between space-y-7 py-1">
                  <div className="space-y-4">
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.38, ease: EASE_EDITORIAL }}
                      className="text-xs font-semibold text-[#9A7132] dark:text-[#C89D54] flex flex-wrap items-center gap-2"
                    >
                      <span>{langKey("Passport Photos in 5 Mins", "5 நிமிடங்களில் பாஸ்போர்ட் போட்டோ")}</span>
                      <span aria-hidden="true" className="opacity-50">
                        ·
                      </span>
                      <span>{langKey("Custom Framing", "புகைப்பட பிரேமிங்")}</span>
                      <span aria-hidden="true" className="opacity-50">
                        ·
                      </span>
                      <span>{langKey("ID Card Printing", "பிவிசி அடையாள அட்டை")}</span>
                    </motion.div>

                    <motion.h1
                      id="hero-heading"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: 0.05, ease: EASE_EDITORIAL }}
                      className="font-display font-semibold text-[#26221E] dark:text-[#F4EFE6] tracking-[-0.02em] leading-[1.08]"
                      style={{ fontSize: "clamp(2.25rem, 4.1vw, 3.65rem)", textWrap: "balance" }}
                    >
                      {language === "ta" ? (
                        "நம்பிக்கையான புகைப்பட ஸ்டுடியோ, பிரேமிங் & ஆவண உதவி மையம்."
                      ) : (
                        <>
                          Your Neighbourhood{" "}
                          <span className="italic font-medium text-[#9A7132] dark:text-[#C89D54]">
                            Photo Studio
                          </span>
                          , Framing &amp; Document Desk in Trichy.
                        </>
                      )}
                    </motion.h1>

                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: 0.1, ease: EASE_EDITORIAL }}
                      className="text-sm sm:text-[15px] text-[#59432C] dark:text-[#B8B0A4] leading-[1.7] max-w-2xl"
                    >
                      {langKey(
                        "Operating since 2011 at No. 1, Naval Building, right beside Oil Mill Bus Stop on Thanjavur Road. Walk in for 5-minute passport & visa photos, handcrafted photo framing, 24-hour renewal of old photographs, official-portal PVC ID card printing, PAN / Aadhaar / Voter ID / Passport filing assistance, and LIC & Star Health advisory.",
                        "திருச்சி தஞ்சாவூர் ரோடு, ஆயில் மில் பஸ் ஸ்டாப் அருகே நெ. 1, நாவல் கட்டிடத்தில் 2011 முதல் செயல்படும் நேரடி ஸ்டுடியோ — 5 நிமிடங்களில் பாஸ்போர்ட் போட்டோ, தேக்கு மர பிரேமிங், 24 மணி நேரத்தில் பழைய புகைப்படம் புதுப்பித்தல், பிவிசி அடையாள அட்டை பிரிண்டிங், பான் / ஆதார் / வாக்காளர் அட்டை / பாஸ்போர்ட் விண்ணப்ப உதவி மற்றும் எல்ஐசி ஆலோசனை."
                      )}
                    </motion.p>
                  </div>

                  {/* Single Dominant Primary CTA + Clear Supporting Local Actions */}
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.42, delay: 0.15, ease: EASE_EDITORIAL }}
                    className="space-y-4 pt-1"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href="#services"
                        className="group py-3 px-6 rounded-lg bg-[#26221E] dark:bg-[#C89D54] hover:bg-[#9A7132] dark:hover:bg-[#D5AD67] active:scale-[0.98] text-[#FCFAF6] dark:text-[#0C0B09] text-xs font-semibold inline-flex items-center gap-2 transition-all duration-150 whitespace-nowrap shrink-0"
                      >
                        <span>{langKey("Browse All Services", "சேவைகளைப் பார்க்க")}</span>
                        <ArrowRight
                          aria-hidden="true"
                          className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        />
                      </a>

                      <a
                        href={buildWhatsAppUrl(
                          "Hello New Digital Photos, I would like to enquire about a studio service."
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-3 px-5 rounded-lg border border-[#DCD0BE] dark:border-[#2A241D] bg-[#FCFAF6] dark:bg-[#141210] hover:border-[#9A7132] dark:hover:border-[#C89D54] active:scale-[0.98] text-[#26221E] dark:text-[#F4EFE6] text-xs font-semibold inline-flex items-center gap-1.5 transition-all duration-150 whitespace-nowrap shrink-0"
                      >
                        <MessageCircle
                          aria-hidden="true"
                          className="w-3.5 h-3.5 text-[#9A7132] dark:text-[#C89D54]"
                        />
                        <span>{langKey("WhatsApp Studio", "வாட்ஸ்அப் தொடர்பு")}</span>
                      </a>

                      <a
                        href={STUDIO_INFO.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-3 px-3 text-xs font-semibold text-[#59432C] dark:text-[#A39B8F] hover:text-[#9A7132] dark:hover:text-[#C89D54] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                      >
                        <MapPin aria-hidden="true" className="w-3.5 h-3.5 text-[#9A7132] dark:text-[#C89D54]" />
                        <span>{langKey("Get Directions", "வழித்தடம்")}</span>
                        <ExternalLink aria-hidden="true" className="w-3 h-3" />
                      </a>
                    </div>

                    {/* Practical Ground-Floor Walk-In Note */}
                    <p className="text-xs text-[#59432C] dark:text-[#A39B8F] flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 border-t border-[#DCD0BE]/70 dark:border-[#1E1A15]">
                      <span>
                        {langKey("Walk-ins welcome 7 days a week", "வாரத்தின் 7 நாட்களும் நேரடி சேவை")}
                      </span>
                      <span aria-hidden="true" className="opacity-45">
                        ·
                      </span>
                      <span className="tabular-nums">
                        {langKey("Mon–Sat 9:30 AM – 9:30 PM", "திங்கள்–சனி காலை 9:30 – இரவு 9:30")}
                      </span>
                    </p>
                  </motion.div>
                </div>

                {/* Right Column: Authentic Printed-Border Storefront Photograph */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.08, ease: EASE_EDITORIAL }}
                  className="lg:col-span-6 flex flex-col"
                >
                  <figure className="group flex-1 flex flex-col rounded-xl overflow-hidden border border-[#DCD0BE] dark:border-[#241F19] bg-[#FCFAF6] dark:bg-[#141210] shadow-[0_20px_48px_-24px_rgba(38,34,30,0.22)] dark:shadow-[0_24px_54px_-24px_rgba(0,0,0,0.8)]">
                    <div className="relative flex-1 min-h-[260px] sm:min-h-[340px] lg:min-h-[370px] bg-[#141210] overflow-hidden">
                      {!heroImageFailed ? (
                        <motion.img
                          initial={{ scale: 1.03, opacity: 0.9 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.75, ease: EASE_EDITORIAL }}
                          src={STUDIO_INFO.heroImage}
                          alt={STUDIO_INFO.heroAlt}
                          loading="eager"
                          fetchPriority="high"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => setHeroImageFailed(true)}
                          className="w-full h-full object-cover will-change-transform group-hover:scale-[1.02] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[#1A1714] text-[#C89D54]">
                          <Camera className="w-10 h-10 opacity-80" />
                          <span className="font-display text-lg text-[#FAF7F2]">
                            {STUDIO_INFO.name}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Clean Print-Inspired Caption Strip below the real storefront photo */}
                    <figcaption className="px-5 py-3.5 border-t border-[#DCD0BE] dark:border-[#241F19] bg-[#FCFAF6] dark:bg-[#141210] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-display font-semibold text-base sm:text-lg text-[#26221E] dark:text-[#F4EFE6]">
                        {langKey(STUDIO_INFO.name, STUDIO_INFO.nameTa)}
                      </span>
                      <span className="text-[#59432C] dark:text-[#C89D54] font-medium">
                        {langKey(
                          "No. 1, Naval Building · Oil Mill Bus Stop",
                          "நெ. 1, நாவல் கட்டிடம் · ஆயில் மில் பஸ் ஸ்டாப்"
                        )}
                      </span>
                    </figcaption>
                  </figure>
                </motion.div>
              </div>
            </div>
          </section>

          {/* SECTION 2 — HERITAGE & LOCAL TRUST (WARM PARCHMENT SURFACE) */}
          <StudioHeritageSection language={language} serviceCount={SERVICES.length} />

          {/* SECTION 3 — SERVICES DIRECTORY (SOFT CREAM SURFACE) */}
          <ServicesSection
            services={SERVICES}
            language={language}
            selectedService={selectedService}
            onSelectService={handleSelectService}
          />

          {/* SECTION 4 — FEATURED WORK & CRAFT GALLERY (WARM PARCHMENT SURFACE) */}
          <GallerySection
            language={language}
            onOpenServiceById={handleOpenServiceById}
          />

          {/* SECTION 5 — VERBATIM GOOGLE MAPS REVIEWS (WARM IVORY SURFACE) */}
          <ReviewsSection language={language} />

          {/* SECTION 6 — PRACTICAL WALK-IN QUESTIONS (SOFT CREAM SURFACE) */}
          <WalkInFaqSection language={language} />

          {/* SECTION 7 — VISIT THE STUDIO, LANDMARKS, HOURS & DIRECT DESK (WARM PARCHMENT SURFACE) */}
          <section
            id="location"
            aria-labelledby="location-heading"
            className="scroll-mt-24 sm:scroll-mt-28 w-full px-5 sm:px-8 lg:px-12 xl:px-16 py-18 lg:py-22 bg-[#EFE5D5]/65 dark:bg-[#110F0C]"
          >
            <div className="w-full space-y-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                {/* Left 7 Cols: Practical Trichy Address, Landmarks & Hours */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.42, ease: EASE_EDITORIAL }}
                  className="lg:col-span-7 space-y-7"
                >
                  <div className="space-y-2">
                    <p className="text-xs font-medium tracking-wide text-[#9A7132] dark:text-[#C89D54]">
                      {langKey("Visit Us in Person · Tiruchirappalli", "நேரில் வருக · திருச்சிராப்பள்ளி")}
                    </p>
                    <h2
                      id="location-heading"
                      className="font-display font-semibold text-3xl sm:text-4xl text-[#26221E] dark:text-[#F4EFE6] tracking-tight leading-[1.12]"
                    >
                      {langKey("Location, Landmark & Opening Hours", "முகவரி, அடையாளம் & திறந்திருக்கும் நேரம்")}
                    </h2>
                    <p className="text-sm text-[#59432C] dark:text-[#A39B8F] max-w-xl leading-relaxed pt-0.5">
                      {langKey(
                        "Easy to spot right beside Oil Mill Bus Stop on Thanjavur Main Road (Malayappa Nagar / Ariyamangalam side). Walk straight in — no appointment needed.",
                        "தஞ்சாவூர் மெயின் ரோட்டில் ஆயில் மில் பஸ் ஸ்டாப் அருகே எளிதாகக் கண்டறியலாம். முன்பதிவு இன்றி நேரடியாக உள்ளே வரலாம்."
                      )}
                    </p>
                  </div>

                  {/* Exact Street Address & Landmark */}
                  <div className="pt-6 border-t border-[#DCD0BE] dark:border-[#241F19] space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#9A7132] dark:text-[#C89D54]">
                      <MapPin aria-hidden="true" className="w-4 h-4" />
                      <span>{langKey("Studio Address", "ஸ்டுடியோ முகவரி")}</span>
                    </div>
                    <address className="not-italic font-display text-xl sm:text-2xl text-[#26221E] dark:text-[#F4EFE6] leading-snug max-w-xl">
                      {langKey(STUDIO_INFO.address, STUDIO_INFO.addressTa)}
                    </address>
                    <p className="text-xs text-[#59432C] dark:text-[#A39B8F]">
                      {langKey(
                        "Landmark: Ground floor, Naval Building, directly at Oil Mill Bus Stop on Thanjavur Rd.",
                        "அடையாளம்: தஞ்சாவூர் ரோடு, ஆயில் மில் பஸ் ஸ்டாப் அருகே உள்ள நாவல் கட்டிடத்தின் தரைத்தளம்."
                      )}
                    </p>
                    <div className="pt-1">
                      <a
                        href={STUDIO_INFO.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A7132] dark:text-[#C89D54] hover:underline underline-offset-4"
                      >
                        <span>
                          {langKey("Open Directions in Google Maps", "கூகுள் வரைபடத்தில் வழித்தடம் காண்க")}
                        </span>
                        <ExternalLink aria-hidden="true" className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* Operating Hours Ledger */}
                  <div
                    id="hours"
                    className="scroll-mt-24 sm:scroll-mt-28 pt-6 border-t border-[#DCD0BE] dark:border-[#241F19] space-y-3"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#9A7132] dark:text-[#C89D54]">
                      <Clock aria-hidden="true" className="w-4 h-4" />
                      <span>{langKey("Opening Hours", "செயல்படும் நேரம்")}</span>
                    </div>
                    <dl className="divide-y divide-[#DCD0BE]/80 dark:divide-[#241F19] text-sm">
                      <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <dt className="font-medium text-[#26221E] dark:text-[#F4EFE6]">
                          {langKey(STUDIO_INFO.hours.weekdaysEn, STUDIO_INFO.hours.weekdaysTa)}
                        </dt>
                        <dd className="tabular-nums text-[#59432C] dark:text-[#B8B0A4]">
                          {STUDIO_INFO.hours.weekdaysTime}
                        </dd>
                      </div>
                      <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <dt className="font-medium text-[#26221E] dark:text-[#F4EFE6]">
                          {langKey(STUDIO_INFO.hours.sundayEn, STUDIO_INFO.hours.sundayTa)}
                        </dt>
                        <dd className="tabular-nums text-[#59432C] dark:text-[#B8B0A4]">
                          {STUDIO_INFO.hours.sundayTime}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </motion.div>

                {/* Right 5 Cols: Warm Soft Cream Direct Contact Counter */}
                <motion.aside
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: 0.06, ease: EASE_EDITORIAL }}
                  aria-label={langKey("Direct Studio Contact", "நேரடி தொடர்பு")}
                  className="lg:col-span-5 bg-[#FCFAF6] dark:bg-[#141210] border border-[#DCD0BE] dark:border-[#241F19] rounded-xl p-6 sm:p-8 space-y-6"
                >
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[#9A7132] dark:text-[#C89D54]">
                      {langKey("Direct Studio Counter", "நேரடி தொடர்பு")}
                    </p>
                    <h3 className="font-display font-semibold text-2xl sm:text-3xl text-[#26221E] dark:text-[#F4EFE6]">
                      {langKey("Call, WhatsApp or Drop In", "அழைக்க, வாட்ஸ்அப் செய்ய அல்லது நேரில் வர")}
                    </h3>
                    <p className="text-xs text-[#59432C] dark:text-[#A39B8F] leading-relaxed">
                      {langKey(
                        "Send photos on WhatsApp for quick printing, ask what documents to bring, or call before you head over.",
                        "பிரிண்ட் எடுக்க வேண்டிய படங்களை வாட்ஸ்அப்பில் அனுப்பலாம் அல்லது வருவதற்கு முன் தொலைபேசியில் கேட்கலாம்."
                      )}
                    </p>
                  </div>

                  {/* Direct Telephone Numbers */}
                  <div className="space-y-2 pt-4 border-t border-[#DCD0BE] dark:border-[#241F19]">
                    <span className="text-xs text-[#59432C] dark:text-[#A39B8F] flex items-center gap-1.5">
                      <Phone aria-hidden="true" className="w-3.5 h-3.5 text-[#9A7132] dark:text-[#C89D54]" />
                      <span>{langKey("Phone & WhatsApp", "தொலைபேசி எண்கள்")}</span>
                    </span>
                    <div className="space-y-1">
                      {STUDIO_INFO.phones.map((phone) => (
                        <a
                          key={phone.href}
                          href={phone.href}
                          className="block font-display font-semibold text-2xl tabular-nums text-[#26221E] dark:text-[#F4EFE6] hover:text-[#9A7132] dark:hover:text-[#C89D54] transition-colors"
                        >
                          {phone.display}
                        </a>
                      ))}
                    </div>
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5 pt-4 border-t border-[#DCD0BE] dark:border-[#241F19]">
                    <span className="text-xs text-[#59432C] dark:text-[#A39B8F] flex items-center gap-1.5">
                      <Mail aria-hidden="true" className="w-3.5 h-3.5 text-[#9A7132] dark:text-[#C89D54]" />
                      <span>{langKey("Email (for High-Res Print Files)", "மின்னஞ்சல்")}</span>
                    </span>
                    <a
                      href={`mailto:${STUDIO_INFO.email}`}
                      className="block text-sm font-medium text-[#26221E] dark:text-[#F4EFE6] hover:text-[#9A7132] dark:hover:text-[#C89D54] transition-colors break-all"
                    >
                      {STUDIO_INFO.email}
                    </a>
                  </div>

                  {/* Direct Action Buttons */}
                  <div className="pt-4 border-t border-[#DCD0BE] dark:border-[#241F19] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <a
                      href={buildWhatsAppUrl(
                        "Hello New Digital Photos, I would like to enquire about a studio service."
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#26221E] dark:bg-[#C89D54] hover:bg-[#9A7132] dark:hover:bg-[#D5AD67] text-[#FCFAF6] dark:text-[#0C0B09] text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <MessageCircle aria-hidden="true" className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                    <a
                      href={STUDIO_INFO.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg border border-[#DCD0BE] dark:border-[#2F2921] hover:border-[#9A7132] dark:hover:border-[#C89D54] text-xs font-semibold text-[#26221E] dark:text-[#F4EFE6] transition-colors whitespace-nowrap"
                    >
                      <Navigation aria-hidden="true" className="w-3.5 h-3.5 text-[#9A7132] dark:text-[#C89D54]" />
                      <span>{langKey("Directions", "வழித்தடம்")}</span>
                    </a>
                  </div>
                </motion.aside>
              </div>

              {/* Warm Neighbourhood Closing Invitation Strip */}
              <div className="pt-8 border-t border-[#DCD0BE] dark:border-[#241F19] flex flex-col md:flex-row md:items-center justify-between gap-4">
                <p className="font-display text-xl sm:text-2xl text-[#26221E] dark:text-[#F4EFE6]">
                  {langKey(
                    "Need a photo, a frame, or calm help with paperwork today? Stop by at Oil Mill Bus Stop.",
                    "போட்டோ, பிரேம் அல்லது ஆவண உதவி தேவையா? ஆயில் மில் பஸ் ஸ்டாப் அருகே உள்ள எங்கள் ஸ்டுடியோவிற்கு நேரில் வாருங்கள்."
                  )}
                </p>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#9A7132] dark:text-[#C89D54] whitespace-nowrap shrink-0 tabular-nums">
                  <Phone aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                  <span>{langKey("Call", "அழைக்க")}</span>
                  <a
                    href={STUDIO_INFO.phones[0].href}
                    className="hover:underline underline-offset-4"
                  >
                    {STUDIO_INFO.phones[0].display}
                  </a>
                  <span aria-hidden="true" className="opacity-50">
                    /
                  </span>
                  <a
                    href={STUDIO_INFO.phones[1].href}
                    className="hover:underline underline-offset-4"
                  >
                    {STUDIO_INFO.phones[1].display}
                  </a>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* MINIMAL EDITORIAL FOOTER (with extra bottom spacing on mobile for the thumb action bar) */}
        <footer className="w-full border-t border-[#DCD0BE] dark:border-[#1E1A15] bg-[#F7F3EB] dark:bg-[#0C0B09] px-5 sm:px-8 lg:px-12 xl:px-16 pt-8 pb-24 md:py-9 text-xs text-[#59432C] dark:text-[#A39B8F]">
          <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left">
              <p className="font-display font-semibold text-base text-[#26221E] dark:text-[#F4EFE6]">
                {langKey(STUDIO_INFO.name, STUDIO_INFO.nameTa)}
              </p>
              <span aria-hidden="true" className="hidden sm:inline opacity-45">
                ·
              </span>
              <span>{langKey(STUDIO_INFO.shortAddress, STUDIO_INFO.shortAddressTa)}</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <a href="#services" className="hover:text-[#26221E] dark:hover:text-[#F4EFE6] transition-colors">
                {langKey("Services", "சேவைகள்")}
              </a>
              <a href="#gallery" className="hover:text-[#26221E] dark:hover:text-[#F4EFE6] transition-colors">
                {langKey("Gallery", "படைப்புகள்")}
              </a>
              <a href="#reviews" className="hover:text-[#26221E] dark:hover:text-[#F4EFE6] transition-colors">
                {langKey("Reviews", "விமர்சனங்கள்")}
              </a>
              <a href="#location" className="hover:text-[#26221E] dark:hover:text-[#F4EFE6] transition-colors">
                {langKey("Location", "முகவரி")}
              </a>
              <span aria-hidden="true" className="opacity-45">
                ·
              </span>
              <p className="tabular-nums">
                © {STUDIO_INFO.establishedYear}–2026
              </p>
            </div>
          </div>
        </footer>

        {/* MOBILE-ONLY THUMB-FRIENDLY QUICK ACTION BAR (Compact 56px height) */}
        <nav
          aria-label={langKey("Quick studio actions", "விரைவு தொடர்பு")}
          className="md:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-[#FCFAF6]/96 dark:bg-[#141210]/96 backdrop-blur-md border-t border-[#DCD0BE] dark:border-[#241F19] grid grid-cols-3 divide-x divide-[#DCD0BE]/80 dark:divide-[#241F19] shadow-[0_-8px_24px_-12px_rgba(38,34,30,0.16)]"
        >
          <a
            href={buildWhatsAppUrl(
              "Hello New Digital Photos, I would like to enquire about a studio service."
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#26221E] dark:text-[#F4EFE6] active:bg-[#EFE5D5] dark:active:bg-[#1F1B16] transition-colors"
          >
            <MessageCircle aria-hidden="true" className="w-4 h-4 text-[#9A7132] dark:text-[#C89D54]" />
            <span>WhatsApp</span>
          </a>
          <a
            href={STUDIO_INFO.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#26221E] dark:text-[#F4EFE6] active:bg-[#EFE5D5] dark:active:bg-[#1F1B16] transition-colors"
          >
            <MapPin aria-hidden="true" className="w-4 h-4 text-[#9A7132] dark:text-[#C89D54]" />
            <span>{langKey("Directions", "வழித்தடம்")}</span>
          </a>
          <a
            href={STUDIO_INFO.phones[0].href}
            className="flex items-center justify-center gap-1.5 text-xs font-semibold bg-[#26221E] dark:bg-[#C89D54] text-[#FCFAF6] dark:text-[#0C0B09] active:opacity-90 transition-opacity"
          >
            <Phone aria-hidden="true" className="w-4 h-4" />
            <span>{langKey("Call", "அழைக்க")}</span>
          </a>
        </nav>

        {/* ACCESSIBLE SERVICE DETAIL MODAL */}
        <AnimatePresence>
          {selectedService && (
            <ServiceDetailModal
              service={selectedService}
              onClose={() => handleSelectService(null)}
              language={language}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

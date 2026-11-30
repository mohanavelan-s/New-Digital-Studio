import { useEffect, useCallback } from "react";
import { Menu, X, Phone, MessageCircle, MapPin } from "lucide-react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { STUDIO_INFO, Language, buildWhatsAppUrl } from "../config/studioContent";

interface StudioNavbarProps {
  language: Language;
  activeSection: string;
  onSelectSection: (id: string) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
}

export default function StudioNavbar({
  language,
  activeSection,
  onSelectSection,
  mobileMenuOpen,
  setMobileMenuOpen
}: StudioNavbarProps) {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001
  });

  const langKey = (en: string, ta: string) => (language === "ta" ? ta : en);

  const navItems = [
    { id: "services", label: langKey("Services", "சேவைகள்") },
    { id: "gallery", label: langKey("Gallery", "படைப்புகள்") },
    { id: "reviews", label: langKey("Reviews", "விமர்சனங்கள்") },
    { id: "location", label: langKey("Location", "முகவரி") },
    { id: "hours", label: langKey("Hours", "நேரம்") }
  ];

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [mobileMenuOpen, setMobileMenuOpen]);

  // Smooth offset-aware navigation so section headings never sit behind the sticky header
  const scrollToSection = useCallback(
    (id: string, fromMobileDrawer = false) => {
      onSelectSection(id);
      if (fromMobileDrawer) {
        setMobileMenuOpen(false);
      }

      const executeScroll = () => {
        if (id === "top") {
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        const target = document.getElementById(id);
        if (!target) return;
        const headerEl = document.getElementById("studio-sticky-header");
        const headerOffset = headerEl ? headerEl.getBoundingClientRect().height + 20 : 88;
        const targetTop = target.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({
          top: Math.max(0, targetTop),
          behavior: "smooth"
        });
      };

      if (fromMobileDrawer) {
        requestAnimationFrame(() => requestAnimationFrame(executeScroll));
      } else {
        executeScroll();
      }
    },
    [onSelectSection, setMobileMenuOpen]
  );

  return (
    <>
      {/* Full-Width Translucent Hovering Sticky Header */}
      <div
        id="studio-sticky-header"
        className="sticky top-0 md:top-3 z-40 w-full md:px-8 lg:px-12 xl:px-16 bg-[#F7F3EB]/95 dark:bg-[#0C0B09]/95 md:bg-transparent md:dark:bg-transparent backdrop-blur-md md:backdrop-blur-none border-b border-[#DCD0BE] dark:border-[#1E1A15] md:border-none transition-colors duration-200"
      >
        <header
          aria-label="Primary navigation"
          className="relative w-full flex items-center justify-between gap-4 sm:gap-8 px-5 sm:px-8 py-3 md:py-3.5 md:rounded-xl md:bg-[#FCFAF6]/90 md:dark:bg-[#141210]/90 md:backdrop-blur-xl md:border md:border-[#DCD0BE] md:dark:border-white/10 md:shadow-[0_12px_30px_-14px_rgba(38,34,30,0.14)] md:dark:shadow-[0_20px_44px_-14px_rgba(0,0,0,0.75)] overflow-hidden transition-colors duration-200"
        >
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("top");
            }}
            className="text-lg sm:text-2xl font-display font-semibold tracking-tight text-[#26221E] dark:text-[#F4EFE6] whitespace-nowrap shrink-0 hover:text-[#9A7132] dark:hover:text-[#C89D54] transition-colors"
          >
            {langKey(STUDIO_INFO.shortName, STUDIO_INFO.shortNameTa)}
          </a>

          {/* Zone 2: Concise Desktop Nav Links */}
          <nav
            aria-label="Section links"
            className="hidden md:flex items-center gap-10 text-xs font-medium text-[#6B6155] dark:text-[#A39B8F]"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.id);
                  }}
                  aria-current={isActive ? "location" : undefined}
                  className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? "text-[#141210] dark:text-[#F4EFE6] font-semibold"
                      : "hover:text-[#141210] dark:hover:text-[#F4EFE6]"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute bottom-0 inset-x-0 h-[1.5px] bg-[#9A7132] dark:bg-[#C89D54]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action (Desktop) / Menu Trigger (Mobile) */}
          <div className="flex items-center shrink-0">
            <a
              href="#location"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("location");
              }}
              className="hidden md:inline-flex items-center px-4 py-2 text-xs font-semibold text-[#FAF7F2] dark:text-[#0A0908] bg-[#141210] dark:bg-[#C89D54] hover:bg-[#9A7132] dark:hover:bg-[#D5AD67] active:scale-[0.98] rounded-lg transition-all duration-150 whitespace-nowrap shrink-0"
            >
              {langKey("Visit Studio", "நேரில் வர")}
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-studio-drawer"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 -mr-1 rounded-lg text-[#141210] dark:text-[#F4EFE6] hover:bg-[#F2ECE1] dark:hover:bg-[#1E1A15] active:scale-95 transition-all cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Subtle Reading Progress Hairline */}
          <motion.span
            aria-hidden="true"
            style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
            className="absolute bottom-0 inset-x-0 h-[1.5px] bg-[#C89D54]/75 pointer-events-none"
          />
        </header>
      </div>

      {/* Polished Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-50 md:hidden bg-black/50 backdrop-blur-xs flex justify-end"
          >
            <motion.aside
              id="mobile-studio-drawer"
              role="dialog"
              aria-modal="true"
              aria-label={langKey("Studio navigation", "வழிசெலுத்தல்")}
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-[82%] max-w-xs h-full bg-[#FAF7F2] dark:bg-[#110F0D] border-l border-[#E4DCCB] dark:border-[#2A241D] p-6 flex flex-col justify-between shadow-2xl"
            >
              <div className="space-y-8">
                <div className="flex items-center justify-between pb-4 border-b border-[#E4DCCB] dark:border-[#241F19]">
                  <span className="font-display font-semibold text-xl text-[#141210] dark:text-[#F4EFE6]">
                    {langKey(STUDIO_INFO.shortName, STUDIO_INFO.shortNameTa)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close menu"
                    className="w-10 h-10 rounded-lg border border-[#E4DCCB] dark:border-[#2A241D] flex items-center justify-center text-[#141210] dark:text-[#F4EFE6] active:scale-95 transition-transform cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <nav className="flex flex-col space-y-1">
                  {navItems.map((item, idx) => {
                    const isActive = activeSection === item.id;
                    return (
                      <motion.a
                        key={item.id}
                        href={`#${item.id}`}
                        initial={{ opacity: 0, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.04 * idx, duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToSection(item.id, true);
                        }}
                        className={`flex items-center justify-between px-3.5 py-3 rounded-lg text-base font-display font-semibold transition-colors ${
                          isActive
                            ? "bg-[#F2ECE1] dark:bg-[#1C1814] text-[#9A7132] dark:text-[#C89D54]"
                            : "text-[#141210] dark:text-[#F4EFE6] hover:bg-[#F2ECE1]/60 dark:hover:bg-[#1C1814]/60"
                        }`}
                      >
                        <span>{item.label}</span>
                        <span className="text-xs font-sans tabular-nums text-[#8C8275]">
                          0{idx + 1}
                        </span>
                      </motion.a>
                    );
                  })}
                </nav>
              </div>

              {/* Direct Static Contact Actions */}
              <div className="space-y-3 pt-6 border-t border-[#E4DCCB] dark:border-[#241F19]">
                <p className="text-xs text-[#6B6155] dark:text-[#A39B8F]">
                  {langKey(STUDIO_INFO.shortAddress, STUDIO_INFO.shortAddressTa)}
                </p>
                <div className="grid grid-cols-1 gap-2">
                  <a
                    href={STUDIO_INFO.phones[0].href}
                    className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#141210] dark:bg-[#C89D54] text-[#FAF7F2] dark:text-[#0A0908] text-xs font-semibold tabular-nums active:scale-[0.98] transition-transform"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{STUDIO_INFO.phones[0].display}</span>
                  </a>
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={buildWhatsAppUrl(
                        "Hello New Digital Photos, I have an enquiry about your studio services."
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-[#E4DCCB] dark:border-[#2A241D] text-xs font-medium text-[#141210] dark:text-[#F4EFE6] active:scale-[0.98] transition-transform"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#9A7132] dark:text-[#C89D54]" />
                      <span>WhatsApp</span>
                    </a>
                    <a
                      href={STUDIO_INFO.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-[#E4DCCB] dark:border-[#2A241D] text-xs font-medium text-[#141210] dark:text-[#F4EFE6] active:scale-[0.98] transition-transform"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#9A7132] dark:text-[#C89D54]" />
                      <span>{langKey("Directions", "வழித்தடம்")}</span>
                    </a>
                  </div>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

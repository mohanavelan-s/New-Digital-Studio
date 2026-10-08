import { useState, useEffect, ChangeEvent } from "react";
import { 
  CalendarDays, Star, Image as ImageIcon, Award, Users2, ShieldAlert, Sparkles, 
  CheckCircle, MapPin, Clock, Mail, Phone, ExternalLink, Camera, Building2, LayoutGrid, Check
} from "lucide-react";
import { Service, UserProfile } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface LandingPageProps {
  services: Service[];
  onSelectService: (service: Service) => void;
  onNavigateToBooking: (service: Service) => void;
  onNavigateToSection: (tab: "catalog" | "profile" | "admin") => void;
  language: "en" | "ta";
  aiSearchQuery: string;
  setAiSearchQuery: (q: string) => void;
  aiSearchLoading: boolean;
  aiSmartSearch: () => void;
  aiSearchResults: any[];
  onOpenAuthModal: () => void;
  currentUser: UserProfile | null;
}

export default function LandingPage({
  services,
  onSelectService,
  onNavigateToBooking,
  onNavigateToSection,
  language,
  aiSearchQuery,
  setAiSearchQuery,
  aiSearchLoading,
  aiSmartSearch,
  aiSearchResults,
  onOpenAuthModal,
  currentUser
}: LandingPageProps) {

  // Localized dictionary helper matching bilingual requirement (English & Tamil)
  const langKey = (en: string, ta: string) => language === "ta" ? ta : en;

  // Filter local catalogue services for the featured sliders
  const featuredIds = ["passport-photo", "pan-card", "passport-application", "aadhaar-services", "photo-restoration"];
  const featuredServices = services.filter(s => featuredIds.includes(s.id));

  const FAQs = [
    {
      q: langKey("What other passport-related services are supported?", "வேறு என்ன பாஸ்போர்ட் தொடர்பான சேவைகள் வழங்கப்படுகின்றன?"),
      a: langKey("We provide end-to-end guidance for both fresh passport booklet applications and expired renewal filings, assisting with slot selection, fee matching, and documentation checklist approvals.", "புதிய பாஸ்போர்ட் விண்ணப்பங்கள் மற்றும் பாஸ்போர்ட் புதுப்பித்தல் ஆகிய இரண்டுக்கும் நாங்கள் ஆன்லைன் முன்பதிவு உதவி முதல் ஆவண சரிபார்ப்பு வரை அனைத்தையும் செய்து தருகிறோம்.")
    },
    {
      q: langKey("Is there Aadhaar update slot booking done here?", "இங்கு ஆதார் திருத்த நேர ஒதுக்கீடு முன்பதிவு செய்யப்படுகிறதா?"),
      a: langKey("Yes. We assist you with booking official UIDAI center queues, database corrections form filing, and formatting update papers correctly to avoid rejection.", "ஆம். நாங்கள் ஆதார் திருத்தப் படிவங்கள் நிரப்பவும், அரசு ஆதார் மையங்களில் திருத்தம் செய்ய முன்பதிவு செய்யவும் உங்களுக்கு உதவுகிறோம்.")
    },
    {
      q: langKey("How long does digital photo restoration take?", "டிஜிட்டல் புகைப்பட மறுசீரமைப்பு செய்ய எவ்வளவு நேரம் ஆகும்?"),
      a: langKey("Standard restored digital files take 48 hours depending on damage complexity. A complimentary premium physical print is provided along with the high-res file.", "அதிகபட்சம் 48 மணிநேரத்திற்குள் சேதமடைந்த புகைப்படங்கள் மறுசீரமைப்பு செய்து தரப்படும். அத்துடன் ஒரு பிரீமியம் புகைப்பட பிரதியும் இலவசமாக வழங்கப்படும்.")
    }
  ];

  // Interactive local showcase switcher state
  const [storefrontImageFailed, setStorefrontImageFailed] = useState(false);

  // Premium Slideshow Data representing professional digital photo services and local storefront personalization
  const [customSlideImages, setCustomSlideImages] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem("custom_slideshow_images");
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  const handleSlideImageUpload = (id: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase() || "";
    const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];

    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      alert(`Invalid image format ".${ext}". Please select a JPG, JPEG, PNG, or WEBP image.`);
      e.target.value = "";
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      alert(`File "${file.name}" exceeds the 20MB maximum size limit.`);
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        const updated = { ...customSlideImages, [id]: base64 };
        setCustomSlideImages(updated);
        try {
          localStorage.setItem("custom_slideshow_images", JSON.stringify(updated));
        } catch (err) {}
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleResetSlides = () => {
    setCustomSlideImages({});
    try {
      localStorage.removeItem("custom_slideshow_images");
    } catch (err) {}
  };

  const slides = [
    {
      id: "real-storefront",
      image: customSlideImages["real-storefront"] || "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&q=80&w=1200",
      title: langKey("New Digital Photo Studio", "நியூ டிஜிட்டல் போட்டோ ஸ்டுடியோ"),
      subtitle: langKey("No 1, Naval Building, Oill Mill Bus Stop, Thanjavur Rd, Malayappa Nagar, Trichy since 2011.", "நெ. 1, நேவல் கட்டிடம், ஆயில் மில் பஸ் ஸ்டாப், தஞ்சாவூர் ரோடு, மலையப்ப நகர், திருச்சி. 2011 முதல் உங்கள் சேவை மையம்."),
      tag: langKey("Live Storefront", "நேரடி முகப்பு தோற்றம்"),
      tagColor: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
    },
    {
      id: "passport-specialist",
      image: customSlideImages["passport-specialist"] || "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=1200",
      title: langKey("Studio-Grade Portraiture", "உயர்தர பாஸ்போர்ட் & விசா போட்டோக்கள்"),
      subtitle: langKey("Official size configurations for error-free passport and visa processing.", "அரசாங்க ஆவணங்களுக்கு உகந்த பாஸ்போர்ட் மற்றும் விசா புகைப்படங்கள்."),
      tag: langKey("Lighting Mastery", "சிறந்த ஒளி அமைப்பு"),
      tagColor: "bg-amber-500/20 text-amber-400 border-amber-500/30"
    },
    {
      id: "photo-framing",
      image: customSlideImages["photo-framing"] || "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=1200",
      title: langKey("Custom Framing & Restoration", "புகைப்பட சட்டகம் & புதுப்பித்தல்"),
      subtitle: langKey("Bespoke wood borders, dustproof sealing, and torn vintage photo repairs.", "சேதமடைந்த பழைய புகைப்படங்களை புதுப்பித்தல் மற்றும் ஃபிரேமிங்."),
      tag: langKey("Fine-Art Archives", "நினைவுப் பாதுகாப்பு"),
      tagColor: "bg-[#0071E3]/20 text-[#2997FF] border-[#0071E3]/30"
    },
    {
      id: "it-gateways",
      image: customSlideImages["it-gateways"] || "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=1200",
      title: langKey("E-Governance Authorized Support", "அங்கீகரிக்கப்பட்ட அரசாங்க இ-சேவைகள்"),
      subtitle: langKey("Hassle-free application queues and file guidance for Aadhaar, PAN card & passports.", "பான் கார்டு, ஆதார் மற்றும் பாஸ்போர்ட் விண்ணப்பங்களை எளிதாக தாக்கல் செய்தல்."),
      tag: langKey("Verify & Support", "அரசு இ-சேவை"),
      tagColor: "bg-purple-500/20 text-purple-400 border-purple-500/30"
    }
  ];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (isHovered) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isHovered, slides.length]);

  return (
    <div className="space-y-24 bg-white dark:bg-[#0f0f10] text-[#1D1D1F] dark:text-[#E3E3E7] border-none font-sans transition-colors duration-300" id="landing-master-view">
      
      {/* Unified Hero & Studio Information Segment - Amplified to capture full-width as requested */}
      <section className="w-full px-0 animate-fade-in" id="unified-hero-segment">
        <div className="bg-neutral-900 dark:bg-black text-white rounded-[2.5rem] overflow-hidden border border-neutral-800 dark:border-neutral-900 shadow-2xl relative transition-all duration-300">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[660px]">
            {/* Left Column: Visual copy & details & links */}
            <div className="lg:col-span-7 p-8 md:p-12 lg:p-16 flex flex-col justify-between space-y-8 relative">
              {/* Decorative radial gradient glow */}
              <div className="absolute left-[-20%] top-[-20%] w-72 h-72 bg-[#0071E3]/20 rounded-full blur-3xl pointer-events-none" />
              
              <div className="space-y-6 relative z-10">
                {/* Glowing badge */}
                <div className="inline-flex items-center gap-1.5 bg-[#0071E3]/20 text-[#2997FF] border border-[#0071E3]/30 px-3.5 py-1.5 rounded-full text-[11px] font-semibold tracking-wider uppercase font-mono">
                  <Award className="w-3.5 h-3.5 text-[#2997FF]" />
                  <span>{langKey("New Digital Photos & Studio — Since 2011", "நியூ டிஜிட்டல் போட்டோஸ் & ஸ்டுடியோ — 2011 முதல்")}</span>
                </div>

                {/* Jumbo headings */}
                <h1 className="font-display font-medium text-3.5xl sm:text-[3.25rem] leading-tight tracking-tight text-white dark:text-neutral-100">
                  {langKey("A Studio Designed for Trust. Crafted with Elegance.", "நம்பிக்கையின் உறைவிடம். நியூ டிஜிட்டல் போட்டோஸ்.")}
                </h1>

                <p className="text-xs sm:text-sm text-neutral-400 dark:text-neutral-500 leading-relaxed max-w-2xl">
                  {langKey("Operating at Malayappa Nagar near Oill Mill Bus Stop. Specializing in studio-grade passport photos, custom photo framing, digital photo restoration, government database filing help, PAN cards, and comprehensive life and medical insurance consultancies.", "ஆயில் மில் பஸ் ஸ்டாப் அருகில் அமைந்துள்ள எங்கள் நியூ டிஜிட்டல் போட்டோஸ் ஸ்டுடியோவில் பாஸ்போர்ட் புகைப்படங்கள், நேர்த்தியான ஃபிரேம்கள், பழைய புகைப்படங்களை புதுப்பித்தல் மற்றும் பான், ஆதார், பாஸ்போர்ட் போன்ற அரசு ஆவண சேவைகளை சிறந்த முறையில் பெறலாம்.")}
                </p>

                {/* Info contact items list */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[11px] sm:text-xs text-neutral-300 dark:text-neutral-400 pt-4 border-t border-neutral-800/80">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#2997FF] shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <span className="block text-[9px] text-neutral-500 font-mono uppercase tracking-wider">{langKey("STUDIO LOCATION", "ஸ்டுடியோ முகவரி")}</span>
                      <span className="leading-normal">
                        {langKey("No 1, Naval Building, Oill Mill Bus Stop, Thanjavur Rd, Malayappa Nagar, Tiruchirappalli, Tamil Nadu - 620010", "நெ. 1, நேவல் கட்டிடம், ஆயில் மில் பஸ் ஸ்டாப், தஞ்சாவூர் ரோடு, மலையப்ப நகர், திருச்சிராப்பள்ளி, தமிழ்நாடு - 620010")}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#2997FF] shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <span className="block text-[9px] text-neutral-500 font-mono uppercase tracking-wider">{langKey("WORKING HOURS", "இயங்கும் நேரங்கள்")}</span>
                      <span className="leading-normal">
                        <strong>{langKey("Mon - Sat:", "திங்கள் - சனி:")}</strong> 09:00 AM - 09:00 PM <br />
                        <strong>{langKey("Sunday:", "ஞாயிறு:")}</strong> 10:00 AM - 01:00 PM
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Mail className="w-4 h-4 text-[#2997FF] shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <span className="block text-[9px] text-neutral-500 font-mono uppercase tracking-wider">{langKey("CONTACT EMAIL", "மின்னஞ்சல்")}</span>
                      <a 
                        href="https://mail.google.com/mail/?view=cm&fs=1&to=newdigitalphotos@gmail.com" 
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-white dark:hover:text-white hover:underline truncate block max-w-xs"
                      >
                        newdigitalphotos@gmail.com
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Phone className="w-4 h-4 text-[#2997FF] shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <span className="block text-[9px] text-neutral-500 font-mono uppercase tracking-wider">{langKey("PHONE / WHATSAPP", "தொலைபேசி / வாட்ஸ்அப்")}</span>
                      <span className="font-mono tracking-wide">+91 97877 29211</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Button Row */}
              <div className="pt-6 border-t border-neutral-800/60 relative z-10 flex flex-wrap gap-3">
                <button
                  onClick={() => onNavigateToSection("catalog")}
                  className="bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs font-semibold px-6 py-3 rounded-full transition-all hover:shadow-lg focus:outline-none cursor-pointer"
                >
                  {langKey("Explore All Services", "அனைத்து சேவைகளையும் காண்க")}
                </button>
                <button
                  onClick={() => onNavigateToSection("profile")}
                  className="bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold px-6 py-3 rounded-full transition-all focus:outline-none cursor-pointer"
                >
                  {langKey("Client Workspace Portal", "வாடிக்கையாளர் தளம்")}
                </button>
                {!currentUser && (
                  <button
                    onClick={onOpenAuthModal}
                    className="bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-white/30 text-xs font-semibold px-6 py-3 rounded-full transition-all focus:outline-none cursor-pointer flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    {langKey("Create Account", "கணக்கை உருவாக்கவும்")}
                  </button>
                )}
                <a
                  href="https://maps.app.goo.gl/nebVHViPi1KCWHMAA"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-transparent border border-neutral-700 hover:border-neutral-500 text-[#E3E3E7] text-xs font-semibold px-6 py-3 rounded-full transition-all flex items-center gap-2 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {langKey("Directions", "வழிகாட்டுதல்")}
                </a>
              </div>

              {/* Stats Counters row at footer */}
              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-neutral-800/80 relative z-10 text-neutral-200">
                <div className="space-y-0.5">
                  <span className="block font-display font-semibold text-xl sm:text-2xl text-[#2997FF]">15 Yrs</span>
                  <span className="block text-[9px] text-neutral-500 font-mono uppercase tracking-wider">{langKey("Experience", "அனுபவம்")}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="block font-display font-semibold text-xl sm:text-2xl text-[#2997FF]">100%</span>
                  <span className="block text-[9px] text-neutral-500 font-mono uppercase tracking-wider">{langKey("Privacy Assured", "முழு பாதுகாப்பு")}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="block font-display font-semibold text-xl sm:text-2xl text-[#2997FF]">₹50</span>
                  <span className="block text-[9px] text-neutral-500 font-mono uppercase tracking-wider">{langKey("Starting prices", "குறைந்தபட்ச கட்டணம்")}</span>
                </div>
              </div>
            </div>

            {/* Right Column: Premium Cinematic Slideshow Gallery */}
            <div 
              id="premium-slideshow-hero"
              className="lg:col-span-5 relative bg-[#09090b] p-4 sm:p-6 lg:p-8 flex flex-col justify-between items-stretch select-none"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              {/* Image Frame Container with absolute layout */}
              <div className="flex-1 flex flex-col relative overflow-hidden rounded-[2rem] border border-neutral-800/90 bg-neutral-950 min-h-[420px] sm:min-h-[480px]">
                
                {/* Slideshow Loop with AnimatePresence */}
                <div className="absolute inset-0 overflow-hidden">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.div
                      key={currentSlide}
                      className="absolute inset-0 w-full h-full"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1.3, ease: "easeInOut" }}
                    >
                      {/* Scale zoom animation (Ken Burns Effect) */}
                      <motion.img
                        src={slides[currentSlide].image}
                        alt={slides[currentSlide].title}
                        referrerPolicy="no-referrer"
                        initial={{ scale: 1.0 }}
                        animate={{ scale: 1.05 }}
                        transition={{ duration: 4.5, ease: "easeOut" }}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      
                      {/* Premium Subtle Gradient Overlay for Text Readability & Luxe Glow */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent pointer-events-none" />
                      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/60 to-transparent pointer-events-none" />
                      
                      {/* Visual Content Block overlay inside the slide */}
                      <div className="absolute inset-0 p-6 flex flex-col justify-between items-start z-10">
                        {/* Slide Category/Badge */}
                        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-semibold font-mono tracking-wider border backdrop-blur-md uppercase shadow-lg transition-all ${slides[currentSlide].tagColor}`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse shrink-0" />
                          <span>{slides[currentSlide].tag}</span>
                        </div>
                        
                        {/* Slide Title & Subtitle */}
                        <div className="space-y-2 max-w-sm mt-auto pb-12">
                          <h3 className="font-display font-medium text-lg sm:text-xl md:text-2xl text-white tracking-tight leading-tight drop-shadow-md">
                            {slides[currentSlide].title}
                          </h3>
                          <p className="text-[11px] sm:text-xs text-neutral-300 font-sans leading-relaxed drop-shadow-xs">
                            {slides[currentSlide].subtitle}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Slideshow HUD Indicators (HUD Bottom Controls) */}
                <div className="absolute bottom-4 inset-x-6 z-20 flex items-center justify-between pointer-events-auto gap-2">
                  {/* Left Controls: Count & Personalize Slide */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <div className="bg-black/65 backdrop-blur-md border border-neutral-800/80 px-2.5 py-1.5 rounded-lg text-[9px] font-mono font-medium text-neutral-400 tracking-wider shadow-sm flex items-center gap-1">
                      <span className="text-[#2997FF] font-semibold">{String(currentSlide + 1).padStart(2, '0')}</span>
                      <span className="text-neutral-600">/</span>
                      <span>{String(slides.length).padStart(2, '0')}</span>
                    </div>

                    {/* Hidden File Input for Personalizing Slides */}
                    <input
                      type="file"
                      id={`slide-upload-${slides[currentSlide].id}`}
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleSlideImageUpload(slides[currentSlide].id, e)}
                    />
                    
                    <label
                      htmlFor={`slide-upload-${slides[currentSlide].id}`}
                      className="cursor-pointer bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#1a1a1c] dark:hover:bg-neutral-800 border border-[#0071E3]/20 dark:border-neutral-800/80 px-2.5 py-1.5 rounded-lg text-[9px] font-mono text-white dark:text-neutral-300 transition-all shadow-xs flex items-center gap-1"
                      title={language === "ta" ? "உங்கள் போட்டோவை பதிவேற்றவும்" : "Upload your photo for this slide"}
                    >
                      <Camera className="w-3 h-3 text-[#2997FF]" />
                      <span>{language === "ta" ? "போட்டோ பதிவேற்று" : "UPLOAD PHOTO"}</span>
                    </label>

                    {Object.keys(customSlideImages).length > 0 && (
                      <button
                        onClick={handleResetSlides}
                        className="bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 px-2 py-1.5 rounded-lg text-[9px] font-mono text-red-400 transition-all cursor-pointer"
                        title={language === "ta" ? "இயல்பு நிலைக்கு மீட்டமை" : "Reset gallery to default styles"}
                      >
                        {language === "ta" ? "மீட்டமை" : "RESET"}
                      </button>
                    )}
                  </div>

                  {/* Navigation dots */}
                  <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-sm p-1.5 rounded-full border border-white/5 shrink-0">
                    {slides.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentSlide(index)}
                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer focus:outline-none ${
                          currentSlide === index 
                            ? "w-4 bg-[#2997FF] shadow-sm shadow-[#2997FF]/50" 
                            : "w-1.5 bg-neutral-600 hover:bg-neutral-400"
                        }`}
                        title={`Go to slide ${index + 1}`}
                        aria-label={`Go to slide ${index + 1}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Status Overlay Footer - Elegant, styled */}
              <div className="pt-4 border-t border-neutral-800/60 mt-4 flex justify-between items-center text-[10px] text-neutral-500 font-mono">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-ping" />
                  <span>{language === "ta" ? "நேரடி இ-சேவை இயங்குகிறது" : "Live Assistant: Active"}</span>
                </span>
                <span>Malayappa Nagar, Tiruchirappalli</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Trust & Guarantee Section */}
      <section className="bg-neutral-50 dark:bg-[#161617]/40 py-16 px-6 sm:px-10 md:px-16 lg:px-24 rounded-[2rem] border border-neutral-100 dark:border-neutral-800/60 shadow-xs w-full max-w-none transition-colors" id="trust-guarantees">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-full bg-[#0071E3]/10 dark:bg-[#2997FF]/10 text-[#0071E3] dark:text-[#2997FF] flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="font-display font-semibold text-base text-neutral-900 dark:text-white leading-snug">
              {langKey("Official Fast-Tracking", "அதிவேக அங்கீகரிக்கப்பட்ட பதிவு")}
            </h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
              We are an expert digital photo studio supporting PAN and passport registration checklists to ensure error-free online portal submission on the first try.
            </p>
          </div>

          <div className="space-y-3">
            <div className="w-10 h-10 rounded-full bg-[#0071E3]/10 dark:bg-[#2997FF]/10 text-[#0071E3] dark:text-[#2997FF] flex items-center justify-center">
              <Users2 className="w-5 h-5 block" />
            </div>
            <h3 className="font-display font-semibold text-base text-neutral-900 dark:text-white leading-snug">
              {langKey("Retirees & Families Trusted", "குடும்பங்களின் பேராதரவு")}
            </h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Since 2011, we have assisted thousands of local retirees, rural family members, and working professionals with complex software application queues.
            </p>
          </div>

          <div className="space-y-3">
            <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ImageIcon className="w-5 h-5 block" />
            </div>
            <h3 className="font-display font-semibold text-base text-neutral-900 dark:text-white leading-snug">
              {langKey("Fine-Art Archive Materials", "மேம்பட்ட புகைப்பட அச்சுத் தரம்")}
            </h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
              We employ professional micro-pigment light grading, premium imported dustproof framing glasses, and long-lasting photo media for final deliveries.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Services segment - Amplified full-width visual layout */}
      <section className="w-full max-w-none px-6 sm:px-10 md:px-16 lg:px-24 space-y-8" id="featured-carousel">
        <div className="text-center space-y-2">
          <h4 className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest font-mono">
            {langKey("Our Core Demanded Modules", "பிரபலமான சேவை தொகுப்புகள்")}
          </h4>
          <h2 className="font-display font-semibold text-2xl tracking-tight text-neutral-900 dark:text-white">
            {langKey("Most Demanded Support & Photography Services", "அடிக்கடி பயன்படுத்தப்படும் சேவைகள்")}
          </h2>
        </div>

        {/* Product Card grid - Expanded responsive layout columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {featuredServices.map((service) => (
            <motion.div
              whileHover={{ y: -8 }}
              transition={{ type: "spring", stiffness: 700, damping: 15 }}
              key={service.id}
              className="border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 bg-white dark:bg-[#161617] hover:border-[#0071E3]/40 dark:hover:border-[#2997FF]/40 hover:shadow-md transition-colors duration-200 flex flex-col justify-between h-72 shadow-3xs group cursor-pointer"
            >
              <div className="space-y-2">
                <span className="text-[10px] text-[#0071E3] dark:text-[#2997FF] font-bold font-mono uppercase bg-[#0071E3]/10 dark:bg-[#2997FF]/10 px-2 py-0.5 rounded-full">
                  {language === "ta" ? service.categoryTa || service.category : service.category}
                </span>
                <h3 className="font-display font-semibold text-xs sm:text-sm text-neutral-900 dark:text-white leading-snug mt-2 line-clamp-2">
                  {language === "ta" ? service.nameTa || service.name : service.name}
                </h3>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-4 leading-relaxed">
                  {language === "ta" ? service.descriptionTa || service.description : service.description}
                </p>
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-neutral-100 dark:border-neutral-800">
                <button
                  onClick={() => onSelectService(service)}
                  className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:text-[#0071E3] dark:hover:text-[#2997FF] hover:underline cursor-pointer focus:outline-none transition-colors"
                >
                  {langKey("Details", "விவரங்கள்")}
                </button>
                <button
                  onClick={() => onNavigateToBooking(service)}
                  className="bg-neutral-100 dark:bg-neutral-800 hover:bg-[#0071E3] dark:hover:bg-[#2997FF] hover:text-white dark:hover:text-black text-neutral-800 dark:text-neutral-200 rounded-full px-3.5 py-1.5 text-[10px] font-semibold transition-colors duration-200 flex items-center gap-1.5 focus:outline-none cursor-pointer"
                >
                  <CalendarDays className="w-3.5 h-3.5" />
                  {langKey("Book", "முன்பதிவு")}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-neutral-50 dark:bg-[#121214]/55 border-y border-neutral-100 dark:border-neutral-950 py-16 px-6 sm:px-10 md:px-16 lg:px-24" id="testimonials">
        <div className="w-full max-w-none space-y-10">
          <div className="text-center space-y-1">
            <h4 className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest font-mono">Testimonials</h4>
            <h2 className="font-display font-semibold text-xl text-neutral-900 dark:text-white">Loved by retirees and families alike</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-neutral-700 dark:text-neutral-300">
            <div className="bg-white dark:bg-[#161617] border border-neutral-100 dark:border-neutral-800/80 p-6 rounded-3xl space-y-4 shadow-3xs transition-all">
              <div className="flex items-center gap-1 text-yellow-400">
                <Star className="w-4 h-4 fill-yellow-400" />
                <Star className="w-4 h-4 fill-yellow-400" />
                <Star className="w-4 h-4 fill-yellow-400" />
                <Star className="w-4 h-4 fill-yellow-400" />
                <Star className="w-4 h-4 fill-yellow-400" />
              </div>
              <p className="italic leading-relaxed font-sans text-neutral-600 dark:text-neutral-300">
                "I needed passport size photos matching strict official standards for my visa application. They finished the setup in New Digital Photos in 10 minutes and even sent a high-res digital copy automatically. Premium!"
              </p>
              <div className="space-y-0.5">
                <span className="block font-medium text-neutral-900 dark:text-white">Venkatesh Selvam</span>
                <span className="block text-[10px] text-neutral-400 dark:text-neutral-500 font-mono uppercase">Banking Candidate</span>
              </div>
            </div>

            <div className="bg-white dark:bg-[#161617] border border-neutral-100 dark:border-neutral-800/80 p-6 rounded-3xl space-y-4 shadow-3xs transition-all">
              <div className="flex items-center gap-1 text-yellow-400">
                <Star className="w-4 h-4 fill-yellow-400" />
                <Star className="w-4 h-4 fill-yellow-400" />
                <Star className="w-4 h-4 fill-yellow-400" />
                <Star className="w-4 h-4 fill-yellow-400" />
                <Star className="w-4 h-4 fill-yellow-400" />
              </div>
              <p className="italic leading-relaxed font-sans text-neutral-600 dark:text-neutral-300">
                "I wanted to file address corrections on my PAN card. They assisted me completely to get it approved on the very first try. The physical service in Tiruchirappalli is highly supportive of senior citizens."
              </p>
              <div className="space-y-0.5">
                <span className="block font-medium text-neutral-950 dark:text-white">Dr. Meenakshi Sundaram</span>
                <span className="block text-[10px] text-neutral-400 dark:text-neutral-500 font-mono uppercase">Professor</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Accordion FAQ block */}
      <section className="w-full max-w-none px-6 sm:px-10 md:px-16 lg:px-24 space-y-8" id="faq-accordions">
        <h3 className="font-display font-semibold text-xl text-neutral-900 dark:text-white text-center">
          {langKey("Frequently Asked Queries", "அடிக்கடி கேட்கப்படும் கேள்விகள்")}
        </h3>

        <div className="divide-y divide-neutral-100 dark:divide-neutral-800 border-t border-b border-neutral-100 dark:border-neutral-800">
          {FAQs.map((faq, i) => (
            <div key={i} className="py-4 space-y-1.5 text-xs text-neutral-700 dark:text-neutral-300">
              <h4 className="font-medium text-neutral-900 dark:text-white flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-neutral-900 dark:text-[#2997FF] shrink-0" />
                {faq.q}
              </h4>
              <p className="text-neutral-500 dark:text-neutral-400 leading-relaxed pl-6">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final Contact Call-To-Action Banner */}
      <section className="bg-neutral-900 dark:bg-[#161617] border border-neutral-800 dark:border-neutral-800/80 text-white p-8 sm:p-12 lg:p-16 rounded-[2.5rem] w-full max-w-none text-center space-y-6 relative overflow-hidden transition-all" id="contact-panel">
        <div className="space-y-2">
          <span className="text-[10px] text-[#0071E3] dark:text-[#2997FF] font-bold font-mono tracking-widest uppercase">
            {langKey("ESTABLISHED 2011", "நிறுவப்பட்ட ஆண்டு 2011")}
          </span>
          <h2 className="font-display font-semibold text-2xl sm:text-4xl tracking-tight text-white leading-tight">
            {langKey("Ready to Schedule Your Appointment Slot?", "முன்பதிவை மேற்கொள்ள தயாரா?")}
          </h2>
          <p className="text-sm text-neutral-400 dark:text-neutral-500 max-w-lg mx-auto">
            {langKey("Reserve an appointment slot online, or visit our studio directly for immediate support.", "இணைய வழியிலேயே முன்பதிவு செய்து தங்களுக்கு ஒதுக்கப்பட்ட நேரத்தில் தங்குதடையற்ற பிரீமியம் சேவையை அனுபவித்துப் பெறுங்கள்.")}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            onClick={() => onNavigateToSection("catalog")}
            className="bg-white hover:bg-neutral-100 text-black text-xs font-semibold px-8 py-3.5 rounded-full cursor-pointer focus:outline-none transition-colors border border-transparent dark:border-white/10"
          >
            {langKey("Browse Services Catalogue", "சேவை பட்டியலை பார்")}
          </button>
          <a
            href="https://mail.google.com/mail/?view=cm&fs=1&to=newdigitalphotos@gmail.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-white border border-neutral-700 dark:border-neutral-800 hover:border-white dark:hover:border-white px-8 py-3.5 rounded-full transition-all"
          >
            Email Support
          </a>
        </div>

        {/* Small subtitle indicator */}
        <div className="pt-6 text-[10px] text-neutral-500 dark:text-neutral-500 font-mono">
          New Digital Photos | No 1, Naval Building, Oill Mill Bus Stop, Thanjavur Rd, Malayappa Nagar, Tiruchirappalli - 620010
        </div>
      </section>
      
    </div>
  );
}

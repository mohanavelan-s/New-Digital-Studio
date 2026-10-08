import { useState, useEffect } from "react";
import { 
  Sparkles, CalendarRange, FolderClock, Users, Globe, 
  HelpCircle, ChevronRight, Award, Lock, BookMarked,
  Sun, Moon, UserCog, LogOut, ChevronDown, Settings
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Service, Booking, UserProfile } from "./types";
import { SERVICES } from "./data";
import LandingPage from "./components/LandingPage";
import MarketplacePage from "./components/MarketplacePage";
import ServiceDetailModal from "./components/ServiceDetailModal";
import AppointmentBooking from "./components/AppointmentBooking";
import CustomerDashboard from "./components/CustomerDashboard";
import AdminDashboard from "./components/AdminDashboard";
import AIChatbot from "./components/AIChatbot";
import AuthPage from "./components/AuthPage";
import SettingsModal from "./components/SettingsModal";

export default function App() {
  const [activeTab, setActiveTab] = useState<"home" | "catalog" | "profile" | "admin">("home");
  const [language, setLanguage] = useState<"en" | "ta">("en");
  
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    if (typeof window !== "undefined") {
      const savedUser = localStorage.getItem("currentUser");
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          if (parsed && parsed.role) {
            parsed.role = parsed.role.toLowerCase();
          }
          return parsed;
        } catch (e) {
          return null;
        }
      }
    }
    return null;
  });

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("currentUser", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("currentUser");
    }
  }, [currentUser]);

  
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("theme");
      if (saved) return saved === "dark";
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return false;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);
  
  // Real-time loaded database collections from server
  const [allServices, setServices] = useState<Service[]>(SERVICES);
  const [allBookings, setBookings] = useState<Booking[]>([]);
  
  // Selected views
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [bookingService, setBookingService] = useState<Service | null>(null);
  const [pendingBookingService, setPendingBookingService] = useState<Service | null>(null);

  const handleNavigateToBooking = (service: Service) => {
    if (!currentUser) {
      setPendingBookingService(service);
      setShowAuthModal(true);
    } else {
      setBookingService(service);
    }
  };
  
  // Custom smart search state
  const [aiSearchQuery, setAiSearchQuery] = useState("");
  const [aiSearchLoading, setAiSearchLoading] = useState(false);
  const [aiSearchResults, setAiSearchResults] = useState<any[]>([]);

  // Banner notice triggers
  const [bannerNotice, setBannerNotice] = useState<string | null>(
    "New Digital Photos: Beautiful teak wood & acrylic custom frames with urgent same-day delivery are now live."
  );

  // Synchronize with Express backend server on mount 
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const token = localStorage.getItem("ndp_auth_token");
      const headers: Record<string, string> = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const sRes = await fetch("/api/services");
      if (sRes.ok) {
        const sData = await sRes.json();
        setServices(sData);
      }
      
      const bRes = await fetch("/api/bookings", { headers });
      if (bRes.ok) {
        const bData = await bRes.json();
        setBookings(bData);
      }
    } catch (e) {
      console.warn("Backend server connection warming up: running client offline data mode.", e);
    }
  };

  // Trigger Gemini integrated smart recommendation search
  const handleAISmartSearch = async () => {
    if (!aiSearchQuery.trim()) return;
    setAiSearchLoading(true);
    try {
      const res = await fetch("/api/gemini/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: aiSearchQuery })
      });
      if (res.ok) {
        const data = await res.json();
        setAiSearchResults(data);
      }
    } catch (e) {
      console.error("AI Search Error:", e);
    } finally {
      setAiSearchLoading(false);
    }
  };

  // Handle Manual/Auto Document uploading inside customer portal
  const handleUploadDocument = async (bookingId: string, doc: { name: string; size: string; type: string; url?: string }) => {
    try {
      const token = localStorage.getItem("ndp_auth_token");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/bookings/${bookingId}/documents`, {
        method: "POST",
        headers,
        body: JSON.stringify(doc)
      });
      if (res.ok) {
        fetchInitialData();
        setBannerNotice(`Successfully uploaded file "${doc.name}" to Booking ${bookingId}!`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteDocument = async (bookingId: string) => {
    try {
      const token = localStorage.getItem("ndp_auth_token");
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/bookings/${bookingId}/documents`, {
        method: "DELETE",
        headers
      });
      if (res.ok) {
        fetchInitialData();
        setBannerNotice(`Uploaded document removed for Booking ${bookingId}.`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Handle appointment cancellation request
  const handleCancelBooking = async (bookingId: string) => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        fetchInitialData();
        setBannerNotice(`Booking ${bookingId} deleted successfully.`);
      }
    } catch (e) {
      console.error(e);
      // fallback-cancel offline
      setBookings(prev => prev.filter(b => b.id !== bookingId));
    }
  };

  // Handle customer appointment cancellation request
  const handleCustomerCancelBooking = async (bookingId: string) => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}?by=customer`, {
        method: "DELETE"
      });
      if (res.ok) {
        fetchInitialData();
        setBannerNotice(`Booking ${bookingId} cancelled successfully.`);
      }
    } catch (e) {
      console.error(e);
      // fallback-cancel offline
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: "Cancelled", cancelledByCustomer: true } : b));
    }
  };

  // Triggered when scheduler submits a form
  const handleBookingSuccess = (bookingId: string) => {
    setBookingService(null);
    fetchInitialData();
    setActiveTab("profile");
    setBannerNotice(`Filing Request Lock Success! Booking Reference ID: ${bookingId}. Please update required papers below.`);
  };

  // Admin changing user filing status with optional parameters
  const handleChangeStatus = async (
    bookingId: string, 
    statusOrPayload: any, 
    additionalFields?: { adminMessage?: string; requiredAdditionalInfo?: string }
  ) => {
    try {
      let bodyData: any = {};
      if (typeof statusOrPayload === "string") {
        bodyData = { status: statusOrPayload, ...additionalFields };
      } else {
        bodyData = { ...statusOrPayload };
      }

      const res = await fetch(`/api/bookings/${bookingId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyData)
      });
      if (res.ok) {
        fetchInitialData();
      }
    } catch (e) {
      console.error(e);
      // Fallback offline updating
      setBookings(prev => prev.map(b => {
        if (b.id === bookingId) {
          const newStatus = typeof statusOrPayload === "string" ? statusOrPayload : statusOrPayload.status;
          const isCancelled = newStatus === "Cancelled";
          if (typeof statusOrPayload === "string") {
            return { 
              ...b, 
              status: statusOrPayload, 
              cancelledByCustomer: isCancelled ? b.cancelledByCustomer : false,
              ...additionalFields 
            };
          } else {
            return { 
              ...b, 
              cancelledByCustomer: isCancelled ? b.cancelledByCustomer : false,
              ...statusOrPayload 
            };
          }
        }
        return b;
      }));
    }
  };

  // Admin adding manual entry
  const handleAdminAddBooking = async (bookingPayload: any) => {
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingPayload)
      });
      if (res.ok) {
        fetchInitialData();
        setBannerNotice("Manual booking successfully indexed by server store!");
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className={`min-h-screen font-sans flex flex-col justify-between selection:bg-[#0071E3]/20 transition-colors duration-300 ${
      darkMode 
        ? "dark bg-[#0f0f10] text-[#E3E3E7]" 
        : "bg-[#F5F5F7] text-[#1D1D1F]"
    }`}>
      
      {/* Sticky Premium Apple Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/85 dark:bg-neutral-900/85 backdrop-blur-md border-b border-gray-200 dark:border-neutral-800 px-4 sm:px-10 md:px-16 lg:px-24 py-3.5 transition-colors">
        <div className="w-full flex items-center justify-between gap-4">
          
          {/* Logo element with serving indicator */}
          <button 
            onClick={() => { setActiveTab("home"); setBookingService(null); }}
            className="flex items-center gap-2 group text-left cursor-pointer focus:outline-none"
          >
            <div className="w-8 h-8 rounded-full bg-black dark:bg-white flex items-center justify-center font-display font-semibold text-white dark:text-black tracking-widest leading-none">
              N
            </div>
            <div>
              <span className="block font-display font-medium text-xs tracking-tight text-neutral-900 dark:text-white">
                {language === "ta" ? "நியூ டிஜிட்டல் போடோஸ்" : "NEW DIGITAL PHOTOS"}
              </span>
              <span className="block text-[8px] text-neutral-400 dark:text-[#8E8E93] font-mono uppercase tracking-wider">
                Studio & Services since 2011
              </span>
            </div>
          </button>

          {/* Navigation link bar */}
          <nav className="hidden md:flex items-center gap-8 text-[11px] font-medium tracking-wide uppercase font-mono text-neutral-500 dark:text-neutral-400">
            <button 
              onClick={() => { setActiveTab("home"); setBookingService(null); }}
              className={`hover:text-black dark:hover:text-white transition-colors focus:outline-none cursor-pointer ${activeTab === "home" ? "text-black dark:text-white font-semibold" : ""}`}
            >
              {language === "ta" ? "முகப்பு" : "Home Overview"}
            </button>
            <button 
              onClick={() => { setActiveTab("catalog"); setBookingService(null); }}
              className={`hover:text-black dark:hover:text-white transition-colors focus:outline-none cursor-pointer ${activeTab === "catalog" ? "text-black dark:text-white font-semibold" : ""}`}
            >
              {language === "ta" ? "சேவைகள் சந்தை" : "Services Market"}
            </button>
            <button 
              onClick={() => { setActiveTab("profile"); setBookingService(null); }}
              className={`hover:text-black dark:hover:text-white transition-colors focus:outline-none cursor-pointer ${activeTab === "profile" ? "text-black dark:text-white font-semibold" : ""}`}
            >
              {language === "ta" ? "வாடிக்கையாளர் போர்டல்" : "Client Workspace"}
            </button>
            <button 
              onClick={() => { setActiveTab("admin"); setBookingService(null); }}
              className={`hover:text-black dark:hover:text-white transition-colors focus:outline-none cursor-pointer ${activeTab === "admin" ? "text-black dark:text-white font-semibold" : ""}`}
            >
              <span className="flex items-center gap-1">
                <Lock className="w-3 h-3 shrink-0" />
                {language === "ta" ? "அட்மின்" : "Admin Panel"}
              </span>
            </button>
          </nav>

          {/* Switch language, dark mode and CTAs */}
          <div className="flex items-center gap-3">
            {/* Dark Mode Toggle Button */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="flex items-center justify-center w-8 h-8 rounded-full border border-gray-200 dark:border-neutral-800 hover:border-[#0071E3] dark:hover:border-[#0071E3] bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 transition-colors cursor-pointer"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-neutral-600" />}
            </button>

            <button
              onClick={() => setLanguage(language === "en" ? "ta" : "en")}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-gray-200 dark:border-neutral-800 hover:border-[#0071E3] dark:hover:border-[#0071E3] text-[10px] uppercase font-mono tracking-wider font-semibold transition-colors bg-white dark:bg-neutral-800 cursor-pointer text-neutral-800 dark:text-neutral-200"
              title="Switch Language / மொழியை மாற்றவும்"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{language === "en" ? "தமிழ்" : "English"}</span>
            </button>
            
            {currentUser ? (
              <div className="relative">
                {/* Profile Icon triggers menu list */}
                <button 
                  onClick={() => setShowProfileMenu(prev => !prev)}
                  className="flex items-center gap-1 focus:outline-none rounded-full p-0.5 transition-all text-left cursor-pointer"
                  title={`${currentUser.name} (${currentUser.email})`}
                >
                  <div className="w-8 h-8 rounded-full bg-[#0071E3] dark:bg-[#2997FF] text-white flex items-center justify-center font-semibold text-[10px] uppercase shadow-sm border border-white/10 shrink-0">
                    {currentUser.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                  </div>
                  <ChevronDown className={`w-3 h-3 text-neutral-500 dark:text-neutral-400 transition-transform ${showProfileMenu ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {showProfileMenu && (
                  <>
                    {/* Overlay to close menu */}
                    <div 
                      className="fixed inset-0 z-30" 
                      onClick={() => setShowProfileMenu(false)}
                    />
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1c1c1e] border border-gray-200 dark:border-neutral-800 rounded-2xl shadow-xl p-3.5 z-40 space-y-3 transition-colors">
                      <div className="pb-2 border-b border-neutral-100 dark:border-neutral-800">
                        <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                          {currentUser.name}
                        </p>
                        <p className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate font-mono mt-0.5">
                          {currentUser.email}
                        </p>
                        <p className="text-[9px] text-neutral-400 dark:text-neutral-500 mt-1 uppercase font-semibold tracking-wider">
                          {currentUser.role?.toLowerCase() === "admin" ? "Staff Administrator" : "Verified Customer"}
                        </p>
                      </div>

                      <div className="space-y-1">
                        <button
                          onClick={() => {
                            setShowProfileMenu(false);
                            setShowSettingsModal(true);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800/60 rounded-xl transition-all text-left cursor-pointer"
                        >
                          <Settings className="w-4 h-4 text-neutral-500 dark:text-neutral-450" />
                          <span>{language === "ta" ? "சுயவிவர அமைப்புகள்" : "Settings / Edit Profile"}</span>
                        </button>
                        
                        {currentUser.role?.toLowerCase() === "admin" && (
                          <button
                            onClick={() => {
                              setShowProfileMenu(false);
                              setActiveTab("admin");
                            }}
                            className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-[#0071E3] dark:text-[#2997FF] hover:bg-blue-50/50 dark:hover:bg-blue-950/20 rounded-xl transition-all text-left cursor-pointer"
                          >
                            <UserCog className="w-4 h-4" />
                            <span>{language === "ta" ? "நிர்வாக மேலாண்மை" : "Staff Console"}</span>
                          </button>
                        )}
                      </div>

                      <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800">
                        <button
                          onClick={() => {
                            setShowProfileMenu(false);
                            setCurrentUser(null);
                            setBannerNotice(language === "ta" ? "தாங்கள் வெற்றிகரமாக வெளியேறிவிட்டீர்கள்." : "You have logged out successfully.");
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-semibold text-red-500 hover:bg-red-50/40 dark:hover:bg-red-950/10 rounded-xl transition-all text-left cursor-pointer"
                        >
                          <LogOut className="w-4 h-4 shrink-0" />
                          <span>{language === "ta" ? "வெளியேறு" : "Sign Out"}</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[10px] uppercase font-mono tracking-wider font-semibold transition-colors cursor-pointer shadow-sm"
              >
                {language === "ta" ? "அக்கவுண்ட்" : "Sign In / Join"}
              </button>
            )}
            
            {/* Quick Catalog link button */}
            <button
              onClick={() => setActiveTab("catalog")}
              className="hidden lg:inline-flex bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#0071E3] dark:hover:bg-[#1483EC] text-white rounded-full py-1.5 px-4 text-[10px] font-semibold tracking-wider uppercase font-mono cursor-pointer transition-all border border-transparent shadow-sm hover:shadow-md"
            >
              Book Service
            </button>
          </div>
        </div>
      </header>

      {/* Global Banner Announcement if active */}
      <AnimatePresence>
        {bannerNotice && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-[#0071E3] text-white px-4 py-2.5 text-center text-xs font-semibold tracking-wide flex items-center justify-center gap-3 relative shadow-md"
            id="banner-guarantee"
          >
            <span className="flex-1 max-w-5xl">
              {bannerNotice}
            </span>
            <button 
              onClick={() => setBannerNotice(null)}
              className="w-5 h-5 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white shrink-0 text-xs cursor-pointer focus:outline-none transition-colors"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main View Port Container without maximum width limitation to prevent weird side white spaces */}
      <main className="flex-1 py-10 px-4 sm:px-10 md:px-16 lg:px-24 w-full">
        <AnimatePresence mode="wait">
          
          {/* Appointment Scheduler override view */}
          {bookingService ? (
            <motion.div
              key="scheduler"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <AppointmentBooking
                service={bookingService}
                onBack={() => setBookingService(null)}
                onSuccess={handleBookingSuccess}
                language={language}
                currentUser={currentUser}
              />
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.15 }}
            >
              {activeTab === "home" && (
                <LandingPage
                  services={allServices}
                  onSelectService={setSelectedService}
                  onNavigateToBooking={handleNavigateToBooking}
                  onNavigateToSection={setActiveTab}
                  language={language}
                  aiSearchQuery={aiSearchQuery}
                  setAiSearchQuery={setAiSearchQuery}
                  aiSearchLoading={aiSearchLoading}
                  aiSmartSearch={handleAISmartSearch}
                  aiSearchResults={aiSearchResults}
                  onOpenAuthModal={() => setShowAuthModal(true)}
                  currentUser={currentUser}
                />
              )}

              {activeTab === "catalog" && (
                <MarketplacePage
                  services={allServices}
                  onSelectService={setSelectedService}
                  onNavigateToBooking={handleNavigateToBooking}
                  language={language}
                />
              )}

              {activeTab === "profile" && (
                currentUser ? (
                  <CustomerDashboard
                    bookings={allBookings.filter(b => b.email.toLowerCase() === currentUser.email.toLowerCase())}
                    onUploadDoc={handleUploadDocument}
                    onDeleteDoc={handleDeleteDocument}
                    onCancelBooking={handleCustomerCancelBooking}
                    onRefresh={fetchInitialData}
                    language={language}
                    currentUser={currentUser}
                  />
                ) : (
                  <div className="max-w-md mx-auto py-8">
                    <div className="text-center mb-6">
                      <h3 className="font-display font-medium text-lg text-neutral-900 dark:text-white leading-tight">
                        {language === "ta" ? "உங்கள் வாடிக்கையாளர் தளம்" : "Your Client Workspace"}
                      </h3>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1 max-w-xs mx-auto">
                        {language === "ta" ? "விண்ணப்ப நிலையை காண மற்றும் ஆவணங்களை பதிவேற்ற உங்கள் கணக்கில் உள்நுழையவும்." : "Please sign in or create an account to view scheduled filings, track status and upload required papers."}
                      </p>
                    </div>
                    <AuthPage 
                      onSuccess={(user) => {
                        setCurrentUser(user);
                        if (pendingBookingService) {
                          setBookingService(pendingBookingService);
                          setPendingBookingService(null);
                        } else {
                          setActiveTab("profile");
                        }
                        setBannerNotice(language === "ta" ? `வெற்றிகரமாக உள்நுழைந்துள்ளீர்கள்! மீண்டும் வருக, ${user.name}!` : `Logged in successfully! Welcome back, ${user.name}!`);
                      }}
                      language={language}
                    />
                  </div>
                )
              )}

              {activeTab === "admin" && (
                currentUser?.role?.toLowerCase() === "admin" ? (
                  <AdminDashboard
                    bookings={allBookings}
                    services={allServices}
                    onChangeStatus={handleChangeStatus}
                    onDeleteBooking={handleCancelBooking}
                    onAddBooking={handleAdminAddBooking}
                    language={language}
                  />
                ) : (
                  <div className="max-w-md mx-auto py-8">
                    <div className="text-center mb-6">
                      <div className="w-12 h-12 rounded-full bg-[#0071E3]/10 dark:bg-[#2997FF]/10 text-[#0071E3] dark:text-[#2997FF] flex items-center justify-center mx-auto mb-3">
                        <Lock className="w-5 h-5" />
                      </div>
                      <h3 className="font-display font-medium text-lg text-neutral-900 dark:text-white leading-tight">
                        {language === "ta" ? "அட்மின் அங்கீகாரம் தேவை" : "Admin Authentication Required"}
                      </h3>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1 max-w-xs mx-auto">
                        {language === "ta" ? "அட்மினிஸ்ட்ரேட்டர் கணக்கை பயன்படுத்தி உள்நுழையவும்." : "This workspace area displays private client records. Please sign in with an Administrator profile."}
                      </p>
                    </div>
                    
                    <AuthPage 
                      onSuccess={(user) => {
                        setCurrentUser(user);
                        setActiveTab("admin");
                        setBannerNotice(language === "ta" ? "அட்மின் கட்டுப்பாட்டு தளம் வெற்றிகரமாக திறக்கப்பட்டது!" : "Administrator mode successfully unlocked!");
                      }}
                      language={language}
                    />
                  </div>
                )
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Footer notes with wider layout and dark-mode compatibility */}
      <footer className="border-t border-neutral-105 dark:border-neutral-800 py-8 px-4 sm:px-10 md:px-16 lg:px-24 text-center text-xs text-neutral-400 dark:text-neutral-500 bg-neutral-50/50 dark:bg-neutral-950/45 transition-colors">
        <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p>© 2011 - 2026 New Digital Photos & Studio. Tiruchirappalli, Tamil Nadu. All Rights Reserved.</p>
          <div className="flex gap-4 justify-center text-[10px] font-mono uppercase tracking-wider">
            <span className="text-neutral-500 dark:text-neutral-400 font-semibold">{language === "ta" ? "நியூ டிஜிட்டல் ஸ்டுடியோ" : "Premium Studio Portal"}</span>
            <span>|</span>
            <button onClick={() => setActiveTab("admin")} className="hover:underline flex items-center gap-0.5 focus:outline-none text-[#0071E3] dark:text-[#2997FF] cursor-pointer">
              <Lock className="w-3 h-3" /> System Logs Access
            </button>
          </div>
        </div>
      </footer>

      {/* Floating AI Assistant Integration */}
      <AIChatbot />

      {/* Service Detail Popup modal */}
      <AnimatePresence>
        {selectedService && (
          <ServiceDetailModal
            service={selectedService}
            onClose={() => setSelectedService(null)}
            onBook={() => handleNavigateToBooking(selectedService)}
            language={language}
          />
        )}
      </AnimatePresence>

      {/* Auth Popup modal */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm"
            >
              <AuthPage
                onSuccess={(user) => {
                  setCurrentUser(user);
                  setShowAuthModal(false);
                  if (pendingBookingService) {
                    setBookingService(pendingBookingService);
                    setPendingBookingService(null);
                  } else {
                    setActiveTab("profile");
                  }
                  setBannerNotice(language === "ta" ? `வெற்றிகரமாக உள்நுழைந்துள்ளீர்கள்! மீண்டும் வருக, ${user.name}!` : `Logged in successfully! Welcome back, ${user.name}!`);
                }}
                onClose={() => {
                  setShowAuthModal(false);
                  setPendingBookingService(null);
                }}
                language={language}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      {showSettingsModal && currentUser && (
        <SettingsModal
          currentUser={currentUser}
          language={language}
          onUpdate={(updatedUser) => {
            setCurrentUser(updatedUser);
          }}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

    </div>
  );
}

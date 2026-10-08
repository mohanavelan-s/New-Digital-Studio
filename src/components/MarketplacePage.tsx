import { useState } from "react";
import { Search, Grid, HelpCircle, CheckCircle, Clock } from "lucide-react";
import { Service, CategoryFilter } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface MarketplacePageProps {
  services: Service[];
  onSelectService: (service: Service) => void;
  onNavigateToBooking: (service: Service) => void;
  language: "en" | "ta";
}

export default function MarketplacePage({ services, onSelectService, onNavigateToBooking, language }: MarketplacePageProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const t = (enKey: string) => {
    if (language === "ta") {
      if (enKey === "Government Services") return "அரசு சேவைகள்";
      if (enKey === "Photo Services") return "புகைப்பட சேவைகள்";
      if (enKey === "Insurance Services") return "காப்பீட்டு சேவைகள்";
      if (enKey === "Student Services") return "மாணவர் சேவைகள்";
      if (enKey === "Vestige & Business") return "வெஸ்டிஜ் & வாய்ப்புகள்";
      if (enKey === "All") return "அனைத்தும்";
    }
    return enKey;
  };

  const categories: CategoryFilter[] = ["All", "Government Services", "Photo Services", "Insurance Services", "Vestige & Business"];

  // Filter catalogue list
  const filteredServices = services.filter((s) => {
    const categoryMatches = selectedCategory === "All" || s.category === selectedCategory;
    const queryMatches = 
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      s.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
      s.category.toLowerCase().includes(searchQuery.toLowerCase());
    return categoryMatches && queryMatches;
  });

  return (
    <div className="space-y-8 font-sans" id="services-marketplace">
      {/* Search and Filters Hub */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-medium text-lg leading-tight text-neutral-900 dark:text-white">
              {language === "ta" ? "சேவைகள் சந்தை" : "Services Marketplace"}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              {language === "ta" ? "அனைத்து டிஜிட்டல் மற்றும் புகைப்பட சேவைகளையும் ஆராயுங்கள்" : "Browse and reserve our premium Photo, government advisory and Student services."}
            </p>
          </div>

          {/* Search box inline */}
          <div className="relative min-w-[280px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 dark:text-neutral-500">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={language === "ta" ? "பாஸ்போர்ட், பான், ஆதார் சேவைகளைத் தேடு..." : "Search photo, passport, PAN card..."}
              className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 outline-none focus:border-[#0071E3] dark:focus:border-[#2997FF] transition-all bg-white dark:bg-[#161617] text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500"
            />
          </div>
        </div>

        {/* Category Pill Switcher */}
        <div className="flex flex-wrap gap-1.5 border-b border-gray-200 dark:border-neutral-800 pb-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-[10px] uppercase font-mono px-4 py-2 rounded-lg transition-all cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#0071E3] dark:bg-[#2997FF] text-white font-semibold shadow-xs"
                  : "bg-white dark:bg-[#161617] text-neutral-500 dark:text-neutral-400 hover:text-[#0071E3] dark:hover:text-[#2997FF] hover:bg-[#0071E3]/5 dark:hover:bg-[#2997FF]/5 border border-gray-200 dark:border-neutral-800"
              }`}
            >
              {t(cat)}
            </button>
          ))}
        </div>
      </div>

      {/* Services List output grid */}
      {filteredServices.length === 0 ? (
        <div className="border border-dashed border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-[#161617]/30 rounded-3xl p-12 text-center space-y-2">
          <HelpCircle className="w-8 h-8 text-neutral-400 dark:text-neutral-600 mx-auto" />
          <p className="text-xs text-neutral-500 dark:text-neutral-400">No services match your request criteria. Please ask our AI chat helper!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredServices.map((service) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -15 }}
                whileHover={{ y: -6 }}
                transition={{ type: "spring", stiffness: 380, damping: 26, opacity: { duration: 0.15 } }}
                key={service.id}
                className="border border-gray-200 dark:border-neutral-800 hover:border-[#0071E3]/20 dark:hover:border-[#2997FF]/20 rounded-3xl p-6 bg-white dark:bg-[#161617] transition-colors duration-200 flex flex-col justify-between h-[300px] shadow-sm hover:shadow-md group cursor-pointer"
              >
                <div className="space-y-2">
                  <span className="text-[10px] text-[#0071E3] dark:text-[#2997FF] font-bold font-mono uppercase bg-[#0071E3]/10 dark:bg-[#2997FF]/10 px-2 py-0.5 rounded-full inline-block">
                    {language === "ta" ? service.categoryTa || service.category : service.category}
                  </span>
                  <h4 className="font-display font-medium text-base text-neutral-900 dark:text-white leading-snug mt-2 truncate">
                    {language === "ta" ? service.nameTa || service.name : service.name}
                  </h4>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-3 leading-relaxed mt-1">
                    {language === "ta" ? service.descriptionTa || service.description : service.description}
                  </p>
                </div>

                {/* Extra specifications highlights */}
                <div className="space-y-2 pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-[10px] text-neutral-500 dark:text-neutral-400 font-mono">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    {language === "ta" ? service.timeTa || service.time : service.time}
                  </span>

                  <span className="font-sans font-semibold text-neutral-900 dark:text-neutral-200">
                    {service.price === 0 ? (language === "ta" ? "இலவச ஆலோசனை" : "Free Consultation") : `₹${service.price}`}
                  </span>
                </div>

                {/* Card CTA triggers */}
                <div className="grid grid-cols-2 gap-2 pt-3">
                  <button
                    onClick={() => onSelectService(service)}
                    className="w-full bg-gray-100 dark:bg-neutral-800 hover:bg-gray-200 dark:hover:bg-neutral-700 text-[#1D1D1F] dark:text-neutral-200 rounded-xl py-2 px-3 text-xs font-semibold transition-colors duration-200 cursor-pointer"
                  >
                    {language === "ta" ? "விவரங்கள்" : "View Details"}
                  </button>
                  <button
                    onClick={() => onNavigateToBooking(service)}
                    className="w-full bg-[#0071E3] dark:bg-[#0071E3] hover:bg-[#0077ED] dark:hover:bg-[#1483EC] text-white rounded-xl py-2 px-3 text-xs font-semibold transition-colors duration-200 cursor-pointer"
                  >
                    {language === "ta" ? "முன்பதிவு" : "Book Service"}
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

import heroStudioImg from "../assets/images/studio_storefront.jpg";
import framingImg from "../assets/images/portfolio_custom_teak_framing_1795962657491.jpg";
import passportImg from "../assets/images/portfolio_passport_portraiture_1795962659152.jpg";
import restorationImg from "../assets/images/portfolio_photo_restoration_1795962656590.jpg";
import advisoryImg from "../assets/images/portfolio_egovernance_advisory_1795962657384.jpg";

export type Language = "en" | "ta";

export type GalleryCategory = "All" | "Framing" | "Portraiture" | "Renewal" | "Advisory";

export interface ShowcaseItem {
  id: string;
  plateNumber: string;
  serviceId: string;
  filterCategory: Exclude<GalleryCategory, "All">;
  title: string;
  titleTa: string;
  category: string;
  categoryTa: string;
  specs: string;
  specsTa: string;
  caption: string;
  captionTa: string;
  alt: string;
  image: string;
  spanClass: string;
  aspectClass: string;
}

export const STUDIO_INFO = {
  name: "New Digital Photos & Studio",
  shortName: "New Digital Photos",
  nameTa: "நியூ டிஜிட்டல் போட்டோஸ் & ஸ்டுடியோ",
  shortNameTa: "நியூ டிஜிட்டல் போட்டோஸ்",
  establishedYear: 2011,
  city: "Tiruchirappalli",
  cityTa: "திருச்சிராப்பள்ளி",
  neighborhood: "Malayappa Nagar, Trichy",
  neighborhoodTa: "மலையப்ப நகர், திருச்சி",
  address: "No 1, Naval Building, Oil Mill Bus Stop, Thanjavur Rd, Malayappa Nagar, Tiruchirappalli - 620010",
  addressTa: "நெ. 1, நாவல் கட்டிடம், ஆயில் மில் பஸ் ஸ்டாப், தஞ்சாவூர் ரோடு, மலையப்ப நகர், திருச்சி - 620010",
  shortAddress: "Naval Building, Malayappa Nagar",
  shortAddressTa: "நாவல் கட்டிடம், மலையப்ப நகர்",
  phones: [
    { display: "+91 97877 29211", href: "tel:+919787729211" },
    { display: "+91 90470 29211", href: "tel:+919047029211" }
  ],
  whatsappDigits: "919787729211",
  email: "newdigitalphotos@gmail.com",
  mapsUrl: "https://maps.app.goo.gl/YN8azvoyFbKcS9Qa7",
  hours: {
    weekdaysEn: "Mon – Sat",
    weekdaysTa: "திங்கள் – சனி",
    weekdaysTime: "09:30 AM – 09:30 PM",
    sundayEn: "Sunday",
    sundayTa: "ஞாயிறு",
    sundayTime: "10:00 AM – 01:00 PM & 06:00 PM – 09:00 PM"
  },
  heroImage: heroStudioImg,
  heroAlt: "New Digital Photo Studio storefront at No 1, Naval Building, Oil Mill Bus Stop, Malayappa Nagar, Tiruchirappalli"
} as const;

export interface GoogleMapsReview {
  id: string;
  exactText: string;
  rating: number;
  avatarUrl: string;
  contributorUrl: string;
  sourceLabelEn: string;
  sourceLabelTa: string;
}

export const GOOGLE_MAPS_SUMMARY = {
  rating: "4.9",
  totalReviews: "100+",
  placeName: "New Digital Photos",
  placeId: "ChIJWXTOSJ31qjsRGUm2X0Uy_3Q",
  locationLabelEn: "Oil Mill Bus Stop, Malayappa Nagar, Tiruchirappalli",
  locationLabelTa: "ஆயில் மில் பஸ் ஸ்டாப், மலையப்ப நகர், திருச்சி",
  mapsUrl: "https://maps.app.goo.gl/YN8azvoyFbKcS9Qa7",
  allReviewsUrl:
    "https://search.google.com/local/reviews?placeid=ChIJWXTOSJ31qjsRGUm2X0Uy_3Q&hl=en&gl=IN"
} as const;

// Strictly verbatim public review excerpts returned directly from Google Maps
// for New Digital Photos (Place ID: ChIJWXTOSJ31qjsRGUm2X0Uy_3Q). Zero fabricated names or text.
export const GOOGLE_MAPS_REVIEWS: GoogleMapsReview[] = [
  {
    id: "Ci9DQUlRQUNvZENodHljRjlvT21reFYwNXhZVkF5T0RoTlJsSk5SSGxtTTFsU2RXYxAB",
    exactText: "Service was quick and the price was reasonable.",
    rating: 5,
    avatarUrl:
      "https://lh3.googleusercontent.com/a-/ALV-UjXTFOSNuLFKR8kH9a8h00qQy_YSQgELfuW3ifxOapH7zpOSdc8=s40-k-cc-rp-mo",
    contributorUrl: "https://www.google.com/maps/contrib/112645138282376916977?hl=en-IN",
    sourceLabelEn: "Google Maps Review",
    sourceLabelTa: "கூகுள் மேப்ஸ் விமர்சனம்"
  },
  {
    id: "Ci9DQUlRQUNvZENodHljRjlvT2xWWlRqaEpOMnhsTjFod1JrMXBaRlJQU0ZaMFZIYxAB",
    exactText: "Highly professional and exceptional quality!",
    rating: 5,
    avatarUrl:
      "https://lh3.googleusercontent.com/a-/ALV-UjV12LCgLUHBqQHMxIlx9K1GNC7NXRK0EU_nMjNhJ-WfbAAglQ16=s40-k-cc-rp-mo",
    contributorUrl: "https://www.google.com/maps/contrib/115043886803365548416?hl=en-IN",
    sourceLabelEn: "Google Maps Review",
    sourceLabelTa: "கூகுள் மேப்ஸ் விமர்சனம்"
  },
  {
    id: "Ci9DQUlRQUNvZENodHljRjlvT2tKYU1uTnhObVpaWVZGUVVsUlpNVlozUVdGQ01FRRAB",
    exactText: "Came for pan card correction, finished quickly, helpful.",
    rating: 5,
    avatarUrl:
      "https://lh3.googleusercontent.com/a/ACg8ocKaeDg1DYAa9DLyEqBaV8MkCqS7VZYVivxlXCWba-S77UINhA=s40-k-cc-rp-mo",
    contributorUrl: "https://www.google.com/maps/contrib/100213882823656606449?hl=en-IN",
    sourceLabelEn: "Google Maps Review",
    sourceLabelTa: "கூகுள் மேப்ஸ் விமர்சனம்"
  }
];

export interface StudioFaqItem {
  id: string;
  questionEn: string;
  questionTa: string;
  answerEn: string;
  answerTa: string;
}

export const STUDIO_FAQS: StudioFaqItem[] = [
  {
    id: "faq-walkin",
    questionEn: "Do I need an appointment for passport or visa photos?",
    questionTa: "பாஸ்போர்ட் அல்லது விசா போட்டோ எடுக்க முன்பதிவு தேவையா?",
    answerEn:
      "No prior appointment is needed. Walk straight into our studio at No. 1, Naval Building, Oil Mill Bus Stop — instant passport and visa photos are ready in 5 minutes with a digital copy.",
    answerTa:
      "முன்பதிவு எதுவும் தேவையில்லை. ஆயில் மில் பஸ் ஸ்டாப் அருகே உள்ள நாவல் கட்டிடத்திற்கு நேரடியாக வரலாம். 5 நிமிடங்களில் பாஸ்போர்ட் மற்றும் விசா போட்டோக்கள் டிஜிட்டல் நகலுடன் வழங்கப்படும்."
  },
  {
    id: "faq-whatsapp-print",
    questionEn: "Can I send photos via WhatsApp or email before visiting?",
    questionTa: "பிரிண்ட் எடுக்க வேண்டிய புகைப்படங்களை வாட்ஸ்அப் அல்லது ஈமெயிலில் அனுப்பலாமா?",
    answerEn:
      "Yes. You can share your photo files on WhatsApp (+91 97877 29211) or email them to newdigitalphotos@gmail.com for printing, framing, or PVC ID card download & print.",
    answerTa:
      "ஆம். புகைப்பட பிரிண்டிங், பிரேமிங் அல்லது பிவிசி அடையாள அட்டை அச்சிடுவதற்கு வாட்ஸ்அப் (+91 97877 29211) அல்லது newdigitalphotos@gmail.com என்ற மின்னஞ்சலில் அனுப்பிவிட்டு நேரில் பெற்றுக்கொள்ளலாம்."
  },
  {
    id: "faq-renewal",
    questionEn: "How long does renewal of an old or damaged photograph take?",
    questionTa: "பழைய அல்லது சேதமடைந்த புகைப்படத்தை புதுப்பிக்க எவ்வளவு நேரம் ஆகும்?",
    answerEn:
      "Old, faded, torn, or water-worn family photographs are carefully renewed and printed within 24 hours. Bring the original print to the studio and we will scan it safely without harming it.",
    answerTa:
      "மங்கிய, கிழிந்த அல்லது சேதமடைந்த பழைய குடும்பப் புகைப்படங்கள் 24 மணி நேரத்தில் தெளிவாக புதுப்பித்து புதிய அச்சாக வழங்கப்படும். பழைய படத்திற்கு எந்த சேதமும் இன்றி ஸ்கேன் செய்து திருப்பித் தருவோம்."
  },
  {
    id: "faq-id-cards",
    questionEn: "Which ID cards can be printed on PVC cards at the studio?",
    questionTa: "எந்தெந்த அடையாள அட்டைகளை பிவிசி (PVC) கார்டாக அச்சிடலாம்?",
    answerEn:
      "We download directly from official government portals and print PVC smart cards for RC (Vehicle Registration), Aadhaar Card, Voter ID, Driving License, and PAN Card in about 15 minutes.",
    answerTa:
      "ஆர்.சி (RC), ஆதார் அட்டை, வாக்காளர் அட்டை, ஓட்டுநர் உரிமம் (License) மற்றும் பான் கார்டு ஆகியவற்றை அதிகாரப்பூர்வ அரசு இணையதளங்களில் இருந்து நேரடியாகப் பதிவிறக்கம் செய்து சுமார் 15 நிமிடங்களில் பிவிசி கார்டாக அச்சிட்டுத் தருகிறோம்."
  },
  {
    id: "faq-directions",
    questionEn: "Where exactly is the studio located on Thanjavur Road?",
    questionTa: "தஞ்சாவூர் ரோட்டில் ஸ்டுடியோ சரியாக எங்கே உள்ளது?",
    answerEn:
      "We are on the ground floor at No. 1, Naval Building, right at Oil Mill Bus Stop on Thanjavur Main Road in Malayappa Nagar, Tiruchirappalli – 620010. Open Monday to Saturday (9:30 AM – 9:30 PM) and Sundays (10 AM – 1 PM & 6 PM – 9 PM).",
    answerTa:
      "திருச்சி மலையப்ப நகர், தஞ்சாவூர் மெயின் ரோடு, ஆயில் மில் பஸ் ஸ்டாப் அருகே உள்ள நெ. 1, நாவல் கட்டிடத்தின் தரைத்தளத்தில் அமைந்துள்ளது. திங்கள்–சனி காலை 9:30 முதல் இரவு 9:30 வரையும், ஞாயிறு காலை 10–1 மற்றும் மாலை 6–9 வரையும் திறந்திருக்கும்."
  }
];

export const PORTFOLIO_SHOWCASE: ShowcaseItem[] = [
  {
    id: "showcase-framing",
    plateNumber: "01",
    serviceId: "custom-frames",
    filterCategory: "Framing",
    title: "Teak Wood & Royal Gold Framing",
    titleTa: "தேக்கு மரம் & ராஜ தங்க பிரேமிங்",
    category: "Custom Framing",
    categoryTa: "புகைப்பட சட்டகம்",
    specs: "2–3 Days · Urgent turnaround requires an additional fee",
    specsTa: "2–3 நாட்கள் · அவசர டெலிவரிக்கு கூடுதல் கட்டணம் பொருந்தும்",
    caption: "Hand-milled teak and metallic borders finished with dustproof archival sealing.",
    captionTa: "தூசி புகாத பாதுகாப்புடன் கையால் செய்யப்பட்ட தேக்கு மர மற்றும் தங்க விளிம்பு சட்டகங்கள்.",
    alt: "Handcrafted teak wood and royal gold custom photo framing crafted at New Digital Photos Studio",
    image: framingImg,
    spanClass: "lg:col-span-7",
    aspectClass: "aspect-[16/10] sm:aspect-[16/10]"
  },
  {
    id: "showcase-passport",
    plateNumber: "02",
    serviceId: "passport-photo",
    filterCategory: "Portraiture",
    title: "Biometric Passport & Visa Photos",
    titleTa: "பாஸ்போர்ட் & சர்வதேச விசா புகைப்படங்கள்",
    category: "Studio Portraiture",
    categoryTa: "ஸ்டுடியோ புகைப்படம்",
    specs: "8 Prints + Digital Copy · 5 Mins",
    specsTa: "8 பிரதிகள் + டிஜிட்டல் நகல் · 5 நிமிடங்கள்",
    caption: "Calibrated studio lighting and strict international biometric alignment delivered in 5 minutes.",
    captionTa: "சர்வதேச பாஸ்போர்ட் மற்றும் விசா தரநிலைகளுக்கு ஏற்ப 5 நிமிடங்களில் துல்லியமான புகைப்படங்கள்.",
    alt: "Professional studio lighting setup for instant biometric passport and visa portraiture",
    image: passportImg,
    spanClass: "lg:col-span-5",
    aspectClass: "aspect-[4/3] lg:aspect-auto lg:h-full"
  },
  {
    id: "showcase-restoration",
    plateNumber: "03",
    serviceId: "photo-restoration",
    filterCategory: "Renewal",
    title: "Renewal of Photo",
    titleTa: "பழைய புகைப்படம் புதுப்பித்தல்",
    category: "Photo Renewal",
    categoryTa: "புகைப்பட புதுப்பித்தல்",
    specs: "Color & Scratch Repair · Archival Print · 24 Hrs",
    specsTa: "வண்ணம் & கீறல் சீரமைப்பு · 24 மணி நேரம்",
    caption: "Careful renewal of faded, creased, or water-worn family photographs into crisp archival prints.",
    captionTa: "மங்கிய, கிழிந்த பழைய குடும்பப் புகைப்படங்களை நுணுக்கமாக புதுப்பித்து புதிய அச்சாக வழங்குதல்.",
    alt: "Careful restoration and renewal of a vintage family photograph with archival print finish",
    image: restorationImg,
    spanClass: "lg:col-span-5",
    aspectClass: "aspect-[4/3] lg:aspect-auto lg:h-full"
  },
  {
    id: "showcase-advisory",
    plateNumber: "04",
    serviceId: "passport-application",
    filterCategory: "Advisory",
    title: "PAN, Passport, Aadhaar, Voter ID & Insurance Desk",
    titleTa: "பான், பாஸ்போர்ட், ஆதார், வாக்காளர் அட்டை & காப்பீட்டு மையம்",
    category: "Filing & Policy Desk",
    categoryTa: "விண்ணப்ப & காப்பீட்டு உதவி",
    specs: "Independent Filing Assistance · LIC & Star Health",
    specsTa: "விண்ணப்ப உதவி மையம் · எல்ஐசி & ஸ்டார் ஹெல்த்",
    caption: "Dedicated walk-in desk for document filing assistance and LIC & Star Health policy guidance.",
    captionTa: "ஆவண விண்ணப்ப வழிகாட்டுதல் மற்றும் எல்ஐசி, ஸ்டார் ஹெல்த் காப்பீட்டு ஆலோசனை மையம்.",
    alt: "Organized documentation and insurance advisory desk for PAN, Passport, Aadhaar, Voter ID and LIC guidance",
    image: advisoryImg,
    spanClass: "lg:col-span-7",
    aspectClass: "aspect-[16/10] sm:aspect-[16/10]"
  }
];

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${STUDIO_INFO.whatsappDigits}?text=${encodeURIComponent(message)}`;
}

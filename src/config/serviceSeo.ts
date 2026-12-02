export const SITE_ORIGIN = "https://www.newdigitalphotostudio.com";
export const SITE_NAME = "New Digital Photos & Studio";

export interface ServiceSeoMeta {
  id: string;
  path: string;
  title: string;
  description: string;
  ogImagePath: string;
  ogImageAlt: string;
  serviceType: string;
  turnaround: string;
}

export const DEFAULT_SITE_SEO = {
  title: "New Digital Photos & Studio – Photo Studio, Tiruchirappalli",
  description:
    "Walk-in photo studio at Malayappa Nagar, Tiruchirappalli since 2011. Instant 5-min passport photos, custom framing, 24-hr photo renewal, PVC ID printing & filing assistance.",
  canonicalUrl: `${SITE_ORIGIN}/`,
  ogImageUrl: `${SITE_ORIGIN}/og/studio-storefront.jpg`,
  ogImageAlt:
    "New Digital Photos & Studio storefront at No. 1, Naval Building, Oil Mill Bus Stop, Malayappa Nagar, Tiruchirappalli"
} as const;

export const SERVICE_SEO_LIST: ServiceSeoMeta[] = [
  {
    id: "passport-photo",
    path: "/services/passport-photo",
    title: "Instant 5-Min Passport & Visa Photos in Trichy – New Digital Photos",
    description:
      "Walk-in biometric passport and international visa photos ready in 5 minutes with 8 prints and a high-res digital copy at Oil Mill Bus Stop, Malayappa Nagar, Trichy.",
    ogImagePath: "/og/passport-photo.jpg",
    ogImageAlt:
      "Instant 5-minute biometric passport and visa photography studio at New Digital Photos, Tiruchirappalli",
    serviceType: "Passport & Visa Photography",
    turnaround: "5 mins"
  },
  {
    id: "photo-printing",
    path: "/services/photo-printing",
    title: "Same-Day Photo Printing in Tiruchirappalli – New Digital Photos",
    description:
      "Same-day high-grade archival glossy and matte photo printing up to A3 size in Malayappa Nagar, Trichy. Send photos via WhatsApp or bring a USB drive.",
    ogImagePath: "/og/studio-storefront.jpg",
    ogImageAlt:
      "Same-day archival photo printing service at New Digital Photos & Studio, Tiruchirappalli",
    serviceType: "Photo Printing",
    turnaround: "Same day"
  },
  {
    id: "custom-frames",
    path: "/services/custom-frames",
    title: "Custom Teak Wood & Gold Photo Framing in Trichy – New Digital Photos",
    description:
      "Handcrafted teak wood, royal gold, and dustproof custom photo framing at No. 1, Naval Building, Malayappa Nagar, Tiruchirappalli.",
    ogImagePath: "/og/custom-frames.jpg",
    ogImageAlt:
      "Handcrafted teak wood and royal gold custom photo framing at New Digital Photos, Tiruchirappalli",
    serviceType: "Custom Photo Framing",
    turnaround: "2-3 days"
  },
  {
    id: "photo-restoration",
    path: "/services/photo-restoration",
    title: "24-Hour Renewal of Old & Damaged Photos in Trichy – New Digital Photos",
    description:
      "Careful renewal and fresh archival printing of faded, torn, or water-damaged old family photographs within 24 hours at New Digital Photos, Malayappa Nagar, Trichy.",
    ogImagePath: "/og/photo-restoration.jpg",
    ogImageAlt:
      "24-hour renewal and restoration of faded vintage family photographs at New Digital Photos, Trichy",
    serviceType: "Old Photo Renewal",
    turnaround: "24 hrs"
  },
  {
    id: "id-card-printing",
    path: "/services/id-card-printing",
    title: "PVC ID Card Printing (RC, Aadhaar, Voter ID, License) – Trichy",
    description:
      "Official-portal download and durable PVC smart card printing for RC, Aadhaar, Voter ID, Driving License, and PAN Card in 15 minutes at Malayappa Nagar, Trichy.",
    ogImagePath: "/og/advisory-desk.jpg",
    ogImageAlt:
      "PVC smart ID card printing for RC, Aadhaar, Voter ID, Driving License and PAN at New Digital Photos, Trichy",
    serviceType: "PVC ID Card Printing",
    turnaround: "15 mins"
  },
  {
    id: "pan-card",
    path: "/services/pan-card",
    title: "PAN Card New & Correction Filing Assistance in Trichy – New Digital Photos",
    description:
      "Walk-in assistance for new PAN card applications and name, DOB, or photo corrections at Naval Building, Oil Mill Bus Stop, Malayappa Nagar, Tiruchirappalli.",
    ogImagePath: "/og/advisory-desk.jpg",
    ogImageAlt:
      "PAN card application and correction assistance desk at New Digital Photos, Malayappa Nagar, Trichy",
    serviceType: "PAN Card Filing Assistance",
    turnaround: "10-15 days"
  },
  {
    id: "aadhaar-services",
    path: "/services/aadhaar-services",
    title: "Aadhaar Support & Slot Assistance in Trichy – New Digital Photos",
    description:
      "Walk-in help with Aadhaar correction forms, document checklist verification, and regional UIDAI center slot booking in Malayappa Nagar, Tiruchirappalli.",
    ogImagePath: "/og/advisory-desk.jpg",
    ogImageAlt:
      "Aadhaar support and document verification assistance at New Digital Photos, Tiruchirappalli",
    serviceType: "Aadhaar Support Services",
    turnaround: "3-5 days"
  },
  {
    id: "voter-id",
    path: "/services/voter-id",
    title: "Voter ID New & Correction Filing Assistance in Trichy – New Digital Photos",
    description:
      "Online Voter ID enrolment (Form 6), address/name corrections (Form 8), and digital EPIC download assistance at New Digital Photos, Malayappa Nagar, Trichy.",
    ogImagePath: "/og/advisory-desk.jpg",
    ogImageAlt:
      "Voter ID application and digital EPIC assistance at New Digital Photos, Tiruchirappalli",
    serviceType: "Voter ID Filing Assistance",
    turnaround: "7-14 days"
  },
  {
    id: "passport-application",
    path: "/services/passport-application",
    title: "New Passport Application Assistance in Trichy – New Digital Photos",
    description:
      "End-to-end Passport Seva online registration, document checklist review, and interview slot booking within 24 hours at Naval Building, Malayappa Nagar, Trichy.",
    ogImagePath: "/og/passport-photo.jpg",
    ogImageAlt:
      "New Passport Seva application and slot booking assistance at New Digital Photos, Tiruchirappalli",
    serviceType: "New Passport Filing Assistance",
    turnaround: "Slot booked in 24h"
  },
  {
    id: "passport-renewal",
    path: "/services/passport-renewal",
    title: "Passport Renewal Filing Assistance in Trichy – New Digital Photos",
    description:
      "Fast re-issue filing and Seva Kendra slot booking for expired or damaged Indian passport booklets at Oil Mill Bus Stop, Malayappa Nagar, Tiruchirappalli.",
    ogImagePath: "/og/passport-photo.jpg",
    ogImageAlt:
      "Passport renewal and re-issue application assistance at New Digital Photos, Tiruchirappalli",
    serviceType: "Passport Renewal Assistance",
    turnaround: "24 hours"
  },
  {
    id: "lic-insurance",
    path: "/services/lic-insurance",
    title: "LIC Life Insurance Consultation in Malayappa Nagar, Trichy",
    description:
      "Personal walk-in guidance on LIC life insurance policies, endowment, pension, term plans, and premium assistance at New Digital Photos, Naval Building, Trichy.",
    ogImagePath: "/og/advisory-desk.jpg",
    ogImageAlt:
      "LIC life insurance consultation counter at New Digital Photos, Malayappa Nagar, Tiruchirappalli",
    serviceType: "LIC Life Insurance Advisory",
    turnaround: "1 hour"
  },
  {
    id: "star-health",
    path: "/services/star-health",
    title: "Star Health Medical Insurance Advisory in Trichy – New Digital Photos",
    description:
      "Walk-in family floater and individual Star Health medical insurance policy guidance and hospital network lookup at Oil Mill Bus Stop, Malayappa Nagar, Trichy.",
    ogImagePath: "/og/advisory-desk.jpg",
    ogImageAlt:
      "Star Health medical insurance advisory at New Digital Photos, Tiruchirappalli",
    serviceType: "Health Insurance Advisory",
    turnaround: "1 hour"
  },
  {
    id: "vestige-spirulina",
    path: "/services/vestige-spirulina",
    title: "Vestige Spirulina Capsules (Independent Distributor) – Trichy",
    description:
      "Available through an independent Vestige distributor at New Digital Photos, Naval Building, Malayappa Nagar, Tiruchirappalli.",
    ogImagePath: "/og/vestige-spirulina.jpg",
    ogImageAlt:
      "Vestige Spirulina Capsules available via independent distributor at New Digital Photos, Malayappa Nagar, Tiruchirappalli",
    serviceType: "Independent Vestige Distributor",
    turnaround: "15 mins"
  },
  {
    id: "vestige-noni",
    path: "/services/vestige-noni",
    title: "Vestige Noni Capsules (Independent Distributor) – Trichy",
    description:
      "Order and walk-in guidance for Vestige Noni capsules via an independent Vestige distributor at New Digital Photos, Malayappa Nagar, Tiruchirappalli.",
    ogImagePath: "/og/vestige-noni.jpg",
    ogImageAlt:
      "Vestige Noni Capsules available via independent distributor at New Digital Photos, Malayappa Nagar, Tiruchirappalli",
    serviceType: "Independent Vestige Distributor",
    turnaround: "15 mins"
  },
  {
    id: "vestige-flax-oil",
    path: "/services/vestige-flax-oil",
    title: "Vestige Flax Oil Capsules (Independent Distributor) – Trichy",
    description:
      "Walk-in availability for Vestige Flax Oil capsules through an independent Vestige distributor at New Digital Photos, Malayappa Nagar, Tiruchirappalli.",
    ogImagePath: "/og/vestige-flax-oil.jpg",
    ogImageAlt:
      "Vestige Flax Oil Capsules available via independent distributor at New Digital Photos, Malayappa Nagar, Tiruchirappalli",
    serviceType: "Independent Vestige Distributor",
    turnaround: "15 mins"
  },
  {
    id: "vestige-rice-bran-oil",
    path: "/services/vestige-rice-bran-oil",
    title: "Vestige Rice Bran Oil (Independent Distributor) – Trichy",
    description:
      "Enquire and order Lite House physically refined Rice Bran Oil (2 L) via an independent Vestige distributor at New Digital Photos, Malayappa Nagar, Tiruchirappalli.",
    ogImagePath: "/og/vestige-rice-bran-oil.jpg",
    ogImageAlt:
      "Vestige Lite House Rice Bran Oil available through independent distributor at New Digital Photos, Trichy",
    serviceType: "Independent Vestige Distributor",
    turnaround: "Walk-in / Order"
  },
  {
    id: "vestige-assure-products",
    path: "/services/vestige-assure-products",
    title: "Vestige Assure Products (Independent Distributor) – Trichy",
    description:
      "Explore Assure soaps, complexion bars, face wash, hair oil, and shampoos via an independent Vestige distributor at New Digital Photos, Malayappa Nagar, Trichy.",
    ogImagePath: "/og/vestige-assure.jpg",
    ogImageAlt:
      "Vestige Assure personal care products available through independent distributor at New Digital Photos, Trichy",
    serviceType: "Independent Vestige Distributor",
    turnaround: "Walk-in / Order"
  },
  {
    id: "vestige-agri-products",
    path: "/services/vestige-agri-products",
    title: "Vestige Agricultural Products (Agri82, Agri Humic) – Trichy",
    description:
      "Order Vestige Agri82, Agri Humic, and Agri Gold crop-care inputs with usage guidance via an independent Vestige distributor at New Digital Photos, Trichy.",
    ogImagePath: "/og/vestige-agri.jpg",
    ogImageAlt:
      "Vestige Agricultural Products including Agri82 and Agri Humic at New Digital Photos, Tiruchirappalli",
    serviceType: "Independent Vestige Distributor",
    turnaround: "Walk-in / Order"
  },
  {
    id: "vestige-fmcg-products",
    path: "/services/vestige-fmcg-products",
    title: "Vestige FMCG Products (Zeta, Dentassure, Hyvest) – Trichy",
    description:
      "Enquire about Vestige FMCG essentials including Zeta Tea & Coffee, Dentassure oral care, and Hyvest home cleaning products at New Digital Photos, Malayappa Nagar, Trichy.",
    ogImagePath: "/og/vestige-fmcg.jpg",
    ogImageAlt:
      "Vestige FMCG products including Zeta Tea, Hyvest Ultra Scrub, and Dentassure Toothpaste at New Digital Photos, Trichy",
    serviceType: "Independent Vestige Distributor",
    turnaround: "Walk-in / Order"
  },
  {
    id: "part-time-opportunities",
    path: "/services/part-time-opportunities",
    title: "Part-Time Business Guidance (Independent Vestige Distributor) – Trichy",
    description:
      "Walk-in guidance for part-time direct selling opportunities facilitated by an independent Vestige distributor at New Digital Photos, Malayappa Nagar, Trichy.",
    ogImagePath: "/og/vestige-distributor-logo.jpg",
    ogImageAlt:
      "Vestige Independent Distributor logo for part-time business guidance at New Digital Photos, Tiruchirappalli",
    serviceType: "Independent Vestige Distributor",
    turnaround: "45 mins"
  }
];

export const SERVICE_SEO_MAP: Record<string, ServiceSeoMeta> = Object.fromEntries(
  SERVICE_SEO_LIST.map((item) => [item.id, item])
);

export function getServiceIdFromPathname(pathname: string): string | null {
  const match = pathname.replace(/\/+$/, "").match(/^\/services\/([a-z0-9-]+)$/i);
  if (!match) return null;
  const candidate = match[1];
  return SERVICE_SEO_MAP[candidate] ? candidate : null;
}

function upsertMetaTag(
  selector: string,
  attrName: "name" | "property",
  attrValue: string,
  content: string
) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonicalLink(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export function applyServiceSeoToDocument(serviceId: string | null) {
  if (typeof document === "undefined") return;

  const meta = serviceId ? SERVICE_SEO_MAP[serviceId] : null;
  const title = meta ? meta.title : DEFAULT_SITE_SEO.title;
  const description = meta ? meta.description : DEFAULT_SITE_SEO.description;
  const canonicalUrl = meta ? `${SITE_ORIGIN}${meta.path}` : DEFAULT_SITE_SEO.canonicalUrl;
  const ogImageUrl = meta
    ? `${SITE_ORIGIN}${meta.ogImagePath}`
    : DEFAULT_SITE_SEO.ogImageUrl;
  const ogImageAlt = meta ? meta.ogImageAlt : DEFAULT_SITE_SEO.ogImageAlt;

  document.title = title;
  upsertCanonicalLink(canonicalUrl);

  upsertMetaTag('meta[name="description"]', "name", "description", description);
  upsertMetaTag('meta[property="og:title"]', "property", "og:title", title);
  upsertMetaTag('meta[property="og:description"]', "property", "og:description", description);
  upsertMetaTag('meta[property="og:url"]', "property", "og:url", canonicalUrl);
  upsertMetaTag('meta[property="og:image"]', "property", "og:image", ogImageUrl);
  upsertMetaTag('meta[property="og:image:secure_url"]', "property", "og:image:secure_url", ogImageUrl);
  upsertMetaTag('meta[property="og:image:type"]', "property", "og:image:type", "image/jpeg");
  upsertMetaTag('meta[property="og:image:width"]', "property", "og:image:width", "1200");
  upsertMetaTag('meta[property="og:image:height"]', "property", "og:image:height", "630");
  upsertMetaTag('meta[property="og:image:alt"]', "property", "og:image:alt", ogImageAlt);

  upsertMetaTag('meta[name="twitter:title"]', "name", "twitter:title", title);
  upsertMetaTag('meta[name="twitter:description"]', "name", "twitter:description", description);
  upsertMetaTag('meta[name="twitter:image"]', "name", "twitter:image", ogImageUrl);
  upsertMetaTag('meta[name="twitter:image:alt"]', "name", "twitter:image:alt", ogImageAlt);

  // Manage dynamic Service JSON-LD for active service route
  const existingScript = document.getElementById("service-jsonld");
  if (!meta) {
    if (existingScript) existingScript.remove();
    return;
  }

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: meta.title.replace(/ – New Digital Photos$/, ""),
    serviceType: meta.serviceType,
    description: meta.description,
    url: canonicalUrl,
    image: ogImageUrl,
    provider: {
      "@type": "LocalBusiness",
      "@id": `${SITE_ORIGIN}/#studio`,
      name: SITE_NAME,
      url: `${SITE_ORIGIN}/`,
      telephone: ["+91-97877-29211", "+91-90470-29211"]
    },
    areaServed: {
      "@type": "City",
      name: "Tiruchirappalli"
    }
  };

  let scriptEl = existingScript as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement("script");
    scriptEl.id = "service-jsonld";
    scriptEl.type = "application/ld+json";
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(serviceJsonLd);
}

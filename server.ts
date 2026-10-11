import express, { Request, Response, NextFunction } from "express";
import path from "path";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { LIC_KNOWLEDGE_BASE } from "./src/modules/lic/knowledgeData";
import { calculateLICPremium, compareLICPlans, StandardActuarialProvider } from "./src/modules/lic/premiumEngine";
import { INITIAL_LIC_CUSTOMERS, INITIAL_CRM_TASKS } from "./src/modules/lic/crmData";
import { LICPlan, LICCustomer, CRMTask } from "./src/modules/lic/types";
import { createEmailRouter } from "./modules/email/routes";

dotenv.config();

import { prisma, checkDatabaseHealth, assertDatabaseConnectionOnStartup, disconnectDatabase } from "./src/lib/db";
import {
  AuthenticatedRequest,
  createSessionMiddleware,
  sessionAuthMiddleware,
  csrfProtection,
  getOrCreateCsrfSecret,
  requireAuth,
  requireRole,
  findUserByEmail,
  findUserById,
  createNewUser,
  normalizeEmail,
  getJwtSecret,
  IN_MEMORY_USERS,
} from "./src/lib/auth";
import {
  isGoogleAuthConfigured,
  getGoogleCallbackUrl,
  generatePkcePair,
  generateOAuthState,
  generateOAuthNonce,
  generateGoogleAuthUrl,
  exchangeGoogleAuthCode,
  verifyGoogleIdToken,
  findFederatedIdentity,
  linkGoogleIdentityToUser,
  IN_MEMORY_FEDERATED_IDENTITIES,
} from "./src/lib/googleAuth";

const app = express();
app.set("trust proxy", 1);
const PORT = parseInt(process.env.PORT || "3000", 10);

// Base Middlewares
app.use(express.json());
app.use(cookieParser());
app.use(createSessionMiddleware());
app.use(sessionAuthMiddleware);
app.use(csrfProtection);

// Express Rate Limiters
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // Limit each IP to 30 auth requests per windowMs
  message: { error: "Too many authentication requests. Please try again after 15 minutes." }
});

const aiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 15, // Limit each IP to 15 AI calls per minute
  message: { error: "AI rate limit reached. Please wait a moment before sending another request." }
});

app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/gemini/", aiLimiter);
app.use("/api/lic/ai-recommendation", aiLimiter);

// Mount Email Module Router (Protected by requireAuth inside router)
app.use("/api/emails", createEmailRouter(prisma));

// In-Memory Data Fallback Stores
let LIC_PLANS: LICPlan[] = [...LIC_KNOWLEDGE_BASE];
let LIC_CUSTOMERS: LICCustomer[] = [...INITIAL_LIC_CUSTOMERS];
let LIC_TASKS: CRMTask[] = [...INITIAL_CRM_TASKS];

// In non-production testing, seed default admin in memory if not already present
if (IN_MEMORY_USERS.length === 0 && process.env.NODE_ENV !== "production") {
  IN_MEMORY_USERS.push({
    id: "U-ADMIN",
    fullName: "Admin Manager",
    email: "admin@newdigitalphotos.com",
    phone: "+91 99999 99999",
    passwordHash: bcrypt.hashSync("adminpassword", 10),
    role: "ADMIN",
    createdAt: "2026-06-14T08:55:54Z"
  });
}
const USERS = IN_MEMORY_USERS;

const BOOKINGS: any[] = [];

function generateOrderId(count: number) {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const seq = String(count + 1).padStart(4, "0");
  return `NDP-${yyyy}${mm}${dd}-${seq}`;
}

function getTimelineLabel(status: string): string {
  switch (status) {
    case "ENQUIRY_RECEIVED": return "Created";
    case "FILES_VERIFIED": return "Files Verified";
    case "WAITING_CONFIRMATION": return "Waiting Confirmation";
    case "PRINTING": return "Printing";
    case "READY_FOR_PICKUP": return "Ready";
    case "DELIVERED": return "Delivered";
    case "ARCHIVED": return "Archived";
    default: return status;
  }
}

const INITIAL_ORDERS: any[] = [
  {
    id: "ord-101",
    orderId: "NDP-20260805-0001",
    customerName: "Anand R",
    customerEmail: "anand.r@gmail.com",
    customerPhone: "+91 98421 11223",
    source: "WEBSITE",
    status: "ENQUIRY_RECEIVED",
    notes: "Urgent photo retouching requested for old passport scan.",
    attachments: [
      { id: "att-1", name: "old_passport_scan.jpg", size: "1.8 MB", type: "IMAGE", uploadedAt: "2026-08-05T08:00:00.000Z" }
    ],
    timeline: [
      { status: "ENQUIRY_RECEIVED", label: "Created", timestamp: "2026-08-05T08:00:00.000Z" }
    ],
    createdAt: "2026-08-05T08:00:00.000Z",
    updatedAt: "2026-08-05T08:00:00.000Z"
  },
  {
    id: "ord-102",
    orderId: "NDP-20260805-0002",
    customerName: "Priya S",
    customerEmail: "priya.s@yahoo.com",
    customerPhone: "+91 97890 54321",
    source: "EMAIL",
    status: "FILES_VERIFIED",
    notes: "High-resolution acrylic print frame 12x18 inch.",
    attachments: [
      { id: "att-2", name: "family_portrait.png", size: "4.2 MB", type: "IMAGE", uploadedAt: "2026-08-05T06:30:00.000Z" }
    ],
    timeline: [
      { status: "ENQUIRY_RECEIVED", label: "Created", timestamp: "2026-08-05T06:30:00.000Z" },
      { status: "FILES_VERIFIED", label: "Files Verified", timestamp: "2026-08-05T07:15:00.000Z" }
    ],
    createdAt: "2026-08-05T06:30:00.000Z",
    updatedAt: "2026-08-05T07:15:00.000Z"
  },
  {
    id: "ord-103",
    orderId: "NDP-20260804-0003",
    customerName: "Karthik Raja",
    customerEmail: "karthik.raja@outlook.com",
    customerPhone: "+91 94431 88776",
    source: "WALK_IN",
    status: "PRINTING",
    notes: "100 copies matte finish photo prints for wedding album.",
    attachments: [
      { id: "att-3", name: "wedding_album_batch.zip", size: "18.5 MB", type: "ZIP", uploadedAt: "2026-08-04T11:20:00.000Z" }
    ],
    timeline: [
      { status: "ENQUIRY_RECEIVED", label: "Created", timestamp: "2026-08-04T11:20:00.000Z" },
      { status: "FILES_VERIFIED", label: "Files Verified", timestamp: "2026-08-04T12:00:00.000Z" },
      { status: "WAITING_CONFIRMATION", label: "Waiting Confirmation", timestamp: "2026-08-04T14:10:00.000Z" },
      { status: "PRINTING", label: "Printing", timestamp: "2026-08-04T16:00:00.000Z" }
    ],
    createdAt: "2026-08-04T11:20:00.000Z",
    updatedAt: "2026-08-04T16:00:00.000Z"
  },
  {
    id: "ord-104",
    orderId: "NDP-20260803-0004",
    customerName: "Meena Sundaram",
    customerEmail: "meena.sun@gmail.com",
    customerPhone: "+91 98942 33445",
    source: "WEBSITE",
    status: "READY_FOR_PICKUP",
    notes: "Laminated teak frame ready at studio counter.",
    attachments: [
      { id: "att-4", name: "graduation_photo.jpg", size: "2.4 MB", type: "IMAGE", uploadedAt: "2026-08-03T09:10:00.000Z" }
    ],
    timeline: [
      { status: "ENQUIRY_RECEIVED", label: "Created", timestamp: "2026-08-03T09:10:00.000Z" },
      { status: "FILES_VERIFIED", label: "Files Verified", timestamp: "2026-08-03T10:00:00.000Z" },
      { status: "PRINTING", label: "Printing", timestamp: "2026-08-03T11:30:00.000Z" },
      { status: "READY_FOR_PICKUP", label: "Ready", timestamp: "2026-08-03T15:00:00.000Z" }
    ],
    createdAt: "2026-08-03T09:10:00.000Z",
    updatedAt: "2026-08-03T15:00:00.000Z"
  },
  {
    id: "ord-105",
    orderId: "NDP-20260802-0005",
    customerName: "Venkatesh M",
    customerEmail: "venkat.m@gmail.com",
    customerPhone: "+91 99401 22334",
    source: "EMAIL",
    status: "DELIVERED",
    notes: "Delivered via express courier.",
    attachments: [
      { id: "att-5", name: "restored_ancestral_photo.jpg", size: "3.1 MB", type: "IMAGE", uploadedAt: "2026-08-02T08:00:00.000Z" }
    ],
    timeline: [
      { status: "ENQUIRY_RECEIVED", label: "Created", timestamp: "2026-08-02T08:00:00.000Z" },
      { status: "FILES_VERIFIED", label: "Files Verified", timestamp: "2026-08-02T09:00:00.000Z" },
      { status: "PRINTING", label: "Printing", timestamp: "2026-08-02T11:00:00.000Z" },
      { status: "READY_FOR_PICKUP", label: "Ready", timestamp: "2026-08-02T14:00:00.000Z" },
      { status: "DELIVERED", label: "Delivered", timestamp: "2026-08-02T17:30:00.000Z" }
    ],
    createdAt: "2026-08-02T08:00:00.000Z",
    updatedAt: "2026-08-02T17:30:00.000Z"
  }
];

let ORDERS: any[] = [...INITIAL_ORDERS];

const SERVICES = [
  {
    id: "passport-photo",
    name: "Instant Passport Photos",
    nameTa: "உடனடி பாஸ்போர்ட் புகைப்படங்கள்",
    category: "Photo Services",
    categoryTa: "புகைப்பட சேவைகள்",
    price: 150,
    time: "10 mins",
    timeTa: "10 நிமிடங்கள்",
    documents: ["None (Come dressed professionally)"],
    documentsTa: ["ஏதுமில்லை (முறையான உடையில் எழில் பெற வரவும்)"],
    description: "Premium high-resolution passport and visa photos matching strict official photographic standards.",
    descriptionTa: "அரசாங்கத்தின் கடுமையான தரநிலைகளுக்கு பொருந்தக்கூடிய உயர்தர பாஸ்போர்ட் மற்றும் விசா புகைப்படங்கள்.",
    specs: "Includes high-res digital copy + 8 physical prints. Studio light-graded background and outline alignment.",
    specsTa: "உயர்தர டிஜிட்டல் நகல் + 8 அச்சிடப்பட்ட பிரதிகள் அடங்கும். ஸ்டுடியோ ஒளி-அளவிடப்பட்ட பின்னணி மற்றும் சீரமைப்பு கொண்டது."
  },
  {
    id: "photo-printing",
    name: "Premium Photo Printing",
    nameTa: "பிரீமியம் புகைப்பட அச்சிடுதல்",
    category: "Photo Services",
    categoryTa: "புகைப்பட சேவைகள்",
    price: 50,
    time: "Same day",
    timeTa: "அன்றே வழங்கப்படும்",
    documents: ["Digital photos / files via USB or WhatsApp"],
    documentsTa: ["USB அல்லது வாட்ஸ்அப் வழியாக டிஜிட்டல் புகைப்படங்கள் / கோப்புகள்"],
    description: "High-grade archival paper photo prints in multiple standard sizes or custom dimensions.",
    descriptionTa: "பல நிலையான அளவுகள் அல்லது தனிப்பயன் அளவுகளில் உயர்தர காப்பக காகித புகைப்பட அச்சிட்டுகள்.",
    specs: "Archival pigment ink prints on luxury gloss/matte cardstock (up to A3 size).",
    specsTa: "சொகுசு பளபளப்பான/மந்தமான அட்டைத்தாளில் காப்பக நிறமி மை அச்சிடுதல் (A3 அளவு வரை)."
  },
  {
    id: "custom-frames",
    name: "Custom Photo Framing",
    nameTa: "தனிப்பயன் புகைப்பட சட்டகம்",
    category: "Photo Services",
    categoryTa: "புகைப்பட சேவைகள்",
    price: 800,
    time: "2-3 days",
    timeTa: "2-3 நாட்கள்",
    documents: ["Physical photo or dimensions of framing item"],
    documentsTa: ["நேரடி புகைப்படம் அல்லது ஃபிரேம் செய்ய வேண்டிய பொருளின் அளவுகள்"],
    description: "Handcrafted wooden and metallic framing crafted to preserve your precious memories.",
    descriptionTa: "உங்கள் பொன்னான நினைவுகளைப் பாதுகாக்க கையால் செய்யப்பட்ட மர மற்றும் உலோக சட்டகங்கள்.",
    specs: "Dustproof sealing, premium safety acrylic glass options, hand-milled teak and synthetic borders.",
    specsTa: "தூசிப் புகாத பாதுகாப்பு, பிரீமியம் அக்ரிலிக் கண்ணாடி தேர்வுகள், நேர்த்தியான தேக்கு மற்றும் செயற்கை விளிம்புகள்."
  },
  {
    id: "photo-restoration",
    name: "Digital Photo Restoration",
    nameTa: "டிஜிட்டல் புகைப்பட மறுசீரமைப்பு",
    category: "Photo Services",
    categoryTa: "புகைப்பட சேவைகள்",
    price: 200,
    time: "48 hours",
    timeTa: "48 மணி நேரம்",
    documents: ["Damaged physical photograph or high-res scan"],
    documentsTa: ["சேதமடைந்த புகைப்படம் அல்லது உயர்தர ஸ்கேன் நகல்"],
    description: "AI-enhanced and handcrafted digital repair of torn, faded, or water-damaged vintage photos.",
    descriptionTa: "கிழிந்த, மங்கிய அல்லது நீரினால் சேதமடைந்த பழைய புகைப்படங்களை AI மற்றும் கைவினைத்திறன் கொண்டு சரிசெய்தல்.",
    specs: "Color correction, dust/scratch removal, face rebuild, high-res digital copy + complimentary print.",
    specsTa: "வண்ணம் சரிசெய்தல், தூசி/கீறல் அகற்றுதல், முகம் மீண்டும் உருவாக்குதல் மற்றும் டிஜிட்டல் நகல்."
  },
  {
    id: "pan-card",
    name: "PAN Card Services (New/Correction)",
    nameTa: "பான் கார்டு சேவைகள் (புதிய/திருத்தம்)",
    category: "Government Services",
    categoryTa: "அரசு சேவைகள்",
    price: 250,
    time: "10-15 days",
    timeTa: "10-15 நாட்கள்",
    documents: ["Aadhaar Card", "Proof of Date of Birth", "Passport Photo"],
    documentsTa: ["ஆதார் அட்டை", "பிறந்த தேதி சான்றிதழ்", "பாஸ்போர்ட் புகைப்படம்"],
    description: "End-to-end filing for new Permanent Account Number (PAN) cards and database corrections.",
    descriptionTa: "புதிய நிரந்தர கணக்கு எண் (PAN) கார்டு மற்றும் தரவுத்தள திருத்தங்களுக்கான விண்ணப்பங்கள் தாக்கல் செய்தல்.",
    specs: "Authorized TIN-FC facilitation. Soft-copy sent within 5 days; physical card delivered by speed post.",
    specsTa: "அங்கீகரிக்கப்பட்ட TIN-FC சேவை. 5 நாட்களில் மின்னணு நகல்; அஞ்சல் மூலம் அட்டை அனுப்பி வைக்கப்படும்."
  },
  {
    id: "aadhaar-services",
    name: "Aadhaar Support Services",
    nameTa: "ஆதார் உதவி சேவைகள்",
    category: "Government Services",
    categoryTa: "அரசு சேவைகள்",
    price: 150,
    time: "3-5 days",
    timeTa: "3-5 நாட்கள்",
    documents: ["Proof of Identity (Passport/Voter ID)", "Proof of Address"],
    documentsTa: ["அடையாளச் சான்று (கடவுச்சீட்டு/வாக்காளர் அடையாள அட்டை)", "முகவரிச் சான்று"],
    description: "Assistance with booking official enrolment slots, correction forms, and advisory support.",
    descriptionTa: "புதிய பதிவுக்கான நேர முன்பதிவு, திருத்த படிவங்கள் மற்றும் பிற வழிகாட்டுதல் சேவைகள்.",
    specs: "Official form filing, document checklist verification, regional UIDAI center slot locking.",
    specsTa: "அதிகாரப்பூர்வ படிவம் நிரப்புதல், ஆவண சரிபார்ப்பு மற்றும் பிராந்திய முகாம்களில் நேர ஒதுக்கீடு."
  },
  {
    id: "passport-application",
    name: "New Passport Application Assistance",
    nameTa: "புதிய பாஸ்போர்ட் விண்ணப்ப உதவி",
    category: "Government Services",
    categoryTa: "அரசு சேவைகள்",
    price: 500,
    time: "Slot booked in 24h",
    timeTa: "24 மணி நேரத்திற்குள் முன்பதிவு",
    documents: ["Aadhaar Card", "10th Class Marksheet", "Address Proof", "PAN Card"],
    documentsTa: ["ஆதார் அட்டை", "10 ஆம் வகுப்பு மதிப்பெண் சான்றிதழ்", "முகவரிச் சான்று", "பான் கார்டு"],
    description: "Expert assistance with online Registration, Passport Seva portal application, and slot locking.",
    descriptionTa: "பாஸ்போர்ட் சேவா போர்டல் விண்ணப்பம் மற்றும் நேர்காணல் நேர முன்பதிவிற்கான நிபுணர் உதவி.",
    specs: "Error-free annexure reviews, online fee payment handling, and Seva Kendra interview prep kits.",
    specsTa: "பிழையற்ற ஆவண சரிபார்ப்பு, ஆன்லைன் கட்டண மேலாண்மை மற்றும் நேர்காணல் வழிகாட்டி தொகுப்பு."
  },
  {
    id: "passport-renewal",
    name: "Passport Renewal Filing Assistance",
    nameTa: "பாஸ்போர்ட் புதுப்பித்தல் உதவி",
    category: "Government Services",
    categoryTa: "அரசு சேவைகள்",
    price: 450,
    time: "24 hours",
    timeTa: "24 மணி நேரம்",
    documents: ["Old Passport booklet", "Aadhaar Card", "Current Address Proof"],
    documentsTa: ["பழைய பாஸ்போர்ட் புத்தகம்", "ஆதார் அட்டை", "தற்போதைய முகவரிச் சான்று"],
    description: "Seamless processing for expired or damaged passport booklets with express slot registration.",
    descriptionTa: "காலாவதியான அல்லது சேதமடைந்த பாஸ்போர்ட் புத்தகங்களை விரைவாகப் புதுப்பிக்க விண்ணப்பிக்கும் சேவை.",
    specs: "Re-issue application filing, passport booklet damage reports checklist, slot booking at closest Seva Kendra.",
    specsTa: "மறு வெளியீட்டு விண்ணப்பம் தாக்கல், சேத அறிக்கை சரிபார்ப்பு மற்றும் அருகிலுள்ள மையத்தில் ஸ்லாட் முன்பதிவு."
  },
  {
    id: "lic-insurance",
    name: "LIC Life Insurance Consultation",
    nameTa: "எல்ஐசி ஆயுள் காப்பீட்டு ஆலோசனை",
    category: "Insurance Services",
    categoryTa: "காப்பீட்டு சேவைகள்",
    price: 0,
    time: "1 hour",
    timeTa: "1 மணி நேரம்",
    documents: ["Income Proof", "Aadhaar Card", "PAN/Form 60", "Age Proof"],
    documentsTa: ["வருமானச் சான்று", "ஆதார் அட்டை", "பான் கார்டு", "வயதுச் சான்று"],
    description: "Expert policy selection (endowments, pension, term plans) and premium collection assistance.",
    descriptionTa: "பொருத்தமான கொள்கை தேர்வு மற்றும் பிரீமியம் செலுத்துவதற்கான நிபுணத்துவ ஆலோசனைகள்.",
    specs: "Authorized advisory, claim settlement assistance, legacy review, and premium reminder registry.",
    specsTa: "அங்கீகரிக்கப்பட்ட ஆலோசனை, க்ளைம் செட்டில்மென்ட் உதவி மற்றும் பாலிசி நினைவூட்டல் சேவைகள்."
  },
  {
    id: "star-health",
    name: "Star Health Medical Policy Advisory",
    nameTa: "ஸ்டார் ஹெல்த் மருத்துவ காப்பீட்டு ஆலோசனை",
    category: "Insurance Services",
    categoryTa: "காப்பீட்டு சேவைகள்",
    price: 0,
    time: "1 hour",
    timeTa: "1 மணி நேரம்",
    documents: ["Aadhaar Card", "PAN/Form 60", "Pre-existing illness history"],
    documentsTa: ["ஆதார் அட்டை", "பான் கார்டு", "முந்தைய மருத்துவ வரலாற்று ஆவணங்கள்"],
    description: "Comprehensive health insurance planning containing cashless hospitalization, active benefits.",
    descriptionTa: "பணத்திற்குப் பதிலாகச் சான்றிதழ் அடிப்படையிலான மருத்துவமனை அனுமதி உட்பட விரிவான மருத்துவக் காப்பீடு.",
    specs: "Network hospitals list lookup, customized premium quotes, family-floater configurations.",
    specsTa: "இணைக்கப்பட்ட மருத்துவமனைகளின் பட்டியல் சரிபார்ப்பு மற்றும் தகுந்த கட்டண விவரங்கள்."
  },
  {
    id: "vestige-spirulina",
    name: "Vestige Spirulina Capsules",
    nameTa: "வெஸ்டிஜ் ஸ்பைருலினா மாத்திரைகள்",
    category: "Vestige & Business",
    categoryTa: "வெஸ்டிஜ் & வாய்ப்புகள்",
    price: 420,
    time: "15 mins",
    timeTa: "15 நிமிடங்கள்",
    documents: ["None Required"],
    documentsTa: ["ஏதுமில்லை"],
    description: "Purchase and receive guidance on organic Vestige Spirulina - a high-protein, natural algal health supplement packed with vitamins and antioxidants for daily energy.",
    descriptionTa: "தினசரி ஆற்றலுக்கான வைட்டமின்கள் மற்றும் ஆக்ஸிஜனேற்றங்கள் நிறைந்த இயற்கை ஆல்கா ஊட்டச்சத்து மாத்திரை.",
    specs: "Includes expert dosage guidance. Enhances immune defense and assists cellular repair.",
    specsTa: "நிபுணத்துவ அளவு வழிகாட்டுதல் அடங்கும். நோய் எதிர்ப்பு சக்தியை அதிகரிக்கிறது மற்றும் செல்களை சீரமைக்க உதவுகிறது."
  },
  {
    id: "vestige-noni",
    name: "Vestige Noni Capsules",
    nameTa: "வெஸ்டிஜ் நோனி மாத்திரைகள்",
    category: "Vestige & Business",
    categoryTa: "வெஸ்டிஜ் & வாய்ப்புகள்",
    price: 585,
    time: "15 mins",
    timeTa: "15 நிமிடங்கள்",
    documents: ["None Required"],
    documentsTa: ["ஏதுமில்லை"],
    description: "Order and receive consultation on Vestige Noni, rich in Phytonutrients and Vitamin C. Widely recommended for respiratory and joint support.",
    descriptionTa: "நோனி ஊட்டச்சத்து மாத்திரைகள், உடலின் நோய் எதிர்ப்பு ஆற்றலை மேம்படுத்தி சுவாச மற்றும் மூட்டு வலிக்கு சிறந்த தீர்வு.",
    specs: "Contains Xeronine which increases clinical absorption of proteins and food nutrients.",
    specsTa: "புரதங்கள் மற்றும் உணவு ஊட்டச்சத்துக்களின் மருத்துவ உறிஞ்சுதலை அதிகரிக்கும் நோனி சாறு அடங்கியது."
  },
  {
    id: "vestige-flax-oil",
    name: "Vestige Flax Oil Capsules",
    nameTa: "வெஸ்டிஜ் ஆளிவிதை எண்ணெய் மாத்திரைகள்",
    category: "Vestige & Business",
    categoryTa: "வெஸ்டிஜ் & வாய்ப்புகள்",
    price: 635,
    time: "15 mins",
    timeTa: "15 நிமிடங்கள்",
    documents: ["None Required"],
    documentsTa: ["ஏதுமில்லை"],
    description: "Acquire premium quality Vestige Flax Oil, rich in Alpha-Linolenic Acid (ALA), Omega-3 and Omega-6 fatty acids supporting optimal cardiovascular functions.",
    descriptionTa: "ஆல்பா-லினோலெனிக் அமிலம் (ALA), ஒமேகா-3 மற்றும் ஒமேகா-6 கொழுப்பு அமிலங்கள் நிறைந்த உயர்தர ஆளிவிதை மாத்திரை.",
    specs: "Maintains blood cholesterol levels and supports structural artery walls maintenance.",
    specsTa: "இரத்தக் கொழுப்பின் அளவைக் கட்டுப்படுத்தி, நரம்பு மற்றும் தமனிகளின் ஆரோக்கியத்தை பாதுகாக்கிறது."
  },
  {
    id: "part-time-opportunities",
    name: "Part-Time Business & Franchise Opportunity",
    nameTa: "பகுதி நேர தொழில் மற்றும் முகவர் வாய்ப்பு",
    category: "Vestige & Business",
    categoryTa: "வெஸ்டிஜ் & வாய்ப்புகள்",
    price: 0,
    time: "45 mins",
    timeTa: "45 நிமிடங்கள்",
    documents: ["Aadhaar Card", "PAN Card", "Bank Passbook Copy for Commission Settlements"],
    documentsTa: ["ஆதார் அட்டை", "பான் கார்டு", "கமிஷன் செட்டில்மெண்டிற்கான வங்கி கணக்கு நகல்"],
    description: "Book an enquiry slot for part-time entrepreneurial direct seller opportunities. Learn how the bonus system and direct marketing system operates to build monthly residual income.",
    descriptionTa: "பகுதி நேர தொழில் மற்றும் முகவர் வாய்ப்புகள் பற்றிய முழுமையான விளக்கத்தை பெற ஸ்லாட் முன்பதிவு செய்யுங்கள். போனஸ் திட்டங்கள் பற்றிய ஆலோசனைகள் வழங்கப்படும்.",
    specs: "Custom strategy blueprint, distributor registration form filing assistance, and leader mentor session.",
    specsTa: "தனிப்பயன் திட்ட வழிகாட்டி, விநியோகஸ்தர் பதிவு படிவம் நிரப்புதல் உதவி மற்றும் வழிகாட்டுதல் அமர்வு."
  }
];

// Lazy Gemini client initialization
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Robust JSON parsing helper for Gemini outputs
function parseCleanJson(text: string): any {
  if (!text) return null;
  let raw = text.trim();
  raw = raw.replace(/^```json\s*/i, "").replace(/^```\s*/, "").replace(/\s*```$/, "").trim();
  try {
    return JSON.parse(raw);
  } catch (e1) {
    try {
      // Fix control characters or internal unescaped newlines inside JSON strings
      const sanitized = raw
        .replace(/[\u0000-\u001F]+/g, " ")
        .replace(/,\s*([\}\]])/g, "$1"); // remove trailing commas
      return JSON.parse(sanitized);
    } catch (e2) {
      console.warn("Could not parse JSON output from Gemini:", e2);
      return null;
    }
  }
}

// Health & Readiness Probes (Root and API paths for AWS App Runner & LB compatibility)
app.get(["/health", "/api/health"], (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.get(["/ready", "/api/ready"], async (req, res) => {
  const dbHealth = await checkDatabaseHealth();
  if (dbHealth.healthy) {
    return res.json({ status: "ready", database: dbHealth });
  } else {
    return res.status(503).json({ status: "unavailable", database: dbHealth });
  }
});

// REST API Endpoints

// 1. Get all services
app.get("/api/services", (req, res) => {
  res.json(SERVICES);
});

// 2. Get all bookings (Protected: Admin/Staff see all, Customers see only own)
app.get("/api/bookings", requireAuth, (req: AuthenticatedRequest, res) => {
  if (req.user!.role === "ADMIN" || req.user!.role === "STAFF") {
    return res.json(BOOKINGS);
  }
  const userEmail = req.user!.email.toLowerCase();
  const userId = req.user!.id;
  const filtered = BOOKINGS.filter(b =>
    (b.userId && b.userId === userId) ||
    (b.email && b.email.toLowerCase() === userEmail)
  );
  res.json(filtered);
});

// CSRF Token retrieval for SPA client
app.get("/api/auth/csrf", (req, res) => {
  const csrfToken = getOrCreateCsrfSecret(req);
  res.cookie("XSRF-TOKEN", csrfToken, {
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  res.json({ csrfToken });
});

// Authenticated session profile endpoint
app.get("/api/auth/me", requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({
    success: true,
    user: {
      id: req.user!.id,
      name: req.user!.fullName,
      fullName: req.user!.fullName,
      email: req.user!.email,
      phone: req.user!.phone,
      role: req.user!.role.toLowerCase(),
    },
  });
});

// Session logout & safe cookie clearing
app.post("/api/auth/logout", (req, res) => {
  const cookieName = process.env.NODE_ENV === "production" ? "__Host-ndp_session" : "ndp_session";
  if (req.session) {
    req.session.destroy((err) => {
      res.clearCookie(cookieName, { path: "/" });
      if (err) {
        return res.status(500).json({ error: "Failed to terminate session." });
      }
      return res.json({ success: true, message: "Logged out successfully." });
    });
  } else {
    res.clearCookie(cookieName, { path: "/" });
    res.json({ success: true, message: "Logged out successfully." });
  }
});

// Register new user account
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ error: "Name, email, phone, and password are required." });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const normalizedEmail = normalizeEmail(email);
    const existing = await findUserByEmail(normalizedEmail);
    if (existing) {
      return res.status(400).json({ error: "An account with this email already exists." });
    }

    const newUser = await createNewUser({
      fullName: name,
      email: normalizedEmail,
      phone,
      password,
      role: "CUSTOMER", // Registration strictly defaults to CUSTOMER
    });

    req.session.regenerate((err) => {
      if (err) {
        return res.status(500).json({ error: "Session creation failed: " + err.message });
      }

      req.session.userId = newUser.id;
      req.session.userRole = newUser.role;
      req.session.userEmail = newUser.email;

      const jwtSecret = getJwtSecret();
      const token = jwtSecret
        ? jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role }, jwtSecret, { expiresIn: "7d" })
        : undefined;

      const userSubset = {
        id: newUser.id,
        name: newUser.fullName,
        fullName: newUser.fullName,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role.toLowerCase(),
      };

      res.status(201).json({ success: true, user: userSubset, token });
    });
  } catch (err: any) {
    res.status(500).json({ error: "Registration failed: " + err.message });
  }
});

// Login user account
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const normalizedEmail = normalizeEmail(email);
    const user = await findUserByEmail(normalizedEmail);

    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    req.session.regenerate((err) => {
      if (err) {
        return res.status(500).json({ error: "Session creation failed: " + err.message });
      }

      req.session.userId = user.id;
      req.session.userRole = user.role;
      req.session.userEmail = user.email;

      const jwtSecret = getJwtSecret();
      const token = jwtSecret
        ? jwt.sign({ id: user.id, email: user.email, role: user.role }, jwtSecret, { expiresIn: "7d" })
        : undefined;

      const userSubset = {
        id: user.id,
        name: user.fullName,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role.toLowerCase(),
      };

      res.json({ success: true, user: userSubset, token });
    });
  } catch (err: any) {
    res.status(500).json({ error: "Login failed: " + err.message });
  }
});

// Update profile or password
app.post("/api/auth/update", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { id, name, phone, password } = req.body;
    if (!id) {
      return res.status(400).json({ error: "User ID is required." });
    }

    // Strict ownership verification: cannot modify other user accounts unless ADMIN
    if (req.user!.id !== id && req.user!.role !== "ADMIN") {
      return res.status(403).json({ error: "Access forbidden: cannot update another user's profile." });
    }

    let passwordHash: string | undefined;
    if (password !== undefined && password.trim() !== "") {
      if (password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters." });
      }
      passwordHash = await bcrypt.hash(password, 10);
    }

    let updatedUser: any;
    if (process.env.DATABASE_URL) {
      try {
        updatedUser = await prisma.user.update({
          where: { id },
          data: {
            fullName: name !== undefined ? name.trim() : undefined,
            phone: phone !== undefined ? phone.trim() : undefined,
            passwordHash,
          },
        });
      } catch (err) {
        console.warn("DB update failed, attempting in-memory:", err);
      }
    }

    if (!updatedUser) {
      const inMem = IN_MEMORY_USERS.find(u => u.id === id);
      if (!inMem) {
        return res.status(404).json({ error: "User account not found." });
      }
      if (name !== undefined) inMem.fullName = name.trim();
      if (phone !== undefined) inMem.phone = phone.trim();
      if (passwordHash) inMem.passwordHash = passwordHash;
      updatedUser = inMem;
    }

    const userSubset = {
      id: updatedUser.id,
      name: updatedUser.fullName,
      fullName: updatedUser.fullName,
      email: updatedUser.email,
      phone: updatedUser.phone,
      role: updatedUser.role.toLowerCase(),
    };

    res.json({ success: true, user: userSubset });
  } catch (err: any) {
    res.status(500).json({ error: "Update failed: " + err.message });
  }
});

// ==========================================
// GOOGLE SIGN-IN & OIDC ENDPOINTS
// ==========================================

// 1. Initiate Google OAuth Flow
app.get("/api/auth/google", (req: AuthenticatedRequest, res) => {
  if (!isGoogleAuthConfigured()) {
    return res.status(503).json({
      error: "Google OAuth is not configured on this server.",
      details: "GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET environment variables are required.",
    });
  }

  const state = generateOAuthState();
  const nonce = generateOAuthNonce();
  const { codeVerifier, codeChallenge } = generatePkcePair();

  req.session.oauthState = state;
  req.session.oauthNonce = nonce;
  req.session.oauthCodeVerifier = codeVerifier;

  if (req.query.action === "link" && req.user) {
    req.session.linkUserId = req.user.id;
  }

  const callbackUrl = getGoogleCallbackUrl(req);
  const authUrl = generateGoogleAuthUrl({
    state,
    nonce,
    codeChallenge,
    redirectUri: callbackUrl,
  });

  if (req.query.format === "json") {
    return res.json({ url: authUrl, state });
  }

  res.redirect(authUrl);
});

// 2. Google OAuth Callback
app.get("/api/auth/google/callback", async (req, res) => {
  try {
    const { code, state, error } = req.query;

    // Handle user consent denial or provider error
    if (error) {
      const errorMsg = String(error);
      if (req.accepts("html")) {
        return res.redirect(`/?auth_error=${encodeURIComponent(errorMsg)}`);
      }
      return res.status(400).json({ error: `Google OAuth Error: ${errorMsg}` });
    }

    if (!code || !state) {
      if (req.accepts("html")) {
        return res.redirect("/?auth_error=missing_code_or_state");
      }
      return res.status(400).json({ error: "Missing authorization code or state parameter." });
    }

    // CSRF State parameter validation
    const savedState = req.session.oauthState;
    if (!savedState || savedState !== state) {
      if (req.accepts("html")) {
        return res.redirect("/?auth_error=invalid_state");
      }
      return res.status(400).json({ error: "Invalid OAuth state parameter. Possible CSRF attempt." });
    }

    delete req.session.oauthState;
    const codeVerifier = req.session.oauthCodeVerifier;
    delete req.session.oauthCodeVerifier;
    const expectedNonce = req.session.oauthNonce;
    delete req.session.oauthNonce;

    const callbackUrl = getGoogleCallbackUrl(req);
    const { idToken } = await exchangeGoogleAuthCode({
      code: String(code),
      codeVerifier,
      redirectUri: callbackUrl,
    });

    const payload = await verifyGoogleIdToken(idToken, expectedNonce);
    const providerSubject = payload.sub;
    const normalizedEmail = normalizeEmail(payload.email!);
    const fullName = payload.name || "Customer";

    // Scenario A: Existing Federated Identity found
    const existingFederated = await findFederatedIdentity("GOOGLE", providerSubject);
    if (existingFederated) {
      return req.session.regenerate((err) => {
        if (err) {
          return res.status(500).json({ error: "Session regeneration failed: " + err.message });
        }
        req.session.userId = existingFederated.user.id;
        req.session.userRole = existingFederated.user.role;
        req.session.userEmail = existingFederated.user.email;

        if (req.accepts("html")) {
          return res.redirect("/?auth_success=logged_in");
        }
        return res.json({ success: true, user: existingFederated.user });
      });
    }

    // Scenario B: Explicit Account Linking by Authenticated User
    const linkUserId = req.session.linkUserId;
    delete req.session.linkUserId;

    if (linkUserId) {
      const targetUser = await findUserById(linkUserId);
      if (!targetUser) {
        return res.status(404).json({ error: "Target user account for linking not found." });
      }

      await linkGoogleIdentityToUser({
        userId: targetUser.id,
        providerSubject,
        email: normalizedEmail,
      });

      if (req.accepts("html")) {
        return res.redirect("/?auth_success=linked");
      }
      return res.json({ success: true, message: "Google account successfully linked.", user: targetUser });
    }

    // Scenario C: Local Account Already Exists (Conflict Resolution Required)
    const existingUser = await findUserByEmail(normalizedEmail);
    if (existingUser) {
      req.session.pendingGoogleLink = {
        providerSubject,
        email: normalizedEmail,
        name: fullName,
        timestamp: Date.now(),
      };

      if (req.accepts("html")) {
        return res.redirect(
          `/?auth_conflict=ACCOUNT_EXISTS_PASSWORD_REQUIRED&email=${encodeURIComponent(normalizedEmail)}`
        );
      }
      return res.status(409).json({
        conflict: true,
        code: "ACCOUNT_EXISTS_PASSWORD_REQUIRED",
        email: normalizedEmail,
        message: "An account with this email already exists with password authentication. Please verify your password to link your Google account.",
      });
    }

    // Scenario D: New Customer Registration via Google
    const newUser = await createNewUser({
      fullName,
      email: normalizedEmail,
      phone: null,
      role: "CUSTOMER", // Strictly enforced CUSTOMER default
    });

    await linkGoogleIdentityToUser({
      userId: newUser.id,
      providerSubject,
      email: normalizedEmail,
    });

    return req.session.regenerate((err) => {
      if (err) {
        return res.status(500).json({ error: "Session creation failed: " + err.message });
      }
      req.session.userId = newUser.id;
      req.session.userRole = newUser.role;
      req.session.userEmail = newUser.email;

      if (req.accepts("html")) {
        return res.redirect("/?auth_success=registered");
      }
      return res.status(201).json({ success: true, user: newUser });
    });
  } catch (err: any) {
    console.error("Google OAuth Callback Error:", err);
    if (req.accepts("html")) {
      return res.redirect(`/?auth_error=${encodeURIComponent(err.message || "oauth_failed")}`);
    }
    return res.status(400).json({ error: "Google authentication failed: " + err.message });
  }
});

// 3. Direct Google ID Token Authentication / One-Tap
app.post("/api/auth/google/token", async (req: AuthenticatedRequest, res) => {
  try {
    const { idToken, credential } = req.body;
    const token = idToken || credential;
    if (!token) {
      return res.status(400).json({ error: "Google ID token or credential is required." });
    }

    const payload = await verifyGoogleIdToken(token);
    const providerSubject = payload.sub;
    const normalizedEmail = normalizeEmail(payload.email!);
    const fullName = payload.name || "Customer";

    // Check if user is currently authenticated and linking
    if (req.user) {
      const linked = await linkGoogleIdentityToUser({
        userId: req.user.id,
        providerSubject,
        email: normalizedEmail,
      });
      return res.json({ success: true, message: "Google account successfully linked to current session.", identity: linked });
    }

    // Scenario A: Existing Federated Identity found
    const existingFederated = await findFederatedIdentity("GOOGLE", providerSubject);
    if (existingFederated) {
      return req.session.regenerate((err) => {
        if (err) {
          return res.status(500).json({ error: "Session regeneration failed: " + err.message });
        }
        req.session.userId = existingFederated.user.id;
        req.session.userRole = existingFederated.user.role;
        req.session.userEmail = existingFederated.user.email;

        const jwtSecret = getJwtSecret();
        const jwtToken = jwtSecret
          ? jwt.sign(
              { id: existingFederated.user.id, email: existingFederated.user.email, role: existingFederated.user.role },
              jwtSecret,
              { expiresIn: "7d" }
            )
          : undefined;

        const userSubset = {
          id: existingFederated.user.id,
          name: existingFederated.user.fullName,
          fullName: existingFederated.user.fullName,
          email: existingFederated.user.email,
          phone: existingFederated.user.phone,
          role: existingFederated.user.role.toLowerCase(),
        };

        return res.json({ success: true, user: userSubset, token: jwtToken });
      });
    }

    // Scenario B: Conflict Detection
    const existingUser = await findUserByEmail(normalizedEmail);
    if (existingUser) {
      req.session.pendingGoogleLink = {
        providerSubject,
        email: normalizedEmail,
        name: fullName,
        timestamp: Date.now(),
      };

      return res.status(409).json({
        conflict: true,
        code: "ACCOUNT_EXISTS_PASSWORD_REQUIRED",
        email: normalizedEmail,
        message: "An account with this email already exists with password authentication. Please verify your password to link your Google account.",
      });
    }

    // Scenario C: New Customer Registration
    const newUser = await createNewUser({
      fullName,
      email: normalizedEmail,
      phone: null,
      role: "CUSTOMER", // Strictly CUSTOMER
    });

    await linkGoogleIdentityToUser({
      userId: newUser.id,
      providerSubject,
      email: normalizedEmail,
    });

    return req.session.regenerate((err) => {
      if (err) {
        return res.status(500).json({ error: "Session creation failed: " + err.message });
      }
      req.session.userId = newUser.id;
      req.session.userRole = newUser.role;
      req.session.userEmail = newUser.email;

      const jwtSecret = getJwtSecret();
      const jwtToken = jwtSecret
        ? jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role }, jwtSecret, { expiresIn: "7d" })
        : undefined;

      const userSubset = {
        id: newUser.id,
        name: newUser.fullName,
        fullName: newUser.fullName,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role.toLowerCase(),
      };

      return res.status(201).json({ success: true, user: userSubset, token: jwtToken });
    });
  } catch (err: any) {
    return res.status(400).json({ error: "Google authentication failed: " + err.message });
  }
});

// 4. Resolve Conflict & Link Google Identity
app.post("/api/auth/google/link", async (req, res) => {
  try {
    const { email, password, idToken } = req.body;
    let targetEmail = email;
    let providerSubject: string | undefined;

    // Check if pending link is stored in session
    if (req.session.pendingGoogleLink) {
      const pending = req.session.pendingGoogleLink;
      if (Date.now() - pending.timestamp < 15 * 60 * 1000) {
        targetEmail = targetEmail || pending.email;
        providerSubject = pending.providerSubject;
      } else {
        delete req.session.pendingGoogleLink;
      }
    }

    // If idToken is supplied, verify it
    if (idToken) {
      const payload = await verifyGoogleIdToken(idToken);
      targetEmail = targetEmail || payload.email;
      providerSubject = payload.sub;
    }

    if (!targetEmail || !password) {
      return res.status(400).json({ error: "Email and password are required to verify account ownership." });
    }

    if (!providerSubject) {
      return res.status(400).json({ error: "No pending or provided Google identity found to link." });
    }

    const normalizedEmail = normalizeEmail(targetEmail);
    const user = await findUserByEmail(normalizedEmail);
    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // Link Google account to this authenticated user
    await linkGoogleIdentityToUser({
      userId: user.id,
      providerSubject,
      email: normalizedEmail,
    });

    delete req.session.pendingGoogleLink;

    req.session.regenerate((err) => {
      if (err) {
        return res.status(500).json({ error: "Session creation failed: " + err.message });
      }

      req.session.userId = user.id;
      req.session.userRole = user.role;
      req.session.userEmail = user.email;

      const jwtSecret = getJwtSecret();
      const token = jwtSecret
        ? jwt.sign({ id: user.id, email: user.email, role: user.role }, jwtSecret, { expiresIn: "7d" })
        : undefined;

      const userSubset = {
        id: user.id,
        name: user.fullName,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role.toLowerCase(),
      };

      res.json({ success: true, message: "Google account linked successfully.", user: userSubset, token });
    });
  } catch (err: any) {
    res.status(500).json({ error: "Account linking failed: " + err.message });
  }
});

// 5. Unlink Google Identity (Protected: Authenticated user with existing password)
app.post("/api/auth/google/unlink", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const user = await findUserById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    // Prevent account lockout: user must have a password before unlinking Google
    const userWithPassword = await findUserByEmail(user.email);
    if (!userWithPassword?.passwordHash) {
      return res.status(400).json({
        error: "Cannot unlink Google account without a password configured. Please set a password first in your profile settings.",
      });
    }

    if (process.env.DATABASE_URL && prisma) {
      await prisma.federatedIdentity.deleteMany({
        where: { userId, provider: "GOOGLE" },
      });
    } else {
      const idx = IN_MEMORY_FEDERATED_IDENTITIES.findIndex(
        fi => fi.userId === userId && fi.provider === "GOOGLE"
      );
      if (idx !== -1) {
        IN_MEMORY_FEDERATED_IDENTITIES.splice(idx, 1);
      }
    }

    res.json({ success: true, message: "Google account unlinked successfully." });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to unlink Google account: " + err.message });
  }
});

// Create booking (Protected: authenticated user)
app.post("/api/bookings", requireAuth, (req: AuthenticatedRequest, res) => {
  const { serviceId, customerName, email, phone, date, timeSlot, customisedInstructions, customInstructions } = req.body;
  if (!serviceId || !customerName || !email || !phone || !date || !timeSlot) {
    return res.status(400).json({ error: "All booking details are required." });
  }

  const serviceObj = SERVICES.find(s => s.id === serviceId);
  if (!serviceObj) {
    return res.status(404).json({ error: "Service not found." });
  }

  const userPrefix = req.user?.id ? req.user.id.replace("U-", "ND-") : "ND-1192";
  const userBookingsCount = BOOKINGS.filter(b => b.email.toLowerCase() === email.trim().toLowerCase()).length;
  const invoiceSuffix = String(userBookingsCount + 1).padStart(3, "0");
  const invoiceNo = `${userPrefix}-${invoiceSuffix}`;

  const newBooking = {
    id: `B-${1000 + BOOKINGS.length + 1}`,
    userId: req.user!.id,
    serviceId,
    serviceName: serviceObj.name,
    customerName,
    email: email.trim().toLowerCase(),
    phone,
    date,
    timeSlot,
    status: "Pending",
    amount: serviceObj.price,
    customisedInstructions: customisedInstructions || customInstructions || "",
    customInstructions: customInstructions || customisedInstructions || "",
    documentsUploaded: [],
    invoiceNo,
    createdAt: new Date().toISOString()
  };

  BOOKINGS.push(newBooking);
  res.json({ success: true, booking: newBooking });
});

// Update booking status (Protected: Admin & Staff only)
app.patch("/api/bookings/:id/status", requireAuth, requireRole(["ADMIN", "STAFF"]), (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { status, adminMessage, requiredAdditionalInfo } = req.body;
  const booking = BOOKINGS.find(b => b.id === id);
  if (!booking) {
    return res.status(404).json({ error: "Booking not found." });
  }
  if (status) {
    booking.status = status;
    if (status !== "Cancelled") {
      booking.cancelledByCustomer = false;
    }
  }
  if (adminMessage !== undefined) booking.adminMessage = adminMessage;
  if (requiredAdditionalInfo !== undefined) booking.requiredAdditionalInfo = requiredAdditionalInfo;
  res.json({ success: true, booking });
});

// Upload document (Protected: Owner or Admin/Staff)
app.post("/api/bookings/:id/documents", requireAuth, (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { name, size, type, url } = req.body;
  const booking = BOOKINGS.find(b => b.id === id);
  if (!booking) {
    return res.status(404).json({ error: "Booking not found." });
  }

  // Ownership verification
  const isOwner = (booking.userId && booking.userId === req.user!.id) || (booking.email && booking.email.toLowerCase() === req.user!.email.toLowerCase());
  if (!isOwner && req.user!.role !== "ADMIN" && req.user!.role !== "STAFF") {
    return res.status(403).json({ error: "Access forbidden: cannot upload documents to another user's booking." });
  }

  const doc = {
    name: name || "document.pdf",
    size: size || "450 KB",
    type: type || "PDF",
    url: url || undefined,
    uploadedAt: new Date().toISOString()
  };

  booking.documentsUploaded = [doc];
  if (booking.status === "Documents Required") {
    booking.status = "In Progress";
  }

  res.json({ success: true, booking });
});

// Delete document from booking (Protected: Owner or Admin/Staff)
app.delete("/api/bookings/:id/documents", requireAuth, (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const booking = BOOKINGS.find(b => b.id === id);
  if (!booking) {
    return res.status(404).json({ error: "Booking not found." });
  }

  // Ownership verification
  const isOwner = (booking.userId && booking.userId === req.user!.id) || (booking.email && booking.email.toLowerCase() === req.user!.email.toLowerCase());
  if (!isOwner && req.user!.role !== "ADMIN" && req.user!.role !== "STAFF") {
    return res.status(403).json({ error: "Access forbidden: cannot delete documents from another user's booking." });
  }

  booking.documentsUploaded = [];
  res.json({ success: true, booking, message: "Document removed successfully." });
});

// Delete or cancel a booking (Protected: Owner can cancel, Admin can hard delete)
app.delete("/api/bookings/:id", requireAuth, (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { by } = req.query;
  const index = BOOKINGS.findIndex(b => b.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Booking not found." });
  }

  const booking = BOOKINGS[index];
  const isOwner = (booking.userId && booking.userId === req.user!.id) || (booking.email && booking.email.toLowerCase() === req.user!.email.toLowerCase());

  if (by === "customer") {
    if (!isOwner && req.user!.role !== "ADMIN" && req.user!.role !== "STAFF") {
      return res.status(403).json({ error: "Access forbidden: cannot cancel another user's booking." });
    }
    booking.status = "Cancelled";
    booking.cancelledByCustomer = true;
    return res.json({ success: true, message: "Booking cancelled by customer successfully.", booking });
  }

  // Hard delete is strictly ADMIN only
  if (req.user!.role !== "ADMIN") {
    return res.status(403).json({ error: "Access forbidden: only administrators can delete booking records." });
  }

  BOOKINGS.splice(index, 1);
  res.json({ success: true, message: "Booking cancelled successfully." });
});

// ==========================================
// ORDER MANAGEMENT API ENDPOINTS
// ==========================================

// Get all orders (supports search & filter, sorted newest first)
// Admin and Staff view all orders; Customers only view orders matching their email
app.get("/api/orders", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { q, status, source } = req.query;
    const userRole = req.user!.role;
    const userEmail = req.user!.email.toLowerCase();

    if (process.env.DATABASE_URL && prisma) {
      try {
        const where: any = {};
        if (userRole === "CUSTOMER") {
          where.customerEmail = { equals: userEmail, mode: "insensitive" };
        }
        if (status && status !== "ALL") {
          where.status = status;
        }
        if (source && source !== "ALL") {
          where.source = source;
        }
        if (q && typeof q === "string" && q.trim()) {
          const searchTerm = q.trim();
          where.OR = [
            { orderId: { contains: searchTerm, mode: "insensitive" } },
            { customerName: { contains: searchTerm, mode: "insensitive" } },
            { customerEmail: { contains: searchTerm, mode: "insensitive" } },
            { customerPhone: { contains: searchTerm, mode: "insensitive" } },
            { notes: { contains: searchTerm, mode: "insensitive" } }
          ];
        }

        const dbOrders = await prisma.order.findMany({
          where,
          orderBy: { createdAt: "desc" }
        });

        // Merge with in-memory orders for seamless display if DB has few records
        const dbOrderIds = new Set(dbOrders.map((o: any) => o.orderId));
        let memoryFiltered = [...ORDERS].filter(o => !dbOrderIds.has(o.orderId));

        if (userRole === "CUSTOMER") {
          memoryFiltered = memoryFiltered.filter(o => o.customerEmail && o.customerEmail.toLowerCase() === userEmail);
        }
        if (status && status !== "ALL") {
          memoryFiltered = memoryFiltered.filter(o => o.status === status);
        }
        if (source && source !== "ALL") {
          memoryFiltered = memoryFiltered.filter(o => o.source === source);
        }
        if (q && typeof q === "string" && q.trim()) {
          const term = q.trim().toLowerCase();
          memoryFiltered = memoryFiltered.filter(o =>
            (o.orderId && o.orderId.toLowerCase().includes(term)) ||
            (o.customerName && o.customerName.toLowerCase().includes(term)) ||
            (o.customerEmail && o.customerEmail.toLowerCase().includes(term)) ||
            (o.customerPhone && o.customerPhone.toLowerCase().includes(term)) ||
            (o.notes && o.notes.toLowerCase().includes(term))
          );
        }

        const combined = [...dbOrders, ...memoryFiltered].sort((a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        return res.json(combined);
      } catch (dbErr) {
        console.warn("Prisma order query fallback:", dbErr);
      }
    }

    // In-memory fallback
    let result = [...ORDERS];

    if (userRole === "CUSTOMER") {
      result = result.filter(o => o.customerEmail && o.customerEmail.toLowerCase() === userEmail);
    }
    if (status && status !== "ALL") {
      result = result.filter(o => o.status === status);
    }
    if (source && source !== "ALL") {
      result = result.filter(o => o.source === source);
    }
    if (q && typeof q === "string" && q.trim()) {
      const term = q.trim().toLowerCase();
      result = result.filter(o =>
        (o.orderId && o.orderId.toLowerCase().includes(term)) ||
        (o.customerName && o.customerName.toLowerCase().includes(term)) ||
        (o.customerEmail && o.customerEmail.toLowerCase().includes(term)) ||
        (o.customerPhone && o.customerPhone.toLowerCase().includes(term)) ||
        (o.notes && o.notes.toLowerCase().includes(term))
      );
    }

    result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to fetch orders" });
  }
});

// Create a new order (Protected: authenticated user)
app.post("/api/orders", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { customerName, customerEmail, customerPhone, source, notes, attachments, status } = req.body;

    const count = ORDERS.length;
    const now = new Date();
    const orderId = generateOrderId(count);
    const initialStatus = status || "ENQUIRY_RECEIVED";
    const initialSource = source || "WEBSITE";
    const nowIso = now.toISOString();

    const orderCustomerEmail = req.user!.role === "CUSTOMER" ? req.user!.email : (customerEmail || req.user!.email);
    const orderCustomerName = req.user!.role === "CUSTOMER" && !customerName ? req.user!.fullName : (customerName || req.user!.fullName || "Customer");

    const timeline = [
      {
        status: initialStatus,
        label: getTimelineLabel(initialStatus),
        timestamp: nowIso,
        note: "Order created"
      }
    ];

    const newOrder = {
      id: "ord-" + Date.now(),
      orderId,
      customerName: orderCustomerName,
      customerEmail: orderCustomerEmail,
      customerPhone: customerPhone || req.user!.phone || "",
      source: initialSource,
      status: initialStatus,
      notes: notes || "",
      attachments: Array.isArray(attachments) ? attachments : [],
      timeline,
      createdAt: nowIso,
      updatedAt: nowIso
    };

    if (process.env.DATABASE_URL && prisma) {
      try {
        const createdPrismaOrder = await prisma.order.create({
          data: {
            orderId: newOrder.orderId,
            customerName: newOrder.customerName,
            customerEmail: newOrder.customerEmail,
            customerPhone: newOrder.customerPhone,
            source: newOrder.source as any,
            status: newOrder.status as any,
            notes: newOrder.notes,
            attachments: newOrder.attachments,
            timeline: newOrder.timeline
          }
        });
        ORDERS.unshift(createdPrismaOrder);
        return res.json({ success: true, order: createdPrismaOrder });
      } catch (dbErr) {
        console.warn("Prisma order creation failed, fallback to memory:", dbErr);
      }
    }

    ORDERS.unshift(newOrder);
    res.json({ success: true, order: newOrder });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to create order" });
  }
});

// Get single order by id or orderId (Protected: Owner or Admin/Staff)
app.get("/api/orders/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  let order = ORDERS.find(o => o.id === id || o.orderId === id);

  if (!order && process.env.DATABASE_URL && prisma) {
    try {
      order = await prisma.order.findFirst({
        where: {
          OR: [{ id }, { orderId: id }]
        }
      });
    } catch (e) {}
  }

  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }

  // Ownership verification for customers
  if (req.user!.role === "CUSTOMER") {
    if (order.customerEmail && order.customerEmail.toLowerCase() !== req.user!.email.toLowerCase()) {
      return res.status(403).json({ error: "Access forbidden: cannot view another user's order." });
    }
  }

  res.json(order);
});

// Update order status & append to timeline (Protected: Admin & Staff only)
app.patch("/api/orders/:id/status", requireAuth, requireRole(["ADMIN", "STAFF"]), async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    let order = ORDERS.find(o => o.id === id || o.orderId === id);

    if (!order && process.env.DATABASE_URL && prisma) {
      try {
        order = await prisma.order.findFirst({ where: { OR: [{ id }, { orderId: id }] } });
      } catch (e) {}
    }

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const nowIso = new Date().toISOString();
    order.status = status;
    order.updatedAt = nowIso;

    const timelineEntry = {
      status,
      label: getTimelineLabel(status),
      timestamp: nowIso,
      note: note || `Status updated to ${getTimelineLabel(status)}`
    };

    if (!Array.isArray(order.timeline)) {
      order.timeline = [];
    }
    order.timeline.push(timelineEntry);

    if (process.env.DATABASE_URL && prisma) {
      try {
        await prisma.order.update({
          where: { id: order.id },
          data: {
            status: status as any,
            timeline: order.timeline,
            updatedAt: nowIso
          }
        });
      } catch (dbErr) {
        console.warn("Prisma order status update fallback:", dbErr);
      }
    }

    res.json({ success: true, order });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to update order status" });
  }
});

// Update order notes (Protected: Admin & Staff only)
app.patch("/api/orders/:id/notes", requireAuth, requireRole(["ADMIN", "STAFF"]), async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;

    let order = ORDERS.find(o => o.id === id || o.orderId === id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    order.notes = notes;
    order.updatedAt = new Date().toISOString();

    if (process.env.DATABASE_URL && prisma) {
      try {
        await prisma.order.update({
          where: { id: order.id },
          data: { notes, updatedAt: order.updatedAt }
        });
      } catch (dbErr) {}
    }

    res.json({ success: true, order });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to update notes" });
  }
});

// Add attachment to order (Protected: Owner or Admin/Staff)
app.post("/api/orders/:id/attachments", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const { name, size, type, url } = req.body;

    let order = ORDERS.find(o => o.id === id || o.orderId === id);
    if (!order && process.env.DATABASE_URL && prisma) {
      try {
        order = await prisma.order.findFirst({ where: { OR: [{ id }, { orderId: id }] } });
      } catch (e) {}
    }

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Ownership check for customers
    if (req.user!.role === "CUSTOMER") {
      if (order.customerEmail && order.customerEmail.toLowerCase() !== req.user!.email.toLowerCase()) {
        return res.status(403).json({ error: "Access forbidden: cannot attach files to another user's order." });
      }
    }

    const attachment = {
      id: "att-" + Date.now(),
      name: name || "attachment.pdf",
      size: size || "1.0 MB",
      type: type || "PDF",
      url: url || undefined,
      uploadedAt: new Date().toISOString()
    };

    if (!Array.isArray(order.attachments)) {
      order.attachments = [];
    }
    order.attachments.push(attachment);
    order.updatedAt = new Date().toISOString();

    if (process.env.DATABASE_URL && prisma) {
      try {
        await prisma.order.update({
          where: { id: order.id },
          data: { attachments: order.attachments, updatedAt: order.updatedAt }
        });
      } catch (dbErr) {}
    }

    res.json({ success: true, order, attachment });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to upload attachment" });
  }
});

// AI Service Assistant
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const ai = getGeminiClient();

    const contents: any[] = [];
    if (history && Array.isArray(history)) {
      history.forEach((turn: { role: string; text: string }) => {
        contents.push({
          role: turn.role === "user" ? "user" : "model",
          parts: [{ text: turn.text }]
        });
      });
    }

    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const systemInstruction = `You are the expert, premium, and friendly AI Service Assistant for "New Digital Photos & Studio", a family-owned premium photo studio serving families and senior citizens since 2011 located at No 1, Naval Building, Oill Mill Bus Stop, Thanjavur Rd, Malayappa Nagar, Tiruchirappalli, Tamil Nadu.
We operate with Apple-like minimalism, extreme trustworthiness, and precision. Our list of premium services covers:
1. Photos: Instant Passport Photos (150 INR), Premium Photo Printing (50 INR), Digital Photo Restoration (1200 INR), Custom Photo Framing (800 INR).
2. Government Filing: PAN Card applications/corrections (250 INR), Aadhaar Registration/Corrections advisory (150 INR), New Passport application assistance (500 INR), Passport Renewal filing advisory (450 INR).
3. Insurance Consultations: LIC plans advisory (Free), Star Health Medical policy selection (Free).

We respond expertly bilingual (English and Tamil). Always be accommodating, professional, polite, and trustworthy.`;

    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: result.text });
  } catch (err: any) {
    console.error("Gemini Chat API Error:", err);
    res.status(500).json({ error: err.message || "An error occurred with the Gemini API." });
  }
});

// AI Smart Search
app.post("/api/gemini/search", async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) {
      return res.status(400).json({ error: "Query is required." });
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are a search reranker/intelligent query analyst for New Digital Photos & Studio.
Catalog of services: ${JSON.stringify(SERVICES, null, 2)}
Return a raw JSON array only containing top 1-3 matches with serviceId, matchPercentage, and reason.`;

    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Search query: "${query}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      }
    });

    let rawText = result.text || "[]";
    const parsed = parseCleanJson(rawText);
    if (parsed && Array.isArray(parsed)) {
      return res.json(parsed);
    }
    throw new Error("Invalid search output format");
  } catch (err: any) {
    const cleanedQuery = (req.body.query || "").toLowerCase();
    const fallbacks = SERVICES.filter(s =>
      s.name.toLowerCase().includes(cleanedQuery) ||
      s.description.toLowerCase().includes(cleanedQuery) ||
      s.category.toLowerCase().includes(cleanedQuery)
    ).map(s => ({
      serviceId: s.id,
      matchPercentage: 85,
      reason: "Matched via keyword criteria."
    })).slice(0, 3);
    res.json(fallbacks);
  }
});

// ==========================================
// LIC PREMIUM CRM & KNOWLEDGE BASE API ROUTES
// ==========================================

// 1. LIC Knowledge Base Multi-Filter Query
app.get("/api/lic/knowledge", (req, res) => {
  const {
    search, category, status, minAge, maxAge, minTerm, maxTerm,
    minSumAssured, childPlan, retirementPlan, mode, goal
  } = req.query;

  let results = [...LIC_PLANS];

  if (category && category !== "All") {
    results = results.filter(p => p.category === category);
  }

  if (status && status !== "All") {
    results = results.filter(p => p.status === status);
  }

  if (minAge) {
    const age = Number(minAge);
    results = results.filter(p => age >= p.eligibility.minAge && age <= p.eligibility.maxAge);
  }

  if (minTerm) {
    const term = Number(minTerm);
    results = results.filter(p => term >= p.eligibility.minTerm && term <= p.eligibility.maxTerm);
  }

  if (minSumAssured) {
    const sa = Number(minSumAssured);
    results = results.filter(p => sa >= p.eligibility.minSumAssured);
  }

  if (childPlan === "true") {
    results = results.filter(p => p.category === "Child" || p.name.toLowerCase().includes("child") || p.riders.includes("Premium Waiver Benefit"));
  }

  if (retirementPlan === "true") {
    results = results.filter(p => p.category === "Annuity" || p.category === "Pension & Annuity" || p.category === "Whole Life");
  }

  if (mode && mode !== "All") {
    results = results.filter(p => p.premiumModes.includes(mode as any));
  }

  if (search) {
    const q = String(search).toLowerCase();
    results = results.filter(p =>
      p.planNo.includes(q) ||
      p.name.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q) ||
      p.uin.toLowerCase().includes(q)
    );
  }

  res.json(results);
});

// 2. Add or Update Plan in Knowledge Base (Protected: Admin & Staff only)
app.post("/api/lic/knowledge", requireAuth, requireRole(["ADMIN", "STAFF"]), (req: AuthenticatedRequest, res) => {
  const newPlan: LICPlan = req.body;
  if (!newPlan.planNo || !newPlan.name) {
    return res.status(400).json({ error: "Plan number and plan name are required." });
  }

  const existingIdx = LIC_PLANS.findIndex(p => p.planNo === newPlan.planNo);
  if (existingIdx !== -1) {
    LIC_PLANS[existingIdx] = { ...LIC_PLANS[existingIdx], ...newPlan };
  } else {
    LIC_PLANS.push(newPlan);
  }

  res.json({ success: true, plan: newPlan });
});

// 3. Tabular Premium Calculation Engine
app.post("/api/lic/calculate-premium", (req, res) => {
  try {
    const calculation = calculateLICPremium(req.body, StandardActuarialProvider);
    res.json(calculation);
  } catch (err: any) {
    res.status(400).json({ error: err.message || "Calculation error" });
  }
});

// 4. Side-by-Side Plan Comparison
app.post("/api/lic/compare-plans", (req, res) => {
  const { planNos, age, gender, sumAssured, mode } = req.body;
  if (!planNos || !Array.isArray(planNos) || planNos.length === 0) {
    return res.status(400).json({ error: "At least one plan number is required." });
  }

  const results = compareLICPlans(
    planNos,
    age || 30,
    gender || "Male",
    sumAssured || 500000,
    mode || "Yearly",
    StandardActuarialProvider
  );

  res.json(results);
});

// 5. AI Plan Advisory & Sales Pitch Generator
app.post("/api/lic/ai-recommendation", async (req, res) => {
  try {
    const { age, gender, annualIncome, budgetPerYear, goal, dependents, language } = req.body;
    const ai = getGeminiClient();

    const systemPrompt = `You are a Senior LIC Development Officer and Actuarial Financial Advisor in India.
Analyze the customer financial profile and recommend the top 3 best matching LIC Plans from our catalog:
Catalog: ${JSON.stringify(LIC_PLANS.map(p => ({ planNo: p.planNo, name: p.name, category: p.category, summary: p.summary })), null, 2)}

Customer Profile:
- Age: ${age || 32}
- Gender: ${gender || "Male"}
- Annual Income: ₹${annualIncome || 1000000}
- Yearly Budget: ₹${budgetPerYear || 100000}
- Goal: ${goal || "Child Education & Wealth Creation"}
- Dependents: ${dependents || "Spouse & 1 Child"}

Return a raw JSON object strictly matching:
{
  "recommendedPlans": [
    {
      "planNo": "733",
      "planName": "LIC Jeevan Labh",
      "matchPercentage": 95,
      "recommendedSumAssured": 1000000,
      "estimatedMaturityValue": 1780000,
      "keyReason": "Reason why this fits goal."
    }
  ],
  "taxBenefitSummary": "Section 80C and Section 10(10D) summary.",
  "pitchScriptEnglish": "4-sentence talk track in English.",
  "pitchScriptTamil": "4 வரிகள் கொண்ட தமிழ் விளக்கவுரை."
}`;

    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Generate top 3 LIC plan recommendations for the given customer profile.",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
      }
    });

    let text = result.text || "{}";
    const parsedData = parseCleanJson(text);

    if (parsedData && parsedData.recommendedPlans && Array.isArray(parsedData.recommendedPlans) && parsedData.recommendedPlans.length > 0) {
      return res.json(parsedData);
    }

    throw new Error("Invalid structure from model");
  } catch (err: any) {
    console.error("LIC AI Recommendation Error / Fallback triggered:", err);

    const budget = Number(req.body?.budgetPerYear) || 100000;
    const targetGoal = req.body?.goal || "Wealth Creation";
    const fallbackPlans = (LIC_PLANS || []).slice(0, 3).map(p => ({
      planNo: p.planNo,
      planName: p.name,
      matchPercentage: 92,
      recommendedSumAssured: Math.max(200000, budget * 10),
      estimatedMaturityValue: Math.max(350000, budget * 18),
      keyReason: p.summary || `Optimal choice matching your goal of ${targetGoal}.`
    }));

    return res.json({
      recommendedPlans: fallbackPlans,
      taxBenefitSummary: "Eligible for premium tax deduction under Section 80C up to ₹1.5 Lakhs and tax-free maturity under Section 10(10D).",
      pitchScriptEnglish: `Based on your profile and budget, these selected LIC plans offer guaranteed growth and full family coverage for ${targetGoal}.`,
      pitchScriptTamil: `உங்கள் நிதி விவரங்களின் அடிப்படையில், இந்த எல்.ஐ.சி திட்டங்கள் சிறந்த பாதுகாப்பு மற்றும் பலன்களை வழங்கும்.`
    });
  }
});

// 6. CRM Customers List & Search (Protected: Admin & Staff only)
app.get("/api/lic/crm/customers", requireAuth, requireRole(["ADMIN", "STAFF"]), (req: AuthenticatedRequest, res) => {
  const { search, stage, goal } = req.query;
  let results = [...LIC_CUSTOMERS];

  if (stage && stage !== "All") {
    results = results.filter(c => c.status === stage || (c as any).stage === stage);
  }

  if (goal && goal !== "All") {
    results = results.filter(c => c.financialGoal === goal);
  }

  if (search) {
    const q = String(search).toLowerCase();
    results = results.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      (c.email && c.email.toLowerCase().includes(q))
    );
  }

  res.json(results);
});

// 7. Create or Edit Customer Profile (Protected: Admin & Staff only, With Duplicate Detection)
app.post("/api/lic/crm/customers", requireAuth, requireRole(["ADMIN", "STAFF"]), (req: AuthenticatedRequest, res) => {
  const customerData: LICCustomer = req.body;
  if (!customerData.name || !customerData.phone) {
    return res.status(400).json({ error: "Customer name and phone number are required." });
  }

  const normalizedPhone = customerData.phone.replace(/\D/g, "");

  if (customerData.id) {
    const idx = LIC_CUSTOMERS.findIndex(c => c.id === customerData.id);
    if (idx !== -1) {
      LIC_CUSTOMERS[idx] = { ...LIC_CUSTOMERS[idx], ...customerData, lastContactedAt: new Date().toISOString() };
      return res.json({ success: true, customer: LIC_CUSTOMERS[idx] });
    }
  }

  // Duplicate Check
  const duplicate = LIC_CUSTOMERS.find(c => c.phone.replace(/\D/g, "") === normalizedPhone);
  if (duplicate && !req.body.allowDuplicate) {
    return res.status(409).json({
      error: "Potential duplicate customer lead found with phone " + customerData.phone,
      existingCustomer: duplicate
    });
  }

  const newCustomer: LICCustomer = {
    ...customerData,
    id: `cust-${100 + LIC_CUSTOMERS.length + 1}`,
    existingPolicies: customerData.existingPolicies || [],
    purchasedPlanNos: customerData.purchasedPlanNos || [],
    interestedPlanNos: customerData.interestedPlanNos || [],
    notes: customerData.notes || [],
    activities: [
      {
        id: `act-${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: "Lead Created",
        description: "New customer profile created in CRM.",
        author: "Agent"
      }
    ],
    status: customerData.status || "New Lead",
    createdAt: new Date().toISOString(),
    lastContactedAt: new Date().toISOString()
  };

  LIC_CUSTOMERS.unshift(newCustomer);
  res.status(201).json({ success: true, customer: newCustomer });
});

// 8. Log Customer Activity (Protected: Admin & Staff only)
app.post("/api/lic/crm/activities", requireAuth, requireRole(["ADMIN", "STAFF"]), (req: AuthenticatedRequest, res) => {
  const { customerId, type, description, author } = req.body;
  const customer = LIC_CUSTOMERS.find(c => c.id === customerId);
  if (!customer) {
    return res.status(404).json({ error: "Customer not found." });
  }

  const activity = {
    id: `act-${Date.now()}`,
    timestamp: new Date().toISOString(),
    type: type || "Note Added",
    description: description || "Interaction recorded.",
    author: author || "Agent"
  };

  customer.activities.unshift(activity);
  customer.lastContactedAt = new Date().toISOString();

  res.json({ success: true, activity });
});

// 9. CRM Tasks List (Protected: Admin & Staff only)
app.get("/api/lic/crm/tasks", requireAuth, requireRole(["ADMIN", "STAFF"]), (req: AuthenticatedRequest, res) => {
  res.json(LIC_TASKS);
});

// 10. Add New CRM Task (Protected: Admin & Staff only)
app.post("/api/lic/crm/tasks", requireAuth, requireRole(["ADMIN", "STAFF"]), (req: AuthenticatedRequest, res) => {
  const { customerId, customerName, type, title, dueDate, priority, notes } = req.body;
  if (!customerId || !title || !dueDate) {
    return res.status(400).json({ error: "Customer, title, and due date are required." });
  }

  const newTask: CRMTask = {
    id: `task-${Date.now()}`,
    customerId,
    customerName: customerName || "Client",
    type: type || "Call",
    title,
    dueDate,
    priority: priority || "Medium",
    status: "Pending",
    notes: notes || ""
  };

  LIC_TASKS.unshift(newTask);
  res.status(201).json({ success: true, task: newTask });
});

// 11. Update Task Status (Protected: Admin & Staff only)
app.patch("/api/lic/crm/tasks/:id", requireAuth, requireRole(["ADMIN", "STAFF"]), (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;
  const task = LIC_TASKS.find(t => t.id === id);
  if (!task) {
    return res.status(404).json({ error: "Task not found." });
  }

  if (status) task.status = status;
  if (notes !== undefined) task.notes = notes;

  res.json({ success: true, task });
});

// 12. Brochure & Document Importer Simulator (Protected: Admin & Staff only)
app.post("/api/lic/importer/upload", requireAuth, requireRole(["ADMIN", "STAFF"]), (req: AuthenticatedRequest, res) => {
  const { fileName } = req.body;

  const simulatedExtractedPlan: LICPlan = {
    planNo: "888-IMP",
    name: "LIC Auto-Parsed Policy (" + (fileName || "Brochure.pdf") + ")",
    uin: "512N999V" + Math.floor(10 + Math.random() * 90),
    category: "Endowment",
    status: "Active",
    summary: "Parsed policy extracted from official LIC document scan.",
    eligibility: {
      minAge: 18,
      maxAge: 55,
      minTerm: 12,
      maxTerm: 35,
      minPPT: 10,
      maxPPT: 35,
      minSumAssured: 200000,
      maxSumAssured: "No Limit",
      allowedModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"]
    },
    benefits: {
      maturityBenefit: "Sum Assured + Reversionary Bonus + FAB",
      deathBenefit: "125% Sum Assured + Reversionary Bonus"
    },
    premiumModes: ["Yearly", "Half-Yearly", "Quarterly", "Monthly/NACH"],
    riders: ["Accidental Death & Disability", "Term Assurance Rider"],
    loan: { available: true, waitingPeriodMonths: 24, maxLoanPercentInSurrender: 90 },
    surrender: { available: true, waitingPeriodYears: 2, terms: "Allowed after 2 full years." },
    taxBenefits: "Section 80C & Section 10(10D) tax exempt.",
    riskLevel: "Guaranteed Zero Risk",
    documents: ["Parsed from " + (fileName || "Imported_Document.pdf")]
  };

  LIC_PLANS.unshift(simulatedExtractedPlan);

  res.json({
    success: true,
    message: "Document parsed and indexed into Knowledge Base successfully.",
    extractedPlan: simulatedExtractedPlan
  });
});

// Global Express Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error("Unhandled Global Error:", err);
  res.status(err.status || 500).json({
    error: err.message || "Internal Server Error",
    path: req.path
  });
});

// Server Startup
async function startServer() {
  await assertDatabaseConnectionOnStartup();

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Enterprise Server running securely on http://0.0.0.0:${PORT}`);
  });

  const shutdown = async (signal: string) => {
    console.log(`Received ${signal}. Starting graceful shutdown...`);
    server.close(async () => {
      console.log("HTTP server closed to new requests.");
      await disconnectDatabase();
      console.log("Database connections drained and closed. Exiting process.");
      process.exit(0);
    });

    // Force exit if graceful shutdown takes longer than 10 seconds
    setTimeout(() => {
      console.error("Graceful shutdown timeout exceeded. Forcefully exiting.");
      process.exit(1);
    }, 10000).unref();
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  return server;
}

if (process.env.NODE_ENV !== "test") {
  startServer();
}

export { app, startServer };

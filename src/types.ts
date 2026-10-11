export interface Service {
  id: string;
  name: string;
  nameTa: string;
  category: string;
  categoryTa: string;
  price: number;
  time: string;
  timeTa: string;
  documents: string[];
  documentsTa: string[];
  description: string;
  descriptionTa: string;
  specs: string;
  specsTa: string;
}

export interface DocumentUpload {
  name: string;
  size: string;
  type: string;
  url?: string;
  uploadedAt: string;
}

export interface Booking {
  id: string;
  serviceId: string;
  serviceName: string;
  customerName: string;
  email: string;
  phone: string;
  date: string;
  timeSlot: string;
  status: "Pending" | "Documents Required" | "In Progress" | "Submitted" | "Completed" | "Cancelled" | "Received" | "Working";
  amount: number;
  customisedInstructions?: string;
  customInstructions?: string;
  documentsUploaded: DocumentUpload[];
  createdAt: string;
  invoiceNo?: string;
  adminMessage?: string;
  requiredAdditionalInfo?: string;
  cancelledByCustomer?: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface AIRecommendation {
  serviceId: string;
  matchPercentage: number;
  reason: string;
}

export type CategoryFilter = "All" | "Government Services" | "Photo Services" | "Insurance Services" | "Vestige & Business";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
  role?: "customer" | "admin";
}

export type OrderSource = "EMAIL" | "WEBSITE" | "WALK_IN";

export type OrderStatus = 
  | "ENQUIRY_RECEIVED" 
  | "FILES_VERIFIED" 
  | "WAITING_CONFIRMATION" 
  | "PRINTING" 
  | "READY_FOR_PICKUP" 
  | "DELIVERED" 
  | "ARCHIVED";

export interface OrderTimelineEntry {
  status: OrderStatus;
  label: string;
  timestamp: string;
  note?: string;
}

export interface OrderAttachment {
  id: string;
  name: string;
  size: string;
  type: string;
  url?: string;
  uploadedAt: string;
}

export interface Order {
  id: string;
  orderId: string; // NDP-YYYYMMDD-0001
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  source: OrderSource;
  status: OrderStatus;
  notes?: string;
  attachments: OrderAttachment[];
  timeline: OrderTimelineEntry[];
  createdAt: string;
  updatedAt: string;
}

export type EmailCategory = "UNCLASSIFIED" | "BUSINESS" | "CUSTOMER_ORDER" | "NEWSLETTER" | "SPAM" | "UNKNOWN";
export type EmailStatus = "UNREAD" | "READ" | "ARCHIVED";

export interface EmailAttachment {
  id: string;
  emailId: string;
  filename: string;
  mimeType: string;
  size?: number;
  storageUrl?: string;
  originalFileName?: string;
  createdAt: string;
}

export interface Email {
  id: string;
  gmailMessageId: string;
  gmailThreadId?: string;
  subject?: string;
  fromName?: string;
  fromEmail: string;
  toEmail?: string;
  cc?: string;
  bodyPlain?: string;
  bodyHtml?: string;
  receivedAt: string;
  category: EmailCategory;
  status: EmailStatus;
  hasAttachments: boolean;
  attachmentCount: number;
  isProcessed: boolean;

  // AI Classification & Manual Override metadata
  aiCategory?: EmailCategory;
  aiConfidence?: number;
  aiReason?: string;
  classifiedAt?: string;
  manualCategory?: EmailCategory;
  manualTimestamp?: string;

  createdAt: string;
  updatedAt: string;
  attachments?: EmailAttachment[];
}

export interface GmailSyncReport {
  newEmailsImported: number;
  duplicatesIgnored: number;
  attachmentsDownloaded: number;
  errors: string[];
  syncDurationMs: number;
  lastSyncTime: string;
}

export interface GmailConnectionStatus {
  connected: boolean;
  status?: "CONNECTED" | "DISCONNECTED" | "ERROR" | "NEEDS_REAUTH";
  connectedEmail?: string;
  mailboxEmail?: string | null;
  scopes?: string[];
  connectedAt?: string | null;
  disconnectedAt?: string | null;
  lastSyncTime?: string | null;
  lastSyncAt?: string | null;
  lastHistoryId?: string | null;
  lastErrorMessage?: string | null;
  totalImportedEmails: number;
}

export const COUNTRY_CODES = [
  { code: "+91", label: "IN (+91)" },
  { code: "+1", label: "US (+1)" },
  { code: "+44", label: "UK (+44)" },
  { code: "+61", label: "AU (+61)" },
  { code: "+65", label: "SG (+65)" },
  { code: "+972", label: "IL (+972)" },
  { code: "+971", label: "AE (+971)" },
  { code: "+966", label: "SA (+966)" },
  { code: "+60", label: "MY (+60)" },
  { code: "+94", label: "LK (+94)" },
  { code: "+49", label: "DE (+49)" },
  { code: "+33", label: "FR (+33)" },
];

export function splitPhone(phoneString: string) {
  if (!phoneString) return { code: "+91", number: "" };
  const trimmed = phoneString.trim();
  // Sort country codes descending by length so +1-876 is matched correctly vs +1 etc.
  const sortedCodes = [...COUNTRY_CODES].sort((a, b) => b.code.length - a.code.length);
  const matched = sortedCodes.find(cc => trimmed.startsWith(cc.code));
  if (matched) {
    const number = trimmed.slice(matched.code.length).trim();
    return { code: matched.code, number };
  }
  if (trimmed.startsWith("+")) {
    const spaceIndex = trimmed.indexOf(" ");
    if (spaceIndex !== -1) {
      return { code: trimmed.slice(0, spaceIndex), number: trimmed.slice(spaceIndex + 1).trim() };
    }
    // Check first few characters
    return { code: trimmed.slice(0, 4), number: trimmed.slice(4) };
  }
  return { code: "+91", number: trimmed };
}

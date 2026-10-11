export type EmailCategory = "UNCLASSIFIED" | "BUSINESS" | "CUSTOMER_ORDER" | "NEWSLETTER" | "SPAM" | "UNKNOWN";
export type EmailStatus = "UNREAD" | "READ" | "ARCHIVED";

export interface EmailAttachmentData {
  id: string;
  emailId: string;
  filename: string;
  mimeType: string;
  size?: number;
  storageUrl?: string;
  originalFileName?: string;
  createdAt: string;
}

export interface EmailData {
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
  attachments?: EmailAttachmentData[];
}

export interface ClassificationResult {
  category: EmailCategory;
  confidence: number;
  reason: string;
}

export interface BatchClassificationReport {
  totalUnclassified: number;
  processedCount: number;
  successCount: number;
  failedCount: number;
  results: Array<{
    emailId: string;
    subject?: string;
    fromEmail: string;
    aiCategory: EmailCategory;
    aiConfidence: number;
    aiReason: string;
  }>;
  hasMore: boolean;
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

export interface SyncOptions {
  maxResults?: number;
  fullSync?: boolean;
}

export type DraftOrderStatus = "PENDING_REVIEW" | "APPROVED" | "REJECTED";

export const SUPPORTED_SERVICES = [
  "Passport Photo",
  "Visa Photo",
  "Photo Printing",
  "Photo Lamination",
  "Photo Frame",
  "Photo Restoration",
  "Photo Scan",
  "Colour Print",
  "Black & White Print",
  "Document Print",
  "Xerox",
  "PAN Services",
  "Aadhaar Services",
  "LIC Services",
  "PolicyBazaar",
  "Other"
] as const;

export type SupportedService = typeof SUPPORTED_SERVICES[number];

export interface ExtractedOrderInfo {
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  requestedService?: string;
  requestedQuantity?: number;
  pickupDeliveryPreference?: string;
  preferredDate?: string;
  preferredTime?: string;
  attachmentCount?: number;
  specialInstructions?: string;
  customerQuestions?: string;
}

export interface ExtractionResult {
  extractedInfo: ExtractedOrderInfo;
  confidence: number;
  rawAiResponse: string;
  extractionTimestamp: string;
}

export interface DraftOrderData {
  id: string;
  emailId: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  requestedService?: string;
  requestedQuantity?: number;
  pickupDeliveryPreference?: string;
  preferredDate?: string;
  preferredTime?: string;
  attachmentCount: number;
  specialInstructions?: string;
  customerQuestions?: string;
  confidence: number;
  extractedJson?: any;
  rawAiResponse?: string;
  status: DraftOrderStatus;
  realOrderId?: string;
  extractionTimestamp: string;
  createdAt: string;
  updatedAt: string;

  // Joined Email info
  email?: EmailData;
}

export interface BatchExtractionReport {
  totalCustomerOrders: number;
  processedCount: number;
  successCount: number;
  failedCount: number;
  skippedCount: number;
  results: Array<{
    emailId: string;
    draftOrderId?: string;
    customerName?: string;
    requestedService?: string;
    confidence: number;
    status: string;
  }>;
}


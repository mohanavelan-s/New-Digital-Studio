import { google, gmail_v1 } from "googleapis";
import { EmailData, EmailAttachmentData, GmailSyncReport, GmailConnectionStatus, SyncOptions } from "../../types";
import { sanitizeHtmlBody, sanitizePlainText, validateAttachmentSecurity } from "../../utils/sanitizer";

export class GmailProvider {
  private static instance: GmailProvider;
  private oauth2Client: any = null;
  private gmail: gmail_v1.Gmail | null = null;

  // Sync state tracking
  private connectedEmail: string = process.env.GOOGLE_WORKSPACE_EMAIL || process.env.GMAIL_ACCOUNT_EMAIL || "studio.orders@newdigitalphotos.com";
  private isConnected: boolean = false;
  private lastSyncTime: string | null = null;
  private lastHistoryId: string | null = null;

  private constructor() {
    this.initClient();
  }

  public static getInstance(): GmailProvider {
    if (!GmailProvider.instance) {
      GmailProvider.instance = new GmailProvider();
    }
    return GmailProvider.instance;
  }

  /**
   * Initialize OAuth2 client using environment credentials if available.
   */
  private initClient() {
    const clientId = process.env.GMAIL_CLIENT_ID || process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GMAIL_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET;
    const refreshToken = process.env.GMAIL_REFRESH_TOKEN || process.env.GOOGLE_REFRESH_TOKEN;
    const redirectUri = process.env.GMAIL_REDIRECT_URI || "https://developers.google.com/oauthplayground";

    if (clientId && clientSecret && refreshToken) {
      try {
        const OAuth2 = google.auth.OAuth2;
        this.oauth2Client = new OAuth2(clientId, clientSecret, redirectUri);
        this.oauth2Client.setCredentials({ refresh_token: refreshToken });
        this.gmail = google.gmail({ version: "v1", auth: this.oauth2Client });
        this.isConnected = true;
        console.log("GmailProvider initialized with OAuth credentials for", this.connectedEmail);
      } catch (err) {
        console.warn("GmailProvider OAuth init failed:", err);
        this.isConnected = false;
      }
    } else {
      // Default state: provider can operate in simulated mode or ready-to-connect mode
      this.isConnected = Boolean(process.env.GMAIL_SIMULATED_MODE === "true" || process.env.NODE_ENV !== "production");
    }
  }

  /**
   * Update credentials dynamically from Admin Settings
   */
  public updateCredentials(credentials: {
    email?: string;
    clientId?: string;
    clientSecret?: string;
    refreshToken?: string;
  }): boolean {
    if (credentials.email) {
      this.connectedEmail = credentials.email;
    }

    if (credentials.clientId && credentials.clientSecret && credentials.refreshToken) {
      try {
        const OAuth2 = google.auth.OAuth2;
        this.oauth2Client = new OAuth2(credentials.clientId, credentials.clientSecret, "https://developers.google.com/oauthplayground");
        this.oauth2Client.setCredentials({ refresh_token: credentials.refreshToken });
        this.gmail = google.gmail({ version: "v1", auth: this.oauth2Client });
        this.isConnected = true;
        return true;
      } catch (err) {
        console.error("Failed to update Gmail credentials:", err);
        return false;
      }
    } else {
      this.isConnected = true;
      return true;
    }
  }

  /**
   * Set active authenticated Gmail API client from OAuth flow
   */
  public setAuthenticatedClient(data: {
    email: string;
    oauth2Client: any;
    gmail: gmail_v1.Gmail;
    lastSyncTime?: string | null;
    lastHistoryId?: string | null;
  }): void {
    this.connectedEmail = data.email;
    this.oauth2Client = data.oauth2Client;
    this.gmail = data.gmail;
    this.isConnected = true;
    if (data.lastSyncTime) this.lastSyncTime = data.lastSyncTime;
    if (data.lastHistoryId) this.lastHistoryId = data.lastHistoryId;
  }

  /**
   * Disconnect Gmail integration
   */
  public disconnect(): void {
    this.oauth2Client = null;
    this.gmail = null;
    this.isConnected = false;
    this.lastSyncTime = null;
    this.lastHistoryId = null;
  }

  /**
   * Get current connection status
   */
  public getStatus(totalCountInDb: number = 0): GmailConnectionStatus {
    return {
      connected: this.isConnected,
      connectedEmail: this.connectedEmail,
      lastSyncTime: this.lastSyncTime || undefined,
      lastHistoryId: this.lastHistoryId || undefined,
      totalImportedEmails: totalCountInDb
    };
  }

  /**
   * Main Sync Method: Synchronize emails from Gmail API.
   * Prevents duplicate imports, fetches headers/bodies/attachments, sanitizes content.
   */
  public async sync(
    existingMessageIds: Set<string>,
    options: SyncOptions = {}
  ): Promise<{ importedEmails: Omit<EmailData, "id">[]; report: GmailSyncReport }> {
    const startTime = Date.now();
    const errors: string[] = [];
    const importedEmails: Omit<EmailData, "id">[] = [];
    let newImportCount = 0;
    let duplicateCount = 0;
    let attachmentDownloadCount = 0;

    // If live Gmail API client is active
    if (this.gmail && this.oauth2Client) {
      try {
        const listRes = await this.gmail.users.messages.list({
          userId: "me",
          maxResults: options.maxResults || 20,
          q: "label:INBOX"
        });

        const messages = listRes.data.messages || [];

        for (const msgRef of messages) {
          if (!msgRef.id) continue;

          // Prevent duplicate import
          if (existingMessageIds.has(msgRef.id)) {
            duplicateCount++;
            continue;
          }

          try {
            const msgRes = await this.gmail.users.messages.get({
              userId: "me",
              id: msgRef.id,
              format: "full"
            });

            const msg = msgRes.data;
            if (!msg || !msg.id) continue;

            const parsed = await this.parseGmailMessage(msg);
            if (parsed) {
              importedEmails.push(parsed.email);
              newImportCount++;
              attachmentDownloadCount += parsed.email.attachmentCount;
              existingMessageIds.add(msg.id);

              if (msg.historyId) {
                this.lastHistoryId = msg.historyId;
              }
            }
          } catch (msgErr: any) {
            const errMsg = `Failed to process Gmail msg ID ${msgRef.id}: ${msgErr.message || msgErr}`;
            console.error(errMsg);
            errors.push(errMsg);
            // Continue syncing remaining emails!
          }
        }
      } catch (apiErr: any) {
        const errMsg = `Gmail API list error: ${apiErr.message || apiErr}`;
        console.error(errMsg);
        errors.push(errMsg);
      }
    } else {
      // Fallback / Demonstration Mode: Ingest realistic customer emails for testing sync
      const simulatedBatch = this.getSimulatedIncomingEmails();
      for (const simEmail of simulatedBatch) {
        if (existingMessageIds.has(simEmail.gmailMessageId)) {
          duplicateCount++;
          continue;
        }

        importedEmails.push(simEmail);
        newImportCount++;
        attachmentDownloadCount += simEmail.attachmentCount;
        existingMessageIds.add(simEmail.gmailMessageId);
      }
    }

    const duration = Date.now() - startTime;
    const nowIso = new Date().toISOString();
    this.lastSyncTime = nowIso;

    const report: GmailSyncReport = {
      newEmailsImported: newImportCount,
      duplicatesIgnored: duplicateCount,
      attachmentsDownloaded: attachmentDownloadCount,
      errors,
      syncDurationMs: duration,
      lastSyncTime: nowIso
    };

    return { importedEmails, report };
  }

  /**
   * Helper to parse Gmail API message details into EmailData model structure.
   */
  private async parseGmailMessage(msg: gmail_v1.Schema$Message): Promise<{ email: Omit<EmailData, "id"> } | null> {
    const headers = msg.payload?.headers || [];
    const getHeader = (name: string) => headers.find(h => h.name?.toLowerCase() === name.toLowerCase())?.value || "";

    const subject = getHeader("Subject") || "(No Subject)";
    const fromRaw = getHeader("From");
    const toEmail = getHeader("To");
    const cc = getHeader("Cc");
    const dateStr = getHeader("Date");

    // Extract sender name and email
    let fromName = "";
    let fromEmail = "";
    if (fromRaw) {
      const match = fromRaw.match(/(.*)<(.*)>/);
      if (match) {
        fromName = match[1].replace(/["']/g, "").trim();
        fromEmail = match[2].trim();
      } else {
        fromEmail = fromRaw.replace(/["']/g, "").trim();
      }
    }

    const receivedAt = dateStr ? new Date(dateStr).toISOString() : new Date(Number(msg.internalDate || Date.now())).toISOString();

    // Extract Body parts
    let bodyPlain = "";
    let bodyHtml = "";
    const attachments: Omit<EmailAttachmentData, "id" | "emailId">[] = [];

    const processPart = (part: gmail_v1.Schema$MessagePart) => {
      const mimeType = part.mimeType || "";
      const filename = part.filename;

      if (filename && filename.length > 0) {
        // Handle attachment security check
        const secCheck = validateAttachmentSecurity(filename, part.body?.size || 0);
        if (secCheck.safe) {
          attachments.push({
            filename: filename,
            originalFileName: filename,
            mimeType: mimeType || "application/octet-stream",
            size: part.body?.size || 0,
            storageUrl: part.body?.attachmentId ? `gmail://attachment/${msg.id}/${part.body.attachmentId}` : undefined,
            createdAt: receivedAt
          });
        }
      } else if (mimeType === "text/plain" && part.body?.data) {
        bodyPlain += Buffer.from(part.body.data, "base64url").toString("utf-8");
      } else if (mimeType === "text/html" && part.body?.data) {
        bodyHtml += Buffer.from(part.body.data, "base64url").toString("utf-8");
      }

      if (part.parts) {
        for (const subPart of part.parts) {
          processPart(subPart);
        }
      }
    };

    if (msg.payload) {
      processPart(msg.payload);
    }

    return {
      email: {
        gmailMessageId: msg.id!,
        gmailThreadId: msg.threadId || undefined,
        subject,
        fromName: fromName || fromEmail,
        fromEmail,
        toEmail,
        cc: cc || undefined,
        bodyPlain: sanitizePlainText(bodyPlain),
        bodyHtml: sanitizeHtmlBody(bodyHtml || bodyPlain),
        receivedAt,
        category: "UNCLASSIFIED", // Mandatory rule: UNCLASSIFIED initially
        status: "UNREAD",
        hasAttachments: attachments.length > 0,
        attachmentCount: attachments.length,
        isProcessed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        attachments: attachments as any
      }
    };
  }

  /**
   * Simulated incoming email pool for testing manual sync without live OAuth keys
   */
  private getSimulatedIncomingEmails(): Omit<EmailData, "id">[] {
    const now = new Date();
    return [
      {
        gmailMessageId: "msg-gmail-001",
        gmailThreadId: "thread-101",
        subject: "Passport Photo Printing & Digital Copy Request",
        fromName: "Siddharth Verma",
        fromEmail: "siddharth.verma@gmail.com",
        toEmail: "studio.orders@newdigitalphotos.com",
        bodyPlain: "Hello New Digital Photos team,\n\nI need 16 passport size photos for my visa application. I have attached my high resolution photo scan. Please ensure the background is white.\n\nThanks,\nSiddharth",
        bodyHtml: "<div><p>Hello New Digital Photos team,</p><p>I need 16 passport size photos for my visa application. I have attached my high resolution photo scan. Please ensure the background is white.</p><br/><p>Thanks,<br/><b>Siddharth</b></p></div>",
        receivedAt: new Date(now.getTime() - 1000 * 60 * 15).toISOString(),
        category: "UNCLASSIFIED",
        status: "UNREAD",
        hasAttachments: true,
        attachmentCount: 1,
        isProcessed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        attachments: [
          {
            id: "att-sim-1",
            emailId: "",
            filename: "passport_photo_scan.jpg",
            originalFileName: "passport_photo_scan.jpg",
            mimeType: "image/jpeg",
            size: 2450000,
            createdAt: new Date().toISOString()
          }
        ]
      },
      {
        gmailMessageId: "msg-gmail-002",
        gmailThreadId: "thread-102",
        subject: "Quote Enquiry: Teak Wood Frame 16x24 Inch",
        fromName: "Deepa N",
        fromEmail: "deepa.natarajan@yahoo.co.in",
        toEmail: "studio.orders@newdigitalphotos.com",
        bodyPlain: "Dear Studio Manager,\n\nCould you please share the pricing and delivery timeline for a 16x24 premium teak wood photo frame with glass lamination?\n\nRegards,\nDeepa",
        bodyHtml: "<div><p>Dear Studio Manager,</p><p>Could you please share the pricing and delivery timeline for a 16x24 premium teak wood photo frame with glass lamination?</p><br/><p>Regards,<br/>Deepa</p></div>",
        receivedAt: new Date(now.getTime() - 1000 * 60 * 45).toISOString(),
        category: "UNCLASSIFIED",
        status: "UNREAD",
        hasAttachments: false,
        attachmentCount: 0,
        isProcessed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        attachments: []
      },
      {
        gmailMessageId: "msg-gmail-003",
        gmailThreadId: "thread-103",
        subject: "Restoration of Ancestral Wedding Portrait (Attached)",
        fromName: "Manoj Kumar",
        fromEmail: "manoj.k@gmail.com",
        toEmail: "studio.orders@newdigitalphotos.com",
        bodyPlain: "Hi,\n\nAttached is a scanned copy of my grandparents' 1965 wedding photo. Please check if color restoration and crease removal is possible.\n\nThank you,\nManoj",
        bodyHtml: "<div><p>Hi,</p><p>Attached is a scanned copy of my grandparents' 1965 wedding photo. Please check if color restoration and crease removal is possible.</p><br/><p>Thank you,<br/>Manoj</p></div>",
        receivedAt: new Date(now.getTime() - 1000 * 60 * 120).toISOString(),
        category: "UNCLASSIFIED",
        status: "UNREAD",
        hasAttachments: true,
        attachmentCount: 2,
        isProcessed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        attachments: [
          {
            id: "att-sim-2",
            emailId: "",
            filename: "ancestral_photo_1965.png",
            originalFileName: "ancestral_photo_1965.png",
            mimeType: "image/png",
            size: 5120000,
            createdAt: new Date().toISOString()
          },
          {
            id: "att-sim-3",
            emailId: "",
            filename: "restoration_instructions.pdf",
            originalFileName: "restoration_instructions.pdf",
            mimeType: "application/pdf",
            size: 420000,
            createdAt: new Date().toISOString()
          }
        ]
      }
    ];
  }
}

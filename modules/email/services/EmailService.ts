import { PrismaClient } from "@prisma/client";
import { GmailProvider } from "../providers/gmail/GmailProvider";
import { EmailClassificationService } from "./EmailClassificationService";
import { OrderExtractionService } from "./OrderExtractionService";
import { 
  EmailData, 
  EmailAttachmentData, 
  GmailSyncReport, 
  GmailConnectionStatus, 
  EmailCategory, 
  BatchClassificationReport,
  DraftOrderData,
  DraftOrderStatus,
  ExtractedOrderInfo,
  BatchExtractionReport
} from "../types";
import {
  findGmailConnectionRecord,
  disconnectGmailIntegration,
  hydrateGmailProviderFromStorage
} from "./GmailOAuthService";

export class EmailService {
  private prisma: PrismaClient | null = null;
  private gmailProvider: GmailProvider;
  public classificationService: EmailClassificationService;
  public orderExtractionService: OrderExtractionService;
  
  // In-memory fallback dataset for seamless speed or if DB is offline
  private inMemoryEmails: EmailData[] = [];
  private inMemoryDraftOrders: DraftOrderData[] = [];

  constructor(prismaClient?: PrismaClient | null) {
    this.prisma = prismaClient || null;
    this.gmailProvider = GmailProvider.getInstance();
    this.classificationService = new EmailClassificationService();
    this.orderExtractionService = new OrderExtractionService();
    this.seedInitialInMemoryEmails();
    this.seedInitialDraftOrders();
  }

  private seedInitialInMemoryEmails() {
    const now = new Date();
    this.inMemoryEmails = [
      {
        id: "email-001",
        gmailMessageId: "msg-initial-101",
        gmailThreadId: "thread-init-1",
        subject: "Urgent Passport Photo Printing Request",
        fromName: "Siddharth Verma",
        fromEmail: "siddharth.verma@gmail.com",
        toEmail: "studio.orders@newdigitalphotos.com",
        bodyPlain: "Hello team, I need 16 passport size photos printed today. Please deliver to my address or keep ready for pickup by 4 PM. Phone: +91 98401 22334.",
        bodyHtml: "<div><p>Hello team, I need 16 passport size photos printed today. Please deliver to my address or keep ready for pickup by 4 PM. Phone: +91 98401 22334.</p></div>",
        receivedAt: new Date(now.getTime() - 1000 * 60 * 30).toISOString(),
        category: "CUSTOMER_ORDER",
        status: "UNREAD",
        hasAttachments: true,
        attachmentCount: 1,
        isProcessed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        attachments: [
          {
            id: "att-001",
            emailId: "email-001",
            filename: "passport_photo_scan.jpg",
            originalFileName: "passport_photo_scan.jpg",
            mimeType: "image/jpeg",
            size: 2450000,
            createdAt: new Date().toISOString()
          }
        ]
      },
      {
        id: "email-002",
        gmailMessageId: "msg-initial-102",
        gmailThreadId: "thread-init-2",
        subject: "Enquiry: Teak Wood Frame 16x24 Custom Order",
        fromName: "Deepa Natarajan",
        fromEmail: "deepa.natarajan@yahoo.co.in",
        toEmail: "studio.orders@newdigitalphotos.com",
        bodyPlain: "Dear Studio Manager, Please share pricing for 16x24 teak frame. Can you deliver to T. Nagar? My mobile is 98840 55123.",
        bodyHtml: "<div><p>Dear Studio Manager, Please share pricing for 16x24 teak frame. Can you deliver to T. Nagar? My mobile is 98840 55123.</p></div>",
        receivedAt: new Date(now.getTime() - 1000 * 60 * 90).toISOString(),
        category: "CUSTOMER_ORDER",
        status: "UNREAD",
        hasAttachments: false,
        attachmentCount: 0,
        isProcessed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        attachments: []
      },
      {
        id: "email-003",
        gmailMessageId: "msg-initial-103",
        gmailThreadId: "thread-init-3",
        subject: "Photo Restoration for Old Family Album Scan",
        fromName: "Ramesh Kumar",
        fromEmail: "ramesh.k@gmail.com",
        toEmail: "studio.orders@newdigitalphotos.com",
        bodyPlain: "Hi, please restore this old black and white photo. Want 2 copies printed in matte finish. How much will it cost?",
        bodyHtml: "<div><p>Hi, please restore this old black and white photo. Want 2 copies printed in matte finish. How much will it cost?</p></div>",
        receivedAt: new Date(now.getTime() - 1000 * 60 * 180).toISOString(),
        category: "CUSTOMER_ORDER",
        status: "UNREAD",
        hasAttachments: true,
        attachmentCount: 2,
        isProcessed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        attachments: [
          {
            id: "att-002",
            emailId: "email-003",
            filename: "ancestral_photo_damaged.jpg",
            originalFileName: "ancestral_photo_damaged.jpg",
            mimeType: "image/jpeg",
            size: 3100000,
            createdAt: new Date().toISOString()
          },
          {
            id: "att-003",
            emailId: "email-003",
            filename: "reference_notes.png",
            originalFileName: "reference_notes.png",
            mimeType: "image/png",
            size: 850000,
            createdAt: new Date().toISOString()
          }
        ]
      }
    ];
  }

  private seedInitialDraftOrders() {
    const email1 = this.inMemoryEmails[0];
    const email3 = this.inMemoryEmails[2];

    this.inMemoryDraftOrders = [
      {
        id: "draft-001",
        emailId: email1.id,
        customerName: "Siddharth Verma",
        customerPhone: "+91 98401 22334",
        customerEmail: "siddharth.verma@gmail.com",
        requestedService: "Passport Photo",
        requestedQuantity: 16,
        pickupDeliveryPreference: "Pickup at studio",
        preferredDate: "Today (By 4 PM)",
        preferredTime: "4:00 PM",
        attachmentCount: 1,
        specialInstructions: "16 passport size photos printed today in high resolution.",
        customerQuestions: "Can you keep it ready for pickup by 4 PM?",
        confidence: 0.92,
        status: "PENDING_REVIEW",
        extractedJson: {
          customerName: "Siddharth Verma",
          customerPhone: "+91 98401 22334",
          requestedService: "Passport Photo",
          requestedQuantity: 16
        },
        rawAiResponse: JSON.stringify({ confidence: 0.92, service: "Passport Photo" }),
        extractionTimestamp: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        email: email1
      },
      {
        id: "draft-002",
        emailId: email3.id,
        customerName: "Ramesh Kumar",
        customerPhone: "",
        customerEmail: "ramesh.k@gmail.com",
        requestedService: "Photo Restoration",
        requestedQuantity: 2,
        pickupDeliveryPreference: "Not Specified",
        preferredDate: "Not Specified",
        preferredTime: "Not Specified",
        attachmentCount: 2,
        specialInstructions: "Restore old black & white photo. 2 matte finish prints.",
        customerQuestions: "How much will it cost for photo restoration and 2 prints?",
        confidence: 0.64, // LOW CONFIDENCE (< 70%) to demonstrate required manual review highlighting!
        status: "PENDING_REVIEW",
        extractedJson: {
          customerName: "Ramesh Kumar",
          requestedService: "Photo Restoration",
          requestedQuantity: 2
        },
        rawAiResponse: JSON.stringify({ confidence: 0.64, service: "Photo Restoration" }),
        extractionTimestamp: new Date(Date.now() - 3600000).toISOString(),
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        updatedAt: new Date(Date.now() - 3600000).toISOString(),
        email: email3
      }
    ];
  }

  /**
   * Get paginated emails with filters and search
   */
  public async getEmails(options: {
    page?: number;
    limit?: number;
    status?: string;
    category?: string;
    tab?: string;
    q?: string;
  }) {
    const page = Math.max(1, options.page || 1);
    const limit = Math.min(100, Math.max(1, options.limit || 20));
    const skip = (page - 1) * limit;

    let dbEmails: EmailData[] = [];
    let total = 0;

    if (this.prisma) {
      try {
        const where: any = {};

        // Tab or status filter
        if (options.status && options.status !== "ALL") {
          where.status = options.status;
        } else if (options.tab) {
          if (options.tab === "UNREAD") where.status = "UNREAD";
          else if (options.tab === "READ") where.status = "READ";
          else if (options.tab === "ARCHIVED") where.status = "ARCHIVED";
          else if (options.tab === "BUSINESS") where.category = "BUSINESS";
        }

        if (options.category && options.category !== "ALL") {
          where.category = options.category;
        }

        // Search across sender, subject, email address, threadId, messageId
        if (options.q && options.q.trim()) {
          const term = options.q.trim();
          where.OR = [
            { subject: { contains: term, mode: "insensitive" } },
            { fromName: { contains: term, mode: "insensitive" } },
            { fromEmail: { contains: term, mode: "insensitive" } },
            { gmailMessageId: { contains: term, mode: "insensitive" } },
            { gmailThreadId: { contains: term, mode: "insensitive" } }
          ];
        }

        const [items, count] = await Promise.all([
          this.prisma.email.findMany({
            where,
            orderBy: { receivedAt: "desc" },
            skip,
            take: limit,
            include: { attachments: true }
          }),
          this.prisma.email.count({ where })
        ]);

        if (count > 0 || !options.q) {
          dbEmails = items as any;
          total = count;
        }
      } catch (err) {
        console.warn("Prisma getEmails fallback to memory:", err);
      }
    }

    // Combine or fallback to memory
    if (dbEmails.length === 0) {
      let filtered = [...this.inMemoryEmails];

      if (options.status && options.status !== "ALL") {
        filtered = filtered.filter(e => e.status === options.status);
      } else if (options.tab) {
        if (options.tab === "UNREAD") filtered = filtered.filter(e => e.status === "UNREAD");
        else if (options.tab === "READ") filtered = filtered.filter(e => e.status === "READ");
        else if (options.tab === "ARCHIVED") filtered = filtered.filter(e => e.status === "ARCHIVED");
        else if (options.tab === "BUSINESS") filtered = filtered.filter(e => e.category === "BUSINESS");
      }

      if (options.category && options.category !== "ALL") {
        filtered = filtered.filter(e => e.category === options.category);
      }

      if (options.q && options.q.trim()) {
        const term = options.q.trim().toLowerCase();
        filtered = filtered.filter(e =>
          (e.subject && e.subject.toLowerCase().includes(term)) ||
          (e.fromName && e.fromName.toLowerCase().includes(term)) ||
          (e.fromEmail && e.fromEmail.toLowerCase().includes(term)) ||
          (e.gmailMessageId && e.gmailMessageId.toLowerCase().includes(term)) ||
          (e.gmailThreadId && e.gmailThreadId.toLowerCase().includes(term))
        );
      }

      filtered.sort((a, b) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime());
      total = filtered.length;
      dbEmails = filtered.slice(skip, skip + limit);
    }

    return {
      emails: dbEmails,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1
      }
    };
  }

  /**
   * Get single email by ID
   */
  public async getEmailById(id: string): Promise<EmailData | null> {
    if (this.prisma) {
      try {
        const found = await this.prisma.email.findUnique({
          where: { id },
          include: { attachments: true }
        });
        if (found) return found as any;
      } catch (e) {}
    }

    return this.inMemoryEmails.find(e => e.id === id || e.gmailMessageId === id) || null;
  }

  /**
   * Mark email as READ / UNREAD
   */
  public async updateReadStatus(id: string, read: boolean = true) {
    const status = read ? "READ" : "UNREAD";

    if (this.prisma) {
      try {
        const updated = await this.prisma.email.update({
          where: { id },
          data: { status: status as any },
          include: { attachments: true }
        });
        return updated;
      } catch (e) {}
    }

    const mem = this.inMemoryEmails.find(e => e.id === id);
    if (mem) {
      mem.status = status as any;
      mem.updatedAt = new Date().toISOString();
      return mem;
    }
    return null;
  }

  /**
   * Archive email
   */
  public async archiveEmail(id: string) {
    if (this.prisma) {
      try {
        const updated = await this.prisma.email.update({
          where: { id },
          data: { status: "ARCHIVED" },
          include: { attachments: true }
        });
        return updated;
      } catch (e) {}
    }

    const mem = this.inMemoryEmails.find(e => e.id === id);
    if (mem) {
      mem.status = "ARCHIVED";
      mem.updatedAt = new Date().toISOString();
      return mem;
    }
    return null;
  }

  /**
   * Classify a single email by ID
   */
  public async classifySingleEmail(id: string): Promise<EmailData | null> {
    const email = await this.getEmailById(id);
    if (!email) return null;

    const result = await this.classificationService.classifyEmail(email);
    const nowIso = new Date().toISOString();

    if (this.prisma) {
      try {
        const updated = await this.prisma.email.update({
          where: { id: email.id },
          data: {
            aiCategory: result.category as any,
            aiConfidence: result.confidence,
            aiReason: result.reason,
            classifiedAt: new Date(nowIso),
            // Update current category if not manually overridden
            ...(email.manualCategory ? {} : { category: result.category as any })
          },
          include: { attachments: true }
        });
        return updated as any;
      } catch (e) {
        console.warn("Failed updating Prisma email classification:", e);
      }
    }

    const mem = this.inMemoryEmails.find(e => e.id === email.id);
    if (mem) {
      mem.aiCategory = result.category;
      mem.aiConfidence = result.confidence;
      mem.aiReason = result.reason;
      mem.classifiedAt = nowIso;
      if (!mem.manualCategory) {
        mem.category = result.category;
      }
      mem.updatedAt = nowIso;
      return mem;
    }

    return null;
  }

  /**
   * Batch classify emails whose category is UNCLASSIFIED
   */
  public async classifyUnclassifiedBatch(batchSize: number = 20): Promise<BatchClassificationReport> {
    let unclassifiedEmails: EmailData[] = [];

    if (this.prisma) {
      try {
        const found = await this.prisma.email.findMany({
          where: { category: "UNCLASSIFIED" },
          take: batchSize,
          include: { attachments: true }
        });
        unclassifiedEmails = found as any;
      } catch (e) {
        console.warn("Prisma error querying unclassified emails, fallback to memory:", e);
      }
    }

    if (unclassifiedEmails.length === 0) {
      unclassifiedEmails = this.inMemoryEmails.filter(e => e.category === "UNCLASSIFIED").slice(0, batchSize);
    }

    const totalUnclassified = unclassifiedEmails.length;
    let successCount = 0;
    let failedCount = 0;
    const results: BatchClassificationReport["results"] = [];

    for (const email of unclassifiedEmails) {
      try {
        const result = await this.classificationService.classifyEmail(email);
        const nowIso = new Date().toISOString();

        if (this.prisma) {
          try {
            await this.prisma.email.update({
              where: { id: email.id },
              data: {
                aiCategory: result.category as any,
                aiConfidence: result.confidence,
                aiReason: result.reason,
                classifiedAt: new Date(nowIso),
                category: result.category as any
              }
            });
          } catch (dbErr) {
            console.warn("Prisma classification update error:", dbErr);
          }
        }

        const mem = this.inMemoryEmails.find(e => e.id === email.id);
        if (mem) {
          mem.aiCategory = result.category;
          mem.aiConfidence = result.confidence;
          mem.aiReason = result.reason;
          mem.classifiedAt = nowIso;
          mem.category = result.category;
          mem.updatedAt = nowIso;
        }

        successCount++;
        results.push({
          emailId: email.id,
          subject: email.subject,
          fromEmail: email.fromEmail,
          aiCategory: result.category,
          aiConfidence: result.confidence,
          aiReason: result.reason
        });
      } catch (err) {
        failedCount++;
      }
    }

    return {
      totalUnclassified,
      processedCount: unclassifiedEmails.length,
      successCount,
      failedCount,
      results,
      hasMore: unclassifiedEmails.length === batchSize
    };
  }

  /**
   * Manual Category Override by Admin
   */
  public async overrideCategory(id: string, manualCategory: EmailCategory): Promise<EmailData | null> {
    const email = await this.getEmailById(id);
    if (!email) return null;

    const nowIso = new Date().toISOString();

    if (this.prisma) {
      try {
        const updated = await this.prisma.email.update({
          where: { id: email.id },
          data: {
            manualCategory: manualCategory as any,
            manualTimestamp: new Date(nowIso),
            category: manualCategory as any
          },
          include: { attachments: true }
        });
        return updated as any;
      } catch (e) {
        console.warn("Prisma override category error:", e);
      }
    }

    const mem = this.inMemoryEmails.find(e => e.id === email.id);
    if (mem) {
      mem.manualCategory = manualCategory;
      mem.manualTimestamp = nowIso;
      mem.category = manualCategory;
      mem.updatedAt = nowIso;
      return mem;
    }

    return null;
  }

  /**
   * Get category breakdown counts
   */
  public async getCategories() {
    const categories = ["UNCLASSIFIED", "BUSINESS", "CUSTOMER_ORDER", "NEWSLETTER", "SPAM", "UNKNOWN"];
    const counts: Record<string, number> = {};

    for (const cat of categories) {
      if (this.prisma) {
        try {
          const count = await this.prisma.email.count({ where: { category: cat as any } });
          counts[cat] = count;
        } catch (e) {
          counts[cat] = this.inMemoryEmails.filter(e => e.category === cat).length;
        }
      } else {
        counts[cat] = this.inMemoryEmails.filter(e => e.category === cat).length;
      }
    }

    return counts;
  }

  /**
   * Get inbox statistics
   */
  public async getStats() {
    let unread = 0;
    let read = 0;
    let archived = 0;
    let business = 0;
    let total = 0;

    if (this.prisma) {
      try {
        [unread, read, archived, business, total] = await Promise.all([
          this.prisma.email.count({ where: { status: "UNREAD" } }),
          this.prisma.email.count({ where: { status: "READ" } }),
          this.prisma.email.count({ where: { status: "ARCHIVED" } }),
          this.prisma.email.count({ where: { category: "BUSINESS" } }),
          this.prisma.email.count()
        ]);
      } catch (e) {
        unread = this.inMemoryEmails.filter(e => e.status === "UNREAD").length;
        read = this.inMemoryEmails.filter(e => e.status === "READ").length;
        archived = this.inMemoryEmails.filter(e => e.status === "ARCHIVED").length;
        business = this.inMemoryEmails.filter(e => e.category === "BUSINESS").length;
        total = this.inMemoryEmails.length;
      }
    } else {
      unread = this.inMemoryEmails.filter(e => e.status === "UNREAD").length;
      read = this.inMemoryEmails.filter(e => e.status === "READ").length;
      archived = this.inMemoryEmails.filter(e => e.status === "ARCHIVED").length;
      business = this.inMemoryEmails.filter(e => e.category === "BUSINESS").length;
      total = this.inMemoryEmails.length;
    }

    return { unread, read, archived, business, total };
  }

  /**
   * Integration Status (sanitized: never leaks secrets or raw refresh tokens)
   */
  public async getIntegrationStatus(): Promise<GmailConnectionStatus> {
    let totalImportedEmails = 0;
    if (process.env.DATABASE_URL && this.prisma) {
      try {
        totalImportedEmails = await this.prisma.email.count();
      } catch (e) {
        totalImportedEmails = this.inMemoryEmails.length;
      }
    } else {
      totalImportedEmails = this.inMemoryEmails.length;
    }

    const conn = await findGmailConnectionRecord();
    const providerStatus = this.gmailProvider.getStatus(totalImportedEmails);

    if (!conn) {
      return {
        connected: providerStatus.connected,
        status: providerStatus.connected ? "CONNECTED" : "DISCONNECTED",
        connectedEmail: providerStatus.connectedEmail,
        mailboxEmail: providerStatus.connectedEmail || null,
        scopes: [],
        connectedAt: null,
        disconnectedAt: null,
        lastSyncTime: providerStatus.lastSyncTime || null,
        lastSyncAt: providerStatus.lastSyncTime || null,
        lastHistoryId: providerStatus.lastHistoryId || null,
        lastErrorMessage: null,
        totalImportedEmails,
      };
    }

    return {
      connected: conn.status === "CONNECTED",
      status: conn.status,
      connectedEmail: conn.mailboxEmail,
      mailboxEmail: conn.mailboxEmail,
      scopes: conn.scopes,
      connectedAt: conn.connectedAt,
      disconnectedAt: conn.disconnectedAt,
      lastSyncTime: conn.lastSyncAt,
      lastSyncAt: conn.lastSyncAt,
      lastHistoryId: conn.lastHistoryId,
      lastErrorMessage: conn.lastErrorMessage,
      totalImportedEmails,
    };
  }

  /**
   * Connect Gmail OAuth Credentials (backward-compatibility)
   */
  public async connectGmail(credentials: { email?: string; clientId?: string; clientSecret?: string; refreshToken?: string }) {
    const success = this.gmailProvider.updateCredentials(credentials);
    return { success, status: await this.getIntegrationStatus() };
  }

  /**
   * Disconnect Gmail and revoke stored credentials
   */
  public async disconnectGmail(adminUserId?: string) {
    await disconnectGmailIntegration();
    this.gmailProvider.disconnect();
    return { success: true, status: await this.getIntegrationStatus() };
  }

  /**
   * Trigger Sync Now: deduplicates, saves, auto-classifies, and extracts draft orders
   */
  public async triggerSync(): Promise<GmailSyncReport> {
    // 1. Ensure provider is hydrated from encrypted storage if available
    await hydrateGmailProviderFromStorage();

    // 2. Gather existing message IDs to prevent duplicates
    const existingMessageIds = new Set<string>();

    if (this.prisma) {
      try {
        const existingList = await this.prisma.email.findMany({
          select: { gmailMessageId: true }
        });
        existingList.forEach(e => existingMessageIds.add(e.gmailMessageId));
      } catch (e) {}
    }

    this.inMemoryEmails.forEach(e => existingMessageIds.add(e.gmailMessageId));

    // 3. Perform sync via GmailProvider
    const { importedEmails, report } = await this.gmailProvider.sync(existingMessageIds);

    // 4. Save newly imported emails, classify them, and extract draft orders
    for (const rawItem of importedEmails) {
      const attachments = rawItem.attachments || [];
      const cleanRaw = { ...rawItem };
      delete (cleanRaw as any).attachments;

      let savedEmail: EmailData;

      if (this.prisma) {
        try {
          const created = await this.prisma.email.create({
            data: {
              ...cleanRaw as any,
              attachments: {
                create: attachments.map(att => ({
                  filename: att.filename,
                  mimeType: att.mimeType,
                  size: att.size || 0,
                  storageUrl: att.storageUrl,
                  originalFileName: att.originalFileName || att.filename
                }))
              }
            },
            include: { attachments: true }
          });
          savedEmail = created as any;
          this.inMemoryEmails.unshift(savedEmail);
        } catch (dbErr) {
          const memId = "email-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6);
          savedEmail = {
            ...rawItem,
            id: memId,
            attachments: attachments.map((a, i) => ({
              ...a,
              id: `att-${memId}-${i}`,
              emailId: memId
            }))
          };
          this.inMemoryEmails.unshift(savedEmail);
        }
      } else {
        const memId = "email-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6);
        savedEmail = {
          ...rawItem,
          id: memId,
          attachments: attachments.map((a, i) => ({
            ...a,
            id: `att-${memId}-${i}`,
            emailId: memId
          }))
        };
        this.inMemoryEmails.unshift(savedEmail);
      }

      // 5. Automatic AI Classification
      try {
        const classification = await this.classificationService.classifyEmail(savedEmail);
        if (classification && classification.category) {
          savedEmail.category = classification.category;
          savedEmail.aiCategory = classification.category;
          savedEmail.aiConfidence = classification.confidence;
          savedEmail.aiReason = classification.reason;
          savedEmail.classifiedAt = new Date().toISOString();

          if (this.prisma) {
            try {
              await this.prisma.email.update({
                where: { id: savedEmail.id },
                data: {
                  category: classification.category as any,
                  aiCategory: classification.category as any,
                  aiConfidence: classification.confidence,
                  aiReason: classification.reason,
                  classifiedAt: new Date()
                }
              });
            } catch (e) {}
          }
        }
      } catch (classErr) {
        console.warn(`Auto-classification failed for email ${savedEmail.id}:`, classErr);
      }

      // 6. Automatic Draft Order extraction for customer orders
      if (savedEmail.category === "CUSTOMER_ORDER") {
        try {
          await this.extractOrderForEmail(savedEmail.id);
        } catch (extractErr) {
          console.warn(`Draft order extraction failed for email ${savedEmail.id}:`, extractErr);
        }
      }
    }

    // 7. Update lastSyncAt and lastHistoryId on GmailConnection record
    const providerStatus = this.gmailProvider.getStatus();
    const conn = await findGmailConnectionRecord();
    if (conn) {
      if (this.prisma && process.env.DATABASE_URL) {
        try {
          await this.prisma.gmailConnection.update({
            where: { id: conn.id },
            data: {
              lastSyncAt: new Date(),
              lastHistoryId: providerStatus.lastHistoryId || conn.lastHistoryId,
            },
          });
        } catch (e) {}
      }
      conn.lastSyncAt = new Date().toISOString();
      if (providerStatus.lastHistoryId) conn.lastHistoryId = providerStatus.lastHistoryId;
    }

    return report;
  }

  // ==========================================
  // DRAFT ORDER MANAGEMENT METHODS
  // ==========================================

  /**
   * Extract customer & order information from an email and create/update a DraftOrder.
   * Runs ONLY when Email Category == CUSTOMER_ORDER.
   */
  public async extractOrderForEmail(emailId: string): Promise<DraftOrderData> {
    const email = await this.getEmailById(emailId);
    if (!email) {
      throw new Error(`Email with ID '${emailId}' not found.`);
    }

    if (email.category !== "CUSTOMER_ORDER") {
      throw new Error(`Order extraction is allowed ONLY for emails categorized as 'CUSTOMER_ORDER'. Current category: '${email.category}'.`);
    }

    // Call OrderExtractionService
    const result = await this.orderExtractionService.extractOrderInfo(email);
    const info = result.extractedInfo;
    const nowIso = new Date().toISOString();

    if (this.prisma) {
      try {
        const draft = await this.prisma.draftOrder.upsert({
          where: { emailId: email.id },
          create: {
            emailId: email.id,
            customerName: info.customerName,
            customerPhone: info.customerPhone,
            customerEmail: info.customerEmail,
            requestedService: info.requestedService,
            requestedQuantity: info.requestedQuantity,
            pickupDeliveryPreference: info.pickupDeliveryPreference,
            preferredDate: info.preferredDate,
            preferredTime: info.preferredTime,
            attachmentCount: info.attachmentCount || 0,
            specialInstructions: info.specialInstructions,
            customerQuestions: info.customerQuestions,
            confidence: result.confidence,
            extractedJson: info as any,
            rawAiResponse: result.rawAiResponse,
            status: "PENDING_REVIEW",
            extractionTimestamp: new Date(result.extractionTimestamp)
          },
          update: {
            customerName: info.customerName,
            customerPhone: info.customerPhone,
            customerEmail: info.customerEmail,
            requestedService: info.requestedService,
            requestedQuantity: info.requestedQuantity,
            pickupDeliveryPreference: info.pickupDeliveryPreference,
            preferredDate: info.preferredDate,
            preferredTime: info.preferredTime,
            attachmentCount: info.attachmentCount || 0,
            specialInstructions: info.specialInstructions,
            customerQuestions: info.customerQuestions,
            confidence: result.confidence,
            extractedJson: info as any,
            rawAiResponse: result.rawAiResponse,
            status: "PENDING_REVIEW",
            extractionTimestamp: new Date(result.extractionTimestamp)
          },
          include: {
            email: {
              include: { attachments: true }
            }
          }
        });

        const formattedDraft = {
          ...draft,
          extractionTimestamp: draft.extractionTimestamp.toISOString(),
          createdAt: draft.createdAt.toISOString(),
          updatedAt: draft.updatedAt.toISOString(),
          email: draft.email as any
        };

        // Update in-memory copy
        const idx = this.inMemoryDraftOrders.findIndex(d => d.emailId === email.id);
        if (idx !== -1) {
          this.inMemoryDraftOrders[idx] = formattedDraft as any;
        } else {
          this.inMemoryDraftOrders.unshift(formattedDraft as any);
        }

        return formattedDraft as any;
      } catch (dbErr) {
        console.warn("Prisma draftOrder upsert error, saving to memory:", dbErr);
      }
    }

    // In-memory fallback
    const draftId = "draft-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6);
    const draftObj: DraftOrderData = {
      id: draftId,
      emailId: email.id,
      customerName: info.customerName,
      customerPhone: info.customerPhone,
      customerEmail: info.customerEmail,
      requestedService: info.requestedService,
      requestedQuantity: info.requestedQuantity,
      pickupDeliveryPreference: info.pickupDeliveryPreference,
      preferredDate: info.preferredDate,
      preferredTime: info.preferredTime,
      attachmentCount: info.attachmentCount || 0,
      specialInstructions: info.specialInstructions,
      customerQuestions: info.customerQuestions,
      confidence: result.confidence,
      extractedJson: info,
      rawAiResponse: result.rawAiResponse,
      status: "PENDING_REVIEW",
      extractionTimestamp: result.extractionTimestamp,
      createdAt: nowIso,
      updatedAt: nowIso,
      email
    };

    const existingIdx = this.inMemoryDraftOrders.findIndex(d => d.emailId === email.id);
    if (existingIdx !== -1) {
      this.inMemoryDraftOrders[existingIdx] = draftObj;
    } else {
      this.inMemoryDraftOrders.unshift(draftObj);
    }

    return draftObj;
  }

  /**
   * Get all Draft Orders with optional filtering by status, low confidence threshold, search query
   */
  public async getDraftOrders(options: {
    status?: string;
    maxConfidence?: number;
    minConfidence?: number;
    q?: string;
  } = {}) {
    let list: DraftOrderData[] = [];

    if (this.prisma) {
      try {
        const where: any = {};
        if (options.status && options.status !== "ALL") {
          where.status = options.status;
        }

        const dbDrafts = await this.prisma.draftOrder.findMany({
          where,
          include: {
            email: {
              include: { attachments: true }
            }
          },
          orderBy: { extractionTimestamp: "desc" }
        });

        list = dbDrafts.map(d => ({
          ...d,
          extractionTimestamp: d.extractionTimestamp.toISOString(),
          createdAt: d.createdAt.toISOString(),
          updatedAt: d.updatedAt.toISOString(),
          email: d.email as any
        }));
      } catch (e) {
        console.warn("Prisma getDraftOrders error, using in-memory store:", e);
      }
    }

    if (list.length === 0) {
      list = [...this.inMemoryDraftOrders];
    } else {
      // Merge in-memory drafts that may not be in DB
      const dbIds = new Set(list.map(d => d.id));
      for (const memDraft of this.inMemoryDraftOrders) {
        if (!dbIds.has(memDraft.id)) {
          list.push(memDraft);
        }
      }
    }

    // Apply Filters
    if (options.status && options.status !== "ALL") {
      list = list.filter(d => d.status === options.status);
    }

    if (typeof options.maxConfidence === "number") {
      list = list.filter(d => d.confidence <= options.maxConfidence!);
    }

    if (typeof options.minConfidence === "number") {
      list = list.filter(d => d.confidence >= options.minConfidence!);
    }

    if (options.q && options.q.trim()) {
      const term = options.q.trim().toLowerCase();
      list = list.filter(d => 
        (d.customerName && d.customerName.toLowerCase().includes(term)) ||
        (d.customerEmail && d.customerEmail.toLowerCase().includes(term)) ||
        (d.customerPhone && d.customerPhone.toLowerCase().includes(term)) ||
        (d.requestedService && d.requestedService.toLowerCase().includes(term)) ||
        (d.specialInstructions && d.specialInstructions.toLowerCase().includes(term))
      );
    }

    list.sort((a, b) => new Date(b.extractionTimestamp).getTime() - new Date(a.extractionTimestamp).getTime());
    return list;
  }

  /**
   * Get single Draft Order by ID
   */
  public async getDraftOrderById(id: string): Promise<DraftOrderData | null> {
    if (this.prisma) {
      try {
        const found = await this.prisma.draftOrder.findUnique({
          where: { id },
          include: {
            email: {
              include: { attachments: true }
            }
          }
        });

        if (found) {
          return {
            ...found,
            extractionTimestamp: found.extractionTimestamp.toISOString(),
            createdAt: found.createdAt.toISOString(),
            updatedAt: found.updatedAt.toISOString(),
            email: found.email as any
          };
        }
      } catch (e) {
        console.warn("Prisma getDraftOrderById error:", e);
      }
    }

    return this.inMemoryDraftOrders.find(d => d.id === id) || null;
  }

  /**
   * Edit extracted fields in a Draft Order before approval
   */
  public async updateDraftOrder(id: string, updateData: Partial<ExtractedOrderInfo> & { status?: DraftOrderStatus }): Promise<DraftOrderData | null> {
    const nowIso = new Date().toISOString();

    if (this.prisma) {
      try {
        const updated = await this.prisma.draftOrder.update({
          where: { id },
          data: {
            ...updateData as any,
            updatedAt: new Date(nowIso)
          },
          include: {
            email: {
              include: { attachments: true }
            }
          }
        });

        const formatted = {
          ...updated,
          extractionTimestamp: updated.extractionTimestamp.toISOString(),
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
          email: updated.email as any
        };

        const idx = this.inMemoryDraftOrders.findIndex(d => d.id === id);
        if (idx !== -1) {
          this.inMemoryDraftOrders[idx] = formatted as any;
        }

        return formatted as any;
      } catch (e) {
        console.warn("Prisma updateDraftOrder error:", e);
      }
    }

    const mem = this.inMemoryDraftOrders.find(d => d.id === id);
    if (mem) {
      Object.assign(mem, updateData, { updatedAt: nowIso });
      return mem;
    }

    return null;
  }

  /**
   * Reject a Draft Order
   */
  public async rejectDraftOrder(id: string): Promise<DraftOrderData | null> {
    return this.updateDraftOrder(id, { status: "REJECTED" });
  }

  /**
   * Convert a Draft Order into a Real Order in the Order module.
   * Never duplicates attachments; links existing EmailAttachment records.
   */
  public async approveAndConvertToOrder(
    id: string, 
    edits?: Partial<ExtractedOrderInfo>,
    createRealOrderHandler?: (orderData: any) => Promise<any>
  ): Promise<{ draftOrder: DraftOrderData; realOrder: any }> {
    let draft = await this.getDraftOrderById(id);
    if (!draft) {
      throw new Error(`Draft Order with ID '${id}' not found.`);
    }

    // Apply any final edits first if supplied
    if (edits && Object.keys(edits).length > 0) {
      const updated = await this.updateDraftOrder(id, edits);
      if (updated) draft = updated;
    }

    // Ensure email attachments are linked without duplicating
    const emailAttachments = draft.email?.attachments || [];
    const formattedAttachments = emailAttachments.map(att => ({
      id: att.id,
      name: att.filename || att.originalFileName || "attachment.jpg",
      size: att.size ? `${(att.size / (1024 * 1024)).toFixed(1)} MB` : "1.2 MB",
      type: att.mimeType.includes("image") ? "IMAGE" : att.mimeType.includes("pdf") ? "PDF" : "FILE",
      url: att.storageUrl || "",
      uploadedAt: att.createdAt || new Date().toISOString()
    }));

    // Build notes string from extracted details
    const notesSummary = `[Converted from Gmail Draft Order] Service: ${draft.requestedService || "General"} (Qty: ${draft.requestedQuantity || 1}) | Pref: ${draft.pickupDeliveryPreference || "None"} | Date: ${draft.preferredDate || "Not Specified"} | Time: ${draft.preferredTime || "Not Specified"}${draft.specialInstructions ? ` | Notes: ${draft.specialInstructions}` : ""}${draft.customerQuestions ? ` | Questions: ${draft.customerQuestions}` : ""}`;

    const newOrderPayload = {
      customerName: draft.customerName || draft.email?.fromName || "Email Customer",
      customerEmail: draft.customerEmail || draft.email?.fromEmail || "",
      customerPhone: draft.customerPhone || "",
      source: "EMAIL",
      status: "ENQUIRY_RECEIVED",
      notes: notesSummary,
      attachments: formattedAttachments
    };

    let createdRealOrder: any = null;

    if (createRealOrderHandler) {
      createdRealOrder = await createRealOrderHandler(newOrderPayload);
    } else {
      // Create via Prisma or fallback
      if (this.prisma) {
        try {
          const count = await this.prisma.order.count();
          const now = new Date();
          const yyyy = now.getFullYear();
          const mm = String(now.getMonth() + 1).padStart(2, "0");
          const dd = String(now.getDate()).padStart(2, "0");
          const seq = String(count + 1).padStart(4, "0");
          const orderId = `NDP-${yyyy}${mm}${dd}-${seq}`;

          createdRealOrder = await this.prisma.order.create({
            data: {
              orderId,
              customerName: newOrderPayload.customerName,
              customerEmail: newOrderPayload.customerEmail,
              customerPhone: newOrderPayload.customerPhone,
              source: "EMAIL",
              status: "ENQUIRY_RECEIVED",
              notes: newOrderPayload.notes,
              attachments: newOrderPayload.attachments as any,
              timeline: [
                {
                  status: "ENQUIRY_RECEIVED",
                  label: "Created",
                  timestamp: now.toISOString(),
                  note: `Converted from Email Draft Order (${draft.id})`
                }
              ] as any
            }
          });
        } catch (dbErr) {
          console.warn("Prisma order creation error during approval:", dbErr);
        }
      }

      if (!createdRealOrder) {
        // Fallback in-memory order structure
        const now = new Date();
        const orderId = `NDP-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${Math.floor(1000 + Math.random() * 9000)}`;
        createdRealOrder = {
          id: "ord-" + Date.now(),
          orderId,
          customerName: newOrderPayload.customerName,
          customerEmail: newOrderPayload.customerEmail,
          customerPhone: newOrderPayload.customerPhone,
          source: "EMAIL",
          status: "ENQUIRY_RECEIVED",
          notes: newOrderPayload.notes,
          attachments: newOrderPayload.attachments,
          timeline: [
            {
              status: "ENQUIRY_RECEIVED",
              label: "Created",
              timestamp: now.toISOString(),
              note: `Converted from Email Draft Order (${draft.id})`
            }
          ],
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        };
      }
    }

    // Update Draft Order status to APPROVED and store realOrderId
    const updatedDraft = await this.updateDraftOrder(id, {
      status: "APPROVED"
    });

    if (updatedDraft) {
      updatedDraft.realOrderId = createdRealOrder.orderId || createdRealOrder.id;
      if (this.prisma) {
        try {
          await this.prisma.draftOrder.update({
            where: { id },
            data: { realOrderId: createdRealOrder.orderId || createdRealOrder.id }
          });
        } catch (e) {}
      }
    }

    return {
      draftOrder: updatedDraft || draft,
      realOrder: createdRealOrder
    };
  }

  /**
   * Batch extract draft orders for all CUSTOMER_ORDER emails that don't have a DraftOrder yet.
   * Resumes interrupted extraction automatically by skipping already extracted emails.
   */
  public async batchExtractDraftOrders(batchSize: number = 20): Promise<BatchExtractionReport> {
    let customerOrderEmails: EmailData[] = [];

    if (this.prisma) {
      try {
        // Query emails with category CUSTOMER_ORDER whose draftOrder is null
        const found = await this.prisma.email.findMany({
          where: {
            category: "CUSTOMER_ORDER",
            draftOrder: null
          },
          take: batchSize,
          include: { attachments: true }
        });
        customerOrderEmails = found as any;
      } catch (e) {
        console.warn("Prisma batch extract query fallback:", e);
      }
    }

    if (customerOrderEmails.length === 0) {
      const existingDraftEmailIds = new Set(this.inMemoryDraftOrders.map(d => d.emailId));
      customerOrderEmails = this.inMemoryEmails.filter(
        e => e.category === "CUSTOMER_ORDER" && !existingDraftEmailIds.has(e.id)
      ).slice(0, batchSize);
    }

    const totalCustomerOrders = customerOrderEmails.length;
    let successCount = 0;
    let failedCount = 0;
    let skippedCount = 0;
    const results: BatchExtractionReport["results"] = [];

    for (const email of customerOrderEmails) {
      try {
        const draft = await this.extractOrderForEmail(email.id);
        successCount++;
        results.push({
          emailId: email.id,
          draftOrderId: draft.id,
          customerName: draft.customerName,
          requestedService: draft.requestedService,
          confidence: draft.confidence,
          status: "SUCCESS"
        });
      } catch (err: any) {
        failedCount++;
        results.push({
          emailId: email.id,
          confidence: 0,
          status: `FAILED: ${err.message}`
        });
      }
    }

    return {
      totalCustomerOrders,
      processedCount: customerOrderEmails.length,
      successCount,
      failedCount,
      skippedCount,
      results
    };
  }
}


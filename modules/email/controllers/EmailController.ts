import { Request, Response } from "express";
import { EmailService } from "../services/EmailService";
import {
  generateGmailOAuthInitData,
  generateGmailAuthUrl,
  completeGmailOAuthConnection,
  getGmailCallbackUrl,
  isGmailOAuthConfigured,
} from "../services/GmailOAuthService";

export class EmailController {
  private emailService: EmailService;

  constructor(emailService: EmailService) {
    this.emailService = emailService;
  }

  /**
   * GET /api/emails
   */
  public getEmails = async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const status = req.query.status as string;
      const category = req.query.category as string;
      const tab = req.query.tab as string;
      const q = req.query.q as string;

      const result = await this.emailService.getEmails({ page, limit, status, category, tab, q });
      return res.json(result);
    } catch (err: any) {
      console.error("EmailController.getEmails error:", err);
      return res.status(500).json({ error: "Failed to fetch emails", details: err.message });
    }
  };

  /**
   * GET /api/emails/categories
   */
  public getCategories = async (req: Request, res: Response) => {
    try {
      const categories = await this.emailService.getCategories();
      return res.json(categories);
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to fetch categories", details: err.message });
    }
  };

  /**
   * GET /api/emails/stats
   */
  public getStats = async (req: Request, res: Response) => {
    try {
      const stats = await this.emailService.getStats();
      return res.json(stats);
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to fetch stats", details: err.message });
    }
  };

  /**
   * GET /api/emails/integration/status
   */
  public getIntegrationStatus = async (req: Request, res: Response) => {
    try {
      const status = await this.emailService.getIntegrationStatus();
      return res.json(status);
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to fetch integration status", details: err.message });
    }
  };

  /**
   * GET /api/emails/integration/connect
   * Initiates Google OAuth consent flow for studio Gmail business inbox (Admin only).
   */
  public startOAuthFlow = async (req: Request, res: Response) => {
    try {
      if (!isGmailOAuthConfigured() && process.env.NODE_ENV === "production") {
        return res.status(500).json({
          error: "Gmail OAuth credentials (GMAIL_CLIENT_ID / GMAIL_CLIENT_SECRET) are not configured."
        });
      }

      const { state, codeVerifier, codeChallenge } = generateGmailOAuthInitData();
      const redirectUri = getGmailCallbackUrl(req);

      // Save OAuth verification state in session
      if (req.session) {
        req.session.gmailOAuth = {
          state,
          codeVerifier,
          createdAt: Date.now(),
        };
        await new Promise<void>((resolve, reject) => {
          req.session.save((err) => (err ? reject(err) : resolve()));
        });
      }

      const authUrl = generateGmailAuthUrl({
        state,
        codeChallenge,
        redirectUri,
      });

      // If client requested JSON response (e.g. tests or AJAX callers)
      if (
        req.query.format === "json" ||
        (req.headers.accept && req.headers.accept.includes("application/json"))
      ) {
        return res.json({ url: authUrl, state });
      }

      // Redirect user to Google OAuth consent screen
      return res.redirect(authUrl);
    } catch (err: any) {
      console.error("EmailController.startOAuthFlow error:", err);
      return res.status(500).json({ error: "Failed to initiate Gmail OAuth flow", details: err.message });
    }
  };

  /**
   * GET /api/emails/integration/connect/callback
   * Handles Google OAuth callback for Gmail business inbox.
   */
  public handleOAuthCallback = async (req: Request, res: Response) => {
    try {
      const { code, state, error } = req.query;

      if (error) {
        console.warn("Gmail OAuth error response from Google:", error);
        if (
          req.query.format === "json" ||
          (req.headers.accept && req.headers.accept.includes("application/json"))
        ) {
          return res.status(400).json({ error: `Gmail authorization denied: ${error}` });
        }
        return res.redirect(`/admin/emails/settings?error=${encodeURIComponent(String(error))}`);
      }

      const storedOAuth = req.session?.gmailOAuth;
      if (!storedOAuth || !storedOAuth.state || !state || storedOAuth.state !== state) {
        return res.status(400).json({ error: "Invalid or missing Gmail OAuth state parameter." });
      }

      // Expiry validation (10 minutes)
      const maxAgeMs = 10 * 60 * 1000;
      if (Date.now() - storedOAuth.createdAt > maxAgeMs) {
        delete req.session.gmailOAuth;
        return res.status(400).json({ error: "Gmail OAuth authorization state has expired. Please try connecting again." });
      }

      if (!code || typeof code !== "string") {
        return res.status(400).json({ error: "Missing authorization code from Google." });
      }

      const redirectUri = getGmailCallbackUrl(req);
      const adminUserId = (req as any).user?.id;

      // Complete OAuth exchange, verify mailbox profile, and persist encrypted credentials
      const result = await completeGmailOAuthConnection({
        code,
        codeVerifier: storedOAuth.codeVerifier,
        adminUserId,
        redirectUri,
      });

      // Clean up session state
      delete req.session.gmailOAuth;
      await new Promise<void>((resolve) => req.session.save(() => resolve()));

      if (
        req.query.format === "json" ||
        (req.headers.accept && req.headers.accept.includes("application/json"))
      ) {
        return res.json({
          success: true,
          mailboxEmail: result.mailboxEmail,
          status: result.connection.status,
          connectedAt: result.connection.connectedAt,
        });
      }

      return res.redirect(
        `/admin/emails/settings?connected=true&mailbox=${encodeURIComponent(result.mailboxEmail)}`
      );
    } catch (err: any) {
      console.error("EmailController.handleOAuthCallback error:", err);
      return res.status(400).json({ error: "Failed to complete Gmail connection", details: err.message });
    }
  };

  /**
   * POST /api/emails/integration/reconnect
   * Initiates re-authorization for Gmail business integration (Admin only).
   */
  public reconnectGmail = async (req: Request, res: Response) => {
    return this.startOAuthFlow(req, res);
  };

  /**
   * POST /api/emails/integration/sync
   */
  public triggerSync = async (req: Request, res: Response) => {
    try {
      const report = await this.emailService.triggerSync();
      return res.json(report);
    } catch (err: any) {
      console.error("EmailController.triggerSync error:", err);
      return res.status(500).json({ error: "Failed to perform Gmail synchronization", details: err.message });
    }
  };

  /**
   * POST /api/emails/integration/connect (legacy manual credentials handler)
   */
  public connectGmail = async (req: Request, res: Response) => {
    try {
      const { email, clientId, clientSecret, refreshToken } = req.body || {};
      const result = await this.emailService.connectGmail({ email, clientId, clientSecret, refreshToken });
      return res.json(result);
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to connect Gmail integration", details: err.message });
    }
  };

  /**
   * POST /api/emails/integration/disconnect
   */
  public disconnectGmail = async (req: Request, res: Response) => {
    try {
      const adminUserId = (req as any).user?.id;
      const result = await this.emailService.disconnectGmail(adminUserId);
      return res.json(result);
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to disconnect Gmail", details: err.message });
    }
  };

  /**
   * POST /api/emails/classify-batch
   */
  public classifyBatch = async (req: Request, res: Response) => {
    try {
      const batchSize = parseInt(req.body?.batchSize as string) || 20;
      const report = await this.emailService.classifyUnclassifiedBatch(batchSize);
      return res.json(report);
    } catch (err: any) {
      console.error("EmailController.classifyBatch error:", err);
      return res.status(500).json({ error: "Failed to classify unclassified emails", details: err.message });
    }
  };

  /**
   * POST /api/emails/:id/classify
   */
  public classifyEmail = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updated = await this.emailService.classifySingleEmail(id);
      if (!updated) {
        return res.status(404).json({ error: "Email not found" });
      }
      return res.json(updated);
    } catch (err: any) {
      console.error("EmailController.classifyEmail error:", err);
      return res.status(500).json({ error: "Failed to classify email", details: err.message });
    }
  };

  /**
   * PATCH /api/emails/:id/category
   */
  public overrideCategory = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { category } = req.body || {};
      if (!category) {
        return res.status(400).json({ error: "Category field is required" });
      }
      const updated = await this.emailService.overrideCategory(id, category);
      if (!updated) {
        return res.status(404).json({ error: "Email not found" });
      }
      return res.json(updated);
    } catch (err: any) {
      console.error("EmailController.overrideCategory error:", err);
      return res.status(500).json({ error: "Failed to override email category", details: err.message });
    }
  };

  /**
   * GET /api/emails/:id
   */
  public getEmailById = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const email = await this.emailService.getEmailById(id);
      if (!email) {
        return res.status(404).json({ error: "Email not found" });
      }
      return res.json(email);
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to fetch email details", details: err.message });
    }
  };

  /**
   * PATCH /api/emails/:id/read
   */
  public markAsRead = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const read = req.body?.read !== undefined ? Boolean(req.body.read) : true;
      const updated = await this.emailService.updateReadStatus(id, read);
      if (!updated) {
        return res.status(404).json({ error: "Email not found" });
      }
      return res.json(updated);
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to update read status", details: err.message });
    }
  };

  /**
   * PATCH /api/emails/:id/archive
   */
  public archiveEmail = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updated = await this.emailService.archiveEmail(id);
      if (!updated) {
        return res.status(404).json({ error: "Email not found" });
      }
      return res.json(updated);
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to archive email", details: err.message });
    }
  };

  // ==========================================
  // DRAFT ORDER CONTROLLERS
  // ==========================================

  /**
   * GET /api/emails/draft-orders
   */
  public getDraftOrders = async (req: Request, res: Response) => {
    try {
      const status = req.query.status as string;
      const minConfidence = req.query.minConfidence ? parseFloat(req.query.minConfidence as string) : undefined;
      const maxConfidence = req.query.maxConfidence ? parseFloat(req.query.maxConfidence as string) : undefined;
      const q = req.query.q as string;

      const list = await this.emailService.getDraftOrders({ status, minConfidence, maxConfidence, q });
      return res.json(list);
    } catch (err: any) {
      console.error("EmailController.getDraftOrders error:", err);
      return res.status(500).json({ error: "Failed to fetch draft orders", details: err.message });
    }
  };

  /**
   * GET /api/emails/draft-orders/:id
   */
  public getDraftOrderById = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const draft = await this.emailService.getDraftOrderById(id);
      if (!draft) {
        return res.status(404).json({ error: "Draft order not found" });
      }
      return res.json(draft);
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to fetch draft order", details: err.message });
    }
  };

  /**
   * POST /api/emails/draft-orders/extract/:emailId
   */
  public extractOrderForEmail = async (req: Request, res: Response) => {
    try {
      const { emailId } = req.params;
      const draft = await this.emailService.extractOrderForEmail(emailId);
      return res.json(draft);
    } catch (err: any) {
      console.error("EmailController.extractOrderForEmail error:", err);
      return res.status(400).json({ error: "Order extraction failed", details: err.message });
    }
  };

  /**
   * POST /api/emails/draft-orders/batch-extract
   */
  public batchExtractDraftOrders = async (req: Request, res: Response) => {
    try {
      const batchSize = parseInt(req.body?.batchSize as string) || 20;
      const report = await this.emailService.batchExtractDraftOrders(batchSize);
      return res.json(report);
    } catch (err: any) {
      console.error("EmailController.batchExtractDraftOrders error:", err);
      return res.status(500).json({ error: "Batch order extraction failed", details: err.message });
    }
  };

  /**
   * PATCH /api/emails/draft-orders/:id
   */
  public updateDraftOrder = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updateData = req.body || {};
      const updated = await this.emailService.updateDraftOrder(id, updateData);
      if (!updated) {
        return res.status(404).json({ error: "Draft order not found" });
      }
      return res.json(updated);
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to update draft order", details: err.message });
    }
  };

  /**
   * POST /api/emails/draft-orders/:id/approve
   */
  public approveDraftOrder = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const edits = req.body?.edits || req.body || {};
      delete edits.edits; // avoid nested structure if passed directly

      const result = await this.emailService.approveAndConvertToOrder(id, edits);
      return res.json(result);
    } catch (err: any) {
      console.error("EmailController.approveDraftOrder error:", err);
      return res.status(400).json({ error: "Failed to approve draft order", details: err.message });
    }
  };

  /**
   * POST /api/emails/draft-orders/:id/reject
   */
  public rejectDraftOrder = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updated = await this.emailService.rejectDraftOrder(id);
      if (!updated) {
        return res.status(404).json({ error: "Draft order not found" });
      }
      return res.json(updated);
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to reject draft order", details: err.message });
    }
  };
}


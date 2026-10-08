import { Request, Response } from "express";
import { EmailService } from "../services/EmailService";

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
   * POST /api/emails/integration/connect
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
      const result = await this.emailService.disconnectGmail();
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


import { Router } from "express";
import { EmailController } from "./controllers/EmailController";
import { EmailService } from "./services/EmailService";
import { PrismaClient } from "@prisma/client";
import { requireAuth, requireRole } from "../../src/lib/auth";

export function createEmailRouter(prisma?: PrismaClient): Router {
  const router = Router();
  const emailService = new EmailService(prisma);
  const controller = new EmailController(emailService);

  // All email endpoints require active authentication
  router.use(requireAuth);

  // Integration settings & credentials: strictly ADMIN only
  router.get("/integration/status", requireRole(["ADMIN"]), controller.getIntegrationStatus);
  router.post("/integration/sync", requireRole(["ADMIN", "STAFF"]), controller.triggerSync);

  // Gmail Business OAuth Lifecycle (Admin only)
  router.get("/integration/connect", requireRole(["ADMIN"]), controller.startOAuthFlow);
  router.get("/integration/connect/callback", requireRole(["ADMIN"]), controller.handleOAuthCallback);
  router.post("/integration/reconnect", requireRole(["ADMIN"]), controller.reconnectGmail);
  router.post("/integration/disconnect", requireRole(["ADMIN"]), controller.disconnectGmail);
  router.post("/integration/connect", requireRole(["ADMIN"]), controller.connectGmail);

  // Stats & categories: ADMIN and STAFF
  router.get("/categories", requireRole(["ADMIN", "STAFF"]), controller.getCategories);
  router.get("/stats", requireRole(["ADMIN", "STAFF"]), controller.getStats);

  // AI Classification & Manual Override: ADMIN and STAFF
  router.post("/classify-batch", requireRole(["ADMIN", "STAFF"]), controller.classifyBatch);
  router.post("/:id/classify", requireRole(["ADMIN", "STAFF"]), controller.classifyEmail);
  router.patch("/:id/category", requireRole(["ADMIN", "STAFF"]), controller.overrideCategory);

  // Draft Orders & AI Order Extraction: ADMIN and STAFF
  router.get("/draft-orders", requireRole(["ADMIN", "STAFF"]), controller.getDraftOrders);
  router.get("/draft-orders/:id", requireRole(["ADMIN", "STAFF"]), controller.getDraftOrderById);
  router.post("/draft-orders/extract/:emailId", requireRole(["ADMIN", "STAFF"]), controller.extractOrderForEmail);
  router.post("/draft-orders/batch-extract", requireRole(["ADMIN", "STAFF"]), controller.batchExtractDraftOrders);
  router.patch("/draft-orders/:id", requireRole(["ADMIN", "STAFF"]), controller.updateDraftOrder);
  router.post("/draft-orders/:id/approve", requireRole(["ADMIN", "STAFF"]), controller.approveDraftOrder);
  router.post("/draft-orders/:id/reject", requireRole(["ADMIN", "STAFF"]), controller.rejectDraftOrder);

  // Main CRUD & search: ADMIN and STAFF
  router.get("/", requireRole(["ADMIN", "STAFF"]), controller.getEmails);
  router.get("/:id", requireRole(["ADMIN", "STAFF"]), controller.getEmailById);
  router.patch("/:id/read", requireRole(["ADMIN", "STAFF"]), controller.markAsRead);
  router.patch("/:id/archive", requireRole(["ADMIN", "STAFF"]), controller.archiveEmail);

  return router;
}

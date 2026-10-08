import { Router } from "express";
import { EmailController } from "./controllers/EmailController";
import { EmailService } from "./services/EmailService";
import { PrismaClient } from "@prisma/client";

export function createEmailRouter(prisma?: PrismaClient): Router {
  const router = Router();
  const emailService = new EmailService(prisma);
  const controller = new EmailController(emailService);

  // Stats & categories
  router.get("/categories", controller.getCategories);
  router.get("/stats", controller.getStats);

  // Integration settings & sync
  router.get("/integration/status", controller.getIntegrationStatus);
  router.post("/integration/sync", controller.triggerSync);
  router.post("/integration/connect", controller.connectGmail);
  router.post("/integration/disconnect", controller.disconnectGmail);

  // AI Classification & Manual Override
  router.post("/classify-batch", controller.classifyBatch);

  // Draft Orders & AI Order Extraction (must be before /:id)
  router.get("/draft-orders", controller.getDraftOrders);
  router.get("/draft-orders/:id", controller.getDraftOrderById);
  router.post("/draft-orders/extract/:emailId", controller.extractOrderForEmail);
  router.post("/draft-orders/batch-extract", controller.batchExtractDraftOrders);
  router.patch("/draft-orders/:id", controller.updateDraftOrder);
  router.post("/draft-orders/:id/approve", controller.approveDraftOrder);
  router.post("/draft-orders/:id/reject", controller.rejectDraftOrder);

  router.post("/:id/classify", controller.classifyEmail);
  router.patch("/:id/category", controller.overrideCategory);

  // Main CRUD & search
  router.get("/", controller.getEmails);
  router.get("/:id", controller.getEmailById);
  router.patch("/:id/read", controller.markAsRead);
  router.patch("/:id/archive", controller.archiveEmail);

  return router;
}

import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from "vitest";
import request from "supertest";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { app } from "../../server";
import { google } from "googleapis";
import {
  encryptToken,
  decryptToken,
  getEncryptionKey,
} from "../../src/lib/tokenEncryption";
import {
  GMAIL_LEAST_PRIVILEGED_SCOPES,
  getGmailClientId,
  getGmailClientSecret,
  isGmailOAuthConfigured,
  IN_MEMORY_GMAIL_CONNECTIONS,
  findGmailConnectionRecord,
  completeGmailOAuthConnection,
  disconnectGmailIntegration,
} from "../../modules/email/services/GmailOAuthService";
import { GmailProvider } from "../../modules/email/providers/gmail/GmailProvider";
import { EmailService } from "../../modules/email/services/EmailService";
import { IN_MEMORY_USERS } from "../../src/lib/auth";

describe("Phase 4: Gmail Business OAuth & Inbox Integration Test Suite", () => {
  let adminAgent: request.Agent;
  let staffAgent: request.Agent;
  let customerAgent: request.Agent;
  let adminCsrfToken: string = "";
  let staffCsrfToken: string = "";
  let customerCsrfToken: string = "";
  let testSuiteEncryptionKey: string = "";

  beforeAll(async () => {
    // Set test credentials for Gmail OAuth
    testSuiteEncryptionKey = crypto.randomBytes(32).toString("hex");
    process.env.GMAIL_CLIENT_ID = "gmail-test-client-id.apps.googleusercontent.com";
    process.env.GMAIL_CLIENT_SECRET = "GMAIL_TEST_CLIENT_SECRET_98765";
    process.env.GMAIL_REDIRECT_URI = "http://localhost:3000/api/emails/integration/connect/callback";
    process.env.GMAIL_TOKEN_ENCRYPTION_KEY = testSuiteEncryptionKey;

    // Clear and seed test users in memory
    IN_MEMORY_USERS.length = 0;

    IN_MEMORY_USERS.push({
      id: "U-ADMIN-TEST",
      fullName: "Gmail Admin Manager",
      email: "gmail.admin@newdigitalphotos.com",
      phone: "+91 99999 99999",
      passwordHash: bcrypt.hashSync("AdminPassword123!", 10),
      role: "ADMIN",
      createdAt: new Date().toISOString(),
    });

    IN_MEMORY_USERS.push({
      id: "U-STAFF-TEST",
      fullName: "Studio Lab Staff",
      email: "gmail.staff@newdigitalphotos.com",
      phone: "+91 88888 88888",
      passwordHash: bcrypt.hashSync("StaffPassword123!", 10),
      role: "STAFF",
      createdAt: new Date().toISOString(),
    });

    IN_MEMORY_USERS.push({
      id: "U-CUSTOMER-TEST",
      fullName: "Walk-in Customer",
      email: "gmail.customer@gmail.com",
      phone: "+91 77777 77777",
      passwordHash: bcrypt.hashSync("CustomerPassword123!", 10),
      role: "CUSTOMER",
      createdAt: new Date().toISOString(),
    });

    // 1. Login Admin Agent
    adminAgent = request.agent(app);
    const adminLoginRes = await adminAgent.post("/api/auth/login").send({
      email: "gmail.admin@newdigitalphotos.com",
      password: "AdminPassword123!",
    });
    expect(adminLoginRes.status).toBe(200);
    const adminCsrfRes = await adminAgent.get("/api/auth/csrf");
    adminCsrfToken = adminCsrfRes.body.csrfToken;

    // 2. Login Staff Agent
    staffAgent = request.agent(app);
    const staffLoginRes = await staffAgent.post("/api/auth/login").send({
      email: "gmail.staff@newdigitalphotos.com",
      password: "StaffPassword123!",
    });
    expect(staffLoginRes.status).toBe(200);
    const staffCsrfRes = await staffAgent.get("/api/auth/csrf");
    staffCsrfToken = staffCsrfRes.body.csrfToken;

    // 3. Login Customer Agent
    customerAgent = request.agent(app);
    const customerLoginRes = await customerAgent.post("/api/auth/login").send({
      email: "gmail.customer@gmail.com",
      password: "CustomerPassword123!",
    });
    expect(customerLoginRes.status).toBe(200);
    const customerCsrfRes = await customerAgent.get("/api/auth/csrf");
    customerCsrfToken = customerCsrfRes.body.csrfToken;
  });

  beforeEach(() => {
    vi.restoreAllMocks();
    process.env.GMAIL_TOKEN_ENCRYPTION_KEY = testSuiteEncryptionKey;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    process.env.GMAIL_TOKEN_ENCRYPTION_KEY = testSuiteEncryptionKey;
    delete process.env.GMAIL_TOKEN_ENCRYPTION_KEY_PREVIOUS;
  });

  // =========================================================================
  // 1. Separation of OAuth Integrations & Scope Verification
  // =========================================================================
  describe("1. OAuth Client Separation & Least Privileged Scopes", () => {
    it("should keep Gmail business OAuth configuration distinct from customer Google Sign-In", () => {
      const gmailClientId = getGmailClientId();
      expect(gmailClientId).toBe("gmail-test-client-id.apps.googleusercontent.com");
      expect(isGmailOAuthConfigured()).toBe(true);
      expect(process.env.GMAIL_CLIENT_ID).not.toBe(process.env.GOOGLE_CLIENT_ID);
    });

    it("should request strictly least-privileged readonly Gmail scope", () => {
      expect(GMAIL_LEAST_PRIVILEGED_SCOPES).toEqual([
        "https://www.googleapis.com/auth/gmail.readonly",
      ]);
      for (const scope of GMAIL_LEAST_PRIVILEGED_SCOPES) {
        expect(scope).not.toContain("modify");
        expect(scope).not.toContain("compose");
        expect(scope).not.toContain("send");
        expect(scope).not.toContain("insert");
      }
    });
  });

  // =========================================================================
  // 2. Authorization and Access Control (RBAC)
  // =========================================================================
  describe("2. Strict Access Control & Role Enforcement", () => {
    it("should reject unauthenticated callers with 401 Unauthorized on all integration endpoints", async () => {
      const endpoints = [
        { method: "get", url: "/api/emails/integration/status" },
        { method: "get", url: "/api/emails/integration/connect" },
        { method: "get", url: "/api/emails/integration/connect/callback" },
        { method: "post", url: "/api/emails/integration/reconnect" },
        { method: "post", url: "/api/emails/integration/disconnect" },
      ];

      for (const ep of endpoints) {
        const res = await (request(app) as any)[ep.method](ep.url);
        expect(res.status).toBe(401);
        expect(res.body.error).toBe("Authentication required.");
      }
    });

    it("should reject regular CUSTOMER callers with 403 Forbidden on all integration endpoints", async () => {
      const endpoints = [
        { method: "get", url: "/api/emails/integration/status" },
        { method: "get", url: "/api/emails/integration/connect" },
        { method: "get", url: "/api/emails/integration/connect/callback" },
        { method: "post", url: "/api/emails/integration/reconnect" },
        { method: "post", url: "/api/emails/integration/disconnect" },
      ];

      for (const ep of endpoints) {
        const reqBuilder = (customerAgent as any)[ep.method](ep.url);
        if (ep.method === "post") {
          reqBuilder.set("x-csrf-token", customerCsrfToken);
        }
        const res = await reqBuilder;
        expect(res.status).toBe(403);
        expect(res.body.error).toContain("insufficient privilege level");
      }
    });

    it("should reject non-admin STAFF callers with 403 Forbidden on sensitive connection endpoints", async () => {
      const endpoints = [
        { method: "get", url: "/api/emails/integration/status" },
        { method: "get", url: "/api/emails/integration/connect" },
        { method: "get", url: "/api/emails/integration/connect/callback" },
        { method: "post", url: "/api/emails/integration/reconnect" },
        { method: "post", url: "/api/emails/integration/disconnect" },
      ];

      for (const ep of endpoints) {
        const reqBuilder = (staffAgent as any)[ep.method](ep.url);
        if (ep.method === "post") {
          reqBuilder.set("x-csrf-token", staffCsrfToken);
        }
        const res = await reqBuilder;
        expect(res.status).toBe(403);
        expect(res.body.error).toContain("insufficient privilege level");
      }
    });

    it("should permit ADMIN callers to access integration status", async () => {
      const res = await adminAgent.get("/api/emails/integration/status");

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("connected");
      expect(res.body).toHaveProperty("totalImportedEmails");
      // Must NEVER leak secrets
      expect(res.body).not.toHaveProperty("encryptedRefreshToken");
      expect(res.body).not.toHaveProperty("refreshToken");
      expect(res.body).not.toHaveProperty("clientSecret");
    });
  });

  // =========================================================================
  // 3. OAuth Initiation (GET /api/emails/integration/connect)
  // =========================================================================
  describe("3. Gmail OAuth Flow Initiation", () => {
    it("should generate state and PKCE parameters, save to admin session, and return Google authorization URL", async () => {
      const res = await adminAgent.get("/api/emails/integration/connect?format=json");

      expect(res.status).toBe(200);
      expect(res.body.url).toBeDefined();
      expect(res.body.state).toBeDefined();

      const parsedUrl = new URL(res.body.url);
      expect(parsedUrl.hostname).toBe("accounts.google.com");
      expect(parsedUrl.searchParams.get("client_id")).toBe(getGmailClientId());
      expect(parsedUrl.searchParams.get("access_type")).toBe("offline");
      expect(parsedUrl.searchParams.get("prompt")).toBe("consent");
      expect(parsedUrl.searchParams.get("scope")).toBe("https://www.googleapis.com/auth/gmail.readonly");
      expect(parsedUrl.searchParams.get("state")).toBe(res.body.state);
      expect(parsedUrl.searchParams.get("code_challenge")).toBeDefined();
      expect(parsedUrl.searchParams.get("code_challenge_method")).toBe("S256");
    });

    it("should redirect browser to Google consent screen on standard HTML navigation", async () => {
      const res = await adminAgent.get("/api/emails/integration/connect");

      expect(res.status).toBe(302);
      expect(res.headers.location).toContain("accounts.google.com");
      expect(res.headers.location).toContain("access_type=offline");
    });
  });

  // =========================================================================
  // 4. OAuth Callback Security & Validation (GET /api/emails/integration/connect/callback)
  // =========================================================================
  describe("4. OAuth Callback Security & Validation", () => {
    it("should reject callback if state parameter is missing", async () => {
      const res = await adminAgent.get("/api/emails/integration/connect/callback?code=mock_code&format=json");
      expect(res.status).toBe(400);
      expect(res.body.error).toContain("Invalid or missing Gmail OAuth state");
    });

    it("should reject callback if state parameter does not match session state (CSRF mitigation)", async () => {
      // Initiate to set session state
      await adminAgent.get("/api/emails/integration/connect?format=json");

      // Forged callback with attacker state
      const res = await adminAgent.get("/api/emails/integration/connect/callback?code=mock_code&state=forged_state_123&format=json");
      expect(res.status).toBe(400);
      expect(res.body.error).toContain("Invalid or missing Gmail OAuth state");
    });

    it("should handle Google authorization error (e.g., access_denied) gracefully", async () => {
      const res = await adminAgent.get("/api/emails/integration/connect/callback?error=access_denied&format=json");
      expect(res.status).toBe(400);
      expect(res.body.error).toContain("Gmail authorization denied: access_denied");
    });
  });

  // =========================================================================
  // 5. Successful Token Exchange, Profile Verification & Encryption at Rest
  // =========================================================================
  describe("5. Complete Connection & Profile Verification", () => {
    it("should exchange code, verify mailbox profile, encrypt refresh token, and persist connection", async () => {
      // 1. Initiate OAuth flow to acquire valid session state
      const initRes = await adminAgent.get("/api/emails/integration/connect?format=json");
      const validState = initRes.body.state;

      // 2. Mock Google OAuth2Client.prototype.getToken
      const mockRefreshToken = "1//04_mock_secret_refresh_token_xyz987654321";
      const getTokenSpy = vi.spyOn(google.auth.OAuth2.prototype as any, "getToken").mockResolvedValue({
        tokens: {
          access_token: "mock_gmail_access_token_12345",
          refresh_token: mockRefreshToken,
          scope: "https://www.googleapis.com/auth/gmail.readonly",
          token_type: "Bearer",
          expiry_date: Date.now() + 3600 * 1000,
        },
      });

      // 3. Mock Gmail users.getProfile to return verified mailbox
      const verifiedStudioEmail = "studio.orders@newdigitalphotos.com";
      const getProfileSpy = vi.fn().mockResolvedValue({
        data: {
          emailAddress: verifiedStudioEmail,
          messagesTotal: 1250,
          threadsTotal: 840,
          historyId: "998877",
        },
      });

      vi.spyOn(google, "gmail").mockReturnValue({
        users: {
          getProfile: getProfileSpy,
        },
      } as any);

      // 4. Hit the callback endpoint
      const callbackRes = await adminAgent.get(
        `/api/emails/integration/connect/callback?code=mock_valid_auth_code&state=${validState}&format=json`
      );

      expect(callbackRes.status).toBe(200);
      expect(callbackRes.body.success).toBe(true);
      expect(callbackRes.body.mailboxEmail).toBe(verifiedStudioEmail);
      expect(callbackRes.body.status).toBe("CONNECTED");

      // Verify Google APIs were invoked correctly
      expect(getTokenSpy).toHaveBeenCalled();
      expect(getProfileSpy).toHaveBeenCalledWith({ userId: "me" });

      // Verify connection record in persistent store
      const stored = await findGmailConnectionRecord(verifiedStudioEmail);
      expect(stored).not.toBeNull();
      expect(stored?.mailboxEmail).toBe(verifiedStudioEmail);
      expect(stored?.status).toBe("CONNECTED");
      expect(stored?.scopes).toEqual(["https://www.googleapis.com/auth/gmail.readonly"]);
      expect(stored?.encryptedRefreshToken).toBeDefined();

      // Verify token format: AES-256-GCM v1:iv:tag:ciphertext
      expect(stored?.encryptedRefreshToken).toMatch(/^v1:[0-9a-f]{24}:[0-9a-f]{32}:[0-9a-f]+$/i);

      // Verify that decrypting the stored token yields the original mock refresh token
      const decrypted = decryptToken(stored!.encryptedRefreshToken!);
      expect(decrypted).toBe(mockRefreshToken);

      // Verify provider is now hydrated
      const provider = GmailProvider.getInstance();
      const status = provider.getStatus();
      expect(status.connected).toBe(true);
      expect(status.connectedEmail).toBe(verifiedStudioEmail);
    });

    it("should never expose plaintext or encrypted refresh token in status response", async () => {
      const res = await adminAgent.get("/api/emails/integration/status");

      expect(res.status).toBe(200);
      expect(res.body.connected).toBe(true);
      expect(res.body.mailboxEmail).toBe("studio.orders@newdigitalphotos.com");
      expect(res.body.encryptedRefreshToken).toBeUndefined();
      expect(res.body.refreshToken).toBeUndefined();
      expect(res.body.keyVersion).toBeUndefined();
    });
  });

  // =========================================================================
  // 6. Token Encryption at Rest & Key Rotation
  // =========================================================================
  describe("6. Cryptographic Token Encryption & Key Rotation", () => {
    it("should encrypt plaintext token using AES-256-GCM with unique IV each time", () => {
      const plaintext = "1//test_sample_refresh_token_to_encrypt";
      const enc1 = encryptToken(plaintext);
      const enc2 = encryptToken(plaintext);

      expect(enc1.ciphertext).not.toBe(enc2.ciphertext);
      expect(enc1.keyVersion).toBe("v1");
      expect(decryptToken(enc1.ciphertext)).toBe(plaintext);
      expect(decryptToken(enc2.ciphertext)).toBe(plaintext);
    });

    it("should fail decryption when ciphertext is tampered with (authenticated encryption check)", () => {
      const plaintext = "sensitive_refresh_token_123";
      const { ciphertext } = encryptToken(plaintext);

      const parts = ciphertext.split(":");
      const tamperedBody = parts[3].slice(0, -2) + (parts[3].slice(-2) === "aa" ? "bb" : "aa");
      const tamperedCiphertext = `${parts[0]}:${parts[1]}:${parts[2]}:${tamperedBody}`;

      expect(() => decryptToken(tamperedCiphertext)).toThrow();
    });

    it("should fail decryption when authentication tag is tampered with", () => {
      const plaintext = "sensitive_refresh_token_123";
      const { ciphertext } = encryptToken(plaintext);

      const parts = ciphertext.split(":");
      const tamperedTag = "0".repeat(32);
      const tamperedCiphertext = `${parts[0]}:${parts[1]}:${tamperedTag}:${parts[3]}`;

      expect(() => decryptToken(tamperedCiphertext)).toThrow();
    });

    it("should seamlessly decrypt older tokens when key rotation previous key is provided", () => {
      const oldKey = crypto.randomBytes(32).toString("hex");
      const newKey = crypto.randomBytes(32).toString("hex");

      const iv = crypto.randomBytes(12);
      const cipher = crypto.createCipheriv("aes-256-gcm", Buffer.from(oldKey, "hex"), iv);
      let ct = cipher.update("token_from_previous_epoch", "utf8", "hex");
      ct += cipher.final("hex");
      const tag = cipher.getAuthTag().toString("hex");
      const oldCiphertext = `v1:${iv.toString("hex")}:${tag}:${ct}`;

      process.env.GMAIL_TOKEN_ENCRYPTION_KEY = newKey;
      process.env.GMAIL_TOKEN_ENCRYPTION_KEY_PREVIOUS = oldKey;

      const decrypted = decryptToken(oldCiphertext);
      expect(decrypted).toBe("token_from_previous_epoch");
    });
  });

  // =========================================================================
  // 7. Mailbox Disconnect & Token Revocation (POST /api/emails/integration/disconnect)
  // =========================================================================
  describe("7. Mailbox Disconnect & Credential Revocation", () => {
    it("should revoke token with Google and clear encrypted refresh token on disconnect", async () => {
      const revokeSpy = vi.spyOn(google.auth.OAuth2.prototype as any, "revokeToken").mockResolvedValue({});

      const res = await adminAgent
        .post("/api/emails/integration/disconnect")
        .set("x-csrf-token", adminCsrfToken);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(revokeSpy).toHaveBeenCalled();

      const stored = await findGmailConnectionRecord("studio.orders@newdigitalphotos.com");
      expect(stored?.status).toBe("DISCONNECTED");
      expect(stored?.encryptedRefreshToken).toBeNull();

      const provider = GmailProvider.getInstance();
      expect(provider.getStatus().connected).toBe(false);

      const statusRes = await adminAgent.get("/api/emails/integration/status");

      expect(statusRes.status).toBe(200);
      expect(statusRes.body.connected).toBe(false);
      expect(statusRes.body.status).toBe("DISCONNECTED");
    });
  });

  // =========================================================================
  // 8. Email Ingestion, Deduplication & Pipeline Integration
  // =========================================================================
  describe("8. Email Ingestion, Deduplication & Draft Order Pipeline", () => {
    it("should ingest emails, prevent duplicates by gmailMessageId, classify, and create draft orders", async () => {
      const emailService = new EmailService();

      const syncReport = await emailService.triggerSync();
      expect(syncReport.newEmailsImported).toBeGreaterThanOrEqual(1);

      const secondSyncReport = await emailService.triggerSync();
      expect(secondSyncReport.duplicatesIgnored).toBeGreaterThanOrEqual(1);
      expect(secondSyncReport.newEmailsImported).toBe(0);

      const draftOrders = await emailService.getDraftOrders({});
      expect(draftOrders.length).toBeGreaterThan(0);

      const customerDraft = draftOrders.find(d => d.customerName === "Siddharth Verma");
      expect(customerDraft).toBeDefined();
      expect(customerDraft?.requestedService).toContain("Passport Photo");
      expect(customerDraft?.status).toBe("PENDING_REVIEW");

      const approvalResult = await emailService.approveAndConvertToOrder(customerDraft!.id);
      expect(approvalResult.draftOrder.status).toBe("APPROVED");
      expect(approvalResult.realOrder).toBeDefined();
      expect(approvalResult.realOrder.customerName).toBe("Siddharth Verma");
    });
  });
});

import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from "vitest";
import request from "supertest";
import { OAuth2Client } from "google-auth-library";
import { app } from "../../server";
import {
  getGoogleClientId,
  getGoogleClientSecret,
  verifyGoogleIdToken,
  IN_MEMORY_FEDERATED_IDENTITIES,
  findFederatedIdentity,
} from "../../src/lib/googleAuth";
import {
  IN_MEMORY_USERS,
  findUserByEmail,
  findUserById,
} from "../../src/lib/auth";

describe("Phase 3: Google Sign-In & OIDC Authentication Test Suite", () => {
  const clientId = getGoogleClientId() || "test-client-id.apps.googleusercontent.com";
  let verifyIdTokenSpy: any;
  let getTokenSpy: any;

  beforeAll(() => {
    // Ensure test environment has Google credentials configured
    if (!process.env.GOOGLE_CLIENT_ID) {
      process.env.GOOGLE_CLIENT_ID = "test-google-client-id.apps.googleusercontent.com";
    }
    if (!process.env.GOOGLE_CLIENT_SECRET) {
      process.env.GOOGLE_CLIENT_SECRET = "test-google-client-mock-secret";
    }
  });

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // =========================================================================
  // 1. Google OAuth Flow Initiation
  // =========================================================================
  describe("1. OAuth Authorization Initiation (GET /api/auth/google)", () => {
    it("should generate OAuth state, nonce, PKCE parameters, save to session, and return Google auth URL", async () => {
      const agent = request.agent(app);
      const res = await agent.get("/api/auth/google?format=json");

      expect(res.status).toBe(200);
      expect(res.body.url).toBeDefined();
      expect(res.body.state).toBeDefined();

      const parsedUrl = new URL(res.body.url);
      expect(parsedUrl.hostname).toBe("accounts.google.com");
      expect(parsedUrl.searchParams.get("client_id")).toBe(getGoogleClientId());
      expect(parsedUrl.searchParams.get("response_type")).toBe("code");
      expect(parsedUrl.searchParams.get("scope")).toContain("openid");
      expect(parsedUrl.searchParams.get("scope")).toContain("email");
      expect(parsedUrl.searchParams.get("scope")).toContain("profile");
      expect(parsedUrl.searchParams.get("state")).toBe(res.body.state);
      expect(parsedUrl.searchParams.get("code_challenge")).toBeDefined();
      expect(parsedUrl.searchParams.get("code_challenge_method")).toBe("S256");
      expect(parsedUrl.searchParams.get("nonce")).toBeDefined();
    });

    it("should redirect to Google consent screen when format=json is not specified", async () => {
      const res = await request(app).get("/api/auth/google");
      expect(res.status).toBe(302);
      expect(res.headers.location).toContain("https://accounts.google.com");
    });
  });

  // =========================================================================
  // 2. OAuth Callback Error & CSRF Mitigation
  // =========================================================================
  describe("2. OAuth Callback Security & Validation (GET /api/auth/google/callback)", () => {
    it("should handle Google user cancellation or error gracefully", async () => {
      const res = await request(app)
        .get("/api/auth/google/callback?error=access_denied")
        .set("Accept", "application/json");

      expect(res.status).toBe(400);
      expect(res.body.error).toContain("access_denied");
    });

    it("should reject callback when code or state is missing", async () => {
      const res = await request(app)
        .get("/api/auth/google/callback")
        .set("Accept", "application/json");

      expect(res.status).toBe(400);
      expect(res.body.error).toContain("Missing authorization code or state");
    });

    it("should reject callback when state does not match session state (CSRF mitigation)", async () => {
      const agent = request.agent(app);
      // Initiate to set state in session
      await agent.get("/api/auth/google?format=json");

      // Send callback with forged state
      const res = await agent
        .get("/api/auth/google/callback?code=mock_code&state=forged_csrf_state")
        .set("Accept", "application/json");

      expect(res.status).toBe(400);
      expect(res.body.error).toContain("Invalid OAuth state");
    });
  });

  // =========================================================================
  // 3. New User Registration via Google OAuth
  // =========================================================================
  describe("3. New User Registration via Google OAuth Flow", () => {
    const newGoogleUser = {
      sub: "google-sub-new-101",
      email: "newgoogle.customer@example.com",
      name: "New Google User",
    };

    it("should create new user with CUSTOMER role, link identity, and establish session", async () => {
      const agent = request.agent(app);

      // 1. Initiate OAuth to get valid state and session
      const initRes = await agent.get("/api/auth/google?format=json");
      const state = initRes.body.state;
      const nonce = new URL(initRes.body.url).searchParams.get("nonce") || undefined;

      // 2. Mock token exchange and ID token verification
      vi.spyOn(OAuth2Client.prototype, "getToken").mockResolvedValueOnce({
        tokens: { id_token: "mock.id.token.new" },
      } as any);

      vi.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValueOnce({
        getPayload: () => ({
          iss: "accounts.google.com",
          aud: getGoogleClientId(),
          sub: newGoogleUser.sub,
          email: newGoogleUser.email,
          email_verified: true,
          name: newGoogleUser.name,
          nonce,
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      } as any);

      // 3. Complete callback
      const callbackRes = await agent
        .get(`/api/auth/google/callback?code=valid_code&state=${state}`)
        .set("Accept", "application/json");

      expect(callbackRes.status).toBe(201);
      expect(callbackRes.body.success).toBe(true);
      expect(callbackRes.body.user).toBeDefined();
      expect(callbackRes.body.user.email).toBe(newGoogleUser.email.toLowerCase());
      expect(callbackRes.body.user.role).toBe("CUSTOMER");

      // Verify Set-Cookie header contains session
      const cookies = callbackRes.headers["set-cookie"];
      expect(cookies).toBeDefined();

      // 4. Verify session profile via /api/auth/me
      const meRes = await agent.get("/api/auth/me");
      expect(meRes.status).toBe(200);
      expect(meRes.body.user.email).toBe(newGoogleUser.email.toLowerCase());
      expect(meRes.body.user.role).toBe("customer");

      // 5. Verify FederatedIdentity record was saved
      const fedRecord = await findFederatedIdentity("GOOGLE", newGoogleUser.sub);
      expect(fedRecord).not.toBeNull();
      expect(fedRecord!.identity.providerSubject).toBe(newGoogleUser.sub);
      expect(fedRecord!.identity.userId).toBe(callbackRes.body.user.id);
    });
  });

  // =========================================================================
  // 4. Returning User Login via Google OAuth
  // =========================================================================
  describe("4. Returning User Login via Google OAuth Flow", () => {
    const returningGoogleUser = {
      sub: "google-sub-returning-202",
      email: "returning.customer@example.com",
      name: "Returning Customer",
    };

    it("should log in returning user directly and preserve session without creating duplicate user", async () => {
      // 1. Register first time
      const agent1 = request.agent(app);
      const initRes1 = await agent1.get("/api/auth/google?format=json");
      const nonce1 = new URL(initRes1.body.url).searchParams.get("nonce") || undefined;

      vi.spyOn(OAuth2Client.prototype, "getToken").mockResolvedValueOnce({
        tokens: { id_token: "mock.id.token.ret" },
      } as any);
      vi.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValueOnce({
        getPayload: () => ({
          iss: "https://accounts.google.com",
          aud: getGoogleClientId(),
          sub: returningGoogleUser.sub,
          email: returningGoogleUser.email,
          email_verified: true,
          name: returningGoogleUser.name,
          nonce: nonce1,
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      } as any);

      const regRes = await agent1
        .get(`/api/auth/google/callback?code=code1&state=${initRes1.body.state}`)
        .set("Accept", "application/json");
      expect(regRes.status).toBe(201);
      const originalUserId = regRes.body.user.id;

      // 2. Second login in a fresh session (different agent)
      const agent2 = request.agent(app);
      const initRes2 = await agent2.get("/api/auth/google?format=json");
      const nonce2 = new URL(initRes2.body.url).searchParams.get("nonce") || undefined;

      vi.spyOn(OAuth2Client.prototype, "getToken").mockResolvedValueOnce({
        tokens: { id_token: "mock.id.token.ret2" },
      } as any);
      vi.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValueOnce({
        getPayload: () => ({
          iss: "accounts.google.com",
          aud: getGoogleClientId(),
          sub: returningGoogleUser.sub,
          email: returningGoogleUser.email,
          email_verified: true,
          name: returningGoogleUser.name,
          nonce: nonce2,
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      } as any);

      const loginRes = await agent2
        .get(`/api/auth/google/callback?code=code2&state=${initRes2.body.state}`)
        .set("Accept", "application/json");

      expect(loginRes.status).toBe(200);
      expect(loginRes.body.success).toBe(true);
      expect(loginRes.body.user.id).toBe(originalUserId);

      // Verify authenticated session
      const meRes = await agent2.get("/api/auth/me");
      expect(meRes.status).toBe(200);
      expect(meRes.body.user.id).toBe(originalUserId);
    });
  });

  // =========================================================================
  // 5. Account Conflict Detection & Authenticated Linking Flow
  // =========================================================================
  describe("5. Account Conflict Detection & Safe Password Linking Flow", () => {
    const existingPasswordUser = {
      name: "Pre Existing User",
      email: "preexisting.account@example.com",
      phone: "+91 98401 99999",
      password: "ExistingSecretPass123",
    };
    const conflictingGoogleSub = "google-sub-conflict-303";

    beforeAll(async () => {
      // Register traditional email/password account
      await request(app)
        .post("/api/auth/register")
        .send(existingPasswordUser);
    });

    it("should NOT automatically link accounts on email match: return 409 conflict and store pendingGoogleLink", async () => {
      const agent = request.agent(app);
      const initRes = await agent.get("/api/auth/google?format=json");
      const nonce = new URL(initRes.body.url).searchParams.get("nonce") || undefined;

      vi.spyOn(OAuth2Client.prototype, "getToken").mockResolvedValueOnce({
        tokens: { id_token: "mock.id.token.conflict" },
      } as any);
      vi.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValueOnce({
        getPayload: () => ({
          iss: "accounts.google.com",
          aud: getGoogleClientId(),
          sub: conflictingGoogleSub,
          email: existingPasswordUser.email,
          email_verified: true,
          name: existingPasswordUser.name,
          nonce,
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      } as any);

      const callbackRes = await agent
        .get(`/api/auth/google/callback?code=code_conflict&state=${initRes.body.state}`)
        .set("Accept", "application/json");

      expect(callbackRes.status).toBe(409);
      expect(callbackRes.body.conflict).toBe(true);
      expect(callbackRes.body.code).toBe("ACCOUNT_EXISTS_PASSWORD_REQUIRED");
      expect(callbackRes.body.email).toBe(existingPasswordUser.email.toLowerCase());

      // Verify identity is NOT linked yet
      const fedCheck = await findFederatedIdentity("GOOGLE", conflictingGoogleSub);
      expect(fedCheck).toBeNull();

      // Test linking with WRONG password -> 401
      const wrongPwdRes = await agent
        .post("/api/auth/google/link")
        .send({
          email: existingPasswordUser.email,
          password: "wrongPassword999",
        });
      expect(wrongPwdRes.status).toBe(401);
      expect(wrongPwdRes.body.error).toContain("Invalid email or password");

      // Test linking with CORRECT password -> 200
      const linkRes = await agent
        .post("/api/auth/google/link")
        .send({
          email: existingPasswordUser.email,
          password: existingPasswordUser.password,
        });

      expect(linkRes.status).toBe(200);
      expect(linkRes.body.success).toBe(true);
      expect(linkRes.body.user.email).toBe(existingPasswordUser.email.toLowerCase());

      // Verify federated identity is now linked
      const fedAfter = await findFederatedIdentity("GOOGLE", conflictingGoogleSub);
      expect(fedAfter).not.toBeNull();
      expect(fedAfter!.identity.providerSubject).toBe(conflictingGoogleSub);
      expect(fedAfter!.user.email).toBe(existingPasswordUser.email.toLowerCase());

      // Now verify that logging in with Google works seamlessly for this account
      const agentAfter = request.agent(app);
      const initAfter = await agentAfter.get("/api/auth/google?format=json");
      const nonceAfter = new URL(initAfter.body.url).searchParams.get("nonce") || undefined;

      vi.spyOn(OAuth2Client.prototype, "getToken").mockResolvedValueOnce({
        tokens: { id_token: "mock.id.token.after" },
      } as any);
      vi.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValueOnce({
        getPayload: () => ({
          iss: "accounts.google.com",
          aud: getGoogleClientId(),
          sub: conflictingGoogleSub,
          email: existingPasswordUser.email,
          email_verified: true,
          name: existingPasswordUser.name,
          nonce: nonceAfter,
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      } as any);

      const loginAfterRes = await agentAfter
        .get(`/api/auth/google/callback?code=code_after&state=${initAfter.body.state}`)
        .set("Accept", "application/json");

      expect(loginAfterRes.status).toBe(200);
      expect(loginAfterRes.body.success).toBe(true);
      expect(loginAfterRes.body.user.email).toBe(existingPasswordUser.email.toLowerCase());
    });
  });

  // =========================================================================
  // 6. Role Preservation & Privilege Escalation Prevention
  // =========================================================================
  describe("6. Role Retention & Privilege Escalation Prevention", () => {
    it("should preserve STAFF and ADMIN roles when existing staff/admin accounts link Google", async () => {
      // 1. Create a Staff user directly in-memory / DB
      const staffEmail = "studio.staff.test@newdigitalphotos.com";
      const staffSub = "google-sub-staff-404";
      const staffPassword = "StaffPassword789";

      await request(app).post("/api/auth/register").send({
        name: "Studio Photographer Staff",
        email: staffEmail,
        phone: "+91 94444 44444",
        password: staffPassword,
      });

      // Update role to STAFF
      const memUser = IN_MEMORY_USERS.find(u => u.email === staffEmail.toLowerCase());
      if (memUser) {
        memUser.role = "STAFF";
      }

      // Link Google identity to Staff account
      const staffAgent = request.agent(app);
      const initRes = await staffAgent.get("/api/auth/google?format=json");
      const nonce = new URL(initRes.body.url).searchParams.get("nonce") || undefined;

      vi.spyOn(OAuth2Client.prototype, "getToken").mockResolvedValueOnce({
        tokens: { id_token: "mock.staff.token" },
      } as any);
      vi.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValueOnce({
        getPayload: () => ({
          iss: "accounts.google.com",
          aud: getGoogleClientId(),
          sub: staffSub,
          email: staffEmail,
          email_verified: true,
          name: "Studio Staff",
          nonce,
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      } as any);

      // Trigger conflict
      const confRes = await staffAgent
        .get(`/api/auth/google/callback?code=staff_code&state=${initRes.body.state}`)
        .set("Accept", "application/json");
      expect(confRes.status).toBe(409);

      // Authenticate & link with password
      const linkRes = await staffAgent
        .post("/api/auth/google/link")
        .send({ email: staffEmail, password: staffPassword });
      expect(linkRes.status).toBe(200);
      expect(linkRes.body.user.role).toBe("staff"); // Preserves STAFF!

      // Log in with Google in new agent
      const newAgent = request.agent(app);
      const newInit = await newAgent.get("/api/auth/google?format=json");
      const newNonce = new URL(newInit.body.url).searchParams.get("nonce") || undefined;

      vi.spyOn(OAuth2Client.prototype, "getToken").mockResolvedValueOnce({
        tokens: { id_token: "mock.staff.token.login" },
      } as any);
      vi.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValueOnce({
        getPayload: () => ({
          iss: "accounts.google.com",
          aud: getGoogleClientId(),
          sub: staffSub,
          email: staffEmail,
          email_verified: true,
          name: "Studio Staff",
          nonce: newNonce,
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      } as any);

      const staffLoginRes = await newAgent
        .get(`/api/auth/google/callback?code=staff_code_login&state=${newInit.body.state}`)
        .set("Accept", "application/json");

      expect(staffLoginRes.status).toBe(200);
      expect(staffLoginRes.body.user.role).toBe("STAFF");

      // Verify /api/auth/me retains staff role
      const meRes = await newAgent.get("/api/auth/me");
      expect(meRes.status).toBe(200);
      expect(meRes.body.user.role).toBe("staff");
    });

    it("should strictly assign CUSTOMER role to new Google registrations and reject privilege escalation", async () => {
      const maliciousSub = "google-sub-malicious-505";
      const maliciousEmail = "hacker@example.com";

      const agent = request.agent(app);
      const initRes = await agent.get("/api/auth/google?format=json");
      const maliciousNonce = new URL(initRes.body.url).searchParams.get("nonce") || undefined;

      vi.spyOn(OAuth2Client.prototype, "getToken").mockResolvedValueOnce({
        tokens: { id_token: "mock.malicious.token" },
      } as any);

      // Even if token claims or parameters attempt to supply role=ADMIN
      vi.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValueOnce({
        getPayload: () => ({
          iss: "accounts.google.com",
          aud: getGoogleClientId(),
          sub: maliciousSub,
          email: maliciousEmail,
          email_verified: true,
          name: "Attempted Admin",
          role: "ADMIN", // Fake claim
          nonce: maliciousNonce,
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      } as any);

      const callbackRes = await agent
        .get(`/api/auth/google/callback?code=hacker_code&state=${initRes.body.state}&role=ADMIN`)
        .set("Accept", "application/json");

      expect(callbackRes.status).toBe(201);
      expect(callbackRes.body.user.role).toBe("CUSTOMER"); // Strictly customer!

      const meRes = await agent.get("/api/auth/me");
      expect(meRes.body.user.role).toBe("customer");
    });
  });

  // =========================================================================
  // 7. Direct ID Token Authentication (/api/auth/google/token)
  // =========================================================================
  describe("7. Direct ID Token Authentication (POST /api/auth/google/token)", () => {
    it("should verify valid ID token and return user and session", async () => {
      const directSub = "google-sub-direct-606";
      const directEmail = "direct.user@example.com";

      vi.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValueOnce({
        getPayload: () => ({
          iss: "accounts.google.com",
          aud: getGoogleClientId(),
          sub: directSub,
          email: directEmail,
          email_verified: true,
          name: "Direct User",
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      } as any);

      const agent = request.agent(app);
      const res = await agent
        .post("/api/auth/google/token")
        .send({ idToken: "valid.direct.token" });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.user.email).toBe(directEmail.toLowerCase());
      expect(res.body.user.role).toBe("customer");

      // Verify authenticated session
      const meRes = await agent.get("/api/auth/me");
      expect(meRes.status).toBe(200);
      expect(meRes.body.user.email).toBe(directEmail.toLowerCase());
    });

    it("should reject direct token authentication when idToken is missing", async () => {
      const res = await request(app)
        .post("/api/auth/google/token")
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.error).toContain("required");
    });
  });

  // =========================================================================
  // 8. Cryptographic & Security Claim Validation Failures
  // =========================================================================
  describe("8. Cryptographic & Token Claim Validation Failure Cases", () => {
    it("should reject expired ID token", async () => {
      vi.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValueOnce({
        getPayload: () => ({
          iss: "accounts.google.com",
          aud: getGoogleClientId(),
          sub: "sub-expired",
          email: "expired@example.com",
          email_verified: true,
          exp: Math.floor(Date.now() / 1000) - 300, // Expired 5 mins ago
        }),
      } as any);

      await expect(verifyGoogleIdToken("expired.token")).rejects.toThrow(
        /Google ID token has expired/
      );
    });

    it("should reject ID token with untrusted issuer", async () => {
      vi.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValueOnce({
        getPayload: () => ({
          iss: "https://untrusted-issuer.example.com",
          aud: getGoogleClientId(),
          sub: "sub-issuer",
          email: "issuer@example.com",
          email_verified: true,
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      } as any);

      await expect(verifyGoogleIdToken("bad.issuer.token")).rejects.toThrow(
        /Invalid Google ID token issuer/
      );
    });

    it("should reject ID token with mismatched audience", async () => {
      vi.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValueOnce({
        getPayload: () => ({
          iss: "accounts.google.com",
          aud: "wrong-client-id.apps.googleusercontent.com",
          sub: "sub-aud",
          email: "aud@example.com",
          email_verified: true,
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      } as any);

      await expect(verifyGoogleIdToken("bad.aud.token")).rejects.toThrow(
        /Invalid Google ID token audience/
      );
    });

    it("should reject ID token with unverified email", async () => {
      vi.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValueOnce({
        getPayload: () => ({
          iss: "accounts.google.com",
          aud: getGoogleClientId(),
          sub: "sub-unverified",
          email: "unverified@example.com",
          email_verified: false,
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      } as any);

      await expect(verifyGoogleIdToken("unverified.token")).rejects.toThrow(
        /Google account email address is not verified/
      );
    });

    it("should reject ID token when expected nonce does not match", async () => {
      vi.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValueOnce({
        getPayload: () => ({
          iss: "accounts.google.com",
          aud: getGoogleClientId(),
          sub: "sub-nonce",
          email: "nonce@example.com",
          email_verified: true,
          nonce: "received-nonce-123",
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      } as any);

      await expect(
        verifyGoogleIdToken("mismatched.nonce.token", "expected-nonce-999")
      ).rejects.toThrow(/nonce mismatch/);
    });

    it("should reject ID token missing stable subject claim", async () => {
      vi.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValueOnce({
        getPayload: () => ({
          iss: "accounts.google.com",
          aud: getGoogleClientId(),
          sub: "",
          email: "nosub@example.com",
          email_verified: true,
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      } as any);

      await expect(verifyGoogleIdToken("missing.sub.token")).rejects.toThrow(
        /missing stable subject/
      );
    });
  });

  // =========================================================================
  // 9. Unlink Google Account
  // =========================================================================
  describe("9. Unlink Google Account (POST /api/auth/google/unlink)", () => {
    it("should reject unauthenticated unlink requests with 401", async () => {
      const res = await request(app).post("/api/auth/google/unlink");
      expect(res.status).toBe(401);
    });

    it("should unlink Google account for an authenticated user with a password configured", async () => {
      // 1. Create a user with password and linked Google identity
      const unlinkEmail = "unlink.test@example.com";
      const unlinkSub = "google-sub-unlink-707";
      const unlinkPassword = "UnlinkPassword123";

      const agent = request.agent(app);
      const regRes = await agent.post("/api/auth/register").send({
        name: "Unlink User",
        email: unlinkEmail,
        phone: "+91 97777 77777",
        password: unlinkPassword,
      });
      const userId = regRes.body.user.id;

      // Add federated identity record
      IN_MEMORY_FEDERATED_IDENTITIES.push({
        id: "FI-UNLINK-1",
        userId,
        provider: "GOOGLE",
        providerSubject: unlinkSub,
        email: unlinkEmail,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      // Verify it exists
      const beforeCheck = await findFederatedIdentity("GOOGLE", unlinkSub);
      expect(beforeCheck).not.toBeNull();

      // Call unlink
      const unlinkRes = await agent.post("/api/auth/google/unlink");
      expect(unlinkRes.status).toBe(200);
      expect(unlinkRes.body.success).toBe(true);

      // Verify it was removed
      const afterCheck = await findFederatedIdentity("GOOGLE", unlinkSub);
      expect(afterCheck).toBeNull();
    });

    it("should reject unlinking if user does NOT have a password (prevent account lockout)", async () => {
      // Create user WITHOUT password (pure Google registration)
      const noPwdSub = "google-sub-nopwd-808";
      const noPwdEmail = "nopassword.user@example.com";

      const agent = request.agent(app);
      const initRes = await agent.get("/api/auth/google?format=json");
      const nonce = new URL(initRes.body.url).searchParams.get("nonce") || undefined;

      vi.spyOn(OAuth2Client.prototype, "getToken").mockResolvedValueOnce({
        tokens: { id_token: "mock.nopwd.token" },
      } as any);
      vi.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValueOnce({
        getPayload: () => ({
          iss: "accounts.google.com",
          aud: getGoogleClientId(),
          sub: noPwdSub,
          email: noPwdEmail,
          email_verified: true,
          name: "No Password User",
          nonce,
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      } as any);

      await agent
        .get(`/api/auth/google/callback?code=nopwd_code&state=${initRes.body.state}`)
        .set("Accept", "application/json");

      // Attempt to unlink -> should be rejected because no password exists
      const unlinkRes = await agent.post("/api/auth/google/unlink");
      expect(unlinkRes.status).toBe(400);
      expect(unlinkRes.body.error).toContain("Cannot unlink Google account without a password");
    });
  });

  // =========================================================================
  // 10. Email/Password Regression Testing
  // =========================================================================
  describe("10. Email/Password Auth Regression Verification", () => {
    it("should ensure standard email/password registration, login, session retention, and logout continue working", async () => {
      const regUser = {
        name: "Standard Customer",
        email: "standard.customer@example.com",
        phone: "+91 96666 66666",
        password: "StandardSecret123",
      };

      const agent = request.agent(app);

      // 1. Register
      const regRes = await agent.post("/api/auth/register").send(regUser);
      expect(regRes.status).toBe(201);
      expect(regRes.body.user.email).toBe(regUser.email.toLowerCase());

      // 2. Fetch /api/auth/me
      const meRes = await agent.get("/api/auth/me");
      expect(meRes.status).toBe(200);
      expect(meRes.body.user.email).toBe(regUser.email.toLowerCase());

      // 3. Logout (with CSRF token)
      const csrfRes = await agent.get("/api/auth/csrf");
      const logoutRes = await agent
        .post("/api/auth/logout")
        .set("x-csrf-token", csrfRes.body.csrfToken);
      expect(logoutRes.status).toBe(200);

      // 4. Verify unauthenticated after logout
      const unauthMe = await agent.get("/api/auth/me");
      expect(unauthMe.status).toBe(401);

      // 5. Login
      const loginRes = await agent.post("/api/auth/login").send({
        email: regUser.email,
        password: regUser.password,
      });
      expect(loginRes.status).toBe(200);
      expect(loginRes.body.user.email).toBe(regUser.email.toLowerCase());

      // 6. Verify authenticated again
      const reauthMe = await agent.get("/api/auth/me");
      expect(reauthMe.status).toBe(200);
      expect(reauthMe.body.user.email).toBe(regUser.email.toLowerCase());
    });
  });
});

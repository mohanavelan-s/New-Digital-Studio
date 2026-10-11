import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { app } from "../../server";
import { getJwtSecret } from "../../src/lib/auth";

describe("Phase 2: Authentication, Session Cookies & CSRF Protection API Suite", () => {
  const customerCredentials = {
    name: "Aravind Raman",
    email: "aravind.test@example.com",
    phone: "+91 98401 23456",
    password: "securePassword123",
  };

  const otherCustomerCredentials = {
    name: "Kavitha S",
    email: "kavitha.test@example.com",
    phone: "+91 98401 78910",
    password: "securePassword456",
  };

  let customerAgent: request.Agent;
  let customerCsrfToken: string;
  let customerUser: any;

  beforeAll(async () => {
    customerAgent = request.agent(app);
  });

  describe("User Registration (/api/auth/register)", () => {
    it("should reject registration when required fields are missing", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "missing@example.com" });

      expect(res.status).toBe(400);
      expect(res.body.error).toContain("required");
    });

    it("should reject registration when password is shorter than 6 characters", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Short Pwd",
          email: "short@example.com",
          phone: "9999999999",
          password: "123",
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toContain("at least 6 characters");
    });

    it("should register a new customer, set httpOnly session cookie, and return sanitized user without passwordHash", async () => {
      const res = await customerAgent
        .post("/api/auth/register")
        .send(customerCredentials);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.user).toBeDefined();
      expect(res.body.user.email).toBe(customerCredentials.email);
      expect(res.body.user.role).toBe("customer");
      expect(res.body.user.passwordHash).toBeUndefined();

      // Verify Set-Cookie header contains session cookie
      const cookies = res.headers["set-cookie"];
      expect(cookies).toBeDefined();
      const cookieArr = Array.isArray(cookies) ? cookies : [cookies as string];
      const hasSessionCookie = cookieArr.some(c => c.includes("ndp_session="));
      expect(hasSessionCookie).toBe(true);

      customerUser = res.body.user;
    });

    it("should reject duplicate registration with identical email", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send(customerCredentials);

      expect(res.status).toBe(400);
      expect(res.body.error).toContain("already exists");
    });
  });

  describe("CSRF Protection (/api/auth/csrf)", () => {
    it("should issue a CSRF token and set XSRF-TOKEN cookie", async () => {
      const res = await customerAgent.get("/api/auth/csrf");
      expect(res.status).toBe(200);
      expect(res.body.csrfToken).toBeDefined();
      expect(typeof res.body.csrfToken).toBe("string");

      customerCsrfToken = res.body.csrfToken;

      const cookies = res.headers["set-cookie"];
      expect(cookies).toBeDefined();
      const cookieArr = Array.isArray(cookies) ? cookies : [cookies as string];
      const hasXsrfCookie = cookieArr.some(c => c.includes("XSRF-TOKEN="));
      expect(hasXsrfCookie).toBe(true);
    });

    it("should block session-authenticated mutating request if x-csrf-token header is missing", async () => {
      // customerAgent has the session cookie from registration
      const res = await customerAgent
        .post("/api/auth/update")
        .send({
          id: customerUser.id,
          name: "Hacked Name",
        });

      expect(res.status).toBe(403);
      expect(res.body.error).toContain("CSRF");
    });

    it("should allow session-authenticated mutating request when valid x-csrf-token is supplied", async () => {
      const res = await customerAgent
        .post("/api/auth/update")
        .set("x-csrf-token", customerCsrfToken)
        .send({
          id: customerUser.id,
          name: "Aravind Raman Updated",
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.fullName).toBe("Aravind Raman Updated");
    });
  });

  describe("User Login & Session Lifecycle (/api/auth/login)", () => {
    it("should reject login with wrong password", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({
          email: customerCredentials.email,
          password: "wrongPassword",
        });

      expect(res.status).toBe(401);
      expect(res.body.error).toContain("Invalid email or password");
    });

    it("should reject login with non-existent email", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({
          email: "unknown@example.com",
          password: "anyPassword",
        });

      expect(res.status).toBe(401);
      expect(res.body.error).toContain("Invalid email or password");
    });

    it("should authenticate valid credentials and issue a fresh session cookie", async () => {
      const loginAgent = request.agent(app);
      const res = await loginAgent
        .post("/api/auth/login")
        .send({
          email: customerCredentials.email,
          password: customerCredentials.password,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.email).toBe(customerCredentials.email);

      const cookies = res.headers["set-cookie"];
      expect(cookies).toBeDefined();
      const cookieArr = Array.isArray(cookies) ? cookies : [cookies as string];
      const hasSessionCookie = cookieArr.some(c => c.includes("ndp_session="));
      expect(hasSessionCookie).toBe(true);
    });
  });

  describe("Current Session Identity (/api/auth/me)", () => {
    it("should reject unauthenticated requests with 401", async () => {
      const res = await request(app).get("/api/auth/me");
      expect(res.status).toBe(401);
      expect(res.body.error).toContain("Authentication required");
    });

    it("should return the user profile when authenticated with session cookie", async () => {
      const res = await customerAgent.get("/api/auth/me");
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.email).toBe(customerCredentials.email);
    });

    it("should return the user profile when authenticated with valid Bearer token", async () => {
      const secret = getJwtSecret();
      const token = jwt.sign(
        { id: customerUser.id, email: customerUser.email, role: "CUSTOMER" },
        secret,
        { expiresIn: "1h" }
      );

      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.email).toBe(customerCredentials.email);
    });
  });

  describe("Profile Ownership & Account Update (/api/auth/update)", () => {
    let otherUser: any;

    beforeAll(async () => {
      const regRes = await request(app)
        .post("/api/auth/register")
        .send(otherCustomerCredentials);
      otherUser = regRes.body.user;
    });

    it("should reject customer A trying to update customer B's profile with 403 Forbidden", async () => {
      const res = await customerAgent
        .post("/api/auth/update")
        .set("x-csrf-token", customerCsrfToken)
        .send({
          id: otherUser.id,
          name: "Attacker Takeover",
        });

      expect(res.status).toBe(403);
      expect(res.body.error).toContain("cannot update another user's profile");
    });
  });

  describe("Session Logout (/api/auth/logout)", () => {
    it("should destroy session and clear session cookie on logout", async () => {
      const res = await customerAgent
        .post("/api/auth/logout")
        .set("x-csrf-token", customerCsrfToken);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      // Verify that subsequent call to /api/auth/me is unauthenticated
      const meRes = await customerAgent.get("/api/auth/me");
      expect(meRes.status).toBe(401);
    });
  });
});

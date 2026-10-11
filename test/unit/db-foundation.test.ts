import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { getValidatedDatabaseUrl, checkDatabaseHealth } from "../../src/lib/db";
import { Prisma } from "@prisma/client";

describe("Phase 1: Database Foundation & Configuration Security", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe("TLS & Production Database Configuration Validation", () => {
    it("should allow empty DATABASE_URL in non-production environments for local testing", () => {
      delete process.env.DATABASE_URL;
      process.env.NODE_ENV = "development";
      expect(getValidatedDatabaseUrl()).toBe("");
    });

    it("should throw a fatal configuration error if DATABASE_URL is missing in production", () => {
      delete process.env.DATABASE_URL;
      process.env.NODE_ENV = "production";
      expect(() => getValidatedDatabaseUrl()).toThrow(/FATAL: DATABASE_URL environment variable is required in production/);
    });

    it("should enforce TLS by appending sslmode=require for remote hosts in production when missing", () => {
      process.env.DATABASE_URL = "postgresql://studio_user:secure_pwd@rds.amazonaws.com:5432/new_digital_studio";
      process.env.NODE_ENV = "production";
      const validated = getValidatedDatabaseUrl();
      expect(validated).toContain("sslmode=require");
      expect(validated).toBe("postgresql://studio_user:secure_pwd@rds.amazonaws.com:5432/new_digital_studio?sslmode=require");
    });

    it("should preserve existing sslmode=require parameters in production", () => {
      process.env.DATABASE_URL = "postgresql://studio_user:secure_pwd@rds.amazonaws.com:5432/new_digital_studio?sslmode=require";
      process.env.NODE_ENV = "production";
      const validated = getValidatedDatabaseUrl();
      expect(validated).toBe("postgresql://studio_user:secure_pwd@rds.amazonaws.com:5432/new_digital_studio?sslmode=require");
    });

    it("should preserve localhost connections in development without forcing remote TLS flags", () => {
      process.env.DATABASE_URL = "postgresql://user:pass@localhost:5432/testdb";
      process.env.NODE_ENV = "development";
      const validated = getValidatedDatabaseUrl();
      expect(validated).toBe("postgresql://user:pass@localhost:5432/testdb");
    });
  });

  describe("Prisma Schema & Model Declarations", () => {
    it("should have Prisma models defined for User, FederatedIdentity, Session, and GmailConnection", () => {
      const dmmf = Prisma.dmmf;
      const modelNames = dmmf.datamodel.models.map(m => m.name);

      expect(modelNames).toContain("User");
      expect(modelNames).toContain("FederatedIdentity");
      expect(modelNames).toContain("Session");
      expect(modelNames).toContain("GmailConnection");
      expect(modelNames).toContain("Booking");
      expect(modelNames).toContain("Service");
      expect(modelNames).toContain("Order");
      expect(modelNames).toContain("Email");
    });

    it("should allow passwordHash to be optional in User model for Google-only sign-in accounts", () => {
      const userModel = Prisma.dmmf.datamodel.models.find(m => m.name === "User");
      expect(userModel).toBeDefined();
      const passwordField = userModel?.fields.find(f => f.name === "passwordHash");
      expect(passwordField).toBeDefined();
      expect(passwordField?.isRequired).toBe(false);
    });

    it("should enforce unique constraint on provider and providerSubject in FederatedIdentity", () => {
      const identityModel = Prisma.dmmf.datamodel.models.find(m => m.name === "FederatedIdentity");
      expect(identityModel).toBeDefined();

      const uniqueIndex = identityModel?.uniqueFields?.some(fields =>
        fields.includes("provider") && fields.includes("providerSubject")
      );
      expect(uniqueIndex).toBe(true);
    });

    it("should define persistent Session model with sid, sess, and expire fields", () => {
      const sessionModel = Prisma.dmmf.datamodel.models.find(m => m.name === "Session");
      expect(sessionModel).toBeDefined();

      const fieldNames = sessionModel?.fields.map(f => f.name);
      expect(fieldNames).toContain("sid");
      expect(fieldNames).toContain("sess");
      expect(fieldNames).toContain("expire");
    });

    it("should define GmailConnection model with encryptedRefreshToken, status, keyVersion, and scopes", () => {
      const gmailModel = Prisma.dmmf.datamodel.models.find(m => m.name === "GmailConnection");
      expect(gmailModel).toBeDefined();

      const fieldNames = gmailModel?.fields.map(f => f.name);
      expect(fieldNames).toContain("mailboxEmail");
      expect(fieldNames).toContain("status");
      expect(fieldNames).toContain("scopes");
      expect(fieldNames).toContain("encryptedRefreshToken");
      expect(fieldNames).toContain("keyVersion");
      expect(fieldNames).toContain("connectedAt");
      expect(fieldNames).toContain("lastSyncAt");
    });
  });

  describe("Health Check Behavior When Database Offline", () => {
    it("should return healthy=false when DATABASE_URL is not configured", async () => {
      delete process.env.DATABASE_URL;
      const health = await checkDatabaseHealth();
      expect(health.healthy).toBe(false);
      expect(health.error).toContain("DATABASE_URL is not configured");
    });
  });
});

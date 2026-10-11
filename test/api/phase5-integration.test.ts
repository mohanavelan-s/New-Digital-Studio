import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import request from "supertest";
import { app } from "../../server";
import {
  getAuroraConfig,
  generateAuroraIamToken,
  getRdsCaBundlePath,
  getRdsCaCert,
  isDatabaseConfigured,
  getValidatedDatabaseUrl,
  getPrismaDatasourceUrl,
  getOrCreatePgPool,
  createPrismaClient,
  checkDatabaseHealth,
  disconnectDatabase
} from "../../src/lib/db";
import {
  createSessionMiddleware,
  findUserByEmail,
  findUserById,
  createNewUser
} from "../../src/lib/auth";
import {
  findFederatedIdentity,
  findFederatedIdentityByUserId,
  linkGoogleIdentityToUser
} from "../../src/lib/googleAuth";

describe("Phase 5: Aurora IAM, Fail-Closed Security & App Runner Readiness", () => {
  const originalEnv = { ...process.env };

  beforeEach(async () => {
    process.env = { ...originalEnv };
    await disconnectDatabase();
  });

  afterEach(async () => {
    process.env = { ...originalEnv };
    await disconnectDatabase();
    vi.restoreAllMocks();
  });

  describe("1. Aurora IAM Configuration, Driver Adapter & CA Certificate Verification", () => {
    it("should resolve Aurora configuration from explicit environment variables", () => {
      process.env.AURORA_ENDPOINT = "cluster-VIUPQUYRR5ZG4CKY3DXPO4FIL4.us-east-1.rds.amazonaws.com";
      process.env.AURORA_PORT = "5432";
      process.env.AURORA_USER = "new_digital_studio_app";
      process.env.AURORA_DATABASE = "postgres";
      process.env.AWS_REGION = "us-east-1";

      const config = getAuroraConfig();
      expect(config).not.toBeNull();
      expect(config?.hostname).toBe("cluster-VIUPQUYRR5ZG4CKY3DXPO4FIL4.us-east-1.rds.amazonaws.com");
      expect(config?.port).toBe(5432);
      expect(config?.username).toBe("new_digital_studio_app");
      expect(config?.database).toBe("postgres");
      expect(config?.region).toBe("us-east-1");
    });

    it("should extract Aurora configuration from standard DATABASE_URL if dedicated vars unset", () => {
      delete process.env.AURORA_ENDPOINT;
      delete process.env.DATABASE_HOST;
      process.env.DATABASE_URL = "postgresql://new_digital_studio_app:secret@aurora-db.us-east-1.rds.amazonaws.com:5432/postgres?sslmode=require";

      const config = getAuroraConfig();
      expect(config).not.toBeNull();
      expect(config?.hostname).toBe("aurora-db.us-east-1.rds.amazonaws.com");
      expect(config?.port).toBe(5432);
      expect(config?.username).toBe("new_digital_studio_app");
      expect(config?.database).toBe("postgres");
    });

    it("should locate and load the AWS RDS Global CA bundle from certs/global-bundle.pem", () => {
      const caPath = getRdsCaBundlePath();
      expect(caPath).toContain("global-bundle.pem");

      const caCert = getRdsCaCert();
      expect(caCert).toBeDefined();
      expect(caCert).toContain("BEGIN CERTIFICATE");
    });

    it("should generate a valid IAM auth token using Signer options (offline AWS SDK test with mock credentials)", async () => {
      // NOTE: This verifies the AWS SDK RDS Signer token generation algorithm offline without connecting to live Aurora
      process.env.AWS_REGION = "us-east-1";
      process.env.AWS_ACCESS_KEY_ID = "ASIA_MOCK_ACCESS_KEY_FOR_TESTS";
      process.env.AWS_SECRET_ACCESS_KEY = "mock_secret_key_for_tests";
      process.env.AWS_SESSION_TOKEN = "mock_session_token_for_tests";

      const token = await generateAuroraIamToken({
        hostname: "cluster-mock.us-east-1.rds.amazonaws.com",
        port: 5432,
        username: "new_digital_studio_app",
        region: "us-east-1",
      });

      expect(typeof token).toBe("string");
      expect(token.length).toBeGreaterThan(20);
      expect(token).toContain("cluster-mock.us-east-1.rds.amazonaws.com");
      expect(token).toContain("new_digital_studio_app");
      expect(token).toContain("X-Amz-Signature");
    });

    it("should enable isDatabaseConfigured() when AURORA_IAM_AUTH=true without requiring DATABASE_URL", () => {
      delete process.env.DATABASE_URL;
      process.env.AURORA_IAM_AUTH = "true";
      expect(isDatabaseConfigured()).toBe(true);
    });

    it("should wire PrismaClient through @prisma/adapter-pg without requiring DATABASE_URL when AURORA_IAM_AUTH=true", () => {
      delete process.env.DATABASE_URL;
      process.env.AURORA_IAM_AUTH = "true";
      process.env.AURORA_ENDPOINT = "cluster-test.us-east-1.rds.amazonaws.com";

      const client = createPrismaClient();
      expect(client).toBeDefined();
      expect(typeof client.$queryRaw).toBe("function");
    });

    it("should configure pg.Pool with 600-second connection lifetime and dynamic IAM password callback when AURORA_IAM_AUTH=true", () => {
      delete process.env.DATABASE_URL;
      process.env.AURORA_IAM_AUTH = "true";
      process.env.AURORA_ENDPOINT = "cluster-test.us-east-1.rds.amazonaws.com";
      process.env.DB_POOL_MAX = "12";

      const pool = getOrCreatePgPool();
      expect(pool).toBeDefined();
      expect(pool.options.max).toBe(12);
      expect(pool.options.maxLifetimeSeconds).toBe(600);
      expect(typeof pool.options.password).toBe("function");
    });

    it("should append connection_limit=20&pool_timeout=10 to Prisma datasource URL in production", () => {
      process.env.NODE_ENV = "production";
      process.env.DATABASE_URL = "postgresql://user:pass@remote.rds.amazonaws.com:5432/studio?sslmode=require";

      const prismaUrl = getPrismaDatasourceUrl();
      expect(prismaUrl).toContain("sslmode=require");
      expect(prismaUrl).toContain("connection_limit=20");
      expect(prismaUrl).toContain("pool_timeout=10");
    });
  });

  describe("2. Application Health & Readiness Probes (AWS App Runner)", () => {
    it("should respond 200 OK to GET /health (Liveness Probe)", async () => {
      const res = await request(app).get("/health");
      expect(res.status).toBe(200);
      expect(res.body.status).toBe("ok");
      expect(res.body.timestamp).toBeDefined();
    });

    it("should respond 200 OK to GET /api/health (Liveness Probe Alias)", async () => {
      const res = await request(app).get("/api/health");
      expect(res.status).toBe(200);
      expect(res.body.status).toBe("ok");
      expect(res.body.timestamp).toBeDefined();
    });

    it("should report healthy=false when database is offline without throwing unhandled rejection", async () => {
      delete process.env.DATABASE_URL;
      delete process.env.AURORA_IAM_AUTH;

      const health = await checkDatabaseHealth();
      expect(health.healthy).toBe(false);
      expect(health.error).toBeDefined();
    });

    it("should return 503 on GET /ready when database is unconfigured", async () => {
      delete process.env.DATABASE_URL;
      delete process.env.AURORA_IAM_AUTH;

      const res = await request(app).get("/ready");
      expect(res.status).toBe(503);
      expect(res.body.status).toBe("unavailable");
      expect(res.body.database.healthy).toBe(false);
    });

    it("should return 503 on GET /api/ready when database is unconfigured", async () => {
      delete process.env.DATABASE_URL;
      delete process.env.AURORA_IAM_AUTH;

      const res = await request(app).get("/api/ready");
      expect(res.status).toBe(503);
      expect(res.body.status).toBe("unavailable");
      expect(res.body.database.healthy).toBe(false);
    });
  });

  describe("3. Production Fail-Closed Security Guardrails", () => {
    it("should fail closed in production if DATABASE_URL is missing during session middleware initialization", () => {
      process.env.NODE_ENV = "production";
      process.env.SESSION_SECRET = "production_super_secure_32_byte_secret_hex!";
      delete process.env.DATABASE_URL;
      delete process.env.AURORA_IAM_AUTH;

      expect(() => createSessionMiddleware()).toThrowError(/FATAL: DATABASE_URL/);
    });

    it("should fail closed in production if SESSION_SECRET is missing", () => {
      process.env.NODE_ENV = "production";
      delete process.env.SESSION_SECRET;

      expect(() => createSessionMiddleware()).toThrowError(/FATAL: SESSION_SECRET/);
    });

    it("should fail closed in production when AURORA_IAM_AUTH=true but Aurora endpoint is missing", () => {
      process.env.NODE_ENV = "production";
      delete process.env.DATABASE_URL;
      process.env.AURORA_IAM_AUTH = "true";
      delete process.env.AURORA_ENDPOINT;
      delete process.env.DATABASE_HOST;

      expect(() => getOrCreatePgPool()).toThrowError(
        /FATAL: AURORA_IAM_AUTH is enabled but Aurora endpoint/
      );
    });

    it("should fail closed in production if RDS CA bundle is missing or invalid", () => {
      process.env.NODE_ENV = "production";
      process.env.RDS_CA_BUNDLE_PATH = "/nonexistent/invalid-bundle.pem";

      expect(() => getRdsCaCert()).toThrowError(
        /FATAL: (Failed to read RDS CA bundle|AWS RDS CA bundle is missing)/
      );
    });

    it("should fail closed in production during findUserByEmail if database is unconfigured", async () => {
      process.env.NODE_ENV = "production";
      delete process.env.DATABASE_URL;
      delete process.env.AURORA_IAM_AUTH;

      await expect(findUserByEmail("customer@test.com")).rejects.toThrowError(
        /FATAL: DATABASE_URL is required in production/
      );
    });

    it("should fail closed in production during findUserById if database is unconfigured", async () => {
      process.env.NODE_ENV = "production";
      delete process.env.DATABASE_URL;
      delete process.env.AURORA_IAM_AUTH;

      await expect(findUserById("user-123")).rejects.toThrowError(
        /FATAL: DATABASE_URL is required in production/
      );
    });

    it("should fail closed in production during createNewUser if database is unconfigured", async () => {
      process.env.NODE_ENV = "production";
      delete process.env.DATABASE_URL;
      delete process.env.AURORA_IAM_AUTH;

      await expect(
        createNewUser({
          fullName: "Test User",
          email: "test.failclosed@example.com",
          password: "password123!",
        })
      ).rejects.toThrowError(/FATAL: DATABASE_URL is required in production/);
    });

    it("should fail closed in production during findFederatedIdentity if database is unconfigured", async () => {
      process.env.NODE_ENV = "production";
      delete process.env.DATABASE_URL;
      delete process.env.AURORA_IAM_AUTH;

      await expect(
        findFederatedIdentity("GOOGLE", "google-sub-12345")
      ).rejects.toThrowError(/FATAL: DATABASE_URL is required in production/);
    });

    it("should fail closed in production during linkGoogleIdentityToUser if database is unconfigured", async () => {
      process.env.NODE_ENV = "production";
      delete process.env.DATABASE_URL;
      delete process.env.AURORA_IAM_AUTH;

      await expect(
        linkGoogleIdentityToUser({
          userId: "user-123",
          providerSubject: "google-sub-12345",
          email: "google.user@example.com",
        })
      ).rejects.toThrowError(/FATAL: DATABASE_URL is required in production/);
    });
  });

  describe("4. Connection Pool Limits & Disconnect Lifecycle", () => {
    it("should initialize pg.Pool with bounded pool size and connection timeouts", () => {
      process.env.DATABASE_URL = "postgresql://user:pass@localhost:5432/test";
      process.env.DB_POOL_MAX = "15";

      const pool = getOrCreatePgPool();
      expect(pool).toBeDefined();
      expect(pool.options.max).toBe(15);
      expect(pool.options.idleTimeoutMillis).toBe(30000);
      expect(pool.options.connectionTimeoutMillis).toBe(10000);
    });

    it("should disconnect cleanly when disconnectDatabase is invoked", async () => {
      await expect(disconnectDatabase()).resolves.toBeUndefined();
    });
  });

  describe("5. Catalog Services & Core API Verification", () => {
    it("should return catalog services on GET /api/services", async () => {
      const res = await request(app).get("/api/services");
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);

      const passportService = res.body.find((s: any) => s.id === "passport-photo");
      expect(passportService).toBeDefined();
      expect(passportService.category).toBe("Photo Services");
      expect(passportService.price).toBe(150);
    });
  });
});

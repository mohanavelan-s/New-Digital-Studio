import { PrismaClient, Prisma } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import fsSync from "fs";
import path from "path";
import { Signer } from "@aws-sdk/rds-signer";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";

export interface AuroraIamConfig {
  hostname: string;
  port: number;
  username: string;
  database: string;
  region: string;
}

/**
 * Path to AWS RDS Global CA bundle.
 */
export function getRdsCaBundlePath(): string {
  const customPath = process.env.RDS_CA_BUNDLE_PATH;
  if (customPath && customPath.trim() !== "") {
    return customPath.trim();
  }
  const defaultPath = path.join(process.cwd(), "certs", "global-bundle.pem");
  if (fsSync.existsSync(defaultPath)) {
    return defaultPath;
  }
  return "";
}

/**
 * Returns CA bundle certificate string if file is present and valid.
 * In production, fails closed with an actionable error if the CA bundle is missing, unreadable, or invalid.
 */
export function getRdsCaCert(): string | undefined {
  const certPath = getRdsCaBundlePath();
  if (certPath) {
    try {
      if (!fsSync.existsSync(certPath)) {
        throw new Error(`File does not exist at '${certPath}'`);
      }
      const content = fsSync.readFileSync(certPath, "utf8");
      if (content && content.includes("BEGIN CERTIFICATE")) {
        return content;
      }
      throw new Error(`RDS CA bundle at '${certPath}' does not contain valid PEM certificates.`);
    } catch (e: any) {
      if (process.env.NODE_ENV === "production") {
        throw new Error(
          `FATAL: Failed to read RDS CA bundle from '${certPath}': ${e.message}. ` +
          "Strict TLS verification requires a valid AWS RDS CA bundle."
        );
      }
      console.warn("Warning: Could not read RDS CA bundle from", certPath, e);
    }
  } else if (process.env.NODE_ENV === "production") {
    throw new Error(
      "FATAL: AWS RDS CA bundle is missing in production. " +
      "Expected certificate bundle at RDS_CA_BUNDLE_PATH or certs/global-bundle.pem. " +
      "Strict TLS certificate verification requires a valid AWS RDS CA bundle."
    );
  }
  return undefined;
}

/**
 * Parse Aurora connection details from dedicated environment variables or DATABASE_URL.
 */
export function getAuroraConfig(): AuroraIamConfig | null {
  const endpoint = process.env.AURORA_ENDPOINT || process.env.DATABASE_HOST;
  const username = process.env.AURORA_USER || process.env.DATABASE_USER || "new_digital_studio_app";
  const database = process.env.AURORA_DATABASE || process.env.DATABASE_NAME || "postgres";
  const port = parseInt(process.env.AURORA_PORT || process.env.DATABASE_PORT || "5432", 10);
  const region = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || "us-east-1";

  if (endpoint && endpoint.trim() !== "") {
    return {
      hostname: endpoint.trim(),
      port: isNaN(port) ? 5432 : port,
      username: username.trim(),
      database: database.trim(),
      region: region.trim(),
    };
  }

  // Parse from DATABASE_URL if available
  const dbUrl = process.env.DATABASE_URL;
  if (dbUrl && dbUrl.trim() !== "") {
    try {
      const parsed = new URL(dbUrl.trim());
      if (parsed.hostname) {
        return {
          hostname: parsed.hostname,
          port: parsed.port ? parseInt(parsed.port, 10) : 5432,
          username: parsed.username ? decodeURIComponent(parsed.username) : username,
          database: parsed.pathname ? parsed.pathname.replace(/^\//, "") : database,
          region,
        };
      }
    } catch {
      // not a standard URL format
    }
  }

  return null;
}

/**
 * Generates an AWS Aurora RDS IAM authentication token with a 15-minute TTL.
 */
export async function generateAuroraIamToken(configOverride?: Partial<AuroraIamConfig>): Promise<string> {
  const resolved = getAuroraConfig();
  const config: AuroraIamConfig = {
    hostname: configOverride?.hostname || resolved?.hostname || "127.0.0.1",
    port: configOverride?.port || resolved?.port || 5432,
    username: configOverride?.username || resolved?.username || "new_digital_studio_app",
    database: configOverride?.database || resolved?.database || "postgres",
    region: configOverride?.region || resolved?.region || "us-east-1",
  };

  const signer = new Signer({
    hostname: config.hostname,
    port: config.port,
    username: config.username,
    region: config.region,
    credentials: fromNodeProviderChain(),
  });

  return await signer.getAuthToken();
}

/**
 * Checks whether database connectivity is enabled in the current configuration.
 */
export function isDatabaseConfigured(): boolean {
  if (process.env.AURORA_IAM_AUTH === "true") {
    return true;
  }
  const url = process.env.DATABASE_URL;
  return Boolean(url && url.trim() !== "");
}

/**
 * Validates and normalizes DATABASE_URL with TLS requirements.
 */
export function getValidatedDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url || url.trim() === "") {
    if (process.env.NODE_ENV === "production" && process.env.AURORA_IAM_AUTH !== "true") {
      throw new Error(
        "FATAL: DATABASE_URL environment variable is required in production. " +
        "Process-local fallback is disabled."
      );
    }
    return "";
  }

  const trimmed = url.trim();

  // In production, ensure encrypted TLS connection
  if (process.env.NODE_ENV === "production") {
    const isLocalhost = trimmed.includes("localhost") || trimmed.includes("127.0.0.1");
    if (!isLocalhost) {
      if (!trimmed.includes("sslmode=") && !trimmed.includes("ssl=true")) {
        const delimiter = trimmed.includes("?") ? "&" : "?";
        return `${trimmed}${delimiter}sslmode=require`;
      }
    }
  }

  return trimmed;
}

/**
 * Returns datasource URL formatted for Prisma connection pooling if a static URL is used.
 */
export function getPrismaDatasourceUrl(): string {
  const base = getValidatedDatabaseUrl();
  if (!base) return "";
  if (process.env.NODE_ENV === "production" && !base.includes("connection_limit=")) {
    const delimiter = base.includes("?") ? "&" : "?";
    return `${base}${delimiter}connection_limit=20&pool_timeout=10`;
  }
  return base;
}

// Global singletons for connection management across hot reloads and worker cycles
declare global {
  var __prismaClientInstance: PrismaClient | undefined;
  var __sharedPgPoolInstance: pg.Pool | undefined;
}

/**
 * Returns a shared, bounded PostgreSQL connection pool.
 * If AURORA_IAM_AUTH is true, configures dynamic IAM token generation with 10-minute rotation.
 * In production, strictly enforces TLS certificate verification with zero insecure fallback.
 */
export function getOrCreatePgPool(): pg.Pool {
  if (global.__sharedPgPoolInstance) {
    return global.__sharedPgPoolInstance;
  }

  const isProduction = process.env.NODE_ENV === "production";
  const isIamAuth = process.env.AURORA_IAM_AUTH === "true";
  const poolMax = parseInt(process.env.DB_POOL_MAX || "20", 10);

  let poolConfig: pg.PoolConfig;

  if (isIamAuth) {
    const config = getAuroraConfig();
    if (!config || !config.hostname) {
      throw new Error(
        "FATAL: AURORA_IAM_AUTH is enabled but Aurora endpoint/configuration could not be resolved. " +
        "Ensure AURORA_ENDPOINT (or DATABASE_HOST) and AWS_REGION are configured."
      );
    }

    const caCert = getRdsCaCert();
    if (isProduction && !caCert) {
      throw new Error(
        "FATAL: AWS RDS CA bundle is required in production for Aurora IAM TLS verification."
      );
    }

    poolConfig = {
      host: config.hostname,
      port: config.port,
      user: config.username,
      database: config.database,
      password: async () => {
        return await generateAuroraIamToken(config);
      },
      ssl: caCert
        ? { rejectUnauthorized: true, ca: caCert }
        : isProduction
        ? { rejectUnauthorized: true }
        : undefined,
      max: poolMax,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
      // Recycle pooled connections at 10 minutes (well before the 15-minute IAM token TTL)
      maxLifetimeSeconds: 600,
    };
  } else {
    const dbUrl = process.env.DATABASE_URL?.trim();
    if (!dbUrl) {
      if (isProduction) {
        throw new Error(
          "FATAL: Database configuration (DATABASE_URL or AURORA_IAM_AUTH) is required in production. " +
          "Process-local fallback is disabled."
        );
      }
      poolConfig = {
        max: poolMax,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 10000,
      };
    } else {
      const isLocalhost = dbUrl.includes("localhost") || dbUrl.includes("127.0.0.1");
      let sslConfig: pg.ConnectionConfig["ssl"] = undefined;

      if (isProduction || !isLocalhost) {
        const caCert = getRdsCaCert();
        if (caCert) {
          sslConfig = { rejectUnauthorized: true, ca: caCert };
        } else if (isProduction) {
          throw new Error(
            "FATAL: AWS RDS CA bundle is required in production for remote PostgreSQL TLS verification."
          );
        } else {
          sslConfig = { rejectUnauthorized: true };
        }
      }

      poolConfig = {
        connectionString: dbUrl,
        ssl: sslConfig,
        max: poolMax,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 10000,
      };
    }
  }

  const pool = new pg.Pool(poolConfig);

  pool.on("error", (err) => {
    console.error("Unexpected error on idle pg.Pool client:", err);
  });

  global.__sharedPgPoolInstance = pool;
  return pool;
}

/**
 * Creates a PrismaClient wired to the shared PostgreSQL pool via @prisma/adapter-pg.
 */
export function createPrismaClient(): PrismaClient {
  const isProduction = process.env.NODE_ENV === "production";
  const configured = isDatabaseConfigured();

  if (configured) {
    const pool = getOrCreatePgPool();
    const adapter = new PrismaPg(pool);
    return new PrismaClient({
      adapter,
      log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
    });
  }

  if (isProduction) {
    throw new Error(
      "FATAL: Database configuration (DATABASE_URL or AURORA_IAM_AUTH) is required in production. " +
      "Process-local fallback is disabled."
    );
  }

  return new PrismaClient({
    log: ["error"],
  });
}

/**
 * Returns or creates the singleton PrismaClient instance.
 */
export function getPrismaClient(): PrismaClient {
  if (!global.__prismaClientInstance) {
    global.__prismaClientInstance = createPrismaClient();
  }
  return global.__prismaClientInstance;
}

/**
 * Exported Prisma client proxy that lazily resolves to the active PrismaClient
 * backed by the @prisma/adapter-pg driver adapter.
 */
const dummyPrismaTarget = Object.create(PrismaClient.prototype);
export const prisma: PrismaClient = new Proxy(dummyPrismaTarget, {
  get(_target, prop, receiver) {
    const client = getPrismaClient();
    const value = Reflect.get(client, prop, receiver);
    if (typeof value === "function") {
      return value.bind(client);
    }
    return value;
  },
});

export interface DatabaseHealthResult {
  healthy: boolean;
  latencyMs?: number;
  error?: string;
}

/**
 * Health check probe for PostgreSQL connectivity.
 * Executes SELECT 1 through the exact same Prisma driver adapter used by application queries.
 */
export async function checkDatabaseHealth(): Promise<DatabaseHealthResult> {
  const start = Date.now();
  try {
    if (!isDatabaseConfigured()) {
      return {
        healthy: false,
        error: "DATABASE_URL is not configured (neither DATABASE_URL nor AURORA_IAM_AUTH is set)",
      };
    }

    await prisma.$queryRaw(Prisma.sql`SELECT 1 as ping`);
    const latencyMs = Date.now() - start;
    return {
      healthy: true,
      latencyMs,
    };
  } catch (err: any) {
    return {
      healthy: false,
      latencyMs: Date.now() - start,
      error: err.message || "Database health ping failed",
    };
  }
}

/**
 * Startup assertion: In production, verify that database is reachable.
 * Halts process if configuration is invalid or connection fails.
 */
export async function assertDatabaseConnectionOnStartup(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    console.log("Checking production PostgreSQL database connectivity...");
    const health = await checkDatabaseHealth();
    if (!health.healthy) {
      console.error("FATAL: Production database connection failed on startup:", health.error);
      process.exit(1);
    }
    console.log(`Production PostgreSQL connected successfully (${health.latencyMs}ms latency).`);
  }
}

/**
 * Graceful database disconnect: drains pooled connections and shuts down Prisma.
 */
export async function disconnectDatabase(): Promise<void> {
  try {
    if (global.__sharedPgPoolInstance) {
      await global.__sharedPgPoolInstance.end();
      global.__sharedPgPoolInstance = undefined;
    }
    if (global.__prismaClientInstance) {
      await global.__prismaClientInstance.$disconnect();
      global.__prismaClientInstance = undefined;
    }
  } catch (err) {
    console.warn("Error during database disconnect:", err);
  }
}

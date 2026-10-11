import { Request, Response, NextFunction } from "express";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import pg from "pg";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma, getOrCreatePgPool } from "./db";

export type UserRole = "CUSTOMER" | "ADMIN" | "STAFF";

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  phone?: string | null;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

declare module "express-session" {
  interface SessionData {
    userId?: string;
    userRole?: UserRole;
    userEmail?: string;
    csrfSecret?: string;
    oauthState?: string;
    oauthNonce?: string;
    oauthPurpose?: string;
    oauthCreatedAt?: number;
  }
}

// In-Memory fallback store for development & tests when PostgreSQL is offline
export const IN_MEMORY_USERS: Array<{
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  passwordHash: string | null;
  role: UserRole;
  createdAt: string;
}> = [];

/**
 * Normalizes email address for consistent comparison and storage.
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Returns the session secret from environment, throwing an error in production if missing.
 */
export function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.trim() === "") {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "FATAL: SESSION_SECRET environment variable is required in production. " +
        "Hardcoded fallback secrets are forbidden."
      );
    }
    // Safe ephemeral secret for local development / test runs only
    return "dev_ephemeral_session_secret_" + (process.env.NODE_ENV || "test");
  }
  return secret.trim();
}

/**
 * Returns JWT secret if configured, or fails in production.
 */
export function getJwtSecret(): string | null {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim() === "") {
    if (process.env.NODE_ENV === "production") {
      return null;
    }
    return "dev_jwt_secret_" + (process.env.NODE_ENV || "test");
  }
  return secret.trim();
}

/**
 * Creates the Express session middleware configured for PostgreSQL (via connect-pg-simple)
 * or falls back to MemoryStore in development/test if DATABASE_URL is unset.
 */
export function createSessionMiddleware(): any {
  const secret = getSessionSecret();
  const isProduction = process.env.NODE_ENV === "production";
  const databaseUrl = process.env.DATABASE_URL;
  const isIamAuth = process.env.AURORA_IAM_AUTH === "true";

  let store: any;
  const isConfigured = Boolean((databaseUrl && databaseUrl.trim() !== "") || isIamAuth);

  if (isProduction && !isConfigured) {
    throw new Error(
      "FATAL: DATABASE_URL (or AURORA_IAM_AUTH configuration) is required in production for persistent session storage. " +
      "Process-local in-memory session store is strictly forbidden in production."
    );
  }

  if (isConfigured) {
    const PgSession = connectPgSimple(session);
    const pool = getOrCreatePgPool();

    store = new PgSession({
      pool,
      tableName: "sessions",
      createTableIfMissing: false, // Managed by Prisma migrations
      pruneSessionInterval: 60 * 15, // Prune expired sessions every 15 minutes
    });

    store.on("error", (err: any) => {
      console.error("Critical: Persistent PostgreSQL session store error:", err);
    });
  }

  if (isProduction && !store) {
    throw new Error(
      "FATAL: Persistent PostgreSQL session store failed to initialize in production. " +
      "Process-local in-memory session store is strictly forbidden in production."
    );
  }

  const cookieName = isProduction ? "__Host-ndp_session" : "ndp_session";

  return session({
    name: cookieName,
    secret,
    resave: false,
    saveUninitialized: false,
    store,
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    },
  });
}

/**
 * User Service: Find user by normalized email.
 */
export async function findUserByEmail(email: string): Promise<AuthenticatedUser & { passwordHash: string | null } | null> {
  const normalized = normalizeEmail(email);
  const isProduction = process.env.NODE_ENV === "production";

  if (process.env.DATABASE_URL || process.env.AURORA_IAM_AUTH === "true") {
    try {
      const user = await prisma.user.findUnique({
        where: { email: normalized },
      });
      if (user) {
        return {
          id: user.id,
          email: user.email,
          role: user.role as UserRole,
          fullName: user.fullName,
          phone: user.phone,
          passwordHash: user.passwordHash,
        };
      }
      if (isProduction) {
        return null;
      }
    } catch (err: any) {
      if (isProduction) {
        throw new Error("FATAL: Production database error during findUserByEmail: " + err.message);
      }
      console.warn("Database lookup failed, checking in-memory fallback:", err);
    }
  }

  if (isProduction) {
    throw new Error("FATAL: DATABASE_URL is required in production. In-memory user fallback is disabled.");
  }

  const inMem = IN_MEMORY_USERS.find(u => u.email === normalized);
  if (inMem) {
    return {
      id: inMem.id,
      email: inMem.email,
      role: inMem.role,
      fullName: inMem.fullName,
      phone: inMem.phone,
      passwordHash: inMem.passwordHash,
    };
  }

  return null;
}

/**
 * User Service: Find user by ID.
 */
export async function findUserById(id: string): Promise<AuthenticatedUser | null> {
  const isProduction = process.env.NODE_ENV === "production";

  if (process.env.DATABASE_URL || process.env.AURORA_IAM_AUTH === "true") {
    try {
      const user = await prisma.user.findUnique({
        where: { id },
      });
      if (user) {
        return {
          id: user.id,
          email: user.email,
          role: user.role as UserRole,
          fullName: user.fullName,
          phone: user.phone,
        };
      }
      if (isProduction) {
        return null;
      }
    } catch (err: any) {
      if (isProduction) {
        throw new Error("FATAL: Production database error during findUserById: " + err.message);
      }
      console.warn("Database lookup by ID failed, checking in-memory fallback:", err);
    }
  }

  if (isProduction) {
    throw new Error("FATAL: DATABASE_URL is required in production. In-memory user fallback is disabled.");
  }

  const inMem = IN_MEMORY_USERS.find(u => u.id === id);
  if (inMem) {
    return {
      id: inMem.id,
      email: inMem.email,
      role: inMem.role,
      fullName: inMem.fullName,
      phone: inMem.phone,
    };
  }

  return null;
}

/**
 * User Service: Create a new user (defaults strictly to CUSTOMER role).
 */
export async function createNewUser(data: {
  fullName: string;
  email: string;
  phone?: string | null;
  password?: string;
  role?: UserRole;
}): Promise<AuthenticatedUser> {
  const normalized = normalizeEmail(data.email);
  const passwordHash = data.password ? await bcrypt.hash(data.password, 10) : null;
  const role: UserRole = data.role || "CUSTOMER";
  const isProduction = process.env.NODE_ENV === "production";

  if (process.env.DATABASE_URL || process.env.AURORA_IAM_AUTH === "true") {
    try {
      const created = await prisma.user.create({
        data: {
          fullName: data.fullName.trim(),
          email: normalized,
          phone: data.phone?.trim() || null,
          passwordHash,
          role,
        },
      });

      return {
        id: created.id,
        email: created.email,
        role: created.role as UserRole,
        fullName: created.fullName,
        phone: created.phone,
      };
    } catch (err: any) {
      if (isProduction) {
        throw err;
      }
    }
  }

  if (isProduction) {
    throw new Error("FATAL: DATABASE_URL is required in production. In-memory user creation is disabled.");
  }

  const newUser = {
    id: `U-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    email: normalized,
    fullName: data.fullName.trim(),
    phone: data.phone?.trim() || null,
    passwordHash,
    role,
    createdAt: new Date().toISOString(),
  };

  IN_MEMORY_USERS.push(newUser);

  return {
    id: newUser.id,
    email: newUser.email,
    role: newUser.role,
    fullName: newUser.fullName,
    phone: newUser.phone,
  };
}

/**
 * Identity Discovery Middleware:
 * Resolves user from active session cookie OR valid Bearer token (backward-compatibility).
 * Does NOT reject unauthenticated callers (attaches req.user if found).
 */
export async function sessionAuthMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // 1. Try session-based identity first (Primary BFF flow)
    if (req.session && req.session.userId) {
      const user = await findUserById(req.session.userId);
      if (user) {
        req.user = user;
        return next();
      }
    }

    // 2. Fallback: Check Authorization Bearer header (for API clients, tests, or legacy compatibility)
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

    if (token) {
      const jwtSecret = getJwtSecret();
      if (jwtSecret) {
        try {
          const decoded = jwt.verify(token, jwtSecret) as any;
          if (decoded && decoded.id) {
            const user = await findUserById(decoded.id);
            if (user) {
              req.user = user;
              return next();
            } else if (decoded.email && decoded.role) {
              req.user = {
                id: decoded.id,
                email: decoded.email,
                role: decoded.role,
                fullName: decoded.name || decoded.email,
              };
              return next();
            }
          }
        } catch {
          // Token invalid or expired; continue as guest or let requireAuth reject
        }
      }
    }

    // Guest / Unauthenticated
    req.user = undefined;
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Mandatory Authentication Middleware:
 * Strictly rejects requests lacking an authenticated user.
 */
export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }
  next();
}

/**
 * Role-Based Access Control Middleware:
 * Enforces that authenticated user possesses one of the allowed roles.
 */
export function requireRole(allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: "Authentication required." });
      return;
    }

    const userRole = req.user.role.toUpperCase() as UserRole;
    if (!allowedRoles.includes(userRole)) {
      res.status(403).json({ error: "Access forbidden: insufficient privilege level." });
      return;
    }

    next();
  };
}

/**
 * Helper to ensure CSRF token secret exists on session.
 */
export function getOrCreateCsrfSecret(req: Request): string {
  if (!req.session) {
    return "";
  }
  if (!req.session.csrfSecret) {
    req.session.csrfSecret = crypto.randomBytes(32).toString("hex");
  }
  return req.session.csrfSecret;
}

/**
 * CSRF Protection Middleware for state-changing HTTP requests.
 * Exempts GET/HEAD/OPTIONS and requests carrying authenticated Bearer tokens.
 */
export function csrfProtection(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return next();
  }

  // Exempt public authentication/registration and OAuth start/callback endpoints
  const path = req.path;
  if (
    path === "/api/auth/login" ||
    path === "/api/auth/register" ||
    path.startsWith("/api/auth/google") ||
    path.startsWith("/api/emails/integration/connect/callback")
  ) {
    return next();
  }

  // Requests authenticated purely via explicit Bearer tokens are exempt from CSRF
  // because browsers do not attach custom Authorization headers ambiently.
  const authHeader = req.headers["authorization"];
  if (authHeader && authHeader.startsWith("Bearer ") && req.user) {
    return next();
  }

  // Only state-changing requests carrying an active authenticated session cookie
  // require CSRF validation. Unauthenticated requests will proceed to requireAuth
  // which strictly returns 401 Unauthorized.
  if (!req.session || !req.session.userId) {
    return next();
  }

  // Cookie session requests MUST present matching CSRF token header
  const expectedSecret = req.session.csrfSecret;
  const providedToken = (req.headers["x-csrf-token"] || req.headers["x-xsrf-token"]) as string | undefined;

  if (!expectedSecret || !providedToken || providedToken !== expectedSecret) {
    res.status(403).json({ error: "Invalid or missing CSRF token." });
    return;
  }

  next();
}

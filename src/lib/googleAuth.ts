import crypto from "crypto";
import { Request } from "express";
import { OAuth2Client, TokenPayload } from "google-auth-library";
import { prisma } from "./db";
import { normalizeEmail, AuthenticatedUser, UserRole, IN_MEMORY_USERS } from "./auth";

// Extended session declaration for OAuth state management
declare module "express-session" {
  interface SessionData {
    oauthState?: string;
    oauthNonce?: string;
    oauthCodeVerifier?: string;
    linkUserId?: string;
    pendingGoogleLink?: {
      providerSubject: string;
      email: string;
      name: string;
      timestamp: number;
    };
  }
}

export interface FederatedIdentityRecord {
  id: string;
  userId: string;
  provider: string;
  providerSubject: string;
  email: string | null;
  createdAt: string;
  updatedAt: string;
}

// In-Memory Federated Identity store for development & automated tests
export const IN_MEMORY_FEDERATED_IDENTITIES: FederatedIdentityRecord[] = [];

/**
 * Retrieve Google OAuth Client ID from environment.
 */
export function getGoogleClientId(): string {
  return process.env.GOOGLE_CLIENT_ID || "";
}

/**
 * Retrieve Google OAuth Client Secret from environment.
 */
export function getGoogleClientSecret(): string {
  return process.env.GOOGLE_CLIENT_SECRET || "";
}

/**
 * Retrieve or dynamically resolve the Google OAuth redirect URI.
 */
export function getGoogleCallbackUrl(req?: Request): string {
  if (process.env.GOOGLE_CALLBACK_URL && process.env.GOOGLE_CALLBACK_URL.trim() !== "") {
    return process.env.GOOGLE_CALLBACK_URL.trim();
  }
  if (req) {
    const protocol = req.headers["x-forwarded-proto"] || req.protocol || "http";
    const host = req.headers["x-forwarded-host"] || req.get("host") || "localhost:3000";
    return `${protocol}://${host}/api/auth/google/callback`;
  }
  return "http://localhost:3000/api/auth/google/callback";
}

/**
 * Check if Google OAuth credentials are fully configured.
 */
export function isGoogleAuthConfigured(): boolean {
  return Boolean(getGoogleClientId() && getGoogleClientSecret());
}

/**
 * Create or retrieve an OAuth2Client instance.
 */
export function getGoogleOAuthClient(customRedirectUri?: string): OAuth2Client {
  const clientId = getGoogleClientId();
  const clientSecret = getGoogleClientSecret();
  const redirectUri = customRedirectUri || getGoogleCallbackUrl();
  return new OAuth2Client(clientId, clientSecret, redirectUri);
}

/**
 * Generate RFC 7636 compliant PKCE code_verifier and code_challenge.
 */
export function generatePkcePair(): { codeVerifier: string; codeChallenge: string } {
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");
  return { codeVerifier, codeChallenge };
}

/**
 * Generate a cryptographically secure random state parameter for CSRF mitigation in OAuth.
 */
export function generateOAuthState(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Generate a cryptographically secure random nonce parameter for ID token replay mitigation.
 */
export function generateOAuthNonce(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Generate the authorization URL for user consent redirection.
 */
export function generateGoogleAuthUrl(options: {
  state: string;
  nonce: string;
  codeChallenge?: string;
  redirectUri?: string;
}): string {
  const client = getGoogleOAuthClient(options.redirectUri);

  const authUrlOptions: any = {
    access_type: "online",
    scope: ["openid", "email", "profile"],
    state: options.state,
    nonce: options.nonce,
    prompt: "select_account",
  };

  if (options.codeChallenge) {
    authUrlOptions.code_challenge = options.codeChallenge;
    authUrlOptions.code_challenge_method = "S256";
  }

  return client.generateAuthUrl(authUrlOptions);
}

/**
 * Exchange an OAuth authorization code for tokens.
 */
export async function exchangeGoogleAuthCode(options: {
  code: string;
  codeVerifier?: string;
  redirectUri?: string;
}): Promise<{ idToken: string; accessToken?: string }> {
  const client = getGoogleOAuthClient(options.redirectUri);
  const { tokens } = await client.getToken({
    code: options.code,
    codeVerifier: options.codeVerifier,
  });

  if (!tokens.id_token) {
    throw new Error("Google OAuth token response did not contain an ID token.");
  }

  return {
    idToken: tokens.id_token,
    accessToken: tokens.access_token || undefined,
  };
}

/**
 * Cryptographically verify Google ID Token and validate all security claims:
 * - Signature
 * - Issuer (accounts.google.com or https://accounts.google.com)
 * - Audience (matches configured GOOGLE_CLIENT_ID)
 * - Expiration (not in past)
 * - Verified Email (email_verified === true)
 * - Nonce (matches expected session nonce, if provided)
 */
export async function verifyGoogleIdToken(
  idToken: string,
  expectedNonce?: string
): Promise<TokenPayload> {
  if (!idToken || typeof idToken !== "string" || !idToken.trim()) {
    throw new Error("Missing or empty Google ID token.");
  }

  const clientId = getGoogleClientId();
  const client = getGoogleOAuthClient();

  const ticket = await client.verifyIdToken({
    idToken: idToken.trim(),
    audience: clientId,
  });

  const payload = ticket.getPayload();
  if (!payload) {
    throw new Error("Invalid Google ID token: empty payload received.");
  }

  // 1. Validate Issuer
  const validIssuers = ["accounts.google.com", "https://accounts.google.com"];
  if (!validIssuers.includes(payload.iss)) {
    throw new Error(`Invalid Google ID token issuer: expected Google issuer, received '${payload.iss}'.`);
  }

  // 2. Validate Audience
  if (clientId && payload.aud !== clientId) {
    throw new Error(
      `Invalid Google ID token audience: expected '${clientId}', received '${payload.aud}'.`
    );
  }

  // 3. Validate Expiration
  const currentTimestampSec = Math.floor(Date.now() / 1000);
  if (!payload.exp || payload.exp < currentTimestampSec) {
    throw new Error(
      `Google ID token has expired at timestamp ${payload.exp} (current: ${currentTimestampSec}).`
    );
  }

  // 4. Validate Verified Email Claim
  const isEmailVerified =
    payload.email_verified === true || (payload.email_verified as any) === "true";
  if (!isEmailVerified) {
    throw new Error("Google account email address is not verified.");
  }

  // 5. Validate Nonce if expected
  if (expectedNonce) {
    if (!payload.nonce) {
      throw new Error("Google ID token missing expected security nonce claim.");
    }
    if (payload.nonce !== expectedNonce) {
      throw new Error("Google ID token nonce mismatch: potential replay or forgery attempt.");
    }
  }

  // 6. Ensure stable Subject claim exists
  if (!payload.sub || typeof payload.sub !== "string" || !payload.sub.trim()) {
    throw new Error("Google ID token missing stable subject (sub) identifier claim.");
  }

  return payload;
}

/**
 * Lookup existing FederatedIdentity by provider and stable providerSubject (Google sub).
 */
export async function findFederatedIdentity(
  provider: string,
  providerSubject: string
): Promise<{ identity: FederatedIdentityRecord; user: AuthenticatedUser } | null> {
  if ((process.env.DATABASE_URL || process.env.AURORA_IAM_AUTH === "true") && prisma) {
    try {
      const record = await prisma.federatedIdentity.findUnique({
        where: {
          provider_providerSubject: {
            provider,
            providerSubject,
          },
        },
        include: {
          user: true,
        },
      });

      if (record && record.user) {
        return {
          identity: {
            id: record.id,
            userId: record.userId,
            provider: record.provider,
            providerSubject: record.providerSubject,
            email: record.email,
            createdAt: record.createdAt.toISOString(),
            updatedAt: record.updatedAt.toISOString(),
          },
          user: {
            id: record.user.id,
            email: record.user.email,
            role: record.user.role as UserRole,
            fullName: record.user.fullName,
            phone: record.user.phone,
          },
        };
      }

      if (process.env.NODE_ENV === "production") {
        return null;
      }
    } catch (err: any) {
      if (process.env.NODE_ENV === "production") {
        throw new Error("FATAL: Production database error during findFederatedIdentity: " + err.message);
      }
      console.warn("Prisma federatedIdentity query error, checking memory:", err);
    }
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("FATAL: DATABASE_URL is required in production. In-memory federated identity fallback is disabled.");
  }

  // In-Memory Fallback
  const memIdentity = IN_MEMORY_FEDERATED_IDENTITIES.find(
    fi => fi.provider === provider && fi.providerSubject === providerSubject
  );

  if (memIdentity) {
    const memUser = IN_MEMORY_USERS.find(u => u.id === memIdentity.userId);
    if (memUser) {
      return {
        identity: memIdentity,
        user: {
          id: memUser.id,
          email: memUser.email,
          role: memUser.role,
          fullName: memUser.fullName,
          phone: memUser.phone,
        },
      };
    }
  }

  return null;
}

/**
 * Check if a local user account already has a linked identity for this provider.
 */
export async function findFederatedIdentityByUserId(
  userId: string,
  provider: string
): Promise<FederatedIdentityRecord | null> {
  const isProduction = process.env.NODE_ENV === "production";

  if ((process.env.DATABASE_URL || process.env.AURORA_IAM_AUTH === "true") && prisma) {
    try {
      const record = await prisma.federatedIdentity.findFirst({
        where: { userId, provider },
      });
      if (record) {
        return {
          id: record.id,
          userId: record.userId,
          provider: record.provider,
          providerSubject: record.providerSubject,
          email: record.email,
          createdAt: record.createdAt.toISOString(),
          updatedAt: record.updatedAt.toISOString(),
        };
      }
      if (isProduction) {
        return null;
      }
    } catch (err: any) {
      if (isProduction) {
        throw new Error("FATAL: Production database error during findFederatedIdentityByUserId: " + err.message);
      }
      console.warn("Prisma findFederatedIdentityByUserId error:", err);
    }
  }

  if (isProduction) {
    throw new Error("FATAL: DATABASE_URL is required in production. In-memory federated identity fallback is disabled.");
  }

  return IN_MEMORY_FEDERATED_IDENTITIES.find(
    fi => fi.userId === userId && fi.provider === provider
  ) || null;
}

/**
 * Associate a Google identity with a local user account.
 * Enforces:
 * - One Google sub cannot be linked to multiple local accounts.
 * - One local account cannot be linked to multiple Google identities for the same provider.
 */
export async function linkGoogleIdentityToUser(data: {
  userId: string;
  providerSubject: string;
  email: string;
}): Promise<FederatedIdentityRecord> {
  const normalizedEmail = normalizeEmail(data.email);

  // Check if this Google sub is already associated with any user
  const existingBySub = await findFederatedIdentity("GOOGLE", data.providerSubject);
  if (existingBySub) {
    if (existingBySub.identity.userId === data.userId) {
      return existingBySub.identity; // Already linked to this user
    }
    throw new Error(
      "Conflict: This Google account is already linked to another user profile."
    );
  }

  // Check if this local user already has a different Google account linked
  const existingByUser = await findFederatedIdentityByUserId(data.userId, "GOOGLE");
  if (existingByUser) {
    if (existingByUser.providerSubject === data.providerSubject) {
      return existingByUser;
    }
    throw new Error(
      "Conflict: This user profile is already linked to a different Google account."
    );
  }

  if ((process.env.DATABASE_URL || process.env.AURORA_IAM_AUTH === "true") && prisma) {
    try {
      const created = await prisma.federatedIdentity.create({
        data: {
          userId: data.userId,
          provider: "GOOGLE",
          providerSubject: data.providerSubject,
          email: normalizedEmail,
        },
      });

      return {
        id: created.id,
        userId: created.userId,
        provider: created.provider,
        providerSubject: created.providerSubject,
        email: created.email,
        createdAt: created.createdAt.toISOString(),
        updatedAt: created.updatedAt.toISOString(),
      };
    } catch (err: any) {
      if (process.env.NODE_ENV === "production") {
        throw err;
      }
    }
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("FATAL: DATABASE_URL is required in production. In-memory identity linking is disabled.");
  }

  // In-Memory Fallback
  const newRecord: FederatedIdentityRecord = {
    id: `FI-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId: data.userId,
    provider: "GOOGLE",
    providerSubject: data.providerSubject,
    email: normalizedEmail,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  IN_MEMORY_FEDERATED_IDENTITIES.push(newRecord);
  return newRecord;
}

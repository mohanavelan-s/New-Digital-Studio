import crypto from "crypto";
import { Request } from "express";
import { google, gmail_v1 } from "googleapis";
import { prisma } from "../../../src/lib/db";
import { encryptToken, decryptToken } from "../../../src/lib/tokenEncryption";
import { GmailProvider } from "../providers/gmail/GmailProvider";

export type OAuth2ClientInstance = InstanceType<typeof google.auth.OAuth2>;

// Extend Express Session for Gmail OAuth State
declare module "express-session" {
  interface SessionData {
    gmailOAuth?: {
      state: string;
      codeVerifier: string;
      createdAt: number;
    };
  }
}

export interface GmailConnectionRecord {
  id: string;
  mailboxEmail: string;
  status: "CONNECTED" | "DISCONNECTED" | "ERROR" | "NEEDS_REAUTH";
  scopes: string[];
  encryptedRefreshToken: string | null;
  keyVersion: string;
  connectedByUserId: string | null;
  connectedAt: string | null;
  disconnectedAt: string | null;
  lastSyncAt: string | null;
  lastHistoryId: string | null;
  lastErrorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

// In-Memory store for tests and development when database is offline
export const IN_MEMORY_GMAIL_CONNECTIONS: GmailConnectionRecord[] = [];

/**
 * Least-privileged Gmail API scope required for:
 * - Listing and reading order enquiry emails in INBOX
 * - Reading customer attachment metadata and data
 * - Syncing message details and history IDs
 *
 * Does NOT request modification, trash, send, or full mailbox access.
 */
export const GMAIL_LEAST_PRIVILEGED_SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
];

/**
 * Retrieve Gmail OAuth Client ID from environment.
 * Distinct from GOOGLE_CLIENT_ID used for customer sign-in.
 */
export function getGmailClientId(): string {
  return (
    process.env.GMAIL_CLIENT_ID ||
    process.env.GOOGLE_WORKSPACE_CLIENT_ID ||
    ""
  );
}

/**
 * Retrieve Gmail OAuth Client Secret from environment.
 * Distinct from GOOGLE_CLIENT_SECRET used for customer sign-in.
 */
export function getGmailClientSecret(): string {
  return (
    process.env.GMAIL_CLIENT_SECRET ||
    process.env.GOOGLE_WORKSPACE_CLIENT_SECRET ||
    ""
  );
}

/**
 * Check if Gmail OAuth credentials are configured.
 */
export function isGmailOAuthConfigured(): boolean {
  return Boolean(getGmailClientId() && getGmailClientSecret());
}

/**
 * Resolve the OAuth callback URL for the business Gmail integration.
 */
export function getGmailCallbackUrl(req?: Request): string {
  if (process.env.GMAIL_REDIRECT_URI && process.env.GMAIL_REDIRECT_URI.trim() !== "") {
    return process.env.GMAIL_REDIRECT_URI.trim();
  }
  if (req) {
    const protocol = req.headers["x-forwarded-proto"] || req.protocol || "http";
    const host = req.headers["x-forwarded-host"] || req.get("host") || "localhost:3000";
    return `${protocol}://${host}/api/emails/integration/connect/callback`;
  }
  return "http://localhost:3000/api/emails/integration/connect/callback";
}

/**
 * Create an OAuth2Client instance for Gmail operations.
 */
export function getGmailOAuthClient(redirectUri?: string): OAuth2ClientInstance {
  const clientId = getGmailClientId();
  const clientSecret = getGmailClientSecret();
  const resolvedRedirect = redirectUri || getGmailCallbackUrl();
  return new google.auth.OAuth2(clientId, clientSecret, resolvedRedirect);
}

/**
 * Generate RFC 7636 PKCE pair and state for Gmail OAuth authorization.
 */
export function generateGmailOAuthInitData(): {
  state: string;
  codeVerifier: string;
  codeChallenge: string;
} {
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");
  const state = crypto.randomBytes(32).toString("hex");

  return { state, codeVerifier, codeChallenge };
}

/**
 * Generate the authorization consent URL for Gmail Business connection.
 * Requests offline access and forces consent prompt to obtain refresh token.
 */
export function generateGmailAuthUrl(options: {
  state: string;
  codeChallenge: string;
  redirectUri?: string;
}): string {
  const client = getGmailOAuthClient(options.redirectUri);

  return client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent", // Guarantees a refresh_token is returned
    scope: GMAIL_LEAST_PRIVILEGED_SCOPES,
    state: options.state,
    code_challenge: options.codeChallenge,
    code_challenge_method: "S256" as any,
  });
}

/**
 * Exchange authorization code for tokens, verify mailbox identity, and persist connection.
 */
export async function completeGmailOAuthConnection(options: {
  code: string;
  codeVerifier: string;
  adminUserId?: string;
  redirectUri?: string;
}): Promise<{
  mailboxEmail: string;
  connection: GmailConnectionRecord;
}> {
  const client = getGmailOAuthClient(options.redirectUri);

  // 1. Exchange authorization code for tokens
  const tokenResponse = await client.getToken({
    code: options.code,
    codeVerifier: options.codeVerifier,
  });

  const tokens = tokenResponse.tokens;
  if (!tokens || !tokens.access_token) {
    throw new Error("Google OAuth token exchange failed: missing access token in response.");
  }

  // 2. Verify account identity using Gmail API users.getProfile
  client.setCredentials(tokens);
  const gmailClient = google.gmail({ version: "v1", auth: client as any });

  const profileRes = await gmailClient.users.getProfile({ userId: "me" });
  const verifiedEmail = profileRes.data.emailAddress;

  if (!verifiedEmail || typeof verifiedEmail !== "string" || !verifiedEmail.includes("@")) {
    throw new Error("Failed to verify Gmail mailbox address from Google account profile.");
  }

  const normalizedEmail = verifiedEmail.trim().toLowerCase();

  // 3. Obtain and encrypt refresh token
  let refreshTokenToStore = tokens.refresh_token;

  if (!refreshTokenToStore) {
    // If Google didn't return a refresh token, check if we already have one stored for this mailbox
    const existing = await findGmailConnectionRecord(normalizedEmail);
    if (existing && existing.encryptedRefreshToken) {
      refreshTokenToStore = decryptToken(existing.encryptedRefreshToken);
    } else {
      throw new Error(
        "Google did not return a refresh token. Please reconnect with prompt=consent to grant offline access."
      );
    }
  }

  // 4. Encrypt refresh token using AES-256-GCM
  const { ciphertext, keyVersion } = encryptToken(refreshTokenToStore);

  // 5. Persist connection durably
  const now = new Date();
  let savedRecord: GmailConnectionRecord;

  if (process.env.DATABASE_URL && prisma) {
    try {
      const dbResult = await prisma.gmailConnection.upsert({
        where: { mailboxEmail: normalizedEmail },
        update: {
          status: "CONNECTED",
          scopes: GMAIL_LEAST_PRIVILEGED_SCOPES,
          encryptedRefreshToken: ciphertext,
          keyVersion,
          connectedByUserId: options.adminUserId || null,
          connectedAt: now,
          disconnectedAt: null,
          lastErrorMessage: null,
        },
        create: {
          mailboxEmail: normalizedEmail,
          status: "CONNECTED",
          scopes: GMAIL_LEAST_PRIVILEGED_SCOPES,
          encryptedRefreshToken: ciphertext,
          keyVersion,
          connectedByUserId: options.adminUserId || null,
          connectedAt: now,
        },
      });

      savedRecord = {
        id: dbResult.id,
        mailboxEmail: dbResult.mailboxEmail,
        status: dbResult.status as any,
        scopes: dbResult.scopes,
        encryptedRefreshToken: dbResult.encryptedRefreshToken,
        keyVersion: dbResult.keyVersion,
        connectedByUserId: dbResult.connectedByUserId,
        connectedAt: dbResult.connectedAt ? dbResult.connectedAt.toISOString() : null,
        disconnectedAt: dbResult.disconnectedAt ? dbResult.disconnectedAt.toISOString() : null,
        lastSyncAt: dbResult.lastSyncAt ? dbResult.lastSyncAt.toISOString() : null,
        lastHistoryId: dbResult.lastHistoryId,
        lastErrorMessage: dbResult.lastErrorMessage,
        createdAt: dbResult.createdAt.toISOString(),
        updatedAt: dbResult.updatedAt.toISOString(),
      };
    } catch (dbErr: any) {
      if (process.env.NODE_ENV === "production") {
        throw dbErr;
      }
      savedRecord = saveInMemoryConnection(normalizedEmail, ciphertext, keyVersion, options.adminUserId);
    }
  } else {
    savedRecord = saveInMemoryConnection(normalizedEmail, ciphertext, keyVersion, options.adminUserId);
  }

  // 6. Update active GmailProvider instance
  const provider = GmailProvider.getInstance();
  provider.setAuthenticatedClient({
    email: normalizedEmail,
    oauth2Client: client,
    gmail: gmailClient,
  });

  return {
    mailboxEmail: normalizedEmail,
    connection: savedRecord,
  };
}

/**
 * In-memory fallback helper
 */
function saveInMemoryConnection(
  email: string,
  ciphertext: string,
  keyVersion: string,
  userId?: string
): GmailConnectionRecord {
  const existingIdx = IN_MEMORY_GMAIL_CONNECTIONS.findIndex(c => c.mailboxEmail === email);
  const nowIso = new Date().toISOString();

  const record: GmailConnectionRecord = {
    id: existingIdx !== -1 ? IN_MEMORY_GMAIL_CONNECTIONS[existingIdx].id : `GC-${Date.now()}`,
    mailboxEmail: email,
    status: "CONNECTED",
    scopes: GMAIL_LEAST_PRIVILEGED_SCOPES,
    encryptedRefreshToken: ciphertext,
    keyVersion,
    connectedByUserId: userId || null,
    connectedAt: nowIso,
    disconnectedAt: null,
    lastSyncAt: null,
    lastHistoryId: null,
    lastErrorMessage: null,
    createdAt: existingIdx !== -1 ? IN_MEMORY_GMAIL_CONNECTIONS[existingIdx].createdAt : nowIso,
    updatedAt: nowIso,
  };

  if (existingIdx !== -1) {
    IN_MEMORY_GMAIL_CONNECTIONS[existingIdx] = record;
  } else {
    IN_MEMORY_GMAIL_CONNECTIONS.push(record);
  }

  return record;
}

/**
 * Retrieve the active Gmail connection record
 */
export async function findGmailConnectionRecord(
  email?: string
): Promise<GmailConnectionRecord | null> {
  if (process.env.DATABASE_URL && prisma) {
    try {
      const record = email
        ? await prisma.gmailConnection.findUnique({ where: { mailboxEmail: email } })
        : await prisma.gmailConnection.findFirst({
            where: { status: "CONNECTED" },
            orderBy: { updatedAt: "desc" },
          });

      if (record) {
        return {
          id: record.id,
          mailboxEmail: record.mailboxEmail,
          status: record.status as any,
          scopes: record.scopes,
          encryptedRefreshToken: record.encryptedRefreshToken,
          keyVersion: record.keyVersion,
          connectedByUserId: record.connectedByUserId,
          connectedAt: record.connectedAt ? record.connectedAt.toISOString() : null,
          disconnectedAt: record.disconnectedAt ? record.disconnectedAt.toISOString() : null,
          lastSyncAt: record.lastSyncAt ? record.lastSyncAt.toISOString() : null,
          lastHistoryId: record.lastHistoryId,
          lastErrorMessage: record.lastErrorMessage,
          createdAt: record.createdAt.toISOString(),
          updatedAt: record.updatedAt.toISOString(),
        };
      }
    } catch (err) {
      console.warn("Prisma findGmailConnectionRecord fallback to in-memory:", err);
    }
  }

  // In-memory fallback
  if (email) {
    return IN_MEMORY_GMAIL_CONNECTIONS.find(c => c.mailboxEmail === email) || null;
  }
  return (
    IN_MEMORY_GMAIL_CONNECTIONS.find(c => c.status === "CONNECTED") ||
    IN_MEMORY_GMAIL_CONNECTIONS[0] ||
    null
  );
}

/**
 * Disconnect Gmail integration and remove stored refresh tokens
 */
export async function disconnectGmailIntegration(
  mailboxEmail?: string
): Promise<{ success: boolean; mailboxEmail?: string }> {
  const current = await findGmailConnectionRecord(mailboxEmail);
  if (!current) {
    // Already disconnected
    GmailProvider.getInstance().disconnect();
    return { success: true };
  }

  const now = new Date();

  // Revoke token with Google if refresh token is available
  if (current.encryptedRefreshToken) {
    try {
      const refreshToken = decryptToken(current.encryptedRefreshToken);
      const client = getGmailOAuthClient();
      await client.revokeToken(refreshToken);
    } catch (revokeErr) {
      console.warn("Google OAuth token revocation error (non-fatal):", revokeErr);
    }
  }

  if (process.env.DATABASE_URL && prisma) {
    try {
      await prisma.gmailConnection.update({
        where: { id: current.id },
        data: {
          status: "DISCONNECTED",
          encryptedRefreshToken: null,
          disconnectedAt: now,
          lastErrorMessage: null,
        },
      });
    } catch (err) {
      console.warn("Prisma disconnect error:", err);
    }
  }

  const memIdx = IN_MEMORY_GMAIL_CONNECTIONS.findIndex(c => c.id === current.id);
  if (memIdx !== -1) {
    IN_MEMORY_GMAIL_CONNECTIONS[memIdx].status = "DISCONNECTED";
    IN_MEMORY_GMAIL_CONNECTIONS[memIdx].encryptedRefreshToken = null;
    IN_MEMORY_GMAIL_CONNECTIONS[memIdx].disconnectedAt = now.toISOString();
  }

  GmailProvider.getInstance().disconnect();

  return { success: true, mailboxEmail: current.mailboxEmail };
}

/**
 * Decrypt and hydrate the active GmailProvider from the stored connection
 */
export async function hydrateGmailProviderFromStorage(): Promise<boolean> {
  try {
    const connection = await findGmailConnectionRecord();
    if (!connection || connection.status !== "CONNECTED" || !connection.encryptedRefreshToken) {
      return false;
    }

    const refreshToken = decryptToken(connection.encryptedRefreshToken);
    const client = getGmailOAuthClient();
    client.setCredentials({ refresh_token: refreshToken });
    const gmail = google.gmail({ version: "v1", auth: client as any });

    GmailProvider.getInstance().setAuthenticatedClient({
      email: connection.mailboxEmail,
      oauth2Client: client,
      gmail,
      lastSyncTime: connection.lastSyncAt,
      lastHistoryId: connection.lastHistoryId,
    });

    return true;
  } catch (err: any) {
    console.error("Failed to hydrate GmailProvider from encrypted storage:", err);
    return false;
  }
}

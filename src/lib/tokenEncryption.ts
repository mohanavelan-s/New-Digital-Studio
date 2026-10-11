import crypto from "crypto";

/**
 * Token Encryption Service using AES-256-GCM (Authenticated Encryption)
 *
 * Protects Gmail OAuth refresh tokens stored at rest in the database.
 * Enforces:
 * - 256-bit key length
 * - 96-bit (12-byte) unique initialization vector (IV) per encryption
 * - 128-bit (16-byte) authentication tag for cryptographic integrity verification
 * - Fail-closed on missing encryption key or invalid authentication tag
 * - Zero plaintext token leakage to logs or client responses
 */

let ephemeralDevKey: Buffer | null = null;

/**
 * Resolve the 32-byte AES-256 encryption key from environment.
 * Supports:
 * - 64-character hexadecimal string
 * - 44-character base64-encoded string
 * - Exactly 32-byte raw UTF-8 string
 */
export function getEncryptionKey(keyVarName = "GMAIL_TOKEN_ENCRYPTION_KEY"): Buffer {
  const rawKey = process.env[keyVarName];

  if (!rawKey || rawKey.trim() === "") {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        `FATAL: ${keyVarName} is required in production. Refresh tokens cannot be encrypted or stored in plaintext.`
      );
    }

    // Safe ephemeral key for local development / test execution only
    if (!ephemeralDevKey) {
      console.warn(`[Crypto] ${keyVarName} not set; generating ephemeral in-memory dev key.`);
      ephemeralDevKey = crypto.randomBytes(32);
    }
    return ephemeralDevKey;
  }

  const trimmed = rawKey.trim();

  // 1. Try 64-char Hexadecimal
  if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
    return Buffer.from(trimmed, "hex");
  }

  // 2. Try Base64 encoding (44 chars for 32 bytes)
  try {
    const b64Buf = Buffer.from(trimmed, "base64");
    if (b64Buf.length === 32) {
      return b64Buf;
    }
  } catch {}

  // 3. Try exactly 32-byte UTF-8 string
  const utf8Buf = Buffer.from(trimmed, "utf8");
  if (utf8Buf.length === 32) {
    return utf8Buf;
  }

  // 4. SHA-256 derivation fallback if passphrase is provided
  console.warn(
    `[Crypto] ${keyVarName} is not 32 bytes (provided ${utf8Buf.length} bytes). Deriving 256-bit key using SHA-256.`
  );
  return crypto.createHash("sha256").update(trimmed).digest();
}

/**
 * Encrypt a plaintext token using AES-256-GCM.
 * Format: `v1:<iv-hex>:<authTag-hex>:<ciphertext-hex>`
 */
export function encryptToken(
  plaintext: string,
  keyVersion = "v1"
): { ciphertext: string; keyVersion: string } {
  if (!plaintext || typeof plaintext !== "string" || !plaintext.trim()) {
    throw new Error("Cannot encrypt empty or invalid token.");
  }

  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12); // 96-bit IV recommended for AES-GCM

  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag(); // 128-bit authentication tag

  const serialized = `${keyVersion}:${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;

  return {
    ciphertext: serialized,
    keyVersion,
  };
}

/**
 * Decrypt a serialized AES-256-GCM token.
 * Validates authentication tag and throws if ciphertext was altered or tampered with.
 */
export function decryptToken(serialized: string): string {
  if (!serialized || typeof serialized !== "string" || !serialized.trim()) {
    throw new Error("Cannot decrypt empty or invalid ciphertext payload.");
  }

  const parts = serialized.split(":");
  if (parts.length !== 4) {
    throw new Error(
      "Invalid encrypted token format. Expected 'version:iv:tag:ciphertext'."
    );
  }

  const [version, ivHex, tagHex, encryptedHex] = parts;

  if (version !== "v1") {
    console.warn(`[Crypto] Unrecognized key version '${version}'; proceeding with current key.`);
  }

  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(tagHex, "hex");
  const encryptedData = Buffer.from(encryptedHex, "hex");

  if (iv.length !== 12) {
    throw new Error(`Invalid IV length (${iv.length} bytes, expected 12).`);
  }
  if (authTag.length !== 16) {
    throw new Error(`Invalid AuthTag length (${authTag.length} bytes, expected 16).`);
  }

  // Attempt decryption with primary key
  try {
    const key = getEncryptionKey();
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
      decipher.update(encryptedData),
      decipher.final(),
    ]);

    return decrypted.toString("utf8");
  } catch (err: any) {
    // If primary key fails, check for GMAIL_TOKEN_ENCRYPTION_KEY_PREVIOUS for rotation
    if (process.env.GMAIL_TOKEN_ENCRYPTION_KEY_PREVIOUS) {
      try {
        const prevKey = getEncryptionKey("GMAIL_TOKEN_ENCRYPTION_KEY_PREVIOUS");
        const decipher = crypto.createDecipheriv("aes-256-gcm", prevKey, iv);
        decipher.setAuthTag(authTag);

        const decrypted = Buffer.concat([
          decipher.update(encryptedData),
          decipher.final(),
        ]);

        return decrypted.toString("utf8");
      } catch (rotationErr: any) {
        // Fall through to primary error
      }
    }

    throw new Error(
      `Decryption failed: Authentication tag verification failed or key mismatch. ${err.message}`
    );
  }
}

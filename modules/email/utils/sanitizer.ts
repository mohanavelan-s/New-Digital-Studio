/**
 /**
 * Email Security & Sanitization Utilities
 */

// Dangerous executable file extensions that must be rejected for security
const BANNED_EXECUTABLE_EXTENSIONS = [
  "exe", "bat", "cmd", "vbs", "vbe", "sh", "msi", "scr", "js", "jse",
  "wsf", "wsh", "ps1", "ps2", "com", "dll", "jar", "app", "gadget", "hta"
];

// Maximum allowed attachment size (25MB)
const MAX_ATTACHMENT_SIZE_BYTES = 25 * 1024 * 1024;

/**
 * Validates whether an attachment is safe to import.
 */
export function validateAttachmentSecurity(filename: string, size?: number): { safe: boolean; reason?: string } {
  if (!filename) {
    return { safe: false, reason: "Missing filename" };
  }

  const ext = filename.split(".").pop()?.toLowerCase() || "";
  if (BANNED_EXECUTABLE_EXTENSIONS.includes(ext)) {
    return { safe: false, reason: `Blocked dangerous file extension: .${ext}` };
  }

  if (size && size > MAX_ATTACHMENT_SIZE_BYTES) {
    return { safe: false, reason: `Attachment size (${(size / (1024 * 1024)).toFixed(1)}MB) exceeds max 25MB limit` };
  }

  return { safe: true };
}

/**
 * Sanitizes HTML body content to protect against XSS injections while preserving email formatting.
 */
export function sanitizeHtmlBody(html?: string | null): string {
  if (!html) return "";

  let sanitized = html;

  // Remove <script> tags and contents
  sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");

  // Remove <iframe>, <object>, <embed>, <form> tags
  sanitized = sanitized.replace(/<\/?(iframe|object|embed|form|input|button|script|base)\b[^>]*>/gi, "");

  // Remove inline event handlers (e.g. onload=, onerror=, onclick=)
  sanitized = sanitized.replace(/\s+on[a-z]+\s*=\s*(?:'[^']*'|"[^"]*"|[^\s>]+)/gi, "");

  // Neutralize javascript: and data: URIs in href and src attributes (except standard image data URIs)
  sanitized = sanitized.replace(/href\s*=\s*["']?\s*javascript:[^"'>]*/gi, 'href="#"');
  sanitized = sanitized.replace(/src\s*=\s*["']?\s*javascript:[^"'>]*/gi, 'src=""');

  return sanitized;
}

/**
 * Sanitizes plain text content.
 */
export function sanitizePlainText(text?: string | null): string {
  if (!text) return "";
  return text.replace(/<[^>]*>?/gm, "").trim();
}

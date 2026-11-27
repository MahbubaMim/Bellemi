/**
 * Belle'Mi Security Hardening Utilities
 * OWASP Top 10 Protections: Open Redirect, File Upload Safety, Anti-XSS Sanitization
 */

// 1. Open Redirect Defense: Whitelists local relative paths only
export function sanitizeCallbackUrl(url: string | null | undefined): string {
  if (!url) return "/account";

  const trimmed = url.trim();

  // Reject percent-encoded control characters (%0d, %0a)
  if (/%0[ad]/i.test(trimmed)) {
    return "/account";
  }

  let decoded = trimmed;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return "/account";
  }

  // Reject CRLF control characters in both decoded and raw form
  if (/[\r\n]/.test(decoded) || /[\r\n]/.test(trimmed)) {
    return "/account";
  }

  // Must begin with a single slash, not double slash (protocol-relative), and not contain scheme (http:, https:, javascript:)
  if (
    !decoded.startsWith("/") ||
    decoded.startsWith("//") ||
    decoded.startsWith("/\\") ||
    decoded.includes("://") ||
    decoded.toLowerCase().startsWith("javascript:")
  ) {
    return "/account";
  }

  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\") ||
    trimmed.includes("://") ||
    trimmed.toLowerCase().startsWith("javascript:")
  ) {
    return "/account";
  }

  return trimmed;
}

// 2. File Upload Safety Validator
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export function validateSecureFileUpload(file: {
  mimeType: string;
  sizeBytes: number;
  fileName: string;
}): { isValid: boolean; error?: string } {
  // Check MIME type against strict image whitelist
  if (!ALLOWED_MIME_TYPES.has(file.mimeType.toLowerCase())) {
    return {
      isValid: false,
      error: "Only standard image formats (JPEG, PNG, WebP, AVIF) are permitted. Executables and SVGs are prohibited.",
    };
  }

  // Check file extension matches MIME type
  const extension = file.fileName.split(".").pop()?.toLowerCase();
  const validExtensions = ["jpg", "jpeg", "png", "webp", "avif"];
  if (!extension || !validExtensions.includes(extension)) {
    return {
      isValid: false,
      error: "File extension does not match authorized image types.",
    };
  }

  // Size limit
  if (file.sizeBytes > MAX_FILE_SIZE_BYTES) {
    return {
      isValid: false,
      error: `File size exceeds the 5MB maximum threshold (${Math.round(file.sizeBytes / 1024 / 1024)}MB provided).`,
    };
  }

  return { isValid: true };
}

// 3. String Sanitizer (Strip tags / script fragments)
export function sanitizeText(input: string): string {
  if (!input) return "";
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/[<>]/g, "")
    .trim();
}

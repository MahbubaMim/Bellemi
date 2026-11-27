# belle'mi — Comprehensive Security Checklist Report

This security checklist documents every security control, defensive architecture, and OWASP Top 10 mitigation implemented across the **belle'mi** boutique platform, along with the exact source files where each control is enforced.

---

## 1. OWASP Top 10 Compliance & Source File Mapping

### A01: Broken Access Control (RBAC, IDOR & Route Protection)
| Security Control | Implementation Details | Source File(s) |
| :--- | :--- | :--- |
| **Strict Server-Side Admin RBAC** | Middleware and API verification enforce `role === 'ADMIN'`. Unauthenticated users receive 401; customers attempting to access admin endpoints receive 403. | [lib/adminAuth.ts](file:///f:/Belle'Mi/lib/adminAuth.ts)<br>[middleware.ts](file:///f:/Belle'Mi/middleware.ts)<br>[app/api/admin/*](file:///f:/Belle'Mi/app/api/admin) |
| **Insecure Direct Object Reference (IDOR) Defense** | Patrons can only view and query orders belonging to their own `session.userId`. Order lookups verify patron identity or recipient phone/email match. | [app/api/account/orders/route.ts](file:///f:/Belle'Mi/app/api/account/orders/route.ts)<br>[app/api/orders/[orderNumber]/route.ts](file:///f:/Belle'Mi/app/api/orders/[orderNumber]/route.ts)<br>[lib/dataStore.ts](file:///f:/Belle'Mi/lib/dataStore.ts) |
| **Tamper-Proof Audit Logging** | All administrative actions (payment verification, status changes, settings updates, catalog edits) record timestamp, IP, admin name, and entity. | [lib/dataStore.ts](file:///f:/Belle'Mi/lib/dataStore.ts)<br>[app/api/admin/audit-logs/route.ts](file:///f:/Belle'Mi/app/api/admin/audit-logs/route.ts) |

---

### A02: Cryptographic Failures & Session Security
| Security Control | Implementation Details | Source File(s) |
| :--- | :--- | :--- |
| **Salted Password Hashing** | Passwords hashed using `bcryptjs` with salt work factors (cost 10+). Passwords never stored in plain text. | [lib/auth.ts](file:///f:/Belle'Mi/lib/auth.ts) |
| **256-Bit Cryptographic JWT Sessions** | Sessions signed using `jose` with `HS256` symmetric key encryption and 7-day expiration. | [lib/auth.ts](file:///f:/Belle'Mi/lib/auth.ts) |
| **Secure Cookie Flags** | Session cookies set with `HttpOnly: true`, `SameSite: 'lax'`, `Secure: process.env.NODE_ENV === 'production'`, `Path: '/'`. Client-side JavaScript cannot read cookies. | [lib/auth.ts](file:///f:/Belle'Mi/lib/auth.ts) |
| **Zero Plaintext Secrets** | All secrets and credentials isolated in `.env`. A complete sanitized `.env.example` is provided for deployments. | [.env.example](file:///f:/Belle'Mi/.env.example) |

---

### A03: Injection Defenses (SQLi, XSS & Command Injection)
| Security Control | Implementation Details | Source File(s) |
| :--- | :--- | :--- |
| **SQL Injection (SQLi) Prevention** | PostgreSQL queries run strictly via Prisma ORM parameterized statements. Zero string concatenation in database queries. | [lib/prisma.ts](file:///f:/Belle'Mi/lib/prisma.ts)<br>[prisma/schema.prisma](file:///f:/Belle'Mi/prisma/schema.prisma) |
| **Cross-Site Scripting (Anti-XSS)** | React JSX automatic string escaping augmented by `sanitizeText()` stripping `<script>` tags, event handlers, and `<>` brackets. | [lib/security.ts](file:///f:/Belle'Mi/lib/security.ts)<br>[app/api/contact/route.ts](file:///f:/Belle'Mi/app/api/contact/route.ts) |
| **Content Security Policy (CSP)** | Restricts script execution to `'self'`, fonts to trusted CDNs, styles, and images to authorized domains. | [next.config.ts](file:///f:/Belle'Mi/next.config.ts) |

---

### A04: Insecure Design & Anti-Price Tampering
| Security Control | Implementation Details | Source File(s) |
| :--- | :--- | :--- |
| **Server-Authoritative Pricing** | Checkout API accepts only `{ productId, quantity, size, color }`. All unit prices, discounts, and delivery charges are re-fetched and computed on the server. Client price overrides are completely ignored. | [app/api/checkout/route.ts](file:///f:/Belle'Mi/app/api/checkout/route.ts) |
| **Duplicate TrxID Fraud Prevention** | `submitPayment()` scans all orders across the system to ensure Transaction IDs (bKash/Nagad/Rocket) cannot be reused across orders. | [lib/dataStore.ts](file:///f:/Belle'Mi/lib/dataStore.ts)<br>[app/api/orders/[orderNumber]/payment/route.ts](file:///f:/Belle'Mi/app/api/orders/[orderNumber]/payment/route.ts) |
| **Auto-Cancel Unpaid Orders** | Unpaid orders without a Transaction ID submitted within 24 hours are automatically released back into inventory. | [app/api/cron/auto-cancel-unpaid/route.ts](file:///f:/Belle'Mi/app/api/cron/auto-cancel-unpaid/route.ts)<br>[lib/dataStore.ts](file:///f:/Belle'Mi/lib/dataStore.ts) |

---

### A05: Security Headers & Misconfiguration
| Security Control | Implementation Details | Source File(s) |
| :--- | :--- | :--- |
| **Clickjacking Protection** | `X-Frame-Options: DENY` sent on all responses. Embedding in iframes prohibited. | [next.config.ts](file:///f:/Belle'Mi/next.config.ts) |
| **MIME Sniffing Prevention** | `X-Content-Type-Options: nosniff` sent on all responses. | [next.config.ts](file:///f:/Belle'Mi/next.config.ts) |
| **HSTS (Strict-Transport-Security)** | `max-age=63072000; includeSubDomains; preload` enforces HTTPS across all connections. | [next.config.ts](file:///f:/Belle'Mi/next.config.ts) |
| **Referrer Policy** | `Referrer-Policy: strict-origin-when-cross-origin` prevents leak of sensitive URLs. | [next.config.ts](file:///f:/Belle'Mi/next.config.ts) |
| **Permissions Policy** | Blocks camera, microphone, geolocation, and invasive tracking APIs (`camera=(), microphone=(), geolocation=()`). | [next.config.ts](file:///f:/Belle'Mi/next.config.ts) |

---

### A06: Vulnerable & Outdated Components
| Security Control | Implementation Details | Source File(s) |
| :--- | :--- | :--- |
| **Automated Dependency Overrides** | Enforced patched sub-dependencies in `package.json` (`braces: ^3.0.3`, `deepmerge-ts: ^7.1.5`). Runtime code free of high-risk vulnerabilities. | [package.json](file:///f:/Belle'Mi/package.json) |

---

### A07: Identification & Authentication Failures
| Security Control | Implementation Details | Source File(s) |
| :--- | :--- | :--- |
| **Password Complexity Policy** | Enforces minimum 8 characters, at least 1 uppercase letter, 1 lowercase letter, 1 digit, and 1 special symbol (`@$!%*?&#^_-+=`). | [lib/auth.ts](file:///f:/Belle'Mi/lib/auth.ts)<br>[app/(auth)/register/page.tsx](file:///f:/Belle'Mi/app/(auth)/register/page.tsx) |
| **Account Lockout on Brute Force** | 5 consecutive failed login attempts trigger a 15-minute account lockout with remaining time feedback. | [app/api/auth/login/route.ts](file:///f:/Belle'Mi/app/api/auth/login/route.ts) |
| **Sliding Window Rate Limiters** | Sensitive routes rate-limited by IP/user: Login (10/min), Register (5/15min), Password Change (5/15min), Contact Form (5/10min), Checkout (10/15min). | [lib/rateLimit.ts](file:///f:/Belle'Mi/lib/rateLimit.ts) |
| **Two-Factor Authentication (2FA)** | Optional admin 2FA PIN verification endpoint implemented for executive actions. | [app/api/admin/2fa/route.ts](file:///f:/Belle'Mi/app/api/admin/2fa/route.ts) |

---

### A08: Software & Data Integrity (File Upload Safety)
| Security Control | Implementation Details | Source File(s) |
| :--- | :--- | :--- |
| **Strict Image Whitelist** | Only `image/jpeg`, `image/png`, `image/webp`, and `image/avif` are permitted. Executable files (`.exe`, `.sh`, `.php`) and `.svg` (vector XSS) are blocked. | [lib/security.ts](file:///f:/Belle'Mi/lib/security.ts) |
| **File Size Threshold** | Strict 5MB limit enforced per file upload. | [lib/security.ts](file:///f:/Belle'Mi/lib/security.ts) |

---

### A09: Security Logging & Sensitive Data Invariance
| Security Control | Implementation Details | Source File(s) |
| :--- | :--- | :--- |
| **Zero Financial Gateway Code** | Strictly zero credit card collection, CVV storage, ATM PINs, or gateway tokens exist in the codebase. Only public Transaction IDs are recorded. | Global Codebase Architecture |
| **Stack Trace Suppression** | All API route error handlers log detailed stack traces to the private server console while returning generic, safe error messages to clients. | All `app/api/**/route.ts` handlers |

---

### A10: Open Redirects & SSRF Defenses
| Security Control | Implementation Details | Source File(s) |
| :--- | :--- | :--- |
| **URL-Encoded & CRLF Neutralization** | `sanitizeCallbackUrl()` rejects external schemes (`https:`, `http:`), protocol-relative links (`//`), backslashes (`/\`), JavaScript execution, and URL-encoded CRLF characters (`%0d%0a`), defaulting to `/account`. | [lib/security.ts](file:///f:/Belle'Mi/lib/security.ts)<br>[app/(auth)/login/page.tsx](file:///f:/Belle'Mi/app/(auth)/login/page.tsx)<br>[app/(auth)/register/page.tsx](file:///f:/Belle'Mi/app/(auth)/register/page.tsx) |
| **Honeypot Spam Defense** | Hidden `website` field traps automated spam bots, silently discarding submissions without alerting bots. | [app/api/contact/route.ts](file:///f:/Belle'Mi/app/api/contact/route.ts)<br>[app/contact/page.tsx](file:///f:/Belle'Mi/app/contact/page.tsx) |

---

## 2. Pre-Launch Production Checklist

Before launching `belle'mi` to public customers, verify each of the following steps:

- [ ] **1. HTTPS Certificate (SSL/TLS)**: Ensure SSL certificate is active on your custom domain (e.g. Let's Encrypt / Cloudflare). Verify HSTS header `max-age=63072000` is active.
- [ ] **2. Strong Production Admin Password**: Change the default admin password from `.env.example` to a unique 16+ character passphrase with uppercase, numbers, and symbols.
- [ ] **3. Environment Variables Audit**:
  - `AUTH_SECRET`: Generate a random 64-character hexadecimal key (`openssl rand -hex 32`).
  - `DATABASE_URL`: Ensure your production PostgreSQL connection string uses an encrypted connection (`sslmode=require`).
  - `NEXTAUTH_URL` and `NEXT_PUBLIC_APP_URL`: Set to your live canonical domain `https://bellemi.com`.
- [ ] **4. Merchant Account Numbers**: Confirm in `/admin/settings` that the live bKash Merchant, Nagad Merchant, and Bank account numbers are verified and belong to the company.
- [ ] **5. Automated Database Backups**: Configure daily automated snapshot backups on your PostgreSQL database (e.g. AWS RDS snapshots, Supabase automated backups, or pg_dump cron).
- [ ] **6. Unpaid Order Cancellation Cron**: Set up a server cron job or Vercel Cron to trigger `GET /api/cron/auto-cancel-unpaid` once every 60 minutes.
- [ ] **7. Test Order Simulation**:
  - Place a test order using bKash.
  - Submit a test Transaction ID from `/orders/[orderNumber]`.
  - Log in to `/admin/payments` and verify the payment.
  - Confirm the order status transitions to `CONFIRMED`.
  - Place a second test order using Cash on Delivery (COD) and verify `markCODPaid`.
- [ ] **8. Security Headers Verification**: Run `curl -I https://bellemi.com` and verify the presence of:
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Content-Security-Policy`
  - `Strict-Transport-Security`

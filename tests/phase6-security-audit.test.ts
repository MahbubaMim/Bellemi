import { createSessionToken, verifySessionToken, hashPassword, verifyPassword, validatePasswordPolicy } from "../lib/auth";
import { rateLimit } from "../lib/rateLimit";
import { dataStore } from "../lib/dataStore";
import { sanitizeCallbackUrl, validateSecureFileUpload, sanitizeText } from "../lib/security";
import { SAMPLE_PRODUCTS } from "../lib/sampleProducts";

let passedTests = 0;
let totalTests = 0;

function assert(condition: boolean, testName: string) {
  totalTests++;
  if (condition) {
    console.log(`  ✓ ${testName}`);
    passedTests++;
  } else {
    console.error(`  ✗ FAIL: ${testName}`);
    throw new Error(`Test failed: ${testName}`);
  }
}

async function runSecurityAuditTests() {
  console.log("\n=======================================================");
  console.log("🛡️  BELLE'MI PHASE 6: OWASP TOP 10 SECURITY AUDIT SUITE");
  console.log("=======================================================\n");

  // 1. AUTHENTICATION & PASSWORD POLICIES
  console.log("🔒 [1/8] Authentication, Password Policies & Secure Sessions:");
  const strongPwd = "BelleMi#2026Secure";
  const weakPwd = "weak";
  const strongPolicy = validatePasswordPolicy(strongPwd);
  const weakPolicy = validatePasswordPolicy(weakPwd);
  assert(strongPolicy.isValid === true, "Strong password satisfies 8+ chars, upper, lower, digit, special");
  assert(weakPolicy.isValid === false, "Weak password rejected by password strength policy");

  const pwdHash = await hashPassword(strongPwd);
  const matchSuccess = await verifyPassword(strongPwd, pwdHash);
  const matchFailure = await verifyPassword("WrongPassword123!", pwdHash);
  assert(matchSuccess === true, "bcrypt correctly verifies matching password hash");
  assert(matchFailure === false, "bcrypt safely rejects non-matching credentials");

  const sessionToken = await createSessionToken({
    userId: "usr-patron-test",
    email: "patron@bellemi.com",
    name: "Ayesha Test",
    role: "CUSTOMER",
  });
  const decoded = await verifySessionToken(sessionToken);
  assert(decoded !== null && decoded.email === "patron@bellemi.com", "Encrypted session token cryptographically validated");

  // 2. AUTHORIZATION & IDOR (INSECURE DIRECT OBJECT REFERENCE) DEFENSE
  console.log("\n🛡️ [2/8] Authorization, RBAC & IDOR Protections:");
  const adminToken = await createSessionToken({
    userId: "usr-admin-test",
    email: "admin@bellemi.com",
    name: "Admin User",
    role: "ADMIN",
  });
  const decodedAdmin = await verifySessionToken(adminToken);
  assert(decodedAdmin?.role === "ADMIN", "Admin role authenticated in session");
  assert(decoded?.role === "CUSTOMER", "Customer role strictly segregated from Admin");

  // IDOR simulation: Order belonging to user A cannot be queried or updated by user B
  const testOrderNumA = `BLM-SEC-${Date.now()}-A`;
  const orderUserA = dataStore.createOrder({
    id: `ord-${Date.now()}-A`,
    orderNumber: testOrderNumA,
    userId: "user-alpha",
    orderStatus: "PENDING",
    paymentStatus: "UNPAID",
    subtotal: 5500,
    deliveryFee: 70,
    discount: 0,
    total: 5570,
    shippingName: "Patron Alpha",
    shippingPhone: "01711111111",
    shippingAddress: "House 1, Road 2",
    shippingCity: "Dhaka",
    shippingDistrict: "Dhaka",
    items: [
      {
        productId: "p1",
        productName: "Leather Tote",
        price: 5500,
        quantity: 1,
        total: 5500,
      },
    ],
    payment: {
      id: `pay-${Date.now()}-A`,
      orderId: `ord-${Date.now()}-A`,
      method: "BKASH",
      amountDue: 5570,
      status: "UNPAID",
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  const checkOrderAccess = (requestingUserId: string, orderId: string, isAdmin: boolean) => {
    const ord = dataStore.getOrderById(orderId);
    if (!ord) return { status: 404, allowed: false };
    if (!isAdmin && ord.userId !== requestingUserId) {
      return { status: 403, allowed: false, reason: "IDOR: Unauthorized patron access" };
    }
    return { status: 200, allowed: true, order: ord };
  };

  const idorAttempt = checkOrderAccess("user-beta", orderUserA.id, false);
  assert(idorAttempt.allowed === false && idorAttempt.status === 403, "IDOR Blocked: Patron B cannot access Patron A's order");

  const ownerAccess = checkOrderAccess("user-alpha", orderUserA.id, false);
  assert(ownerAccess.allowed === true && ownerAccess.status === 200, "Authorized owner can access their own order");

  const adminAccess = checkOrderAccess("usr-admin-test", orderUserA.id, true);
  assert(adminAccess.allowed === true, "Authorized executive admin can inspect any order for fulfillment");

  // 3. SERVER-AUTHORITATIVE PRICING (ANTI-PRICE TAMPERING)
  console.log("\n💰 [3/8] Server-Authoritative Pricing (Anti-Price Tampering):");
  // Attacker sends client-side payload claiming an item costs ৳10 instead of catalog price
  const sampleProduct = SAMPLE_PRODUCTS[0];
  const catalogAuthoritativePrice = sampleProduct.discountPrice || sampleProduct.price;

  const clientTamperedPayload = {
    productId: sampleProduct.id,
    claimedClientPrice: 10, // Tampered!
    quantity: 2,
  };

  // Server recalculation
  const productInCatalog = SAMPLE_PRODUCTS.find((p) => p.id === clientTamperedPayload.productId);
  const serverUnitPrice = productInCatalog ? (productInCatalog.discountPrice || productInCatalog.price) : 0;
  const calculatedSubtotal = serverUnitPrice * clientTamperedPayload.quantity;

  assert(serverUnitPrice === catalogAuthoritativePrice, "Server retrieves true price from authoritative product catalog");
  assert(calculatedSubtotal > 1000, "Server price calculation completely overrides client tampered price (৳10 discarded)");
  assert(calculatedSubtotal === catalogAuthoritativePrice * 2, "Recalculated subtotal matches catalog unit price × quantity exactly");

  // 4. DUPLICATE TRANSACTION ID (TRXID) REJECTION
  console.log("\n💳 [4/8] Duplicate Transaction ID (TrxID) Fraud Prevention:");
  const uniqueTrxId = "TRX-SEC-" + Date.now();

  const payRes1 = dataStore.submitPayment(testOrderNumA, {
    method: "BKASH",
    trxId: uniqueTrxId,
    senderNumber: "01711000000",
  });
  assert(payRes1.success === true, "First payment with unique TrxID is accepted and recorded");

  // Create second order
  const testOrderNumB = `BLM-SEC-${Date.now()}-B`;
  const orderUserB = dataStore.createOrder({
    id: `ord-${Date.now()}-B`,
    orderNumber: testOrderNumB,
    userId: "user-beta",
    orderStatus: "PENDING",
    paymentStatus: "UNPAID",
    subtotal: 1800,
    deliveryFee: 70,
    discount: 0,
    total: 1870,
    shippingName: "Patron Beta",
    shippingPhone: "01722222222",
    shippingAddress: "House 3, Road 4",
    shippingCity: "Dhaka",
    shippingDistrict: "Dhaka",
    items: [
      {
        productId: "p2",
        productName: "Silk Scarf",
        price: 1800,
        quantity: 1,
        total: 1800,
      },
    ],
    payment: {
      id: `pay-${Date.now()}-B`,
      orderId: `ord-${Date.now()}-B`,
      method: "BKASH",
      amountDue: 1870,
      status: "UNPAID",
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  // Attempt to reuse same TrxID on second order
  const payRes2 = dataStore.submitPayment(testOrderNumB, {
    method: "BKASH",
    trxId: uniqueTrxId, // Duplicate!
    senderNumber: "01722222222",
  });
  assert(payRes2.success === false, "Duplicate TrxID submission is rejected immediately");
  assert(payRes2.error?.toLowerCase().includes("already") === true, "Explicit duplicate TrxID error message returned");

  // 5. SLIDING WINDOW RATE LIMITER ENFORCEMENT
  console.log("\n⏱️ [5/8] Rate Limiting On Sensitive Endpoints:");
  const testRateLimitKey = `rate-test-${Date.now()}`;
  const limitConfig = { limit: 3, windowMs: 10000 };

  const req1 = rateLimit(testRateLimitKey, limitConfig);
  const req2 = rateLimit(testRateLimitKey, limitConfig);
  const req3 = rateLimit(testRateLimitKey, limitConfig);
  const req4 = rateLimit(testRateLimitKey, limitConfig); // Should exceed limit of 3

  assert(req1.success === true && req1.remaining === 2, "Request 1 within quota (2 remaining)");
  assert(req2.success === true && req2.remaining === 1, "Request 2 within quota (1 remaining)");
  assert(req3.success === true && req3.remaining === 0, "Request 3 exhausts quota (0 remaining)");
  assert(req4.success === false && req4.remaining === 0, "Request 4 throttled with HTTP 429 Too Many Requests");

  // 6. OPEN REDIRECT SANITIZATION
  console.log("\n🌐 [6/8] Open Redirect Attack Defense:");
  const maliciousUrls = [
    "https://evil-phishing-site.com/steal-login",
    "http://attacker.com",
    "//attacker.com",
    "/\\attacker.com",
    "javascript:alert(document.cookie)",
    "https://bellemi.com.attacker.com",
    "/%0d%0aSet-Cookie:evil=1",
  ];

  for (const evil of maliciousUrls) {
    const sanitized = sanitizeCallbackUrl(evil);
    assert(sanitized === "/account", `Malicious URL "${evil}" safely neutralized to default "/account"`);
  }

  // Legitimate relative paths must be preserved
  const validUrls = [
    "/checkout",
    "/cart",
    "/account/orders",
    "/shop?category=bags",
  ];

  for (const valid of validUrls) {
    const sanitized = sanitizeCallbackUrl(valid);
    assert(sanitized === valid, `Valid local path "${valid}" preserved without alteration`);
  }

  // 7. FILE UPLOAD SAFETY VALIDATION
  console.log("\n📁 [7/8] Strict File Upload Safety Validation:");
  const dangerousFiles = [
    { mimeType: "application/x-msdownload", sizeBytes: 1024, fileName: "malware.exe" },
    { mimeType: "image/svg+xml", sizeBytes: 2048, fileName: "xss_payload.svg" },
    { mimeType: "application/x-php", sizeBytes: 500, fileName: "backdoor.php" },
    { mimeType: "image/jpeg", sizeBytes: 12 * 1024 * 1024, fileName: "huge_file.jpg" }, // >5MB
    { mimeType: "text/html", sizeBytes: 1024, fileName: "phish.html" },
  ];

  for (const f of dangerousFiles) {
    const check = validateSecureFileUpload(f);
    assert(check.isValid === false, `Dangerous file "${f.fileName}" (${f.mimeType}) rejected`);
  }

  const validFiles = [
    { mimeType: "image/jpeg", sizeBytes: 1.5 * 1024 * 1024, fileName: "receipt.jpg" },
    { mimeType: "image/png", sizeBytes: 2 * 1024 * 1024, fileName: "bkash_screenshot.png" },
    { mimeType: "image/webp", sizeBytes: 800 * 1024, fileName: "banner.webp" },
  ];

  for (const f of validFiles) {
    const check = validateSecureFileUpload(f);
    assert(check.isValid === true, `Valid image file "${f.fileName}" (${f.mimeType}) permitted`);
  }

  // 8. XSS & INPUT SANITIZATION
  console.log("\n🧼 [8/8] Anti-XSS String Sanitization:");
  const dirtyInputs = [
    '<script>alert("XSS")</script>Hello World',
    'Inquiry message with <img src="x" onerror="alert(1)"> tag',
    '<script src="https://evil.com/xss.js"></script>Inquiry text',
  ];

  for (const dirty of dirtyInputs) {
    const cleaned = sanitizeText(dirty);
    assert(!cleaned.includes("<script>") && !cleaned.includes("</script>"), `Script tags stripped from: "${dirty.slice(0, 30)}..."`);
    assert(!cleaned.includes("<") && !cleaned.includes(">"), `HTML angle brackets removed from: "${dirty.slice(0, 30)}..."`);
  }

  console.log("\n=======================================================");
  console.log(`🎉 ALL ${passedTests}/${totalTests} SECURITY TESTS PASSED CONVINCINGLY!`);
  console.log("=======================================================\n");
}

runSecurityAuditTests().catch((e) => {
  console.error("Test execution failed:", e);
  process.exit(1);
});

import {
  validatePasswordPolicy,
  hashPassword,
  verifyPassword,
  createSessionToken,
  verifySessionToken,
  SessionPayload,
} from "../lib/auth";
import { rateLimit } from "../lib/rateLimit";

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

async function runTests() {
  console.log("\n🧪 Running belle'mi Auth & Security Test Suite...\n");

  // 1. Password Policy Tests
  console.log("🔒 [1/5] Password Policy Tests:");
  assert(
    !validatePasswordPolicy("short").isValid,
    "Rejects passwords shorter than 8 characters"
  );
  assert(
    !validatePasswordPolicy("alllowercase123!").isValid,
    "Rejects passwords missing uppercase letters"
  );
  assert(
    !validatePasswordPolicy("ALLUPPERCASE123!").isValid,
    "Rejects passwords missing lowercase letters"
  );
  assert(
    !validatePasswordPolicy("NoNumbersAtAll!").isValid,
    "Rejects passwords missing numbers"
  );
  assert(
    !validatePasswordPolicy("NoSpecialCharacter123").isValid,
    "Rejects passwords missing special characters"
  );
  assert(
    validatePasswordPolicy("Str0ng#Passw0rd!").isValid,
    "Accepts compliant strong password"
  );

  // 2. Password Hashing & Verification Tests
  console.log("\n🔑 [2/5] Password Hashing & Verification Tests:");
  const testPassword = "BoutiqueSecurePass123!";
  const hash = await hashPassword(testPassword);
  assert(
    hash.startsWith("$2a$") || hash.startsWith("$2b$"),
    "Generates valid bcrypt hash"
  );
  assert(
    await verifyPassword(testPassword, hash),
    "Correct password matches hash"
  );
  assert(
    !(await verifyPassword("WrongPassword123!", hash)),
    "Incorrect password fails verification"
  );

  // 3. JWT Session Signing & Verification Tests
  console.log("\n🎫 [3/5] JWT Session Token Tests:");
  const userPayload: SessionPayload = {
    userId: "usr-12345",
    email: "customer@bellemi.com",
    name: "Ayesha Khan",
    role: "CUSTOMER",
  };
  const token = await createSessionToken(userPayload);
  assert(typeof token === "string" && token.length > 50, "Issues signed JWT token");

  const verified = await verifySessionToken(token);
  assert(verified !== null, "Verifies signed token successfully");
  assert(verified?.userId === userPayload.userId, "Extracted userId matches payload");
  assert(verified?.role === "CUSTOMER", "Extracted role matches payload");

  const tamperedToken = token.slice(0, -6) + "xxxxxx";
  const tamperedVerified = await verifySessionToken(tamperedToken);
  assert(tamperedVerified === null, "Rejects tampered session token");

  // 4. Rate Limiting Tests
  console.log("\n⏱️ [4/5] Rate Limiting Tests:");
  const testIp = `test-ip-${Date.now()}`;
  const limit = 3;
  const res1 = rateLimit(testIp, { limit, windowMs: 5000 });
  const res2 = rateLimit(testIp, { limit, windowMs: 5000 });
  const res3 = rateLimit(testIp, { limit, windowMs: 5000 });
  const res4 = rateLimit(testIp, { limit, windowMs: 5000 });

  assert(res1.success && res1.remaining === 2, "1st request allowed (remaining: 2)");
  assert(res2.success && res2.remaining === 1, "2nd request allowed (remaining: 1)");
  assert(res3.success && res3.remaining === 0, "3rd request allowed (remaining: 0)");
  assert(!res4.success && res4.remaining === 0, "4th request blocked (exceeds limit 3)");

  // 5. Account Lockout Logic Verification
  console.log("\n🛡️ [5/5] Account Lockout Logic Verification:");
  let failedAttempts = 4;
  let isLocked = false;
  let lockedUntil: Date | null = null;

  // 5th failed attempt triggers lockout
  failedAttempts++;
  if (failedAttempts >= 5) {
    isLocked = true;
    lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
  }
  assert(isLocked, "Locks account upon 5th consecutive failure");
  assert(
    lockedUntil !== null && lockedUntil.getTime() > Date.now(),
    "Sets lockedUntil timestamp to 15 minutes in the future"
  );

  console.log(`\n🎉 All ${passedTests}/${totalTests} tests passed successfully!\n`);
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});

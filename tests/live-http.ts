import { createSessionToken } from "../lib/auth";

async function testLiveRoutes() {
  console.log("Testing live server HTTP security enforcement on http://localhost:3000...\n");

  // 1. Unauthenticated request to /api/admin/stats
  const res1 = await fetch("http://localhost:3000/api/admin/stats");
  console.log("  [1/4] Unauthenticated /api/admin/stats status:", res1.status);
  if (res1.status !== 401) throw new Error("Expected 401 for unauthenticated request, got " + res1.status);
  console.log("  ✓ Unauthenticated access blocked (401)");

  // 2. Customer token request to /api/admin/stats
  const customerToken = await createSessionToken({
    userId: "usr-patron-001",
    email: "patron@bellemi.com",
    name: "Ayesha Khan",
    role: "CUSTOMER",
  });
  const res2 = await fetch("http://localhost:3000/api/admin/stats", {
    headers: { Cookie: "bellemi_session=" + customerToken },
  });
  console.log("  [2/4] Customer token /api/admin/stats status:", res2.status);
  if (res2.status !== 403) throw new Error("Expected 403 for customer token, got " + res2.status);
  console.log("  ✓ Customer role access blocked (403)");

  // 3. Admin token request to /api/admin/stats
  const adminToken = await createSessionToken({
    userId: "usr-admin-001",
    email: "admin@bellemi.com",
    name: "belle'mi Executive",
    role: "ADMIN",
  });
  const res3 = await fetch("http://localhost:3000/api/admin/stats", {
    headers: { Cookie: "bellemi_session=" + adminToken },
  });
  console.log("  [3/4] Admin token /api/admin/stats status:", res3.status);
  if (res3.status !== 200) throw new Error("Expected 200 for admin token, got " + res3.status);
  const data3 = await res3.json();
  console.log("  ✓ Admin role access granted (200), total orders:", data3.metrics?.totalOrders);

  // 4. Test Auto-Cancel Unpaid Orders Cron Endpoint
  const res4 = await fetch("http://localhost:3000/api/cron/auto-cancel-unpaid");
  console.log("  [4/4] Auto-cancel cron trigger status:", res4.status);
  const data4 = await res4.json();
  if (res4.status !== 200 || !data4.success) throw new Error("Cron endpoint failed");
  console.log("  ✓ Auto-cancel cron executed successfully (200)");

  console.log("\n🎉 ALL LIVE SERVER HTTP SECURITY & ADMIN CHECKS VERIFIED SUCCESSFULLY!\n");
}

testLiveRoutes().catch((e) => {
  console.error("Error:", e);
  process.exit(1);
});

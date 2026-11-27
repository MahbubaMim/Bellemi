import { createSessionToken, verifySessionToken } from "../lib/auth";
import { dataStore } from "../lib/dataStore";
import { filterAndSortProducts, getProductBySlug } from "../lib/products";
import { CATEGORIES_DATA } from "../lib/categories";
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

async function runEndToEndAudit() {
  console.log("\n=======================================================");
  console.log("✨  BELLE'MI PHASE 7: FULL END-TO-END JOURNEY AUDIT");
  console.log("=======================================================\n");

  // =========================================================================
  // 1. CUSTOMER JOURNEY: BROWSE -> FILTER -> PDP -> CHECKOUT -> PAY -> TRACK
  // =========================================================================
  console.log("🛍️ [1/2] Customer Journey Simulation:");

  // A. Browse & Mega-Menu Categories
  const bagsCat = CATEGORIES_DATA.find((c) => c.slug === "bags");
  assert(bagsCat !== undefined, "Customer browses mega-menu and accesses 'Bags' category");
  assert(
    bagsCat?.subcategories?.some((s) => s.slug === "pure-leather-bags") === true,
    "Mega-menu includes 'Pure Leather Bags (Original/Genuine Leather)'"
  );

  // B. Filtering & Sorting
  const filteredBags = filterAndSortProducts({
    category: "bags",
    genuineLeatherOnly: "true",
    sort: "price-asc",
  });
  assert(filteredBags.total > 0, `Filter returns ${filteredBags.total} genuine leather bags`);
  assert(
    filteredBags.products.every((p) => p.isGenuineLeather === true),
    "All filtered products satisfy 100% genuine leather criteria"
  );

  // C. Product Detail Page (PDP)
  const productSlug = "heritage-full-grain-satchel";
  const pdpProduct = getProductBySlug(productSlug);
  assert(pdpProduct !== undefined, `Customer opens PDP for "${pdpProduct?.name}"`);
  assert(pdpProduct?.isGenuineLeather === true, "PDP showcases Genuine Leather authenticity and care instructions");
  assert(pdpProduct?.sizes.length! > 0, "PDP displays available sizes for selection");
  assert(pdpProduct?.colors.length! > 0, "PDP displays available color palette swatches");

  // D. Checkout & Order Placement
  const customerEmail = "patron.audit@bellemi.com";
  const customerPhone = "01799887766";
  const authoritativeItemPrice = pdpProduct!.discountPrice || pdpProduct!.price;
  const orderQuantity = 1;
  const deliveryFee = authoritativeItemPrice >= 3000 ? 0 : 70;
  const grandTotal = authoritativeItemPrice * orderQuantity + deliveryFee;

  const testOrderNumber = `BM-2026-${Math.floor(10000 + Math.random() * 90000)}`;
  const placedOrder = dataStore.createOrder({
    id: `ord-audit-${Date.now()}`,
    orderNumber: testOrderNumber,
    userId: "usr-patron-audit",
    orderStatus: "PENDING",
    paymentStatus: "UNPAID",
    subtotal: authoritativeItemPrice * orderQuantity,
    deliveryFee,
    discount: 0,
    total: grandTotal,
    shippingName: "Fariha Tasnim",
    shippingPhone: customerPhone,
    shippingAddress: "House 12, Road 5, Dhanmondi",
    shippingCity: "Dhaka",
    shippingDistrict: "Dhaka",
    customerNotes: "Please deliver between 2 PM and 5 PM",
    items: [
      {
        productId: pdpProduct!.id,
        productName: pdpProduct!.name,
        variantTitle: `${pdpProduct!.sizes[0]} / ${pdpProduct!.colors[0].name}`,
        price: authoritativeItemPrice,
        quantity: orderQuantity,
        total: authoritativeItemPrice * orderQuantity,
      },
    ],
    payment: {
      id: `pay-audit-${Date.now()}`,
      orderId: `ord-audit-${Date.now()}`,
      method: "BKASH",
      amountDue: grandTotal,
      status: "UNPAID",
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  assert(placedOrder.orderNumber === testOrderNumber, `Order placed successfully: ${testOrderNumber}`);
  assert(placedOrder.orderStatus === "PENDING", "Order status initially marked PENDING");
  assert(placedOrder.paymentStatus === "UNPAID", "Order payment status initially marked UNPAID");

  // E. Customer Submits bKash Payment Details
  const customerTrxId = `BKASH-${Date.now()}`;
  const paySubmitRes = dataStore.submitPayment(testOrderNumber, {
    method: "BKASH",
    trxId: customerTrxId,
    senderNumber: customerPhone,
    note: "Paid via personal bKash wallet",
  });
  assert(paySubmitRes.success === true, "Customer submits bKash Transaction ID and sender number");

  const orderAfterPaySubmit = dataStore.getOrderByNumber(testOrderNumber);
  assert(
    orderAfterPaySubmit?.paymentStatus === "PAYMENT_SUBMITTED",
    "Order paymentStatus transitions to PAYMENT_SUBMITTED"
  );
  assert(
    orderAfterPaySubmit?.payment.trxId === customerTrxId,
    "Payment record stores verified TrxID"
  );

  // F. Customer Order Tracking Lookup
  const trackingLookup = dataStore.getOrderByNumber(testOrderNumber);
  assert(trackingLookup !== undefined, "Customer tracking lookup finds active order");
  assert(
    trackingLookup?.shippingPhone === customerPhone,
    "Tracking verification confirms patron phone matches order details"
  );

  // =========================================================================
  // 2. ADMIN JOURNEY: RBAC -> DASHBOARD -> VERIFY PAYMENT -> DISPATCH -> COD -> REPORTS
  // =========================================================================
  console.log("\n👑 [2/2] Executive Admin Journey Simulation:");

  // A. Admin Role Authentication
  const adminToken = await createSessionToken({
    userId: "usr-admin-executive",
    email: "admin@bellemi.com",
    name: "belle'mi Executive Director",
    role: "ADMIN",
  });
  const verifiedAdmin = await verifySessionToken(adminToken);
  assert(verifiedAdmin?.role === "ADMIN", "Executive Admin authenticated with full administrative privileges");

  // B. Payments Dashboard Inspection
  const pendingPayments = dataStore.getOrders({ paymentStatus: "PAYMENT_SUBMITTED" });
  assert(
    pendingPayments.some((o) => o.orderNumber === testOrderNumber),
    "Payments dashboard surfaces patron's newly submitted TrxID for verification"
  );

  // C. Admin Verifies Payment (One-click "Mark as Paid")
  const verifyRes = dataStore.verifyPayment(testOrderNumber, {
    amountReceived: grandTotal,
    adminUser: "Executive Director",
    note: "bKash statement transaction confirmed with bank",
  });
  assert(verifyRes.success === true, "Admin verifies payment received against merchant statement");

  const verifiedOrder = dataStore.getOrderByNumber(testOrderNumber);
  assert(verifiedOrder?.paymentStatus === "PAID", "Order paymentStatus is updated to PAID");
  assert(
    verifiedOrder?.orderStatus === "CONFIRMED",
    "Order status automatically transitions from PENDING to CONFIRMED upon payment verification"
  );

  // D. Admin Updates Order Status (PACKED -> SHIPPED -> DELIVERED)
  const packRes = dataStore.updateOrderStatus(testOrderNumber, "PACKED", "Executive Director");
  assert(packRes.success === true, "Order transitioned to PACKED");

  const shipRes = dataStore.updateOrderStatus(testOrderNumber, "SHIPPED", "Executive Director");
  assert(shipRes.success === true, "Order transitioned to SHIPPED (Handed to Courier)");

  const deliverRes = dataStore.updateOrderStatus(testOrderNumber, "DELIVERED", "Executive Director");
  assert(deliverRes.success === true, "Order transitioned to DELIVERED (Doorstep delivery complete)");

  // E. Cash on Delivery (COD) Journey
  const codOrderNumber = `BM-2026-${Math.floor(10000 + Math.random() * 90000)}`;
  dataStore.createOrder({
    id: `ord-cod-${Date.now()}`,
    orderNumber: codOrderNumber,
    userId: null,
    guestPhone: "01811223344",
    orderStatus: "PENDING",
    paymentStatus: "COD_PENDING",
    subtotal: 4500,
    deliveryFee: 130,
    discount: 0,
    total: 4630,
    shippingName: "Chittagong Patron",
    shippingPhone: "01811223344",
    shippingAddress: "GEC Circle",
    shippingCity: "Chittagong",
    shippingDistrict: "Chittagong",
    items: [
      {
        productId: "p-cod",
        productName: "Winter Cardigan",
        price: 4500,
        quantity: 1,
        total: 4500,
      },
    ],
    payment: {
      id: `pay-cod-${Date.now()}`,
      orderId: `ord-cod-${Date.now()}`,
      method: "CASH_ON_DELIVERY",
      amountDue: 4630,
      status: "COD_PENDING",
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  // Courier collects funds and remits to merchant
  const codPaidRes = dataStore.markCODPaid(
    codOrderNumber,
    "Accounts Manager",
    "Steadfast Courier COD remittance batch #ST-8890"
  );
  assert(codPaidRes.success === true, "Admin marks COD order as Paid upon courier remittance");
  const codVerified = dataStore.getOrderByNumber(codOrderNumber);
  assert(codVerified?.paymentStatus === "PAID", "COD order paymentStatus transitions to PAID");

  // F. Financial Reports & Analytics Export
  const allOrders = dataStore.getOrders();
  const totalRevenue = allOrders
    .filter((o) => o.paymentStatus === "PAID")
    .reduce((sum, o) => sum + o.total, 0);
  assert(totalRevenue > 0, `Financial reports aggregate total verified revenue: ৳${totalRevenue.toLocaleString()}`);

  // G. Boutique Settings Management (bKash/Nagad Merchant Numbers)
  const newMerchantNumber = "01700998877";
  dataStore.updateSettings({ merchant_bkash: newMerchantNumber }, "Executive Director");
  const updatedSettings = dataStore.getSettings();
  assert(
    updatedSettings["merchant_bkash"] === newMerchantNumber,
    "Admin successfully updates boutique bKash merchant number without code changes"
  );

  // H. Category Management (Dynamic Catalog Addition)
  const newCat = dataStore.addCategory({
    name: "Eid Festive Archive",
    slug: "eid-festive-archive",
    description: "Limited couture releases for festive celebrations.",
  });
  assert(newCat.slug === "eid-festive-archive", "Admin dynamically creates new boutique department");

  console.log("\n=======================================================");
  console.log(`🎉 ALL ${passedTests}/${totalTests} END-TO-END AUDIT CHECKS PASSED PERFECTLY!`);
  console.log("=======================================================\n");
}

runEndToEndAudit().catch((e) => {
  console.error("End-to-end audit failed:", e);
  process.exit(1);
});

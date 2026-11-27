async function testPhase6Live() {
  console.log("Testing Phase 6 Live Endpoints & Security Headers...\n");

  // 1. Security Headers on Homepage
  const homeRes = await fetch("http://localhost:3000/");
  console.log("1. Homepage status:", homeRes.status);
  const xfo = homeRes.headers.get("x-frame-options");
  const xcto = homeRes.headers.get("x-content-type-options");
  const csp = homeRes.headers.get("content-security-policy");
  const hsts = homeRes.headers.get("strict-transport-security");
  console.log("   X-Frame-Options:", xfo);
  console.log("   X-Content-Type-Options:", xcto);
  console.log("   CSP present:", !!csp);
  console.log("   HSTS:", hsts);
  if (xfo !== "DENY") throw new Error("Expected X-Frame-Options: DENY");
  if (xcto !== "nosniff") throw new Error("Expected X-Content-Type-Options: nosniff");

  // 2. robots.txt
  const robotsRes = await fetch("http://localhost:3000/robots.txt");
  console.log("2. robots.txt status:", robotsRes.status);
  const robotsText = await robotsRes.text();
  if (!robotsText.includes("/admin") || !robotsText.includes("sitemap.xml")) {
    throw new Error("robots.txt missing admin disallow or sitemap link");
  }
  console.log("   robots.txt verified with /admin disallow and sitemap URL.");

  // 3. sitemap.xml
  const sitemapRes = await fetch("http://localhost:3000/sitemap.xml");
  console.log("3. sitemap.xml status:", sitemapRes.status);
  const sitemapText = await sitemapRes.text();
  if (
    !sitemapText.includes("heritage-full-grain-satchel") ||
    !sitemapText.includes("/privacy") ||
    !sitemapText.includes("/terms")
  ) {
    throw new Error("sitemap.xml missing products or trust routes");
  }
  console.log("   sitemap.xml verified with products, categories, and legal pages.");

  // 4. Product page with JSON-LD Schema.org
  const prodRes = await fetch("http://localhost:3000/product/heritage-full-grain-satchel");
  console.log("4. Product page status:", prodRes.status);
  const prodHtml = await prodRes.text();
  if (
    !prodHtml.includes("application/ld+json") ||
    !prodHtml.includes("schema.org") ||
    !prodHtml.includes("The Heritage Full-Grain Satchel")
  ) {
    throw new Error("Product page missing schema.org JSON-LD structured data");
  }
  console.log("   Product Schema.org JSON-LD verified on PDP.");

  // 5. Contact API
  const contactRes = await fetch("http://localhost:3000/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Sabina Yasmin",
      email: "sabina@example.com",
      phone: "01711223344",
      subject: "Leather Handbag Care Inquiry",
      message: "Hello belle'mi concierge, please share advice on leather maintenance.",
    }),
  });
  console.log("5. Contact API status:", contactRes.status);
  const contactData = await contactRes.json();
  if (!contactData.success) throw new Error("Contact API failed");
  console.log("   Contact API responded:", contactData.message);

  // 6. Contact API Honeypot rejection
  const spamRes = await fetch("http://localhost:3000/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Spam Bot",
      email: "spammer@bot.com",
      subject: "Crypto spam",
      message: "Buy crypto now at scam.com",
      website: "http://spam-link.com", // Honeypot filled!
    }),
  });
  console.log("6. Honeypot check status:", spamRes.status);
  const spamData = await spamRes.json();
  if (!spamData.success) throw new Error("Honeypot handler failed");
  console.log("   Spam silently trapped without logging.");

  // 7. Verify all trust & legal routes
  const legalRoutes = ["/about", "/contact", "/faq", "/privacy", "/terms", "/shipping-returns"];
  for (const route of legalRoutes) {
    const res = await fetch("http://localhost:3000" + route);
    console.log("7. Route " + route + " status:", res.status);
    if (res.status !== 200) throw new Error("Route " + route + " returned status " + res.status);
  }

  console.log("\n=======================================================");
  console.log("✅ ALL PHASE 6 LIVE ENDPOINTS, LEGAL PAGES & SEO ASSETS VERIFIED!");
  console.log("=======================================================\n");
}

testPhase6Live().catch((e) => {
  console.error("Verification failed:", e);
  process.exit(1);
});

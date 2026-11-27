import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { CATEGORIES_DATA } from "../lib/categories";
import { SAMPLE_PRODUCTS } from "../lib/sampleProducts";

const prisma = new PrismaClient();

async function main() {
  console.log("🌸 Starting belle'mi database seed...");

  // 1. Seed Admin User from Environment variables
  const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    throw new Error("ADMIN_PASSWORD must be set in your environment before seeding.");
  }
  const adminName = process.env.ADMIN_NAME || "belle'mi Executive";

  const adminPasswordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      emailVerified: true,
    },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      emailVerified: true,
      phone: "01711000000",
    },
  });
  console.log(`✅ Admin seeded: ${admin.email} (Role: ${admin.role})`);

  // 2. Seed Default Settings
  const settings = [
    { key: "BKASH_NUMBER", value: process.env.BKASH_MERCHANT_NUMBER || "01700000000", description: "bKash Merchant Account Number" },
    { key: "NAGAD_NUMBER", value: process.env.NAGAD_MERCHANT_NUMBER || "01800000000", description: "Nagad Merchant Account Number" },
    { key: "ROCKET_NUMBER", value: process.env.ROCKET_MERCHANT_NUMBER || "01900000000", description: "Rocket Merchant Account Number" },
    { key: "BANK_NAME", value: process.env.BANK_NAME || "City Bank PLC", description: "Bank Name" },
    { key: "BANK_ACCOUNT_NAME", value: process.env.BANK_ACCOUNT_NAME || "belle'mi Boutique", description: "Account Beneficiary Name" },
    { key: "BANK_ACCOUNT_NUMBER", value: process.env.BANK_ACCOUNT_NUMBER || "1234567890123", description: "Bank Account Number" },
    { key: "BANK_BRANCH", value: process.env.BANK_BRANCH || "Gulshan 2, Dhaka", description: "Branch Location" },
    { key: "INSIDE_DHAKA_FEE", value: "70", description: "Standard Delivery Fee inside Dhaka (BDT)" },
    { key: "OUTSIDE_DHAKA_FEE", value: "130", description: "Standard Delivery Fee outside Dhaka (BDT)" },
    { key: "FREE_DELIVERY_MIN", value: "3000", description: "Order subtotal threshold for complimentary shipping" },
  ];

  for (const s of settings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: { value: s.value, description: s.description },
      create: s,
    });
  }
  console.log(`✅ Seeded ${settings.length} boutique configuration settings`);

  // 3. Seed Promotional Coupons
  const coupons = [
    {
      code: "BELLEMI10",
      discountType: "PERCENTAGE" as const,
      discountValue: 10,
      minOrderValue: 3000,
      maxDiscount: 1500,
      isActive: true,
    },
    {
      code: "WELCOME500",
      discountType: "FIXED_AMOUNT" as const,
      discountValue: 500,
      minOrderValue: 4000,
      isActive: true,
    },
    {
      code: "LEATHERLUXE",
      discountType: "PERCENTAGE" as const,
      discountValue: 15,
      minOrderValue: 6000,
      maxDiscount: 2000,
      isActive: true,
    },
  ];

  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: c,
      create: c,
    });
  }
  console.log(`✅ Seeded ${coupons.length} promotional coupons`);

  // 4. Seed Categories and Subcategories
  const categoryMap = new Map<string, string>(); // slug -> categoryId

  for (let i = 0; i < CATEGORIES_DATA.length; i++) {
    const cat = CATEGORIES_DATA[i];
    const createdCat = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        image: cat.image,
        sortOrder: i,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        image: cat.image,
        sortOrder: i,
      },
    });

    categoryMap.set(cat.slug, createdCat.id);

    // Subcategories
    if (cat.subcategories) {
      for (let j = 0; j < cat.subcategories.length; j++) {
        const sub = cat.subcategories[j];
        const createdSub = await prisma.category.upsert({
          where: { slug: sub.slug },
          update: {
            name: sub.name,
            parentId: createdCat.id,
            sortOrder: j,
          },
          create: {
            name: sub.name,
            slug: sub.slug,
            parentId: createdCat.id,
            sortOrder: j,
          },
        });
        categoryMap.set(sub.slug, createdSub.id);
      }
    }
  }
  console.log(`✅ Seeded categories and subcategories`);

  // 5. Seed 42 Realistic Products with Variants and Images
  console.log(`⏳ Seeding ${SAMPLE_PRODUCTS.length} realistic boutique products...`);

  for (const p of SAMPLE_PRODUCTS) {
    // Determine category ID
    const targetSlug = p.subCategorySlug || p.categorySlug;
    const categoryId = categoryMap.get(targetSlug) || categoryMap.get(p.categorySlug) || Array.from(categoryMap.values())[0];

    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        description: p.description,
        price: p.price,
        discountPrice: p.discountPrice,
        material: p.material,
        isGenuineLeather: p.isGenuineLeather,
        rating: p.rating,
        reviewCount: p.reviewCount,
        soldCount: p.soldCount,
        featured: p.featured,
        categoryId,
      },
      create: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        price: p.price,
        discountPrice: p.discountPrice,
        material: p.material,
        isGenuineLeather: p.isGenuineLeather,
        rating: p.rating,
        reviewCount: p.reviewCount,
        soldCount: p.soldCount,
        featured: p.featured,
        categoryId,
      },
    });

    // Seed Images
    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    const imageList = p.images.length > 0 ? p.images : [p.image];
    for (let idx = 0; idx < imageList.length; idx++) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: imageList[idx],
          alt: `${p.name} photo ${idx + 1}`,
          isPrimary: idx === 0,
          sortOrder: idx,
        },
      });
    }

    // Seed Variants (sizes x colors)
    await prisma.productVariant.deleteMany({ where: { productId: product.id } });
    for (const size of p.sizes) {
      if (p.colors && p.colors.length > 0) {
        for (const col of p.colors) {
          const sku = `${p.slug.slice(0, 10).toUpperCase()}-${size.replace(/\s+/g, "")}-${col.name.slice(0, 3).toUpperCase()}`;
          await prisma.productVariant.create({
            data: {
              productId: product.id,
              size,
              color: col.name,
              colorHex: col.hex,
              stock: Math.floor(Math.random() * 25) + 5,
              sku: `${sku}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`,
            },
          });
        }
      } else {
        await prisma.productVariant.create({
          data: {
            productId: product.id,
            size,
            stock: 20,
            sku: `${p.slug.slice(0, 10).toUpperCase()}-${size.replace(/\s+/g, "")}`,
          },
        });
      }
    }
  }

  console.log(`✅ Successfully seeded all ${SAMPLE_PRODUCTS.length} sample products with variants & images!`);
  console.log("✨ belle'mi seed finished smoothly!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

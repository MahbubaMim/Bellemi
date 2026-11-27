import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { SAMPLE_PRODUCTS, SampleProduct } from "./sampleProducts";
import { CATEGORIES_DATA, CategoryItem } from "./categories";

export interface DBAddress {
  id: string;
  userId: string;
  name: string;
  phone: string;
  addressLine: string;
  city: string;
  district: string;
  postalCode?: string;
  isDefault: boolean;
  createdAt: string;
}

export interface DBUser {
  id: string;
  email: string;
  name: string;
  phone?: string;
  passwordHash: string;
  role: "CUSTOMER" | "ADMIN";
  emailVerified: boolean;
  twoFactorEnabled?: boolean;
  twoFactorSecret?: string;
  failedLoginAttempts: number;
  lockedUntil?: Date | null;
  createdAt: string;
}

export interface DBOrderItem {
  productId: string;
  productName: string;
  variantTitle?: string;
  price: number;
  quantity: number;
  total: number;
  image?: string;
}

export interface DBPayment {
  id: string;
  orderId: string;
  method: "BKASH" | "NAGAD" | "ROCKET" | "BANK_TRANSFER" | "CASH_ON_DELIVERY";
  amountDue: number;
  amountReceived?: number;
  trxId?: string;
  senderNumber?: string;
  screenshotUrl?: string;
  status: "UNPAID" | "PAYMENT_SUBMITTED" | "PAID" | "REJECTED" | "COD_PENDING" | "REFUNDED" | "PARTIALLY_PAID";
  verifiedBy?: string;
  verifiedAt?: string;
  note?: string;
  submittedAt?: string;
}

export interface DBOrder {
  id: string;
  orderNumber: string;
  userId?: string | null;
  guestEmail?: string | null;
  guestPhone?: string;
  orderStatus: "PENDING" | "CONFIRMED" | "PACKED" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "RETURNED";
  paymentStatus: "UNPAID" | "PAYMENT_SUBMITTED" | "PAID" | "REJECTED" | "COD_PENDING" | "REFUNDED" | "PARTIALLY_PAID";
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingDistrict: string;
  customerNotes?: string;
  items: DBOrderItem[];
  payment: DBPayment;
  createdAt: string;
  updatedAt: string;
}

export interface DBAuditLog {
  id: string;
  userId?: string;
  userName?: string;
  action: string;
  entity: string;
  entityId?: string;
  details?: string;
  ipAddress?: string;
  createdAt: string;
}

export interface DBCoupon {
  id: string;
  code: string;
  discountType: "PERCENTAGE" | "FIXED_AMOUNT";
  discountValue: number;
  minOrderValue: number;
  maxDiscount?: number;
  expiresAt?: string;
  isActive: boolean;
  usedCount: number;
}

export interface DBReview {
  id: string;
  productId: string;
  productName: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  isModerated: boolean;
  approved: boolean;
  createdAt: string;
}

export interface DBSetting {
  key: string;
  value: string;
  description: string;
  updatedAt: string;
}

// In-Memory Global Store with Single Source of Truth
class BellemiDataStore {
  private users: Map<string, DBUser> = new Map();
  private addresses: Map<string, DBAddress> = new Map();
  private products: Map<string, SampleProduct> = new Map();
  private categories: CategoryItem[] = [];
  private orders: Map<string, DBOrder> = new Map();
  private coupons: Map<string, DBCoupon> = new Map();
  private reviews: Map<string, DBReview> = new Map();
  private settings: Map<string, DBSetting> = new Map();
  private auditLogs: DBAuditLog[] = [];
  private initialized = false;

  constructor() {
    this.init();
  }

  private init() {
    if (this.initialized) return;
    this.initialized = true;

    // 1. Initial Settings
    const defaultSettings: [string, string, string][] = [
      ["BKASH_NUMBER", process.env.BKASH_MERCHANT_NUMBER || "01700000000", "bKash Merchant Account Number"],
      ["NAGAD_NUMBER", process.env.NAGAD_MERCHANT_NUMBER || "01800000000", "Nagad Merchant Account Number"],
      ["ROCKET_NUMBER", process.env.ROCKET_MERCHANT_NUMBER || "01900000000", "Rocket Merchant Account Number"],
      ["BANK_NAME", process.env.BANK_NAME || "City Bank PLC", "Authorized Banking Partner"],
      ["BANK_ACCOUNT_NAME", process.env.BANK_ACCOUNT_NAME || "Belle'Mi Ltd", "Account Beneficiary"],
      ["BANK_ACCOUNT_NUMBER", process.env.BANK_ACCOUNT_NUMBER || "1234567890123", "Account Number"],
      ["BANK_BRANCH", process.env.BANK_BRANCH || "Gulshan 2, Dhaka", "Bank Branch"],
      ["COD_ENABLED", "true", "Cash On Delivery Availability"],
      ["INSIDE_DHAKA_FEE", "70", "Delivery charge inside Dhaka (BDT)"],
      ["OUTSIDE_DHAKA_FEE", "130", "Delivery charge outside Dhaka (BDT)"],
      ["FREE_DELIVERY_MIN", "3000", "Free delivery threshold (BDT)"],
      ["AUTO_CANCEL_HOURS", "24", "Auto-cancellation timer for unpaid orders (hours)"],
      ["ADMIN_2FA_ENABLED", "false", "Require Two-Factor Authentication for Admin console"],
      ["ADMIN_2FA_SECRET", process.env.ADMIN_2FA_SECRET || randomBytes(16).toString("hex").toUpperCase(), "Admin 2FA TOTP Secret Key"],
      ["SHOP_PHONE", "01748950109", "Customer Support & Inquiry Phone Number"],
      ["SHOP_WHATSAPP", "01748950109", "Official WhatsApp Contact Number"],
      ["WHATSAPP_NUMBER", "01748950109", "Official Concierge Phone & WhatsApp Number"],
      ["WHATSAPP_LINK", "https://wa.me/8801748950109", "Direct WhatsApp Chat URL"],
      ["SHOP_EMAIL", "support@bellemi.com", "Customer Support Email Address"],
      ["SHOP_ADDRESS", "Dhaka, Bangladesh", "Store & Office Location"],
    ];

    for (const [key, value, description] of defaultSettings) {
      this.settings.set(key, { key, value, description, updatedAt: new Date().toISOString() });
    }

    // 2. Default Admin & Sample Patron
    // No hardcoded passwords: set ADMIN_PASSWORD in your environment to log in as admin.
    if (!process.env.ADMIN_PASSWORD) {
      console.warn("[security] ADMIN_PASSWORD is not set; admin login is disabled until it is configured.");
    }
    const adminPassHash = bcrypt.hashSync(process.env.ADMIN_PASSWORD || randomBytes(24).toString("hex"), 10);
    const patronPassHash = bcrypt.hashSync(process.env.DEMO_PATRON_PASSWORD || randomBytes(24).toString("hex"), 10);

    const adminUser: DBUser = {
      id: "usr-admin-001",
      email: (process.env.ADMIN_EMAIL || "admin@bellemi.com").toLowerCase(),
      name: process.env.ADMIN_NAME || "belle'mi Executive",
      phone: "01711000000",
      passwordHash: adminPassHash,
      role: "ADMIN",
      emailVerified: true,
      twoFactorEnabled: false,
      failedLoginAttempts: 0,
      createdAt: new Date().toISOString(),
    };

    const patronUser: DBUser = {
      id: "usr-patron-001",
      email: "patron@bellemi.com",
      name: "Ayesha Khan",
      phone: "01712345678",
      passwordHash: patronPassHash,
      role: "CUSTOMER",
      emailVerified: true,
      failedLoginAttempts: 0,
      createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    };

    this.users.set(adminUser.id, adminUser);
    this.users.set(adminUser.email, adminUser);
    this.users.set(patronUser.id, patronUser);
    this.users.set(patronUser.email, patronUser);

    // 3. Patron Address
    const patronAddr: DBAddress = {
      id: "addr-001",
      userId: patronUser.id,
      name: "Ayesha Khan",
      phone: "01712345678",
      addressLine: "House 42, Road 11, Block D, Banani",
      city: "Dhaka",
      district: "Dhaka",
      postalCode: "1213",
      isDefault: true,
      createdAt: new Date().toISOString(),
    };
    this.addresses.set(patronAddr.id, patronAddr);

    // 4. Products (Initialize stock, status, SKU, unique piece flags, and custom specifications)
    SAMPLE_PRODUCTS.forEach((p, idx) => {
      // Seed realistic boutique stock levels (including low-stock unique pieces <= 15 for dashboard alerts)
      const defaultStockMap: Record<string, number> = {
        "prod-demo-scarlet-cardigan": 4,
        "prod-demo-apricot-dress": 3,
        "prod-demo-python-satchel": 1,
        "prod-demo-scarlet-clutch": 2,
        "prod-demo-wildcat-crossbody": 2,
        "prod-demo-blush-cardigan": 5,
        "prod-demo-fringe-vest": 3,
        "prod-demo-kids-pullover": 6,
      };
      const assignedStock =
        p.stock !== undefined
          ? p.stock
          : defaultStockMap[p.id] !== undefined
            ? defaultStockMap[p.id]
            : (idx % 7) + 1;

      const defaultSpecs =
        p.customSpecs && p.customSpecs.length > 0
          ? p.customSpecs
          : [
            { label: "Craftsmanship", value: p.isGenuineLeather ? "Hand-stitched Full-Grain Hide" : "Artisanal Boutique Tailoring" },
            { label: "Edition", value: assignedStock === 1 ? "1-of-1 Exclusive Piece" : `Limited Batch (${assignedStock} pcs)` },
            { label: "Origin", value: "belle'mi Dhaka Atelier" },
          ];

      this.products.set(p.id, {
        ...p,
        stock: assignedStock,
        status: p.status || (assignedStock <= 0 ? "SOLD_OUT" : "ACTIVE"),
        sku: p.sku || `BLM-${p.id.replace(/^prod-(demo-)?/, "").toUpperCase().slice(0, 10)}`,
        isUniquePiece: p.isUniquePiece !== undefined ? p.isUniquePiece : assignedStock <= 3,
        customSpecs: defaultSpecs,
      });
    });

    // 5. Categories
    this.categories = JSON.parse(JSON.stringify(CATEGORIES_DATA));

    // 6. Coupons
    const initialCoupons: DBCoupon[] = [
      {
        id: "coup-1",
        code: "BELLEMI10",
        discountType: "PERCENTAGE",
        discountValue: 10,
        minOrderValue: 3000,
        maxDiscount: 1500,
        isActive: true,
        usedCount: 14,
      },
      {
        id: "coup-2",
        code: "WELCOME500",
        discountType: "FIXED_AMOUNT",
        discountValue: 500,
        minOrderValue: 4000,
        isActive: true,
        usedCount: 22,
      },
      {
        id: "coup-3",
        code: "LEATHERLUXE",
        discountType: "PERCENTAGE",
        discountValue: 15,
        minOrderValue: 6000,
        maxDiscount: 2000,
        isActive: true,
        usedCount: 7,
      },
    ];
    for (const c of initialCoupons) {
      this.coupons.set(c.code, c);
    }

    // 7. Seed Sample Orders with Rich Bangladesh Payment Details
    const initialOrders: DBOrder[] = [
      {
        id: "ord-101",
        orderNumber: "BM-2026-89412",
        userId: patronUser.id,
        guestEmail: patronUser.email,
        guestPhone: "01712345678",
        orderStatus: "PENDING",
        paymentStatus: "PAYMENT_SUBMITTED",
        subtotal: 7650,
        deliveryFee: 0,
        discount: 0,
        total: 7650,
        shippingName: "Ayesha Khan",
        shippingPhone: "01712345678",
        shippingAddress: "House 42, Road 11, Block D, Banani",
        shippingCity: "Dhaka",
        shippingDistrict: "Dhaka",
        customerNotes: "Please deliver between 2 PM - 5 PM if possible.",
        items: [
          {
            productId: "prod-1",
            productName: "The Heritage Full-Grain Leather Satchel",
            variantTitle: "One Size / Vintage Cognac",
            price: 7650,
            quantity: 1,
            total: 7650,
            image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80",
          },
        ],
        payment: {
          id: "pay-101",
          orderId: "ord-101",
          method: "BKASH",
          amountDue: 7650,
          amountReceived: undefined,
          trxId: "BKASH89A12BC",
          senderNumber: "01712345678",
          status: "PAYMENT_SUBMITTED",
          submittedAt: new Date(Date.now() - 35 * 60000).toISOString(),
          note: "Personal bKash send money to merchant",
        },
        createdAt: new Date(Date.now() - 40 * 60000).toISOString(),
        updatedAt: new Date(Date.now() - 35 * 60000).toISOString(),
      },
      {
        id: "ord-102",
        orderNumber: "BM-2026-64210",
        userId: null,
        guestEmail: "sadia.rahman@example.com",
        guestPhone: "01812998877",
        orderStatus: "CONFIRMED",
        paymentStatus: "COD_PENDING",
        subtotal: 4200,
        deliveryFee: 0,
        discount: 0,
        total: 4200,
        shippingName: "Sadia Rahman",
        shippingPhone: "01812998877",
        shippingAddress: "Apt 5B, Concord Tower, Dhanmondi 27",
        shippingCity: "Dhaka",
        shippingDistrict: "Dhaka",
        customerNotes: "Cash on Delivery. Please keep change for ৳5000.",
        items: [
          {
            productId: "prod-9",
            productName: "Cashmere-Wool Mock-Neck Sweater",
            variantTitle: "M / Dusty Rose",
            price: 4200,
            quantity: 1,
            total: 4200,
            image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80",
          },
        ],
        payment: {
          id: "pay-102",
          orderId: "ord-102",
          method: "CASH_ON_DELIVERY",
          amountDue: 4200,
          status: "COD_PENDING",
          submittedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
        },
        createdAt: new Date(Date.now() - 4 * 3600000).toISOString(),
        updatedAt: new Date(Date.now() - 3 * 3600000).toISOString(),
      },
      {
        id: "ord-103",
        orderNumber: "BM-2026-11094",
        userId: null,
        guestEmail: "farhana.ahmed@example.com",
        guestPhone: "01911223344",
        orderStatus: "PACKED",
        paymentStatus: "PAID",
        subtotal: 12500,
        deliveryFee: 0,
        discount: 1000,
        total: 11500,
        shippingName: "Farhana Ahmed",
        shippingPhone: "01911223344",
        shippingAddress: "House 12, Road 4, Sector 7, Uttara",
        shippingCity: "Dhaka",
        shippingDistrict: "Dhaka",
        customerNotes: "Fragile packaging requested.",
        items: [
          {
            productId: "prod-17",
            productName: "Banarasi Heritage Pure Silk Saree",
            variantTitle: "Free Size / Ruby Crimson",
            price: 11500,
            quantity: 1,
            total: 11500,
            image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
          },
        ],
        payment: {
          id: "pay-103",
          orderId: "ord-103",
          method: "NAGAD",
          amountDue: 11500,
          amountReceived: 11500,
          trxId: "NAGAD77889922",
          senderNumber: "01911223344",
          status: "PAID",
          verifiedBy: "belle'mi Executive",
          verifiedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
          submittedAt: new Date(Date.now() - 14 * 3600000).toISOString(),
          note: "Verified via Nagad merchant statement report #884",
        },
        createdAt: new Date(Date.now() - 15 * 3600000).toISOString(),
        updatedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
      },
      {
        id: "ord-104",
        orderNumber: "BM-2026-44820",
        userId: null,
        guestEmail: "tania.islam@example.com",
        guestPhone: "01788776655",
        orderStatus: "PENDING",
        paymentStatus: "UNPAID",
        subtotal: 5800,
        deliveryFee: 0,
        discount: 0,
        total: 5800,
        shippingName: "Tania Islam",
        shippingPhone: "01788776655",
        shippingAddress: "East Nasirabad, Chattogram",
        shippingCity: "Chattogram",
        shippingDistrict: "Chattogram",
        items: [
          {
            productId: "prod-2",
            productName: "Sovereign Leather Shoulder Tote",
            variantTitle: "One Size / Caramel Tan",
            price: 5800,
            quantity: 1,
            total: 5800,
          },
        ],
        payment: {
          id: "pay-104",
          orderId: "ord-104",
          method: "ROCKET",
          amountDue: 5800,
          status: "UNPAID",
        },
        // Placed 28 hours ago -> Overdue for auto-cancel testing!
        createdAt: new Date(Date.now() - 28 * 3600000).toISOString(),
        updatedAt: new Date(Date.now() - 28 * 3600000).toISOString(),
      },
      {
        id: "ord-105",
        orderNumber: "BM-2026-90215",
        userId: patronUser.id,
        guestEmail: patronUser.email,
        guestPhone: "01712345678",
        orderStatus: "PENDING",
        paymentStatus: "REJECTED",
        subtotal: 9800,
        deliveryFee: 0,
        discount: 0,
        total: 9800,
        shippingName: "Ayesha Khan",
        shippingPhone: "01712345678",
        shippingAddress: "House 42, Road 11, Block D, Banani",
        shippingCity: "Dhaka",
        shippingDistrict: "Dhaka",
        items: [
          {
            productId: "prod-3",
            productName: "Artisanal Woven Leather Crossbody",
            variantTitle: "Standard / Dark Espresso",
            price: 9800,
            quantity: 1,
            total: 9800,
          },
        ],
        payment: {
          id: "pay-105",
          orderId: "ord-105",
          method: "BANK_TRANSFER",
          amountDue: 9800,
          trxId: "TX-INVALID-CITY",
          senderNumber: "01712345678",
          status: "REJECTED",
          verifiedBy: "belle'mi Executive",
          verifiedAt: new Date(Date.now() - 6 * 3600000).toISOString(),
          note: "Transaction not reflected on City Bank internet banking statement. Please resubmit correct slip.",
          submittedAt: new Date(Date.now() - 8 * 3600000).toISOString(),
        },
        createdAt: new Date(Date.now() - 9 * 3600000).toISOString(),
        updatedAt: new Date(Date.now() - 6 * 3600000).toISOString(),
      },
    ];

    for (const o of initialOrders) {
      this.orders.set(o.orderNumber, o);
    }

    // 8. Reviews
    const sampleReviews: DBReview[] = [
      {
        id: "rev-1",
        productId: "prod-1",
        productName: "The Heritage Full-Grain Leather Satchel",
        userId: patronUser.id,
        userName: "Ayesha Khan",
        rating: 5,
        comment: "Exceptional craftsmanship. The leather smells divine and the vintage cognac color is sublime.",
        isModerated: true,
        approved: true,
        createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
      },
      {
        id: "rev-2",
        productId: "prod-9",
        productName: "Cashmere-Wool Mock-Neck Sweater",
        userId: "usr-patron-002",
        userName: "Maliha Chowdhury",
        rating: 5,
        comment: "Wonderfully soft and cozy. Perfect for Dhaka's winter evenings.",
        isModerated: false,
        approved: false,
        createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
      },
    ];
    for (const r of sampleReviews) {
      this.reviews.set(r.id, r);
    }

    // 9. Initial Audit Logs
    this.logAudit({
      userName: "System Seed",
      action: "SYSTEM_INITIALIZED",
      entity: "CoreStore",
      details: "Boutique data store initialized with 42 products, settings, and sample patrons.",
    });
  }

  // --- Audit Logging ---
  public logAudit(entry: {
    userId?: string;
    userName?: string;
    action: string;
    entity: string;
    entityId?: string;
    details?: string;
    ipAddress?: string;
  }) {
    const log: DBAuditLog = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      createdAt: new Date().toISOString(),
      ...entry,
    };
    this.auditLogs.unshift(log);
    if (this.auditLogs.length > 500) this.auditLogs.pop();
  }

  public getAuditLogs(): DBAuditLog[] {
    return [...this.auditLogs];
  }

  // --- Users & Addresses ---
  public getUserById(id: string): DBUser | undefined {
    return this.users.get(id);
  }

  public getUserByEmail(email: string): DBUser | undefined {
    return this.users.get(email.toLowerCase());
  }

  public createUser(user: Omit<DBUser, "id" | "createdAt">): DBUser {
    const id = `usr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const fullUser: DBUser = {
      ...user,
      id,
      email: user.email.toLowerCase(),
      createdAt: new Date().toISOString(),
    };
    this.users.set(id, fullUser);
    this.users.set(fullUser.email, fullUser);
    return fullUser;
  }

  public updateUser(id: string, updates: Partial<DBUser>): DBUser | undefined {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    this.users.set(updated.email, updated);
    return updated;
  }

  public getAllCustomers(): DBUser[] {
    const set = new Set<DBUser>();
    for (const u of this.users.values()) {
      if (u.role === "CUSTOMER") set.add(u);
    }
    return Array.from(set);
  }

  public getAddressesByUserId(userId: string): DBAddress[] {
    const res: DBAddress[] = [];
    for (const addr of this.addresses.values()) {
      if (addr.userId === userId) res.push(addr);
    }
    return res;
  }

  public addAddress(addr: Omit<DBAddress, "id" | "createdAt">): DBAddress {
    const id = `addr-${Date.now()}`;
    if (addr.isDefault) {
      for (const a of this.addresses.values()) {
        if (a.userId === addr.userId) a.isDefault = false;
      }
    }
    const newAddr: DBAddress = { ...addr, id, createdAt: new Date().toISOString() };
    this.addresses.set(id, newAddr);
    return newAddr;
  }

  public updateAddress(id: string, updates: Partial<DBAddress>): DBAddress | undefined {
    const addr = this.addresses.get(id);
    if (!addr) return undefined;
    if (updates.isDefault) {
      for (const a of this.addresses.values()) {
        if (a.userId === addr.userId && a.id !== id) a.isDefault = false;
      }
    }
    const updated = { ...addr, ...updates };
    this.addresses.set(id, updated);
    return updated;
  }

  public deleteAddress(id: string): boolean {
    return this.addresses.delete(id);
  }

  // --- Orders & Payments ---
  public getOrders(filters?: {
    orderStatus?: string;
    paymentStatus?: string;
    userId?: string;
    method?: string;
    query?: string;
  }): DBOrder[] {
    let list = Array.from(this.orders.values());

    if (filters?.userId) {
      list = list.filter((o) => o.userId === filters.userId);
    }

    if (filters?.orderStatus && filters.orderStatus !== "ALL") {
      list = list.filter((o) => o.orderStatus === filters.orderStatus);
    }

    if (filters?.paymentStatus && filters.paymentStatus !== "ALL") {
      list = list.filter((o) => o.paymentStatus === filters.paymentStatus);
    }

    if (filters?.method && filters.method !== "ALL") {
      list = list.filter((o) => o.payment.method === filters.method);
    }

    if (filters?.query && filters.query.trim()) {
      const q = filters.query.trim().toLowerCase();
      list = list.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          o.shippingName.toLowerCase().includes(q) ||
          o.shippingPhone.includes(q) ||
          (o.payment.trxId && o.payment.trxId.toLowerCase().includes(q))
      );
    }

    // Sort newest first
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return list;
  }

  public getOrderByNumber(orderNumber: string): DBOrder | undefined {
    return this.orders.get(orderNumber.toUpperCase());
  }

  public getOrderById(id: string): DBOrder | undefined {
    for (const order of this.orders.values()) {
      if (order.id === id) return order;
    }
    return undefined;
  }

  public createOrder(order: DBOrder): DBOrder {
    this.orders.set(order.orderNumber.toUpperCase(), order);
    // Deduct stock for ordered items and transition to SOLD_OUT when stock reaches 0
    for (const it of order.items) {
      const prod = this.products.get(it.productId);
      if (prod) {
        prod.soldCount = (prod.soldCount || 0) + it.quantity;
        if (prod.stock !== undefined) {
          prod.stock = Math.max(0, prod.stock - it.quantity);
          if (prod.stock <= 0 && prod.status === "ACTIVE") {
            prod.status = "SOLD_OUT";
          }
        }
      }
    }
    return order;
  }

  public submitPayment(
    orderNumber: string,
    data: {
      trxId: string;
      senderNumber: string;
      method: "BKASH" | "NAGAD" | "ROCKET" | "BANK_TRANSFER";
      note?: string;
      screenshotUrl?: string;
    }
  ): { success: boolean; error?: string } {
    const order = this.orders.get(orderNumber.toUpperCase());
    if (!order) return { success: false, error: "Order not found." };

    // Check TrxID uniqueness across all orders
    const cleanTrx = data.trxId.trim().toUpperCase();
    for (const o of this.orders.values()) {
      if (o.orderNumber !== order.orderNumber && o.payment.trxId === cleanTrx) {
        return {
          success: false,
          error: "This Transaction ID has already been recorded for another order.",
        };
      }
    }

    order.payment.trxId = cleanTrx;
    order.payment.senderNumber = data.senderNumber.trim();
    order.payment.method = data.method;
    order.payment.note = data.note;
    order.payment.screenshotUrl = data.screenshotUrl;
    order.payment.status = "PAYMENT_SUBMITTED";
    order.payment.submittedAt = new Date().toISOString();
    order.paymentStatus = "PAYMENT_SUBMITTED";
    order.updatedAt = new Date().toISOString();

    this.logAudit({
      action: "PAYMENT_SUBMITTED",
      entity: "Order",
      entityId: order.orderNumber,
      details: `Patron submitted TrxID: ${cleanTrx} (${data.method}) from ${data.senderNumber}`,
    });

    return { success: true };
  }

  public verifyPayment(
    orderNumber: string,
    params: {
      amountReceived: number;
      adminUser: string;
      note?: string;
    }
  ): { success: boolean; error?: string; order?: DBOrder } {
    const order = this.orders.get(orderNumber.toUpperCase());
    if (!order) return { success: false, error: "Order not found." };

    order.payment.amountReceived = params.amountReceived;
    order.payment.verifiedBy = params.adminUser;
    order.payment.verifiedAt = new Date().toISOString();
    order.payment.note = params.note || order.payment.note;

    if (params.amountReceived >= order.total) {
      order.payment.status = "PAID";
      order.paymentStatus = "PAID";
      // Automatically confirm pending order upon full payment verification
      if (order.orderStatus === "PENDING") {
        order.orderStatus = "CONFIRMED";
      }
    } else {
      order.payment.status = "PARTIALLY_PAID";
      order.paymentStatus = "PARTIALLY_PAID";
    }

    order.updatedAt = new Date().toISOString();

    this.logAudit({
      userName: params.adminUser,
      action: "PAYMENT_VERIFIED",
      entity: "Order",
      entityId: order.orderNumber,
      details: `Admin verified payment of ৳${params.amountReceived} (Total: ৳${order.total}). Note: ${params.note || "N/A"}`,
    });

    return { success: true, order };
  }

  public rejectPayment(
    orderNumber: string,
    params: {
      adminUser: string;
      requiredNote: string;
    }
  ): { success: boolean; error?: string; order?: DBOrder } {
    const order = this.orders.get(orderNumber.toUpperCase());
    if (!order) return { success: false, error: "Order not found." };

    if (!params.requiredNote || !params.requiredNote.trim()) {
      return { success: false, error: "A rejection reason/note is strictly required." };
    }

    order.payment.status = "REJECTED";
    order.paymentStatus = "REJECTED";
    order.payment.note = params.requiredNote.trim();
    order.payment.verifiedBy = params.adminUser;
    order.payment.verifiedAt = new Date().toISOString();
    order.updatedAt = new Date().toISOString();

    this.logAudit({
      userName: params.adminUser,
      action: "PAYMENT_REJECTED",
      entity: "Order",
      entityId: order.orderNumber,
      details: `Admin rejected payment. Reason: ${params.requiredNote}`,
    });

    return { success: true, order };
  }

  public markCODPaid(orderNumber: string, adminUser: string, note?: string): { success: boolean; error?: string; order?: DBOrder } {
    const order = this.orders.get(orderNumber.toUpperCase());
    if (!order) return { success: false, error: "Order not found." };

    order.payment.amountReceived = order.total;
    order.payment.status = "PAID";
    order.paymentStatus = "PAID";
    order.payment.verifiedBy = adminUser;
    order.payment.verifiedAt = new Date().toISOString();
    if (note) order.payment.note = note;
    order.updatedAt = new Date().toISOString();

    this.logAudit({
      userName: adminUser,
      action: "COD_PAYMENT_COLLECTED",
      entity: "Order",
      entityId: order.orderNumber,
      details: `Cash on Delivery collected & marked Paid: ৳${order.total}`,
    });

    return { success: true, order };
  }

  public updateOrderStatus(
    orderNumber: string,
    newStatus: DBOrder["orderStatus"],
    adminUser: string
  ): { success: boolean; error?: string; order?: DBOrder } {
    const order = this.orders.get(orderNumber.toUpperCase());
    if (!order) return { success: false, error: "Order not found." };

    // Strict Rule: Order cannot move to CONFIRMED, PACKED, or SHIPPED until payment is verified (PAID), COD excepted!
    const requiresPaymentStatus = ["CONFIRMED", "PACKED", "SHIPPED", "DELIVERED"];
    if (requiresPaymentStatus.includes(newStatus)) {
      const isCOD = order.payment.method === "CASH_ON_DELIVERY";
      const isPaid = order.paymentStatus === "PAID";

      if (!isPaid && !isCOD) {
        return {
          success: false,
          error: `Order cannot transition to ${newStatus} until manual payment is verified (status: PAID). Current payment status is ${order.paymentStatus}.`,
        };
      }
    }

    const oldStatus = order.orderStatus;
    order.orderStatus = newStatus;
    order.updatedAt = new Date().toISOString();

    // Restore stock if order is cancelled or returned from a non-cancelled/returned state
    const wasCancelledOrReturned = oldStatus === "CANCELLED" || oldStatus === "RETURNED";
    const isNowCancelledOrReturned = newStatus === "CANCELLED" || newStatus === "RETURNED";
    if (!wasCancelledOrReturned && isNowCancelledOrReturned) {
      for (const it of order.items) {
        const prod = this.products.get(it.productId);
        if (prod) {
          prod.soldCount = Math.max(0, (prod.soldCount || 0) - it.quantity);
          prod.stock = (prod.stock ?? 0) + it.quantity;
          if (prod.status === "SOLD_OUT" && prod.stock > 0) {
            prod.status = "ACTIVE";
          }
        }
      }
    }

    this.logAudit({
      userName: adminUser,
      action: "ORDER_STATUS_CHANGED",
      entity: "Order",
      entityId: order.orderNumber,
      details: `Status changed from ${oldStatus} to ${newStatus}`,
    });

    return { success: true, order };
  }

  // --- Auto-Cancel Unpaid Orders & Reminder Hooks ---
  public autoCancelUnpaidOrders(thresholdHours = 24): {
    cancelledOrders: string[];
    restoredItemsCount: number;
  } {
    const now = Date.now();
    const cutoffTime = now - thresholdHours * 3600000;
    const cancelled: string[] = [];
    let restoredItems = 0;

    for (const order of this.orders.values()) {
      if (
        order.paymentStatus === "UNPAID" &&
        order.orderStatus !== "CANCELLED" &&
        new Date(order.createdAt).getTime() < cutoffTime
      ) {
        order.orderStatus = "CANCELLED";
        order.paymentStatus = "UNPAID";
        order.updatedAt = new Date().toISOString();
        cancelled.push(order.orderNumber);

        // Restore stock
        for (const it of order.items) {
          const prod = this.products.get(it.productId);
          if (prod) {
            prod.soldCount = Math.max(0, prod.soldCount - it.quantity);
            prod.stock = (prod.stock ?? 0) + it.quantity;
            if (prod.status === "SOLD_OUT" && prod.stock > 0) {
              prod.status = "ACTIVE";
            }
            restoredItems += it.quantity;
          }
        }

        this.logAudit({
          userName: "Cron: AutoCancelJob",
          action: "ORDER_AUTO_CANCELLED",
          entity: "Order",
          entityId: order.orderNumber,
          details: `Order auto-cancelled after exceeding ${thresholdHours} hours of unpaid window. Restored ${order.items.length} product lines to inventory.`,
        });
      }
    }

    return { cancelledOrders: cancelled, restoredItemsCount: restoredItems };
  }

  public getUnpaidReminderHooks(reminderWindowHours = 12): {
    ordersNeedingReminder: { orderNumber: string; email?: string; phone?: string; total: number; hoursOpen: number }[];
  } {
    const now = Date.now();
    const result: { orderNumber: string; email?: string; phone?: string; total: number; hoursOpen: number }[] = [];

    for (const order of this.orders.values()) {
      if (order.paymentStatus === "UNPAID" && order.orderStatus === "PENDING") {
        const hoursOpen = Math.floor((now - new Date(order.createdAt).getTime()) / 3600000);
        if (hoursOpen >= reminderWindowHours) {
          result.push({
            orderNumber: order.orderNumber,
            email: order.guestEmail || undefined,
            phone: order.shippingPhone,
            total: order.total,
            hoursOpen,
          });
        }
      }
    }

    return { ordersNeedingReminder: result };
  }

  // --- Products CRUD ---
  public getAllProducts(): SampleProduct[] {
    return Array.from(this.products.values());
  }

  public getProductById(id: string): SampleProduct | undefined {
    return this.products.get(id);
  }

  public getProductBySlug(slug: string): SampleProduct | undefined {
    for (const p of this.products.values()) {
      if (p.slug === slug) return p;
    }
    return undefined;
  }

  public createProduct(data: Omit<SampleProduct, "id">): SampleProduct {
    const id = `prod-${Date.now()}`;
    const stockVal = data.stock !== undefined ? Number(data.stock) : 1;
    const statusVal = data.status || (stockVal <= 0 ? "SOLD_OUT" : "ACTIVE");
    const newProduct: SampleProduct = {
      ...data,
      id,
      stock: stockVal,
      status: statusVal,
      sku: data.sku || `BLM-${Date.now().toString().slice(-6)}`,
      isUniquePiece: data.isUniquePiece !== undefined ? data.isUniquePiece : stockVal === 1,
      customSpecs: data.customSpecs || [],
    };
    this.products.set(id, newProduct);
    this.logAudit({
      action: "PRODUCT_CREATED",
      entity: "Product",
      entityId: id,
      details: `Created product "${data.name}" (${data.categoryName}) [Stock: ${stockVal}, Status: ${statusVal}]`,
    });
    return newProduct;
  }

  public updateProduct(id: string, updates: Partial<SampleProduct>): SampleProduct | undefined {
    const prod = this.products.get(id);
    if (!prod) return undefined;
    const updated: SampleProduct = { ...prod, ...updates };
    // Auto-sync SOLD_OUT / ACTIVE if stock is explicitly updated and status wasn't forced to DRAFT/RESERVED
    if (updates.stock !== undefined && updates.status === undefined) {
      if (updated.stock! <= 0 && updated.status === "ACTIVE") {
        updated.status = "SOLD_OUT";
      } else if (updated.stock! > 0 && updated.status === "SOLD_OUT") {
        updated.status = "ACTIVE";
      }
    }
    this.products.set(id, updated);
    this.logAudit({
      action: "PRODUCT_UPDATED",
      entity: "Product",
      entityId: id,
      details: `Updated product "${updated.name}" [Stock: ${updated.stock ?? 0}, Status: ${updated.status || "ACTIVE"}]`,
    });
    return updated;
  }

  public deleteProduct(id: string): boolean {
    const prod = this.products.get(id);
    if (!prod) return false;
    this.products.delete(id);
    this.logAudit({
      action: "PRODUCT_DELETED",
      entity: "Product",
      entityId: id,
      details: `Deleted product "${prod.name}"`,
    });
    return true;
  }

  // --- Categories Management ---
  public getCategories(): CategoryItem[] {
    return [...this.categories];
  }

  public addCategory(cat: Omit<CategoryItem, "id">): CategoryItem {
    const id = cat.slug.toLowerCase().replace(/[^a-z0-9-]/g, "");
    const newCat: CategoryItem = { ...cat, id };
    this.categories.push(newCat);
    this.logAudit({
      action: "CATEGORY_CREATED",
      entity: "Category",
      entityId: id,
      details: `Created category "${cat.name}"`,
    });
    return newCat;
  }

  public updateCategory(id: string, updates: Partial<CategoryItem>): CategoryItem | undefined {
    const idx = this.categories.findIndex((c) => c.id === id);
    if (idx === -1) return undefined;
    this.categories[idx] = { ...this.categories[idx], ...updates };
    this.logAudit({
      action: "CATEGORY_UPDATED",
      entity: "Category",
      entityId: id,
      details: `Updated category "${this.categories[idx].name}"`,
    });
    return this.categories[idx];
  }

  public deleteCategory(id: string): boolean {
    const idx = this.categories.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    const [deleted] = this.categories.splice(idx, 1);
    this.logAudit({
      action: "CATEGORY_DELETED",
      entity: "Category",
      entityId: id,
      details: `Deleted category "${deleted.name}"`,
    });
    return true;
  }

  public reorderCategories(orderedIds: string[]): CategoryItem[] {
    const map = new Map(this.categories.map((c) => [c.id, c]));
    const reordered: CategoryItem[] = [];
    for (const id of orderedIds) {
      const c = map.get(id);
      if (c) reordered.push(c);
    }
    // Append any missing
    for (const c of this.categories) {
      if (!reordered.find((x) => x.id === c.id)) reordered.push(c);
    }
    this.categories = reordered;
    this.logAudit({
      action: "CATEGORIES_REORDERED",
      entity: "Category",
      details: `Reordered categories tree`,
    });
    return [...this.categories];
  }

  // --- Settings ---
  public getSettings(): Record<string, string> {
    const out: Record<string, string> = {};
    for (const [k, v] of this.settings.entries()) {
      out[k] = v.value;
    }
    return out;
  }

  public updateSettings(newSettings: Record<string, string>, adminUser: string): Record<string, string> {
    for (const [k, v] of Object.entries(newSettings)) {
      const existing = this.settings.get(k);
      this.settings.set(k, {
        key: k,
        value: String(v),
        description: existing?.description || k,
        updatedAt: new Date().toISOString(),
      });
    }
    this.logAudit({
      userName: adminUser,
      action: "SETTINGS_UPDATED",
      entity: "Settings",
      details: `Updated configuration settings: ${Object.keys(newSettings).join(", ")}`,
    });
    return this.getSettings();
  }

  // --- Coupons ---
  public getCoupons(): DBCoupon[] {
    return Array.from(this.coupons.values());
  }

  public createCoupon(coupon: Omit<DBCoupon, "id" | "usedCount">): DBCoupon {
    const newCoupon: DBCoupon = {
      ...coupon,
      id: `coup-${Date.now()}`,
      code: coupon.code.toUpperCase().trim(),
      usedCount: 0,
    };
    this.coupons.set(newCoupon.code, newCoupon);
    this.logAudit({
      action: "COUPON_CREATED",
      entity: "Coupon",
      entityId: newCoupon.code,
      details: `Created coupon ${newCoupon.code}`,
    });
    return newCoupon;
  }

  public deleteCoupon(code: string): boolean {
    return this.coupons.delete(code.toUpperCase());
  }

  // --- Reviews Moderation ---
  public getReviews(): DBReview[] {
    return Array.from(this.reviews.values());
  }

  public moderateReview(id: string, approved: boolean, adminUser: string): DBReview | undefined {
    const rev = this.reviews.get(id);
    if (!rev) return undefined;
    rev.isModerated = true;
    rev.approved = approved;
    this.logAudit({
      userName: adminUser,
      action: approved ? "REVIEW_APPROVED" : "REVIEW_REJECTED",
      entity: "Review",
      entityId: id,
      details: `${approved ? "Approved" : "Rejected"} review by ${rev.userName}`,
    });
    return rev;
  }
}

// Global Singleton for Hot Reload preservation
const globalForStore = global as unknown as { bellemiStore?: BellemiDataStore };
export const dataStore = globalForStore.bellemiStore || new BellemiDataStore();
if (process.env.NODE_ENV !== "production") {
  globalForStore.bellemiStore = dataStore;
}

// Ensure customer contact and WhatsApp default is updated on hot reload if still holding the old placeholder
const currentSettings = dataStore.getSettings();
if (!currentSettings.SHOP_PHONE || currentSettings.SHOP_PHONE === "+880 1700-112233") {
  dataStore.updateSettings(
    {
      SHOP_PHONE: "01748950109",
      SHOP_WHATSAPP: "01748950109",
      WHATSAPP_NUMBER: "01748950109",
      WHATSAPP_LINK: "https://wa.me/8801748950109",
    },
    "System Update"
  );
}

export default dataStore;

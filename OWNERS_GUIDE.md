# Belle'Mi — Store Owner's Guide

Welcome to the **Belle'Mi Admin CMS Portal**. This handbook was written in straightforward, non-technical language to help you comfortably operate your clothing and leather brand, manage collections, verify manual mobile payments, and monitor customer orders.

---

## 1. Accessing Your Executive Dashboard

1. Navigate to your website URL: `https://bellemi.com/login` (or `http://localhost:3000/login` in development).
2. Enter your administrative credentials:
   - **Email**: `admin@bellemi.com`
   - **Password**: *(Your secure executive password)*
3. Upon sign-in, click the **Executive Suite** icon or navigate directly to `/admin`.
4. The dashboard provides an immediate overview of:
   - Total Gross Sales (BDT ৳)
   - Orders Placed Today
   - Payments Awaiting Verification
   - Low-Stock Product Alerts
   - Recent Customer Activity

---

## 2. Managing bKash, Nagad, Rocket & Bank Details

Because belle'mi uses direct, zero-fee manual payments, you can update your mobile wallet numbers or bank account anytime without touching any code.

### To Update Merchant Numbers:
1. In the Admin sidebar, click **Boutique Settings** (`/admin/settings`).
2. Locate the following fields:
   - **bKash Merchant / Personal Number**: e.g., `01711-000000`
   - **Nagad Merchant Number**: e.g., `01811-000000`
   - **Rocket Number**: e.g., `01911-000000`
   - **Bank Account Details**: Bank name, account holder, account number, and branch.
   - **Cash on Delivery (COD) Toggle**: Enable or disable Cash on Delivery nationwide.
   - **Delivery Charges**: Flat fees for Inside Dhaka (e.g., ৳70) and Outside Dhaka (e.g., ৳130), and the Free Delivery threshold (e.g., ৳3,000).
3. Click **"Save Settings"**.
4. The changes immediately update across the checkout page and customer payment instructions.

---

## 3. How to Verify a Payment & Mark an Order as "Paid"

When a patron orders with bKash, Nagad, Rocket, or Bank Wire, their order is placed in **"Unpaid"** status until they submit their Transaction ID (TrxID). Once submitted, the order appears in your **Payments Verification Queue**.

### Step-by-Step Payment Verification:
1. In the Admin sidebar, click **Payments** (`/admin/payments`).
2. Filter the view by **"Awaiting Verification"**.
3. Each payment card displays:
   - Order Number (e.g., `BM-2026-48921`)
   - Customer Name & Phone Number
   - Amount Due vs. Amount Paid
   - Selected Payment Method (bKash / Nagad / Rocket / Bank)
   - **Transaction ID (TrxID)** (e.g., `BLM8921XYZ`)
   - Sender Mobile Number
   - Optional Screenshot / Receipt preview
4. Open your bKash Merchant / Nagad App or Bank Statement on your phone and verify that the TrxID and amount match the incoming transfer.
5. In the belle'mi admin panel, click **"Verify & Mark as Paid"**.
6. The system will:
   - Mark the payment as **PAID**.
   - Automatically change the order status from **PENDING** to **CONFIRMED**.
   - Log your name and verification timestamp in the permanent audit trail.
7. If the customer sent an incorrect TrxID or transferred an invalid amount, click **"Reject Payment"**, provide an explanation note (e.g., *"TrxID not found on merchant statement"*), and click confirm. The customer will see the rejection reason in their account and can re-submit a valid TrxID.

---

## 4. How to Handle Cash on Delivery (COD) Orders

Cash on Delivery orders do not require upfront mobile banking transfers.

1. When a COD order is placed, it appears under **Orders** with payment status **"COD Pending"**.
2. **Phone Confirmation**: Call the patron on their provided shipping number to confirm their order and address.
3. In the order details, click **"Update Status"** to move the order to **"Packed"**, then **"Shipped"** once handed to Steadfast or Pathao Courier.
4. **Courier Remittance**: When the courier delivers the parcel and remits the collected cash to your merchant account:
   - Open the order in `/admin/orders`.
   - Click the green **"Mark COD as Paid"** button.
   - Enter an optional courier batch reference number (e.g., *"Steadfast batch #4401"*).
   - The order payment status is immediately updated to **PAID**, and your sales reports will accurately reflect the revenue.

---

## 5. Adding & Editing Products

### To Add a New Creation:
1. In the Admin sidebar, click **Products** (`/admin/products`).
2. Click the **"+ Add New Product"** button at the top right.
3. Fill in the product details:
   - **Product Title**: e.g., *"The Sovereign Full-Grain Tote"*
   - **Department / Category**: Select from your active categories (e.g., Bags > Tote Bags).
   - **Primary Material**: e.g., *"100% Genuine Full-Grain Cowhide Leather"*.
   - **Is Genuine Leather?**: Toggle this switch to **ON** if the bag is genuine cowhide. This automatically adds the **"100% Genuine Leather"** badge on the product card and displays the specialized leather care guide on the product page.
   - **Retail Price (BDT)**: Regular price in Taka.
   - **Sale / Discount Price (Optional)**: If on sale, enter the promotional price (the old price will display with an elegant strikethrough).
   - **Product Description**: Describe the silhouette, inner lining, pockets, and craftsmanship.
   - **Product Images**: Upload high-resolution photos (Front, Back, Interior, Model view).
   - **Sizes & Colors**: Add available sizes (e.g., *"One Size"*, *"Medium"*) and color swatches (e.g., *"Vintage Cognac"*, *"Blush Pink"*).
4. Click **"Publish Product"**.

### To Edit or Delete a Product:
- Find the product in the table, click the **Edit** (pencil) icon to modify pricing, description, or stock.
- Click the **Delete** (trash) icon to remove archival pieces from the store.

---

## 6. Managing Categories & Navigation

Nothing in your store navigation is hardcoded. You have full freedom to add, rename, or reorder departments.

1. In the Admin sidebar, click **Categories** (`/admin/categories`).
2. **Add a Department**: Enter the category name (e.g., *"Eid Festive Archive"*), a short description, and upload a department banner image.
3. **Subcategories**: Click on any category to view or add subcategories (e.g., Under *Bags*, add *Pure Leather Bags*, *Handbags*, *Clutches*).
4. **Reorder**: Use the **Move Up / Move Down** arrows to adjust the exact order categories appear in the customer's top mega-menu.

---

## 7. Exporting Sales & Financial Reports

To review your monthly revenue, download customer order history, or prepare tax records:

1. In the Admin sidebar, click **Reports** (`/admin/reports`).
2. Select your desired date range (e.g., *Last 7 Days*, *This Month*, *Year to Date*, or *All Time*).
3. Review the on-screen analytics:
   - Gross Revenue Breakdown (bKash vs. Nagad vs. COD)
   - Total Units Sold
   - Average Order Value (AOV)
   - Most Popular Leather Creations
4. Click the **"Export CSV Report"** button at the top right.
5. A clean Excel/CSV file will download to your computer containing:
   - Date & Time
   - Order Number
   - Customer Name, Phone, and Delivery Address
   - Payment Method & Transaction ID
   - Net Items, Subtotal, Delivery Fee, Discount, and Total Paid

---

## 8. Customer Support, WhatsApp & About Us Settings

In **Payment & Store Settings** (`/admin/settings`), you can also update:
1. **Customer Support Phone & WhatsApp Number** (Default: `01748950109`) — Updates the floating WhatsApp chat widget, Footer, About Us section, and Contact page immediately.
2. **About Us Story, Store Location & Business Hours** — Edit your brand headline, philosophy, showroom address, and operating hours directly from the Admin Panel.
3. **Customer Inquiries**: Messages submitted through `/contact` are screened against spam and logged in the **Audit Trail** (`/admin/audit-logs`).

---

*Architected & Developed by **Mahbuba Islam Mim**. For technical support or hosting modifications, consult `README.md`.*

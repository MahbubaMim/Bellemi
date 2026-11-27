import type { Metadata, Viewport } from "next";
import { Playfair_Display, Poppins } from "next/font/google";
import "./globals.css";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ToastProvider } from "@/components/ui/Toast";
import { CartProvider } from "@/lib/cartContext";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { PublicChrome } from "@/components/layout/PublicChrome";
import { WhatsAppFloatingButton } from "@/components/layout/WhatsAppFloatingButton";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#FFF8F3",
};

export const metadata: Metadata = {
  title: "Belle'Mi | Graceful Women's Fashion & Pure Leather",
  description:
    "Discover Belle'Mi: handcrafted pure genuine leather bags, exquisite winter knits, festive ethnic wear, and luxury accessories curated in Bangladesh.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
  keywords: [
    "Belle'Mi",
    "women's fashion Bangladesh",
    "pure leather bags Dhaka",
    "genuine leather handbags",
    "luxury dresses",
    "winter collection Dhaka",
  ],
  authors: [{ name: "Belle'Mi" }],
  openGraph: {
    title: "Belle'Mi | Women's Fashion & Pure Leather",
    description: "Graceful, soft, elegant, modern fashion for women.",
    url: "https://bellemi.com",
    siteName: "Belle'Mi",
    locale: "en_BD",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${poppins.variable} font-sans h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-brand-ivory text-brand-plum selection:bg-brand-rose/30 selection:text-brand-plum">
        <ToastProvider>
          <CartProvider>
            <PublicChrome
              top={
                <>
                  <AnnouncementBar />
                  <Header />
                </>
              }
              bottom={
                <>
                  <Footer />
                  <CartDrawer />
                  <WhatsAppFloatingButton />
                  <CookieConsent />
                </>
              }
            >
              {children}
            </PublicChrome>
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}

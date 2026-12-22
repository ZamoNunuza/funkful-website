
import type { Metadata } from "next";
import { Montserrat, Poppins } from "next/font/google";
import { CartProvider } from "@/lib/cart-context";
import { WishlistProvider } from "@/lib/wishlist-context";
import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp/FloatingWhatsApp";
import SiteProtection from "@/components/SiteProtection";
import CookieConsent from "@/components/CookieConsent";
import BackToTop from "@/components/BackToTop";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  // Keep only the Poppins weights used by the site to avoid downloading an unused font file.
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
})

export const metadata: Metadata = {
  title: "Funkful | Custom Gifts & Scoopful",
  description: "Custom mugs, tumblers, apparel, plus Scoopful mystery scoops - one cart, every brand.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${montserrat.variable} ${poppins.variable} h-full antialiased`} >
      <meta name="google-site-verification" content="31CUjrglW5VXIoO-RH7Jh-4zkjc26Tel0d2mAPcD86g" />
      <body className="min-h-full" suppressHydrationWarning>
       <SiteProtection />
        <CartProvider>
          <WishlistProvider>
            <Header />
            {children}
            <Footer />
            <FloatingWhatsApp />
            <CookieConsent />
            <BackToTop />
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
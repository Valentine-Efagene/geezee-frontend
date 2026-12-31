import { Libre_Baskerville, Montserrat } from "next/font/google";
import { AuthProvider } from "@/components/auth-provider";
import { CartProvider } from "@/components/cart-provider";
import { ShoppingRegionProvider } from "@/components/shopping-region-provider";
import { NavigationProgress } from "@/components/navigation-progress";
import { WishlistProvider } from "@/components/wishlist-provider";
import { Toaster } from "@/components/ui/sonner";
import { rootMetadata } from "@/lib/site-metadata";
import "./globals.css";

// Headings. 400 is the default and 700 is for small ones: see .font-serif in globals.css.
const libreBaskerville = Libre_Baskerville({
  variable: "--font-libre-baskerville",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
});

// The naira sign is in latin-ext.
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
});

export const metadata = rootMetadata;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${libreBaskerville.variable} ${montserrat.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#faf8f5] text-stone-900">
        <NavigationProgress />
        <AuthProvider>
          <ShoppingRegionProvider>
            <CartProvider>
              <WishlistProvider>
                {children}
                <Toaster />
              </WishlistProvider>
            </CartProvider>
          </ShoppingRegionProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
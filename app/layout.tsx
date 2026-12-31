import { Bodoni_Moda, Montserrat } from "next/font/google";
import { AuthProvider } from "@/components/auth-provider";
import { CartProvider } from "@/components/cart-provider";
import { ShoppingRegionProvider } from "@/components/shopping-region-provider";
import { NavigationProgress } from "@/components/navigation-progress";
import { WishlistProvider } from "@/components/wishlist-provider";
import { Toaster } from "@/components/ui/sonner";
import { rootMetadata } from "@/lib/site-metadata";
import "./globals.css";

// next/font only serves the optical size axis with the whole weight range, so globals.css holds headings at 400.
const bodoniModa = Bodoni_Moda({
  variable: "--font-bodoni-moda",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
});

// Same family, so italic text under a heading font finds it. Nothing uses it yet, so it only downloads when needed.
const bodoniModaItalic = Bodoni_Moda({
  variable: "--font-bodoni-moda-italic",
  subsets: ["latin", "latin-ext"],
  style: "italic",
  axes: ["opsz"],
  preload: false,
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
      className={`${bodoniModa.variable} ${bodoniModaItalic.variable} ${montserrat.variable} h-full antialiased`}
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
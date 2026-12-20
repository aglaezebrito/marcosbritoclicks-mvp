import type { Metadata } from "next";
import { Montserrat, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { getSession } from "@/lib/auth";
import { CartProvider } from "@/components/CartProvider";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-montserrat",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-cormorant",
});

export const metadata: Metadata = {
  title: "Marcos Brito Clicks • Fotografias e Vídeos",
  description:
    "Encontre e adquira suas melhores fotos de eventos em alta resolução.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

  return (
    <html lang="pt-BR" className={`${montserrat.variable} ${cormorant.variable}`}>
      <body
        className={`${montserrat.className} antialiased bg-[#09090B] text-zinc-100 min-h-screen`}
      >
        <CartProvider>
          <Navbar user={session} />
          {children}
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}

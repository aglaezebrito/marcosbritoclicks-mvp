import type { Metadata } from "next";
import { Cinzel, Montserrat } from "next/font/google";
import "./globals.css";
import { getSession } from "@/lib/auth";
import { CartProvider } from "@/components/CartProvider";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-cinzel",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400"],
  variable: "--font-montserrat",
});

export const metadata: Metadata = {
  title: "Marcos Brito Clicks • Fotografias e Vídeos",
  description:
    "Galeria exclusiva de fotografias e vídeos em alta resolução.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

  return (
    <html lang="pt-BR" className={`${cinzel.variable} ${montserrat.variable}`}>
      <body
        className={`${montserrat.className} font-light tracking-[0.12em] antialiased bg-[#050505] text-[#EAEAEA] min-h-screen`}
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

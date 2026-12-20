import type { Metadata } from "next";
import "./globals.css";
import { getSession } from "@/lib/auth";
import { CartProvider } from "@/components/CartProvider";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";

export const metadata: Metadata = {
  title: "Marcos Brito Clicks • Fotos de Eventos",
  description:
    "Encontre e compre suas melhores fotos de corridas, esportes e eventos em alta resolução.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

  return (
    <html lang="pt-BR">
      <body className="antialiased bg-zinc-50 text-zinc-900">
        <CartProvider>
          <Navbar user={session} />
          {children}
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}

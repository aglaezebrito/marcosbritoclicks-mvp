"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";
import type { SessionPayload } from "@/lib/auth";

export function Navbar({ user }: { user: SessionPayload | null }) {
  const router = useRouter();
  const { items, setIsOpen } = useCart();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-zinc-200">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-extrabold text-xl">
          <span className="bg-orange-500 text-white px-2.5 py-1 rounded-lg text-sm">
            MBC
          </span>
          <span className="text-zinc-900 tracking-tight">
            Marcos Brito <span className="text-orange-500">Clicks</span>
          </span>
        </Link>

        <nav className="flex items-center gap-3 sm:gap-5 text-sm font-medium">
          <Link href="/" className="text-zinc-600 hover:text-zinc-900 hidden sm:inline">
            Eventos
          </Link>

          {user ? (
            <>
              <Link
                href="/meus-pedidos"
                className="text-zinc-700 hover:text-orange-600"
              >
                Meus Pedidos
              </Link>
              {(user.role === "PHOTOGRAPHER" || user.role === "ADMIN") && (
                <Link
                  href="/dashboard"
                  className="text-zinc-700 hover:text-orange-600 font-semibold"
                >
                  Painel
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="text-xs text-zinc-500 hover:text-red-600 underline"
              >
                Sair
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-zinc-700 hover:text-zinc-900">
                Entrar
              </Link>
              <Link
                href="/register"
                className="bg-zinc-900 hover:bg-zinc-800 text-white px-3.5 py-2 rounded-lg transition hidden sm:inline-block"
              >
                Sou Fotógrafo
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="relative bg-orange-50 hover:bg-orange-100 text-orange-700 font-semibold px-3.5 py-2 rounded-lg transition flex items-center gap-1.5"
          >
            <span>🛒</span>
            <span className="hidden sm:inline">Carrinho</span>
            <span className="bg-orange-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
              {items.length}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}

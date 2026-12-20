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
    <header className="sticky top-0 z-40 bg-[#09090B]/90 backdrop-blur-md border-b border-[#D4AF37]/20">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span
            style={{ fontFamily: "var(--font-cormorant), serif" }}
            className="w-9 h-9 rounded-full border border-[#D4AF37]/60 bg-[#141418] flex items-center justify-center text-base font-bold text-[#E6C97A] group-hover:border-[#E6C97A] transition"
          >
            MB
          </span>
          <div className="leading-tight">
            <span className="block text-xs sm:text-sm font-light tracking-[0.22em] text-zinc-100 uppercase">
              Marcos Brito
            </span>
            <span className="block text-[10px] font-semibold tracking-[0.35em] text-[#D4AF37] uppercase">
              Clicks
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-3 sm:gap-5 text-xs sm:text-sm font-medium">
          <Link
            href="/"
            className="text-zinc-300 hover:text-[#E6C97A] transition hidden sm:inline"
          >
            Eventos
          </Link>

          {user ? (
            <>
              <Link
                href="/meus-pedidos"
                className="text-zinc-300 hover:text-[#E6C97A] transition"
              >
                Meus Pedidos
              </Link>
              {(user.role === "PHOTOGRAPHER" || user.role === "ADMIN") && (
                <Link
                  href="/dashboard"
                  className="text-[#E6C97A] hover:text-[#F5E1A4] font-semibold transition"
                >
                  Painel
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="text-xs text-zinc-400 hover:text-red-400 underline"
              >
                Sair
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-zinc-300 hover:text-[#E6C97A] transition"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="border border-[#D4AF37]/50 text-[#E6C97A] hover:bg-[#D4AF37]/10 px-3.5 py-1.5 rounded-lg transition hidden sm:inline-block"
              >
                Sou Fotógrafo
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="relative bg-[#16161B] hover:bg-[#1E1E25] border border-[#D4AF37]/40 text-[#E6C97A] font-semibold px-3.5 py-2 rounded-lg transition flex items-center gap-1.5"
          >
            <span>🛒</span>
            <span className="hidden sm:inline">Carrinho</span>
            <span className="bg-gradient-to-r from-[#D4AF37] to-[#B88B28] text-zinc-950 text-xs font-bold px-1.5 py-0.5 rounded-full">
              {items.length}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}

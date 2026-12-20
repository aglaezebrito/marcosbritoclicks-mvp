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
    <header className="sticky top-0 z-40 bg-[#050505]/95 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 h-20 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="font-cinzel w-10 h-10 rounded-full border border-[#C9973E] flex items-center justify-center text-sm font-semibold text-[#F7DC88] group-hover:shadow-[0_0_16px_rgba(247,220,136,0.35)] transition">
            MB
          </span>
          <div className="leading-tight">
            <span className="block text-[11px] sm:text-xs font-light tracking-[0.26em] text-[#EAEAEA] uppercase">
              Marcos Brito
            </span>
            <span className="block text-[9px] font-normal tracking-[0.38em] text-[#C9973E] uppercase">
              Clicks
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-4 sm:gap-6 text-[11px] font-light tracking-[0.16em] uppercase">
          <Link
            href="/"
            className="text-[#EAEAEA]/80 hover:text-[#F7DC88] transition hidden sm:inline"
          >
            Eventos
          </Link>

          {user ? (
            <>
              <Link
                href="/meus-pedidos"
                className="text-[#EAEAEA]/80 hover:text-[#F7DC88] transition"
              >
                Pedidos
              </Link>
              {(user.role === "PHOTOGRAPHER" || user.role === "ADMIN") && (
                <Link
                  href="/dashboard"
                  className="text-[#F7DC88] hover:drop-shadow-[0_0_8px_rgba(247,220,136,0.4)] transition"
                >
                  Painel
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="text-[#EAEAEA]/60 hover:text-[#F7DC88] transition cursor-pointer uppercase tracking-[0.16em]"
              >
                Sair
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-[#EAEAEA]/80 hover:text-[#F7DC88] transition"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="btn-gold-minimal px-4 py-2 rounded-sm hidden sm:inline-block"
              >
                Fotógrafo
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="btn-gold-minimal px-4 py-2 rounded-sm flex items-center gap-2"
          >
            <svg className="w-3.5 h-3.5 text-[#C9973E]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span className="hidden sm:inline">Sacola</span>
            <span className="text-[#F7DC88] font-normal">({items.length})</span>
          </button>
        </nav>
      </div>
      <div className="divider-gold" />
    </header>
  );
}

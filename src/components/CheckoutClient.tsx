"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";
import type { SessionPayload } from "@/lib/auth";

export function CheckoutClient({ user }: { user: SessionPayload | null }) {
  const router = useRouter();
  const {
    items,
    subtotalCents,
    discountCents,
    totalCents,
    clearCart,
    removeItem,
  } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCreateOrder() {
    setError("");
    setLoading(true);

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoIds: items.map((i) => i.id) }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Erro ao gerar pedido");
      return;
    }

    clearCart();
    router.push(`/meus-pedidos/${data.orderId}`);
  }

  if (items.length === 0) {
    return (
      <div className="bg-[#0B0B0D] p-14 rounded-sm border border-[#C9973E]/25 text-center space-y-6">
        <p className="text-xs uppercase tracking-[0.16em] text-[#EAEAEA]/60">
          Sua sacola está vazia.
        </p>
        <Link
          href="/"
          className="inline-block btn-gold-minimal px-8 py-3 rounded-sm text-xs"
        >
          Explorar Galerias
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-[#0B0B0D] p-4 rounded-sm border border-[#C9973E]/25 flex items-center gap-4"
          >
            <img
              src={item.previewUrl}
              alt="Foto selecionada"
              className="w-24 h-18 object-cover rounded-sm select-none"
              onContextMenu={(e) => e.preventDefault()}
            />
            <div className="flex-1 min-w-0 space-y-1">
              <p className="font-cinzel text-xs tracking-[0.16em] uppercase text-[#EAEAEA] truncate">
                {item.eventTitle}
              </p>
              <p className="text-xs text-[#F7DC88]">
                R$ {(item.priceCents / 100).toFixed(2).replace(".", ",")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              className="text-[10px] uppercase tracking-[0.14em] text-[#EAEAEA]/50 hover:text-[#F7DC88] cursor-pointer"
            >
              Remover
            </button>
          </div>
        ))}
      </div>

      <div className="bg-[#0B0B0D] p-7 rounded-sm border border-[#C9973E]/40 h-fit space-y-4">
        <h2 className="heading-cinzel text-sm text-[#F7DC88]">Resumo</h2>
        <div className="divider-gold" />

        <div className="flex justify-between text-xs text-[#EAEAEA]/70">
          <span>Subtotal ({items.length})</span>
          <span>R$ {(subtotalCents / 100).toFixed(2).replace(".", ",")}</span>
        </div>

        {discountCents > 0 && (
          <div className="flex justify-between text-xs text-[#F7DC88]">
            <span>Desconto Pacote</span>
            <span>- R$ {(discountCents / 100).toFixed(2).replace(".", ",")}</span>
          </div>
        )}

        <div className="divider-gold" />

        <div className="flex justify-between text-sm uppercase tracking-[0.16em]">
          <span className="text-[#EAEAEA]">Total</span>
          <span className="text-[#F7DC88]">
            R$ {(totalCents / 100).toFixed(2).replace(".", ",")}
          </span>
        </div>

        {error && (
          <p className="text-xs text-[#F7DC88] bg-[#7A5618]/20 border border-[#C9973E]/40 p-3 rounded-sm">
            {error}
          </p>
        )}

        {!user ? (
          <div className="bg-[#050505] border border-[#C9973E]/30 p-4 rounded-sm space-y-4 text-xs">
            <p className="text-[#EAEAEA]/80 leading-relaxed">
              Entre ou crie sua conta para liberar o download das imagens originais:
            </p>
            <div className="flex gap-3">
              <Link
                href="/login"
                className="flex-1 text-center btn-gold-minimal py-2.5 rounded-sm text-[11px]"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="flex-1 text-center border border-[#7A5618] text-[#EAEAEA] hover:border-[#C9973E] py-2.5 rounded-sm text-[11px] uppercase tracking-[0.14em]"
              >
                Cadastrar
              </Link>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={loading}
            onClick={handleCreateOrder}
            className="btn-gold-minimal w-full py-3.5 rounded-sm text-xs"
          >
            {loading ? "Gerando Pix..." : "Gerar Pagamento Pix"}
          </button>
        )}
      </div>
    </div>
  );
}

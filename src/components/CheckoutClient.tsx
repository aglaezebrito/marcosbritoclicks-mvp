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
      <div className="bg-[#121216] p-10 rounded-2xl border border-zinc-800 text-center space-y-4">
        <p className="text-zinc-400">Seu carrinho está vazio.</p>
        <Link
          href="/"
          className="inline-block bg-gradient-to-r from-[#C59B38] to-[#DFBD69] text-zinc-950 font-bold px-6 py-2.5 rounded-xl transition"
        >
          Explorar Eventos
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-[#121216] p-4 rounded-xl border border-zinc-800 flex items-center gap-4"
          >
            <img
              src={item.previewUrl}
              alt="Foto selecionada"
              className="w-24 h-18 object-cover rounded-lg select-none"
              onContextMenu={(e) => e.preventDefault()}
            />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-zinc-100 truncate">{item.eventTitle}</p>
              <p className="text-sm font-semibold text-[#E6C97A]">
                R$ {(item.priceCents / 100).toFixed(2).replace(".", ",")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              className="text-xs text-red-400 hover:underline"
            >
              Remover
            </button>
          </div>
        ))}
      </div>

      <div className="bg-[#121216] p-6 rounded-2xl border border-[#D4AF37]/30 h-fit space-y-3">
        <h2 className="text-lg font-bold text-[#E6C97A]">Resumo do Pedido</h2>
        <div className="flex justify-between text-sm text-zinc-400">
          <span>Subtotal ({items.length} foto(s))</span>
          <span>R$ {(subtotalCents / 100).toFixed(2).replace(".", ",")}</span>
        </div>

        {discountCents > 0 && (
          <div className="flex justify-between text-sm font-semibold text-emerald-400">
            <span>Desconto Pacote</span>
            <span>- R$ {(discountCents / 100).toFixed(2).replace(".", ",")}</span>
          </div>
        )}

        <div className="flex justify-between text-lg font-extrabold text-zinc-100 pt-3 border-t border-zinc-800">
          <span>Total</span>
          <span className="text-[#E6C97A]">
            R$ {(totalCents / 100).toFixed(2).replace(".", ",")}
          </span>
        </div>

        {error && (
          <p className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 p-3 rounded-lg">
            {error}
          </p>
        )}

        {!user ? (
          <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/30 p-4 rounded-xl space-y-3 text-sm">
            <p className="text-zinc-200 font-medium">
              Entre ou crie sua conta para receber os downloads das suas fotos:
            </p>
            <div className="flex gap-2">
              <Link
                href="/login"
                className="flex-1 text-center bg-gradient-to-r from-[#C59B38] to-[#DFBD69] text-zinc-950 font-bold py-2 rounded-lg"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="flex-1 text-center bg-[#18181D] border border-zinc-700 text-zinc-200 font-semibold py-2 rounded-lg"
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
            className="w-full bg-gradient-to-r from-[#C59B38] via-[#DFBD69] to-[#B88B28] hover:brightness-110 text-zinc-950 font-bold py-3 rounded-xl transition cursor-pointer"
          >
            {loading ? "Gerando Pix..." : "Gerar Pagamento Pix"}
          </button>
        )}
      </div>
    </div>
  );
}

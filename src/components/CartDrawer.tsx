"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";

export function CartDrawer() {
  const router = useRouter();
  const {
    items,
    removeItem,
    clearCart,
    subtotalCents,
    discountCents,
    totalCents,
    isOpen,
    setIsOpen,
  } = useCart();

  if (!isOpen) return null;

  function handleCheckout() {
    setIsOpen(false);
    router.push("/checkout");
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#121216] border-l border-[#D4AF37]/25 h-full flex flex-col shadow-2xl">
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#E6C97A]">
            Seu Carrinho ({items.length})
          </h2>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="text-zinc-400 hover:text-white text-sm font-semibold px-2 py-1"
          >
            Fechar ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <div className="text-center py-16 text-zinc-400 text-sm">
              Seu carrinho está vazio.
              <br />
              Escolha suas fotos na galeria de um evento!
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 rounded-xl border border-zinc-800 bg-[#18181D]"
              >
                <img
                  src={item.previewUrl}
                  alt="Foto no carrinho"
                  className="w-20 h-16 object-cover rounded-lg select-none"
                  onContextMenu={(e) => e.preventDefault()}
                />
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/eventos/${item.eventSlug}`}
                    onClick={() => setIsOpen(false)}
                    className="text-sm font-semibold text-zinc-100 truncate block hover:text-[#E6C97A]"
                  >
                    {item.eventTitle}
                  </Link>
                  <p className="text-sm font-bold text-[#E6C97A]">
                    R$ {(item.priceCents / 100).toFixed(2).replace(".", ",")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="text-xs text-red-400 hover:underline px-2"
                >
                  Remover
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 border-t border-zinc-800 bg-[#0F0F13] space-y-2.5">
            {discountCents > 0 && (
              <>
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Subtotal</span>
                  <span>
                    R$ {(subtotalCents / 100).toFixed(2).replace(".", ",")}
                  </span>
                </div>
                <div className="flex justify-between text-xs font-semibold text-emerald-400">
                  <span>Desconto Pacote</span>
                  <span>
                    - R$ {(discountCents / 100).toFixed(2).replace(".", ",")}
                  </span>
                </div>
              </>
            )}

            <div className="flex items-center justify-between text-base font-bold text-zinc-100">
              <span>Total</span>
              <span className="text-[#E6C97A]">
                R$ {(totalCents / 100).toFixed(2).replace(".", ",")}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full bg-gradient-to-r from-[#C59B38] via-[#DFBD69] to-[#B88B28] hover:brightness-110 text-zinc-950 font-bold py-3 rounded-xl transition cursor-pointer"
            >
              Finalizar Compra
            </button>

            <button
              type="button"
              onClick={clearCart}
              className="w-full text-xs text-zinc-500 hover:text-zinc-300 underline"
            >
              Limpar carrinho
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

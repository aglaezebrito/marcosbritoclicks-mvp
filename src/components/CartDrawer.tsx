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
    <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#0B0B0D] border-l border-[#C9973E]/40 h-full flex flex-col shadow-2xl">
        <div className="p-6 border-b border-[#C9973E]/20 flex items-center justify-between">
          <h2 className="heading-cinzel text-sm text-[#F7DC88]">
            Sacola ({items.length})
          </h2>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="text-xs uppercase tracking-[0.16em] text-[#EAEAEA]/70 hover:text-[#F7DC88] cursor-pointer"
          >
            Fechar &times;
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-20 text-[#EAEAEA]/55 text-xs uppercase tracking-[0.15em] leading-relaxed">
              Sua sacola está vazia.
              <br />
              Selecione suas fotografias na galeria.
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3.5 p-3 rounded-sm border border-[#C9973E]/25 bg-[#050505]"
              >
                <img
                  src={item.previewUrl}
                  alt="Foto selecionada"
                  className="w-20 h-16 object-cover rounded-sm select-none"
                  onContextMenu={(e) => e.preventDefault()}
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <Link
                    href={`/eventos/${item.eventSlug}`}
                    onClick={() => setIsOpen(false)}
                    className="text-xs font-normal tracking-[0.12em] uppercase text-[#EAEAEA] truncate block hover:text-[#F7DC88]"
                  >
                    {item.eventTitle}
                  </Link>
                  <p className="text-xs text-[#F7DC88]">
                    R$ {(item.priceCents / 100).toFixed(2).replace(".", ",")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="text-[10px] uppercase tracking-[0.14em] text-[#EAEAEA]/50 hover:text-[#F7DC88] px-2 cursor-pointer"
                >
                  Remover
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-[#C9973E]/20 bg-[#050505] space-y-4">
            {discountCents > 0 && (
              <>
                <div className="flex justify-between text-xs text-[#EAEAEA]/60">
                  <span>Subtotal</span>
                  <span>
                    R$ {(subtotalCents / 100).toFixed(2).replace(".", ",")}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[#F7DC88]">
                  <span>Desconto Pacote</span>
                  <span>
                    - R$ {(discountCents / 100).toFixed(2).replace(".", ",")}
                  </span>
                </div>
              </>
            )}

            <div className="divider-gold" />

            <div className="flex items-center justify-between text-sm uppercase tracking-[0.16em]">
              <span className="text-[#EAEAEA]">Total</span>
              <span className="text-[#F7DC88]">
                R$ {(totalCents / 100).toFixed(2).replace(".", ",")}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="btn-gold-minimal w-full py-3.5 rounded-sm text-xs"
            >
              Finalizar Pedido
            </button>

            <button
              type="button"
              onClick={clearCart}
              className="w-full text-[10px] uppercase tracking-[0.16em] text-[#EAEAEA]/45 hover:text-[#F7DC88] cursor-pointer"
            >
              Limpar Sacola
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

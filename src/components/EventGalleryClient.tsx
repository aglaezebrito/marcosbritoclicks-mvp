"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";
import { SelfieSearchModal } from "./SelfieSearchModal";

type GalleryPhoto = {
  id: string;
  previewUrl: string;
  priceCents: number;
};

export function EventGalleryClient({
  eventId,
  eventTitle,
  eventSlug,
  bundleMinQty,
  bundleDiscountPct,
  photos,
}: {
  eventId: string;
  eventTitle: string;
  eventSlug: string;
  bundleMinQty: number;
  bundleDiscountPct: number;
  photos: GalleryPhoto[];
}) {
  const { addItem, removeItem, hasItem, setIsOpen } = useCart();
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);
  const [showSelfieModal, setShowSelfieModal] = useState(false);
  const [matchedIds, setMatchedIds] = useState<string[] | null>(null);

  const visiblePhotos = matchedIds
    ? matchedIds
        .map((id) => photos.find((p) => p.id === id))
        .filter((p): p is GalleryPhoto => Boolean(p))
    : photos;

  function toggleCart(photo: GalleryPhoto) {
    if (hasItem(photo.id)) {
      removeItem(photo.id);
    } else {
      addItem({
        id: photo.id,
        previewUrl: photo.previewUrl,
        priceCents: photo.priceCents,
        eventId,
        eventTitle,
        eventSlug,
        bundleMinQty,
        bundleDiscountPct,
      });
    }
  }

  return (
    <>
      {bundleDiscountPct > 0 && (
        <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#E6C97A] px-4 py-3 rounded-xl text-sm font-medium">
          🎁 <strong>Promoção Pacote:</strong> Leve {bundleMinQty} ou mais fotos
          deste evento e ganhe <strong>{bundleDiscountPct}% de desconto</strong>{" "}
          automaticamente no carrinho!
        </div>
      )}

      <div className="bg-[#121216] p-4 rounded-2xl border border-zinc-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowSelfieModal(true)}
            className="bg-gradient-to-r from-[#C59B38] via-[#DFBD69] to-[#B88B28] hover:brightness-110 text-zinc-950 text-sm font-bold px-5 py-2.5 rounded-xl transition flex items-center gap-2 cursor-pointer"
          >
            <span>🤳</span>
            <span>Buscar minhas fotos por Selfie (IA)</span>
          </button>

          {matchedIds && (
            <button
              type="button"
              onClick={() => setMatchedIds(null)}
              className="text-sm font-semibold text-[#E6C97A] bg-[#D4AF37]/15 border border-[#D4AF37]/30 px-3 py-2 rounded-xl hover:bg-[#D4AF37]/25"
            >
              ✕ Limpar filtro IA ({visiblePhotos.length} encontrada(s))
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="text-sm font-semibold text-[#E6C97A] hover:underline"
        >
          Abrir carrinho →
        </button>
      </div>

      {matchedIds && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-xl text-sm font-medium">
          ✨ Reconhecimento facial encontrou <strong>{visiblePhotos.length}</strong>{" "}
          foto(s) compatível(is) com o seu rosto!
        </div>
      )}

      {visiblePhotos.length === 0 ? (
        <div className="bg-[#121216] rounded-2xl border border-zinc-800 p-12 text-center text-zinc-400">
          O fotógrafo ainda não publicou fotos neste evento. Volte em breve!
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {visiblePhotos.map((photo) => {
            const inCart = hasItem(photo.id);
            return (
              <div
                key={photo.id}
                className={`bg-[#121216] rounded-xl border overflow-hidden flex flex-col transition ${
                  inCart
                    ? "border-[#D4AF37] ring-2 ring-[#D4AF37]/30"
                    : "border-zinc-800 hover:border-zinc-700"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(photo)}
                  className="aspect-[4/3] bg-[#18181D] overflow-hidden cursor-zoom-in"
                >
                  <img
                    src={photo.previewUrl}
                    alt={`Foto de ${eventTitle}`}
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                    className="w-full h-full object-cover select-none hover:scale-105 transition duration-300"
                  />
                </button>

                <div className="p-3 flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-zinc-100">
                    R$ {(photo.priceCents / 100).toFixed(2).replace(".", ",")}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleCart(photo)}
                    className={`text-xs font-bold px-3 py-1.5 rounded-lg transition cursor-pointer ${
                      inCart
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : "bg-gradient-to-r from-[#C59B38] to-[#DFBD69] text-zinc-950 hover:brightness-110"
                    }`}
                  >
                    {inCart ? "✓ No carrinho" : "+ Comprar"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showSelfieModal && (
        <SelfieSearchModal
          eventSlug={eventSlug}
          onClose={() => setShowSelfieModal(false)}
          onMatchesFound={(ids) => {
            setMatchedIds(ids);
            setShowSelfieModal(false);
          }}
        />
      )}

      {selectedPhoto && (
        <div
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full bg-[#121216] border border-[#D4AF37]/30 rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="p-3.5 flex items-center justify-between text-zinc-100 border-b border-zinc-800">
              <span className="text-sm font-medium">{eventTitle}</span>
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                className="text-zinc-400 hover:text-white px-2"
              >
                Fechar ✕
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[70vh]">
              <img
                src={selectedPhoto.previewUrl}
                alt="Visualização ampliada"
                draggable={false}
                onContextMenu={(e) => e.preventDefault()}
                className="max-h-[70vh] w-auto object-contain select-none"
              />
            </div>
            <div className="p-4 flex items-center justify-between bg-[#121216] border-t border-zinc-800 text-zinc-100">
              <span className="text-lg font-bold text-[#E6C97A]">
                R${" "}
                {(selectedPhoto.priceCents / 100).toFixed(2).replace(".", ",")}
              </span>
              <button
                type="button"
                onClick={() => toggleCart(selectedPhoto)}
                className={`font-bold px-5 py-2.5 rounded-xl transition cursor-pointer ${
                  hasItem(selectedPhoto.id)
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-gradient-to-r from-[#C59B38] to-[#DFBD69] text-zinc-950 hover:brightness-110"
                }`}
              >
                {hasItem(selectedPhoto.id)
                  ? "✓ Adicionada ao Carrinho"
                  : "Adicionar ao Carrinho"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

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
        <div className="bg-orange-50 border border-orange-200 text-orange-800 px-4 py-3 rounded-xl text-sm font-medium">
          🎁 <strong>Promoção Pacote:</strong> Leve {bundleMinQty} ou mais fotos
          deste evento e ganhe <strong>{bundleDiscountPct}% de desconto</strong>{" "}
          automaticamente no carrinho!
        </div>
      )}

      <div className="bg-white p-4 rounded-2xl border border-zinc-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowSelfieModal(true)}
            className="bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition flex items-center gap-2"
          >
            <span>🤳</span>
            <span>Buscar minhas fotos por Selfie (IA)</span>
          </button>

          {matchedIds && (
            <button
              type="button"
              onClick={() => setMatchedIds(null)}
              className="text-sm font-semibold text-orange-600 bg-orange-50 px-3 py-2 rounded-xl hover:bg-orange-100"
            >
              ✕ Limpar filtro IA ({visiblePhotos.length} encontrada(s))
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="text-sm font-semibold text-orange-600 hover:underline"
        >
          Abrir carrinho →
        </button>
      </div>

      {matchedIds && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-xl text-sm font-medium">
          ✨ Reconhecimento facial encontrou <strong>{visiblePhotos.length}</strong>{" "}
          foto(s) compatível(is) com o seu rosto!
        </div>
      )}

      {visiblePhotos.length === 0 ? (
        <div className="bg-white rounded-2xl border border-zinc-200 p-12 text-center text-zinc-500">
          O fotógrafo ainda não publicou fotos neste evento. Volte em breve!
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {visiblePhotos.map((photo) => {
            const inCart = hasItem(photo.id);
            return (
              <div
                key={photo.id}
                className={`bg-white rounded-xl border overflow-hidden flex flex-col transition ${
                  inCart ? "border-orange-500 ring-2 ring-orange-200" : "border-zinc-200"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(photo)}
                  className="aspect-[4/3] bg-zinc-100 overflow-hidden cursor-zoom-in"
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
                  <span className="text-sm font-bold text-zinc-900">
                    R$ {(photo.priceCents / 100).toFixed(2).replace(".", ",")}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleCart(photo)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition ${
                      inCart
                        ? "bg-green-100 text-green-700 hover:bg-green-200"
                        : "bg-orange-500 hover:bg-orange-600 text-white"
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
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full bg-zinc-900 rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="p-3 flex items-center justify-between text-white border-b border-zinc-800">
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
            <div className="p-4 flex items-center justify-between bg-zinc-900 text-white">
              <span className="text-lg font-bold">
                R${" "}
                {(selectedPhoto.priceCents / 100).toFixed(2).replace(".", ",")}
              </span>
              <button
                type="button"
                onClick={() => toggleCart(selectedPhoto)}
                className={`font-semibold px-5 py-2.5 rounded-xl transition ${
                  hasItem(selectedPhoto.id)
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-orange-500 hover:bg-orange-600 text-white"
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

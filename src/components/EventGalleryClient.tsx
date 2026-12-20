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
        <div className="bg-[#0B0B0D] border border-[#C9973E]/50 text-[#F7DC88] px-5 py-3.5 rounded-sm text-xs tracking-[0.14em] uppercase">
          Condição Especial: selecione {bundleMinQty} ou mais fotos e receba{" "}
          {bundleDiscountPct}% de desconto automático na sacola.
        </div>
      )}

      <div className="bg-[#0B0B0D] p-5 rounded-sm border border-[#C9973E]/25 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowSelfieModal(true)}
            className="btn-gold-minimal px-5 py-3 rounded-sm text-xs flex items-center gap-2.5"
          >
            <svg className="w-4 h-4 text-[#C9973E]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
              <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4z" />
              <path d="M20 21a8 8 0 1 0-16 0" />
            </svg>
            <span>Buscar por Selfie (IA)</span>
          </button>

          {matchedIds && (
            <button
              type="button"
              onClick={() => setMatchedIds(null)}
              className="text-[11px] uppercase tracking-[0.14em] text-[#EAEAEA] border border-[#7A5618] px-4 py-3 rounded-sm hover:border-[#C9973E] transition cursor-pointer"
            >
              Limpar Filtro ({visiblePhotos.length})
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="text-[11px] uppercase tracking-[0.16em] text-[#F7DC88] hover:underline cursor-pointer"
        >
          Abrir Sacola &rarr;
        </button>
      </div>

      {matchedIds && (
        <div className="bg-[#0B0B0D] border border-[#F7DC88]/50 text-[#F7DC88] px-5 py-3.5 rounded-sm text-xs tracking-[0.14em] uppercase">
          Reconhecimento facial localizou {visiblePhotos.length} fotografia(s)
          compatível(is).
        </div>
      )}

      {visiblePhotos.length === 0 ? (
        <div className="bg-[#0B0B0D] rounded-sm border border-[#C9973E]/25 p-16 text-center text-xs uppercase tracking-[0.16em] text-[#EAEAEA]/60">
          Nenhuma fotografia publicada neste evento ainda.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
          {visiblePhotos.map((photo) => {
            const inCart = hasItem(photo.id);
            return (
              <div
                key={photo.id}
                className={`bg-[#0B0B0D] rounded-sm border overflow-hidden flex flex-col transition duration-300 ${
                  inCart
                    ? "border-[#F7DC88] shadow-[0_0_18px_rgba(247,220,136,0.28)]"
                    : "border-[#C9973E]/25 hover:border-[#C9973E]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(photo)}
                  className="aspect-[4/3] bg-[#050505] overflow-hidden cursor-zoom-in"
                >
                  <img
                    src={photo.previewUrl}
                    alt={`Foto de ${eventTitle}`}
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                    className="w-full h-full object-cover select-none hover:scale-105 transition duration-500"
                  />
                </button>

                <div className="p-3.5 flex items-center justify-between gap-2 border-t border-[#C9973E]/15">
                  <span className="text-xs font-normal tracking-[0.12em] text-[#EAEAEA]">
                    R$ {(photo.priceCents / 100).toFixed(2).replace(".", ",")}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleCart(photo)}
                    className={`text-[10px] uppercase tracking-[0.16em] px-3 py-1.5 rounded-sm border transition cursor-pointer ${
                      inCart
                        ? "border-[#F7DC88] bg-[#C9973E]/20 text-[#F7DC88]"
                        : "border-[#C9973E] text-[#F7DC88] hover:shadow-[0_0_12px_rgba(247,220,136,0.3)]"
                    }`}
                  >
                    {inCart ? "Selecionada" : "+ Selecionar"}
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
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full bg-[#0B0B0D] border border-[#C9973E]/50 rounded-sm overflow-hidden shadow-2xl"
          >
            <div className="p-4 flex items-center justify-between border-b border-[#C9973E]/20">
              <span className="font-cinzel text-xs tracking-[0.2em] uppercase text-[#F7DC88]">
                {eventTitle}
              </span>
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                className="text-xs uppercase tracking-[0.16em] text-[#EAEAEA]/70 hover:text-[#F7DC88] cursor-pointer"
              >
                Fechar &times;
              </button>
            </div>
            <div className="bg-[#050505] flex items-center justify-center max-h-[70vh]">
              <img
                src={selectedPhoto.previewUrl}
                alt="Visualização ampliada"
                draggable={false}
                onContextMenu={(e) => e.preventDefault()}
                className="max-h-[70vh] w-auto object-contain select-none"
              />
            </div>
            <div className="p-5 flex items-center justify-between bg-[#0B0B0D] border-t border-[#C9973E]/20">
              <span className="text-base tracking-[0.14em] text-[#F7DC88]">
                R${" "}
                {(selectedPhoto.priceCents / 100).toFixed(2).replace(".", ",")}
              </span>
              <button
                type="button"
                onClick={() => toggleCart(selectedPhoto)}
                className="btn-gold-minimal px-6 py-2.5 rounded-sm text-xs"
              >
                {hasItem(selectedPhoto.id)
                  ? "Remover da Sacola"
                  : "Adicionar à Sacola"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

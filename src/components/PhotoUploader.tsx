"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { extractAllFaceDescriptors } from "@/lib/faceClient";

type PhotoItem = {
  id: string;
  previewUrl: string;
  priceCents: number;
  facesIndexed: boolean;
  _count: { faceEmbeddings: number };
};

export function PhotoUploader({
  eventId,
  coverUrl,
  initialPhotos,
}: {
  eventId: string;
  coverUrl: string | null;
  initialPhotos: PhotoItem[];
}) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [indexing, setIndexing] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  async function handleFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError("");

    const fileList = Array.from(files);
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      setProgress(
        `Enviando e aplicando marca d'água: ${i + 1} de ${fileList.length}...`
      );

      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`/api/events/${eventId}/photos`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || `Erro na foto ${file.name}`);
        continue;
      }

      const { photo } = await res.json();

      try {
        setProgress(
          `Mapeando rostos com IA (${i + 1} de ${fileList.length})...`
        );
        const descriptors = await extractAllFaceDescriptors(file);
        await fetch(`/api/photos/${photo.id}/faces`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ descriptors }),
        });
      } catch {
        // Upload já foi salvo
      }
    }

    e.target.value = "";
    setUploading(false);
    setProgress("");
    router.refresh();
  }

  async function handleIndexAll(onlyPending: boolean) {
    const target = onlyPending
      ? initialPhotos.filter((p) => !p.facesIndexed)
      : initialPhotos;
    if (target.length === 0) return;

    setIndexing(true);
    setError("");

    try {
      for (let i = 0; i < target.length; i++) {
        const p = target[i];
        setProgress(
          `IA analisando foto em quadrantes (${i + 1} de ${target.length})...`
        );
        const descriptors = await extractAllFaceDescriptors(p.previewUrl);
        await fetch(`/api/photos/${p.id}/faces`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ descriptors }),
        });
      }
    } catch {
      setError("Não foi possível concluir a indexação de algumas fotos.");
    }

    setIndexing(false);
    setProgress("");
    router.refresh();
  }

  async function handleSetCover(previewUrl: string) {
    const res = await fetch(`/api/events/${eventId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coverUrl: previewUrl }),
    });
    if (res.ok) router.refresh();
  }

  async function handleDelete(photoId: string) {
    const res = await fetch(`/api/photos/${photoId}`, { method: "DELETE" });
    if (res.ok) {
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Erro ao excluir foto.");
    }
  }

  const pendingCount = initialPhotos.filter((p) => !p.facesIndexed).length;

  return (
    <div className="space-y-8">
      <div className="bg-[#121216] p-6 rounded-2xl border-2 border-dashed border-[#D4AF37]/40 text-center space-y-3">
        <h2 className="text-lg font-bold text-[#E6C97A]">
          Enviar Fotos para este Evento
        </h2>
        <p className="text-sm text-zinc-400">
          A marca d&apos;água e o reconhecimento facial em alta resolução são
          aplicados automaticamente no envio.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <label className="inline-block cursor-pointer bg-gradient-to-r from-[#C59B38] via-[#DFBD69] to-[#B88B28] hover:brightness-110 text-zinc-950 font-bold px-6 py-3 rounded-xl transition">
            {uploading ? "Processando..." : "Selecionar Fotos"}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading || indexing}
              onChange={handleFilesChange}
              className="hidden"
            />
          </label>

          {pendingCount > 0 && (
            <button
              type="button"
              disabled={indexing || uploading}
              onClick={() => handleIndexAll(true)}
              className="bg-[#18181D] hover:bg-[#22222A] border border-zinc-700 text-zinc-100 font-semibold px-5 py-3 rounded-xl transition"
            >
              {indexing
                ? "Indexando..."
                : `🤖 Indexar Pendentes (${pendingCount})`}
            </button>
          )}

          {initialPhotos.length > 0 && (
            <button
              type="button"
              disabled={indexing || uploading}
              onClick={() => handleIndexAll(false)}
              className="bg-[#18181D] hover:bg-[#22222A] border border-zinc-800 text-zinc-300 font-semibold px-4 py-3 rounded-xl transition text-sm"
            >
              {indexing
                ? "Reindexando..."
                : "🔄 Reindexar Todas (Alta Precisão)"}
            </button>
          )}
        </div>

        {progress && (
          <p className="text-sm font-medium text-[#E6C97A]">{progress}</p>
        )}
        {error && (
          <p className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 p-2 rounded-lg">
            {error}
          </p>
        )}
      </div>

      <section className="space-y-4">
        <h3 className="text-lg font-bold text-zinc-100">
          Fotos Publicadas ({initialPhotos.length})
        </h3>

        {initialPhotos.length === 0 ? (
          <p className="text-sm text-zinc-500">
            Nenhuma foto enviada ainda para este evento.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {initialPhotos.map((photo) => {
              const isCover = coverUrl === photo.previewUrl;
              return (
                <div
                  key={photo.id}
                  className="bg-[#121216] rounded-xl border border-zinc-800 overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] bg-[#18181D] overflow-hidden relative">
                    <img
                      src={photo.previewUrl}
                      alt="Prévia com marca d'água"
                      onContextMenu={(e) => e.preventDefault()}
                      className="w-full h-full object-cover select-none"
                    />
                    <span
                      className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        photo.facesIndexed
                          ? "bg-emerald-600/90 text-white"
                          : "bg-zinc-900/90 text-zinc-300"
                      }`}
                    >
                      {photo.facesIndexed
                        ? `IA: ${photo._count.faceEmbeddings} rosto(s)`
                        : "IA pendente"}
                    </span>
                  </div>
                  <div className="p-2.5 flex items-center justify-between text-xs gap-1">
                    <button
                      type="button"
                      onClick={() => handleSetCover(photo.previewUrl)}
                      className={`font-semibold ${
                        isCover
                          ? "text-[#E6C97A]"
                          : "text-zinc-400 hover:text-zinc-100"
                      }`}
                    >
                      {isCover ? "★ Capa" : "☆ Usar capa"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(photo.id)}
                      className="text-red-400 hover:underline"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

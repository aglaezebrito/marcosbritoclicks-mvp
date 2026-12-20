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
      <div className="bg-[#0B0B0D] p-8 rounded-sm border border-[#C9973E]/40 text-center space-y-4">
        <h2 className="heading-cinzel text-sm text-[#F7DC88]">
          Enviar Fotografias
        </h2>
        <p className="text-xs tracking-[0.12em] text-[#EAEAEA]/65">
          Marca d&apos;água vetorial e indexação facial são aplicadas
          automaticamente no envio.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <label className="btn-gold-minimal px-7 py-3 rounded-sm text-xs inline-block">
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
              className="border border-[#7A5618] hover:border-[#C9973E] text-[#EAEAEA] text-xs uppercase tracking-[0.14em] px-5 py-3 rounded-sm transition cursor-pointer"
            >
              {indexing
                ? "Indexando..."
                : `Indexar Pendentes (${pendingCount})`}
            </button>
          )}

          {initialPhotos.length > 0 && (
            <button
              type="button"
              disabled={indexing || uploading}
              onClick={() => handleIndexAll(false)}
              className="border border-[#7A5618]/60 hover:border-[#C9973E] text-[#EAEAEA]/70 hover:text-[#F7DC88] text-xs uppercase tracking-[0.14em] px-5 py-3 rounded-sm transition cursor-pointer"
            >
              {indexing ? "Reindexando..." : "Reindexar Todas (IA)"}
            </button>
          )}
        </div>

        {progress && (
          <p className="text-xs tracking-[0.12em] text-[#F7DC88]">{progress}</p>
        )}
        {error && (
          <p className="text-xs text-[#F7DC88] bg-[#7A5618]/20 border border-[#C9973E]/40 p-2.5 rounded-sm">
            {error}
          </p>
        )}
      </div>

      <section className="space-y-5">
        <h3 className="heading-cinzel text-sm text-[#EAEAEA]">
          Publicadas ({initialPhotos.length})
        </h3>

        {initialPhotos.length === 0 ? (
          <p className="text-xs tracking-[0.12em] text-[#EAEAEA]/50">
            Nenhuma foto enviada ainda.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
            {initialPhotos.map((photo) => {
              const isCover = coverUrl === photo.previewUrl;
              return (
                <div
                  key={photo.id}
                  className="bg-[#0B0B0D] rounded-sm border border-[#C9973E]/25 overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] bg-[#050505] overflow-hidden relative">
                    <img
                      src={photo.previewUrl}
                      alt="Prévia com marca d'água"
                      onContextMenu={(e) => e.preventDefault()}
                      className="w-full h-full object-cover select-none"
                    />
                    <span
                      className={`absolute top-2 right-2 text-[9px] uppercase tracking-[0.14em] px-2 py-0.5 rounded-sm border ${
                        photo.facesIndexed
                          ? "bg-[#050505]/90 border-[#C9973E] text-[#F7DC88]"
                          : "bg-[#050505]/90 border-[#7A5618] text-[#EAEAEA]/60"
                      }`}
                    >
                      {photo.facesIndexed
                        ? `IA: ${photo._count.faceEmbeddings}`
                        : "Pendente"}
                    </span>
                  </div>
                  <div className="p-3 flex items-center justify-between text-[10px] uppercase tracking-[0.14em] gap-1 border-t border-[#C9973E]/15">
                    <button
                      type="button"
                      onClick={() => handleSetCover(photo.previewUrl)}
                      className={`cursor-pointer ${
                        isCover
                          ? "text-[#F7DC88]"
                          : "text-[#EAEAEA]/55 hover:text-[#F7DC88]"
                      }`}
                    >
                      {isCover ? "★ Capa" : "☆ Usar capa"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(photo.id)}
                      className="text-[#EAEAEA]/50 hover:text-[#F7DC88] cursor-pointer"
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

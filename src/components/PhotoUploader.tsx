"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type PhotoItem = {
  id: string;
  previewUrl: string;
  priceCents: number;
};

export function PhotoUploader({
  eventId,
  initialPhotos,
}: {
  eventId: string;
  initialPhotos: PhotoItem[];
}) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  async function handleFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError("");

    const fileList = Array.from(files);
    for (let i = 0; i < fileList.length; i++) {
      setProgress(`Enviando e aplicando marca d'água: ${i + 1} de ${fileList.length}...`);
      const formData = new FormData();
      formData.append("file", fileList[i]);

      const res = await fetch(`/api/events/${eventId}/photos`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || `Erro na foto ${fileList[i].name}`);
      }
    }

    e.target.value = "";
    setUploading(false);
    setProgress("");
    router.refresh();
  }

  async function handleDelete(photoId: string) {
    const res = await fetch(`/api/photos/${photoId}`, { method: "DELETE" });
    if (res.ok) {
      router.refresh();
    }
  }

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-2xl border-2 border-dashed border-orange-300 text-center space-y-3">
        <h2 className="text-lg font-bold text-zinc-900">
          Enviar Fotos para este Evento
        </h2>
        <p className="text-sm text-zinc-500">
          Selecione uma ou várias fotos (JPG, PNG, WEBP). A marca d&apos;água será
          aplicada automaticamente.
        </p>

        <label className="inline-block cursor-pointer bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-xl transition">
          {uploading ? "Processando..." : "Selecionar Fotos"}
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={handleFilesChange}
            className="hidden"
          />
        </label>

        {progress && (
          <p className="text-sm font-medium text-orange-600">{progress}</p>
        )}
        {error && (
          <p className="text-sm text-red-600 bg-red-50 p-2 rounded-lg">{error}</p>
        )}
      </div>

      <section className="space-y-4">
        <h3 className="text-lg font-bold text-zinc-900">
          Fotos Publicadas ({initialPhotos.length})
        </h3>

        {initialPhotos.length === 0 ? (
          <p className="text-sm text-zinc-500">
            Nenhuma foto enviada ainda para este evento.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {initialPhotos.map((photo) => (
              <div
                key={photo.id}
                className="bg-white rounded-xl border border-zinc-200 overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-zinc-100 overflow-hidden">
                  <img
                    src={photo.previewUrl}
                    alt="Prévia com marca d'água"
                    onContextMenu={(e) => e.preventDefault()}
                    className="w-full h-full object-cover select-none"
                  />
                </div>
                <div className="p-2.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-700">
                    R$ {(photo.priceCents / 100).toFixed(2).replace(".", ",")}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(photo.id)}
                    className="text-red-600 hover:underline"
                  >
                    Excluir
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

#!/usr/bin/env bash
set -e

cat << 'INNER' > src/lib/faceClient.ts
type FaceDetectionResult = {
  descriptor: Float32Array;
  detection: { box: { width: number; height: number } };
};

type FaceApiGlobal = {
  nets: {
    ssdMobilenetv1: { loadFromUri: (uri: string) => Promise<void> };
    faceLandmark68Net: { loadFromUri: (uri: string) => Promise<void> };
    faceRecognitionNet: { loadFromUri: (uri: string) => Promise<void> };
  };
  SsdMobilenetv1Options: new (opts: { minConfidence: number }) => unknown;
  detectAllFaces: (
    input: HTMLCanvasElement | HTMLImageElement | HTMLVideoElement,
    options?: unknown
  ) => {
    withFaceLandmarks: () => {
      withFaceDescriptors: () => Promise<FaceDetectionResult[]>;
    };
  };
};

declare global {
  interface Window {
    faceapi?: FaceApiGlobal;
  }
}

let modelsPromise: Promise<FaceApiGlobal> | null = null;

function loadScriptOnce(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.faceapi) {
      resolve();
      return;
    }
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Falha ao carregar IA")));
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Falha ao carregar script de IA"));
    document.head.appendChild(script);
  });
}

export async function loadFaceModels(): Promise<FaceApiGlobal> {
  if (!modelsPromise) {
    modelsPromise = (async () => {
      await loadScriptOnce("/ai/face-api.js");
      const faceapi = window.faceapi;
      if (!faceapi) throw new Error("faceapi não inicializado");

      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri("/ai/models"),
        faceapi.nets.faceLandmark68Net.loadFromUri("/ai/models"),
        faceapi.nets.faceRecognitionNet.loadFromUri("/ai/models"),
      ]);
      return faceapi;
    })();
  }
  return modelsPromise;
}

export async function fileOrUrlToCanvas(
  source: File | string,
  maxDim = 2000
): Promise<HTMLCanvasElement> {
  const url = typeof source === "string" ? source : URL.createObjectURL(source);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = "anonymous";
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Erro ao carregar imagem"));
      el.src = url;
    });

    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    if (typeof source !== "string") {
      URL.revokeObjectURL(url);
    }
  }
}

function cropToCanvas(
  src: HTMLCanvasElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  targetMax = 960
): HTMLCanvasElement {
  const scale = Math.min(1, targetMax / Math.max(sw, sh));
  const out = document.createElement("canvas");
  out.width = Math.max(1, Math.round(sw * scale));
  out.height = Math.max(1, Math.round(sh * scale));
  const ctx = out.getContext("2d");
  if (ctx) ctx.drawImage(src, sx, sy, sw, sh, 0, 0, out.width, out.height);
  return out;
}

function euclidean(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const diff = a[i] - b[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}

export async function extractAllFaceDescriptors(
  source: File | string
): Promise<number[][]> {
  const faceapi = await loadFaceModels();
  const full = await fileOrUrlToCanvas(source, 2000);
  const w = full.width;
  const h = full.height;

  // Foto inteira + 4 quadrantes com 20% de sobreposição para achar rostos distantes
  const tw = Math.round(w * 0.6);
  const th = Math.round(h * 0.6);
  const frames: HTMLCanvasElement[] = [
    cropToCanvas(full, 0, 0, w, h, 1000),
    cropToCanvas(full, 0, 0, tw, th, 960),
    cropToCanvas(full, w - tw, 0, tw, th, 960),
    cropToCanvas(full, 0, h - th, tw, th, 960),
    cropToCanvas(full, w - tw, h - th, tw, th, 960),
  ];

  const options = new faceapi.SsdMobilenetv1Options({ minConfidence: 0.32 });
  const unique: number[][] = [];

  for (const frame of frames) {
    const results = await faceapi
      .detectAllFaces(frame, options)
      .withFaceLandmarks()
      .withFaceDescriptors();

    for (const r of results) {
      const vec = Array.from(r.descriptor);
      const alreadyExists = unique.some((u) => euclidean(u, vec) < 0.42);
      if (!alreadyExists) {
        unique.push(vec);
      }
    }
  }

  return unique;
}

export async function extractMainFaceDescriptor(
  source: File | HTMLCanvasElement
): Promise<number[] | null> {
  const faceapi = await loadFaceModels();
  const canvas =
    source instanceof HTMLCanvasElement
      ? source
      : await fileOrUrlToCanvas(source, 900);

  const options = new faceapi.SsdMobilenetv1Options({ minConfidence: 0.4 });
  const results = await faceapi
    .detectAllFaces(canvas, options)
    .withFaceLandmarks()
    .withFaceDescriptors();

  if (results.length === 0) return null;

  results.sort(
    (a, b) =>
      b.detection.box.width * b.detection.box.height -
      a.detection.box.width * a.detection.box.height
  );

  return Array.from(results[0].descriptor);
}
INNER

sed -i 's/const THRESHOLD = 0.58;/const THRESHOLD = 0.52;/' "src/app/api/events/[id]/search-face/route.ts"

cat << 'INNER' > src/components/PhotoUploader.tsx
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
  initialPhotos,
}: {
  eventId: string;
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
        // Upload já foi salvo mesmo se IA falhar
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
          `IA analisando foto original em quadrantes (${i + 1} de ${target.length})...`
        );
        // Usa a foto original limpa (sem marca d'água) para máxima precisão
        const descriptors = await extractAllFaceDescriptors(`/api/download/${p.id}`);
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

  async function handleDelete(photoId: string) {
    const res = await fetch(`/api/photos/${photoId}`, { method: "DELETE" });
    if (res.ok) {
      router.refresh();
    }
  }

  const pendingCount = initialPhotos.filter((p) => !p.facesIndexed).length;

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-2xl border-2 border-dashed border-orange-300 text-center space-y-3">
        <h2 className="text-lg font-bold text-zinc-900">
          Enviar Fotos para este Evento
        </h2>
        <p className="text-sm text-zinc-500">
          A marca d&apos;água e o reconhecimento facial em alta resolução são
          aplicados automaticamente no envio.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <label className="inline-block cursor-pointer bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-xl transition">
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
              className="bg-zinc-900 hover:bg-zinc-800 text-white font-semibold px-5 py-3 rounded-xl transition"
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
              className="bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-semibold px-4 py-3 rounded-xl transition text-sm"
            >
              {indexing
                ? "Reindexando..."
                : "🔄 Reindexar Todas (Alta Precisão)"}
            </button>
          )}
        </div>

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
                <div className="aspect-[4/3] bg-zinc-100 overflow-hidden relative">
                  <img
                    src={photo.previewUrl}
                    alt="Prévia com marca d'água"
                    onContextMenu={(e) => e.preventDefault()}
                    className="w-full h-full object-cover select-none"
                  />
                  <span
                    className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      photo.facesIndexed
                        ? "bg-green-600 text-white"
                        : "bg-zinc-800/80 text-zinc-200"
                    }`}
                  >
                    {photo.facesIndexed
                      ? `IA: ${photo._count.faceEmbeddings} rosto(s)`
                      : "IA pendente"}
                  </span>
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
INNER

rm -f melhoria_ia.sh
echo "✅ Melhoria de IA aplicada!"
EOF
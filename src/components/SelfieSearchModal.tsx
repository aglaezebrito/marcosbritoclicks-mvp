"use client";

import { useEffect, useRef, useState } from "react";
import { extractMainFaceDescriptor } from "@/lib/faceClient";

export function SelfieSearchModal({
  eventSlug,
  onClose,
  onMatchesFound,
}: {
  eventSlug: string;
  onClose: () => void;
  onMatchesFound: (photoIds: string[]) => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }

  async function startCamera() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch {
      setError(
        "Não foi possível acessar a câmera. Você pode enviar uma foto/selfie pelo botão abaixo."
      );
    }
  }

  async function searchWithDescriptor(descriptor: number[] | null) {
    if (!descriptor) {
      setLoading(false);
      setStatus("");
      setError(
        "Não detectamos um rosto nítido nessa imagem. Tente uma selfie de frente com boa iluminação."
      );
      return;
    }

    setStatus("Comparando seu rosto com as fotos do evento...");
    const res = await fetch(`/api/events/${eventSlug}/search-face`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ descriptor }),
    });

    const data = await res.json();
    setLoading(false);
    setStatus("");

    if (!res.ok) {
      setError(data.error || "Erro na busca facial");
      return;
    }

    if (data.indexedFacesCount === 0) {
      setError(
        "O fotógrafo ainda não ativou a indexação por IA nas fotos deste evento."
      );
      return;
    }

    const ids = (data.matches as Array<{ photoId: string }>).map(
      (m) => m.photoId
    );
    if (ids.length === 0) {
      setError(
        `Nenhuma foto sua foi encontrada entre ${data.indexedFacesCount} rosto(s) mapeado(s). Tente outra selfie!`
      );
      return;
    }

    stopCamera();
    onMatchesFound(ids);
  }

  async function handleCaptureSelfie() {
    if (!videoRef.current) return;
    setError("");
    setLoading(true);
    setStatus("Carregando IA e analisando sua selfie...");

    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    try {
      const descriptor = await extractMainFaceDescriptor(canvas);
      await searchWithDescriptor(descriptor);
    } catch {
      setLoading(false);
      setStatus("");
      setError("Erro ao processar sua selfie.");
    }
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    stopCamera();
    setError("");
    setLoading(true);
    setStatus("Carregando IA e analisando seu rosto...");

    try {
      const descriptor = await extractMainFaceDescriptor(file);
      await searchWithDescriptor(descriptor);
    } catch {
      setLoading(false);
      setStatus("");
      setError("Erro ao processar a foto enviada.");
    }
  }

  return (
    <div
      onClick={() => {
        stopCamera();
        onClose();
      }}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#121216] border border-[#D4AF37]/30 rounded-2xl p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#E6C97A]">
            🤳 Buscar minhas fotos por IA
          </h2>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="text-zinc-400 hover:text-white font-semibold"
          >
            ✕
          </button>
        </div>

        <p className="text-sm text-zinc-400">
          Tire uma selfie ou envie uma foto do seu rosto. Nossa IA vai encontrar
          suas fotos neste evento automaticamente.
        </p>

        {cameraActive && (
          <div className="space-y-3">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full rounded-xl bg-black aspect-video object-cover -scale-x-100 border border-zinc-800"
            />
            <button
              type="button"
              disabled={loading}
              onClick={handleCaptureSelfie}
              className="w-full bg-gradient-to-r from-[#C59B38] to-[#DFBD69] text-zinc-950 font-bold py-3 rounded-xl transition"
            >
              {loading ? "Analisando..." : "📸 Capturar Selfie e Buscar"}
            </button>
          </div>
        )}

        {!cameraActive && (
          <button
            type="button"
            disabled={loading}
            onClick={startCamera}
            className="w-full bg-[#18181D] hover:bg-[#22222A] border border-zinc-700 text-zinc-100 font-semibold py-3 rounded-xl transition"
          >
            📷 Abrir Câmera para Selfie
          </button>
        )}

        <label className="block w-full text-center cursor-pointer bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 text-[#E6C97A] font-semibold py-3 rounded-xl border border-[#D4AF37]/30 transition">
          📁 Ou enviar uma foto do aparelho
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={loading}
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>

        {status && (
          <p className="text-sm text-center font-medium text-[#E6C97A]">
            {status}
          </p>
        )}

        {error && (
          <p className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 p-3 rounded-xl">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

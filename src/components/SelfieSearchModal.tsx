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
        "Não foi possível acessar a câmera. Você pode enviar uma foto pelo botão abaixo."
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

    setStatus("Comparando seu rosto com a galeria...");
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
        "A indexação facial ainda não foi ativada para este evento."
      );
      return;
    }

    const ids = (data.matches as Array<{ photoId: string }>).map(
      (m) => m.photoId
    );
    if (ids.length === 0) {
      setError(
        `Nenhuma foto localizada entre ${data.indexedFacesCount} rosto(s) indexado(s). Tente outra selfie.`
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
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#0B0B0D] border border-[#C9973E]/60 rounded-sm p-7 space-y-5 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="heading-cinzel text-sm text-[#F7DC88]">
            Busca Facial (IA)
          </h2>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="text-xs uppercase tracking-[0.16em] text-[#EAEAEA]/60 hover:text-[#F7DC88] cursor-pointer"
          >
            &times;
          </button>
        </div>

        <div className="divider-gold" />

        <p className="text-xs tracking-[0.12em] text-[#EAEAEA]/75 leading-relaxed">
          Tire uma selfie ou envie uma fotografia nítida do seu rosto para
          filtrar seus registros automaticamente.
        </p>

        {cameraActive && (
          <div className="space-y-3">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full rounded-sm bg-black aspect-video object-cover -scale-x-100 border border-[#C9973E]/40"
            />
            <button
              type="button"
              disabled={loading}
              onClick={handleCaptureSelfie}
              className="btn-gold-minimal w-full py-3 rounded-sm text-xs"
            >
              {loading ? "Analisando..." : "Capturar Selfie e Buscar"}
            </button>
          </div>
        )}

        {!cameraActive && (
          <button
            type="button"
            disabled={loading}
            onClick={startCamera}
            className="btn-gold-minimal w-full py-3 rounded-sm text-xs"
          >
            Abrir Câmera
          </button>
        )}

        <label className="block w-full text-center cursor-pointer border border-[#7A5618] hover:border-[#C9973E] text-[#EAEAEA] text-xs uppercase tracking-[0.15em] py-3 rounded-sm transition">
          Enviar Foto do Aparelho
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={loading}
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>

        {status && (
          <p className="text-xs text-center tracking-[0.12em] text-[#F7DC88]">
            {status}
          </p>
        )}

        {error && (
          <p className="text-xs text-[#F7DC88] bg-[#7A5618]/20 border border-[#C9973E]/40 p-3 rounded-sm">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

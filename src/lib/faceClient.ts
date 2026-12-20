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

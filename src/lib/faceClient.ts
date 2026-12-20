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
  maxDim = 1000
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

export async function extractAllFaceDescriptors(
  source: File | string
): Promise<number[][]> {
  const faceapi = await loadFaceModels();
  const canvas = await fileOrUrlToCanvas(source, 1000);
  const options = new faceapi.SsdMobilenetv1Options({ minConfidence: 0.42 });
  const results = await faceapi
    .detectAllFaces(canvas, options)
    .withFaceLandmarks()
    .withFaceDescriptors();

  return results.map((r) => Array.from(r.descriptor));
}

export async function extractMainFaceDescriptor(
  source: File | HTMLCanvasElement
): Promise<number[] | null> {
  const faceapi = await loadFaceModels();
  const canvas =
    source instanceof HTMLCanvasElement
      ? source
      : await fileOrUrlToCanvas(source, 800);

  const options = new faceapi.SsdMobilenetv1Options({ minConfidence: 0.45 });
  const results = await faceapi
    .detectAllFaces(canvas, options)
    .withFaceLandmarks()
    .withFaceDescriptors();

  if (results.length === 0) return null;

  // Escolhe o maior rosto da selfie
  results.sort(
    (a, b) =>
      b.detection.box.width * b.detection.box.height -
      a.detection.box.width * a.detection.box.height
  );

  return Array.from(results[0].descriptor);
}

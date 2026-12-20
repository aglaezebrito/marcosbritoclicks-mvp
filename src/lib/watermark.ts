import sharp from "sharp";
import { saveOriginalAndPreview } from "./storage";

export async function processAndSavePhoto(
  buffer: Buffer,
  eventId: string,
  photoId: string,
  ext: string,
  mimeType = "image/jpeg"
) {
  const { data: resizedBuffer, info } = await sharp(buffer)
    .rotate()
    .resize({ width: 1200, withoutEnlargement: true })
    .toBuffer({ resolveWithObject: true });

  const w = info.width || 1200;
  const h = info.height || 800;
  const fontSize = Math.max(24, Math.round(w * 0.045));

  const svgWatermark = `
    <svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
      <line x1="0" y1="0" x2="${w}" y2="${h}" stroke="rgba(255,255,255,0.22)" stroke-width="2" />
      <line x1="${w}" y1="0" x2="0" y2="${h}" stroke="rgba(255,255,255,0.22)" stroke-width="2" />
      <g transform="translate(${w / 2}, ${h / 2}) rotate(-28)">
        <text
          x="0"
          y="0"
          text-anchor="middle"
          dominant-baseline="middle"
          font-family="DejaVu Sans, Arial, sans-serif"
          font-size="${fontSize}"
          font-weight="bold"
          fill="rgba(255, 255, 255, 0.42)"
          stroke="rgba(0, 0, 0, 0.35)"
          stroke-width="1.5"
          letter-spacing="3"
        >MARCOS BRITO CLICKS</text>
      </g>
    </svg>
  `;

  const previewBuffer = await sharp(resizedBuffer)
    .composite([{ input: Buffer.from(svgWatermark), top: 0, left: 0 }])
    .jpeg({ quality: 82 })
    .toBuffer();

  const saved = await saveOriginalAndPreview({
    originalBuffer: buffer,
    previewBuffer,
    eventId,
    photoId,
    ext,
    originalMime: mimeType,
  });

  return {
    originalKey: saved.originalKey,
    previewUrl: saved.previewUrl,
    width: w,
    height: h,
  };
}

import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import path from "path";
import fs from "fs/promises";

export function isR2Enabled(): boolean {
  return Boolean(
    process.env.R2_ENDPOINT &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_ORIGINALS_BUCKET &&
      process.env.R2_PREVIEWS_BUCKET &&
      process.env.R2_PUBLIC_URL
  );
}

function getR2Client() {
  return new S3Client({
    region: "auto",
    endpoint: process.env.R2_ENDPOINT!,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });
}

export async function saveOriginalAndPreview({
  originalBuffer,
  previewBuffer,
  eventId,
  photoId,
  ext,
  originalMime,
}: {
  originalBuffer: Buffer;
  previewBuffer: Buffer;
  eventId: string;
  photoId: string;
  ext: string;
  originalMime: string;
}): Promise<{ originalKey: string; previewUrl: string }> {
  const safeExt = ext.replace(/[^a-z0-9]/gi, "").toLowerCase() || "jpg";

  if (isR2Enabled()) {
    const s3 = getR2Client();
    const origKey = `originals/${eventId}/${photoId}.${safeExt}`;
    const prevKey = `previews/${eventId}/${photoId}.jpg`;

    await Promise.all([
      s3.send(
        new PutObjectCommand({
          Bucket: process.env.R2_ORIGINALS_BUCKET!,
          Key: origKey,
          Body: originalBuffer,
          ContentType: originalMime || "image/jpeg",
        })
      ),
      s3.send(
        new PutObjectCommand({
          Bucket: process.env.R2_PREVIEWS_BUCKET!,
          Key: prevKey,
          Body: previewBuffer,
          ContentType: "image/jpeg",
          CacheControl: "public, max-age=31536000, immutable",
        })
      ),
    ]);

    const baseUrl = process.env.R2_PUBLIC_URL!.replace(/\/$/, "");
    return {
      originalKey: origKey,
      previewUrl: `${baseUrl}/${prevKey}`,
    };
  }

  // Fallback local (Codespaces / dev)
  const originalsDir = path.join(process.cwd(), "storage", "originals", eventId);
  const previewsDir = path.join(
    process.cwd(),
    "public",
    "uploads",
    "previews",
    eventId
  );
  await fs.mkdir(originalsDir, { recursive: true });
  await fs.mkdir(previewsDir, { recursive: true });

  const originalKey = path.join(
    "storage",
    "originals",
    eventId,
    `${photoId}.${safeExt}`
  );
  const previewRel = `/uploads/previews/${eventId}/${photoId}.jpg`;

  await Promise.all([
    fs.writeFile(path.join(process.cwd(), originalKey), originalBuffer),
    fs.writeFile(path.join(process.cwd(), "public", previewRel), previewBuffer),
  ]);

  return { originalKey, previewUrl: previewRel };
}

export async function deleteStoredPhoto(
  originalKey: string,
  previewUrl: string
) {
  if (isR2Enabled() && !originalKey.startsWith("storage")) {
    const s3 = getR2Client();
    const baseUrl = process.env.R2_PUBLIC_URL!.replace(/\/$/, "");
    const prevKey = previewUrl.startsWith(baseUrl)
      ? previewUrl.slice(baseUrl.length + 1)
      : "";

    await Promise.all([
      s3
        .send(
          new DeleteObjectCommand({
            Bucket: process.env.R2_ORIGINALS_BUCKET!,
            Key: originalKey,
          })
        )
        .catch(() => {}),
      prevKey
        ? s3
            .send(
              new DeleteObjectCommand({
                Bucket: process.env.R2_PREVIEWS_BUCKET!,
                Key: prevKey,
              })
            )
            .catch(() => {})
        : Promise.resolve(),
    ]);
    return;
  }

  await fs.unlink(path.join(process.cwd(), originalKey)).catch(() => {});
  if (previewUrl.startsWith("/uploads/")) {
    await fs
      .unlink(path.join(process.cwd(), "public", previewUrl))
      .catch(() => {});
  }
}

export async function getOriginalDownload(
  originalKey: string,
  downloadFilename: string
): Promise<
  | { type: "redirect"; url: string }
  | { type: "buffer"; buffer: Buffer; ext: string }
> {
  if (isR2Enabled() && !originalKey.startsWith("storage")) {
    const s3 = getR2Client();
    const signedUrl = await getSignedUrl(
      s3,
      new GetObjectCommand({
        Bucket: process.env.R2_ORIGINALS_BUCKET!,
        Key: originalKey,
        ResponseContentDisposition: `attachment; filename="${downloadFilename}"`,
      }),
      { expiresIn: 300 }
    );
    return { type: "redirect", url: signedUrl };
  }

  const filePath = path.join(process.cwd(), originalKey);
  const buffer = await fs.readFile(filePath);
  const ext = path.extname(originalKey).replace(".", "").toLowerCase() || "jpg";
  return { type: "buffer", buffer, ext };
}

#!/usr/bin/env bash
set -e

echo "1/3 Gerando marca d'água vetorial (independente de fontes no servidor)..."
mkdir -p /tmp/fontgen
npm install --prefix /tmp/fontgen --no-save opentype.js @fontsource/montserrat

node -e '
const fs = require("fs");
const opentype = require("/tmp/fontgen/node_modules/opentype.js");

const candidates = [
  "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
  "/tmp/fontgen/node_modules/@fontsource/montserrat/files/montserrat-latin-700-normal.woff"
];

let fontPath = candidates.find((p) => fs.existsSync(p));
if (!fontPath) throw new Error("Nenhuma fonte encontrada para gerar o vetor");

const font = opentype.loadSync(fontPath);
const textPath = font.getPath("MARCOS BRITO CLICKS", 0, 0, 72);
const box = textPath.getBoundingBox();
const pw = Number((box.x2 - box.x1).toFixed(2));
const ph = Number((box.y2 - box.y1).toFixed(2));
const cx = Number((box.x1 + pw / 2).toFixed(2));
const cy = Number((box.y1 + ph / 2).toFixed(2));
const d = textPath.toPathData(2);

const code = `import sharp from "sharp";
import { saveOriginalAndPreview } from "./storage";

const WATERMARK_PATH = ${JSON.stringify(d)};
const PATH_WIDTH = ${pw};
const PATH_CX = ${cx};
const PATH_CY = ${cy};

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
  const scale = Number(((w * 0.65) / PATH_WIDTH).toFixed(4));

  const svgWatermark = \`
    <svg width="\${w}" height="\${h}" xmlns="http://www.w3.org/2000/svg">
      <line x1="0" y1="0" x2="\${w}" y2="\${h}" stroke="rgba(255,255,255,0.22)" stroke-width="2" />
      <line x1="\${w}" y1="0" x2="0" y2="\${h}" stroke="rgba(255,255,255,0.22)" stroke-width="2" />
      <g transform="translate(\${w / 2}, \${h / 2}) rotate(-28) scale(\${scale}) translate(\${-PATH_CX}, \${-PATH_CY})">
        <path
          d="\${WATERMARK_PATH}"
          fill="rgba(255, 255, 255, 0.45)"
          stroke="rgba(0, 0, 0, 0.35)"
          stroke-width="2"
        />
      </g>
    </svg>
  \`;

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
`;

fs.writeFileSync("src/lib/watermark.ts", code);
console.log("Marca d agua vetorial gerada com sucesso usando:", fontPath);
'

rm -rf /tmp/fontgen

echo "2/3 Liberando exclusão segura de fotos e eventos vinculados a pedidos antigos..."
cat << 'INNER' > "src/app/api/photos/[photoId]/route.ts"
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { deleteStoredPhoto } from "@/lib/storage";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ photoId: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { photoId } = await context.params;
  const photo = await prisma.photo.findUnique({ where: { id: photoId } });

  if (!photo) {
    return NextResponse.json({ error: "Foto não encontrada." }, { status: 404 });
  }

  if (photo.photographerId !== session.userId && session.role !== "ADMIN") {
    return NextResponse.json({ error: "Sem permissão." }, { status: 403 });
  }

  await prisma.orderItem.deleteMany({ where: { photoId } });
  await deleteStoredPhoto(photo.originalKey, photo.previewUrl);
  await prisma.photo.delete({ where: { id: photoId } });

  return NextResponse.json({ ok: true });
}
INNER

cat << 'INNER' > "src/app/api/events/[id]/route.ts"
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { deleteStoredPhoto } from "@/lib/storage";

const updateSchema = z.object({
  title: z.string().min(3).optional(),
  description: z.string().optional(),
  category: z.string().min(2).optional(),
  city: z.string().min(2).optional(),
  state: z.string().length(2).optional(),
  eventDate: z.string().optional(),
  defaultPriceReais: z.number().min(1).optional(),
  bundleMinQty: z.number().int().min(2).max(50).optional(),
  bundleDiscountPct: z.number().int().min(0).max(80).optional(),
  isPublished: z.boolean().optional(),
  coverUrl: z.string().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.event.findUnique({ where: { id } });

  if (!existing) {
    return NextResponse.json({ error: "Evento não encontrado." }, { status: 404 });
  }

  if (existing.photographerId !== session.userId && session.role !== "ADMIN") {
    return NextResponse.json({ error: "Sem permissão." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.event.update({
      where: { id },
      data: {
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.description !== undefined ? { description: d.description } : {}),
        ...(d.category !== undefined ? { category: d.category } : {}),
        ...(d.city !== undefined ? { city: d.city } : {}),
        ...(d.state !== undefined ? { state: d.state.toUpperCase() } : {}),
        ...(d.eventDate !== undefined ? { eventDate: new Date(d.eventDate) } : {}),
        ...(d.defaultPriceReais !== undefined
          ? { defaultPrice: Math.round(d.defaultPriceReais * 100) }
          : {}),
        ...(d.bundleMinQty !== undefined ? { bundleMinQty: d.bundleMinQty } : {}),
        ...(d.bundleDiscountPct !== undefined
          ? { bundleDiscountPct: d.bundleDiscountPct }
          : {}),
        ...(d.isPublished !== undefined ? { isPublished: d.isPublished } : {}),
        ...(d.coverUrl !== undefined ? { coverUrl: d.coverUrl } : {}),
      },
    });

    return NextResponse.json({ event: updated });
  } catch {
    return NextResponse.json(
      { error: "Erro ao atualizar evento." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { id } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id },
    include: { photos: { select: { id: true, originalKey: true, previewUrl: true } } },
  });

  if (!event) {
    return NextResponse.json({ error: "Evento não encontrado." }, { status: 404 });
  }

  if (event.photographerId !== session.userId && session.role !== "ADMIN") {
    return NextResponse.json({ error: "Sem permissão." }, { status: 403 });
  }

  const photoIds = event.photos.map((p) => p.id);
  if (photoIds.length > 0) {
    await prisma.orderItem.deleteMany({
      where: { photoId: { in: photoIds } },
    });
  }

  await Promise.all(
    event.photos.map((p) => deleteStoredPhoto(p.originalKey, p.previewUrl))
  );

  await prisma.event.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
INNER

echo "3/3 Concluindo..."
rm -f fix_vercel.sh
echo "✅ Correção aplicada! Agora faça git push para atualizar a Vercel."
EOF
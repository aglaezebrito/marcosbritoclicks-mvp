import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { processAndSavePhoto } from "@/lib/watermark";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || (session.role !== "PHOTOGRAPHER" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 403 });
  }

  const { id: eventId } = await context.params;
  const event = await prisma.event.findUnique({ where: { id: eventId } });

  if (!event) {
    return NextResponse.json({ error: "Evento não encontrado." }, { status: 404 });
  }

  if (event.photographerId !== session.userId && session.role !== "ADMIN") {
    return NextResponse.json({ error: "Sem permissão neste evento." }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "Nenhum arquivo enviado." }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Envie apenas imagens." }, { status: 400 });
    }

    if (file.size > 25 * 1024 * 1024) {
      return NextResponse.json({ error: "Imagem maior que 25 MB." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const photoId = crypto.randomUUID();
    const ext = file.name.split(".").pop() || "jpg";

    const processed = await processAndSavePhoto(
      buffer,
      event.id,
      photoId,
      ext,
      file.type
    );

    const photo = await prisma.photo.create({
      data: {
        id: photoId,
        eventId: event.id,
        photographerId: session.userId,
        originalKey: processed.originalKey,
        previewUrl: processed.previewUrl,
        priceCents: event.defaultPrice,
        width: processed.width,
        height: processed.height,
        bibNumbers: [],
      },
    });

    return NextResponse.json({ photo }, { status: 201 });
  } catch (err) {
    console.error("Erro no upload:", err);
    return NextResponse.json(
      { error: "Erro ao processar a foto." },
      { status: 500 }
    );
  }
}

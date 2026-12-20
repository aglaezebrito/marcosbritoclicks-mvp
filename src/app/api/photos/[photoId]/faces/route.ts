import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const facesSchema = z.object({
  descriptors: z.array(z.array(z.number()).length(128)),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ photoId: string }> }
) {
  const session = await getSession();
  if (!session || (session.role !== "PHOTOGRAPHER" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 403 });
  }

  const { photoId } = await context.params;
  const photo = await prisma.photo.findUnique({ where: { id: photoId } });

  if (!photo) {
    return NextResponse.json({ error: "Foto não encontrada." }, { status: 404 });
  }

  if (photo.photographerId !== session.userId && session.role !== "ADMIN") {
    return NextResponse.json({ error: "Sem permissão." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = facesSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Descritores inválidos." }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.faceEmbedding.deleteMany({ where: { photoId } }),
      ...(parsed.data.descriptors.length > 0
        ? [
            prisma.faceEmbedding.createMany({
              data: parsed.data.descriptors.map((descriptor) => ({
                photoId,
                eventId: photo.eventId,
                descriptor,
              })),
            }),
          ]
        : []),
      prisma.photo.update({
        where: { id: photoId },
        data: { facesIndexed: true },
      }),
    ]);

    return NextResponse.json({
      ok: true,
      facesCount: parsed.data.descriptors.length,
    });
  } catch {
    return NextResponse.json(
      { error: "Erro ao salvar rostos indexados." },
      { status: 500 }
    );
  }
}

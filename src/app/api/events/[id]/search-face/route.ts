import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const searchSchema = z.object({
  descriptor: z.array(z.number()).length(128),
});

function euclideanDistance(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const diff = a[i] - b[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: slug } = await context.params;
    const body = await req.json();
    const parsed = searchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Vetor facial inválido." },
        { status: 400 }
      );
    }

    const event = await prisma.event.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!event) {
      return NextResponse.json(
        { error: "Evento não encontrado." },
        { status: 404 }
      );
    }

    const embeddings = await prisma.faceEmbedding.findMany({
      where: { eventId: event.id },
      select: { photoId: true, descriptor: true },
    });

    const THRESHOLD = 0.52;
    const bestByPhoto = new Map<string, number>();

    for (const emb of embeddings) {
      if (emb.descriptor.length !== 128) continue;
      const dist = euclideanDistance(parsed.data.descriptor, emb.descriptor);
      if (dist <= THRESHOLD) {
        const current = bestByPhoto.get(emb.photoId);
        if (current === undefined || dist < current) {
          bestByPhoto.set(emb.photoId, dist);
        }
      }
    }

    const matches = Array.from(bestByPhoto.entries())
      .map(([photoId, distance]) => ({ photoId, distance }))
      .sort((a, b) => a.distance - b.distance);

    return NextResponse.json({
      matches,
      indexedFacesCount: embeddings.length,
    });
  } catch {
    return NextResponse.json(
      { error: "Erro ao buscar rosto." },
      { status: 500 }
    );
  }
}

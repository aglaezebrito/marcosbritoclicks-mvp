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

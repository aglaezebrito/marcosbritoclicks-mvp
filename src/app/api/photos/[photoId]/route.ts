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

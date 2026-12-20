import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  context: { params: Promise<{ photoId: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Faça login para baixar." }, { status: 401 });
  }

  const { photoId } = await context.params;
  const photo = await prisma.photo.findUnique({ where: { id: photoId } });

  if (!photo) {
    return NextResponse.json({ error: "Foto não encontrada." }, { status: 404 });
  }

  const isOwnerOrAdmin =
    photo.photographerId === session.userId || session.role === "ADMIN";

  if (!isOwnerOrAdmin) {
    const paidItem = await prisma.orderItem.findFirst({
      where: {
        photoId,
        order: {
          customerId: session.userId,
          status: "PAID",
        },
      },
    });

    if (!paidItem) {
      return NextResponse.json(
        { error: "Você precisa comprar esta foto para baixar a original." },
        { status: 403 }
      );
    }
  }

  try {
    const filePath = path.join(process.cwd(), photo.originalKey);
    const fileBuffer = await fs.readFile(filePath);
    const ext = path.extname(photo.originalKey).replace(".", "").toLowerCase() || "jpg";

    const mimeMap: Record<string, string> = {
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      webp: "image/webp",
    };

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type": mimeMap[ext] || "image/jpeg",
        "Content-Disposition": `attachment; filename="marcosbritoclicks-${photo.id.slice(0, 8)}.${ext}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Arquivo original não encontrado no servidor." },
      { status: 404 }
    );
  }
}

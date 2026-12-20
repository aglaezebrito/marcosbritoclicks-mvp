import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const createOrderSchema = z.object({
  photoIds: z.array(z.string().uuid()).min(1, "Selecione pelo menos 1 foto"),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Faça login para finalizar a compra." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const uniqueIds = Array.from(new Set(parsed.data.photoIds));
    const photos = await prisma.photo.findMany({
      where: { id: { in: uniqueIds } },
      select: { id: true, priceCents: true },
    });

    if (photos.length === 0) {
      return NextResponse.json(
        { error: "Nenhuma foto válida encontrada." },
        { status: 404 }
      );
    }

    const totalCents = photos.reduce((acc, p) => acc + p.priceCents, 0);

    const order = await prisma.order.create({
      data: {
        customerId: session.userId,
        totalCents,
        status: "PENDING",
        paymentGateway: "sandbox_pix",
        items: {
          create: photos.map((p) => ({
            photoId: p.id,
            priceCents: p.priceCents,
          })),
        },
      },
    });

    return NextResponse.json({ orderId: order.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro ao criar pedido." },
      { status: 500 }
    );
  }
}

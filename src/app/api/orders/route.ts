import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { calculateCartPricing } from "@/lib/pricing";
import {
  createMercadoPagoPix,
  isMercadoPagoEnabled,
} from "@/lib/mercadopago";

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
      select: {
        id: true,
        priceCents: true,
        eventId: true,
        event: {
          select: { bundleMinQty: true, bundleDiscountPct: true },
        },
      },
    });

    if (photos.length === 0) {
      return NextResponse.json(
        { error: "Nenhuma foto válida encontrada." },
        { status: 404 }
      );
    }

    const pricing = calculateCartPricing(
      photos.map((p) => ({
        priceCents: p.priceCents,
        eventId: p.eventId,
        bundleMinQty: p.event.bundleMinQty,
        bundleDiscountPct: p.event.bundleDiscountPct,
      }))
    );

    const order = await prisma.order.create({
      data: {
        customerId: session.userId,
        totalCents: pricing.totalCents,
        discountCents: pricing.discountCents,
        status: "PENDING",
        paymentGateway: isMercadoPagoEnabled() ? "mercadopago" : "sandbox_pix",
        items: {
          create: photos.map((p) => ({
            photoId: p.id,
            priceCents: p.priceCents,
          })),
        },
      },
    });

    if (isMercadoPagoEnabled()) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL;
      const pix = await createMercadoPagoPix({
        orderId: order.id,
        amountCents: order.totalCents,
        description: `Marcos Brito Clicks - Pedido #${order.id.slice(0, 8)}`,
        payerEmail: session.email,
        payerName: session.name,
        notificationUrl: appUrl
          ? `${appUrl.replace(/\/$/, "")}/api/webhooks/mercadopago`
          : undefined,
      });

      await prisma.order.update({
        where: { id: order.id },
        data: {
          externalPayId: pix.externalPayId,
          pixCopyPaste: pix.qrCode,
          pixQrCodeBase64: pix.qrCodeBase64,
        },
      });
    }

    return NextResponse.json({ orderId: order.id }, { status: 201 });
  } catch (err) {
    console.error("Erro ao criar pedido:", err);
    return NextResponse.json(
      { error: "Erro ao criar pedido." },
      { status: 500 }
    );
  }
}

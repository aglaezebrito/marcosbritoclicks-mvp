import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { fetchMercadoPagoPayment } from "@/lib/mercadopago";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { id } = await context.params;
  const order = await prisma.order.findUnique({ where: { id } });

  if (!order) {
    return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
  }

  if (order.customerId !== session.userId && session.role !== "ADMIN") {
    return NextResponse.json({ error: "Sem permissão." }, { status: 403 });
  }

  if (order.status === "PAID") {
    return NextResponse.json({ paid: true });
  }

  if (!order.externalPayId) {
    return NextResponse.json({ paid: false });
  }

  const mp = await fetchMercadoPagoPayment(order.externalPayId);
  if (mp && mp.status === "approved") {
    await prisma.order.update({
      where: { id: order.id },
      data: { status: "PAID" },
    });
    return NextResponse.json({ paid: true });
  }

  return NextResponse.json({ paid: false });
}

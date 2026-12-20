import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { fetchMercadoPagoPayment } from "@/lib/mercadopago";

export async function POST(req: Request) {
  try {
    const url = new URL(req.url);
    const body = await req.json().catch(() => ({}));

    const topic = url.searchParams.get("type") || body.type || body.topic;
    const paymentId =
      url.searchParams.get("data.id") ||
      url.searchParams.get("id") ||
      body?.data?.id;

    if (topic === "payment" && paymentId) {
      const mp = await fetchMercadoPagoPayment(String(paymentId));
      if (mp && mp.status === "approved" && mp.external_reference) {
        const order = await prisma.order.findUnique({
          where: { id: mp.external_reference },
        });
        if (order && order.status !== "PAID") {
          const paidCents = Math.round((mp.transaction_amount || 0) * 100);
          if (paidCents >= order.totalCents) {
            await prisma.order.update({
              where: { id: order.id },
              data: { status: "PAID" },
            });
          }
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ received: true });
  }
}

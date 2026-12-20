export function isMercadoPagoEnabled(): boolean {
  return Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN);
}

export type PixPaymentResult = {
  externalPayId: string;
  qrCode: string;
  qrCodeBase64: string;
};

export async function createMercadoPagoPix({
  orderId,
  amountCents,
  description,
  payerEmail,
  payerName,
  notificationUrl,
}: {
  orderId: string;
  amountCents: number;
  description: string;
  payerEmail: string;
  payerName: string;
  notificationUrl?: string;
}): Promise<PixPaymentResult> {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) {
    throw new Error("MERCADOPAGO_ACCESS_TOKEN não configurado");
  }

  const body: Record<string, unknown> = {
    transaction_amount: Number((amountCents / 100).toFixed(2)),
    description,
    payment_method_id: "pix",
    external_reference: orderId,
    payer: {
      email: payerEmail,
      first_name: payerName.split(" ")[0] || "Cliente",
    },
  };

  if (notificationUrl && notificationUrl.startsWith("https://")) {
    body.notification_url = notificationUrl;
  }

  const res = await fetch("https://api.mercadopago.com/v1/payments", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": orderId,
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Erro ao criar Pix no Mercado Pago");
  }

  const tx = data.point_of_interaction?.transaction_data;
  return {
    externalPayId: String(data.id),
    qrCode: String(tx?.qr_code || ""),
    qrCodeBase64: String(tx?.qr_code_base64 || ""),
  };
}

export async function fetchMercadoPagoPayment(paymentId: string) {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) return null;

  const res = await fetch(
    `https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (!res.ok) return null;
  return res.json() as Promise<{
    id: number;
    status: string;
    external_reference?: string;
    transaction_amount?: number;
  }>;
}

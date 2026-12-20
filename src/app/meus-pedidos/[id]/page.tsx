import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ConfirmSandboxButton } from "@/components/ConfirmSandboxButton";
import { CheckPaymentButton } from "@/components/CheckPaymentButton";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          photo: {
            include: { event: { select: { title: true, slug: true } } },
          },
        },
      },
    },
  });

  if (!order) notFound();
  if (order.customerId !== session.userId && session.role !== "ADMIN") {
    redirect("/meus-pedidos");
  }

  const isRealPix = Boolean(order.pixCopyPaste);

  return (
    <main className="min-h-screen bg-zinc-50 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Link
              href="/meus-pedidos"
              className="text-sm text-orange-600 hover:underline font-medium"
            >
              ← Voltar para Meus Pedidos
            </Link>
            <h1 className="text-2xl font-bold text-zinc-900 mt-1">
              Pedido #{order.id.slice(0, 8)}
            </h1>
          </div>
          <span
            className={`text-xs font-bold px-3 py-1.5 rounded-full ${
              order.status === "PAID"
                ? "bg-green-100 text-green-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {order.status === "PAID" ? "✓ Pagamento Aprovado" : "Aguardando Pagamento"}
          </span>
        </div>

        {order.status !== "PAID" ? (
          <div className="bg-white p-6 rounded-2xl border border-zinc-200 space-y-4">
            <h2 className="text-lg font-bold text-zinc-900">
              Pague via Pix para liberar suas fotos
            </h2>
            <p className="text-sm text-zinc-600">
              Valor total:{" "}
              <strong className="text-zinc-900">
                R$ {(order.totalCents / 100).toFixed(2).replace(".", ",")}
              </strong>
              {order.discountCents > 0 && (
                <span className="text-green-600 ml-2">
                  (economia de R${" "}
                  {(order.discountCents / 100).toFixed(2).replace(".", ",")})
                </span>
              )}
            </p>

            {isRealPix ? (
              <div className="space-y-4">
                {order.pixQrCodeBase64 && (
                  <div className="flex justify-center">
                    <img
                      src={`data:image/png;base64,${order.pixQrCodeBase64}`}
                      alt="QR Code Pix"
                      className="w-52 h-52 border border-zinc-200 rounded-xl p-2 bg-white"
                    />
                  </div>
                )}
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-zinc-500">
                    Pix Copia e Cola:
                  </p>
                  <div className="bg-zinc-100 p-3 rounded-xl text-xs font-mono text-zinc-700 break-all select-all">
                    {order.pixCopyPaste}
                  </div>
                </div>
                <CheckPaymentButton orderId={order.id} />
              </div>
            ) : (
              <>
                <div className="bg-zinc-100 p-4 rounded-xl text-xs font-mono text-zinc-600 break-all">
                  00020126580014BR.GOV.BCB.PIX0136marcosbritoclicks-sandbox-{order.id.slice(0, 12)}5204000053039865802BR
                </div>
                <ConfirmSandboxButton orderId={order.id} />
              </>
            )}
          </div>
        ) : (
          <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-2xl text-sm font-medium">
            Pagamento confirmado! Clique abaixo em cada foto para baixar o arquivo
            original em alta resolução e sem marca d&apos;água.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-zinc-200 overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-zinc-100 overflow-hidden">
                <img
                  src={item.photo.previewUrl}
                  alt="Foto do pedido"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-zinc-500 truncate">
                    {item.photo.event.title}
                  </p>
                  <p className="text-sm font-bold text-zinc-900">
                    R$ {(item.priceCents / 100).toFixed(2).replace(".", ",")}
                  </p>
                </div>

                {order.status === "PAID" ? (
                  <a
                    href={`/api/download/${item.photoId}`}
                    className="block text-center bg-green-600 hover:bg-green-700 text-white text-xs font-bold py-2.5 rounded-lg transition"
                  >
                    ⬇ Baixar Original (Alta Res.)
                  </a>
                ) : (
                  <span className="block text-center bg-zinc-100 text-zinc-400 text-xs font-semibold py-2 rounded-lg">
                    Bloqueada até pagamento
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

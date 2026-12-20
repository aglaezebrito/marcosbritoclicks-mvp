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
    <main className="min-h-screen bg-[#09090B] py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Link
              href="/meus-pedidos"
              className="text-sm text-[#E6C97A] hover:underline font-medium"
            >
              ← Voltar para Meus Pedidos
            </Link>
            <h1
              style={{ fontFamily: "var(--font-cormorant), serif" }}
              className="text-3xl font-semibold text-zinc-100 mt-1"
            >
              Pedido #{order.id.slice(0, 8)}
            </h1>
          </div>
          <span
            className={`text-xs font-bold px-3 py-1.5 rounded-full ${
              order.status === "PAID"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
            }`}
          >
            {order.status === "PAID" ? "✓ Pagamento Aprovado" : "Aguardando Pagamento"}
          </span>
        </div>

        {order.status !== "PAID" ? (
          <div className="bg-[#121216] p-6 rounded-2xl border border-[#D4AF37]/30 space-y-4">
            <h2 className="text-lg font-bold text-[#E6C97A]">
              Pague via Pix para liberar suas fotos
            </h2>
            <p className="text-sm text-zinc-300">
              Valor total:{" "}
              <strong className="text-zinc-100">
                R$ {(order.totalCents / 100).toFixed(2).replace(".", ",")}
              </strong>
              {order.discountCents > 0 && (
                <span className="text-emerald-400 ml-2">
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
                      className="w-52 h-52 rounded-xl p-3 bg-white"
                    />
                  </div>
                )}
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-zinc-400">
                    Pix Copia e Cola:
                  </p>
                  <div className="bg-[#18181D] border border-zinc-800 p-3 rounded-xl text-xs font-mono text-zinc-300 break-all select-all">
                    {order.pixCopyPaste}
                  </div>
                </div>
                <CheckPaymentButton orderId={order.id} />
              </div>
            ) : (
              <>
                <div className="bg-[#18181D] border border-zinc-800 p-4 rounded-xl text-xs font-mono text-zinc-400 break-all">
                  00020126580014BR.GOV.BCB.PIX0136marcosbritoclicks-sandbox-{order.id.slice(0, 12)}5204000053039865802BR
                </div>
                <ConfirmSandboxButton orderId={order.id} />
              </>
            )}
          </div>
        ) : (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-4 rounded-2xl text-sm font-medium">
            Pagamento confirmado! Clique abaixo em cada foto para baixar o arquivo
            original em alta resolução e sem marca d&apos;água.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="bg-[#121216] rounded-xl border border-zinc-800 overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#18181D] overflow-hidden">
                <img
                  src={item.photo.previewUrl}
                  alt="Foto do pedido"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-zinc-400 truncate">
                    {item.photo.event.title}
                  </p>
                  <p className="text-sm font-bold text-[#E6C97A]">
                    R$ {(item.priceCents / 100).toFixed(2).replace(".", ",")}
                  </p>
                </div>

                {order.status === "PAID" ? (
                  <a
                    href={`/api/download/${item.photoId}`}
                    className="block text-center bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2.5 rounded-lg transition"
                  >
                    ⬇ Baixar Original (Alta Res.)
                  </a>
                ) : (
                  <span className="block text-center bg-[#18181D] text-zinc-500 text-xs font-semibold py-2 rounded-lg">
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

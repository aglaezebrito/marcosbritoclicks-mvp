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
    <main className="min-h-screen bg-[#050505] py-14 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="space-y-2">
            <Link
              href="/meus-pedidos"
              className="text-[11px] uppercase tracking-[0.18em] text-[#C9973E] hover:text-[#F7DC88]"
            >
              &larr; Meus Pedidos
            </Link>
            <h1 className="heading-cinzel text-gold-metallic text-2xl sm:text-3xl font-semibold">
              Pedido #{order.id.slice(0, 8)}
            </h1>
          </div>
          <span
            className={`text-[10px] uppercase tracking-[0.16em] px-4 py-1.5 rounded-sm border ${
              order.status === "PAID"
                ? "border-[#F7DC88] text-[#F7DC88] bg-[#C9973E]/15"
                : "border-[#7A5618] text-[#EAEAEA]/70"
            }`}
          >
            {order.status === "PAID" ? "Pagamento Aprovado" : "Aguardando Pix"}
          </span>
        </div>

        <div className="divider-gold" />

        {order.status !== "PAID" ? (
          <div className="bg-[#0B0B0D] p-7 rounded-sm border border-[#C9973E]/40 space-y-5">
            <h2 className="heading-cinzel text-sm text-[#F7DC88]">
              Pagamento via Pix
            </h2>
            <p className="text-xs tracking-[0.12em] text-[#EAEAEA]/80">
              Valor total:{" "}
              <strong className="text-[#F7DC88] font-normal">
                R$ {(order.totalCents / 100).toFixed(2).replace(".", ",")}
              </strong>
              {order.discountCents > 0 && (
                <span className="text-[#C9973E] ml-2">
                  (desconto aplicado: R${" "}
                  {(order.discountCents / 100).toFixed(2).replace(".", ",")})
                </span>
              )}
            </p>

            {isRealPix ? (
              <div className="space-y-5">
                {order.pixQrCodeBase64 && (
                  <div className="flex justify-center">
                    <img
                      src={`data:image/png;base64,${order.pixQrCodeBase64}`}
                      alt="QR Code Pix"
                      className="w-52 h-52 rounded-sm p-3 bg-white border border-[#C9973E]"
                    />
                  </div>
                )}
                <div className="space-y-1.5">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#EAEAEA]/60">
                    Pix Copia e Cola
                  </p>
                  <div className="bg-[#050505] border border-[#C9973E]/30 p-3.5 rounded-sm text-xs font-mono text-[#EAEAEA]/80 break-all select-all">
                    {order.pixCopyPaste}
                  </div>
                </div>
                <CheckPaymentButton orderId={order.id} />
              </div>
            ) : (
              <>
                <div className="bg-[#050505] border border-[#C9973E]/30 p-4 rounded-sm text-xs font-mono text-[#EAEAEA]/65 break-all">
                  00020126580014BR.GOV.BCB.PIX0136marcosbritoclicks-sandbox-{order.id.slice(0, 12)}5204000053039865802BR
                </div>
                <ConfirmSandboxButton orderId={order.id} />
              </>
            )}
          </div>
        ) : (
          <div className="bg-[#0B0B0D] border border-[#F7DC88]/50 text-[#F7DC88] p-5 rounded-sm text-xs tracking-[0.12em] uppercase">
            Pagamento confirmado. Faça o download de cada fotografia em alta
            resolução e sem marca d&apos;água abaixo.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="bg-[#0B0B0D] rounded-sm border border-[#C9973E]/25 overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#050505] overflow-hidden">
                <img
                  src={item.photo.previewUrl}
                  alt="Foto do pedido"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#EAEAEA]/60 truncate">
                    {item.photo.event.title}
                  </p>
                  <p className="text-xs text-[#F7DC88]">
                    R$ {(item.priceCents / 100).toFixed(2).replace(".", ",")}
                  </p>
                </div>

                {order.status === "PAID" ? (
                  <a
                    href={`/api/download/${item.photoId}`}
                    className="block text-center btn-gold-minimal text-[10px] py-2.5 rounded-sm"
                  >
                    Baixar Original (Alta Res.)
                  </a>
                ) : (
                  <span className="block text-center border border-[#7A5618]/50 text-[#EAEAEA]/40 text-[10px] uppercase tracking-[0.14em] py-2.5 rounded-sm">
                    Aguardando Pagamento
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

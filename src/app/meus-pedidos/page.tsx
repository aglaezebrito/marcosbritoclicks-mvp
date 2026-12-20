import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function MyOrdersPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const orders = await prisma.order.findMany({
    where: { customerId: session.userId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { items: true } } },
  });

  return (
    <main className="min-h-screen bg-[#050505] py-14 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="space-y-4">
          <h1 className="heading-cinzel text-gold-metallic text-2xl sm:text-3xl font-semibold">
            Meus Pedidos
          </h1>
          <div className="divider-gold" />
        </div>

        {orders.length === 0 ? (
          <div className="bg-[#0B0B0D] p-14 rounded-sm border border-[#C9973E]/25 text-center space-y-6">
            <p className="text-xs uppercase tracking-[0.16em] text-[#EAEAEA]/60">
              Você ainda não realizou nenhum pedido.
            </p>
            <Link
              href="/"
              className="inline-block btn-gold-minimal px-8 py-3 rounded-sm text-xs"
            >
              Ver Galerias
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/meus-pedidos/${order.id}`}
                className="bg-[#0B0B0D] p-6 rounded-sm border border-[#C9973E]/25 hover:border-[#F7DC88] transition flex items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="font-cinzel text-sm tracking-[0.18em] text-[#EAEAEA]">
                    Pedido #{order.id.slice(0, 8)}
                  </p>
                  <p className="text-xs text-[#EAEAEA]/55 tracking-[0.1em]">
                    {order._count.items} foto(s) &bull;{" "}
                    {new Date(order.createdAt).toLocaleString("pt-BR")}
                  </p>
                </div>
                <div className="text-right space-y-2">
                  <span
                    className={`inline-block text-[10px] uppercase tracking-[0.16em] px-3 py-1 rounded-sm border ${
                      order.status === "PAID"
                        ? "border-[#F7DC88] text-[#F7DC88] bg-[#C9973E]/15"
                        : "border-[#7A5618] text-[#EAEAEA]/70"
                    }`}
                  >
                    {order.status === "PAID" ? "Liberado" : "Aguardando Pix"}
                  </span>
                  <p className="text-sm text-[#F7DC88]">
                    R$ {(order.totalCents / 100).toFixed(2).replace(".", ",")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

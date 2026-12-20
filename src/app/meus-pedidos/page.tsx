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
    <main className="min-h-screen bg-[#09090B] py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1
          style={{ fontFamily: "var(--font-cormorant), serif" }}
          className="text-3xl font-semibold text-zinc-100"
        >
          Meus Pedidos
        </h1>

        {orders.length === 0 ? (
          <div className="bg-[#121216] p-10 rounded-2xl border border-zinc-800 text-center space-y-4">
            <p className="text-zinc-400">Você ainda não realizou nenhum pedido.</p>
            <Link
              href="/"
              className="inline-block bg-gradient-to-r from-[#C59B38] to-[#DFBD69] text-zinc-950 font-bold px-5 py-2.5 rounded-xl"
            >
              Ver Eventos
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/meus-pedidos/${order.id}`}
                className="bg-[#121216] p-5 rounded-2xl border border-zinc-800 hover:border-[#D4AF37]/60 transition flex items-center justify-between"
              >
                <div>
                  <p className="font-bold text-zinc-100">
                    Pedido #{order.id.slice(0, 8)}
                  </p>
                  <p className="text-sm text-zinc-400">
                    {order._count.items} foto(s) •{" "}
                    {new Date(order.createdAt).toLocaleString("pt-BR")}
                  </p>
                </div>
                <div className="text-right space-y-1">
                  <span
                    className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full ${
                      order.status === "PAID"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                    }`}
                  >
                    {order.status === "PAID" ? "Pago • Liberado" : "Aguardando Pix"}
                  </span>
                  <p className="font-bold text-[#E6C97A]">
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

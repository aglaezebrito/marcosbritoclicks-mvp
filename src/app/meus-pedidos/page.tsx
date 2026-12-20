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
    <main className="min-h-screen bg-zinc-50 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-zinc-900">Meus Pedidos</h1>

        {orders.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl border border-zinc-200 text-center space-y-4">
            <p className="text-zinc-500">Você ainda não realizou nenhum pedido.</p>
            <Link
              href="/"
              className="inline-block bg-orange-500 text-white font-semibold px-5 py-2.5 rounded-xl"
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
                className="block bg-white p-5 rounded-2xl border border-zinc-200 hover:border-orange-400 transition flex items-center justify-between"
              >
                <div>
                  <p className="font-bold text-zinc-900">
                    Pedido #{order.id.slice(0, 8)}
                  </p>
                  <p className="text-sm text-zinc-500">
                    {order._count.items} foto(s) •{" "}
                    {new Date(order.createdAt).toLocaleString("pt-BR")}
                  </p>
                </div>
                <div className="text-right space-y-1">
                  <span
                    className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full ${
                      order.status === "PAID"
                        ? "bg-green-100 text-green-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {order.status === "PAID" ? "Pago • Liberado" : "Aguardando Pix"}
                  </span>
                  <p className="font-bold text-zinc-900">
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

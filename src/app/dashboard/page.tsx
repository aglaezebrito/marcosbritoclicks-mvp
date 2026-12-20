import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CreateEventForm } from "@/components/CreateEventForm";
import { LogoutButton } from "@/components/LogoutButton";

export default async function DashboardPage() {
  const session = await getSession();

  if (!session) redirect("/login");
  if (session.role !== "PHOTOGRAPHER" && session.role !== "ADMIN") {
    redirect("/");
  }

  const events = await prisma.event.findMany({
    where: { photographerId: session.userId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { photos: true } } },
  });

  return (
    <main className="min-h-screen bg-zinc-50 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900">
              Painel do Fotógrafo
            </h1>
            <p className="text-sm text-zinc-600">Olá, {session.name}</p>
          </div>
          <LogoutButton />
        </header>

        <CreateEventForm />

        <section className="space-y-4">
          <h2 className="text-lg font-bold text-zinc-900">Meus Eventos</h2>
          {events.length === 0 ? (
            <p className="text-zinc-500 text-sm">
              Você ainda não criou nenhum evento.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-white p-5 rounded-xl border border-zinc-200 flex flex-col justify-between"
                >
                  <div>
                    <span className="text-xs font-semibold uppercase text-orange-600">
                      {ev.category}
                    </span>
                    <h3 className="text-lg font-bold text-zinc-900 mt-1">
                      {ev.title}
                    </h3>
                    <p className="text-sm text-zinc-500">
                      {ev.city}/{ev.state} •{" "}
                      {new Date(ev.eventDate).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-sm">
                    <span className="text-zinc-600">
                      {ev._count.photos} fotos • R${" "}
                      {(ev.defaultPrice / 100).toFixed(2).replace(".", ",")}
                    </span>
                    <Link
                      href={`/dashboard/events/${ev.id}`}
                      className="bg-orange-50 text-orange-600 hover:bg-orange-100 font-semibold px-3 py-1.5 rounded-lg transition"
                    >
                      Gerenciar Fotos →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

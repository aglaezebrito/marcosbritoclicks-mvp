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
    <main className="min-h-screen bg-[#09090B] py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h1
              style={{ fontFamily: "var(--font-cormorant), serif" }}
              className="text-3xl font-semibold text-zinc-100"
            >
              Painel do Fotógrafo
            </h1>
            <p className="text-sm text-zinc-400">Olá, {session.name}</p>
          </div>
          <LogoutButton />
        </header>

        <CreateEventForm />

        <section className="space-y-4">
          <h2 className="text-lg font-bold text-zinc-100">Meus Eventos</h2>
          {events.length === 0 ? (
            <p className="text-zinc-500 text-sm">
              Você ainda não criou nenhum evento.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-[#121216] p-5 rounded-xl border border-zinc-800 flex flex-col justify-between"
                >
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#E6C97A]">
                      {ev.category}
                    </span>
                    <h3 className="text-lg font-bold text-zinc-100 mt-1">
                      {ev.title}
                    </h3>
                    <p className="text-sm text-zinc-400">
                      {ev.city}/{ev.state} •{" "}
                      {new Date(ev.eventDate).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-sm">
                    <span className="text-zinc-400">
                      {ev._count.photos} fotos • R${" "}
                      {(ev.defaultPrice / 100).toFixed(2).replace(".", ",")}
                    </span>
                    <Link
                      href={`/dashboard/events/${ev.id}`}
                      className="bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#E6C97A] hover:bg-[#D4AF37]/25 font-semibold px-3 py-1.5 rounded-lg transition"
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

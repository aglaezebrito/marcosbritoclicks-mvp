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
    <main className="min-h-screen bg-[#050505] py-14 px-4">
      <div className="max-w-5xl mx-auto space-y-10">
        <header className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="heading-cinzel text-gold-metallic text-2xl sm:text-3xl font-semibold">
              Painel do Fotógrafo
            </h1>
            <p className="text-xs uppercase tracking-[0.16em] text-[#EAEAEA]/60">
              {session.name}
            </p>
          </div>
          <LogoutButton />
        </header>

        <div className="divider-gold" />

        <CreateEventForm />

        <section className="space-y-5">
          <h2 className="heading-cinzel text-sm text-[#F7DC88]">
            Meus Eventos
          </h2>
          {events.length === 0 ? (
            <p className="text-xs tracking-[0.12em] text-[#EAEAEA]/50">
              Você ainda não criou nenhum evento.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-[#0B0B0D] p-6 rounded-sm border border-[#C9973E]/30 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#C9973E]">
                      {ev.category}
                    </span>
                    <h3 className="font-cinzel text-base tracking-[0.16em] text-[#EAEAEA]">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-[#EAEAEA]/60 tracking-[0.1em]">
                      {ev.city}/{ev.state} &bull;{" "}
                      {new Date(ev.eventDate).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <div className="space-y-3">
                    <div className="divider-gold" />
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#EAEAEA]/60">
                        {ev._count.photos} fotos &bull; R${" "}
                        {(ev.defaultPrice / 100).toFixed(2).replace(".", ",")}
                      </span>
                      <Link
                        href={`/dashboard/events/${ev.id}`}
                        className="btn-gold-minimal text-[10px] px-4 py-2 rounded-sm"
                      >
                        Gerenciar &rarr;
                      </Link>
                    </div>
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

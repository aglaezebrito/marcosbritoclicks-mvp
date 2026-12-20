import Link from "next/link";
import { prisma } from "@/lib/prisma";

const CATEGORIES = ["Todas", "Corrida", "Ciclismo", "Futebol", "Surf", "Eventos"];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q = "", category = "Todas" } = await searchParams;
  const trimmedQ = q.trim();

  const events = await prisma.event.findMany({
    where: {
      isPublished: true,
      ...(category && category !== "Todas" ? { category } : {}),
      ...(trimmedQ
        ? {
            OR: [
              { title: { contains: trimmedQ, mode: "insensitive" } },
              { city: { contains: trimmedQ, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { eventDate: "desc" },
    include: {
      photographer: { select: { name: true } },
      _count: { select: { photos: true } },
      photos: {
        take: 1,
        orderBy: { createdAt: "asc" },
        select: { previewUrl: true },
      },
    },
  });

  return (
    <main className="min-h-screen bg-zinc-50">
      {/* Hero / Busca estilo Fotop */}
      <section className="bg-zinc-900 text-white py-14 px-4">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <span className="inline-block bg-orange-500/20 text-orange-400 text-xs font-semibold px-3 py-1 rounded-full">
            Marcos Brito Clicks • Marketplace de Fotos
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Encontre suas melhores fotos
          </h1>
          <p className="text-zinc-300 max-w-2xl mx-auto text-sm sm:text-base">
            Busque pelo nome do evento ou cidade e garanta suas recordações em alta
            resolução sem marca d&apos;água.
          </p>

          <form
            action="/"
            method="GET"
            className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              name="q"
              defaultValue={trimmedQ}
              placeholder="Buscar evento ou cidade (ex: Betim, Maratona...)"
              className="flex-1 bg-white text-zinc-900 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            {category !== "Todas" && (
              <input type="hidden" name="category" value={category} />
            )}
            <button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-7 py-3.5 rounded-xl transition"
            >
              Buscar Eventos
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              const href =
                cat === "Todas"
                  ? trimmedQ
                    ? `/?q=${encodeURIComponent(trimmedQ)}`
                    : "/"
                  : `/?category=${encodeURIComponent(cat)}${
                      trimmedQ ? `&q=${encodeURIComponent(trimmedQ)}` : ""
                    }`;
              return (
                <Link
                  key={cat}
                  href={href}
                  className={`text-xs font-semibold px-3.5 py-1.5 rounded-full transition ${
                    active
                      ? "bg-orange-500 text-white"
                      : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                  }`}
                >
                  {cat}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Grade de Eventos */}
      <section className="max-w-6xl mx-auto py-12 px-4 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-zinc-900">
            {trimmedQ ? `Resultados para "${trimmedQ}"` : "Eventos Recentes"}
          </h2>
          <span className="text-sm text-zinc-500">
            {events.length} evento(s) encontrado(s)
          </span>
        </div>

        {events.length === 0 ? (
          <div className="bg-white rounded-2xl border border-zinc-200 p-12 text-center space-y-3">
            <p className="text-zinc-600">
              Nenhum evento encontrado para essa busca.
            </p>
            <Link
              href="/"
              className="inline-block text-sm font-semibold text-orange-600 hover:underline"
            >
              Limpar filtros
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((ev) => {
              const cover = ev.coverUrl || ev.photos[0]?.previewUrl;
              return (
                <Link
                  key={ev.id}
                  href={`/eventos/${ev.slug}`}
                  className="group bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col"
                >
                  <div className="aspect-[16/10] bg-zinc-200 overflow-hidden relative">
                    {cover ? (
                      <img
                        src={cover}
                        alt={ev.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300 select-none"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-900 text-zinc-400 text-sm">
                        Sem fotos publicadas ainda
                      </div>
                    )}
                    <span className="absolute top-3 left-3 bg-orange-500 text-white text-[11px] font-bold uppercase px-2.5 py-1 rounded-md">
                      {ev.category}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 group-hover:text-orange-600 transition">
                        {ev.title}
                      </h3>
                      <p className="text-sm text-zinc-500 mt-1">
                        📍 {ev.city}/{ev.state} • 📅{" "}
                        {new Date(ev.eventDate).toLocaleDateString("pt-BR")}
                      </p>
                      <p className="text-xs text-zinc-400 mt-1">
                        Por {ev.photographer.name}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-sm">
                      <span className="text-zinc-600 font-medium">
                        {ev._count.photos} fotos
                      </span>
                      <span className="font-bold text-orange-600">
                        R$ {(ev.defaultPrice / 100).toFixed(2).replace(".", ",")}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

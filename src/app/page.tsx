import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { BrandBanner } from "@/components/BrandBanner";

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
    <main className="min-h-screen bg-[#09090B]">
      {/* Hero Banner Luxo Dark + Dourado */}
      <section className="relative overflow-hidden border-b border-[#D4AF37]/20 bg-[radial-gradient(ellipse_at_top,_rgba(212,175,55,0.12),_#09090B_65%)] py-12 sm:py-16 px-4">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <BrandBanner />

          <h1
            style={{ fontFamily: "var(--font-cormorant), serif" }}
            className="text-3xl sm:text-5xl font-semibold tracking-wide text-zinc-100"
          >
            Eternize seus melhores momentos
          </h1>
          <p className="text-zinc-400 max-w-2xl mx-auto text-sm sm:text-base">
            Encontre suas fotos por evento ou reconhecimento facial e baixe em
            alta resolução sem marca d&apos;água.
          </p>

          <form
            action="/"
            method="GET"
            className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              name="q"
              defaultValue={trimmedQ}
              placeholder="Buscar evento ou cidade (ex: Betim, Maratona...)"
              className="flex-1 bg-[#141418] border border-zinc-700 text-zinc-100 placeholder:text-zinc-500 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-[#D4AF37]"
            />
            {category !== "Todas" && (
              <input type="hidden" name="category" value={category} />
            )}
            <button
              type="submit"
              className="bg-gradient-to-r from-[#C59B38] via-[#DFBD69] to-[#B88B28] hover:brightness-110 text-zinc-950 font-bold px-7 py-3.5 rounded-xl transition cursor-pointer"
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
                  className={`text-xs font-semibold px-4 py-1.5 rounded-full transition border ${
                    active
                      ? "bg-[#D4AF37] text-zinc-950 border-[#D4AF37]"
                      : "bg-[#141418] text-zinc-300 border-zinc-800 hover:border-[#D4AF37]/50 hover:text-[#E6C97A]"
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
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4">
          <h2
            style={{ fontFamily: "var(--font-cormorant), serif" }}
            className="text-2xl sm:text-3xl font-semibold text-zinc-100"
          >
            {trimmedQ ? `Resultados para "${trimmedQ}"` : "Eventos Recentes"}
          </h2>
          <span className="text-xs sm:text-sm text-zinc-400">
            {events.length} evento(s)
          </span>
        </div>

        {events.length === 0 ? (
          <div className="bg-[#121216] rounded-2xl border border-zinc-800 p-12 text-center space-y-3">
            <p className="text-zinc-400">
              Nenhum evento encontrado para essa busca.
            </p>
            <Link
              href="/"
              className="inline-block text-sm font-semibold text-[#E6C97A] hover:underline"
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
                  className="group bg-[#121216] rounded-2xl border border-zinc-800 hover:border-[#D4AF37]/60 overflow-hidden transition flex flex-col shadow-lg"
                >
                  <div className="aspect-[16/10] bg-[#18181D] overflow-hidden relative">
                    {cover ? (
                      <img
                        src={cover}
                        alt={ev.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500 select-none"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-500 text-sm">
                        Sem fotos publicadas ainda
                      </div>
                    )}
                    <span className="absolute top-3 left-3 bg-[#09090B]/85 border border-[#D4AF37]/50 text-[#E6C97A] text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md">
                      {ev.category}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h3 className="text-lg font-bold text-zinc-100 group-hover:text-[#E6C97A] transition">
                        {ev.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                        📍 {ev.city}/{ev.state} • 📅{" "}
                        {new Date(ev.eventDate).toLocaleDateString("pt-BR")}
                      </p>
                      <p className="text-xs text-zinc-500 mt-1">
                        Por {ev.photographer.name}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-sm">
                      <span className="text-zinc-400 font-medium">
                        {ev._count.photos} fotos
                      </span>
                      <span className="font-bold text-[#E6C97A]">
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

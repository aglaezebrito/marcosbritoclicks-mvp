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
    <main className="min-h-screen bg-[#050505]">
      {/* Hero Banner Luxo */}
      <section className="relative py-16 sm:py-24 px-4 bg-[radial-gradient(ellipse_at_top,_rgba(201,151,62,0.09),_#050505_65%)]">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <BrandBanner />

          <h1 className="heading-cinzel text-gold-metallic text-2xl sm:text-4xl font-semibold leading-relaxed">
            Eternize Seus Melhores Momentos
          </h1>

          <p className="text-[#EAEAEA]/75 max-w-xl mx-auto text-xs sm:text-sm font-light tracking-[0.14em] leading-relaxed">
            Encontre seus registros por evento ou reconhecimento facial e faça o
            download em alta resolução.
          </p>

          <form
            action="/"
            method="GET"
            className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-3 pt-2"
          >
            <input
              type="text"
              name="q"
              defaultValue={trimmedQ}
              placeholder="BUSCAR EVENTO OU CIDADE..."
              className="flex-1 bg-[#0B0B0D] border border-[#C9973E]/50 text-[#EAEAEA] placeholder:text-[#EAEAEA]/35 rounded-sm px-5 py-3.5 text-xs tracking-[0.14em] focus:outline-none focus:border-[#F7DC88] transition"
            />
            {category !== "Todas" && (
              <input type="hidden" name="category" value={category} />
            )}
            <button
              type="submit"
              className="btn-gold-minimal px-8 py-3.5 rounded-sm text-xs"
            >
              Buscar
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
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
                  className={`text-[10px] font-light uppercase tracking-[0.18em] px-4 py-2 rounded-sm border transition ${
                    active
                      ? "border-[#F7DC88] text-[#F7DC88] bg-[#C9973E]/10 shadow-[0_0_16px_rgba(247,220,136,0.28)]"
                      : "border-[#C9973E]/30 text-[#EAEAEA]/70 hover:border-[#C9973E] hover:text-[#F7DC88]"
                  }`}
                >
                  {cat}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4">
        <div className="divider-gold" />
      </div>

      {/* Grade de Eventos */}
      <section className="max-w-6xl mx-auto py-16 px-4 space-y-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="heading-cinzel text-gold-metallic text-xl sm:text-2xl font-normal">
            {trimmedQ ? `Resultados: ${trimmedQ}` : "Galerias em Destaque"}
          </h2>
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#EAEAEA]/50">
            {events.length} evento(s)
          </span>
        </div>

        {events.length === 0 ? (
          <div className="bg-[#0B0B0D] rounded-sm border border-[#C9973E]/25 p-16 text-center space-y-4">
            <p className="text-xs tracking-[0.14em] text-[#EAEAEA]/60 uppercase">
              Nenhum evento encontrado para essa busca.
            </p>
            <Link
              href="/"
              className="inline-block btn-gold-minimal px-6 py-2.5 rounded-sm text-xs"
            >
              Ver Todos
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {events.map((ev) => {
              const cover = ev.coverUrl || ev.photos[0]?.previewUrl;
              return (
                <Link
                  key={ev.id}
                  href={`/eventos/${ev.slug}`}
                  className="group bg-[#0B0B0D] rounded-sm border border-[#C9973E]/30 hover:border-[#F7DC88] hover:shadow-[0_0_20px_rgba(247,220,136,0.16)] overflow-hidden transition duration-300 flex flex-col"
                >
                  <div className="aspect-[16/10] bg-[#050505] overflow-hidden relative">
                    {cover ? (
                      <img
                        src={cover}
                        alt={ev.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-700 select-none"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#EAEAEA]/35 text-[11px] uppercase tracking-[0.18em]">
                        Aguardando fotos
                      </div>
                    )}
                    <span className="absolute top-3 left-3 bg-[#050505]/90 border border-[#C9973E]/60 text-[#F7DC88] text-[9px] font-light uppercase tracking-[0.2em] px-2.5 py-1">
                      {ev.category}
                    </span>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                    <div className="space-y-2">
                      <h3 className="font-cinzel text-sm sm:text-base font-normal tracking-[0.18em] text-[#EAEAEA] group-hover:text-[#F7DC88] uppercase transition">
                        {ev.title}
                      </h3>
                      <p className="text-[11px] tracking-[0.12em] text-[#EAEAEA]/60 uppercase">
                        {ev.city}/{ev.state} &bull;{" "}
                        {new Date(ev.eventDate).toLocaleDateString("pt-BR")}
                      </p>
                      <p className="text-[10px] tracking-[0.14em] text-[#C9973E]/80 uppercase">
                        {ev.photographer.name}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="divider-gold" />
                      <div className="flex items-center justify-between text-xs tracking-[0.14em]">
                        <span className="text-[#EAEAEA]/60 uppercase text-[10px]">
                          {ev._count.photos} fotos
                        </span>
                        <span className="font-normal text-[#F7DC88]">
                          R$ {(ev.defaultPrice / 100).toFixed(2).replace(".", ",")}
                        </span>
                      </div>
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

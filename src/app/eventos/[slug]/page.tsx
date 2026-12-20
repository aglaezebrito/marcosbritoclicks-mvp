import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EventGalleryClient } from "@/components/EventGalleryClient";

export default async function EventPublicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      photographer: { select: { name: true } },
      photos: {
        orderBy: { createdAt: "desc" },
        select: { id: true, previewUrl: true, priceCents: true },
      },
    },
  });

  if (!event || !event.isPublished) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#050505] py-12 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="bg-[#0B0B0D] border border-[#C9973E]/35 rounded-sm p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-3">
            <Link
              href="/"
              className="text-[11px] uppercase tracking-[0.18em] text-[#C9973E] hover:text-[#F7DC88] transition inline-block"
            >
              &larr; Voltar para galerias
            </Link>
            <h1 className="heading-cinzel text-gold-metallic text-2xl sm:text-3xl font-semibold">
              {event.title}
            </h1>
            <p className="text-xs tracking-[0.15em] text-[#EAEAEA]/70 uppercase">
              {event.city}/{event.state} &bull;{" "}
              {new Date(event.eventDate).toLocaleDateString("pt-BR")} &bull;{" "}
              {event.photographer.name}
            </p>
            {event.description && (
              <p className="text-xs text-[#EAEAEA]/65 tracking-[0.1em] max-w-2xl leading-relaxed">
                {event.description}
              </p>
            )}
          </div>

          <div className="bg-[#050505] border border-[#C9973E]/40 px-7 py-4 rounded-sm text-center shrink-0">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#EAEAEA]/55">
              Registros
            </p>
            <p className="font-cinzel text-2xl text-[#F7DC88] mt-1">
              {event.photos.length}
            </p>
          </div>
        </div>

        <EventGalleryClient
          eventId={event.id}
          eventTitle={event.title}
          eventSlug={event.slug}
          bundleMinQty={event.bundleMinQty}
          bundleDiscountPct={event.bundleDiscountPct}
          photos={event.photos}
        />
      </div>
    </main>
  );
}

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
    <main className="min-h-screen bg-zinc-50 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-zinc-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2">
            <Link
              href="/"
              className="text-xs font-semibold text-orange-400 hover:underline"
            >
              ← Voltar para todos os eventos
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold">{event.title}</h1>
            <p className="text-sm text-zinc-300">
              📍 {event.city}/{event.state} • 📅{" "}
              {new Date(event.eventDate).toLocaleDateString("pt-BR")} • 📷{" "}
              {event.photographer.name}
            </p>
            {event.description && (
              <p className="text-sm text-zinc-400 max-w-2xl">
                {event.description}
              </p>
            )}
          </div>

          <div className="bg-zinc-800 px-5 py-3 rounded-xl text-center shrink-0">
            <p className="text-xs text-zinc-400">Fotos disponíveis</p>
            <p className="text-2xl font-extrabold text-orange-400">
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

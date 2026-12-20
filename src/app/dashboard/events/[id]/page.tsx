import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PhotoUploader } from "@/components/PhotoUploader";
import { EventSettingsForm } from "@/components/EventSettingsForm";

export default async function ManageEventPhotosPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { id } = await params;

  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      photos: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          previewUrl: true,
          priceCents: true,
          facesIndexed: true,
          _count: { select: { faceEmbeddings: true } },
        },
      },
    },
  });

  if (!event) notFound();
  if (event.photographerId !== session.userId && session.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen bg-[#050505] py-14 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="space-y-2">
            <Link
              href="/dashboard"
              className="text-[11px] uppercase tracking-[0.18em] text-[#C9973E] hover:text-[#F7DC88]"
            >
              &larr; Painel
            </Link>
            <h1 className="heading-cinzel text-gold-metallic text-2xl sm:text-3xl font-semibold">
              {event.title}
            </h1>
            <p className="text-xs tracking-[0.14em] text-[#EAEAEA]/60 uppercase">
              {event.city}/{event.state} &bull;{" "}
              {new Date(event.eventDate).toLocaleDateString("pt-BR")} &bull; R${" "}
              {(event.defaultPrice / 100).toFixed(2).replace(".", ",")}
              {event.bundleDiscountPct > 0 &&
                ` • Pacote ${event.bundleMinQty}+: -${event.bundleDiscountPct}%`}
            </p>
          </div>
          <Link
            href={`/eventos/${event.slug}`}
            className="btn-gold-minimal text-[10px] px-5 py-2.5 rounded-sm"
          >
            Página Pública &rarr;
          </Link>
        </div>

        <div className="divider-gold" />

        <EventSettingsForm
          event={{
            ...event,
            eventDate: event.eventDate.toISOString(),
          }}
        />

        <PhotoUploader
          eventId={event.id}
          coverUrl={event.coverUrl}
          initialPhotos={event.photos}
        />
      </div>
    </main>
  );
}

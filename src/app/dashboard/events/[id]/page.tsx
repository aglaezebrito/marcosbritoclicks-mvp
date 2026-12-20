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
    <main className="min-h-screen bg-[#09090B] py-10 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <Link
              href="/dashboard"
              className="text-sm text-[#E6C97A] hover:underline font-medium"
            >
              ← Voltar ao Painel
            </Link>
            <h1
              style={{ fontFamily: "var(--font-cormorant), serif" }}
              className="text-3xl font-semibold text-zinc-100 mt-1"
            >
              {event.title}
            </h1>
            <p className="text-sm text-zinc-400">
              {event.city}/{event.state} •{" "}
              {new Date(event.eventDate).toLocaleDateString("pt-BR")} • R${" "}
              {(event.defaultPrice / 100).toFixed(2).replace(".", ",")}
              {event.bundleDiscountPct > 0 &&
                ` • Pacote ${event.bundleMinQty}+ fotos: -${event.bundleDiscountPct}%`}
            </p>
          </div>
          <Link
            href={`/eventos/${event.slug}`}
            className="text-sm font-semibold text-[#E6C97A] bg-[#D4AF37]/15 border border-[#D4AF37]/30 px-4 py-2 rounded-xl hover:bg-[#D4AF37]/25"
          >
            Ver página pública →
          </Link>
        </div>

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

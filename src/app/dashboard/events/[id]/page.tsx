import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PhotoUploader } from "@/components/PhotoUploader";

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
    <main className="min-h-screen bg-zinc-50 py-10 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Link
              href="/dashboard"
              className="text-sm text-orange-600 hover:underline font-medium"
            >
              ← Voltar ao Painel
            </Link>
            <h1 className="text-2xl font-bold text-zinc-900 mt-1">
              {event.title}
            </h1>
            <p className="text-sm text-zinc-500">
              {event.city}/{event.state} •{" "}
              {new Date(event.eventDate).toLocaleDateString("pt-BR")} • Preço
              padrão: R$ {(event.defaultPrice / 100).toFixed(2).replace(".", ",")}
            </p>
          </div>
        </div>

        <PhotoUploader eventId={event.id} initialPhotos={event.photos} />
      </div>
    </main>
  );
}

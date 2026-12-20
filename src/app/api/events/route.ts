import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const createEventSchema = z.object({
  title: z.string().min(3, "Título muito curto"),
  description: z.string().optional(),
  category: z.string().min(2),
  city: z.string().min(2),
  state: z.string().length(2, "Use a sigla do estado (ex: SP)"),
  eventDate: z.string(),
  defaultPriceReais: z.number().min(1),
  bundleMinQty: z.number().int().min(2).max(50).optional(),
  bundleDiscountPct: z.number().int().min(0).max(80).optional(),
});

function generateSlug(title: string) {
  const base = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const suffix = Math.random().toString(36).substring(2, 6);
  return `${base}-${suffix}`;
}

export async function GET() {
  const events = await prisma.event.findMany({
    where: { isPublished: true },
    orderBy: { eventDate: "desc" },
    include: {
      photographer: { select: { name: true } },
      _count: { select: { photos: true } },
    },
  });

  return NextResponse.json({ events });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || (session.role !== "PHOTOGRAPHER" && session.role !== "ADMIN")) {
    return NextResponse.json(
      { error: "Apenas fotógrafos autenticados podem criar eventos." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createEventSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const event = await prisma.event.create({
      data: {
        title: data.title,
        slug: generateSlug(data.title),
        description: data.description,
        category: data.category,
        city: data.city,
        state: data.state.toUpperCase(),
        eventDate: new Date(data.eventDate),
        defaultPrice: Math.round(data.defaultPriceReais * 100),
        bundleMinQty: data.bundleMinQty ?? 3,
        bundleDiscountPct: data.bundleDiscountPct ?? 0,
        photographerId: session.userId,
      },
    });

    return NextResponse.json({ event }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro ao criar evento." },
      { status: 500 }
    );
  }
}

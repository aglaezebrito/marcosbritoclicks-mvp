import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center px-4 text-center">
      <div className="max-w-xl space-y-6">
        <span className="inline-block bg-orange-100 text-orange-700 text-xs font-semibold px-3 py-1 rounded-full">
          Marcos Brito Clicks • Fotos
        </span>
        <h1 className="text-4xl font-bold text-zinc-900">
          Encontre suas melhores fotos de eventos
        </h1>
        <p className="text-zinc-600">
          Plataforma para fotógrafos publicarem galerias e participantes comprarem
          suas fotos em alta resolução.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/register"
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-xl transition"
          >
            Criar conta
          </Link>
          <Link
            href="/login"
            className="bg-white border border-zinc-300 hover:bg-zinc-100 text-zinc-800 font-semibold px-6 py-3 rounded-xl transition"
          >
            Entrar
          </Link>
        </div>
      </div>
    </main>
  );
}

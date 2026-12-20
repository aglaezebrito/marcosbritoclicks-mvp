"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type EventData = {
  id: string;
  title: string;
  category: string;
  city: string;
  state: string;
  eventDate: string;
  defaultPrice: number;
  bundleMinQty: number;
  bundleDiscountPct: number;
  isPublished: boolean;
  description: string | null;
};

export function EventSettingsForm({ event }: { event: EventData }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData(e.currentTarget);

    const res = await fetch(`/api/events/${event.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: String(fd.get("title")),
        category: String(fd.get("category")),
        city: String(fd.get("city")),
        state: String(fd.get("state")),
        eventDate: String(fd.get("eventDate")),
        defaultPriceReais: Number(fd.get("defaultPriceReais")),
        bundleMinQty: Number(fd.get("bundleMinQty")),
        bundleDiscountPct: Number(fd.get("bundleDiscountPct")),
        isPublished: fd.get("isPublished") === "on",
        description: String(fd.get("description") || ""),
      }),
    });

    setSaving(false);
    if (res.ok) {
      setOpen(false);
      router.refresh();
    }
  }

  async function handleDelete() {
    if (!confirm(`Tem certeza que deseja excluir o evento "${event.title}" e todas as fotos dele?`)) {
      return;
    }
    setDeleting(true);
    const res = await fetch(`/api/events/${event.id}`, { method: "DELETE" });
    setDeleting(false);
    if (res.ok) {
      router.push("/dashboard");
      router.refresh();
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="text-sm font-semibold text-zinc-800 hover:text-orange-600"
        >
          ⚙️ {open ? "Fechar Configurações do Evento" : "Editar Evento / Promoção de Pacote"}
        </button>
        <button
          type="button"
          disabled={deleting}
          onClick={handleDelete}
          className="text-xs font-semibold text-red-600 hover:underline"
        >
          {deleting ? "Excluindo..." : "🗑️ Excluir Evento"}
        </button>
      </div>

      {open && (
        <form onSubmit={handleUpdate} className="mt-4 pt-4 border-t border-zinc-100 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-500">Título</label>
              <input
                name="title"
                defaultValue={event.title}
                required
                className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">Categoria</label>
              <select
                name="category"
                defaultValue={event.category}
                className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
              >
                <option value="Corrida">Corrida de Rua</option>
                <option value="Ciclismo">Ciclismo</option>
                <option value="Futebol">Futebol / Esportes</option>
                <option value="Surf">Surf / Praia</option>
                <option value="Eventos">Eventos Sociais / Formaturas</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500">Cidade</label>
              <input
                name="city"
                defaultValue={event.city}
                required
                className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">UF</label>
              <input
                name="state"
                maxLength={2}
                defaultValue={event.state}
                required
                className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm uppercase"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">Data</label>
              <input
                name="eventDate"
                type="date"
                defaultValue={event.eventDate.slice(0, 10)}
                required
                className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">Preço padrão (R$)</label>
              <input
                name="defaultPriceReais"
                type="number"
                step="0.01"
                defaultValue={(event.defaultPrice / 100).toFixed(2)}
                required
                className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">Mínimo de fotos p/ pacote</label>
              <input
                name="bundleMinQty"
                type="number"
                min={2}
                defaultValue={event.bundleMinQty}
                className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">Desconto do pacote (%)</label>
              <input
                name="bundleDiscountPct"
                type="number"
                min={0}
                max={80}
                defaultValue={event.bundleDiscountPct}
                className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <textarea
            name="description"
            defaultValue={event.description || ""}
            rows={2}
            placeholder="Descrição do evento..."
            className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm"
          />

          <label className="flex items-center gap-2 text-sm text-zinc-700">
            <input
              type="checkbox"
              name="isPublished"
              defaultChecked={event.isPublished}
            />
            Evento publicado na vitrine pública
          </label>

          <button
            type="submit"
            disabled={saving}
            className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition"
          >
            {saving ? "Salvando..." : "Salvar Alterações"}
          </button>
        </form>
      )}
    </div>
  );
}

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
    <div className="bg-[#0B0B0D] rounded-sm border border-[#C9973E]/30 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="text-xs uppercase tracking-[0.16em] text-[#F7DC88] hover:underline cursor-pointer"
        >
          {open ? "Fechar Configurações" : "Editar Evento / Promoção de Pacote"}
        </button>
        <button
          type="button"
          disabled={deleting}
          onClick={handleDelete}
          className="text-[11px] uppercase tracking-[0.14em] text-[#EAEAEA]/50 hover:text-[#F7DC88] cursor-pointer"
        >
          {deleting ? "Excluindo..." : "Excluir Evento"}
        </button>
      </div>

      {open && (
        <form onSubmit={handleUpdate} className="mt-5 pt-5 border-t border-[#C9973E]/20 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] uppercase tracking-[0.16em] text-[#EAEAEA]/60">Título</label>
              <input
                name="title"
                defaultValue={event.title}
                required
                className="w-full bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] rounded-sm px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.16em] text-[#EAEAEA]/60">Categoria</label>
              <select
                name="category"
                defaultValue={event.category}
                className="w-full bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] rounded-sm px-3 py-2 text-sm"
              >
                <option value="Corrida">Corrida de Rua</option>
                <option value="Ciclismo">Ciclismo</option>
                <option value="Futebol">Futebol / Esportes</option>
                <option value="Surf">Surf / Praia</option>
                <option value="Eventos">Eventos Sociais / Formaturas</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.16em] text-[#EAEAEA]/60">Cidade</label>
              <input
                name="city"
                defaultValue={event.city}
                required
                className="w-full bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] rounded-sm px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.16em] text-[#EAEAEA]/60">UF</label>
              <input
                name="state"
                maxLength={2}
                defaultValue={event.state}
                required
                className="w-full bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] rounded-sm px-3 py-2 text-sm uppercase"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.16em] text-[#EAEAEA]/60">Data</label>
              <input
                name="eventDate"
                type="date"
                defaultValue={event.eventDate.slice(0, 10)}
                required
                className="w-full bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] rounded-sm px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.16em] text-[#EAEAEA]/60">Preço padrão (R$)</label>
              <input
                name="defaultPriceReais"
                type="number"
                step="0.01"
                defaultValue={(event.defaultPrice / 100).toFixed(2)}
                required
                className="w-full bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] rounded-sm px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.16em] text-[#EAEAEA]/60">Mínimo fotos pacote</label>
              <input
                name="bundleMinQty"
                type="number"
                min={2}
                defaultValue={event.bundleMinQty}
                className="w-full bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] rounded-sm px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.16em] text-[#EAEAEA]/60">Desconto pacote (%)</label>
              <input
                name="bundleDiscountPct"
                type="number"
                min={0}
                max={80}
                defaultValue={event.bundleDiscountPct}
                className="w-full bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] rounded-sm px-3 py-2 text-sm"
              />
            </div>
          </div>

          <textarea
            name="description"
            defaultValue={event.description || ""}
            rows={2}
            placeholder="Descrição do evento..."
            className="w-full bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] rounded-sm px-3 py-2 text-sm"
          />

          <label className="flex items-center gap-2 text-xs text-[#EAEAEA]/80">
            <input
              type="checkbox"
              name="isPublished"
              defaultChecked={event.isPublished}
            />
            Evento publicado na vitrine
          </label>

          <button
            type="submit"
            disabled={saving}
            className="btn-gold-minimal px-6 py-2.5 rounded-sm text-xs"
          >
            {saving ? "Salvando..." : "Salvar Alterações"}
          </button>
        </form>
      )}
    </div>
  );
}

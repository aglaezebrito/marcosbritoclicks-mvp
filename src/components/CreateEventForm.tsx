"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CreateEventForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const form = e.currentTarget;
    const formData = new FormData(form);
    const payload = {
      title: String(formData.get("title")),
      category: String(formData.get("category")),
      city: String(formData.get("city")),
      state: String(formData.get("state")),
      eventDate: String(formData.get("eventDate")),
      defaultPriceReais: Number(formData.get("defaultPriceReais")),
      bundleMinQty: Number(formData.get("bundleMinQty") || 3),
      bundleDiscountPct: Number(formData.get("bundleDiscountPct") || 0),
      description: String(formData.get("description") || ""),
    };

    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Erro ao criar evento");
      return;
    }

    form.reset();
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#121216] p-6 rounded-2xl border border-[#D4AF37]/25 space-y-4"
    >
      <h2 className="text-lg font-bold text-[#E6C97A]">Novo Evento</h2>

      {error && (
        <p className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 p-3 rounded-lg">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input
          name="title"
          placeholder="Nome do evento (ex: Maratona SP 2026)"
          required
          className="bg-[#18181D] border border-zinc-700 text-zinc-100 placeholder:text-zinc-500 rounded-lg px-3 py-2 focus:outline-none focus:border-[#D4AF37]"
        />
        <select
          name="category"
          required
          className="bg-[#18181D] border border-zinc-700 text-zinc-100 rounded-lg px-3 py-2 focus:outline-none focus:border-[#D4AF37]"
        >
          <option value="Corrida">Corrida de Rua</option>
          <option value="Ciclismo">Ciclismo</option>
          <option value="Futebol">Futebol / Esportes</option>
          <option value="Surf">Surf / Praia</option>
          <option value="Eventos">Eventos Sociais / Formaturas</option>
        </select>
        <input
          name="city"
          placeholder="Cidade (ex: São Paulo)"
          required
          className="bg-[#18181D] border border-zinc-700 text-zinc-100 placeholder:text-zinc-500 rounded-lg px-3 py-2 focus:outline-none focus:border-[#D4AF37]"
        />
        <input
          name="state"
          placeholder="UF (ex: SP)"
          maxLength={2}
          required
          className="bg-[#18181D] border border-zinc-700 text-zinc-100 placeholder:text-zinc-500 rounded-lg px-3 py-2 uppercase focus:outline-none focus:border-[#D4AF37]"
        />
        <input
          name="eventDate"
          type="date"
          required
          className="bg-[#18181D] border border-zinc-700 text-zinc-100 rounded-lg px-3 py-2 focus:outline-none focus:border-[#D4AF37]"
        />
        <input
          name="defaultPriceReais"
          type="number"
          step="0.01"
          defaultValue="19.90"
          placeholder="Preço por foto (R$)"
          required
          className="bg-[#18181D] border border-zinc-700 text-zinc-100 rounded-lg px-3 py-2 focus:outline-none focus:border-[#D4AF37]"
        />
        <input
          name="bundleMinQty"
          type="number"
          min={2}
          defaultValue={3}
          placeholder="Qtd. mínima para desconto pacote"
          className="bg-[#18181D] border border-zinc-700 text-zinc-100 rounded-lg px-3 py-2 focus:outline-none focus:border-[#D4AF37]"
        />
        <input
          name="bundleDiscountPct"
          type="number"
          min={0}
          max={80}
          defaultValue={0}
          placeholder="Desconto pacote (%) — 0 = sem desconto"
          className="bg-[#18181D] border border-zinc-700 text-zinc-100 rounded-lg px-3 py-2 focus:outline-none focus:border-[#D4AF37]"
        />
      </div>

      <textarea
        name="description"
        placeholder="Descrição opcional do evento..."
        rows={2}
        className="w-full bg-[#18181D] border border-zinc-700 text-zinc-100 placeholder:text-zinc-500 rounded-lg px-3 py-2 focus:outline-none focus:border-[#D4AF37]"
      />

      <button
        type="submit"
        disabled={loading}
        className="bg-gradient-to-r from-[#C59B38] via-[#DFBD69] to-[#B88B28] hover:brightness-110 text-zinc-950 font-bold px-6 py-2.5 rounded-lg transition cursor-pointer"
      >
        {loading ? "Salvando..." : "Criar Evento"}
      </button>
    </form>
  );
}

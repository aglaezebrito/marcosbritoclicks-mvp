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
      className="bg-[#0B0B0D] p-7 rounded-sm border border-[#C9973E]/35 space-y-5"
    >
      <h2 className="heading-cinzel text-sm text-[#F7DC88]">Novo Evento</h2>
      <div className="divider-gold" />

      {error && (
        <p className="text-xs text-[#F7DC88] bg-[#7A5618]/20 border border-[#C9973E]/40 p-3 rounded-sm">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input
          name="title"
          placeholder="Nome do evento (ex: Maratona SP 2026)"
          required
          className="bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] placeholder:text-[#EAEAEA]/35 rounded-sm px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#F7DC88]"
        />
        <select
          name="category"
          required
          className="bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] rounded-sm px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#F7DC88]"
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
          className="bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] placeholder:text-[#EAEAEA]/35 rounded-sm px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#F7DC88]"
        />
        <input
          name="state"
          placeholder="UF (ex: SP)"
          maxLength={2}
          required
          className="bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] placeholder:text-[#EAEAEA]/35 rounded-sm px-3.5 py-2.5 text-sm uppercase focus:outline-none focus:border-[#F7DC88]"
        />
        <input
          name="eventDate"
          type="date"
          required
          className="bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] rounded-sm px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#F7DC88]"
        />
        <input
          name="defaultPriceReais"
          type="number"
          step="0.01"
          defaultValue="19.90"
          placeholder="Preço por foto (R$)"
          required
          className="bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] rounded-sm px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#F7DC88]"
        />
        <input
          name="bundleMinQty"
          type="number"
          min={2}
          defaultValue={3}
          placeholder="Qtd. mínima para pacote"
          className="bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] rounded-sm px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#F7DC88]"
        />
        <input
          name="bundleDiscountPct"
          type="number"
          min={0}
          max={80}
          defaultValue={0}
          placeholder="Desconto pacote (%) — 0 = sem desconto"
          className="bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] rounded-sm px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#F7DC88]"
        />
      </div>

      <textarea
        name="description"
        placeholder="Descrição opcional do evento..."
        rows={2}
        className="w-full bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] placeholder:text-[#EAEAEA]/35 rounded-sm px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#F7DC88]"
      />

      <button
        type="submit"
        disabled={loading}
        className="btn-gold-minimal px-8 py-3 rounded-sm text-xs"
      >
        {loading ? "Salvando..." : "Criar Evento"}
      </button>
    </form>
  );
}

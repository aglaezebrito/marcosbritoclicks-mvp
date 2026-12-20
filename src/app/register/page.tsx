"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"CUSTOMER" | "PHOTOGRAPHER">("CUSTOMER");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Erro ao cadastrar");
      return;
    }

    router.push(role === "PHOTOGRAPHER" ? "/dashboard" : "/");
    router.refresh();
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#050505] px-4 py-12">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-[#0B0B0D] p-9 rounded-sm border border-[#C9973E]/40 space-y-5 shadow-2xl"
      >
        <div className="space-y-3 text-center">
          <h1 className="heading-cinzel text-gold-metallic text-2xl font-semibold">
            Criar Conta
          </h1>
          <div className="divider-gold" />
        </div>

        {error && (
          <p className="text-xs text-[#F7DC88] bg-[#7A5618]/20 border border-[#C9973E]/40 p-3 rounded-sm">
            {error}
          </p>
        )}

        <div className="space-y-1.5">
          <label className="block text-[10px] uppercase tracking-[0.18em] text-[#EAEAEA]/65">
            Perfil
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as "CUSTOMER" | "PHOTOGRAPHER")}
            className="w-full bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] rounded-sm px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#F7DC88]"
          >
            <option value="CUSTOMER">Cliente (Comprar fotos)</option>
            <option value="PHOTOGRAPHER">Fotógrafo / Organizador</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[10px] uppercase tracking-[0.18em] text-[#EAEAEA]/65">
            Nome completo
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] rounded-sm px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#F7DC88]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[10px] uppercase tracking-[0.18em] text-[#EAEAEA]/65">
            E-mail
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] rounded-sm px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#F7DC88]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[10px] uppercase tracking-[0.18em] text-[#EAEAEA]/65">
            Senha
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-[#050505] border border-[#C9973E]/40 text-[#EAEAEA] rounded-sm px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#F7DC88]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-gold-minimal w-full py-3 rounded-sm text-xs"
        >
          {loading ? "Criando..." : "Cadastrar"}
        </button>

        <p className="text-xs text-center text-[#EAEAEA]/60 tracking-[0.12em]">
          Já tem conta?{" "}
          <Link href="/login" className="text-[#F7DC88] underline">
            Entrar
          </Link>
        </p>
      </form>
    </main>
  );
}

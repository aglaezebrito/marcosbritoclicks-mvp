"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"CUSTOMER" | "PHOTOGRAPHER">("PHOTOGRAPHER");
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
    <main className="min-h-screen flex items-center justify-center bg-zinc-50 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm border border-zinc-200 space-y-4"
      >
        <h1 className="text-2xl font-bold text-zinc-900">Criar Conta</h1>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>
        )}

        <div>
          <label className="block text-sm font-medium mb-1">Tipo de conta</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as "CUSTOMER" | "PHOTOGRAPHER")}
            className="w-full border border-zinc-300 rounded-lg px-3 py-2"
          >
            <option value="PHOTOGRAPHER">Sou Fotógrafo / Organizador</option>
            <option value="CUSTOMER">Sou Cliente (Comprar fotos)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Nome completo</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-zinc-300 rounded-lg px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">E-mail</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-zinc-300 rounded-lg px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Senha</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-zinc-300 rounded-lg px-3 py-2"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-lg transition"
        >
          {loading ? "Criando..." : "Cadastrar"}
        </button>

        <p className="text-sm text-center text-zinc-600">
          Já tem conta?{" "}
          <Link href="/login" className="text-orange-600 font-medium underline">
            Entrar
          </Link>
        </p>
      </form>
    </main>
  );
}

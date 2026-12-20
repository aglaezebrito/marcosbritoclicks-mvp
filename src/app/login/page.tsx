"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Falha no login");
      return;
    }

    router.push(data.user.role === "PHOTOGRAPHER" ? "/dashboard" : "/");
    router.refresh();
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#09090B] px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-[#121216] p-8 rounded-2xl border border-[#D4AF37]/30 space-y-4 shadow-2xl"
      >
        <h1
          style={{ fontFamily: "var(--font-cormorant), serif" }}
          className="text-3xl font-semibold text-[#E6C97A]"
        >
          Entrar
        </h1>

        {error && (
          <p className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 p-3 rounded-lg">
            {error}
          </p>
        )}

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">
            E-mail
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-[#18181D] border border-zinc-700 text-zinc-100 rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#D4AF37]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">
            Senha
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-[#18181D] border border-zinc-700 text-zinc-100 rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#D4AF37]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-[#C59B38] via-[#DFBD69] to-[#B88B28] hover:brightness-110 text-zinc-950 font-bold py-2.5 rounded-lg transition cursor-pointer"
        >
          {loading ? "Entrando..." : "Entrar"}
        </button>

        <p className="text-sm text-center text-zinc-400">
          Ainda não tem conta?{" "}
          <Link href="/register" className="text-[#E6C97A] font-medium underline">
            Cadastre-se
          </Link>
        </p>
      </form>
    </main>
  );
}

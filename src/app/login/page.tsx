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
    <main className="min-h-screen flex items-center justify-center bg-[#050505] px-4 py-12">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-[#0B0B0D] p-9 rounded-sm border border-[#C9973E]/40 space-y-6 shadow-2xl"
      >
        <div className="space-y-3 text-center">
          <h1 className="heading-cinzel text-gold-metallic text-2xl font-semibold">
            Entrar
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
          {loading ? "Entrando..." : "Acessar"}
        </button>

        <p className="text-xs text-center text-[#EAEAEA]/60 tracking-[0.12em]">
          Ainda não tem conta?{" "}
          <Link href="/register" className="text-[#F7DC88] underline">
            Cadastre-se
          </Link>
        </p>
      </form>
    </main>
  );
}

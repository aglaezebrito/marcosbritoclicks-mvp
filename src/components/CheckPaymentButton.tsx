"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CheckPaymentButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  async function handleCheck() {
    setLoading(true);
    setMsg("");
    const res = await fetch(`/api/orders/${orderId}/check-payment`, {
      method: "POST",
    });
    const data = await res.json();
    setLoading(false);

    if (data.paid) {
      router.refresh();
    } else {
      setMsg("Pagamento ainda não confirmado pelo banco. Aguarde alguns segundos e tente novamente.");
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={loading}
        onClick={handleCheck}
        className="w-full bg-gradient-to-r from-[#C59B38] via-[#DFBD69] to-[#B88B28] hover:brightness-110 text-zinc-950 font-bold py-3 rounded-xl transition cursor-pointer"
      >
        {loading ? "Verificando no banco..." : "🔄 Já paguei o Pix — Liberar Fotos"}
      </button>
      {msg && <p className="text-xs text-amber-300 text-center">{msg}</p>}
    </div>
  );
}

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
      setMsg(
        "Pagamento ainda não confirmado pelo banco. Aguarde alguns segundos e tente novamente."
      );
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={loading}
        onClick={handleCheck}
        className="btn-gold-minimal w-full py-3.5 rounded-sm text-xs"
      >
        {loading ? "Verificando..." : "Já paguei o Pix — Liberar Fotos"}
      </button>
      {msg && (
        <p className="text-xs text-[#F7DC88]/80 text-center tracking-[0.1em]">
          {msg}
        </p>
      )}
    </div>
  );
}

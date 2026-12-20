"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ConfirmSandboxButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleConfirm() {
    setLoading(true);
    const res = await fetch(`/api/orders/${orderId}/confirm-sandbox`, {
      method: "POST",
    });
    setLoading(false);
    if (res.ok) {
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      disabled={loading}
      onClick={handleConfirm}
      className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl transition"
    >
      {loading
        ? "Confirmando pagamento..."
        : "✓ Simular Pagamento Pix Aprovado (Modo Teste)"}
    </button>
  );
}

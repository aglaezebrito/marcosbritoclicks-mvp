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
      className="btn-gold-minimal w-full py-3.5 rounded-sm text-xs"
    >
      {loading
        ? "Confirmando..."
        : "Simular Pagamento Pix Aprovado (Modo Teste)"}
    </button>
  );
}

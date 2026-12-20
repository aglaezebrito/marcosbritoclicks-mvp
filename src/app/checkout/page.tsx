import { getSession } from "@/lib/auth";
import { CheckoutClient } from "@/components/CheckoutClient";

export default async function CheckoutPage() {
  const session = await getSession();

  return (
    <main className="min-h-screen bg-zinc-50 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-zinc-900">Finalizar Compra</h1>
        <CheckoutClient user={session} />
      </div>
    </main>
  );
}

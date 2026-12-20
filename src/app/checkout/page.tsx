import { getSession } from "@/lib/auth";
import { CheckoutClient } from "@/components/CheckoutClient";

export default async function CheckoutPage() {
  const session = await getSession();

  return (
    <main className="min-h-screen bg-[#050505] py-14 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="space-y-4">
          <h1 className="heading-cinzel text-gold-metallic text-2xl sm:text-3xl font-semibold">
            Finalizar Pedido
          </h1>
          <div className="divider-gold" />
        </div>
        <CheckoutClient user={session} />
      </div>
    </main>
  );
}

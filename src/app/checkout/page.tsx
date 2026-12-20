import { getSession } from "@/lib/auth";
import { CheckoutClient } from "@/components/CheckoutClient";

export default async function CheckoutPage() {
  const session = await getSession();

  return (
    <main className="min-h-screen bg-[#09090B] py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        <h1
          style={{ fontFamily: "var(--font-cormorant), serif" }}
          className="text-3xl font-semibold text-zinc-100"
        >
          Finalizar Compra
        </h1>
        <CheckoutClient user={session} />
      </div>
    </main>
  );
}

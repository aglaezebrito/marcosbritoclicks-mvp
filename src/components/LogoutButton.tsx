"use client";

import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="text-xs uppercase tracking-[0.16em] text-[#EAEAEA]/60 hover:text-[#F7DC88] underline cursor-pointer"
    >
      Sair
    </button>
  );
}

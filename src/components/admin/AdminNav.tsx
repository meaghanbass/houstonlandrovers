"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminNav() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  return (
    <header className="sticky top-0 z-10 border-b border-gray-300 bg-[#f4f3f2]">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link href="/admin" className="text-sm font-black uppercase tracking-wide">
          Houston Land Rovers
        </Link>
        <nav className="flex items-center gap-4 text-sm font-bold uppercase">
          <Link href="/admin">Events</Link>
          <Link href="/admin/email">Email</Link>
          <button
            type="button"
            onClick={logout}
            disabled={pending}
            className="cursor-pointer uppercase disabled:opacity-50"
          >
            Log out
          </button>
        </nav>
      </div>
    </header>
  );
}

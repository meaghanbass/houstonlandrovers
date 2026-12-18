"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import Button from "@/components/Button/Button";
import Input from "@/components/Input/Input";

export default function LoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(
    configured ? null : "Admin access isn't configured yet."
  );
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const body = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!res.ok) {
        setError(body?.error || "Couldn't sign in.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Couldn't sign in.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
      <Input
        id="admin-password"
        label="Password"
        type="password"
        name="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
        htmlRequired
        disabled={!configured || pending}
        error={error}
      />
      <Button type="submit" disabled={!configured || pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}

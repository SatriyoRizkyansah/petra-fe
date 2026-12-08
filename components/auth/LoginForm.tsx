"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, LoaderCircle, LogIn, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type LoginToast = {
  kind: "success" | "error";
  title: string;
  message: string;
};

function waitForMinimumDuration(startedAt: number, minimumMs: number) {
  const remaining = minimumMs - (Date.now() - startedAt);
  return remaining > 0
    ? new Promise<void>((resolve) => window.setTimeout(resolve, remaining))
    : Promise.resolve();
}

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<LoginToast | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setToast(null);
    setSubmitting(true);
    const startedAt = Date.now();

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload = await response.json();

      if (!response.ok) {
        const message = payload.detail ?? "Email atau kata sandi tidak benar.";
        await waitForMinimumDuration(startedAt, 500);
        setError(message);
        setToast({ kind: "error", title: "Login gagal", message });
        return;
      }

      setToast({
        kind: "success",
        title: "Login berhasil",
        message: "Mengalihkan kamu ke dashboard…",
      });
      await waitForMinimumDuration(startedAt, 350);
      await new Promise<void>((resolve) => window.setTimeout(resolve, 650));
      router.replace("/dashboard");
    } catch {
      const message = "Tidak dapat menghubungi layanan login.";
      await waitForMinimumDuration(startedAt, 500);
      setError(message);
      setToast({ kind: "error", title: "Login gagal", message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {toast ? (
        <div
          role={toast.kind === "error" ? "alert" : "status"}
          aria-live={toast.kind === "error" ? "assertive" : "polite"}
          className={`fixed right-4 top-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] items-start gap-3 rounded-xl border bg-background p-4 shadow-lg ${toast.kind === "success" ? "border-primary/30" : "border-destructive/30"}`}
        >
          {toast.kind === "success" ? (
            <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          ) : (
            <AlertCircle size={19} className="mt-0.5 shrink-0 text-destructive" aria-hidden="true" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">{toast.title}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{toast.message}</p>
          </div>
          <button
            type="button"
            className="rounded p-1 text-muted-foreground hover:bg-muted"
            onClick={() => setToast(null)}
            aria-label="Tutup notifikasi"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-2 p-6 pb-3">
          <div className="mb-2 grid size-12 place-items-center rounded-xl bg-secondary text-primary">
            <LogIn size={22} aria-hidden="true" />
          </div>
          <CardTitle className="text-xl">Masuk ke PETRA</CardTitle>
          <CardDescription>Gunakan akun LEMIGAS untuk membuka workspace analitik.</CardDescription>
        </CardHeader>
        <CardContent className="p-6 pt-3">
          <form onSubmit={handleSubmit} className="space-y-4" aria-busy={submitting}>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                placeholder="nama@lemigas.esdm.go.id"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={submitting}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Kata sandi</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Masukkan kata sandi"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={submitting}
                required
              />
            </div>
            {submitting ? (
              <div role="status" className="flex items-center gap-2 rounded-md border border-border bg-muted/40 px-3 py-2.5 text-sm text-muted-foreground">
                <LoaderCircle size={17} className="animate-spin text-primary" aria-hidden="true" />
                <span>Memeriksa akun dan menyiapkan sesi…</span>
              </div>
            ) : null}
            {error ? (
              <div role="alert" className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">
                <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            ) : null}
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? <LoaderCircle className="animate-spin" /> : <LogIn />}
              {submitting ? "Sedang masuk…" : "Masuk"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </>
  );
}

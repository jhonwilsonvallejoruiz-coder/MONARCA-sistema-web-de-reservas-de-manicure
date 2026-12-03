"use client";

import { Eye, EyeOff, Lock, LogIn, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";

import { Alert } from "@/components/ui/Feedback";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(
          data?.error ?? "No pudimos iniciar sesión. Intenta nuevamente.",
        );
        return;
      }

      router.replace(next);
      router.refresh();
    } catch {
      setError(
        "No pudimos conectar con el servidor. Revisa tu conexión e intenta de nuevo.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="space-y-2">
        <p className="eyebrow text-petrol">Acceso privado</p>
        <h1 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
          Inicia sesión
        </h1>
        <p className="text-sm leading-relaxed text-ink/55">
          Ingresa con tus credenciales para administrar las citas y la operación
          de Monarca.
        </p>
      </div>

      {error ? (
        <Alert tone="error" title="No pudimos iniciar sesión">
          {error}
        </Alert>
      ) : null}

      <Field label="Correo electrónico" htmlFor="email" required>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35"
            aria-hidden
          />
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            className="pl-11"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="tu@correo.com"
            required
          />
        </div>
      </Field>

      <Field label="Contraseña" htmlFor="password" required>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35"
            aria-hidden
          />
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            className="px-11"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••••••"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink/40 transition hover:text-petrol"
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden />
            ) : (
              <Eye className="h-4 w-4" aria-hidden />
            )}
          </button>
        </div>
      </Field>

      <Button type="submit" size="lg" fullWidth loading={loading}>
        <LogIn className="h-4 w-4" aria-hidden />
        Entrar al panel
      </Button>

      <p className="text-center text-[0.7rem] leading-relaxed text-ink/40">
        Si olvidaste tus credenciales, contacta al administrador del sistema.
      </p>
    </form>
  );
}

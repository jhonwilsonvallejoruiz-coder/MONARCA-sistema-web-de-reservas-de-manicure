"use client";

import Link from "next/link";
import { AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { Button, ButtonLink } from "@/components/ui/Button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col bg-beige">
      <div className="container-monarca flex items-center justify-between py-5">
        <Link href="/" aria-label="Ir al inicio">
          <Logo />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-ink/50 transition hover:text-petrol"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Inicio
        </Link>
      </div>

      <div className="container-monarca flex flex-1 items-center justify-center py-16">
        <div className="max-w-lg text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-terracotta/10 text-terracotta">
            <AlertTriangle className="h-7 w-7" aria-hidden />
          </span>
          <p className="eyebrow mt-6 justify-center text-terracotta">
            Algo salió mal
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight text-ink sm:text-5xl">
            No pudimos cargar esta página.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-ink/55">
            Puede ser un problema temporal de conexión. Intenta nuevamente o
            vuelve al inicio en un momento.
          </p>
          {error.digest ? (
            <p className="mt-3 font-mono text-[0.68rem] text-ink/30">
              Referencia: {error.digest}
            </p>
          ) : null}

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button onClick={reset} variant="primary">
              <RefreshCw className="h-4 w-4" aria-hidden />
              Reintentar
            </Button>
            <ButtonLink href="/" variant="outline">
              Volver al inicio
            </ButtonLink>
          </div>
        </div>
      </div>
    </main>
  );
}

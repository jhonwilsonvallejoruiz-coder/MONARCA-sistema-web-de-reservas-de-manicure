import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";

import { durationLabel } from "@/lib/date";
import { formatCurrency } from "@/lib/utils";
import type { ServiceDTO } from "@/types";

export function ServiceCard({
  service,
  priority = false,
}: {
  service: ServiceDTO;
  priority?: boolean;
}) {
  const image = service.imageUrl || "/images/service-placeholder.svg";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-ink/10 bg-white/75 shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:shadow-soft">
      <div className="relative aspect-[4/3] overflow-hidden bg-petrol-deep">
        <Image
          src={image}
          alt={service.name}
          fill
          priority={priority}
          unoptimized={image.endsWith(".svg")}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent" />
        <span className="absolute right-4 top-4 rounded-full border border-white/30 bg-ink/40 px-3 py-1 text-xs font-medium text-beige backdrop-blur">
          {formatCurrency(service.price)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-2xl leading-tight text-ink">
          {service.name}
        </h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-ink/60">
          {service.description}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4">
          <span className="inline-flex items-center gap-1.5 text-xs text-ink/55">
            <Clock className="h-3.5 w-3.5" aria-hidden />
            {durationLabel(service.durationMinutes)}
          </span>
          <Link
            href={`/reservar?service=${service.id}`}
            className="inline-flex items-center gap-1 text-[0.7rem] font-medium uppercase tracking-[0.18em] text-petrol transition-colors hover:text-terracotta"
          >
            Reservar
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}

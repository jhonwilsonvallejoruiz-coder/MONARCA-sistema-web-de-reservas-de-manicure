import type { AppointmentStatus } from "@prisma/client";

export const DAY_NAMES = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
] as const;

export const DAY_NAMES_SHORT = [
  "Dom",
  "Lun",
  "Mar",
  "Mié",
  "Jue",
  "Vie",
  "Sáb",
] as const;

export const APPOINTMENT_STATUS_META: Record<
  AppointmentStatus,
  { label: string; className: string; dot: string }
> = {
  PENDING: {
    label: "Pendiente",
    className: "border-terracotta/30 bg-terracotta/10 text-terracotta",
    dot: "bg-terracotta",
  },
  CONFIRMED: {
    label: "Confirmada",
    className: "border-petrol/30 bg-petrol/10 text-petrol",
    dot: "bg-petrol",
  },
  COMPLETED: {
    label: "Completada",
    className: "border-emerald-700/20 bg-emerald-700/10 text-emerald-800",
    dot: "bg-emerald-700",
  },
  CANCELLED: {
    label: "Cancelada",
    className: "border-red-700/20 bg-red-700/10 text-red-800",
    dot: "bg-red-700",
  },
  NO_SHOW: {
    label: "No asistió",
    className: "border-ink/20 bg-ink/5 text-ink/60",
    dot: "bg-ink/40",
  },
};

export const ACTIVE_APPOINTMENT_STATUSES: AppointmentStatus[] = [
  "PENDING",
  "CONFIRMED",
];

export const PUBLIC_NAV = [
  { label: "Inicio", href: "/" },
  { label: "Servicios", href: "/servicios" },
  { label: "Nosotros", href: "/nosotros" },
  { label: "Contacto", href: "/contacto" },
] as const;

export const BOOKING_TIME_ZONE = "America/Bogota";

import "server-only";

import { prisma } from "@/lib/prisma";
import { dbDateToKey } from "@/lib/date";
import { mapAppointment } from "@/features/appointments/appointments";
import type { AppointmentDTO, ClientDTO } from "@/types";

export async function listClients(search?: string): Promise<ClientDTO[]> {
  const term = search?.trim();
  const clients = await prisma.client.findMany({
    where: term
      ? {
          OR: [
            { fullName: { contains: term, mode: "insensitive" } },
            { phone: { contains: term } },
            { email: { contains: term, mode: "insensitive" } },
          ],
        }
      : undefined,
    include: {
      _count: { select: { appointments: true } },
      appointments: {
        orderBy: { appointmentDate: "desc" },
        take: 1,
        select: { appointmentDate: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 300,
  });

  return clients.map((client) => ({
    id: client.id,
    fullName: client.fullName,
    phone: client.phone,
    email: client.email,
    createdAt: client.createdAt.toISOString(),
    appointmentCount: client._count.appointments,
    lastAppointmentDate: client.appointments[0]
      ? dbDateToKey(client.appointments[0].appointmentDate)
      : null,
  }));
}

export async function getClientHistory(
  clientId: string,
): Promise<AppointmentDTO[]> {
  const appointments = await prisma.appointment.findMany({
    where: { clientId },
    include: { client: true, service: true, professional: true },
    orderBy: [{ appointmentDate: "desc" }, { startTime: "desc" }],
  });

  return appointments.map(mapAppointment);
}

export async function getClientById(clientId: string) {
  const client = await prisma.client.findUnique({ where: { id: clientId } });
  if (!client) return null;

  return {
    id: client.id,
    fullName: client.fullName,
    phone: client.phone,
    email: client.email,
    createdAt: client.createdAt.toISOString(),
  };
}

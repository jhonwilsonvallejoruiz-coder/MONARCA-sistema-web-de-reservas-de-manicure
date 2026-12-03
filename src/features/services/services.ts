import "server-only";

import type { Service } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type { ServiceDTO } from "@/types";

export function mapService(service: Service): ServiceDTO {
  return {
    id: service.id,
    name: service.name,
    description: service.description,
    price: Number(service.price),
    durationMinutes: service.durationMinutes,
    imageUrl: service.imageUrl,
    isActive: service.isActive,
    sortOrder: service.sortOrder,
  };
}

export async function getPublicServices(): Promise<ServiceDTO[]> {
  try {
    const services = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });

    return services.map(mapService);
  } catch {
    return [];
  }
}

export async function getAdminServices(): Promise<ServiceDTO[]> {
  const services = await prisma.service.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return services.map(mapService);
}

export async function getServiceById(id: string): Promise<ServiceDTO | null> {
  const service = await prisma.service.findUnique({ where: { id } });
  return service ? mapService(service) : null;
}

import "server-only";

import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { mapService } from "@/features/services/services";
import type { ServiceInput, ServiceUpdateInput } from "@/lib/validations/service";
import type { ServiceDTO } from "@/types";

export async function createService(input: ServiceInput): Promise<ServiceDTO> {
  const service = await prisma.service.create({
    data: {
      name: input.name,
      description: input.description,
      price: input.price,
      durationMinutes: input.durationMinutes,
      imageUrl: input.imageUrl,
      isActive: input.isActive,
      sortOrder: input.sortOrder,
    },
  });

  return mapService(service);
}

export async function updateService(
  id: string,
  input: ServiceUpdateInput,
): Promise<ServiceDTO | null> {
  const existing = await prisma.service.findUnique({ where: { id } });
  if (!existing) return null;

  const data: Prisma.ServiceUpdateInput = {};

  if (input.name !== undefined) data.name = input.name;
  if (input.description !== undefined) data.description = input.description;
  if (input.price !== undefined) data.price = input.price;
  if (input.durationMinutes !== undefined) {
    data.durationMinutes = input.durationMinutes;
  }
  if (input.imageUrl !== undefined) data.imageUrl = input.imageUrl;
  if (input.isActive !== undefined) data.isActive = input.isActive;
  if (input.sortOrder !== undefined) data.sortOrder = input.sortOrder;

  const service = await prisma.service.update({ where: { id }, data });
  return mapService(service);
}

export async function removeService(
  id: string,
): Promise<{ result: "deleted" | "deactivated" } | null> {
  const existing = await prisma.service.findUnique({ where: { id } });
  if (!existing) return null;

  const appointmentCount = await prisma.appointment.count({
    where: { serviceId: id },
  });

  if (appointmentCount > 0) {
    await prisma.service.update({
      where: { id },
      data: { isActive: false },
    });
    return { result: "deactivated" };
  }

  await prisma.service.delete({ where: { id } });
  return { result: "deleted" };
}

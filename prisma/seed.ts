import { loadEnvConfig } from "@next/env";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

loadEnvConfig(process.cwd());

const prisma = new PrismaClient();

type SeedService = {
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  imageUrl: string;
  sortOrder: number;
};

const services: SeedService[] = [
  {
    name: "Manicure clásico",
    description:
      "Limpieza, limado, cutícula y esmaltado tradicional para unas manos impecables.",
    price: 45000,
    durationMinutes: 45,
    imageUrl: "/images/service-clasico.svg",
    sortOrder: 1,
  },
  {
    name: "Manicure semipermanente",
    description:
      "Esmaltado de larga duración con acabado brillante y secado en cabina LED.",
    price: 70000,
    durationMinutes: 60,
    imageUrl: "/images/service-semipermanente.svg",
    sortOrder: 2,
  },
  {
    name: "Uñas acrílicas",
    description:
      "Extensión y esculpido a medida con acabado elegante y resistente.",
    price: 110000,
    durationMinutes: 90,
    imageUrl: "/images/service-acrilicas.svg",
    sortOrder: 3,
  },
  {
    name: "Pedicure spa",
    description:
      "Ritual completo de exfoliación, hidratación y masaje para tus pies.",
    price: 80000,
    durationMinutes: 70,
    imageUrl: "/images/service-pedicure.svg",
    sortOrder: 4,
  },
  {
    name: "Pedicure clásico",
    description:
      "Cuidado esencial de pies con limpieza, corte y esmaltado tradicional.",
    price: 50000,
    durationMinutes: 50,
    imageUrl: "/images/service-pedicure-clasico.svg",
    sortOrder: 5,
  },
  {
    name: "Retiro y cuidado express",
    description:
      "Retiro seguro de esmalte, hidratación y limpieza exprés para renovar tus unas.",
    price: 30000,
    durationMinutes: 30,
    imageUrl: "/images/service-retiro.svg",
    sortOrder: 6,
  },
];

function todayKeyBogota(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "00";

  return `${get("year")}-${get("month")}-${get("day")}`;
}

function addDaysToKey(dateKey: string, days: number): string {
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function nextWorkingDay(offset = 1): string {
  let dateKey = addDaysToKey(todayKeyBogota(), offset);
  let guard = 0;

  while (new Date(`${dateKey}T00:00:00.000Z`).getUTCDay() === 0 && guard < 7) {
    dateKey = addDaysToKey(dateKey, 1);
    guard += 1;
  }

  return dateKey;
}

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? "";
  const adminName = process.env.ADMIN_NAME ?? "Administrador Monarca";

  if (!adminEmail || !adminPassword) {
    throw new Error(
      "Configura ADMIN_EMAIL y ADMIN_PASSWORD en tu archivo .env antes de ejecutar el seed.",
    );
  }

  if (adminPassword.length < 8) {
    throw new Error("ADMIN_PASSWORD debe tener al menos 8 caracteres.");
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      passwordHash,
      role: "ADMIN",
      isActive: true,
    },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: "ADMIN",
    },
  });

  let professional = await prisma.professional.findFirst({
    orderBy: { createdAt: "asc" },
  });

  if (!professional) {
    professional = await prisma.professional.create({
      data: {
        name: "Equipo Monarca",
        title: "Manicure & Pedicure",
        userId: admin.id,
      },
    });
  } else if (!professional.userId) {
    professional = await prisma.professional.update({
      where: { id: professional.id },
      data: { userId: admin.id },
    });
  }

  await prisma.businessSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      businessName: "Monarca",
      tagline: "Manicure & Pedicure",
      phone: "",
      whatsapp: "",
      email: "",
      address: "Dirección pendiente de configurar",
      instagram: "",
      facebook: "",
      tiktok: "",
      slotIntervalMinutes: 15,
      bufferMinutes: 10,
      minNoticeMinutes: 120,
      maxAdvanceDays: 60,
      timezone: "America/Bogota",
    },
  });

  for (let dayOfWeek = 0; dayOfWeek < 7; dayOfWeek += 1) {
    const isSunday = dayOfWeek === 0;

    await prisma.businessHour.upsert({
      where: { dayOfWeek },
      update: {},
      create: {
        dayOfWeek,
        openingTime: "09:00",
        closingTime: "19:00",
        breakStart: isSunday ? null : "13:00",
        breakEnd: isSunday ? null : "14:00",
        isActive: !isSunday,
      },
    });
  }

  for (const service of services) {
    const existing = await prisma.service.findFirst({
      where: { name: service.name },
    });

    if (!existing) {
      await prisma.service.create({
        data: {
          name: service.name,
          description: service.description,
          price: service.price,
          durationMinutes: service.durationMinutes,
          imageUrl: service.imageUrl,
          sortOrder: service.sortOrder,
          isActive: true,
        },
      });
    }
  }

  if (process.env.SEED_DEMO_DATA === "true") {
    const demoClients = [
      { fullName: "Clienta de prueba Uno", phone: "+573000000001" },
      { fullName: "Clienta de prueba Dos", phone: "+573000000002" },
    ];

    const clients = [];

    for (const demo of demoClients) {
      const client = await prisma.client.upsert({
        where: { phone: demo.phone },
        update: {},
        create: demo,
      });
      clients.push(client);
    }

    const firstService = await prisma.service.findFirst({
      where: { name: "Manicure semipermanente" },
    });
    const secondService = await prisma.service.findFirst({
      where: { name: "Pedicure spa" },
    });

    const demoDate = nextWorkingDay(1);

    const demos = [
      {
        code: "MON-DEMO01",
        clientId: clients[0].id,
        serviceId: firstService?.id,
        startTime: "10:00",
        endTime: "11:00",
        price: firstService?.price ?? 70000,
        durationMinutes: 60,
        status: "CONFIRMED" as const,
      },
      {
        code: "MON-DEMO02",
        clientId: clients[1].id,
        serviceId: secondService?.id,
        startTime: "14:30",
        endTime: "15:40",
        price: secondService?.price ?? 80000,
        durationMinutes: 70,
        status: "PENDING" as const,
      },
    ];

    for (const demo of demos) {
      if (!demo.serviceId) continue;

      const existing = await prisma.appointment.findUnique({
        where: { code: demo.code },
      });

      const isActive =
        demo.status === "PENDING" || demo.status === "CONFIRMED";

      if (!existing) {
        await prisma.appointment.create({
          data: {
            code: demo.code,
            clientId: demo.clientId,
            serviceId: demo.serviceId,
            professionalId: professional.id,
            appointmentDate: new Date(`${demoDate}T00:00:00.000Z`),
            startTime: demo.startTime,
            endTime: demo.endTime,
            slotKey: isActive ? demo.startTime : null,
            price: demo.price,
            durationMinutes: demo.durationMinutes,
            status: demo.status,
            notes: "Reserva de demostración creada por el seed.",
          },
        });
      } else if (isActive && existing.slotKey !== demo.startTime) {
        await prisma.appointment.update({
          where: { id: existing.id },
          data: { slotKey: demo.startTime },
        });
      }
    }
  }

  console.log("Seed completado.");
  console.log(`Administrador: ${admin.email}`);
  console.log(`Profesional: ${professional.name}`);
  console.log(`Servicios verificados: ${services.length}`);
}

main()
  .catch((error) => {
    console.error("Error ejecutando el seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import type { AppointmentStatus } from "@prisma/client";

export type ServiceDTO = {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  imageUrl: string | null;
  isActive: boolean;
  sortOrder: number;
};

export type ClientDTO = {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  createdAt: string;
  appointmentCount?: number;
  lastAppointmentDate?: string | null;
};

export type AppointmentServiceDTO = {
  id: string;
  name: string;
  durationMinutes: number;
};

export type AppointmentClientDTO = {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
};

export type AppointmentDTO = {
  id: string;
  code: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  price: number;
  durationMinutes: number;
  status: AppointmentStatus;
  notes: string | null;
  createdAt: string;
  client: AppointmentClientDTO;
  service: AppointmentServiceDTO;
  professional: { id: string; name: string };
};

export type AvailabilitySlot = {
  startTime: string;
  endTime: string;
  label: string;
};

export type AvailabilityResult = {
  date: string;
  serviceId: string;
  serviceName: string;
  durationMinutes: number;
  slots: AvailabilitySlot[];
  isOpen: boolean;
  reason: string | null;
  minNoticeMinutes: number;
};

export type BusinessSettingsDTO = {
  id: string;
  businessName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  slotIntervalMinutes: number;
  bufferMinutes: number;
  minNoticeMinutes: number;
  maxAdvanceDays: number;
  timezone: string;
};

export type BusinessHourDTO = {
  id?: string;
  dayOfWeek: number;
  openingTime: string;
  closingTime: string;
  breakStart: string | null;
  breakEnd: string | null;
  isActive: boolean;
};

export type BlockedDateDTO = {
  id: string;
  date: string;
  reason: string | null;
  createdAt: string;
};

export type DashboardStats = {
  todayCount: number;
  pendingCount: number;
  confirmedCount: number;
  cancelledCount: number;
  completedCount: number;
  estimatedRevenue: number;
  confirmedRevenue: number;
  clientCount: number;
  serviceCount: number;
  upcoming: AppointmentDTO[];
  lastSevenDays: { date: string; count: number }[];
};

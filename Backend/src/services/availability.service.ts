
import { prisma } from "../config/database.js";

// Add working hours for a doctor
export async function createAvailability(data: {
  doctorId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotDurationMinutes?: number;
}) {
  const doctor = await prisma.doctor.findUnique({
    where: { id: data.doctorId }
  });

  if (!doctor) {
    throw new Error("Doctor not found");
  }

  return prisma.doctorAvailability.create({
    data: {
      doctorId: data.doctorId,
      dayOfWeek: data.dayOfWeek,
      startTime: data.startTime,
      endTime: data.endTime,
      slotDurationMinutes: data.slotDurationMinutes ?? 30
    }
  });
}

// Get all availability schedules for a doctor
export async function getDoctorAvailability(doctorId: string) {
  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId }
  });

  if (!doctor) {
    throw new Error("Doctor not found");
  }

  return prisma.doctorAvailability.findMany({
    where: { doctorId },
    orderBy: {
      dayOfWeek: "asc"
    }
  });
}

// Update a doctor's working hours
export async function updateAvailability(
  id: string,
  data: {
    dayOfWeek?: number;
    startTime?: string;
    endTime?: string;
    slotDurationMinutes?: number;
  }
) {
  const availability = await prisma.doctorAvailability.findUnique({
    where: { id }
  });

  if (!availability) {
    throw new Error("Availability schedule not found");
  }

  return prisma.doctorAvailability.update({
    where: { id },
    data
  });
}

// Activate or deactivate a working schedule
export async function updateAvailabilityStatus(
  id: string,
  isActive: boolean
) {
  const availability = await prisma.doctorAvailability.findUnique({
    where: { id }
  });

  if (!availability) {
    throw new Error("Availability schedule not found");
  }

  return prisma.doctorAvailability.update({
    where: { id },
    data: { isActive }
  });
}

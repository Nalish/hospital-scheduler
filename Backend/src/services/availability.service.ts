
import { prisma } from "../config/database.js";

// Check whether a doctor already has an overlapping active schedule
async function checkAvailabilityOverlap(data: {
  doctorId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  excludeId?: string;
}) {
  const overlappingSchedule =
    await prisma.doctorAvailability.findFirst({
      where: {
        doctorId: data.doctorId,
        dayOfWeek: data.dayOfWeek,
        isActive: true,

        // Exclude the current schedule when updating
        ...(data.excludeId
          ? { id: { not: data.excludeId } }
          : {}),

        // Detect overlapping time ranges
        startTime: {
          lt: data.endTime
        },
        endTime: {
          gt: data.startTime
        }
      }
    });

  if (overlappingSchedule) {
    throw new Error(
      "This doctor already has an active availability schedule that overlaps with the selected time."
    );
  }
}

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

  await checkAvailabilityOverlap({
    doctorId: data.doctorId,
    dayOfWeek: data.dayOfWeek,
    startTime: data.startTime,
    endTime: data.endTime
  });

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

  const updatedDay = data.dayOfWeek ?? availability.dayOfWeek;
  const updatedStart = data.startTime ?? availability.startTime;
  const updatedEnd = data.endTime ?? availability.endTime;

  // Only active schedules should block other schedules
  if (availability.isActive) {
    await checkAvailabilityOverlap({
      doctorId: availability.doctorId,
      dayOfWeek: updatedDay,
      startTime: updatedStart,
      endTime: updatedEnd,
      excludeId: id
    });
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

  // Check for overlapping schedules before activating
  if (isActive) {
    await checkAvailabilityOverlap({
      doctorId: availability.doctorId,
      dayOfWeek: availability.dayOfWeek,
      startTime: availability.startTime,
      endTime: availability.endTime,
      excludeId: id
    });
  }

  return prisma.doctorAvailability.update({
    where: { id },
    data: { isActive }
  });
}


// Delete a doctor's availability schedule
export async function deleteAvailability(id: string) {
  const availability = await prisma.doctorAvailability.findUnique({
    where: { id }
  });

  if (!availability) {
    throw new Error("Availability schedule not found");
  }

  return prisma.doctorAvailability.delete({
    where: { id }
  });
}

import { prisma } from "../config/database.js";

// Convert a date into Nairobi local date and time components
function getNairobiDateParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  const weekdays: Record<string, number> = {
    Sunday: 0,
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
    Friday: 5,
    Saturday: 6
  };

  return {
    dayOfWeek: weekdays[values.weekday],
    time: `${values.hour}:${values.minute}`,
    minute: Number(values.minute)
  };
}

// Book an appointment
export async function bookAppointment(data: {
  patientUserId: string;
  doctorId: string;
  startAt: string;
  reason?: string;
}) {
  const startAt = new Date(data.startAt);

  if (Number.isNaN(startAt.getTime())) {
    throw new Error("Invalid appointment date");
  }

  if (startAt <= new Date()) {
    throw new Error("Appointment must be scheduled in the future");
  }

  const patient = await prisma.patient.findUnique({
    where: { userId: data.patientUserId }
  });

  if (!patient) {
    throw new Error("Patient profile not found");
  }

  const doctor = await prisma.doctor.findUnique({
    where: { id: data.doctorId },
    include: {
      user: true
    }
  });

  if (!doctor || !doctor.user.isActive) {
    throw new Error("Doctor not found or inactive");
  }

  if (!doctor.isAvailable) {
    throw new Error("Doctor is currently unavailable");
  }

  // Determine the appointment day and time in Nairobi
  const localDate = getNairobiDateParts(startAt);

  if (startAt.getUTCSeconds() !== 0 || startAt.getUTCMilliseconds() !== 0) {
    throw new Error("Appointment time must be on a whole minute");
  }

  const schedules = await prisma.doctorAvailability.findMany({
    where: {
      doctorId: data.doctorId,
      dayOfWeek: localDate.dayOfWeek,
      isActive: true
    }
  });

  // Find a schedule that can accommodate the appointment
  const matchingSchedule = schedules.find((schedule) => {
    const [startHour, startMinute] = schedule.startTime.split(":").map(Number);
    const [endHour, endMinute] = schedule.endTime.split(":").map(Number);

    const scheduleStart = startHour * 60 + startMinute;
    const scheduleEnd = endHour * 60 + endMinute;

    const appointmentStart =
      Number(localDate.time.split(":")[0]) * 60 + localDate.minute;

    const appointmentEnd =
      appointmentStart + schedule.slotDurationMinutes;

    return (
      appointmentStart >= scheduleStart &&
      appointmentEnd <= scheduleEnd &&
      (appointmentStart - scheduleStart) % schedule.slotDurationMinutes === 0
    );
  });

  if (!matchingSchedule) {
    throw new Error("Doctor is not available at the requested time");
  }

  const endAt = new Date(
    startAt.getTime() + matchingSchedule.slotDurationMinutes * 60 * 1000
  );

  // Check for overlapping appointments
  const conflictingAppointment = await prisma.appointment.findFirst({
    where: {
      doctorId: data.doctorId,
      status: {
        in: ["PENDING", "CONFIRMED", "RESCHEDULED"]
      },
      startAt: {
        lt: endAt
      },
      endAt: {
        gt: startAt
      }
    }
  });

  if (conflictingAppointment) {
    throw new Error("This appointment slot is already booked");
  }

  return prisma.appointment.create({
    data: {
      patientId: patient.id,
      doctorId: data.doctorId,
      startAt,
      endAt,
      reason: data.reason,
      status: "PENDING"
    },
    include: {
      doctor: {
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true
            }
          },
          department: true
        }
      },
      patient: {
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      }
    }
  });
}

// Get appointments belonging to a patient
export async function getPatientAppointments(patientUserId: string) {
  const patient = await prisma.patient.findUnique({
    where: { userId: patientUserId }
  });

  if (!patient) {
    throw new Error("Patient profile not found");
  }

  return prisma.appointment.findMany({
    where: {
      patientId: patient.id
    },
    include: {
      doctor: {
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true
            }
          },
          department: true
        }
      }
    },
    orderBy: {
      startAt: "desc"
    }
  });
}

// Get appointments assigned to a doctor
export async function getDoctorAppointments(doctorUserId: string) {
  const doctor = await prisma.doctor.findUnique({
    where: { userId: doctorUserId }
  });

  if (!doctor) {
    throw new Error("Doctor profile not found");
  }

  return prisma.appointment.findMany({
    where: {
      doctorId: doctor.id
    },
    include: {
      patient: {
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
              phone: true
            }
          }
        }
      }
    },
    orderBy: {
      startAt: "asc"
    }
  });
}

// Admin retrieves all appointments
export async function getAllAppointments() {
  return prisma.appointment.findMany({
    include: {
      patient: {
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true
            }
          }
        }
      },
      doctor: {
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true
            }
          },
          department: true
        }
      }
    },
    orderBy: {
      startAt: "desc"
    }
  });
}

// Update appointment status
export async function updateAppointmentStatus(
  appointmentId: string,
  status: "CONFIRMED" | "REJECTED" | "CANCELLED" | "COMPLETED",
  reviewedById?: string
) {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId }
  });

  if (!appointment) {
    throw new Error("Appointment not found");
  }

  if (appointment.status === "CANCELLED" ||
      appointment.status === "REJECTED" ||
      appointment.status === "COMPLETED") {
    throw new Error("This appointment can no longer be updated");
  }

  return prisma.appointment.update({
    where: { id: appointmentId },
    data: {
      status,
      reviewedById
    }
  });
}


import { prisma } from "../config/database.js";

// Create a medical record
export async function createMedicalRecord(data: {
  doctorUserId: string;
  appointmentId: string;
  symptoms?: string;
  diagnosis: string;
  treatment?: string;
  consultationNotes?: string;
  followUpDate?: string;
}) {
  // Find the doctor using the authenticated user ID
  const doctor = await prisma.doctor.findUnique({
    where: {
      userId: data.doctorUserId
    }
  });

  if (!doctor) {
    throw new Error("Doctor profile not found");
  }

  // Find the appointment
  const appointment = await prisma.appointment.findUnique({
    where: {
      id: data.appointmentId
    }
  });

  if (!appointment) {
    throw new Error("Appointment not found");
  }

  // Ensure the appointment belongs to this doctor
  if (appointment.doctorId !== doctor.id) {
    throw new Error("You are not authorized to access this appointment");
  }

  // Only confirmed or completed appointments can have medical records
  if (!["CONFIRMED", "COMPLETED"].includes(appointment.status)) {
    throw new Error("Medical records can only be created for confirmed or completed appointments");
  }

  // Check whether a record already exists
  const existingRecord = await prisma.medicalRecord.findUnique({
    where: {
      appointmentId: data.appointmentId
    }
  });

  if (existingRecord) {
    throw new Error("A medical record already exists for this appointment");
  }

  // Validate follow-up date
  let followUpDate: Date | undefined;

  if (data.followUpDate) {
    followUpDate = new Date(data.followUpDate);

    if (Number.isNaN(followUpDate.getTime())) {
      throw new Error("Invalid follow-up date");
    }
  }

  return prisma.medicalRecord.create({
    data: {
      appointmentId: data.appointmentId,
      doctorId: doctor.id,
      symptoms: data.symptoms,
      diagnosis: data.diagnosis,
      treatment: data.treatment,
      consultationNotes: data.consultationNotes,
      followUpDate
    },
    include: {
      appointment: {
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
          }
        }
      }
    }
  });
}

// Get all medical records belonging to a patient
export async function getPatientMedicalRecords(patientUserId: string) {
  const patient = await prisma.patient.findUnique({
    where: {
      userId: patientUserId
    }
  });

  if (!patient) {
    throw new Error("Patient profile not found");
  }

  return prisma.medicalRecord.findMany({
    where: {
      appointment: {
        patientId: patient.id
      }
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
      },
      appointment: {
        select: {
          id: true,
          startAt: true,
          status: true
        }
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  });
}

// Get all medical records created by a doctor
export async function getDoctorMedicalRecords(doctorUserId: string) {
  const doctor = await prisma.doctor.findUnique({
    where: {
      userId: doctorUserId
    }
  });

  if (!doctor) {
    throw new Error("Doctor profile not found");
  }

  return prisma.medicalRecord.findMany({
    where: {
      doctorId: doctor.id
    },
    include: {
      appointment: {
        include: {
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
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  });
}

// Get a specific medical record for an authorized user
export async function getMedicalRecordById(
  recordId: string,
  userId: string,
  userRole: "PATIENT" | "DOCTOR"
) {
  const record = await prisma.medicalRecord.findUnique({
    where: {
      id: recordId
    },
    include: {
      appointment: {
        include: {
          patient: true
        }
      },
      doctor: true
    }
  });

  if (!record) {
    throw new Error("Medical record not found");
  }

  if (
    userRole === "PATIENT" &&
    record.appointment.patient.userId !== userId
  ) {
    throw new Error("You are not authorized to view this medical record");
  }

  if (
    userRole === "DOCTOR" &&
    record.doctor.userId !== userId
  ) {
    throw new Error("You are not authorized to view this medical record");
  }

  return record;
}

// Update an existing medical record
export async function updateMedicalRecord(
  recordId: string,
  doctorUserId: string,
  data: {
    symptoms?: string;
    diagnosis?: string;
    treatment?: string;
    consultationNotes?: string;
    followUpDate?: string | null;
  }
) {
  const doctor = await prisma.doctor.findUnique({
    where: {
      userId: doctorUserId
    }
  });

  if (!doctor) {
    throw new Error("Doctor profile not found");
  }

  const record = await prisma.medicalRecord.findUnique({
    where: {
      id: recordId
    }
  });

  if (!record) {
    throw new Error("Medical record not found");
  }

  if (record.doctorId !== doctor.id) {
    throw new Error("You are not authorized to update this medical record");
  }

  let followUpDate: Date | null | undefined;

  if (data.followUpDate === null) {
    followUpDate = null;
  } else if (data.followUpDate !== undefined) {
    followUpDate = new Date(data.followUpDate);

    if (Number.isNaN(followUpDate.getTime())) {
      throw new Error("Invalid follow-up date");
    }
  }

  return prisma.medicalRecord.update({
    where: {
      id: recordId
    },
    data: {
      symptoms: data.symptoms,
      diagnosis: data.diagnosis,
      treatment: data.treatment,
      consultationNotes: data.consultationNotes,
      followUpDate
    }
  });
}


// Get all medical records (Admin)
export async function getAllMedicalRecords() {
  return prisma.medicalRecord.findMany({
    include: {
      doctor: {
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          department: true,
        },
      },
      appointment: {
        include: {
          patient: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

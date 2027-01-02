
import { prisma } from "../config/database.js";

type PrescriptionItemInput = {
  medicationName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
};

type CreatePrescriptionInput = {
  doctorUserId: string;
  medicalRecordId: string;
  notes?: string;
  items: PrescriptionItemInput[];
};

type UpdatePrescriptionInput = {
  notes?: string;
  items?: PrescriptionItemInput[];
};

// Shared fields returned with prescriptions
const prescriptionInclude = {
  items: true,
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
  medicalRecord: {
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
    }
  }
} as const;

// Create a prescription
export async function createPrescription(
  data: CreatePrescriptionInput
) {
  const doctor = await prisma.doctor.findUnique({
    where: {
      userId: data.doctorUserId
    }
  });

  if (!doctor) {
    throw new Error("Doctor profile not found");
  }

  const medicalRecord = await prisma.medicalRecord.findUnique({
    where: {
      id: data.medicalRecordId
    }
  });

  if (!medicalRecord) {
    throw new Error("Medical record not found");
  }

  if (medicalRecord.doctorId !== doctor.id) {
    throw new Error("You can only prescribe for your own medical records");
  }

  if (!data.items || data.items.length === 0) {
    throw new Error("At least one medication is required");
  }

  return prisma.prescription.create({
    data: {
      medicalRecordId: data.medicalRecordId,
      doctorId: doctor.id,
      notes: data.notes,
      items: {
        create: data.items.map((item) => ({
          medicationName: item.medicationName,
          dosage: item.dosage,
          frequency: item.frequency,
          duration: item.duration,
          instructions: item.instructions
        }))
      }
    },
    include: prescriptionInclude
  });
}

// Get prescriptions belonging to a patient
export async function getPatientPrescriptions(
  patientUserId: string
) {
  return prisma.prescription.findMany({
    where: {
      medicalRecord: {
        appointment: {
          patient: {
            userId: patientUserId
          }
        }
      }
    },
    include: prescriptionInclude,
    orderBy: {
      createdAt: "desc"
    }
  });
}

// Get prescriptions issued by a doctor
export async function getDoctorPrescriptions(
  doctorUserId: string
) {
  const doctor = await prisma.doctor.findUnique({
    where: {
      userId: doctorUserId
    }
  });

  if (!doctor) {
    throw new Error("Doctor profile not found");
  }

  return prisma.prescription.findMany({
    where: {
      doctorId: doctor.id
    },
    include: prescriptionInclude,
    orderBy: {
      createdAt: "desc"
    }
  });
}

// Get one prescription with ownership verification
export async function getPrescriptionById(
  prescriptionId: string,
  userId: string,
  role: "PATIENT" | "DOCTOR"
) {
  const prescription = await prisma.prescription.findUnique({
    where: {
      id: prescriptionId
    },
    include: prescriptionInclude
  });

  if (!prescription) {
    throw new Error("Prescription not found");
  }

  if (role === "PATIENT") {
    const patientUserId =
      prescription.medicalRecord.appointment.patient.userId;

    if (patientUserId !== userId) {
      throw new Error("You are not authorized to view this prescription");
    }
  }

  if (role === "DOCTOR") {
    const doctorUserId = await prisma.doctor.findUnique({
      where: {
        id: prescription.doctorId
      },
      select: {
        userId: true
      }
    });

    if (!doctorUserId || doctorUserId.userId !== userId) {
      throw new Error("You are not authorized to view this prescription");
    }
  }

  return prescription;
}

// Update a prescription
export async function updatePrescription(
  prescriptionId: string,
  doctorUserId: string,
  data: UpdatePrescriptionInput
) {
  const doctor = await prisma.doctor.findUnique({
    where: {
      userId: doctorUserId
    }
  });

  if (!doctor) {
    throw new Error("Doctor profile not found");
  }

  const existingPrescription = await prisma.prescription.findFirst({
    where: {
      id: prescriptionId,
      doctorId: doctor.id
    }
  });

  if (!existingPrescription) {
    throw new Error("Prescription not found or access denied");
  }

  if (existingPrescription.status !== "ACTIVE") {
    throw new Error("Only active prescriptions can be updated");
  }

  if (data.items && data.items.length === 0) {
    throw new Error("A prescription must contain at least one medication");
  }

  return prisma.prescription.update({
    where: {
      id: prescriptionId
    },
    data: {
      ...(data.notes !== undefined && {
        notes: data.notes
      }),

      ...(data.items !== undefined && {
        items: {
          deleteMany: {},
          create: data.items.map((item) => ({
            medicationName: item.medicationName,
            dosage: item.dosage,
            frequency: item.frequency,
            duration: item.duration,
            instructions: item.instructions
          }))
        }
      })
    },
    include: prescriptionInclude
  });
}

// Cancel a prescription
export async function cancelPrescription(
  prescriptionId: string,
  doctorUserId: string
) {
  const doctor = await prisma.doctor.findUnique({
    where: {
      userId: doctorUserId
    }
  });

  if (!doctor) {
    throw new Error("Doctor profile not found");
  }

  const prescription = await prisma.prescription.findFirst({
    where: {
      id: prescriptionId,
      doctorId: doctor.id
    }
  });

  if (!prescription) {
    throw new Error("Prescription not found or access denied");
  }

  if (prescription.status !== "ACTIVE") {
    throw new Error("Only active prescriptions can be cancelled");
  }

  return prisma.prescription.update({
    where: {
      id: prescriptionId
    },
    data: {
      status: "CANCELLED"
    },
    include: prescriptionInclude
  });
}
// Get all prescriptions (Admin)
export async function getAllPrescriptions() {
  return prisma.prescription.findMany({
    include: prescriptionInclude,
    orderBy: {
      createdAt: "desc",
    },
  });
}

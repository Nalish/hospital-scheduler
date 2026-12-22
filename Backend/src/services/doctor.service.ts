
import bcrypt from "bcrypt";
import { prisma } from "../config/database.js";

// Register a doctor and create their login account
export async function createDoctor(data: {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
  departmentId: string;
  specialization: string;
  licenseNumber: string;
  consultationFee?: number;
  bio?: string;
}) {
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email }
  });

  if (existingUser) {
    throw new Error("An account with this email already exists");
  }

  const existingLicense = await prisma.doctor.findUnique({
    where: { licenseNumber: data.licenseNumber }
  });

  if (existingLicense) {
    throw new Error("A doctor with this license number already exists");
  }

  const department = await prisma.department.findFirst({
    where: {
      id: data.departmentId,
      isActive: true
    }
  });

  if (!department) {
    throw new Error("Department not found or inactive");
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        passwordHash,
        role: "DOCTOR"
      }
    });

    const doctor = await tx.doctor.create({
      data: {
        userId: user.id,
        departmentId: data.departmentId,
        specialization: data.specialization,
        licenseNumber: data.licenseNumber,
        consultationFee: data.consultationFee,
        bio: data.bio
      },
      include: {
        department: true
      }
    });

    return {
      id: doctor.id,
      userId: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      specialization: doctor.specialization,
      licenseNumber: doctor.licenseNumber,
      consultationFee: doctor.consultationFee,
      bio: doctor.bio,
      department: doctor.department
    };
  });
}

// Get all doctors
export async function getAllDoctors() {
  return prisma.doctor.findMany({
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          isActive: true
        }
      },
      department: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });
}

// Get one doctor by ID
export async function getDoctorById(id: string) {
  return prisma.doctor.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          isActive: true
        }
      },
      department: true,
      availability: true
    }
  });
}

// Update doctor information
export async function updateDoctor(
  id: string,
  data: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    departmentId?: string;
    specialization?: string;
    licenseNumber?: string;
    consultationFee?: number;
    bio?: string;
  }
) {
  const doctor = await prisma.doctor.findUnique({
    where: { id }
  });

  if (!doctor) {
    throw new Error("Doctor not found");
  }

  if (data.departmentId) {
    const department = await prisma.department.findFirst({
      where: {
        id: data.departmentId,
        isActive: true
      }
    });

    if (!department) {
      throw new Error("Department not found or inactive");
    }
  }

  return prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: doctor.userId },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone
      }
    });

    return tx.doctor.update({
      where: { id },
      data: {
        departmentId: data.departmentId,
        specialization: data.specialization,
        licenseNumber: data.licenseNumber,
        consultationFee: data.consultationFee,
        bio: data.bio
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true
          }
        },
        department: true
      }
    });
  });
}

// Activate or deactivate a doctor's account
export async function updateDoctorStatus(
  id: string,
  isActive: boolean
) {
  const doctor = await prisma.doctor.findUnique({
    where: { id }
  });

  if (!doctor) {
    throw new Error("Doctor not found");
  }

  return prisma.user.update({
    where: { id: doctor.userId },
    data: { isActive },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      isActive: true
    }
  });
}

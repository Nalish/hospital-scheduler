
import { prisma } from "../config/database.js";

// CREATE DEPARTMENT
export async function createDepartment(data: {
  name: string;
  description?: string;
}) {
  return prisma.department.create({
    data: {
      name: data.name,
      description: data.description,
    },
  });
}

// GET ALL DEPARTMENTS
export async function getAllDepartments() {
  return prisma.department.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });
}

// GET DEPARTMENT BY ID
export async function getDepartmentById(id: string) {
  return prisma.department.findUnique({
    where: { id },
    include: {
      doctors: {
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
  });
}

// UPDATE DEPARTMENT
export async function updateDepartment(
  id: string,
  data: {
    name?: string;
    description?: string;
  }
) {
  return prisma.department.update({
    where: { id },
    data,
  });
}

// DEACTIVATE DEPARTMENT
export async function deactivateDepartment(id: string) {
  return prisma.department.update({
    where: { id },
    data: {
      isActive: false,
    },
  });
}

// ACTIVATE DEPARTMENT
export async function activateDepartment(id: string) {
  return prisma.department.update({
    where: { id },
    data: {
      isActive: true,
    },
  });
}

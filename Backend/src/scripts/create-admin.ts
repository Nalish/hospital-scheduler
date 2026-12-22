
import "dotenv/config";
import bcrypt from "bcrypt";
import { prisma } from "../config/database.js";

async function createAdmin() {
  const firstName = process.env.ADMIN_FIRST_NAME;
  const lastName = process.env.ADMIN_LAST_NAME;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!firstName || !lastName || !email || !password) {
    throw new Error("Admin environment variables are missing");
  }

  if (password.length < 12) {
    throw new Error("Admin password must be at least 12 characters");
  }

  // Check whether the email already exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new Error(
      "An account with this email already exists. No changes were made."
    );
  }

  // Hash password using the same approach as patient registration
  const passwordHash = await bcrypt.hash(password, 12);

  // Create administrator account
  const admin = await prisma.user.create({
    data: {
      firstName,
      lastName,
      email,
      passwordHash,
      role: "ADMIN",
      isActive: true,
    },
  });

  console.log("Administrator created successfully!");
  console.log({
    id: admin.id,
    name: `${admin.firstName} ${admin.lastName}`,
    email: admin.email,
    role: admin.role,
  });
}

createAdmin()
  .catch((error) => {
    console.error("Failed to create administrator:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

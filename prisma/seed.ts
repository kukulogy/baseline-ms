import "dotenv/config";

import { PrismaClient, Role } from "@prisma/client";

import { hashPassword } from "../src/utils/password";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminFirstName = process.env.ADMIN_FIRST_NAME ?? "System";
  const adminLastName = process.env.ADMIN_LAST_NAME ?? "Admin";

  if (!adminEmail || !adminPassword) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required for seeding.");
  }

  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail.toLowerCase() }
  });

  if (existingAdmin) {
    console.log(`Admin user already exists for ${adminEmail}.`);
    return;
  }

  const passwordHash = await hashPassword(adminPassword);

  await prisma.user.create({
    data: {
      email: adminEmail.toLowerCase(),
      password: passwordHash,
      firstName: adminFirstName,
      lastName: adminLastName,
      role: Role.ADMIN
    }
  });

  console.log(`Admin user created for ${adminEmail}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/db";

dotenv.config();

async function bootstrapAdmin() {
  const email = (process.env.ADMIN_INITIAL_EMAIL || process.env.ADMIN_EMAIL || "admin@newdigitalphotos.com").trim().toLowerCase();
  const password = process.env.ADMIN_INITIAL_PASSWORD || process.env.ADMIN_PASSWORD;
  const fullName = (process.env.ADMIN_INITIAL_NAME || "Admin Manager").trim();
  const phone = (process.env.ADMIN_INITIAL_PHONE || "+91 99999 99999").trim();

  if (!password || password.trim().length < 8) {
    console.error("ERROR: ADMIN_PASSWORD environment variable is required and must be at least 8 characters long.");
    console.error("Usage example:");
    console.error("  ADMIN_EMAIL=\"admin@newdigitalphotos.com\" ADMIN_PASSWORD=\"StrongPass123!\" npm run db:seed:admin");
    process.exit(1);
  }

  console.log(`Bootstrapping admin user for ${email}...`);

  try {
    const passwordHash = await bcrypt.hash(password.trim(), 10);
    const user = await prisma.user.upsert({
      where: { email },
      update: {
        fullName,
        phone,
        passwordHash,
        role: "ADMIN",
      },
      create: {
        email,
        fullName,
        phone,
        passwordHash,
        role: "ADMIN",
      },
    });

    console.log(`SUCCESS: Administrator account configured successfully (ID: ${user.id}, Email: ${user.email}, Role: ${user.role}).`);
  } catch (err: any) {
    console.error("FATAL: Failed to bootstrap administrator:", err.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

bootstrapAdmin();

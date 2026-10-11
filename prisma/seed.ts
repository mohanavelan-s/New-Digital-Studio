import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/db";
import { SERVICES } from "../src/data";
import { LIC_KNOWLEDGE_BASE } from "../src/modules/lic/knowledgeData";

dotenv.config();

export async function seedDatabase() {
  console.log("=== Starting Idempotent Database Seeding ===");

  // 1. Seed Photography & Studio Services
  console.log(`Seeding ${SERVICES.length} studio catalog services...`);
  let servicesUpserted = 0;
  for (const s of SERVICES) {
    await prisma.service.upsert({
      where: { id: s.id },
      update: {
        name: s.name,
        category: s.category,
        price: s.price,
        completionTime: s.time,
        documents: s.documents,
        description: s.description,
        specs: s.specs || null,
        isActive: true,
      },
      create: {
        id: s.id,
        name: s.name,
        category: s.category,
        price: s.price,
        completionTime: s.time,
        documents: s.documents,
        description: s.description,
        specs: s.specs || null,
        isActive: true,
      },
    });
    servicesUpserted++;
  }
  console.log(`Successfully seeded ${servicesUpserted} services.`);

  // 2. Seed LIC Insurance Plans
  console.log(`Seeding ${LIC_KNOWLEDGE_BASE.length} LIC insurance plans...`);
  let plansUpserted = 0;
  for (const p of LIC_KNOWLEDGE_BASE) {
    const minSumAssured = typeof p.eligibility?.minSumAssured === "number"
      ? p.eligibility.minSumAssured
      : 100000;
    const maxSumAssured = p.eligibility?.maxSumAssured?.toString() || "No Limit";

    await prisma.licPlan.upsert({
      where: { planNo: p.planNo },
      update: {
        name: p.name,
        uin: p.uin,
        category: p.category,
        status: p.status || "Active",
        minAge: p.eligibility?.minAge ?? 18,
        maxAge: p.eligibility?.maxAge ?? 65,
        minTerm: p.eligibility?.minTerm ?? 10,
        maxTerm: p.eligibility?.maxTerm ?? 35,
        pptType: p.premiumModes?.includes("Single") ? "Single" : "Same as term",
        minSumAssured,
        maxSumAssured,
        premiumModes: p.premiumModes || ["Yearly", "Half-Yearly", "Quarterly", "Monthly"],
        maturityBenefits: p.benefits?.maturityBenefit || "Guaranteed Maturity Payout",
        deathBenefits: p.benefits?.deathBenefit || "100% Sum Assured + Bonuses",
        loanAvailable: p.loan?.available ?? true,
        loanTerms: p.loan ? `Waiting period: ${p.loan.waitingPeriodMonths || 24} months, up to ${p.loan.maxLoanPercentInSurrender || 90}%` : null,
        surrenderAvailable: p.surrender?.available ?? true,
        surrenderTerms: p.surrender?.terms || null,
        riders: p.riders || [],
        taxBenefits: p.taxBenefits || "Section 80C and Section 10(10D)",
        suitableProfiles: ["Individuals", "Families"],
        tags: [p.category.toLowerCase(), "lic", "insurance"],
        childPlan: p.category.toLowerCase().includes("child"),
        retirementPlan: p.category.toLowerCase().includes("pension") || p.category.toLowerCase().includes("annuity"),
      },
      create: {
        planNo: p.planNo,
        name: p.name,
        uin: p.uin,
        category: p.category,
        status: p.status || "Active",
        minAge: p.eligibility?.minAge ?? 18,
        maxAge: p.eligibility?.maxAge ?? 65,
        minTerm: p.eligibility?.minTerm ?? 10,
        maxTerm: p.eligibility?.maxTerm ?? 35,
        pptType: p.premiumModes?.includes("Single") ? "Single" : "Same as term",
        minSumAssured,
        maxSumAssured,
        premiumModes: p.premiumModes || ["Yearly", "Half-Yearly", "Quarterly", "Monthly"],
        maturityBenefits: p.benefits?.maturityBenefit || "Guaranteed Maturity Payout",
        deathBenefits: p.benefits?.deathBenefit || "100% Sum Assured + Bonuses",
        loanAvailable: p.loan?.available ?? true,
        loanTerms: p.loan ? `Waiting period: ${p.loan.waitingPeriodMonths || 24} months, up to ${p.loan.maxLoanPercentInSurrender || 90}%` : null,
        surrenderAvailable: p.surrender?.available ?? true,
        surrenderTerms: p.surrender?.terms || null,
        riders: p.riders || [],
        taxBenefits: p.taxBenefits || "Section 80C and Section 10(10D)",
        suitableProfiles: ["Individuals", "Families"],
        tags: [p.category.toLowerCase(), "lic", "insurance"],
        childPlan: p.category.toLowerCase().includes("child"),
        retirementPlan: p.category.toLowerCase().includes("pension") || p.category.toLowerCase().includes("annuity"),
      },
    });
    plansUpserted++;
  }
  console.log(`Successfully seeded ${plansUpserted} LIC plans.`);

  // 3. Optional Admin Account (Only if ADMIN_PASSWORD explicitly provided in env)
  const adminPassword = process.env.ADMIN_INITIAL_PASSWORD || process.env.ADMIN_PASSWORD;
  const adminEmail = (process.env.ADMIN_INITIAL_EMAIL || process.env.ADMIN_EMAIL || "admin@newdigitalphotos.com").trim().toLowerCase();

  if (adminPassword && adminPassword.trim().length >= 8) {
    console.log(`ADMIN_PASSWORD provided in environment. Provisioning initial admin for ${adminEmail}...`);
    const passwordHash = await bcrypt.hash(adminPassword.trim(), 10);
    const adminUser = await prisma.user.upsert({
      where: { email: adminEmail },
      update: {
        role: "ADMIN",
        fullName: process.env.ADMIN_INITIAL_NAME || "Admin Manager",
        phone: process.env.ADMIN_INITIAL_PHONE || "+91 99999 99999",
        passwordHash,
      },
      create: {
        email: adminEmail,
        role: "ADMIN",
        fullName: process.env.ADMIN_INITIAL_NAME || "Admin Manager",
        phone: process.env.ADMIN_INITIAL_PHONE || "+91 99999 99999",
        passwordHash,
      },
    });
    console.log(`Administrator account provisioned: ${adminUser.email} (Role: ${adminUser.role}).`);
  } else {
    console.log("Notice: No ADMIN_PASSWORD supplied in environment; skipping administrator account seeding.");
    console.log("To provision an administrator, run: npm run db:seed:admin");
  }

  console.log("=== Database Seeding Complete ===");
}

if (process.env.NODE_ENV !== "test") {
  seedDatabase()
    .catch((err) => {
      console.error("FATAL: Database seeding failed:", err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

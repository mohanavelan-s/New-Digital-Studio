import dotenv from "dotenv";
import { spawn } from "child_process";
import fsSync from "fs";
import path from "path";
import { generateAuroraIamToken, getAuroraConfig, getValidatedDatabaseUrl, getRdsCaBundlePath } from "../src/lib/db";

dotenv.config();

/**
 * CLI Migration Runner with AWS Aurora Dynamic IAM Authentication and Verified TLS.
 *
 * Securely signs a temporary RDS IAM token via AWS SDK credential provider chain,
 * constructs the ephemeral TLS-enforced connection string with full certificate-chain
 * and hostname verification (sslmode=verify-full & sslrootcert), and runs Prisma
 * migrations in an isolated child process without persisting tokens to disk or logs.
 */
async function runMigrationWithIam() {
  console.log("=== AWS Aurora Secure Database Migration Runner ===");

  const useIam = process.env.AURORA_IAM_AUTH === "true" || process.argv.includes("--iam");
  let migrationDatabaseUrl = "";

  if (useIam) {
    console.log("Generating dynamic 15-minute AWS Aurora IAM authentication token...");
    const auroraConfig = getAuroraConfig();
    if (!auroraConfig) {
      console.error(
        "FATAL: IAM authentication requested but Aurora endpoint/configuration could not be resolved.\n" +
        "Ensure AURORA_ENDPOINT (or DATABASE_HOST) and AWS_REGION are set."
      );
      process.exit(1);
    }

    // Verify presence of AWS RDS CA bundle for certificate chain validation
    const caBundlePath = getRdsCaBundlePath();
    if (!caBundlePath || !fsSync.existsSync(caBundlePath)) {
      console.error(
        "FATAL: AWS RDS CA bundle is required for verified TLS migration.\n" +
        "Expected certificate bundle at RDS_CA_BUNDLE_PATH or certs/global-bundle.pem.\n" +
        "Prisma CLI requires a valid CA certificate to verify the Aurora server identity."
      );
      process.exit(1);
    }

    // Prisma CLI resolves relative sslrootcert paths relative to the ./prisma directory.
    // Normalize path separators to forward slashes for universal cross-platform URL compatibility.
    const prismaDir = path.join(process.cwd(), "prisma");
    const relativeCertPath = path.relative(prismaDir, path.resolve(caBundlePath)).replace(/\\/g, "/");

    try {
      const token = await generateAuroraIamToken(auroraConfig);
      const encodedUser = encodeURIComponent(auroraConfig.username);
      const encodedToken = encodeURIComponent(token);
      migrationDatabaseUrl = `postgresql://${encodedUser}:${encodedToken}@${auroraConfig.hostname}:${auroraConfig.port}/${auroraConfig.database}?sslmode=verify-full&sslrootcert=${relativeCertPath}&connection_limit=5&pool_timeout=10`;
      console.log(`Dynamic IAM token generated successfully for user '${auroraConfig.username}' on '${auroraConfig.hostname}'.`);
      console.log(`TLS Identity Verification configured: sslmode=verify-full with AWS RDS CA bundle ('${relativeCertPath}').`);
      console.log(`Prisma CLI will verify certificate-chain and hostname against writer endpoint '${auroraConfig.hostname}'.`);
    } catch (err: any) {
      console.error("FATAL: Failed to generate Aurora IAM token:", err.message);
      process.exit(1);
    }
  } else {
    try {
      migrationDatabaseUrl = getValidatedDatabaseUrl();
      if (!migrationDatabaseUrl) {
        console.error("FATAL: DATABASE_URL is required when not using Aurora IAM authentication.");
        process.exit(1);
      }
      console.log("Using standard DATABASE_URL with TLS validation.");
    } catch (err: any) {
      console.error("FATAL: Invalid database configuration:", err.message);
      process.exit(1);
    }
  }

  // Pass additional CLI args to prisma (default: migrate deploy)
  const userArgs = process.argv.slice(2).filter((arg) => arg !== "--iam");
  const prismaArgs = userArgs.length > 0 ? userArgs : ["migrate", "deploy"];

  console.log(`Executing: npx prisma ${prismaArgs.join(" ")}`);

  // Mask credentials in child process environment
  const childEnv = {
    ...process.env,
    DATABASE_URL: migrationDatabaseUrl,
  };

  const isWindows = process.platform === "win32";
  const cmd = isWindows ? "cmd.exe" : "npx";
  const args = isWindows ? ["/c", "npx", "prisma", ...prismaArgs] : ["prisma", ...prismaArgs];

  const child = spawn(cmd, args, {
    env: childEnv,
    stdio: "inherit",
    shell: false,
  });

  child.on("error", (err) => {
    console.error("FATAL: Failed to start migration process:", err);
    process.exit(1);
  });

  child.on("close", (code) => {
    if (code === 0) {
      console.log("=== Migration successfully completed ===");
    } else {
      console.error(`=== Migration exited with status code ${code} ===`);
    }
    process.exit(code ?? 1);
  });
}

runMigrationWithIam().catch((err) => {
  console.error("Unhandled error during migration execution:", err);
  process.exit(1);
});

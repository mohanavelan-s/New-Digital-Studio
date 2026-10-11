import { spawnSync } from "child_process";

// If DATABASE_URL is unset, supply a valid synthetic URL for offline schema validation
const env = {
  ...process.env,
  DATABASE_URL:
    process.env.DATABASE_URL ||
    "postgresql://studio_user:local_dev_secret@localhost:5432/new_digital_studio?sslmode=disable",
};

const isWindows = process.platform === "win32";
const cmd = isWindows ? "cmd.exe" : "npx";
const args = isWindows ? ["/c", "npx", "prisma", "validate"] : ["prisma", "validate"];

const result = spawnSync(cmd, args, { env, stdio: "inherit" });
process.exit(result.status ?? 0);

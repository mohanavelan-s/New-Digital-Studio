import fs from "fs";
import path from "path";

async function main() {
  const distServerPath = path.resolve(process.cwd(), "dist/server.cjs");
  const isTsx = Boolean(process.env.TSX_TSCONFIG_PATH || process.env.npm_lifecycle_event === "dev");

  if (!isTsx && fs.existsSync(distServerPath)) {
    // Production runtime (Cloud Run container): execute pre-bundled CommonJS server
    await import(distServerPath);
  } else {
    // Development runtime (tsx server.ts): load development server with Vite middleware
    await import("./server.dev.ts");
  }
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

import express from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";

const app = express();
app.disable("x-powered-by");

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});

async function startServer() {
  const isDev =
    process.env.NODE_ENV !== "production" || process.env.VITE_DEV_MODE === "true";

  if (isDev) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.get("/services/:serviceId", (req, res) => {
      const safeId = req.params.serviceId.replace(/[^a-z0-9-]/gi, "");
      const serviceHtml = path.join(distPath, "services", safeId, "index.html");
      if (safeId && fs.existsSync(serviceHtml)) {
        res.sendFile(serviceHtml);
        return;
      }
      res.sendFile(path.join(distPath, "index.html"));
    });
    app.use(
      express.static(distPath, {
        maxAge: "1y",
        immutable: true,
        index: false,
        redirect: false
      })
    );
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`New Digital Photos server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

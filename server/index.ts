import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { handleSentinelSearch, handleSentinelItem, handleSentinelNdviPreview, handleSentinelTruecolorPreview, handleSentinelPestPreview } from "./routes/sentinel";
import { handleProxyImg } from "./routes/proxy";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));

  // Health
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  // Demo
  app.get("/api/demo", handleDemo);

  // Sentinel-2A
  app.get("/api/sentinel/search", handleSentinelSearch);
  app.get("/api/sentinel/item", handleSentinelItem);
  app.get("/api/sentinel/ndvi-preview", handleSentinelNdviPreview);
  app.get("/api/sentinel/truecolor-preview", handleSentinelTruecolorPreview);
  app.get("/api/sentinel/pest-preview", handleSentinelPestPreview);

  // Proxy for external imagery (avoids CORS/hotlink issues)
  app.get("/api/proxy/img", handleProxyImg);

  return app;
}

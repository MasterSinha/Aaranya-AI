import type { RequestHandler } from "express";

export const handleProxyImg: RequestHandler = async (req, res) => {
  try {
    const { url } = req.query as Record<string, string>;
    if (!url) return res.status(400).json({ error: "Missing url" });
    const upstream = await fetch(url);
    if (!upstream.ok) {
      const text = await upstream.text();
      return res.status(502).json({ error: "Upstream error", details: text });
    }
    const ct = upstream.headers.get("content-type") || "image/jpeg";
    res.setHeader("Content-Type", ct);
    res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=3600");
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.send(buf);
  } catch (e: any) {
    res.status(500).json({ error: "Proxy error", message: e?.message || String(e) });
  }
};

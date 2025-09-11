import type { RequestHandler } from "express";

const STAC_BASE = "https://earth-search.aws.element84.com/v1";
const TITILER_BASE = "https://titiler.xyz"; // Public demo tiler for previews/NDVI

function parseBbox(bboxStr?: string): number[] | undefined {
  if (!bboxStr) return undefined;
  const parts = bboxStr.split(",").map((v) => Number(v.trim()));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return undefined;
  return parts as number[]; // [minLon, minLat, maxLon, maxLat]
}

export const handleSentinelSearch: RequestHandler = async (req, res) => {
  try {
    const {
      bbox: bboxStr,
      datetime = "2024-01-01T00:00:00Z/..",
      limit = "20",
      max_cloud = "20",
      collections = "sentinel-2-l2a",
      intersects, // GeoJSON geometry string (optional)
    } = req.query as Record<string, string>;

    const bbox = parseBbox(bboxStr);
    const limitNum = Math.min(Math.max(Number(limit) || 1, 1), 100);
    const maxCloudNum = Math.min(Math.max(Number(max_cloud) || 20, 0), 100);

    const body: any = {
      collections: collections.split(",").map((s) => s.trim()).filter(Boolean),
      datetime,
      limit: limitNum,
      query: {
        "eo:cloud_cover": { lte: maxCloudNum },
      },
      sortby: [{ field: "properties.datetime", direction: "desc" }],
    };

    if (bbox) body.bbox = bbox;
    if (intersects) {
      try {
        body.intersects = JSON.parse(intersects);
      } catch {
        return res.status(400).json({ error: "Invalid intersects GeoJSON" });
      }
    }

    const resp = await fetch(`${STAC_BASE}/search`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!resp.ok) {
      const text = await resp.text();
      return res.status(502).json({ error: "Upstream STAC error", details: text });
    }

    const json = (await resp.json()) as any;

    // Shape a concise response
    const items = (json.features || []).map((f: any) => {
      const assets = f.assets || {};
      const pick = (k: string) => (assets[k] ? { href: assets[k].href, type: assets[k].type, title: assets[k].title } : undefined);
      return {
        id: f.id,
        collection: f.collection,
        datetime: f.properties?.datetime,
        cloud_cover: f.properties?.["eo:cloud_cover"],
        thumbnail: assets.thumbnail?.href,
        assets: {
          b04: pick("B04"),
          b08: pick("B08"),
          visual: pick("visual"),
          qa: pick("SCL"),
        },
        bbox: f.bbox,
      };
    });

    res.json({ count: items.length, items });
  } catch (err: any) {
    res.status(500).json({ error: "Internal error", message: err?.message || String(err) });
  }
};

export const handleSentinelItem: RequestHandler = async (req, res) => {
  try {
    const { id, collection = "sentinel-2-l2a" } = req.query as Record<string, string>;
    if (!id) return res.status(400).json({ error: "Missing id" });
    const url = `${STAC_BASE}/collections/${collection}/items/${encodeURIComponent(id)}`;
    const resp = await fetch(url);
    if (!resp.ok) return res.status(502).json({ error: "Upstream STAC error", details: await resp.text() });
    const item = await resp.json();
    res.json({ item, url });
  } catch (err: any) {
    res.status(500).json({ error: "Internal error", message: err?.message || String(err) });
  }
};

export const handleSentinelNdviPreview: RequestHandler = async (req, res) => {
  try {
    const { id, collection = "sentinel-2-l2a", size = "1024" } = req.query as Record<string, string>;
    if (!id) return res.status(400).json({ error: "Missing id" });
    const itemUrl = `${STAC_BASE}/collections/${collection}/items/${encodeURIComponent(id)}`;
    const expr = encodeURIComponent("(nir-red)/(nir+red)");
    const preview = `${TITILER_BASE}/stac/preview.jpg?url=${encodeURIComponent(itemUrl)}&assets=nir,red&expression=${expr}&rescale=-1,1&colormap_name=viridis&max_size=${encodeURIComponent(size)}`;
    const proxied = `/api/proxy/img?url=${encodeURIComponent(preview)}`;
    res.json({ url: proxied, source: preview });
  } catch (err: any) {
    res.status(500).json({ error: "Internal error", message: err?.message || String(err) });
  }
};

export const handleSentinelTruecolorPreview: RequestHandler = async (req, res) => {
  try {
    const { id, collection = "sentinel-2-l2a", size = "1024" } = req.query as Record<string, string>;
    if (!id) return res.status(400).json({ error: "Missing id" });
    const itemUrl = `${STAC_BASE}/collections/${collection}/items/${encodeURIComponent(id)}`;
    const preview = `${TITILER_BASE}/stac/preview.jpg?url=${encodeURIComponent(itemUrl)}&assets=visual&max_size=${encodeURIComponent(size)}`;
    const proxied = `/api/proxy/img?url=${encodeURIComponent(preview)}`;
    res.json({ url: proxied, source: preview });
  } catch (err: any) {
    res.status(500).json({ error: "Internal error", message: err?.message || String(err) });
  }
};

export const handleSentinelPestPreview: RequestHandler = async (req, res) => {
  try {
    const { id, collection = "sentinel-2-l2a", size = "1024" } = req.query as Record<string, string>;
    if (!id) return res.status(400).json({ error: "Missing id" });
    const itemUrl = `${STAC_BASE}/collections/${collection}/items/${encodeURIComponent(id)}`;
    // Simple proxy: high risk ~ low NDVI
    const expr = encodeURIComponent("1-((nir-red)/(nir+red))");
    const preview = `${TITILER_BASE}/stac/preview.jpg?url=${encodeURIComponent(itemUrl)}&assets=nir,red&expression=${expr}&rescale=0,1&colormap_name=magma&max_size=${encodeURIComponent(size)}`;
    const proxied = `/api/proxy/img?url=${encodeURIComponent(preview)}`;
    res.json({ url: proxied, source: preview });
  } catch (err: any) {
    res.status(500).json({ error: "Internal error", message: err?.message || String(err) });
  }
};

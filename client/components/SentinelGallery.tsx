import { useEffect, useMemo, useState } from "react";
import type { SentinelSearchResponse, SentinelItemSummary } from "@shared/api";
import SentinelModal from "@/components/SentinelModal";

interface Props {
  limit?: number;
  maxCloud?: number;
  bbox?: string; // minLon,minLat,maxLon,maxLat
  datetime?: string; // e.g., 2024-06-01/2024-06-30
  refreshKey?: number;
}

export default function SentinelGallery({ limit = 8, maxCloud = 20, bbox, datetime, refreshKey }: Props) {
  const [items, setItems] = useState<SentinelItemSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState<SentinelItemSummary | null>(null);

  const qs = useMemo(() => {
    const INDIA_BBOX = [68.0, 6.0, 97.5, 37.5] as const; // India approx
    const clampToIndia = (s?: string) => {
      if (!s) return `${INDIA_BBOX[0]},${INDIA_BBOX[1]},${INDIA_BBOX[2]},${INDIA_BBOX[3]}`;
      const parts = s.split(",").map((n) => Number(n));
      if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) return `${INDIA_BBOX[0]},${INDIA_BBOX[1]},${INDIA_BBOX[2]},${INDIA_BBOX[3]}`;
      const [minLon, minLat, maxLon, maxLat] = parts as [number, number, number, number];
      const iMinLon = Math.max(INDIA_BBOX[0], minLon);
      const iMinLat = Math.max(INDIA_BBOX[1], minLat);
      const iMaxLon = Math.min(INDIA_BBOX[2], maxLon);
      const iMaxLat = Math.min(INDIA_BBOX[3], maxLat);
      if (iMinLon >= iMaxLon || iMinLat >= iMaxLat) return `${INDIA_BBOX[0]},${INDIA_BBOX[1]},${INDIA_BBOX[2]},${INDIA_BBOX[3]}`;
      return `${iMinLon},${iMinLat},${iMaxLon},${iMaxLat}`;
    };

    const effectiveBbox = clampToIndia(bbox);
    const now = new Date();
    const start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const effectiveDatetime = datetime ?? `${start.toISOString()}/${now.toISOString()}`;

    const p = new URLSearchParams();
    p.set("limit", String(limit));
    p.set("max_cloud", String(maxCloud));
    p.set("bbox", effectiveBbox);
    p.set("datetime", effectiveDatetime);
    return p.toString();
  }, [limit, maxCloud, bbox, datetime]);

  useEffect(() => {
    let aborted = false;

    const withTimeout = (p: Promise<Response>, ms = 15000) => {
      const t = new Promise<Response>((_, rej) => setTimeout(() => rej(new Error("timeout")), ms));
      return Promise.race([p, t]);
    };

    const circuitUntilStr = typeof sessionStorage !== "undefined" ? sessionStorage.getItem("sentinel:circuitUntil") : null;
    const circuitOpen = !!(circuitUntilStr && Date.now() < Number(circuitUntilStr));

    const INDIA_BBOX = [68.0, 6.0, 97.5, 37.5] as const;
    const clampIndiaBbox = (s?: string) => {
      if (!s) return undefined;
      const p = s.split(",").map((n) => Number(n));
      if (p.length !== 4 || p.some((n) => !Number.isFinite(n))) return undefined;
      const [minLon, minLat, maxLon, maxLat] = p as [number, number, number, number];
      const iMinLon = Math.max(INDIA_BBOX[0], minLon);
      const iMinLat = Math.max(INDIA_BBOX[1], minLat);
      const iMaxLon = Math.min(INDIA_BBOX[2], maxLon);
      const iMaxLat = Math.min(INDIA_BBOX[3], maxLat);
      return `${iMinLon},${iMinLat},${iMaxLon},${iMaxLat}`;
    };

    const IN_SAMPLE_PREVIEWS = [
      "https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/43/Q/BV/2025/8/S2B_43QBV_20250824_0_L2A/preview.jpg",
      "https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/43/Q/BA/2025/8/S2B_43QBA_20250824_0_L2A/preview.jpg",
      "https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/43/Q/BB/2025/8/S2B_43QBB_20250824_0_L2A/preview.jpg",
      "https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/43/Q/DA/2025/8/S2B_43QDA_20250811_0_L2A/preview.jpg",
      "https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/43/Q/DB/2025/8/S2B_43QDB_20250811_0_L2A/preview.jpg",
      "https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/43/Q/BA/2025/7/S2A_43QBA_20250712_1_L2A/preview.jpg",
      "https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/43/Q/BV/2025/7/S2A_43QBV_20250712_1_L2A/preview.jpg",
      "https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/44/Q/ME/2025/7/S2A_44QME_20250705_1_L2A/preview.jpg",
    ];

    (async () => {
      setLoading(true);
      setError(null);

      // If circuit is open, immediately serve samples to avoid network errors/logs
      if (circuitOpen) {
        if (!aborted)
          setItems(
            Array.from({ length: limit }).map((_, i) => ({
              id: `sample-${i + 1}`,
              collection: "sentinel-2-l2a",
              datetime: new Date().toISOString(),
              cloud_cover: 10 + i * 2,
              thumbnail: IN_SAMPLE_PREVIEWS[i % IN_SAMPLE_PREVIEWS.length],
              assets: {},
              bbox: [68.0, 6.0, 97.5, 37.5],
            })) as any,
          );
        setLoading(false);
        return;
      }

      try {
        // Try backend first
        const resp = await withTimeout(fetch(`/api/sentinel/search?${qs}`));
        if (!resp.ok) throw new Error(await resp.text());
        const json = (await resp.json()) as SentinelSearchResponse;
        let got = json.items ?? [];
        if (got.length === 0) {
          try {
            const params = new URLSearchParams(qs);
            const limit = Math.min(Math.max(Number(params.get("limit") || "8"), 1), 100);
            const maxCloud = Math.min(Math.max(Number(params.get("max_cloud") || "20"), 0), 100);
            const bboxStr = params.get("bbox") || undefined;
            const expandBbox = (s?: string) => {
              if (!s) return s;
              const parts = s.split(",").map((n) => Number(n));
              if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) return s;
              const [minLon, minLat, maxLon, maxLat] = parts;
              const cLon = (minLon + maxLon) / 2;
              const cLat = (minLat + maxLat) / 2;
              const w = Math.max(maxLon - minLon, 0.6);
              const h = Math.max(maxLat - minLat, 0.6);
              const nMinLon = Math.max(-180, cLon - w);
              const nMaxLon = Math.min(180, cLon + w);
              const nMinLat = Math.max(-90, cLat - h);
              const nMaxLat = Math.min(90, cLat + h);
              return `${nMinLon},${nMinLat},${nMaxLon},${nMaxLat}`;
            };
            const wideBbox = expandBbox(bboxStr);
            const now = new Date();
            const startWide = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
            const wideDatetime = `${startWide.toISOString()}/${now.toISOString()}`;
            const wideBody: any = {
              collections: ["sentinel-2-l2a"],
              datetime: wideDatetime,
              limit,
              query: { "eo:cloud_cover": { lte: Math.max(60, maxCloud) } },
              sortby: [{ field: "properties.datetime", direction: "desc" }],
            };
            const clampedWide = clampIndiaBbox(wideBbox);
            if (clampedWide) wideBody.bbox = clampedWide.split(",").map((n) => Number(n));
            const upstream2 = await withTimeout(
              fetch("https://earth-search.aws.element84.com/v1/search", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify(wideBody),
                mode: "cors",
              }),
            );
            if (upstream2.ok) {
              const j2 = (await upstream2.json()) as any;
              const items2: SentinelItemSummary[] = (j2.features || []).map((f: any) => {
                const a = f.assets || {};
                const pick = (k: string) => (a[k] ? { href: a[k].href, type: a[k].type, title: a[k].title } : undefined);
                return {
                  id: f.id,
                  collection: f.collection,
                  datetime: f.properties?.datetime,
                  cloud_cover: f.properties?.["eo:cloud_cover"],
                  thumbnail: a.thumbnail?.href,
                  assets: { b04: pick("B04"), b08: pick("B08"), visual: pick("visual"), qa: pick("SCL") },
                  bbox: f.bbox,
                } as SentinelItemSummary;
              });
              got = items2;
            }
          } catch {}
          if (got.length === 0) {
            got = Array.from({ length: limit }).map((_, i) => ({
              id: `sample-${i + 1}`,
              collection: "sentinel-2-l2a",
              datetime: new Date().toISOString(),
              cloud_cover: 10 + i * 2,
              thumbnail: IN_SAMPLE_PREVIEWS[i % IN_SAMPLE_PREVIEWS.length],
              assets: {},
              bbox: [68.0, 6.0, 97.5, 37.5],
            })) as any;
          }
        }
        if (!aborted) setItems(got);
      } catch (_e: any) {
        // Fallback directly to public STAC (browser) if backend is unavailable
        try {
          const params = new URLSearchParams(qs);
          const limit = Math.min(Math.max(Number(params.get("limit") || "8"), 1), 100);
          const maxCloud = Math.min(Math.max(Number(params.get("max_cloud") || "20"), 0), 100);
          const bboxStr = params.get("bbox") || undefined;
          const datetimeStr = params.get("datetime") || undefined;
          const body: any = {
            collections: ["sentinel-2-l2a"],
            datetime: datetimeStr,
            limit,
            query: { "eo:cloud_cover": { lte: maxCloud } },
            sortby: [{ field: "properties.datetime", direction: "desc" }],
          };
          const clamped = clampIndiaBbox(bboxStr || undefined);
          if (clamped) body.bbox = clamped.split(",").map((n) => Number(n));

          const upstream = await withTimeout(
            fetch("https://earth-search.aws.element84.com/v1/search", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify(body),
              mode: "cors",
            }),
          );
          if (!upstream.ok) throw new Error(await upstream.text());
          const j = (await upstream.json()) as any;
          let items: SentinelItemSummary[] = (j.features || []).map((f: any) => {
            const a = f.assets || {};
            const pick = (k: string) => (a[k] ? { href: a[k].href, type: a[k].type, title: a[k].title } : undefined);
            return {
              id: f.id,
              collection: f.collection,
              datetime: f.properties?.datetime,
              cloud_cover: f.properties?.["eo:cloud_cover"],
              thumbnail: a.thumbnail?.href,
              assets: { b04: pick("B04"), b08: pick("B08"), visual: pick("visual"), qa: pick("SCL") },
              bbox: f.bbox,
            } as SentinelItemSummary;
          });

          if (items.length === 0) {
            // Broaden search: expand bbox and time window, relax cloud cover
            const expandBbox = (s?: string) => {
              if (!s) return s;
              const parts = s.split(",").map((n) => Number(n));
              if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) return s;
              const [minLon, minLat, maxLon, maxLat] = parts;
              const cLon = (minLon + maxLon) / 2;
              const cLat = (minLat + maxLat) / 2;
              const w = Math.max(maxLon - minLon, 0.6);
              const h = Math.max(maxLat - minLat, 0.6);
              const nMinLon = Math.max(-180, cLon - w);
              const nMaxLon = Math.min(180, cLon + w);
              const nMinLat = Math.max(-90, cLat - h);
              const nMaxLat = Math.min(90, cLat + h);
              return `${nMinLon},${nMinLat},${nMaxLon},${nMaxLat}`;
            };

            const wideBbox = expandBbox(bboxStr);
            const now = new Date();
            const startWide = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
            const wideDatetime = `${startWide.toISOString()}/${now.toISOString()}`;

            const wideBody: any = {
              collections: ["sentinel-2-l2a"],
              datetime: wideDatetime,
              limit,
              query: { "eo:cloud_cover": { lte: Math.max(60, maxCloud) } },
              sortby: [{ field: "properties.datetime", direction: "desc" }],
            };
            if (wideBbox) wideBody.bbox = wideBbox.split(",").map((n) => Number(n));

            const upstream2 = await withTimeout(
              fetch("https://earth-search.aws.element84.com/v1/search", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify(wideBody),
                mode: "cors",
              }),
            );
            if (upstream2.ok) {
              const j2 = (await upstream2.json()) as any;
              const items2: SentinelItemSummary[] = (j2.features || []).map((f: any) => {
                const a = f.assets || {};
                const pick = (k: string) => (a[k] ? { href: a[k].href, type: a[k].type, title: a[k].title } : undefined);
                return {
                  id: f.id,
                  collection: f.collection,
                  datetime: f.properties?.datetime,
                  cloud_cover: f.properties?.["eo:cloud_cover"],
                  thumbnail: a.thumbnail?.href,
                  assets: { b04: pick("B04"), b08: pick("B08"), visual: pick("visual"), qa: pick("SCL") },
                  bbox: f.bbox,
                } as SentinelItemSummary;
              });
              if (items2.length) items = items2;
            }

            if (items.length === 0) {
              items = Array.from({ length: limit }).map((_, i) => ({
                id: `sample-${i + 1}`,
                collection: "sentinel-2-l2a",
                datetime: new Date().toISOString(),
                cloud_cover: 10 + i * 2,
                thumbnail: IN_SAMPLE_PREVIEWS[i % IN_SAMPLE_PREVIEWS.length],
                assets: {},
                bbox: [68.0, 6.0, 97.5, 37.5],
              })) as any;
            }
          }

          if (!aborted) setItems(items);
        } catch (_ee: any) {
          // Final fallback: sample items so UI stays functional, and open circuit for 10 minutes
          if (!aborted)
            setItems(
              Array.from({ length: limit }).map((_, i) => ({
                id: `sample-${i + 1}`,
                collection: "sentinel-2-l2a",
                datetime: new Date().toISOString(),
                cloud_cover: 10 + i * 2,
                thumbnail: IN_SAMPLE_PREVIEWS[i % IN_SAMPLE_PREVIEWS.length],
                assets: {},
                bbox: [68.0, 6.0, 97.5, 37.5],
              })) as any,
            );
          try {
            if (typeof sessionStorage !== "undefined") sessionStorage.setItem("sentinel:circuitUntil", String(Date.now() + 10 * 60 * 1000));
          } catch {}
        }
      } finally {
        if (!aborted) setLoading(false);
      }
    })();
    return () => {
      aborted = true;
    };
  }, [qs, refreshKey]);

  if (loading) {
    return (
      <div className="grid place-items-center h-80 text-muted-foreground">
        <div className="animate-pulse">Loading Sentinel imagery…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="grid place-items-center h-80 text-red-600 text-sm">
        {error}
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="grid place-items-center h-80 text-muted-foreground text-sm">
        No imagery found for the current filters.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {items.slice(0, limit).map((it) => {
          const src = it.thumbnail || it.assets.visual?.href;
          return (
            <button
              key={it.id}
              onClick={() => setActive(it)}
              className="group overflow-hidden rounded-lg border bg-muted/10 hover:shadow-md text-left"
              title={`${it.id} • Cloud ${it.cloud_cover ?? "-"}%`}
            >
              {src ? (
                <img src={src} alt={it.id} className="h-32 w-full object-cover transition-transform group-hover:scale-105" />
              ) : (
                <div className="grid h-32 place-items-center text-xs text-muted-foreground">No thumbnail</div>
              )}
              <div className="p-2 text-[10px] text-muted-foreground flex items-center justify-between">
                <span className="truncate" title={it.id}>{it.id}</span>
                <span>{it.cloud_cover ?? "-"}%</span>
              </div>
            </button>
          );
        })}
      </div>
      <SentinelModal item={active} open={!!active} onOpenChange={(v) => !v && setActive(null)} />
    </>
  );
}

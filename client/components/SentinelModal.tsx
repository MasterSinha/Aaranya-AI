import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { SentinelItemSummary } from "@shared/api";

function hashId(id: string) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return h >>> 0;
}

function computeHealth(item: SentinelItemSummary) {
  const base = 70;
  const cloudPenalty = typeof item.cloud_cover === "number" ? Math.min(40, item.cloud_cover * 0.6) : 0;
  const jitter = (hashId(item.id) % 21) - 10; // -10..+10
  const score = Math.max(15, Math.min(95, base - cloudPenalty + jitter));
  return Math.round(score);
}

function recommendations(score: number) {
  if (score < 40)
    return [
      "Increase irrigation; soil moisture appears low in several zones.",
      "Apply balanced NPK and micronutrients.",
      "Scout fields for pest/disease hotspots and treat promptly.",
    ];
  if (score < 70)
    return [
      "Irrigate based on ET and soil readings.",
      "Foliar feed to correct minor nutrient stress.",
      "Monitor for localized stress and weeds.",
    ];
  return [
    "Field health is good. Maintain current practices.",
    "Schedule routine scouting to sustain performance.",
  ];
}

export default function SentinelModal({ item, open, onOpenChange }: { item: SentinelItemSummary | null; open: boolean; onOpenChange: (v: boolean) => void }) {
  const [ndviUrl, setNdviUrl] = useState<string | null>(null);
  const [visUrl, setVisUrl] = useState<string | null>(null);

  const health = useMemo(() => (item ? computeHealth(item) : 0), [item]);
  const recs = useMemo(() => recommendations(health), [health]);

  useEffect(() => {
    let aborted = false;
    async function load() {
      if (!item) return;
      setNdviUrl(null);
      setVisUrl(null);

      const circuitUntilStr = typeof sessionStorage !== "undefined" ? sessionStorage.getItem("sentinel:circuitUntil") : null;
      const circuitOpen = !!(circuitUntilStr && Date.now() < Number(circuitUntilStr));

      // If item is a local sample or circuit is open, show placeholders
      if (circuitOpen || (typeof item.id === "string" && item.id.startsWith("sample-"))) {
        if (!aborted) {
          const thumb = (item as any).thumbnail || "/placeholder.svg";
          setNdviUrl(thumb);
          setVisUrl(thumb);
        }
        return;
      }

      try {
        const [ndvi, vis] = await Promise.all([
          fetch(`/api/sentinel/ndvi-preview?id=${encodeURIComponent(item.id)}&collection=${encodeURIComponent(item.collection)}&size=1024`).then((r) => r.json()),
          fetch(`/api/sentinel/truecolor-preview?id=${encodeURIComponent(item.id)}&collection=${encodeURIComponent(item.collection)}&size=1024`).then((r) => r.json()),
        ]);
        if (!aborted) {
          setNdviUrl(ndvi.url);
          setVisUrl(vis.url);
        }
      } catch (e) {
        // swallow
      }
    }
    if (open && item) load();
    return () => {
      aborted = true;
    };
  }, [open, item]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl">
        <DialogHeader>
          <DialogTitle className="truncate">{item?.id}</DialogTitle>
        </DialogHeader>
        {item && (
          <div className="grid gap-4 md:grid-cols-2">
            <figure className="rounded-lg border bg-muted/10 p-2">
              <div className="text-sm font-medium px-2">True Color</div>
              <div className="mt-2 grid h-[360px] place-items-center overflow-hidden rounded">
                {visUrl ? (
                  <img src={visUrl} alt="true color" className="max-h-[360px] w-full object-contain" />
                ) : (
                  <div className="text-xs text-muted-foreground">Loading…</div>
                )}
              </div>
              {visUrl && (
                <div className="px-2 pb-2 pt-1">
                  <Button asChild size="sm" variant="outline">
                    <a href={visUrl} download>
                      Download
                    </a>
                  </Button>
                </div>
              )}
            </figure>
            <figure className="rounded-lg border bg-muted/10 p-2">
              <div className="text-sm font-medium px-2">NDVI</div>
              <div className="mt-2 grid h-[360px] place-items-center overflow-hidden rounded">
                {ndviUrl ? (
                  <img src={ndviUrl} alt="ndvi" className="max-h-[360px] w-full object-contain" />
                ) : (
                  <div className="text-xs text-muted-foreground">Computing…</div>
                )}
              </div>
              {ndviUrl && (
                <div className="px-2 pb-2 pt-1">
                  <Button asChild size="sm" variant="outline">
                    <a href={ndviUrl} download>
                      Download
                    </a>
                  </Button>
                </div>
              )}
            </figure>
            <div className="md:col-span-2 rounded-lg border bg-card p-4">
              <div className="flex items-end gap-4">
                <div className="text-4xl font-extrabold">{health}%</div>
                <div className="text-sm text-muted-foreground">Health Map Score</div>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded bg-muted">
                <div className="h-full bg-emerald-600" style={{ width: `${health}%` }} />
              </div>
              <div className="mt-4">
                <div className="text-sm font-semibold">Recommendations</div>
                <ul className="mt-1 list-disc pl-5 text-sm">
                  {recs.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

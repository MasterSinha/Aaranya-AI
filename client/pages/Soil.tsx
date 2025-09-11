import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "@/i18n";
import { useLand } from "@/land";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import SentinelGallery from "@/components/SentinelGallery";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";

function seededRand(seed: number) {
  let t = seed + 0x6d2b79f5;
  return function () {
    t |= 0;
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function strSeed(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return h >>> 0;
}

function useRealtimeSeries(landId?: string) {
  const seed = useMemo(() => strSeed(landId || "global"), [landId]);
  const rand = useMemo(() => seededRand(seed), [seed]);
  const [paused, setPaused] = useState(false);
  const [series, setSeries] = useState<{ t: number; moisture: number; temp: number }[]>(() => {
    const now = Date.now();
    const baseM = 35 + rand() * 20;
    const baseT = 22 + rand() * 8;
    return Array.from({ length: 30 }).map((_, i) => ({
      t: now - (30 - i) * 60000,
      moisture: +(baseM + (rand() - 0.5) * 6).toFixed(1),
      temp: +(baseT + (rand() - 0.5) * 3).toFixed(1),
    }));
  });
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (paused) return;
    timer.current = window.setInterval(() => {
      setSeries((prev) => {
        const last = prev[prev.length - 1];
        const nextT = (last?.t || Date.now()) + 5000;
        const next = {
          t: nextT,
          moisture: +(Math.max(10, Math.min(90, last?.moisture + (rand() - 0.5) * 2))).toFixed(1),
          temp: +(Math.max(10, Math.min(45, last?.temp + (rand() - 0.5) * 0.8))).toFixed(1),
        };
        const arr = [...prev.slice(-60), next];
        return arr;
      });
    }, 5000) as unknown as number;
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [paused, rand]);

  return { series, paused, setPaused };
}

export default function Soil() {
  const { t } = useTranslation();
  const { lands, selectedLand, selectLand, bboxFor } = useLand();
  const [refreshKey, setRefreshKey] = useState(0);

  const { series, paused, setPaused } = useRealtimeSeries(selectedLand?.id);

  // Derived mock soil chemistry
  const chemistry = useMemo(() => {
    const base = strSeed(selectedLand?.id || "none") % 1000;
    const ph = +(6 + ((base % 30) / 30) * 1.5).toFixed(2); // 6..7.5
    const ec = +(0.8 + ((base % 70) / 70) * 1.6).toFixed(2); // 0.8..2.4 dS/m
    const N = 20 + (base % 60); // mg/kg
    const P = 15 + ((base >> 2) % 50);
    const K = 30 + ((base >> 3) % 70);
    return { ph, ec, N, P, K };
  }, [selectedLand?.id, refreshKey]);

  const alerts = useMemo(() => {
    const latest = series[series.length - 1];
    const out: { level: "red" | "yellow" | "green"; text: string }[] = [];
    if (latest?.moisture !== undefined && latest.moisture < 25) out.push({ level: "red", text: t("irrigation_needed") });
    const { N, P, K, ph, ec } = chemistry;
    if (N < 30 || P < 20 || K < 40) out.push({ level: "yellow", text: t("fertilizer_needed") });
    if (ph < 6 || ph > 7.5) out.push({ level: "yellow", text: t("Adjust pH towards 6.5–7.0 for optimal nutrient uptake.") });
    if (ec > 2) out.push({ level: "yellow", text: t("High salinity (EC); use good-quality water and improve drainage.") });
    if (!out.length) out.push({ level: "green", text: t("Soil conditions are within optimal range.") });
    return out;
  }, [series, chemistry, t]);

  if (!selectedLand) {
    return (
      <div className="container py-8">
        <h1 className="text-3xl font-bold tracking-tight">{t("soil_title")}</h1>
        <p className="text-sm text-muted-foreground">{t("no_lands")}</p>
        <div className="mt-4"><Button asChild><a href="/lands">{t("register_land")}</a></Button></div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("soil_title")}</h1>
          <p className="text-sm text-muted-foreground">{t("realtime")} • {selectedLand.name}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setRefreshKey((k) => k + 1)}>{t("refresh")}</Button>
          <Button onClick={() => setPaused((p) => !p)}>{paused ? "Resume" : "Pause"}</Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-semibold">{t("soil_moisture")} & {t("temp")} ({t("realtime")})</h2>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series.map((d) => ({ ...d, time: new Date(d.t).toLocaleTimeString() }))} margin={{ left: 12, right: 12, top: 12, bottom: 12 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" hide />
                <YAxis yAxisId="m" domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                <YAxis yAxisId="t" orientation="right" domain={[0, 50]} tickFormatter={(v) => `${v}°C`} />
                <Tooltip />
                <Legend />
                <Line yAxisId="m" type="monotone" dataKey="moisture" stroke="#0284c7" dot={false} name={t("soil_moisture")} />
                <Line yAxisId="t" type="monotone" dataKey="temp" stroke="#f97316" dot={false} name={t("temp")} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-3 text-xl font-semibold">{t("npk")}, {t("ph")}, {t("ec")}</h2>
          <div className="grid grid-cols-3 gap-3 text-center">
            <Metric label={t("ph")} value={chemistry.ph} suffix="" good={chemistry.ph >= 6 && chemistry.ph <= 7.5} />
            <Metric label={t("ec")} value={chemistry.ec} suffix=" dS/m" good={chemistry.ec <= 2} />
            <Metric label={t("nitrogen")} value={chemistry.N} suffix=" mg/kg" good={chemistry.N >= 30} />
            <Metric label={t("phosphorus")} value={chemistry.P} suffix=" mg/kg" good={chemistry.P >= 20} />
            <Metric label={t("potassium")} value={chemistry.K} suffix=" mg/kg" good={chemistry.K >= 40} />
          </div>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-semibold">{t("alerts")}</h2>
          </div>
          <div className="grid gap-3">
            {alerts.map((a, i) => (
              <div key={i} className={cn("rounded-lg border-l-4 p-4", a.level === "red" ? "border-red-500 bg-red-50" : a.level === "yellow" ? "border-yellow-500 bg-yellow-50" : "border-emerald-600 bg-emerald-50")}>{a.text}</div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-semibold">{t("plots")}</h2>
          </div>
          <div className="grid gap-3">
            {lands.map((l) => (
              <button key={l.id} onClick={() => selectLand(l.id)} className={cn("flex items-center justify-between rounded-lg border p-3 text-left", selectedLand.id === l.id ? "bg-accent" : undefined)}>
                <div>
                  <div className="font-medium">{l.name}</div>
                  <div className="text-xs text-muted-foreground">{l.lat.toFixed(4)}, {l.lon.toFixed(4)}</div>
                </div>
                <span className="text-xs">{selectedLand.id === l.id ? t("selected_land") : t("select")}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 rounded-xl border bg-card p-6 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-semibold">{t("Soil Health")}</h2>
          </div>
          <div className="h-96">
              <div className="h-96 overflow-y-auto">
    <div className="grid grid-cols-2 gap-4">
      <Metric label="Organic Matter" value={+(2.5 + Math.random() * 1.5).toFixed(2)} suffix=" %" good />
      <Metric label="Soil Respiration" value={+(35 + Math.random() * 10).toFixed(1)} suffix=" mg CO₂/kg/day" good />
      <Metric label="Microbial Biomass" value={+(250 + Math.random() * 100).toFixed(0)} suffix=" µg C/g" good />
      <Metric label="C:N Ratio" value={+(10 + Math.random() * 5).toFixed(1)} suffix="" good />
      <Metric label="Bulk Density" value={+(1.1 + Math.random() * 0.3).toFixed(2)} suffix=" g/cm³" good />
      <Metric label="Water Holding Capacity" value={+(40 + Math.random() * 15).toFixed(1)} suffix=" %" good />
    </div>
  </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, suffix, good }: { label: string; value: number; suffix?: string; good: boolean }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="text-2xl font-bold">{value}{suffix}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={cn("mt-1 inline-block rounded px-2 py-0.5 text-[10px]", good ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700")}>{good ? "OK" : "Attention"}</div>
    </div>
  );
}

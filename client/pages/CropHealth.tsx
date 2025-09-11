import { useMemo, useState } from "react";
import { useTranslation } from "@/i18n";
import { useLand } from "@/land";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import SentinelGallery from "@/components/SentinelGallery";
import { getMockSensors } from "@/lib/sensors";

export default function CropHealth() {
  const { t } = useTranslation();
  const { selectedLand, bboxFor } = useLand();
  const [refreshKey, setRefreshKey] = useState(0);

  const data = useMemo(() => getMockSensors(selectedLand?.id), [selectedLand?.id, refreshKey]);

  const score = useMemo(() => {
    if (!data) return 0;
    const ndviPct = Math.max(0, Math.min(1, data.ndvi)) * 100; // 0..100
    const soilPct = Math.max(0, Math.min(100, data.soil));
    const combined = Math.round(0.7 * ndviPct + 0.3 * soilPct);
    return Math.max(0, Math.min(100, combined));
  }, [data]);

  const risk = score < 40 || (data?.alerts || []).some((a) => a.type === "red") ? "high" : score < 70 ? "medium" : "low";

  const measures = useMemo(() => {
    const m: string[] = [];
    if (!data) return m;
    if (data.soil < 25) m.push(t("Increase irrigation frequency; soil moisture is below optimal levels."));
    if (data.ndvi < 0.35) m.push(t("Scout for pests/disease, apply balanced NPK and micronutrients."));
    if (data.rain > 80) m.push(t("Ensure drainage channels are clear to prevent waterlogging."));
    if (data.temp > 32) m.push(t("Irrigate at dawn/dusk; use mulching to reduce evapotranspiration."));
    if (!m.length) m.push(t("Maintain current practices; no immediate action required."));
    return m;
  }, [data, t]);

  if (!selectedLand) {
    return (
      <div className="container py-10">
        <h1 className="text-3xl font-bold tracking-tight">{t("crop_health_title")}</h1>
        <p className="text-muted-foreground">{t("no_land_selected")}</p>
        <div className="mt-4"><Button asChild><Link to="/lands">{t("go_to_lands")}</Link></Button></div>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("crop_health_title")}</h1>
          <p className="text-muted-foreground">{t("last_updated")}: {new Date().toLocaleString()}</p>
        </div>
        <Button onClick={() => setRefreshKey((k) => k + 1)}>{t("refresh")}</Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-3 text-xl font-semibold">{t("health_score")}</h2>
          <div className="flex items-end gap-4">
            <div className="text-6xl font-bold">{score}%</div>
            <div className="text-sm text-muted-foreground">
              <div>{t("risk_level")}: <span className={risk === "high" ? "text-red-600" : risk === "medium" ? "text-yellow-600" : "text-emerald-600"}>{t(risk)}</span></div>
              <div>NDVI: <span className="font-medium">{data?.ndvi}</span> • {t("soil_moisture")}: <span className="font-medium">{data?.soil}%</span></div>
            </div>
          </div>
          <div className="mt-4 h-3 w-full overflow-hidden rounded bg-muted">
            <div className={`h-full bg-emerald-600`} style={{ width: `${score}%` }} />
          </div>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-3 text-xl font-semibold">{t("measures")}</h2>
          <ul className="list-disc pl-5 text-sm space-y-2">
            {measures.map((m, i) => (<li key={i}>{m}</li>))}
          </ul>
        </div>

        <div className="lg:col-span-2 rounded-xl border bg-card p-6 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-semibold">{t("Crop Health Region")}</h2>
          </div>
          <SentinelGallery limit={8} maxCloud={25} bbox={bboxFor(selectedLand)} refreshKey={refreshKey} />
        </div>
      </div>
    </div>
  );
}

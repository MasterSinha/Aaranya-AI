import { useMemo, useState } from "react";
import { useTranslation } from "@/i18n";
import { useLand } from "@/land";
import { Button } from "@/components/ui/button";
import SentinelGallery from "@/components/SentinelGallery";
import { Link } from "react-router-dom";
import { getMockSensors } from "@/lib/sensors";

export default function Reports() {
  const { t } = useTranslation();
  const { selectedLand, bboxFor } = useLand();
  const [refreshKey, setRefreshKey] = useState(0);
  const data = useMemo(() => getMockSensors(selectedLand?.id), [selectedLand?.id, refreshKey]);

  const recs = useMemo(() => {
    const out: string[] = [];
    if (!data) return out;
    if (data.soil < 25) out.push(t("Increase irrigation frequency; soil moisture is below optimal levels."));
    if (data.ndvi < 0.35) out.push(t("Apply balanced nutrients and check for pests; vegetation stress detected."));
    if (data.rain > 80) out.push(t("Prepare drainage and avoid over‑irrigation due to heavy rainfall."));
    if (data.temp > 32) out.push(t("Schedule irrigation at dawn/dusk to reduce evapotranspiration."));
    if (data.evi < 0.3 && data.soil >= 25) out.push(t("Consider foliar feed to boost canopy vigor."));
    return out;
  }, [data, t]);

  if (!selectedLand) {
    return (
      <div className="container py-10">
        <h1 className="text-3xl font-bold tracking-tight">{t("reports_overview")}</h1>
        <p className="text-muted-foreground">{t("no_land_selected")}</p>
        <div className="mt-4">
          <Button asChild>
            <Link to="/lands">{t("go_to_lands")}</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("reports_overview")}</h1>
          <p className="text-muted-foreground">{t("report_subtitle")}</p>
        </div>
        <Button variant="outline" onClick={() => setRefreshKey((k) => k + 1)}>{t("refresh")}</Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-3 text-xl font-semibold">{t("land_summary")}</h2>
          <div className="grid gap-2 text-sm">
            <div><span className="text-muted-foreground">{t("land_name")}: </span><span className="font-medium">{selectedLand.name}</span></div>
            <div><span className="text-muted-foreground">{t("latitude")}/{t("longitude")}: </span><span className="font-medium">{selectedLand.lat}, {selectedLand.lon}</span></div>
            <div><span className="text-muted-foreground">{t("area_ha")}: </span><span className="font-medium">{selectedLand.areaHa}</span></div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-lg border p-3"><div className="text-2xl font-bold">{data?.ndvi}</div><div className="text-xs text-muted-foreground">{t("ndvi")}</div></div>
            <div className="rounded-lg border p-3"><div className="text-2xl font-bold">{data?.evi}</div><div className="text-xs text-muted-foreground">{t("evi")}</div></div>
            <div className="rounded-lg border p-3"><div className="text-2xl font-bold">{data?.soil}%</div><div className="text-xs text-muted-foreground">{t("soil_moisture")}</div></div>
            <div className="rounded-lg border p-3"><div className="text-2xl font-bold">{data?.temp}°C</div><div className="text-xs text-muted-foreground">{t("temp")}</div></div>
            <div className="rounded-lg border p-3 col-span-2"><div className="text-2xl font-bold">{data?.rain} mm</div><div className="text-xs text-muted-foreground">{t("rainfall")}</div></div>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-semibold">{t("recommendations")}</h2>
            <Button variant="outline" onClick={() => window.print()}>{t("print_report")}</Button>
          </div>
          <ul className="list-disc pl-5 text-sm text-foreground/90 space-y-2">
            {recs.length ? recs.map((r, i) => <li key={i}>{r}</li>) : <li>{t("Everything looks good. Maintain current practices.")}</li>}
          </ul>
        </div>
        <div className="Actions">
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <h2 className="mb-3 text-xl font-semibold">{t("AI Driven Suggestion")}</h2>
          </div>
        </div>
      </div>
    </div>
  );
}

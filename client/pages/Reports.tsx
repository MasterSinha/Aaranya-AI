"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "@/i18n";
import { useLand } from "@/land";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { getMockSensors } from "@/lib/sensors";

// --- Basic rule-based AI suggestion generator ---
function generateAiSuggestions(data: any): string[] {
  const suggestions: string[] = [];

  if (data.ndvi < 0.35) {
    suggestions.push(
      "Low NDVI indicates vegetation stress. Consider precision soil testing, targeted fertilizer application, and pest scouting."
    );
  }
  if (data.evi < 0.3) {
    suggestions.push(
      "EVI is low, suggesting weak canopy growth. Introducing micronutrients (zinc/iron) and foliar feeding may improve vigor."
    );
  }
  if (data.soil < 25) {
    suggestions.push(
      "Soil moisture is low. Switch to drip irrigation and schedule watering during early morning to reduce evaporation."
    );
  }
  if (data.rain > 80) {
    suggestions.push(
      "High rainfall detected. Implement field drainage and avoid further irrigation to prevent root rot and nutrient leaching."
    );
  }
  if (data.temp > 32) {
    suggestions.push(
      "High temperature conditions present. Use mulching to retain soil moisture and reduce canopy heat stress."
    );
  }

  // Fallback suggestion
  if (suggestions.length === 0) {
    suggestions.push("All conditions appear optimal. Continue current practices and monitor weekly.");
  }

  return suggestions;
}

export default function Reports() {
  const { t } = useTranslation();
  const { selectedLand } = useLand();
  const [refreshKey, setRefreshKey] = useState(0);

  const data = useMemo(() => getMockSensors(selectedLand?.id), [selectedLand?.id, refreshKey]);

  const recs = useMemo(() => {
    if (!data) return [];
    const out: string[] = [];
    if (data.soil < 25) out.push(t("Increase irrigation frequency; soil moisture is below optimal levels."));
    if (data.ndvi < 0.35) out.push(t("Apply balanced nutrients and check for pests; vegetation stress detected."));
    if (data.rain > 80) out.push(t("Prepare drainage and avoid over-irrigation due to heavy rainfall."));
    if (data.temp > 32) out.push(t("Schedule irrigation at dawn/dusk to reduce evapotranspiration."));
    if (data.evi < 0.3 && data.soil >= 25) out.push(t("Consider foliar feed to boost canopy vigor."));
    return out;
  }, [data, t]);

  const aiSuggestions = useMemo(() => (data ? generateAiSuggestions(data) : []), [data]);

  if (!selectedLand) {
    return (
      <div className="container py-10 space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">{t("reports_overview")}</h1>
        <p className="text-muted-foreground">{t("no_land_selected")}</p>
        <Button asChild>
          <Link to="/lands">{t("go_to_lands")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("reports_overview")}</h1>
          <p className="text-muted-foreground">{t("report_subtitle")}</p>
        </div>
        <Button variant="outline" onClick={() => setRefreshKey((k) => k + 1)}>
          {t("refresh")}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Land Summary */}
        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-5">
          <div>
            <h2 className="mb-3 text-xl font-semibold">{t("land_summary")}</h2>
            <div className="grid gap-2 text-sm">
              <div>
                <span className="text-muted-foreground">{t("land_name")}: </span>
                <span className="font-medium">{selectedLand.name}</span>
              </div>
              <div>
                <span className="text-muted-foreground">{t("latitude")}/{t("longitude")}: </span>
                <span className="font-medium">{selectedLand.lat}, {selectedLand.lon}</span>
              </div>
              <div>
                <span className="text-muted-foreground">{t("area_ha")}: </span>
                <span className="font-medium">{selectedLand.areaHa}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center">
            <MetricCard label={t("ndvi")} value={data?.ndvi} />
            <MetricCard label={t("evi")} value={data?.evi} />
            <MetricCard label={t("soil_moisture")} value={data?.soil + "%"} />
            <MetricCard label={t("temp")} value={data?.temp + "°C"} />
            <MetricCard className="col-span-2" label={t("rainfall")} value={data?.rain + " mm"} />
          </div>
        </div>

        {/* Recommendations */}
        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">{t("recommendations")}</h2>
            <Button variant="outline" onClick={() => window.print()}>
              {t("print_report")}
            </Button>
          </div>

          <ul className="list-disc pl-5 text-sm text-foreground/90 space-y-2">
            {recs.length
              ? recs.map((r, i) => <li key={i}>{r}</li>)
              : <li>{t("Everything looks good. Maintain current practices.")}</li>}
          </ul>
        </div>

        {/* AI-driven Suggestions */}
        <div className="rounded-xl border bg-card p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">{t("AI Driven Suggestions")}</h2>
            <Button variant="outline" onClick={() => setRefreshKey((k) => k + 1)}>
              {t("regenerate")}
            </Button>
          </div>
          <ul className="list-disc pl-5 text-sm text-foreground/90 space-y-2 mt-3">
            {aiSuggestions.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, className = "" }: { label: string; value?: string | number; className?: string }) {
  return (
    <div className={`rounded-lg border p-3 ${className}`}>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

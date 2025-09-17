import { Activity, Bell, Droplets, Leaf, Thermometer, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import SentinelGallery from "@/components/SentinelGallery";
import { useTranslation } from "@/i18n";
import { useLand } from "@/land";

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: string; color: string }) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className={"inline-flex items-center justify-center rounded-lg p-2 " + color}>
          <Icon className="size-5" />
        </div>
        <div>
          <div className="text-2xl font-bold leading-none">{value}</div>
          <div className="text-sm text-muted-foreground">{label}</div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [refreshKey, setRefreshKey] = useState(0);
  const { t } = useTranslation();
  const { selectedLand, bboxFor } = useLand();

  const alertsCount = useMemo(() => {
    if (!selectedLand) return 3;
    let h = 0;
    for (const ch of selectedLand.id) h = (h * 31 + ch.charCodeAt(0)) % 97;
    return (h % 3) + 1;
  }, [selectedLand, refreshKey]);

  
  const ndviValue = useMemo(() => {
    if (!selectedLand) return 0.55;
    let seed = 0;
    for (const ch of selectedLand.id) seed += ch.charCodeAt(0);
    
    return ((Math.sin(seed + refreshKey) + 1) / 2 * 0.55 + 0.3).toFixed(2);
  }, [selectedLand, refreshKey]);

  
  const ndviAlerts = useMemo(() => {
    const nd = parseFloat(ndviValue);
    if (nd < 0.4) {
      return [
        { type: "critical", title: "Crop Stress Detected", msg: "NDVI is very low. Immediate inspection required.", time: "just now" }
      ];
    } else if (nd < 0.6) {
      return [
        { type: "warning", title: "Moderate Crop Health", msg: "NDVI below optimal range. Monitor growth closely.", time: "just now" }
      ];
    } else {
      return [
        { type: "info", title: "Healthy Vegetation", msg: "NDVI indicates good plant health.", time: "just now" }
      ];
    }
  }, [ndviValue]);

  return (
    <div className="container py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">{t("dashboard_overview")}</h1>
        <p className="text-muted-foreground">{t("realtime_snapshot")}</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-5">
        <StatCard icon={Leaf} label={t("crop_coverage")} value="87%" color="bg-emerald-100 text-emerald-700" />
        <StatCard icon={Droplets} label={t("soil_moisture")} value="45%" color="bg-sky-100 text-sky-700" />
        <StatCard icon={Thermometer} label={t("temp")} value="28°C" color="bg-orange-100 text-orange-700" />
        <StatCard icon={TriangleAlert} label={t("active_alerts")} value={String(alertsCount)} color="bg-yellow-100 text-yellow-700" />
        <StatCard icon={Activity} label="NDVI (Health Index)" value={String(ndviValue)} color="bg-green-100 text-green-700" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Spectral Health Maps</h2>
            <div className="flex gap-2">
              <button
                className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground hover:bg-primary/90"
                onClick={() => setRefreshKey((k) => k + 1)}
              >
                {t("refresh")}
              </button>
              <button className="rounded-md border px-3 py-1.5 text-sm hover:bg-accent">Details</button>
            </div>
          </div>
          <SentinelGallery limit={8} maxCloud={20} refreshKey={refreshKey} bbox={selectedLand ? bboxFor(selectedLand) : undefined} />
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Bell className="size-5 text-yellow-600" />
            <h2 className="text-xl font-semibold">{t("alerts_notifications")}</h2>
          </div>
          <div className="grid gap-3">
            {ndviAlerts.map((a, i) => (
              <div
                key={i}
                className={`rounded-lg border-l-4 p-4 ${
                  a.type === "critical"
                    ? "border-red-500 bg-red-50"
                    : a.type === "warning"
                    ? "border-yellow-500 bg-yellow-50"
                    : "border-emerald-600 bg-emerald-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <TriangleAlert className={`mt-0.5 size-4 ${
                    a.type === "critical"
                      ? "text-red-600"
                      : a.type === "warning"
                      ? "text-yellow-600"
                      : "text-emerald-700"
                  }`} />
                  <div>
                    <p className="font-medium">{a.title}</p>
                    <p className="text-sm text-muted-foreground">{a.msg}</p>
                    <span className="text-xs text-muted-foreground">{a.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

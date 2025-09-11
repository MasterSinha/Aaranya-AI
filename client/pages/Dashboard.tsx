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
  }, [selectedLand]);

  return (
    <div className="container py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">{t("dashboard_overview")}</h1>
        <p className="text-muted-foreground">{t("realtime_snapshot")}</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Leaf} label={t("crop_coverage")} value="87%" color="bg-emerald-100 text-emerald-700" />
        <StatCard icon={Droplets} label={t("soil_moisture")} value="45%" color="bg-sky-100 text-sky-700" />
        <StatCard icon={Thermometer} label={t("temp")} value="28°C" color="bg-orange-100 text-orange-700" />
        <StatCard icon={TriangleAlert} label={t("active_alerts")} value={String(alertsCount)} color="bg-yellow-100 text-yellow-700" />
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
            <div className="rounded-lg border-l-4 border-red-500 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <TriangleAlert className="mt-0.5 size-4 text-red-600" />
                <div>
                  <p className="font-medium">High Pest Activity</p>
                  <p className="text-sm text-muted-foreground">Aphids detected in Field 3. Immediate action recommended.</p>
                  <span className="text-xs text-muted-foreground">2 hours ago</span>
                </div>
              </div>
            </div>
            <div className="rounded-lg border-l-4 border-yellow-500 bg-yellow-50 p-4">
              <div className="flex items-start gap-3">
                <TriangleAlert className="mt-0.5 size-4 text-yellow-600" />
                <div>
                  <p className="font-medium">Low Soil Moisture</p>
                  <p className="text-sm text-muted-foreground">North quadrant below optimal levels.</p>
                  <span className="text-xs text-muted-foreground">4 hours ago</span>
                </div>
              </div>
            </div>
            <div className="rounded-lg border-l-4 border-emerald-600 bg-emerald-50 p-4">
              <div className="flex items-start gap-3">
                <Activity className="mt-0.5 size-4 text-emerald-700" />
                <div>
                  <p className="font-medium">Irrigation Complete</p>
                  <p className="text-sm text-muted-foreground">Zone A watering cycle finished successfully.</p>
                  <span className="text-xs text-muted-foreground">1 day ago</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

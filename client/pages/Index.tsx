import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Leaf, LineChart, ShieldAlert, Sprout, AlertTriangle } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "@/i18n";


function getMockCropData() {
  return {
    ndvi: Math.random(),          
    evi: Math.random(),           
    soil: Math.floor(Math.random() * 50), 
    temp: Math.floor(Math.random() * 40), 
  };
}

export default function Index() {
  const { t } = useTranslation();
  const [showRiskAlert, setShowRiskAlert] = useState(false);

  useEffect(() => {
    const data = getMockCropData();
    const risky =
      data.ndvi < 0.35 || data.evi < 0.3 || data.soil < 20 || data.temp > 35;
    if (risky) {
      setShowRiskAlert(true);
    }
  }, []);

  return (
    <div>
    
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-emerald-100 to-white" />
        <div className="relative container py-20 lg:py-28">
          <div className="grid items-center gap-10 lg:grid-cols-1">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-800">
                <LineChart className="size-4" />
                Advanced Agriculture Monitoring
              </div>
              <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
                {t("brand")}
              </h1>
              <p className="mt-3 text-lg text-muted-foreground">
                {t("hero_tag")}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild>
                  <Link to="/dashboard">{t("openDashboard")}</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/reports">{t("viewReports")}</Link>
                </Button>
              </div>
              <div className="mt-8 grid max-w-md grid-cols-3 gap-4 text-center">
                <div className="rounded-lg border bg-card p-3">
                  <div className="text-2xl font-bold">+12%</div>
                  <div className="text-xs text-muted-foreground">Yield uplift</div>
                </div>
                <div className="rounded-lg border bg-card p-3">
                  <div className="text-2xl font-bold">-15%</div>
                  <div className="text-xs text-muted-foreground">Water usage</div>
                </div>
                <div className="rounded-lg border bg-card p-3">
                  <div className="text-2xl font-bold">92%</div>
                  <div className="text-xs text-muted-foreground">Model accuracy</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container py-16">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t("precision_simple")}
          </h2>
          <p className="mt-2 text-muted-foreground">
            Enhance this website with a modern, production-ready interface and smart, actionable insights.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Feature icon={<Sprout className="size-5" />} title="Soil intelligence" desc="Live moisture, pH, and nutrient signals to optimize irrigation and inputs." />
          <Feature icon={<Leaf className="size-5" />} title="Crop vitality" desc="Spectral health maps and stress detection to keep fields thriving." />
          <Feature icon={<ShieldAlert className="size-5" />} title="Pest prediction" desc="AI risk models combining weather, sensors, and historical patterns." />
          <Feature icon={<LineChart className="size-5" />} title="Analytics" desc="KPIs, trends, and reports for data-driven decisions and ROI." />
        </div>
        <div className="mt-10 flex justify-center">
          <Button asChild size="lg">
            <Link to="/dashboard">{t("explore_dashboard")}</Link>
          </Button>
        </div>
      </section>

      {/* CTA */}
      <section className="relative">
        <div className="container">
          <div className="overflow-hidden rounded-2xl border bg-gradient-to-r from-emerald-500 to-green-600 p-8 text-primary-foreground md:p-10">
            <div className="grid gap-6 md:grid-cols-3 md:items-center">
              <div className="md:col-span-2">
                <h3 className="text-2xl font-bold">{t("ready_cta")}</h3>
                <p className="mt-1 text-emerald-50">{t("unified_view")}</p>
              </div>
              <div className="flex md:justify-end">
                <Button asChild variant="secondary" className="text-emerald-900">
                  <Link to="/reports">Generate a sample report</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Feature({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm transition-transform hover:-translate-y-0.5">
      <div className="inline-flex size-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
        {icon}
      </div>
      <h3 className="mt-3 text-base font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}

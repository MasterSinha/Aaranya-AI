import { useState, useMemo } from "react";
import { useTranslation } from "@/i18n";
import { useLand } from "@/land";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import SentinelGallery from "@/components/SentinelGallery";
import { Activity, TriangleAlert } from "lucide-react";
import { getMockSensors } from "@/lib/sensors";

export default function Lands() {
  const { t } = useTranslation();
  const { lands, selectedLand, selectLand, addLand, removeLand, bboxFor } = useLand();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");
  const [area, setArea] = useState("");
  const [notes, setNotes] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const data = useMemo(() => getMockSensors(selectedLand?.id), [selectedLand?.id, refreshKey]);

  const useMyLocation = async () => {
    if (!("geolocation" in navigator)) {
      toast({ title: "Geolocation not supported", description: "Your browser does not support geolocation.", variant: "destructive" });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setLat(String(+latitude.toFixed(6)));
        setLon(String(+longitude.toFixed(6)));
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          toast({ title: t("location_permission_denied"), description: "Enable location access in your browser settings.", variant: "destructive" });
        } else {
          toast({ title: "Failed to get location", description: err.message, variant: "destructive" });
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const latNum = Number(lat);
    const lonNum = Number(lon);
    const areaNum = Number(area);
    if (!name || isNaN(latNum) || isNaN(lonNum) || isNaN(areaNum)) return;
    addLand({ name, lat: latNum, lon: lonNum, areaHa: areaNum, notes });
    setName("");
    setLat("");
    setLon("");
    setArea("");
    setNotes("");
  };

  return (
    <div className="container py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("lands")}</h1>
          {selectedLand ? (
            <p className="text-sm text-muted-foreground">{t("current_land")}: {selectedLand.name}</p>
          ) : (
            <p className="text-sm text-muted-foreground">{t("no_lands")}</p>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">{t("register_land")}</h2>
          <form onSubmit={onSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">{t("land_name")}</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="lat">{t("latitude")}</Label>
              <Input id="lat" value={lat} onChange={(e) => setLat(e.target.value)} placeholder="19.0760" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="lon">{t("longitude")}</Label>
              <Input id="lon" value={lon} onChange={(e) => setLon(e.target.value)} placeholder="72.8777" required />
            </div>
            <div>
              <Button type="button" variant="outline" onClick={useMyLocation}>{t("use_current_location")}</Button>
            </div>
            {(() => {
              const latNum = Number(lat), lonNum = Number(lon);
              if (!Number.isFinite(latNum) || !Number.isFinite(lonNum)) return null;
              const src = `https://www.google.com/maps?q=${latNum},${lonNum}&z=14&output=embed`;
              return (
                <div className="grid gap-2">
                  <Label>{t("map_preview")}</Label>
                  <div className="rounded-lg border overflow-hidden">
                    <iframe title="map" src={src} className="h-64 w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
                  </div>
                </div>
              );
            })()}
            <div className="grid gap-2">
              <Label htmlFor="area">{t("area_ha")}</Label>
              <Input id="area" value={area} onChange={(e) => setArea(e.target.value)} placeholder="2.5" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="notes">{t("notes")}</Label>
              <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
            </div>
            <div>
              <Button type="submit">{t("add_land")}</Button>
            </div>
          </form>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">{t("select_land")}</h2>
          <div className="grid gap-3">
            {lands.length === 0 && <div className="text-sm text-muted-foreground">{t("no_lands")}</div>}
            {lands.map((l) => (
              <div key={l.id} className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <div className="font-medium">{l.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {l.lat.toFixed(4)}, {l.lon.toFixed(4)} • {l.areaHa} ha
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant={selectedLand?.id === l.id ? "default" : "outline"} onClick={() => selectLand(l.id)}>
                    {selectedLand?.id === l.id ? t("selected_land") : t("select")}
                  </Button>
                  <Button variant="destructive" onClick={() => removeLand(l.id)}>
                    {t("delete")}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedLand && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-semibold">{t("details")}</h3>
              <Button size="sm" variant="outline" onClick={() => setRefreshKey((k) => k + 1)}>{t("refresh")}</Button>
            </div>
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
              {selectedLand.notes && (
                <div>
                  <span className="text-muted-foreground">{t("notes")}: </span>
                  <span className="font-medium">{selectedLand.notes}</span>
                </div>
              )}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-lg border p-3">
                <div className="text-2xl font-bold">{data?.ndvi}</div>
                <div className="text-xs text-muted-foreground">{t("ndvi")}</div>
              </div>
              <div className="rounded-lg border p-3">
                <div className="text-2xl font-bold">{data?.evi}</div>
                <div className="text-xs text-muted-foreground">{t("evi")}</div>
              </div>
              <div className="rounded-lg border p-3">
                <div className="text-2xl font-bold">{data?.soil}%</div>
                <div className="text-xs text-muted-foreground">{t("soil_moisture")}</div>
              </div>
              <div className="rounded-lg border p-3">
                <div className="text-2xl font-bold">{data?.temp}°C</div>
                <div className="text-xs text-muted-foreground">{t("temp")}</div>
              </div>
              <div className="rounded-lg border p-3 col-span-2">
                <div className="text-2xl font-bold">{data?.rain} mm</div>
                <div className="text-xs text-muted-foreground">{t("rainfall")}</div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <TriangleAlert className="size-5 text-yellow-600" />
              <h3 className="text-lg font-semibold">{t("alerts_notifications")}</h3>
            </div>
            <div className="grid gap-3">
              {data?.alerts.length ? (
                data.alerts.map((a, i) => (
                  <div
                    key={i}
                    className={
                      "rounded-lg p-4 border-l-4 " +
                      (a.type === "red"
                        ? "border-red-500 bg-red-50"
                        : a.type === "yellow"
                        ? "border-yellow-500 bg-yellow-50"
                        : "border-emerald-600 bg-emerald-50")
                    }
                  >
                    <div className="flex items-start gap-3">
                      {a.type === "green" ? (
                        <Activity className="mt-0.5 size-4 text-emerald-700" />
                      ) : (
                        <TriangleAlert className={`mt-0.5 size-4 ${a.type === "red" ? "text-red-600" : "text-yellow-600"}`} />
                      )}
                      <div>
                        <p className="font-medium">{a.title}</p>
                        <p className="text-sm text-muted-foreground">{a.desc}</p>
                        <span className="text-xs text-muted-foreground">{a.ago} ago</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-sm text-muted-foreground">No alerts</div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 rounded-xl border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Satellite Imagery</h3>
            </div>
            <SentinelGallery limit={8} maxCloud={20} bbox={bboxFor(selectedLand)} refreshKey={refreshKey} />
          </div>
        </div>
      )}
    </div>
  );
}

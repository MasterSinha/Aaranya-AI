import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "@/i18n";
import { useLand } from "@/land";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface OpenMeteoDaily {
  time: string[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_sum: number[];
}

interface OpenMeteoCurrent {
  temperature: number;
  windspeed: number;
  weathercode: number;
}

export default function Weather() {
  const { t, locale } = useTranslation();
  const { selectedLand } = useLand();

  const [lat, setLat] = useState<string>(selectedLand ? String(selectedLand.lat) : "");
  const [lon, setLon] = useState<string>(selectedLand ? String(selectedLand.lon) : "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [current, setCurrent] = useState<OpenMeteoCurrent | null>(null);
  const [daily, setDaily] = useState<OpenMeteoDaily | null>(null);

  const canFetch = useMemo(() => Number.isFinite(Number(lat)) && Number.isFinite(Number(lon)), [lat, lon]);

  const fetchWeather = async () => {
    if (!canFetch) return;
    setLoading(true);
    setError(null);
    try {
      const url = new URL("https://api.open-meteo.com/v1/forecast");
      url.searchParams.set("latitude", String(lat));
      url.searchParams.set("longitude", String(lon));
      url.searchParams.set("current_weather", "true");
      url.searchParams.set("daily", "temperature_2m_max,temperature_2m_min,precipitation_sum");
      url.searchParams.set("forecast_days", "7");
      url.searchParams.set("timezone", "auto");
      const resp = await fetch(url.toString());
      if (!resp.ok) throw new Error(await resp.text());
      const json = await resp.json();
      setCurrent(json.current_weather as OpenMeteoCurrent);
      setDaily(json.daily as OpenMeteoDaily);
    } catch (e: any) {
      setError(e?.message || t("fetch_failed"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedLand && !lat && !lon) {
      setLat(String(selectedLand.lat));
      setLon(String(selectedLand.lon));
    }
  }, [selectedLand]);

  useEffect(() => {
    if (canFetch) fetchWeather();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const useMyLocation = () => {
    if (!("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(String(+pos.coords.latitude.toFixed(6)));
        setLon(String(+pos.coords.longitude.toFixed(6)));
        setTimeout(fetchWeather, 0);
      },
      () => setError(t("location_permission_denied")),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const useSelectedLand = () => {
    if (selectedLand) {
      setLat(String(selectedLand.lat));
      setLon(String(selectedLand.lon));
      setTimeout(fetchWeather, 0);
    }
  };

  const suggestions = useMemo(() => {
    if (!daily) return [] as string[];
    const totalRain = daily.precipitation_sum.reduce((a, b) => a + (b || 0), 0);
    const avgMax = daily.temperature_2m_max.reduce((a, b) => a + b, 0) / daily.temperature_2m_max.length;
    const month = new Date(daily.time[0] ?? Date.now()).getMonth() + 1; // 1..12

    const crops: string[] = [];
    const season = month >= 6 && month <= 10 ? "kharif" : month >= 11 || month <= 3 ? "rabi" : "zaid";

    if (season === "kharif") {
      if (totalRain > 80) crops.push("Paddy, Maize, Sugarcane", t("reason_rain_high"));
      else crops.push("Millets (Bajra/Jowar), Pulses (Tur/Moong)", t("reason_rain_low"));
      if (avgMax > 32) crops.push(t("reason_heat"));
    } else if (season === "rabi") {
      crops.push("Wheat, Mustard, Gram", t("reason_cool"));
      if (totalRain < 20) crops.push(t("reason_rain_low"));
    } else {
      if (avgMax > 34) crops.push("Cotton, Groundnut", t("reason_heat"));
      else crops.push("Vegetables (Cucurbits), Green fodder");
    }
    return crops;
  }, [daily, t]);

  return (
    <div className="container py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">{t("weather_title")}</h1>
        <p className="text-muted-foreground">{t("weather_subtitle")}</p>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="grid gap-2">
          <Label htmlFor="lat">{t("latitude")}</Label>
          <Input id="lat" value={lat} onChange={(e) => setLat(e.target.value)} placeholder="19.0760" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="lon">{t("longitude")}</Label>
          <Input id="lon" value={lon} onChange={(e) => setLon(e.target.value)} placeholder="72.8777" />
        </div>
        <div className="flex items-end gap-2">
          <Button onClick={fetchWeather} disabled={!canFetch}>{t("refresh")}</Button>
          <Button variant="outline" onClick={useMyLocation}>{t("use_current_location")}</Button>
          {selectedLand && (
            <Button variant="outline" onClick={useSelectedLand}>{t("use_selected_land")}</Button>
          )}
        </div>
      </div>

      {loading && <div className="text-sm text-muted-foreground">{t("loading_weather")}</div>}
      {error && <div className="text-sm text-red-600">{t("fetch_failed")}: {error}</div>}

      {current && (
        <div className="mb-6 rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-3 text-xl font-semibold">{t("current_conditions")}</h2>
          <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <div><div className="text-2xl font-bold">{current.temperature}°C</div><div className="text-xs text-muted-foreground">{t("temp")}</div></div>
            <div><div className="text-2xl font-bold">{current.windspeed} km/h</div><div className="text-xs text-muted-foreground">{t("wind")}</div></div>
            <div><div className="text-2xl font-bold">{new Date().toLocaleDateString()}</div><div className="text-xs text-muted-foreground">{t("date")}</div></div>
          </div>
        </div>
      )}

      {daily && (
        <div className="mb-6 rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-3 text-xl font-semibold">{t("weekly_forecast")}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="py-2 pr-3">{t("date")}</th>
                  <th className="py-2 pr-3">{t("temp_min")}</th>
                  <th className="py-2 pr-3">{t("temp_max")}</th>
                  <th className="py-2 pr-3">{t("precip_week")}</th>
                </tr>
              </thead>
              <tbody>
                {daily.time.map((d, i) => (
                  <tr key={d} className="border-t">
                    <td className="py-2 pr-3">{new Date(d).toLocaleDateString()}</td>
                    <td className="py-2 pr-3">{daily.temperature_2m_min[i]}°C</td>
                    <td className="py-2 pr-3">{daily.temperature_2m_max[i]}°C</td>
                    <td className="py-2 pr-3">{daily.precipitation_sum[i] ?? 0} mm</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {daily && (
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-3 text-xl font-semibold">{t("suggested_crops")}</h2>
          <ul className="list-disc pl-5 text-sm space-y-2">
            {suggestions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

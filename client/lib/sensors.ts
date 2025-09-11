export type Alert = { type: "red" | "yellow" | "green"; title: string; desc: string; ago: string };
export interface Sensors {
  ndvi: number;
  evi: number;
  soil: number; // %
  temp: number; // C
  rain: number; // mm
  alerts: Alert[];
}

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

export function getMockSensors(id: string | undefined): Sensors | null {
  if (!id) return null;
  const rnd = seededRand(strSeed(id));
  const ndvi = +(0.2 + rnd() * 0.7).toFixed(2);
  const evi = +(0.1 + rnd() * 0.8).toFixed(2);
  const soil = Math.round(10 + rnd() * 70);
  const temp = Math.round(18 + rnd() * 20);
  const rain = Math.round(rnd() * 120);

  const alerts: Alert[] = [];
  if (ndvi < 0.35) alerts.push({ type: "red", title: "Low NDVI", desc: "Vegetation index indicates stress.", ago: "2h" });
  if (soil < 25) alerts.push({ type: "yellow", title: "Low Soil Moisture", desc: "Consider irrigation scheduling.", ago: "4h" });
  if (rain > 80) alerts.push({ type: "green", title: "Heavy Rain Forecast", desc: "Plan drainage to avoid waterlogging.", ago: "1d" });

  return { ndvi, evi, soil, temp, rain, alerts };
}

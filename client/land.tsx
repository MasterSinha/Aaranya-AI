import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Land = {
  id: string;
  name: string;
  lat: number;
  lon: number;
  areaHa: number;
  notes?: string;
  createdAt: string;
};

interface LandContextValue {
  lands: Land[];
  selectedLandId: string | null;
  selectedLand: Land | null;
  addLand: (l: Omit<Land, "id" | "createdAt">) => Land;
  updateLand: (id: string, patch: Partial<Omit<Land, "id" | "createdAt">>) => void;
  removeLand: (id: string) => void;
  selectLand: (id: string | null) => void;
  bboxFor: (land: Land, delta?: number) => string;
}

const LandContext = createContext<LandContextValue | null>(null);

const LS_KEY = "lands:v1";
const LS_SELECTED_KEY = "lands:selected";

function loadLands(): Land[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Land[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLands(lands: Land[]) {
  localStorage.setItem(LS_KEY, JSON.stringify(lands));
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function LandProvider({ children }: { children: React.ReactNode }) {
  const [lands, setLands] = useState<Land[]>(() => (typeof window !== "undefined" ? loadLands() : []));
  const [selectedLandId, setSelectedLandId] = useState<string | null>(() =>
    typeof window !== "undefined" ? localStorage.getItem(LS_SELECTED_KEY) : null,
  );

  useEffect(() => {
    if (typeof window !== "undefined") saveLands(lands);
  }, [lands]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (selectedLandId) localStorage.setItem(LS_SELECTED_KEY, selectedLandId);
      else localStorage.removeItem(LS_SELECTED_KEY);
    }
  }, [selectedLandId]);

  const addLand: LandContextValue["addLand"] = (l) => {
    const land: Land = { id: uid(), createdAt: new Date().toISOString(), ...l };
    setLands((prev) => [land, ...prev]);
    setSelectedLandId((prev) => prev ?? land.id);
    return land;
  };

  const updateLand: LandContextValue["updateLand"] = (id, patch) => {
    setLands((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  const removeLand: LandContextValue["removeLand"] = (id) => {
    setLands((prev) => prev.filter((l) => l.id !== id));
    setSelectedLandId((prev) => (prev === id ? null : prev));
  };

  const selectLand: LandContextValue["selectLand"] = (id) => setSelectedLandId(id);

  const selectedLand = useMemo(() => lands.find((l) => l.id === selectedLandId) ?? null, [lands, selectedLandId]);

  const bboxFor = (land: Land, delta = 0.2) => {
    const minLon = land.lon - delta;
    const minLat = land.lat - delta;
    const maxLon = land.lon + delta;
    const maxLat = land.lat + delta;
    return `${minLon},${minLat},${maxLon},${maxLat}`;
    };

  const value = useMemo(
    () => ({ lands, selectedLandId, selectedLand, addLand, updateLand, removeLand, selectLand, bboxFor }),
    [lands, selectedLandId, selectedLand],
  );

  return <LandContext.Provider value={value}>{children}</LandContext.Provider>;
}

export function useLand() {
  const ctx = useContext(LandContext);
  if (!ctx) throw new Error("useLand must be used within LandProvider");
  return ctx;
}

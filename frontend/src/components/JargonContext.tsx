"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { ExplanationLevel } from "@/lib/types";

interface JargonContextValue {
  jargonLevel: ExplanationLevel;
  setJargonLevel: (lvl: ExplanationLevel) => void;
}

const JargonContext = createContext<JargonContextValue>({
  jargonLevel: "intermediate",
  setJargonLevel: () => {},
});

export function JargonProvider({ children }: { children: React.ReactNode }) {
  const [jargonLevel, setJargonLevelState] = useState<ExplanationLevel>("intermediate");

  useEffect(() => {
    const saved = window.localStorage.getItem("orbit_jargon_level") as ExplanationLevel | null;
    if (saved === "beginner" || saved === "intermediate" || saved === "expert" || saved === "advanced") {
      setJargonLevelState(saved === "advanced" ? "expert" : saved);
    }
  }, []);

  const setJargonLevel = (lvl: ExplanationLevel) => {
    const normalized = lvl === "advanced" ? "expert" : lvl;
    setJargonLevelState(normalized);
    window.localStorage.setItem("orbit_jargon_level", normalized);
  };

  return (
    <JargonContext.Provider value={{ jargonLevel, setJargonLevel }}>
      {children}
    </JargonContext.Provider>
  );
}

export function useJargon() {
  return useContext(JargonContext);
}

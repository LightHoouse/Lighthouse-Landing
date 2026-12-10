import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type GuideState = { enabled: boolean; setEnabled: (v: boolean) => void };

const GuideContext = createContext<GuideState>({ enabled: true, setEnabled: () => {} });

const KEY = "lighthouse.guide";

export function GuideProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(KEY) !== "off";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, enabled ? "on" : "off");
    } catch {
      /* storage unavailable — keep the in-memory value */
    }
  }, [enabled]);

  return <GuideContext.Provider value={{ enabled, setEnabled }}>{children}</GuideContext.Provider>;
}

export const useGuide = () => useContext(GuideContext);

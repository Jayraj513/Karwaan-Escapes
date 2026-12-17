"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

export type WeatherOverride = "scroll" | "dawn" | "monsoon";

interface AtmosphereContextValue {
  weatherOverride: WeatherOverride;
  setWeatherOverride: (mode: WeatherOverride) => void;
  activeLabel: string;
  setActiveLabel: (label: string) => void;
}

const AtmosphereContext = createContext<AtmosphereContextValue>({
  weatherOverride: "scroll",
  setWeatherOverride: () => {},
  activeLabel: "Dawn Ridge",
  setActiveLabel: () => {},
});

export function AtmosphereProvider({ children }: { children: ReactNode }) {
  const [weatherOverride, setWeatherOverride] =
    useState<WeatherOverride>("scroll");
  const [activeLabel, setActiveLabel] = useState("Dawn Ridge");

  return (
    <AtmosphereContext.Provider
      value={{
        weatherOverride,
        setWeatherOverride,
        activeLabel,
        setActiveLabel,
      }}
    >
      {children}
    </AtmosphereContext.Provider>
  );
}

export function useAtmosphere() {
  return useContext(AtmosphereContext);
}

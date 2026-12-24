"use client";

import { createContext, useContext, ReactNode } from "react";
import { PublicStoreSettings } from "@/lib/store-settings";

interface SettingsContextType {
  settings: PublicStoreSettings;
}

const SettingsContext = createContext<SettingsContextType | null>(null);

interface SettingsProviderProps {
  settings: PublicStoreSettings;
  children: ReactNode;
}

export function SettingsProvider({ settings, children }: SettingsProviderProps) {
  return (
    <SettingsContext.Provider value={{ settings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context.settings;
}

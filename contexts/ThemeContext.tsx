"use client";

import { create } from "zustand";

export type ColorScheme = "light" | "dark";

const STORAGE_KEY = "chatkit-color-scheme";

interface ThemeStore {
  scheme: ColorScheme;
  setScheme: (scheme: ColorScheme) => void;
  toggleTheme: () => void;
}

function getInitialScheme(): ColorScheme {
  if (typeof window === "undefined") {
    return "light";
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY) as ColorScheme | null;
    if (stored === "light" || stored === "dark") {
      return stored;
    }
  } catch {
    // Ignore localStorage errors
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function syncSchemeWithDocument(scheme: ColorScheme) {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return;
  }
  
  const root = document.documentElement;
  
  if (scheme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  
  root.dataset.colorScheme = scheme;
  root.style.colorScheme = scheme;
  
  try {
    window.localStorage.setItem(STORAGE_KEY, scheme);
  } catch {
    // Ignore localStorage errors
  }
}

export const useTheme = create<ThemeStore>((set, get) => {
  const initialScheme = getInitialScheme();
  syncSchemeWithDocument(initialScheme);

  return {
    scheme: initialScheme,
    setScheme: (scheme) => {
      syncSchemeWithDocument(scheme);
      set({ scheme });
    },
    toggleTheme: () => {
      const current = get().scheme;
      const newScheme = current === "dark" ? "light" : "dark";
      syncSchemeWithDocument(newScheme);
      set({ scheme: newScheme });
    },
  };
});


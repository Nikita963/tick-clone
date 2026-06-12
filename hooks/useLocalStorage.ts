"use client";

import { useCallback, useEffect, useState } from "react";
import { AppData } from "@/types";
import { getDefaultData } from "@/lib/utils";

const STORAGE_KEY = "ticktick-clone-data";

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [stored, setStored] = useState<T>(initialValue);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const item = localStorage.getItem(key);
      if (item) setStored(JSON.parse(item));
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, [key]);

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStored((prev) => {
        const next = value instanceof Function ? value(prev) : value;
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          /* ignore */
        }
        return next;
      });
    },
    [key]
  );

  return [stored, setValue, hydrated] as const;
}

export function useAppData() {
  return useLocalStorage<AppData>(STORAGE_KEY, getDefaultData());
}

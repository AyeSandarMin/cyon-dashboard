import { CyonHolding } from "@/types/crypto";
import { create } from "zustand";
import { persist } from "zustand/middleware";


interface CyonStore {
  holdings: CyonHolding[];
  dashboardName: string;

  addHolding: (holding: Omit<CyonHolding, "id" | "addedAt">) => void;
  removeHolding: (id: string) => void;
  updateHolding: (id: string, updates: Partial<CyonHolding>) => void;
  clearAllHoldings: () => void;
}

export const useCyonStore = create<CyonStore>()(
  persist(
    (set) => ({
      holdings: [],
      dashboardName: "Cyon Dashboard",

      addHolding: (holding) =>
        set((state) => ({
          holdings: [
            ...state.holdings,
            {
              ...holding,
              id: crypto.randomUUID(),
              addedAt: new Date().toISOString(),
            },
          ],
        })),

      removeHolding: (id) =>
        set((state) => ({
          holdings: state.holdings.filter((h) => h.id !== id),
        })),

      updateHolding: (id, updates) =>
        set((state) => ({
          holdings: state.holdings.map((h) =>
            h.id === id ? { ...h, ...updates } : h
          ),
        })),

      clearAllHoldings: () => set({ holdings: [] }),
    }),
    {
      name: "cyon-dashboard-storage",
    }
  )
);

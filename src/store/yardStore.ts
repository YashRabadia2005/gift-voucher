import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface YardBin {
  id: string;
  name: string;
  material: string;
  primaryWeightKg: number;
  secondaryUnit: string; // e.g. Bales, Bundles
  secondaryCount: number;
  capacityKg: number;
}

interface YardStore {
  bins: YardBin[];
  updateBinStock: (id: string, primaryKg: number, secondaryCount: number) => void;
  auditShrinkage: (id: string, actualKg: number) => void;
}

const initialBins: YardBin[] = [
  { id: 'bay-a', name: 'Bay A', material: 'HMS 1 (Heavy Ferrous)', primaryWeightKg: 45000, secondaryUnit: 'MT', secondaryCount: 45, capacityKg: 100000 },
  { id: 'bay-b', name: 'Bay B', material: 'Copper/Brass Mixed', primaryWeightKg: 8500, secondaryUnit: 'Bags', secondaryCount: 170, capacityKg: 20000 },
  { id: 'bay-c', name: 'Bay C', material: 'Baled Scrap (CRC)', primaryWeightKg: 24000, secondaryUnit: 'Bales', secondaryCount: 120, capacityKg: 50000 },
];

export const useYardStore = create<YardStore>()(
  persist(
    (set) => ({
      bins: initialBins,
      updateBinStock: (id, primaryKg, secondaryCount) => set((state) => ({
        bins: state.bins.map(b => b.id === id ? { ...b, primaryWeightKg: b.primaryWeightKg + primaryKg, secondaryCount: b.secondaryCount + secondaryCount } : b)
      })),
      auditShrinkage: (id, actualKg) => set((state) => ({
        bins: state.bins.map(b => b.id === id ? { ...b, primaryWeightKg: actualKg } : b)
      }))
    }),
    {
      name: 'scrappulse-yard-storage',
    }
  )
);

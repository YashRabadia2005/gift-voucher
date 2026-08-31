import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface BatchOutput {
  materialName: string;
  weightKg: number;
  allocatedCost: number;
}

export interface ProductionBatch {
  id: string;
  inputMaterial: string;
  inputWeightKg: number;
  inputCostRate: number; // e.g. per kg
  totalLaborCost: number;
  outputs: BatchOutput[];
  status: 'In Progress' | 'Completed';
  startDate: string;
}

interface ProductionStore {
  batches: ProductionBatch[];
  addBatch: (batch: Omit<ProductionBatch, 'id' | 'startDate' | 'status'>) => void;
  updateBatchOutput: (batchId: string, outputs: BatchOutput[]) => void;
  completeBatch: (batchId: string) => void;
}

const initialBatches: ProductionBatch[] = [
  {
    id: 'batch-101',
    inputMaterial: 'Mixed Auto Scrap',
    inputWeightKg: 10000,
    inputCostRate: 36, // Total 360,000
    totalLaborCost: 5000,
    outputs: [
      { materialName: 'Heavy Scrap Iron', weightKg: 6500, allocatedCost: 200000 },
      { materialName: 'Copper Windings', weightKg: 1200, allocatedCost: 120000 },
      { materialName: 'Aluminum Cast', weightKg: 1800, allocatedCost: 45000 },
      { materialName: 'Slag/Dirt', weightKg: 500, allocatedCost: 0 }
    ],
    status: 'Completed',
    startDate: new Date(Date.now() - 172800000).toISOString()
  }
];

export const useProductionStore = create<ProductionStore>()(
  persist(
    (set) => ({
      batches: initialBatches,
      addBatch: (batch) => set((state) => ({
        batches: [...state.batches, { ...batch, id: `batch-${Date.now().toString().slice(-4)}`, status: 'In Progress', startDate: new Date().toISOString() }]
      })),
      updateBatchOutput: (batchId, outputs) => set((state) => ({
        batches: state.batches.map(b => b.id === batchId ? { ...b, outputs } : b)
      })),
      completeBatch: (batchId) => set((state) => ({
        batches: state.batches.map(b => b.id === batchId ? { ...b, status: 'Completed' } : b)
      }))
    }),
    {
      name: 'scrappulse-production-storage',
    }
  )
);

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type TicketStatus = 'Inward' | 'Loaded' | 'Completed';

export interface WeighbridgeTicket {
  id: string;
  vehicleNumber: string;
  transporter: string;
  driverPhone: string;
  materialGrade: string;
  supplierId: string;
  
  grossWeight: number; // First weight
  tareWeight: number | null; // Second weight (or vice versa for dispatch)
  netWeight: number | null;
  
  // Deductions
  moisturePercent: number;
  slagCutPercent: number;
  payableWeight: number | null;
  
  status: TicketStatus;
  timestamp: string;
}

interface WeighbridgeStore {
  tickets: WeighbridgeTicket[];
  addTicket: (ticket: Omit<WeighbridgeTicket, 'id' | 'timestamp'>) => void;
  updateTicket: (id: string, updates: Partial<WeighbridgeTicket>) => void;
  calculateNetWeight: (id: string) => void;
}

export const useWeighbridgeStore = create<WeighbridgeStore>()(
  persist(
    (set, get) => ({
      tickets: [
        {
          id: 'wt-1001',
          vehicleNumber: 'MH 12 AB 1234',
          transporter: 'Speed Logistics',
          driverPhone: '9876543210',
          materialGrade: 'Mixed Auto Scrap',
          supplierId: 'v2',
          grossWeight: 14500,
          tareWeight: 4500,
          netWeight: 10000,
          moisturePercent: 2,
          slagCutPercent: 3,
          payableWeight: 9500, // 10000 - 5%
          status: 'Completed',
          timestamp: new Date(Date.now() - 86400000).toISOString(),
        }
      ],
      addTicket: (ticket) => set((state) => ({ 
        tickets: [...state.tickets, { ...ticket, id: `wt-${Date.now().toString().slice(-4)}`, timestamp: new Date().toISOString() }] 
      })),
      updateTicket: (id, updates) => set((state) => ({ 
        tickets: state.tickets.map(t => t.id === id ? { ...t, ...updates } : t) 
      })),
      calculateNetWeight: (id) => set((state) => ({
        tickets: state.tickets.map(t => {
          if (t.id === id && t.grossWeight > 0 && t.tareWeight !== null) {
            const netWeight = Math.abs(t.grossWeight - t.tareWeight);
            const totalDeductionPercent = (t.moisturePercent || 0) + (t.slagCutPercent || 0);
            const payableWeight = netWeight * (1 - totalDeductionPercent / 100);
            return { ...t, netWeight, payableWeight, status: 'Completed' };
          }
          return t;
        })
      }))
    }),
    {
      name: 'scrappulse-weighbridge-storage',
    }
  )
);

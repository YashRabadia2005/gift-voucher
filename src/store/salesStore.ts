import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface DispatchOrder {
  id: string;
  buyerId: string;
  material: string;
  orderedWeightMT: number;
  ratePerMT: number;
  dispatchedWeightMT: number;
  status: 'Pending' | 'Partial' | 'Fulfilled';
  isDropShip: boolean;
  linkedSupplierId?: string; // If drop shipping
}

interface SalesStore {
  orders: DispatchOrder[];
  addOrder: (order: Omit<DispatchOrder, 'id'>) => void;
  updateDispatch: (id: string, weightMT: number) => void;
}

const initialOrders: DispatchOrder[] = [
  { id: 'so-2001', buyerId: 'v1', material: 'HMS 1', orderedWeightMT: 100, ratePerMT: 39500, dispatchedWeightMT: 45, status: 'Partial', isDropShip: false },
  { id: 'so-2002', buyerId: 'v1', material: 'CRC Bales', orderedWeightMT: 50, ratePerMT: 41000, dispatchedWeightMT: 50, status: 'Fulfilled', isDropShip: true, linkedSupplierId: 'v2' },
];

export const useSalesStore = create<SalesStore>()(
  persist(
    (set) => ({
      orders: initialOrders,
      addOrder: (order) => set((state) => ({
        orders: [...state.orders, { ...order, id: `so-${Date.now().toString().slice(-4)}` }]
      })),
      updateDispatch: (id, weightMT) => set((state) => ({
        orders: state.orders.map(o => {
          if (o.id === id) {
            const newDispatched = o.dispatchedWeightMT + weightMT;
            const status = newDispatched >= o.orderedWeightMT ? 'Fulfilled' : 'Partial';
            return { ...o, dispatchedWeightMT: newDispatched, status };
          }
          return o;
        })
      }))
    }),
    {
      name: 'scrappulse-sales-storage',
    }
  )
);
